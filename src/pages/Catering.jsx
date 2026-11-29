import { useEffect, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router'
import { useT } from '../i18n.js'
import { siteInfo } from '../siteInfo.js'
import EnquiryForm from '../components/EnquiryForm.jsx'
import heroPhoto from '../assets/catering/hero.jpg'
import heroPhotoSmall from '../assets/catering/hero-900.jpg'
import corporatePhoto from '../assets/catering/corporate.jpg'
import corporatePhotoSmall from '../assets/catering/corporate-800.jpg'
import privatePhoto from '../assets/catering/private.jpg'
import eventsPhoto from '../assets/catering/events.jpg'

// Laid out after the Catering design. English as in the design; German is a DRAFT.

function CalendarIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path d="M26 39H10a4 4 0 0 1-4-4V13a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v14M6 19h36M15 5v8M33 5v8" />
      <path d="M36 43s-8-4.7-8-10a4.3 4.3 0 0 1 8-2.2 4.3 4.3 0 0 1 8 2.2c0 5.3-8 10-8 10Z" />
    </svg>
  )
}

function PeopleIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <circle cx="13" cy="10" r="5" />
      <circle cx="35" cy="10" r="5" />
      <circle cx="24" cy="26" r="6" />
      <path d="M4 26c0-5 4-8 9-8 2 0 4 .5 5.500 1.500M44 26c0-5-4-8-9-8-2 0-4 .5-5.500 1.500M12 44c0-6.500 5-10 12-10s12 3.500 12 10" />
    </svg>
  )
}

function PotIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path d="M9 24h30v15a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4V24ZM5 18l38-8M22 13l-1-5 6-1 1 5" />
    </svg>
  )
}

function ClipboardIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path d="M16 9h-4a4 4 0 0 0-4 4v27a4 4 0 0 0 4 4h24a4 4 0 0 0 4-4V13a4 4 0 0 0-4-4h-4" />
      <path d="M18 5h12a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H18a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM16 28l6 6 11-12" />
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M4 12 12 4M5.500 4H12v6.500" />
    </svg>
  )
}

const curation = [
  {
    Icon: CalendarIcon,
    title: { en: 'The occasion', de: 'Der Anlass' },
    text: {
      en: 'Understanding the purpose and nature of your gathering.',
      de: 'Wir lernen den Zweck und den Charakter deiner Feier kennen.',
    },
  },
  {
    Icon: PeopleIcon,
    title: { en: 'The people', de: 'Die Menschen' },
    text: {
      en: 'Considering your guests, preferences and dietary needs.',
      de: 'Wir denken an deine Gäste, ihre Vorlieben und Ernährungsbedürfnisse.',
    },
  },
  {
    Icon: PotIcon,
    title: { en: 'The food ideas', de: 'Die Essensideen' },
    text: {
      en: 'Exploring dishes, flavors and thoughtful combinations.',
      de: 'Wir entdecken Gerichte, Aromen und durchdachte Kombinationen.',
    },
  },
  {
    Icon: ClipboardIcon,
    title: { en: 'The curated menu', de: 'Das kuratierte Menü' },
    text: {
      en: 'Bringing it all together around serving style and budget.',
      de: 'Wir bringen alles zusammen, passend zu Servierart und Budget.',
    },
  },
]

const occasions = [
  {
    photo: corporatePhoto,
    // phones load the smaller copy
    srcSet: `${corporatePhotoSmall} 800w, ${corporatePhoto} 1540w`,
    width: 1540,
    height: 872,
    wide: true,
    title: { en: 'Corporate & Business', de: 'Firmen & Business' },
    text: {
      en: 'Team Lunches, Meetings, Workshops, Office Celebrations And Client Events',
      de: 'Team-Lunches, Meetings, Workshops, Büro-Feiern und Kundenevents',
    },
  },
  {
    photo: privatePhoto,
    width: 754,
    height: 472,
    title: { en: 'Private gatherings', de: 'Private Feiern' },
    text: { en: 'Birthdays, Family Occasions And Festive Tables', de: 'Geburtstage, Familienfeste und festliche Tafeln' },
  },
  {
    photo: eventsPhoto,
    width: 754,
    height: 472,
    title: { en: 'Events & shared experiences', de: 'Events & gemeinsame Erlebnisse' },
    text: { en: 'Cultural, Community And Themed Gatherings', de: 'Kulturelle, gemeinschaftliche und thematische Treffen' },
  },
]

