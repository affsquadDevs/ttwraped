import { createHash } from 'node:crypto'
import type { NextRequest } from 'next/server'

export const dynamic = 'force-dynamic'

const localSetupState = /^ttw-local-[A-Za-z0-9_-]{32}$/
const callbackScript = `
  const result = document.getElementById('callback-status')
  document.getElementById('copy-result').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      result.textContent = 'Copied. Paste the result in the private setup form.'
    } catch {
      result.textContent = 'Copy the full address from your browser’s address bar.'
    }
  })
  document.getElementById('finish-local-setup')?.addEventListener('click', () => {
    const query = new URLSearchParams(window.location.search)
    const codes = query.getAll('code')
    const states = query.getAll('state')
    if (query.has('error') || codes.length !== 1 || !codes[0].trim() ||
        states.length !== 1 || !${localSetupState}.test(states[0])) {
      result.textContent = 'Return to the private setup form and restart authorization.'
      return
    }

    const fragment = new URLSearchParams({ code: codes[0], state: states[0] })
    window.location.assign('http://127.0.0.1:50589/account-return#' + fragment.toString())
  })
`
const scriptHash = createHash('sha256').update(callbackScript).digest('base64')

function respond(status: number, title: string, detail: string, action?: 'local' | 'copy') {
  return new Response(`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
  body { margin: 4rem auto; max-width: 39rem; padding: 0 1.25rem; font: 1rem/1.6 system-ui, sans-serif; color: #141124; }
  h1 { line-height: 1.2; } button { margin: 0 .45rem .45rem 0; padding: .6rem 1rem; font: inherit; cursor: pointer; }
</style>
<main><h1>${title}</h1><p>${detail}</p>
${action ? `${action === 'local' ? '<button id="finish-local-setup" type="button">Finish local setup</button>' : ''}
<button id="copy-result" type="button">Copy authorization result</button>
<p id="callback-status" role="status"></p><script>${callbackScript}</script>` : ''}
</main></html>`, {
    status,
    headers: {
      'Cache-Control': 'private, no-store',
      'Content-Security-Policy': `default-src 'none'; script-src 'sha256-${scriptHash}'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'`,
      'Content-Type': 'text/html; charset=utf-8',
      'Referrer-Policy': 'no-referrer',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  })
}

export function GET(request: NextRequest) {
  const { search, searchParams } = request.nextUrl
  if (!search) {
    return respond(200, 'TikTok account callback ready', 'Start from the private setup form to authorize TTWrapper Trends.')
  }

  const codes = searchParams.getAll('code')
  const states = searchParams.getAll('state')
  if (searchParams.has('error') || codes.length !== 1 || !codes[0].trim() ||
      states.length !== 1 || !states[0].trim()) {
    return respond(400, 'TikTok account authorization incomplete', 'Return to the private setup form and open its TikTok authorization link.')
  }

  const isLocalSetup = localSetupState.test(states[0])
  const detail = isLocalSetup
    ? 'Select Finish local setup to return to the private setup running on this computer. If it does not open, come back and copy the authorization result.'
    : 'Copy this result and paste it into the private TTWrapper Trends setup form.'
  return respond(200, 'TikTok account authorization received', detail, isLocalSetup ? 'local' : 'copy')
}
