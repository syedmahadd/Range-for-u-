import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(fileURLToPath(import.meta.url))
const port = Number(process.env.PORT) || 10000

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8'
}

const server = createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { allow: 'GET, HEAD' })
    return res.end('Method not allowed')
  }

  let pathname
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
  } catch {
    res.writeHead(400)
    return res.end('Bad request')
  }

  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '')
  const filePath = path.resolve(root, relative)

  // Prevent requests from escaping the website folder.
  if (filePath !== root && !filePath.startsWith(root + path.sep)) {
    res.writeHead(403)
    return res.end('Forbidden')
  }

  try {
    const data = await readFile(filePath)
    const contentType = types[path.extname(filePath).toLowerCase()] || 'application/octet-stream'
    res.writeHead(200, {
      'content-type': contentType,
      'x-content-type-options': 'nosniff',
      'cache-control': path.extname(filePath).toLowerCase() === '.html'
        ? 'no-cache'
        : 'public, max-age=86400'
    })
    return res.end(req.method === 'HEAD' ? undefined : data)
  } catch (error) {
    const status = error.code === 'ENOENT' || error.code === 'EISDIR' ? 404 : 500
    res.writeHead(status, { 'content-type': 'text/plain; charset=utf-8' })
    return res.end(status === 404 ? 'Not found' : 'Server error')
  }
})

server.listen(port, '0.0.0.0', () => {
  console.log(`Range For U listening on 0.0.0.0:${port}`)
})

server.on('error', error => {
  console.error('Range For U server error:', error)
  process.exitCode = 1
})
