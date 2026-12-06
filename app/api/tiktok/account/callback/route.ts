import { createHash } from 'node:crypto'
import type { NextRequest } from 'next/server'

export const dynamic = 'force-dynamic'

const copyScript = `
  document.querySelector('button').addEventListener('click', async () => {
    const result = document.querySelector('[role="status"]')
    try {
      await navigator.clipboard.writeText(window.location.href)
      result.textContent = 'Copied. Paste the result in the private setup form.'
    } catch {
      result.textContent = 'Copy the full address from your browser’s address bar.'
    }
  })
`
const scriptHash = createHash('sha256').update(copyScript).digest('base64')

function respond(status: number, title: string, detail: string, copy = false) {
  return new Response(`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
  body { margin: 4rem auto; max-width: 39rem; padding: 0 1.25rem; font: 1rem/1.6 system-ui, sans-serif; color: #141124; }
  h1 { line-height: 1.2; } button { padding: .6rem 1rem; font: inherit; cursor: pointer; }
</style>
<main><h1>${title}</h1><p>${detail}</p>
${copy ? `<button type="button">Copy authorization result</button><p role="status"></p><script>${copyScript}</script>` : ''}
</main></html>`, {
    status,
    headers: {
      'Cache-Control': 'private, no-store',
      'Content-Security-Policy': `default-src 'none'; script-src 'sha256-${scriptHash}'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'`,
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

  return respond(200, 'TikTok account authorization received',
    'Copy this result and paste it into the private TTWrapper Trends setup form.', true)
}
