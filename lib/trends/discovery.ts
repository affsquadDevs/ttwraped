import 'server-only'

import { unstable_cache } from 'next/cache'
import type { Feed, Market, Period, TrendResponse, TrendRow } from './markets'
import { getOrganicCredentials, organicAccountStorageConfigured } from './organic-account'

const TIKTOK_API = 'https://business-api.tiktok.com/open_api/v1.3/discovery/'
const TIKTOK_SITE = 'https://www.tiktok.com'
const DAY_MS = 24 * 60 * 60 * 1000

type Endpoint = 'trending_list/' | 'cml/trending_list/' | 'trending/search/' | 'trending/search/keyword/'
type Credentials = { token: string; id: string }

class MissingCredentialsError extends Error {}

function usesOrganicStorage(feed: Feed): boolean {
  return feed !== 'hashtags' && organicAccountStorageConfigured()
}

function environmentCredentials(feed: Feed): Credentials | null {
  const token = feed === 'hashtags'
    ? process.env.TIKTOK_ADVERTISER_ACCESS_TOKEN
    : process.env.TIKTOK_ACCOUNT_ACCESS_TOKEN
  const id = feed === 'hashtags'
    ? process.env.TIKTOK_ADVERTISER_ID
    : process.env.TIKTOK_ACCOUNT_OPEN_ID

  return token && id ? { token, id } : null
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

async function requestList(
  endpoint: Endpoint,
  token: string,
  params: Record<string, string>,
  field: 'list' | 'search_keywords',
): Promise<unknown[]> {
  const url = new URL(endpoint, TIKTOK_API)
  url.search = new URLSearchParams(params).toString()

  try {
    const response = await fetch(url, {
      headers: { 'Access-Token': token },
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    })
    if (response.ok) {
      const body: unknown = await response.json()
      if (isRecord(body) && body.code === 0 && isRecord(body.data)) {
        const list = body.data[field]
        if (Array.isArray(list)) return list
        // TikTok can return an empty data object when no search topics are available.
        if (endpoint === 'trending/search/' && Object.keys(body.data).length === 0) return []
      }
    }
  } catch {
    // Hide provider responses and request details from the public endpoint.
  }
  throw new Error('TikTok Discovery request failed')
}

function readText(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const text = value.trim()
  return text.length > 0 && text.length <= 255 ? text : undefined
}

function readCount(value: unknown): number | undefined {
  const count = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value
  return typeof count === 'number' && Number.isSafeInteger(count) && count >= 0 ? count : undefined
}

function searchLink(query: string): string {
  return `${TIKTOK_SITE}/search?q=${encodeURIComponent(query)}`
}

function readPreviewUrl(value: unknown): string | undefined {
  if (typeof value !== 'string' || value.length > 4096) return undefined

  try {
    const url = new URL(value)
    if (url.protocol === 'https:' && url.hostname && !url.username && !url.password) return url.href
  } catch {
    // A track can still be displayed if TikTok returns an invalid preview URL.
  }
}

function hashtagRow(value: unknown, index: number): TrendRow | undefined {
  if (!isRecord(value)) return undefined
  const id = readText(value.hashtag_id)
  const title = readText(value.hashtag_name)?.replace(/^#+/, '')
  if (!id || !title) return undefined

  return {
    id,
    title,
    rank: readCount(value.rank_position) || index + 1,
    views: readCount(value.views),
    posts: readCount(value.posts),
    href: `${TIKTOK_SITE}/tag/${encodeURIComponent(title)}`,
  }
}

function musicRankStats(history: unknown): Pick<TrendRow, 'dailyRankChange' | 'bestDailyRank'> {
  if (!Array.isArray(history)) return {}

  const ranks = new Map<number, number | undefined>()
  for (const entry of history) {
    if (!isRecord(entry) || typeof entry.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date)) continue

    const day = Date.parse(entry.date + 'T00:00:00Z')
    if (!Number.isFinite(day) || new Date(day).toISOString().slice(0, 10) !== entry.date) continue
    ranks.set(day, readCount(entry.rank_position_daily) || undefined)
  }
  if (ranks.size === 0) return {}

  const latestDay = Math.max(...Array.from(ranks.keys()))
  const latestRank = ranks.get(latestDay)
  const previousRank = ranks.get(latestDay - DAY_MS)
  const recentRanks = Array.from(ranks).flatMap(([day, rank]) => (
    rank !== undefined && day > latestDay - 30 * DAY_MS ? [rank] : []
  ))

  return {
    dailyRankChange: latestRank !== undefined && previousRank !== undefined ? previousRank - latestRank : undefined,
    bestDailyRank: recentRanks.length > 0 ? Math.min(...recentRanks) : undefined,
  }
}

function musicRow(value: unknown, index: number): TrendRow | undefined {
  if (!isRecord(value)) return undefined
  const id = readText(value.commercial_music_id)
  const title = readText(value.commercial_music_name)
  if (!id || !title) return undefined
  const artist = readText(value.artist)

  return {
    id,
    title,
    subtitle: artist,
    previewUrl: readPreviewUrl(value.preview_url),
    rank: readCount(value.rank_position) || index + 1,
    ...musicRankStats(value.trending_history),
    href: searchLink(artist ? `${title} ${artist}` : title),
  }
}

function keywordRow(value: unknown, index: number): TrendRow | undefined {
  const title = readText(value)
  return title ? { id: title, rank: index + 1, title, href: searchLink(title) } : undefined
}

function normalizeRows(
  list: unknown[],
  limit: number,
  normalize: (value: unknown, index: number) => TrendRow | undefined,
): TrendRow[] {
  const rows = new Map<string, TrendRow>()
  list.slice(0, limit).forEach((value, index) => {
    const row = normalize(value, index)
    if (row && !rows.has(row.id)) rows.set(row.id, row)
  })
  if (list.length > 0 && rows.size === 0) throw new Error('Unexpected TikTok Discovery results')
  return Array.from(rows.values())
}

function ready(rows: TrendRow[], seed?: string): Extract<TrendResponse, { status: 'ready' }> {
  return { status: 'ready', updatedAt: new Date().toISOString(), rows, seed }
}

const cachedTrends = unstable_cache(
  async (feed: Feed, country: Market, period: Period) => {
    // Credentials never become cache key arguments or part of the cached response.
    const credentials = usesOrganicStorage(feed) ? await getOrganicCredentials() : environmentCredentials(feed)
    if (!credentials) throw new MissingCredentialsError('TikTok Discovery credentials missing')
    const { token, id } = credentials

    if (feed === 'hashtags') {
      const list = await requestList('trending_list/', token, {
        advertiser_id: id,
        discovery_type: 'HASHTAG',
        country_code: country,
        date_range: period,
      }, 'list')
      return ready(normalizeRows(list, 200, hashtagRow))
    }

    if (feed === 'music') {
      const list = await requestList('cml/trending_list/', token, {
        business_id: id,
        country_code: country,
        date_range: period,
      }, 'list')
      return ready(normalizeRows(list, 100, musicRow))
    }

    const params = { business_id: id, is_personalized: 'false' }
    const list = await requestList('trending/search/', token, params, 'search_keywords')
    const topics = normalizeRows(list, 20, keywordRow)
    if (feed === 'topics') return ready(topics)

    const seed = topics[0]?.title ?? 'travel'
    const suggestions = await requestList(
      'trending/search/keyword/', token, { ...params, query: seed }, 'search_keywords',
    )
    return ready(normalizeRows(suggestions, 20, keywordRow), seed)
  },
  ['tiktok-discovery-v3'],
  { revalidate: 900 },
)

export async function getTrends(feed: Feed, country: Market, period: Period): Promise<TrendResponse> {
  if (!usesOrganicStorage(feed) && !environmentCredentials(feed)) return { status: 'unavailable' }

  try {
    // Organic keyword endpoints lack country and period filters.
    return await (feed === 'topics' || feed === 'ideas'
      ? cachedTrends(feed, 'US', '7DAY')
      : cachedTrends(feed, country, period))
  } catch (error) {
    // A missing grant can be provisioned during this deployment. Do not cache it.
    if (error instanceof MissingCredentialsError) return { status: 'unavailable' }
    throw error
  }
}
