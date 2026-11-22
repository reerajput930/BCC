// The latest Instagram posts for the Journal, from the official Instagram API. Runs on Netlify, and
// inside the Vite dev server locally (vite.config.js). Needs INSTAGRAM_ACCESS_TOKEN (.env.example);
// without it the Journal keeps its placeholders.
// Photos are passed through this function, so visitors' browsers never contact Instagram (GDPR).
// An image is only ever looked up by post id, never from a web address in the request.
const API = 'https://graph.instagram.com/me/media'
const FIELDS = 'id,caption,media_type,media_url,thumbnail_url,permalink'
const POST_COUNT = 9 // the spots in the Journal's grid
const CACHE_MS = 30 * 60 * 1000
const TIMEOUT_MS = 8000
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

const cacheHeaders = {
  'Cache-Control': 'public, max-age=300',
  'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=1800, stale-while-revalidate=86400',
  // The post list and each photo are separate entries in Netlify's cache
  'Netlify-Vary': 'query=image',
}

let cached = null

const json = (body, headers = { 'Cache-Control': 'no-store' }) =>
  new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json', ...headers } })

// The first line of the caption without its hashtags, short enough for the grid
function shortCaption(text = '') {
  const line =
    text
      .replace(/#[\p{L}\p{N}_]+/gu, '')
      .split('\n')
      .map((part) => part.trim())
      .find(Boolean) ?? ''
  return line.length > 64 ? `${line.slice(0, 61).trimEnd()}…` : line
}

async function latestPosts(token) {
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.posts
  const url = new URL(API)
  url.searchParams.set('fields', FIELDS)
  url.searchParams.set('limit', '24')
  url.searchParams.set('access_token', token)
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) })
  if (!response.ok) throw new Error(`Instagram answered ${response.status}`)
  const { data = [] } = await response.json()
  const posts = data
    .map((item) => ({
      id: String(item.id),
      // Videos show their cover image. Instagram can leave media_url out (e.g. copyright flags).
      source: item.media_type === 'VIDEO' ? item.thumbnail_url : item.media_url,
      permalink: item.permalink,
      caption: shortCaption(item.caption),
    }))
    .filter(
      (post) =>
        /^\d+$/.test(post.id) && post.source?.startsWith('https://') && post.permalink?.startsWith('https://www.instagram.com/'),
    )
    .slice(0, POST_COUNT)
  cached = { at: Date.now(), posts }
  return posts
}

async function imageResponse(posts, id) {
  const post = posts.find((candidate) => candidate.id === id)
  if (!post) return new Response(null, { status: 404 })
  const response = await fetch(post.source, { signal: AbortSignal.timeout(TIMEOUT_MS) })
  const type = response.headers.get('content-type') ?? ''
  if (!response.ok || !type.startsWith('image/')) {
    // Instagram's photo addresses expire: get fresh ones next time
    cached = null
    return new Response(null, { status: 502 })
  }
  const bytes = await response.arrayBuffer()
  if (bytes.byteLength > MAX_IMAGE_BYTES) return new Response(null, { status: 502 })
  return new Response(bytes, { headers: { 'Content-Type': type, ...cacheHeaders } })
}

export default async function instagramPosts(request) {
  if (request.method !== 'GET') return new Response(null, { status: 405 })
  const token = process.env.INSTAGRAM_ACCESS_TOKEN
  if (!token) return json({ posts: [] })

  const imageId = new URL(request.url).searchParams.get('image')
  try {
    const posts = await latestPosts(token)
    if (imageId) return await imageResponse(posts, imageId)
    return json(
      {
        posts: posts.map(({ id, permalink, caption }) => ({
          id,
          permalink,
          caption,
          image: `/.netlify/functions/instagram-posts?image=${id}`,
        })),
      },
      cacheHeaders,
    )
  } catch (error) {
    console.error(`Instagram posts failed: ${error.message.replaceAll(token, '[token]')}`)
    return imageId ? new Response(null, { status: 502 }) : json({ posts: [] })
  }
}
