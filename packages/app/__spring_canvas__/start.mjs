import { createServer } from "vite"

const sse = () => ({
  name: "spring-preview-sse",
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const url = new URL(req.url ?? "/", "http://localhost")
      if (url.pathname !== "/api/event") return next()
      if (req.method !== "GET") {
        res.statusCode = 405
        res.end("Method not allowed")
        return
      }
      res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive" })
      res.write(`data: ${JSON.stringify({ id: "evt_1", type: "server.connected", data: {} })}\n\n`)
      const timer = setInterval(() => res.write(": keepalive\n\n"), 10000)
      req.on("close", () => clearInterval(timer))
    })
  },
})

const port = Number(process.env.PORT ?? 5173)
const server = await createServer({ plugins: [sse()], server: { port, strictPort: true } })
await server.listen()
server.printUrls()
