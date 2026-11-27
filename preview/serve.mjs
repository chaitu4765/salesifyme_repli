import { createServer } from "node:http"
import { readFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { resolve, sep, extname } from "node:path"

const root = fileURLToPath(new URL("./", import.meta.url))
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname)
    const path = resolve(root, "." + (pathname === "/" ? "/index.html" : pathname))
    if (!path.startsWith(root.endsWith(sep) ? root : root + sep)) { response.writeHead(403); response.end(); return }
    const body = await readFile(path)
    response.writeHead(200, { "Content-Type": extname(path) === ".js" ? "text/javascript" : extname(path) === ".html" ? "text/html" : "application/octet-stream", "Cache-Control": "no-store" })
    response.end(body)
  } catch { response.writeHead(404); response.end("Not found") }
})

const host = "127.0.0.1"
let port = 4173
server.on("error", error => {
  if (error.code !== "EADDRINUSE" || port >= 65535) throw error
  port += 1
  server.listen(port, host)
})
server.on("listening", () => console.log(`SalesifyMe preview: http://${host}:${port}/`))
server.listen(port, host)
