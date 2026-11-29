// BCC's rating and Google's 5 most relevant reviews, from the Places API (New), for the Reviews
// section on Home. Runs on Netlify, and inside the Vite dev server locally (vite.config.js).
// Needs GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID (.env.example); without them the section shows
// placeholders. Google's rules don't allow storing reviews, so nothing is cached: each visit asks
// Google again (a billed request). Reviewer photos are passed along inside the answer, so
// visitors' browsers never contact Google (GDPR).
const API = 'https://places.googleapis.com/v1/places/'
const FIELDS = 'rating,userRatingCount,googleMapsUri,reviews'
const TIMEOUT_MS = 8000
const LIMIT = 30 // requests per visitor…
const WINDOW_MS = 10 * 60 * 1000 // …in this time, so nobody can run up the bill. Best effort per instance
const recent = new Map()

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })

const httpsUrl = (value) => (typeof value === 'string' && value.startsWith('https://') ? value : null)

function overLimit(visitor) {
  const now = Date.now()
  for (const [key, times] of recent) {
    const current = times.filter((time) => now - time < WINDOW_MS)
    if (current.length) recent.set(key, current)
    else recent.delete(key)
  }
  const times = recent.get(visitor) ?? []
  if (times.length >= LIMIT) return true
  recent.set(visitor, [...times, now])
  return false
}

// The reviewer's small profile photo as a data address, or null (the card then shows an initial)
async function avatarData(uri) {
  if (!uri?.startsWith('https://lh3.googleusercontent.com/')) return null
  try {
    const response = await fetch(uri, { signal: AbortSignal.timeout(4000) })
    const type = response.headers.get('content-type') ?? ''
    if (!response.ok || !type.startsWith('image/')) return null
    const bytes = Buffer.from(await response.arrayBuffer())
    return bytes.length <= 80_000 ? `data:${type};base64,${bytes.toString('base64')}` : null
  } catch {
    return null
  }
}

export default async function googleReviews(request) {
  if (request.method !== 'GET') return new Response(null, { status: 405 })
  const { GOOGLE_PLACES_API_KEY: key, GOOGLE_PLACE_ID: placeId } = process.env
  if (!key || !placeId) return json({ configured: false, reviews: [] })
  // On Netlify every request carries the visitor's address; locally (no address) there's no limit
  const visitor = request.headers.get('x-nf-client-connection-ip')
  if (visitor && overLimit(visitor)) return json({ configured: true, reviews: [] }, 429)

  const lang = new URL(request.url).searchParams.get('lang') === 'de' ? 'de' : 'en'
  try {
    const response = await fetch(`${API}${encodeURIComponent(placeId)}?languageCode=${lang}`, {
      headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': FIELDS },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!response.ok) throw new Error(`Google answered ${response.status}`)
    const place = await response.json()

    const reviews = await Promise.all(
      (place.reviews ?? []).map(async (review) => ({
        // As written: the original text, not Google's translation
        text: (review.originalText?.text ?? review.text?.text ?? '').trim(),
        language: review.originalText?.languageCode ?? review.text?.languageCode ?? null,
        rating: Math.min(5, Math.max(1, Math.round(Number(review.rating) || 5))),
        time: review.relativePublishTimeDescription ?? '',
        author: review.authorAttribution?.displayName || 'Google',
        authorUrl: httpsUrl(review.authorAttribution?.uri),
        avatar: await avatarData(review.authorAttribution?.photoUri),
        url: httpsUrl(review.googleMapsUri),
        reportUrl: httpsUrl(review.flagContentUri),
      })),
    )

    return json({
      configured: true,
      rating: typeof place.rating === 'number' ? place.rating : null,
      count: Number.isInteger(place.userRatingCount) ? place.userRatingCount : null,
      url: httpsUrl(place.googleMapsUri),
      writeUrl: `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId)}`,
      reviews: reviews.filter((review) => review.text).slice(0, 5),
    })
  } catch (error) {
    console.error(`Google reviews failed: ${error.message}`)
    return json({ configured: true, reviews: [] }, 502)
  }
}
