// Servidor local de la presentación. Funciona con Node sin instalar dependencias.
import { spawn } from 'node:child_process'
import { constants } from 'node:fs'
import { lstat, open, realpath } from 'node:fs/promises'
import { createServer, request } from 'node:http'
import { extname, join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { fileURLToPath } from 'node:url'
import { createGzip } from 'node:zlib'

const host = '127.0.0.1'
const port = 4173
const authority = host + ':' + port
const url = 'http://' + authority + '/'
const root = fileURLToPath(new URL('../dist', import.meta.url))
const marker = 'a-campo-abierto'
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.ogg': 'audio/ogg',
}
const policy = [
  "default-src 'self'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' https://www.youtube.com",
  "frame-src https://www.youtube-nocookie.com",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "object-src 'none'",
  "form-action 'none'",
].join('; ')

async function serve(req, res) {
  const fail = (status) => res.writeHead(status).end()
  if (req.headers.host !== authority) return fail(403)
  if (req.headers.origin && req.headers.origin !== 'http://' + authority) return fail(403)
  if (req.headers['sec-fetch-site'] === 'cross-site' && req.headers['sec-fetch-mode'] !== 'navigate') {
    return fail(403)
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return fail(405)
  let file
  try {
    const path = decodeURIComponent(req.url.split('?')[0])
    if (!path.startsWith('/') || /[/][/.]|[\\\x00-\x1f]/.test(path)) return fail(400)
    const filename = join(root, path, extname(path) ? '' : 'index.html')
    const mime = types[extname(filename)]
    // Solo entregamos archivos regulares de dist, sin enlaces en ningún nivel de la ruta.
    if (!mime || (await realpath(filename)) !== filename) return fail(404)
    file = await open(filename, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK)
    const info = await file.stat()
    if (!info.isFile() || info.nlink !== 1) return fail(404)
    res.setHeader('Content-Type', mime)
    res.setHeader('X-Presentacion', marker)
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive')
    res.setHeader('Content-Security-Policy', policy)
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'no-referrer')
    const audio = mime.startsWith('audio/')
    if (audio) res.setHeader('Accept-Ranges', 'bytes')
    const slice = audio && /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '')
    const compress = /^(text\/|image\/svg)/.test(mime) && /\bgzip\b/.test(req.headers['accept-encoding'])
    let segment
    if (slice) {
      const start = Number(slice[1])
      const end = Math.min(slice[2] ? Number(slice[2]) : Infinity, info.size - 1)
      if (start > end) {
        res.setHeader('Content-Range', 'bytes */' + info.size)
        return fail(416)
      }
      segment = { start, end }
      res.statusCode = 206
      res.setHeader('Content-Range', 'bytes ' + start + '-' + end + '/' + info.size)
      res.setHeader('Content-Length', end - start + 1)
    } else if (compress) res.setHeader('Content-Encoding', 'gzip')
    else res.setHeader('Content-Length', info.size)
    if (req.method === 'HEAD') return res.end()
    const stream = file.createReadStream(segment)
    if (compress) await pipeline(stream, createGzip(), res)
    else await pipeline(stream, res)
  } catch {
    if (!res.headersSent) fail(404)
    else res.destroy()
  } finally {
    await file?.close()
  }
}

function show() {
  console.log('\nA campo abierto con Isaí\nSolo en esta computadora → ' + url)
  if (process.argv.includes('--open')) {
    const browser = spawn('/usr/bin/open', [url], { stdio: 'ignore' })
    browser.on('error', () => console.log('Abre la dirección de arriba en tu navegador.'))
  }
}

function alreadyRunning() {
  return new Promise((resolve) => {
    const probe = request(url, { method: 'HEAD', agent: false }, (response) => {
      response.resume()
      resolve(response.statusCode === 200 && response.headers['x-presentacion'] === marker)
    })
    probe.setTimeout(1500, () => probe.destroy())
    probe.on('error', () => resolve(false))
    probe.end()
  })
}

async function start() {
  const index = join(root, 'index.html')
  if ((await realpath(index)) !== index || !(await lstat(index)).isFile()) throw new Error()
  const server = createServer(serve)
  server.once('error', async (error) => {
    if (error.code === 'EADDRINUSE' && (await alreadyRunning())) {
      show()
      console.log('La presentación ya se está ejecutando en otra ventana.')
    } else {
      console.error('El puerto local ' + port + ' no está disponible. Cierra el programa que lo ocupa.')
      process.exitCode = 1
    }
  })
  server.listen(port, host, () => {
    show()
    console.log(
      'Mantén esta ventana abierta mientras presentas.\nPara terminar, pulsa Control + C aquí.\n',
    )
    process.once('SIGINT', () => {
      console.log('\nPresentación cerrada.')
      server.close()
      server.closeAllConnections()
    })
  })
}
start().catch(() => {
  console.error('Falta la presentación compilada. Comprueba que web/dist esté en el paquete.')
  process.exitCode = 1
})
