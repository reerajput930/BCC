import { useEffect, useRef, useState } from 'react'
import { useT } from '../i18n.js'
import { savedGoogleReviews } from '../reviews.js'
import { siteInfo } from '../siteInfo.js'

// Six notes: Google's live reviews (up to five), then the team's saved Google reviews
// (src/reviews.js) for the rest, never one that's already on the page
const NOTES = 6
const LIVE_NOTES = 5

// Hidden for now (28 Nov 2026): the Google rating with the write / read buttons, and the note on
// where the reviews come from. true shows them again. German law (UWG) needs that note at launch.
const SHOW_GOOGLE_SUMMARY = false

// Steel wire: a dark stroke with a thin light line along it
const clipWire = 'M5 3v47a4.5 4.5 0 0 0 9 0V11a3 3 0 0 0-6 0v33'

function PaperClip() {
  return (
    <svg
      className="review-card__clip"
      viewBox="0 0 18 58"
      fill="none"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={clipWire} stroke="#2e3033" strokeWidth="2" />
      <path d={clipWire} stroke="#8a8f94" strokeWidth="0.4" transform="translate(-0.4 -0.4)" />
    </svg>
  )
}

function Stars({ rating = 5, className }) {
  const { t } = useT()
  const full = Math.round(rating)
  return (
    <span
      className={className}
      role="img"
      aria-label={t({ de: `${rating} von 5 Sternen`, en: `${rating} out of 5 stars` })}
    >
      {'★'.repeat(full)}
      <span className="review-card__stars-off">{'★'.repeat(5 - full)}</span>
    </span>
  )
}

const external = { target: '_blank', rel: 'noopener noreferrer' }

const visitLabels = {
  takeout: { en: 'Take out', de: 'Zum Mitnehmen' },
  delivery: { en: 'Delivery', de: 'Lieferung' },
  lunch: { en: 'Lunch', de: 'Mittagessen' },
  dinner: { en: 'Dinner', de: 'Abendessen' },
}

// The same person, however Google or we wrote their name
const sameAuthor = (name) => name.trim().toLowerCase().replace(/\s+/g, ' ')

// What goes where: the live reviews first, then saved ones that aren't on the page yet. The sixth
// (the widest note) gets a whole review, the longer the better; the others go to the strip.
function arrangeReviews(live) {
  const onPage = new Set(live.map((review) => sameAuthor(review.author)))
  const rest = savedGoogleReviews.filter((review) => !onPage.has(sameAuthor(review.author)))
  const notes = live.slice(0, LIVE_NOTES)
  while (notes.length < LIVE_NOTES && rest.length) notes.push(rest.shift())
  const [sixth] = [...rest].sort((a, b) => b.full - a.full || b.text.length - a.text.length)
  return {
    notes: sixth ? [...notes, sixth] : notes,
    strip: rest.filter((review) => review !== sixth),
  }
}

// BCC's rating and reviews from Google, asked for once the section is close to the screen:
// null while loading, then { configured, rating, count, url, writeUrl, reviews }
function useGoogleReviews() {
  const ref = useRef(null)
  const { lang } = useT()
  const [data, setData] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    const load = () =>
      fetch(`/.netlify/functions/google-reviews?lang=${lang}`, { signal: controller.signal })
        .then((response) => (response.ok ? response.json() : { configured: true, reviews: [] }))
        .catch((error) => (error.name === 'AbortError' ? null : { configured: true, reviews: [] }))
        .then((result) => result && setData(result))
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        load()
      },
      { rootMargin: '600px 0px' },
    )
    observer.observe(ref.current)
    return () => {
      observer.disconnect()
      controller.abort()
    }
  }, [lang])

  return [ref, data]
}

// The reviewer's photo, or a circle with their first initial if there's none or it fails to load
function Avatar({ review }) {
  // the picture that failed, so a new one gets its own try
  const [failed, setFailed] = useState(null)

  if (review.avatar && review.avatar !== failed) {
    return (
      <img
        className="review-card__avatar"
        src={review.avatar}
        width="32"
        height="32"
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setFailed(review.avatar)}
      />
    )
  }
  return (
    <span className="review-card__avatar" aria-hidden="true">
      {review.author.charAt(0).toUpperCase()}
    </span>
  )
}

// A Google review with its author's name (and, for live ones, photo and profile link) beside it,
// as Google requires. Long reviews are cut after a few lines; the whole review is on Google.
function ReviewCard({ review, slot }) {
  const { t } = useT()
  const saved = savedGoogleReviews.includes(review)
  const detail = saved
    ? [review.service, review.meal].filter(Boolean).map((part) => t(visitLabels[part])).join(' · ')
    : review.time
  const sourceUrl = saved ? siteInfo.googleReviews : review.url

  return (
    <figure className={`review-card review-card--${slot}`}>
      <PaperClip />
      <div className="review-card__body">
        <Stars rating={review.rating} className="review-card__stars" />
        <blockquote className="review-card__quote" lang={saved ? 'en' : (review.language ?? undefined)}>
          “{review.text}”
        </blockquote>
      </div>
      <figcaption className="review-card__author">
        <Avatar review={review} />
        <span className="review-card__who">
          {review.authorUrl ? (
            <a className="review-card__name" href={review.authorUrl} {...external}>
              {review.author}
            </a>
          ) : (
            <span className="review-card__name">{review.author}</span>
          )}
          <span className="review-card__detail">
            {detail}
            {review.reportUrl && (
              <>
                {detail && ' · '}
                <a className="review-card__report" href={review.reportUrl} {...external}>
                  {t({ de: 'Melden', en: 'Report' })}
                </a>
              </>
            )}
          </span>
        </span>
        {sourceUrl ? (
          <a
            className="review-card__source"
            href={sourceUrl}
            {...external}
            aria-label={
              saved
                ? t({ de: 'Alle Bewertungen auf Google', en: 'All reviews on Google' })
                : t({ de: 'Ganze Bewertung auf Google', en: 'Full review on Google' })
            }
          >
            Google
          </a>
        ) : (
          <span className="review-card__source">Google</span>
        )}
      </figcaption>
    </figure>
  )
}

