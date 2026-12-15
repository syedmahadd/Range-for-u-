import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'

const types = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  svg: 'image/svg+xml',
  webp: 'image/webp',
  woff2: 'font/woff2'
}

const port = Number(process.env.PORT || 4288)

createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
  const file = path === '/' ? 'index.html' : path.replace(/^\/+/, '')
  const type = types[file.split('.').pop()]

  if (type && /^(?:assets\/)?[\w-]+\.\w+$/.test(file)) {
    try {
      const bytes = await readFile(new URL(file, import.meta.url))
      res.writeHead(200, {'content-type': type})
      return res.end(bytes)
    } catch {}
  }

  res.writeHead(404, {'content-type': 'text/plain; charset=utf-8'})
  res.end('Not found')
}).listen(port, '0.0.0.0', () => {
  console.log(`Range For U listening on port ${port}`)
})
