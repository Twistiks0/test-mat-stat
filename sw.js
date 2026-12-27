const cacheName = 'test-mat-stat-v1'
const files = ['index.html', 'style.css', 'exam.js', 'theory.js', 'app.js', 'mascot.svg', 'icon.png']
const base = self.registration.scope

function refresh() {
  return caches.open(cacheName).then(cache =>
    cache.addAll(files.map(file => new Request(base + file, {cache:'no-cache'})))
  )
}

self.addEventListener('install', event => {
  event.waitUntil(refresh())
})

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  url.search = ''
  if (event.request.method !== 'GET' || !url.href.startsWith(base)) return
  const file = url.href.slice(base.length) || 'index.html'
  if (!files.includes(file)) return

  if (event.request.mode === 'navigate') {
    event.waitUntil(refresh().catch(() => {}))
  }
  event.respondWith(caches.match(base + file, {cacheName}).then(hit => hit || fetch(event.request)))
})