// Plain paper while the reviews load
function EmptyCard({ slot }) {
  return (
    <div className={`review-card review-card--${slot}`} aria-hidden="true">
      <PaperClip />
    </div>
  )
}

function Snippet({ review, hidden }) {
  return (
    <li className="reviews__snippet" aria-hidden={hidden || undefined}>
      <span className="reviews__snippet-stars" aria-hidden="true">
        ★★★★★
      </span>
      <span className="reviews__snippet-quote" lang="en">
        “{review.quote}”
      </span>
      <span className="reviews__snippet-name">— {review.author}</span>
    </li>
  )
}

// The moving strip. Each half holds the list enough times to be wider than any screen, and the
// second half repeats the first so the loop is seamless (the copy is hidden from screen readers).
function Strip({ reviews }) {
  const copies = Math.max(1, Math.ceil(8 / reviews.length))
  const half = Array.from({ length: copies }, () => reviews).flat()
  return (
    <div className="reviews__marquee">
      <ul className="reviews__track" style={{ animationDuration: `${half.length * 6}s` }}>
        {[...half, ...half].map((review, i) => (
          <Snippet key={`${i}-${review.author}`} review={review} hidden={i >= reviews.length} />
        ))}
      </ul>
    </div>
  )
}

// BCC's Google rating (when the live reviews are on) and the ways to read or write a review
function GoogleSummary({ data }) {
  const { t, lang } = useT()
  const locale = lang === 'de' ? 'de-DE' : 'en-GB'
  const url = data?.url ?? siteInfo.googleReviews
  const writeUrl = data?.writeUrl ?? siteInfo.googleWriteReview

  return (
    <div className="reviews__google">
      {data?.rating && data.count ? (
        <p className="reviews__score">
          <strong>{data.rating.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</strong>
          <Stars rating={data.rating} className="review-card__stars" />
          <span>
            {t({
              de: `${data.count.toLocaleString(locale)} Bewertungen auf Google`,
              en: `${data.count.toLocaleString(locale)} reviews on Google`,
            })}
          </span>
        </p>
      ) : null}
      <p className="reviews__actions">
        {writeUrl && (
          <a href={writeUrl} {...external}>
            {t({ de: 'Bewertung schreiben', en: 'Write a review' })}
          </a>
        )}
        {url && (
          <a href={url} {...external}>
            {t({ de: 'Alle auf Google lesen', en: 'Read all on Google' })}
          </a>
        )}
      </p>
    </div>
  )
}

// Review texts stay in the language they were written in (content plan: never translate them)
export default function ReviewsSection() {
  const { t } = useT()
  const [ref, data] = useGoogleReviews()
  const live = data?.reviews ?? []
  const { notes, strip } = data ? arrangeReviews(live) : { notes: [], strip: [] }

  return (
    <section ref={ref} className="reviews" aria-labelledby="reviews-title">
      <div className="reviews__inner">
        <header className="reviews__header" data-reveal="up">
          <h2 id="reviews-title" className="reviews__title">
            {t({ de: 'Bewertungen', en: 'Reviews' })}
          </h2>
          <p className="reviews__subtitle">{t({ de: 'Liebesgrüße aus Stuttgart', en: 'Love Notes From Stuttgart' })}</p>
        </header>

        <div className="reviews__grid" data-reveal="zoom">
          {data
            ? notes.map((review, i) => <ReviewCard key={`${i}-${review.author}`} review={review} slot={i + 1} />)
            : Array.from({ length: NOTES }, (_, i) => <EmptyCard key={i} slot={i + 1} />)}
        </div>

        {strip.length > 0 && <Strip reviews={strip} />}

        {SHOW_GOOGLE_SUMMARY && <GoogleSummary data={data} />}

        {/* Where the reviews come from and how they're chosen and checked, as German law and
            Google ask */}
        {SHOW_GOOGLE_SUMMARY && notes.length > 0 && (
          <p className="reviews__source">
            {live.length
              ? t({
                  de: 'Von Google Maps: die relevantesten Bewertungen laut Google und eine Auswahl unserer Lieblinge, wörtlich zitiert (teils gekürzt). Google prüft Bewertungen nicht vorab, entfernt aber gefälschte, die es findet.',
                  en: 'From Google Maps: the most relevant reviews as ranked by Google, and a selection of our favourites, quoted word for word (some shortened). Google doesn’t check reviews in advance but removes fake ones it finds.',
                })
              : t({
                  de: 'Von Google Maps: eine Auswahl unserer Lieblinge, wörtlich zitiert (teils gekürzt). Google prüft Bewertungen nicht vorab, entfernt aber gefälschte, die es findet.',
                  en: 'From Google Maps: a selection of our favourites, quoted word for word (some shortened). Google doesn’t check reviews in advance but removes fake ones it finds.',
                })}
          </p>
        )}
      </div>
    </section>
  )
}
