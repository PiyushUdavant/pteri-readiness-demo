// Local preview only: npm start, then open http://localhost:4173. Render serves public/ by itself.
const http = require('http'), fs = require('fs'), path = require('path')
const root = path.join(__dirname, 'public'), port = process.env.PORT || 4173
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' }
http.createServer((req, res) => {
  const name = req.url.split('?')[0]
  const file = path.join(root, name === '/' ? 'index.html' : path.normalize(name))
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); return res.end('Not found') }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' })
  fs.createReadStream(file).pipe(res)
}).listen(port, () => console.log(`Demo on http://localhost:${port}`))
