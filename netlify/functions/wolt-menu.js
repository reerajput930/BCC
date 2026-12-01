// The menu for our Menu page, taken from BCC's public Wolt ordering page (Wolt Storefront), in
// German or English. Runs on Netlify, and inside the Vite dev server locally (vite.config.js).
// The menu is kept up to date in Wolt only; this shows it without prices (they live on Wolt).
// Wolt has no official menu API. The dishes come from the data built into the ordering page (all
// of them, in German, as Wolt serves it); English names and descriptions come from Wolt's English
// menu feed where it has them (it leaves out dishes offered only on the ordering page, which then
// stay German). Either can change without notice: the page then links to the ordering page.
// Photos are passed through this function, so visitors' browsers never contact Wolt for the menu
// (GDPR). A photo is only ever looked up by dish id, never from an address in the request.
import { siteInfo } from '../../src/siteInfo.js'

// "beyond-chai-and-curry-sf", the last part of the ordering page's address
const VENUE = new URL(siteInfo.orderUrl.de).pathname.split('/').filter(Boolean).pop()
const PAGE = siteInfo.orderUrl.de
const ENGLISH = `https://consumer-api.wolt.com/consumer-api/consumer-assortment/v1/venues/slug/${VENUE}/assortment?language=en`
const IMAGE_HOST = 'imageproxy.wolt.com'
const IMAGE_WIDTH = 600
const CACHE_MS = 60 * 60 * 1000
const TIMEOUT_MS = 8000
const MAX_IMAGE_BYTES = 3 * 1024 * 1024
const DIETS = ['vegan', 'vegetarian', 'gluten_free', 'halal']

const cacheHeaders = {
  'Cache-Control': 'public, max-age=600',
  'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=3600, stale-while-revalidate=86400',
  'Netlify-Vary': 'query=lang|image',
}

const cached = {}

const json = (body, headers = { 'Cache-Control': 'no-store' }) =>
  new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json', ...headers } })

const text = (value) => (typeof value === 'string' ? value.trim() : '')

function photoOf(item) {
  const url = URL.parse(item.images?.[0]?.url ?? '')
  return url?.protocol === 'https:' && url.hostname === IMAGE_HOST ? `${url.origin}${url.pathname}` : null
}

// The menu as built into the ordering page: { categories, items }
async function pageMenu() {
  const response = await fetch(PAGE, { headers: { Accept: 'text/html' }, signal: AbortSignal.timeout(TIMEOUT_MS) })
  if (!response.ok) throw new Error(`Wolt's ordering page answered ${response.status}`)
  const html = await response.text()
  const state = html.match(/<script[^>]*class="query-state"[^>]*>([\s\S]*?)<\/script>/)?.[1]
  if (!state) throw new Error('No menu data on the ordering page')
  const query = JSON.parse(state).queries?.find(
    ({ queryKey }) => queryKey?.[0] === 'venue-assortment' && queryKey?.[1] === 'category-listing',
  )
  const data = query?.state?.data
  if (!Array.isArray(data?.categories) || !Array.isArray(data?.items)) throw new Error('Menu data not found')
  return data
}

// English names and descriptions by id (dishes and categories), or none if the feed fails
async function englishTexts() {
  try {
    const response = await fetch(ENGLISH, { signal: AbortSignal.timeout(TIMEOUT_MS) })
    if (!response.ok) return new Map()
    const data = await response.json()
    return new Map([...(data.categories ?? []), ...(data.items ?? [])].map((entry) => [entry.id, entry]))
  } catch {
    return new Map()
  }
}

// { categories: [{ id, name, description, dishes: [{ id, name, description, diets, photo, soldOut }] }] }
async function menu(lang) {
  const hit = cached[lang]
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.menu
  const data = await pageMenu()
  const english = lang === 'en' ? await englishTexts() : new Map()

  const items = new Map((data.items ?? []).filter((item) => !item.is_cutlery).map((item) => [item.id, item]))
  const categories = (data.categories ?? [])
    .map((category) => ({
      id: text(category.slug) || text(category.id),
      name: text(english.get(category.id)?.name) || text(category.name),
      description: text(english.get(category.id)?.description) || text(category.description),
      dishes: (category.item_ids ?? [])
        .map((id) => items.get(id))
        .filter(Boolean)
        .map((item) => ({
          id: text(item.id),
          name: text(english.get(item.id)?.name) || text(item.name),
          description: text(english.get(item.id)?.description) || text(item.description),
          diets: (item.dietary_preferences ?? []).filter((diet) => DIETS.includes(diet)),
          photo: photoOf(item),
          soldOut: Boolean(item.disabled_info),
        }))
        .filter((dish) => /^[\da-f]+$/i.test(dish.id) && dish.name),
    }))
    .filter((category) => category.name && category.dishes.length)

  const result = { categories }
  cached[lang] = { at: Date.now(), menu: result }
  return result
}

async function photoResponse(id) {
  // dish ids are the same in both languages
  const { categories } = await menu('de')
  const source = categories.flatMap((category) => category.dishes).find((dish) => dish.id === id)?.photo
  if (!source) return new Response(null, { status: 404 })
  const response = await fetch(`${source}?w=${IMAGE_WIDTH}`, { signal: AbortSignal.timeout(TIMEOUT_MS) })
  const type = response.headers.get('content-type') ?? ''
  if (!response.ok || !type.startsWith('image/')) return new Response(null, { status: 502 })
  const bytes = await response.arrayBuffer()
  if (bytes.byteLength > MAX_IMAGE_BYTES) return new Response(null, { status: 502 })
  return new Response(bytes, { headers: { 'Content-Type': type, ...cacheHeaders } })
}

export default async function woltMenu(request) {
  if (request.method !== 'GET') return new Response(null, { status: 405 })
  const params = new URL(request.url).searchParams
  const image = params.get('image')
  const lang = params.get('lang') === 'en' ? 'en' : 'de'
  try {
    if (image) return await photoResponse(image)
    const { categories } = await menu(lang)
    return json(
      {
        categories: categories.map((category) => ({
          ...category,
          dishes: category.dishes.map(({ photo, ...dish }) => ({
            ...dish,
            photo: photo ? `/.netlify/functions/wolt-menu?image=${dish.id}` : null,
          })),
        })),
      },
      cacheHeaders,
    )
  } catch (error) {
    console.error(`Wolt menu failed: ${error.message}`)
    return image ? new Response(null, { status: 502 }) : json({ categories: [] })
  }
}
