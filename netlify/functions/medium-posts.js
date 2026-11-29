// The latest Medium stories for the Journal, from the account's public RSS feed (the account:
// siteInfo.medium). Runs on Netlify, and inside the Vite dev server locally (vite.config.js).
// Browsers may not read the feed from another site, and pictures are passed through this function,
// so visitors' browsers never contact Medium unless they open a story (GDPR).
// An image is only ever looked up by story id, never from a web address in the request.
import { siteInfo } from '../../src/siteInfo.js'

const FEED = siteInfo.medium.replace('medium.com/', 'medium.com/feed/')
const POST_COUNT = 6
const CACHE_MS = 30 * 60 * 1000
const TIMEOUT_MS = 8000
const MAX_IMAGE_BYTES = 5 * 1024 * 1024
// Where Medium keeps story pictures (its feed also holds a tracking pixel, which this leaves out)
const IMAGE_HOSTS = ['cdn-images-1.medium.com', 'miro.medium.com']

const cacheHeaders = {
  'Cache-Control': 'public, max-age=300',
  'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=1800, stale-while-revalidate=86400',
  'Netlify-Vary': 'query=image',
}

let cached = null

const json = (body, headers = { 'Cache-Control': 'no-store' }) =>
  new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json', ...headers } })

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
const decode = (text) =>
  text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, name) => {
    if (name[0] !== '#') return entities[name.toLowerCase()] ?? match
    const code = name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : Number(name.slice(1))
    return code <= 0x10ffff ? String.fromCodePoint(code) : match
  })

const plainText = (html) =>
  decode(html.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()

const shorten = (text, length) => (text.length > length ? `${text.slice(0, length - 1).trimEnd()}…` : text)

// The content of a tag in one story, without its CDATA wrapper
function tag(item, name) {
  const value = item.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`))?.[1] ?? ''
  return value.replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, '$1').trim()
}

function pictureIn(html) {
  for (const [, address] of html.matchAll(/<img[^>]+src="([^"]+)"/g)) {
    const url = URL.parse(decode(address))
    if (url?.protocol === 'https:' && IMAGE_HOSTS.includes(url.hostname)) return url.href
  }
  return null
}

export function readFeed(xml) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
    .map(([, item]) => {
      // "full" accounts send content:encoded, others a description with a short preview
      const body = tag(item, 'content:encoded') || tag(item, 'description')
      const paragraph = [...body.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map(([, p]) => plainText(p)).find(Boolean)
      const link = URL.parse(decode(tag(item, 'link')))
      const date = new Date(tag(item, 'pubDate'))
      return {
        id: tag(item, 'guid').match(/\/p\/([\da-f]+)/)?.[1],
        title: plainText(tag(item, 'title')),
        // without Medium's "?source=rss…" tracking
        url: link?.protocol === 'https:' ? link.origin + link.pathname : null,
        date: Number.isNaN(date.getTime()) ? null : date.toISOString(),
        excerpt: shorten(paragraph ?? '', 160),
        source: pictureIn(body),
      }
    })
    .filter((post) => post.id && post.title && post.url)
    .slice(0, POST_COUNT)
}

async function latestPosts() {
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.posts
  const response = await fetch(FEED, { signal: AbortSignal.timeout(TIMEOUT_MS) })
  if (!response.ok) throw new Error(`Medium answered ${response.status}`)
  const posts = readFeed(await response.text())
  cached = { at: Date.now(), posts }
  return posts
}

async function imageResponse(posts, id) {
  const source = posts.find((post) => post.id === id)?.source
  if (!source) return new Response(null, { status: 404 })
  const response = await fetch(source, { signal: AbortSignal.timeout(TIMEOUT_MS) })
  const type = response.headers.get('content-type') ?? ''
  if (!response.ok || !type.startsWith('image/')) return new Response(null, { status: 502 })
  const bytes = await response.arrayBuffer()
  if (bytes.byteLength > MAX_IMAGE_BYTES) return new Response(null, { status: 502 })
  return new Response(bytes, { headers: { 'Content-Type': type, ...cacheHeaders } })
}

export default async function mediumPosts(request) {
  if (request.method !== 'GET') return new Response(null, { status: 405 })
  const imageId = new URL(request.url).searchParams.get('image')
  try {
    const posts = await latestPosts()
    if (imageId) return await imageResponse(posts, imageId)
    return json(
      {
        posts: posts.map(({ source, ...post }) => ({
          ...post,
          image: source ? `/.netlify/functions/medium-posts?image=${post.id}` : null,
        })),
      },
      cacheHeaders,
    )
  } catch (error) {
    console.error(`Medium stories failed: ${error.message}`)
    return imageId ? new Response(null, { status: 502 }) : json({ posts: [] })
  }
}
