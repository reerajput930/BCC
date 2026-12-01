import { existsSync, readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import chatLead from './netlify/functions/chat-lead.js'
import instagramPosts from './netlify/functions/instagram-posts.js'
import mediumPosts from './netlify/functions/medium-posts.js'
import woltMenu from './netlify/functions/wolt-menu.js'
import googleReviews from './netlify/functions/google-reviews.js'

// The optional WhatsApp server (server/, port 3001) answers at /api
const api = { '/api': 'http://localhost:3001' }

// Netlify runs these after deploying; locally they run inside the dev server
const functions = {
  'chat-lead': chatLead,
  'instagram-posts': instagramPosts,
  'medium-posts': mediumPosts,
  'wolt-menu': woltMenu,
  'google-reviews': googleReviews,
}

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

// The functions' settings from .env, for the server side only (never sent to the browser). Read
// straight from the files each time the dev server (re)starts, which it does by itself after .env
// changes. Vite's own loadEnv prefers values already in process.env, so it would keep the ones
// from the first start: a password added later would never arrive.
const serverEnvPrefixes = ['SMTP_', 'CHAT_EMAIL_', 'FEEDFRAMER_', 'GOOGLE_']

function serverEnv(mode) {
  const values = {}
  for (const file of ['.env', '.env.local', `.env.${mode}`, `.env.${mode}.local`]) {
    if (existsSync(file)) Object.assign(values, parseEnv(readFileSync(file, 'utf8')))
  }
  return Object.fromEntries(
    Object.entries(values).filter(([key]) => serverEnvPrefixes.some((prefix) => key.startsWith(prefix))),
  )
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  Object.assign(process.env, serverEnv(mode))
  return {
    plugins: [react(), netlifyFunctionsDev()],
    server: { proxy: api },
    preview: { proxy: api },
  }
})
