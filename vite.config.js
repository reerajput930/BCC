import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import chatLead from './netlify/functions/chat-lead.js'
import instagramPosts from './netlify/functions/instagram-posts.js'

// The optional WhatsApp server (server/, port 3001) answers at /api
const api = { '/api': 'http://localhost:3001' }

// Netlify runs these after deploying; locally they run inside the dev server
const functions = { 'chat-lead': chatLead, 'instagram-posts': instagramPosts }

function netlifyFunctionsDev() {
  return {
    name: 'netlify-functions-dev',
    configureServer(server) {
      for (const [name, handler] of Object.entries(functions)) {
        server.middlewares.use(`/.netlify/functions/${name}`, async (req, res) => {
          const chunks = []
          for await (const chunk of req) chunks.push(chunk)
          const headers = {}
          if (req.headers['content-type']) headers['Content-Type'] = req.headers['content-type']
          if (req.headers.origin) headers.Origin = req.headers.origin
          const request = new Request(`http://${req.headers.host}${req.originalUrl}`, {
            method: req.method,
            headers,
            body: req.method === 'POST' ? Buffer.concat(chunks) : undefined,
          })
          const response = await handler(request)
          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          res.end(Buffer.from(await response.arrayBuffer()))
        })
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Settings from .env, for the server side only (never sent to the browser)
  Object.assign(process.env, loadEnv(mode, process.cwd(), ['SMTP_', 'CHAT_EMAIL_', 'INSTAGRAM_']))
  return {
    plugins: [react(), netlifyFunctionsDev()],
    server: { proxy: api },
    preview: { proxy: api },
  }
})
