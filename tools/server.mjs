import { createServer } from 'node:http'
import { bundle } from './build.mjs'

const portArg = process.argv.indexOf('--port')
const port = Number(portArg > -1 ? process.argv[portArg + 1] : process.env.PORT ?? 4174)
const server = createServer(async (req,res) => {
  const path = req.url.split('?')[0]
  if (!['/','/index.html'].includes(path)) { res.writeHead(404); res.end(); return }
  try {
    const { html } = await bundle()
    res.writeHead(200, {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
    res.end(html)
  } catch (error) {
    console.error(error)
    res.writeHead(500); res.end('Game build failed. See the terminal.')
  }
})
server.listen(port,'127.0.0.1',() => console.log('Unsubscribe! • http://127.0.0.1:' + server.address().port))