// Each leads to the page that already shows that food
const culinary = [
  { title: { en: 'Southern Kitchens', de: 'Küchen des Südens' }, page: 'thali-dakshin' },
  { title: { en: 'Maharashtrian Favorite', de: 'Favoriten aus Maharashtra' }, page: 'thali-kolhapuri' },
  { title: { en: 'Nawabi Influences', de: 'Nawabi-Einflüsse' }, page: 'thali-nawabi' },
  { title: { en: 'Street Food', de: 'Streetfood' }, page: 'menu' },
  { title: { en: 'Festive Sweets', de: 'Festliche Süßspeisen' }, page: 'menu' },
]

const processSteps = [
  {
    title: { en: '01. Tell us about your gathering', de: '01. Erzähl uns von deiner Feier' },
    text: {
      en: 'Share the date, occasion, approximate number of guests and your initial ideas.',
      de: 'Teile Datum, Anlass, ungefähre Gästezahl und deine ersten Ideen mit uns.',
    },
  },
  {
    title: { en: '02. We Curate Your Menu', de: '02. Wir stellen dein Menü zusammen' },
    text: {
      en: 'Together We Explore Flavours, Dietary Preferences, Serving Formats And Budget.',
      de: 'Gemeinsam besprechen wir Aromen, Ernährungswünsche, Servierformen und Budget.',
    },
  },
  {
    title: { en: '03. Receive Your Personal Proposal', de: '03. Du erhältst dein persönliches Angebot' },
    text: {
      en: 'A Tailored Menu With Quantities, Pricing And Agreed Service Arrangements.',
      de: 'Ein maßgeschneidertes Menü mit Mengen, Preisen und abgestimmtem Service.',
    },
  },
  {
    title: { en: '04. We Take Care Of The Food', de: '04. Wir kümmern uns um das Essen' },
    text: {
      en: 'Our Kitchen Prepares Your Selection With The Care And Quality That Define BCC.',
      de: 'Unsere Küche bereitet deine Auswahl mit der Sorgfalt und Qualität zu, die BCC ausmachen.',
    },
  },
]

// How far apart the steps sit on the circle
const STEP_ANGLE = (50 * Math.PI) / 180
// Where the circle is used; the same condition is in index.css
const WHEEL_SCREEN = '(min-width: 1024px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)'

// While the section is pinned, scrolling turns the steps around the circle: the current one sits
// at its left edge, large and dark; the ones before and after are smaller and faded. On phones, tablets,
// short screens and with reduced motion the CSS shows a plain list instead.
function useCurationWheel(count) {
  const sectionRef = useRef(null)
  const itemRefs = useRef([])
  const updateRef = useRef(() => {})

  useLayoutEffect(() => {
    const section = sectionRef.current
    const wheel = window.matchMedia(WHEEL_SCREEN)
    updateRef.current = () => {
      if (!wheel.matches) return
      const { top, height } = section.getBoundingClientRect()
      const travel = Math.max(1, height - window.innerHeight)
      const progress = Math.min(1, Math.max(0, -top / travel)) * (count - 1)
      itemRefs.current.forEach((item, i) => {
        const offset = i - progress
        const distance = Math.abs(offset)
        const angle = Math.PI - offset * STEP_ANGLE
        const fade = distance <= 1 ? 1 - 0.68 * distance : Math.max(0, (0.32 * (1.6 - distance)) / 0.6)
        item.style.setProperty('--x', Math.cos(angle).toFixed(4))
        item.style.setProperty('--y', Math.sin(angle).toFixed(4))
        item.style.setProperty('--scale', (1 - 0.36 * Math.min(distance, 1)).toFixed(3))
        item.style.setProperty('--fade', fade.toFixed(3))
        item.style.setProperty('--number', Math.max(0, 1 - distance * 2.2).toFixed(3))
      })
    }
    updateRef.current()
  }, [count])

  useEffect(() => {
    let frame = 0
    const schedule = () => {
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0
          updateRef.current()
        })
      }
    }
    const wheel = window.matchMedia(WHEEL_SCREEN)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    wheel.addEventListener('change', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      wheel.removeEventListener('change', schedule)
    }
  }, [])

  return [sectionRef, itemRefs]
}

