const OFFLINE_PAGE = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>TTWrapper Trends · Offline</title>
    <style>
      body { margin: 0; padding: 3rem 1.5rem; background: #0f0a1e; color: #fff; font: 1rem/1.5 system-ui, sans-serif; }
      main { max-width: 32rem; margin: auto; }
      a { color: #fbbf24; }
    </style>
  </head>
  <body>
    <main>
      <h1>You're offline</h1>
      <p>Reconnect to view the latest TikTok trends.</p>
      <a href="/trends">Try again</a>
    </main>
  </body>
</html>`

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Only Trends document navigations get an offline response. API and asset requests stay on the network.
  if (
    request.method !== 'GET' ||
    request.mode !== 'navigate' ||
    url.origin !== self.location.origin ||
    (url.pathname !== '/trends' && url.pathname !== '/trends/')
  ) return

  event.respondWith(fetch(request).catch(() => new Response(OFFLINE_PAGE, {
    status: 503,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })))
})
