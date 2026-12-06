import 'server-only'

import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import { BlobPreconditionFailedError, get, put } from '@vercel/blob'

const ORGANIC_ACCOUNT_PATH = 'ttwrapper/tiktok-account.json'

const REFRESH_URL = 'https://business-api.tiktok.com/open_api/v1.3/tt_user/oauth2/refresh_token/'
const ENVELOPE_VERSION = 1
const ENVELOPE_AAD = Buffer.from(`${ORGANIC_ACCOUNT_PATH}:v${ENVELOPE_VERSION}`)
const BLOB_TIMEOUT_MS = 5000
const REFRESH_TIMEOUT_MS = 8000
const REFRESH_BEFORE_MS = 60 * 60 * 1000
const EXPIRY_SKEW_MS = 15 * 1000
const REFRESH_LEASE_MS = 90 * 1000
const RATE_LIMIT_BACKOFF_MS = 5 * 60 * 1000

interface OrganicAccountTokens {
  accessToken: string
  refreshToken: string
  expiresAt: number
  refreshExpiresAt: number
  openId: string
}

interface OrganicAccountState extends OrganicAccountTokens {
  lease?: { phase: 'refreshing' | 'backoff'; until: number }
}

interface StoredAccount {
  state: OrganicAccountState
  etag: string
}

type Credentials = { token: string; id: string }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isTimestamp(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

function isAccountState(value: unknown): value is OrganicAccountState {
  if (!isRecord(value)) return false
  const { accessToken, refreshToken, expiresAt, refreshExpiresAt, openId, lease } = value
  const validLease = lease === undefined || (
    isRecord(lease) && (lease.phase === 'refreshing' || lease.phase === 'backoff') && isTimestamp(lease.until)
  )

  return isText(accessToken) && isText(refreshToken) && isText(openId)
    && isTimestamp(expiresAt) && isTimestamp(refreshExpiresAt) && validLease
}

function decodeBase64(value: unknown, length?: number): Buffer {
  if (typeof value !== 'string') throw new Error('Invalid TikTok organic token encoding')

  const decoded = Buffer.from(value, 'base64')
  if (decoded.length === 0 || decoded.toString('base64') !== value
    || (length !== undefined && decoded.length !== length)) {
    throw new Error('Invalid TikTok organic token encoding')
  }
  return decoded
}

export function organicAccountStorageConfigured(): boolean {
  return Boolean(process.env.BLOB_STORE_ID && process.env.TTWRAPPER_TIKTOK_TOKEN_KEY)
}

function seal(state: OrganicAccountState, key: Buffer): string {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  cipher.setAAD(ENVELOPE_AAD)
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(state), 'utf8'), cipher.final()])

  return JSON.stringify({
    version: ENVELOPE_VERSION,
    iv: iv.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
    ciphertext: ciphertext.toString('base64'),
  })
}

async function readAccount(key: Buffer): Promise<StoredAccount | null> {
  // An edge-cached read can still contain the refresh token consumed by another worker.
  const blob = await get(ORGANIC_ACCOUNT_PATH, {
    access: 'private',
    useCache: false,
    abortSignal: AbortSignal.timeout(BLOB_TIMEOUT_MS),
  })
  if (!blob) return null
  if (blob.statusCode !== 200 || !blob.blob.etag) throw new Error('Invalid TikTok organic token object')

  const envelope: unknown = await new Response(blob.stream).json()
  if (!isRecord(envelope) || envelope.version !== ENVELOPE_VERSION) {
    throw new Error('Invalid TikTok organic token envelope')
  }

  const decipher = createDecipheriv('aes-256-gcm', key, decodeBase64(envelope.iv, 12))
  decipher.setAAD(ENVELOPE_AAD)
  decipher.setAuthTag(decodeBase64(envelope.tag, 16))
  const plaintext = Buffer.concat([decipher.update(decodeBase64(envelope.ciphertext)), decipher.final()])
  const state: unknown = JSON.parse(plaintext.toString('utf8'))
  if (!isAccountState(state)) throw new Error('Invalid TikTok organic token state')

  return { state, etag: blob.blob.etag }
}

async function writeAccount(envelope: string, etag: string): Promise<string> {
  const blob = await put(ORGANIC_ACCOUNT_PATH, envelope, {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: true,
    ifMatch: etag,
    contentType: 'application/json',
    abortSignal: AbortSignal.timeout(BLOB_TIMEOUT_MS),
  })
  if (!isText(blob.etag)) throw new Error('Invalid TikTok organic token object version')
  return blob.etag
}

function usableCredentials(state: OrganicAccountState | undefined): Credentials | null {
  return state && state.expiresAt > Date.now() + EXPIRY_SKEW_MS
    ? { token: state.accessToken, id: state.openId }
    : null
}