export default function Catering() {
  const { t, pathTo } = useT()
  const [wheelRef, wheelItems] = useCurationWheel(curation.length)

  return (
    <div className="catering-page">
      {/* DRAFT SEO texts, after the plan's search targets */}
      <title>{`${t({ de: 'Indisches Catering in Stuttgart', en: 'Indian Catering in Stuttgart' })} · ${siteInfo.name}`}</title>
      <meta
        name="description"
        content={t({
          de: 'Indisches Catering in Stuttgart für Firmen, Events und private Feiern – regionale Küche wie zu Hause, von Frauen gekocht. Jetzt anfragen.',
          en: 'Indian catering in Stuttgart for offices, events and private parties – regional home-style cooking, made by women. Send us an enquiry.',
        })}
      />

      <section className="cat-hero" aria-labelledby="catering-title">
        <img
          src={heroPhoto}
          srcSet={`${heroPhotoSmall} 900w, ${heroPhoto} 1728w`}
          sizes="100vw"
          width="1728"
          height="1086"
          alt=""
          fetchPriority="high"
        />
        <div className="cat-hero__content" data-reveal="up">
          <h1 id="catering-title">
            {t({ de: 'Jede Feier hat eine Geschichte.', en: 'Every gathering has a story.' })}
            <br />
            {t({ de: 'Lass das Essen sie erzählen.', en: 'Let the food tell it.' })}
          </h1>
          <a className="cat-hero__button" href="#enquiry">
            {t({ de: 'Erzähl uns von deinem Event', en: 'Tell us about your event' })}
          </a>
        </div>
      </section>

      <section ref={wheelRef} className="cat-curation" aria-labelledby="cat-curation-title">
        <div className="cat-curation__sticky">
          <header className="cat-curation__head">
            <p className="cat-eyebrow">{t({ de: 'Die Kunst der Auswahl', en: 'The Art Of Curation' })}</p>
            <h2 id="cat-curation-title" className="cat-title cat-title--small">
              {t({ de: 'In jedem Menü steckt ein wenig Gedanke.', en: 'A Little Thought Goes Into Every Menu.' })}
            </h2>
          </header>
          <div className="cat-wheel">
            <span className="cat-wheel__circle" aria-hidden="true" />
            <ol className="cat-wheel__items">
              {curation.map(({ Icon, title, text }, i) => (
                <li
                  key={title.en}
                  className="cat-wheel__item"
                  ref={(element) => {
                    wheelItems.current[i] = element
                  }}
                >
                  <span className="cat-wheel__dot" aria-hidden="true" />
                  <div className="cat-wheel__label">
                    <div className="cat-wheel__text">
                      <h3>{t(title)}</h3>
                      <p>{t(text)}</p>
                    </div>
                    <span className="cat-wheel__icon">
                      <Icon />
                    </span>
                    <span className="cat-wheel__number" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="cat-occasions" aria-label={t({ de: 'Wofür wir kochen', en: 'What we cater for' })}>
        {occasions.map(({ photo, srcSet, width, height, wide, title, text }) => (
          <article key={title.en} className={`cat-occasion${wide ? ' cat-occasion--wide' : ''}`} data-reveal="up">
            <img
              src={photo}
              srcSet={srcSet}
              sizes={srcSet ? '(max-width: 760px) calc(100vw - 40px), 92vw' : undefined}
              width={width}
              height={height}
              alt=""
              loading="lazy"
            />
            <div className="cat-occasion__text">
              <h2>{t(title)}</h2>
              <p>{t(text)}</p>
              {/* No detail pages yet, so this leads to the enquiry form */}
              <a href="#enquiry">
                {t({ de: 'Mehr erfahren', en: 'View More Details' })} <span aria-hidden="true">→</span>
              </a>
            </div>
          </article>
        ))}
      </section>

      <section className="cat-culinary" aria-labelledby="cat-culinary-title">
        <p className="cat-eyebrow" data-reveal="up">{t({ de: 'Kulinarische Möglichkeiten', en: 'The Culinary Possibilities' })}</p>
        <h2 id="cat-culinary-title" className="cat-title" data-reveal="up">
          {t({ de: 'Mehr als die normale Karte.', en: 'Beyond The Regular Menu.' })}
        </h2>
        <p className="cat-culinary__intro" data-reveal="up">
          {t({
            de: 'Unser Essen geht weit über die normale BCC-Karte hinaus.',
            en: 'Our Food Goes Well Beyond The Regular BCC Menu.',
          })}
        </p>
        <ul className="cat-culinary__list">
          {culinary.map(({ title, page }) => (
            <li key={title.en}>
              <Link to={pathTo(page)}>
                {t(title)}
                <ArrowIcon />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="cat-process" aria-labelledby="cat-process-title">
        <h2 id="cat-process-title" data-reveal="up">
          {t({ de: 'Vom Gespräch auf den Tisch', en: 'From Conversation To Table' })}
        </h2>
        <ol className="cat-stairs">
          {processSteps.map(({ title, text }, i) => (
            <li key={title.en} style={{ '--i': i, '--reveal-delay': `${i * 0.12}s` }} data-reveal="up">
              <h3>{t(title)}</h3>
              <p>{t(text)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="enquiry" className="cat-form" aria-labelledby="catering-form-title">
        <h2 id="catering-form-title">{t({ de: 'Erzähl uns, was du planst.', en: 'Tell Us What You Are Planning.' })}</h2>
        <div data-reveal="up">
          <EnquiryForm kind="catering" />
        </div>
      </section>
    </div>
  )
}
