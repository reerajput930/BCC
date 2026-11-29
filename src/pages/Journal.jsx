import { useEffect, useState } from 'react'
import { useT } from '../i18n.js'
import { siteInfo } from '../siteInfo.js'
import LogoMark from '../components/LogoMark.jsx'
import Placeholder from '../components/Placeholder.jsx'

// Laid out after the Journal design: the blog (Medium) first, then Instagram. The intro is a DRAFT.
const intro = {
  lead: { en: 'Stories from our kitchen,', de: 'Geschichten aus unserer Küche,' },
  rest: {
    en: 'the regional recipes behind our thalis, the festivals we cook for and the women who make it all happen.',
    de: 'die regionalen Rezepte hinter unseren Thalis, die Feste, für die wir kochen, und die Frauen, die das alles möglich machen.',
  },
}

// The nine spots of the design's scattered grid (five columns), filled with the latest Instagram
// posts (netlify/functions/instagram-posts.js). Until there are posts, the spots show in grey.
// captionSide: which side its caption lines up with; nudge: its small offset in the design
const slots = [
  { col: 1, row: 1, captionSide: 'left' },
  { col: 2, row: 1 },
  { col: 2, row: 2 },
  { col: 4, row: 2 },
  { col: 5, row: 2, captionSide: 'right' },
  { col: 3, row: 3, captionSide: 'right' },
  { col: 1, row: 4, nudge: 'right', captionSide: 'left' },
  { col: 2, row: 4, nudge: 'right' },
  { col: 5, row: 4, nudge: 'down', captionSide: 'right' },
]

const handle = `@${new URL(siteInfo.instagram).pathname.replaceAll('/', '')}`

// The posts from one of our functions (netlify/functions/): null while loading, then a list,
// empty if there are none or the service isn't connected
function usePosts(source) {
  const [posts, setPosts] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    fetch(`/.netlify/functions/${source}`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : { posts: [] }))
      .then((result) => setPosts(result.posts ?? []))
      .catch((error) => {
        if (error.name !== 'AbortError') setPosts([])
      })
    return () => controller.abort()
  }, [source])

  return posts
}

// The latest stories from Medium (netlify/functions/medium-posts.js), each opening on Medium
function Blog() {
  const { t, lang } = useT()
  const posts = usePosts('medium-posts')
  const formatDate = new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-GB', { dateStyle: 'long' })

  return (
    <section className="journal-blog" aria-labelledby="journal-blog-title">
      <div className="journal-blog__head">
        <h2 id="journal-blog-title">Blog</h2>
        <a className="journal-link" href={siteInfo.medium} target="_blank" rel="noopener noreferrer">
          {t({ de: 'Alle Beiträge auf Medium', en: 'All stories on Medium' })} <span aria-hidden="true">→</span>
        </a>
      </div>

      {posts?.length === 0 && (
        <p className="journal-blog__empty">
          {t({
            de: 'Unsere ersten Geschichten sind unterwegs.',
            en: 'Our first stories are on their way.',
          })}
        </p>
      )}

      {posts?.length > 0 && (
        <ul className="journal-blog__list">
          {posts.map((post) => (
            <li key={post.id}>
              <a className="journal-story" href={post.url} target="_blank" rel="noopener noreferrer">
                <span className="journal-story__image">
                  {post.image && <img src={post.image} alt="" loading="lazy" />}
                </span>
                {post.date && (
                  <time className="journal-story__date" dateTime={post.date}>
                    {formatDate.format(new Date(post.date))}
                  </time>
                )}
                <h3>{post.title}</h3>
                {post.excerpt && <p>{post.excerpt}</p>}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default function Journal() {
  const { t } = useT()
  const instagramPosts = usePosts('instagram-posts') ?? []

  return (
    <div className="journal-page">
      <title>{`Journal · ${siteInfo.name}`}</title>

      <section className="journal-intro">
        <h1 data-reveal="up">Journal</h1>
        <p data-reveal="up">
          <strong>{t(intro.lead)}</strong> {t(intro.rest)}
        </p>
      </section>

      <Blog />

      <section className="journal-insta" aria-labelledby="journal-insta-title">
        <h2 id="journal-insta-title">Instagram</h2>
        <div className="journal-insta__profile">
          <span className="journal-insta__avatar">
            <LogoMark size={40} />
          </span>
          <p>
            <strong>{handle}</strong>
            <span>
              {t({
                de: 'Beyond Chai And Curry | Eine indische Cloud-Küche',
                en: 'Beyond Chai And Curry | An Indian Cloud Kitchen',
              })}
            </span>
          </p>
          <a href={siteInfo.instagram} target="_blank" rel="noopener noreferrer">
            {t({ de: 'Zu unserer Instagram-Seite', en: 'View Our Instagram Page' })} <span aria-hidden="true">→</span>
          </a>
        </div>

        <div className="journal-grid">
          {slots.slice(0, instagramPosts.length || slots.length).map(({ col, row, nudge, captionSide }, i) => {
            const post = instagramPosts[i]
            return (
              <figure
                key={post?.id ?? i}
                className={`journal-post${nudge ? ` journal-post--${nudge}` : ''}${row > 2 ? ' journal-post--spaced' : ''}`}
                style={{ '--col': col, '--row': row }}
              >
                <a
                  href={post?.permalink ?? siteInfo.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={post?.caption || t({ de: 'Auf Instagram ansehen', en: 'View on Instagram' })}
                >
                  {post && <img src={post.image} alt="" loading="lazy" />}
                </a>
                {captionSide && (!post || post.caption) && (
                  <figcaption className={`journal-post__caption journal-post__caption--${captionSide}`}>
                    {post ? post.caption : <Placeholder>{t({ de: 'Bildtext', en: 'Caption' })}</Placeholder>}
                  </figcaption>
                )}
              </figure>
            )
          })}
        </div>
      </section>
    </div>
  )
}
