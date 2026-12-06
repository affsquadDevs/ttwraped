import type { NextRequest } from 'next/server'

export const dynamic = 'force-dynamic'

function callbackResponse(message: string, status = 200) {
  return new Response(message, {
    status,
    headers: {
      'Cache-Control': 'private, no-store',
      'Content-Type': 'text/plain; charset=utf-8',
      'Referrer-Policy': 'no-referrer',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  })
}

export function GET(request: NextRequest) {
  const { search, searchParams } = request.nextUrl

  if (!search) {
    return callbackResponse(
      'TikTok advertiser callback is ready. Begin from the Advertiser authorization URL in TikTok for Business.',
    )
  }

  const codes = searchParams.getAll('auth_code')
  if (searchParams.has('error') || searchParams.has('error_description') || codes.length !== 1 || !codes[0].trim()) {
    return callbackResponse(
      'A usable advertiser authorization code is required. Restart advertiser authorization in TikTok for Business.',
      400,
    )
  }

  // The operator exchanges the one-time code separately using private app credentials.
  return callbackResponse(
    'Advertiser authorization code received. Use the auth_code from the address bar for the server-side token exchange.',
  )
}