type RefreshResult = { kind: 'success'; tokens: OrganicAccountTokens } | { kind: 'rate-limited' }

async function refreshAccount(
  state: OrganicAccountState,
  clientId: string,
  clientSecret: string,
): Promise<RefreshResult> {
  const startedAt = Date.now()
  const response = await fetch(REFRESH_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'refresh_token',
      refresh_token: state.refreshToken,
    }),
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(REFRESH_TIMEOUT_MS),
  })

  if (response.status === 429) return { kind: 'rate-limited' }
  const body: unknown = response.ok ? await response.json() : null
  if (isRecord(body) && body.code === 40100) return { kind: 'rate-limited' }
  if (!isRecord(body) || body.code !== 0 || !isRecord(body.data)) {
    throw new Error('TikTok organic token renewal rejected')
  }

  const { access_token, refresh_token, expires_in, refresh_token_expires_in, open_id } = body.data
  if (!isText(access_token) || !isText(refresh_token)
    || !isTimestamp(expires_in) || !isTimestamp(refresh_token_expires_in)
    || (open_id !== undefined && open_id !== state.openId)) {
    throw new Error('Invalid TikTok organic token renewal')
  }

  const tokens: OrganicAccountTokens = {
    accessToken: access_token,
    refreshToken: refresh_token,
    expiresAt: startedAt + expires_in * 1000,
    refreshExpiresAt: startedAt + refresh_token_expires_in * 1000,
    openId: state.openId,
  }
  if (!isAccountState(tokens) || !usableCredentials(tokens) || tokens.refreshExpiresAt <= Date.now()) {
    throw new Error('Invalid TikTok organic token renewal expiration')
  }

  return { kind: 'success', tokens }
}

async function persistRenewal(state: OrganicAccountState, key: Buffer, leaseEtag: string): Promise<Credentials | null> {
  const envelope = seal(state, key)
  // A transient storage failure is safe to retry with the same envelope and fence.
  // Never retry the external exchange after receiving the replacement token pair.
  try {
    await writeAccount(envelope, leaseEtag)
    return usableCredentials(state)
  } catch (error) {
    if (!(error instanceof BlobPreconditionFailedError)) {
      try {
        await writeAccount(envelope, leaseEtag)
        return usableCredentials(state)
      } catch {
        // A previous write may have succeeded even if its response was lost.
      }
    }

    return usableCredentials((await readAccount(key))?.state)
  }
}

export async function getOrganicCredentials(): Promise<Credentials | null> {
  if (!organicAccountStorageConfigured()) return null

  try {
    const key = decodeBase64(process.env.TTWRAPPER_TIKTOK_TOKEN_KEY, 32)
    const record = await readAccount(key)
    if (!record) return null

    const { state, etag } = record
    const clientId = process.env.TIKTOK_CLIENT_ID
    const clientSecret = process.env.TIKTOK_CLIENT_SECRET
    const now = Date.now()

    // A stranded refreshing lease is an indeterminate exchange even after its
    // deadline: TikTok may already have consumed the old token. Keep serving the
    // last valid access token and require an operator to reauthorize rather than
    // replay a possibly rotated refresh token. A clear rate-limit rejection allows retry.
    if (state.expiresAt > now + REFRESH_BEFORE_MS || !clientId || !clientSecret
      || state.refreshExpiresAt <= now + EXPIRY_SKEW_MS
      || state.lease?.phase === 'refreshing' || (state.lease && state.lease.until > now)) {
      return usableCredentials(state)
    }

    let leaseEtag: string
    try {
      // The write must succeed before the provider call. The lease exceeds the
      // bounded provider request and credential-store writes, and its ETag fences
      // the final write against a concurrent operator replacement of the grant.
      leaseEtag = await writeAccount(seal({
        ...state,
        lease: { phase: 'refreshing', until: now + REFRESH_LEASE_MS },
      }, key), etag)
    } catch (error) {
      return error instanceof BlobPreconditionFailedError
        ? usableCredentials((await readAccount(key))?.state)
        : usableCredentials(state)
    }

    try {
      const refreshed = await refreshAccount(state, clientId, clientSecret)
      const replacement: OrganicAccountState = refreshed.kind === 'success'
        ? refreshed.tokens
        : { ...state, lease: { phase: 'backoff', until: Date.now() + RATE_LIMIT_BACKOFF_MS } }
      return await persistRenewal(replacement, key, leaseEtag)
    } catch {
      console.warn('TikTok organic token renewal did not complete')
      return usableCredentials(state)
    }
  } catch {
    // Avoid surfacing blob metadata, provider responses, or credentials.
    return null
  }
}
