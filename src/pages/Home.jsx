import { Fragment, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { pages, useT } from '../i18n.js'
import { siteInfo } from '../siteInfo.js'
import { weeklySpecial } from '../weeklySpecial.js'
import AboutSection from '../components/AboutSection.jsx'
import FactSection from '../components/FactSection.jsx'
import NamasteGreeting from '../components/NamasteGreeting.jsx'
import ReviewsSection from '../components/ReviewsSection.jsx'
import heroDosa from '../assets/home/hero-dosa-1728.jpg'
import heroDosaSmall from '../assets/home/hero-dosa-960.jpg'
import menuThali from '../assets/menu/thali.jpg'
import menuBiryani from '../assets/menu/biryani.jpg'
import menuCurry from '../assets/menu/curry.jpg'
import menuBread from '../assets/menu/bread.jpg'
import menuSweet from '../assets/menu/sweet.jpg'
import skyline from '../assets/home/skyline.png'
import skylineSmall from '../assets/home/skyline-900.webp'
import skylineMedium from '../assets/home/skyline-1728.webp'
import skylineLarge from '../assets/home/skyline-2600.webp'
import peacock from '../assets/home/peacock.png'
import tiger from '../assets/home/tiger.png'
import kitchenRecipes from '../assets/about/kitchen-recipes.jpg'

// Texts from the client's content plan, "Page 1 – Home / Startseite". Anything in [brackets]
// there is still to be confirmed by BCC and shows as a placeholder.
const seo = {
  title: {
    en: 'Regional Indian Food in Stuttgart | Beyond Chai & Curry',
    de: 'Indisches Essen in Stuttgart | Beyond Chai & Curry',
  },
  description: {
    en: 'Home-style regional Indian food, cooked by women in Stuttgart. Weekly regional thalis, biryani and curries – order for pickup or delivery.',
    de: 'Regionale indische Küche wie zu Hause, von Frauen gekocht in Stuttgart. Wöchentlich wechselnde Thalis, Biryani & Currys – zum Abholen oder Liefern.',
  },
}

const hero = {
  // The plan leaves it open whether German keeps "Flavours of India" as the brand line
  display: { en: 'Flavours of India', de: 'Aromen Indiens' },
  subline: {
    en: 'Regional Indian home cooking, made by women in Stuttgart',
    de: 'Regionale indische Küche wie zu Hause – von Frauen gekocht in Stuttgart',
  },
  button: { en: 'Order now', de: 'Jetzt bestellen' },
  alt: {
    en: 'Freshly cooked Indian dish served at Beyond Chai & Curry, Stuttgart',
    de: 'Frisch gekochtes indisches Gericht von Beyond Chai & Curry, Stuttgart',
  },
}

const skylineAlt = {
  en: 'Illustrated skyline of Indian landmarks',
  de: 'Illustrierte Skyline indischer Wahrzeichen',
}

// The two statements that run over a photo, line by line as in the design (German: DRAFT breaks)
const weeklyLines = {
  en: [
    'Discover A New Taste Of',
    'India Every Week With Our',
    'Freshly Prepared Regional',
    'Thalis, Inspired By Flavours',
    'From Across The Country.',
  ],
  de: [
    'Entdecke jede Woche einen',
    'neuen Geschmack Indiens',
    'mit frisch zubereiteten',
    'regionalen Thalis, inspiriert',
    'von Aromen des ganzen Landes.',
  ],
}

const intro = {
  lines: {
    en: [
      'Regional Flavours Of',
      'India, Cooked With Care',
      'Right Here In Stuttgart.',
      'From Timeless Family',
      'Recipes To Fresh, Local',
      ['Ingredients', 'It’s A Real'],
      'Taste Of Home.',
    ],
    de: [
      'Regionale Aromen Indiens,',
      'mit Liebe gekocht – mitten',
      'in Stuttgart. Von alten',
      'Familienrezepten bis zu',
      'frischen, lokalen Zutaten:',
      'ein echter Geschmack',
      'von Zuhause.',
    ],
  },
  stat: { value: { en: '12,000+', de: '12.000+' }, label: { en: 'Meals Served', de: 'Mahlzeiten serviert' } },
}

// Years still to be confirmed by BCC: until then each shows the design's placeholder.
// more: the grey sentence after the text
const milestones = [
  {
    year: null,
    title: { en: 'The Idea', de: 'Die Idee' },
    text: {
      en: 'Two women, one kitchen and a shared longing for the food of home.',
      de: 'Zwei Frauen, eine Küche und die gemeinsame Sehnsucht nach dem Essen von zu Hause.',
    },
  },
  {
    year: null,
    title: { en: 'The First Thali', de: 'Das erste Thali' },
    text: { en: 'One platter, a whole regional meal.', de: 'Ein Teller, eine ganze regionale Mahlzeit.' },
    more: { en: 'It quickly became a Stuttgart favourite.', de: 'Schnell ein Stuttgarter Liebling.' },
  },
  {
    year: null,
    title: { en: '12,000+ Meals Served', de: '12.000+ Mahlzeiten serviert' },
    text: {
      en: 'Weekly regional thalis, Friday Finds, catering and our own web shop.',
      de: 'Wöchentliche Regional-Thalis, Friday Finds, Catering und unser eigener Webshop.',
    },
  },
]

// TO CONFIRM: that these five categories match the menu, and that sweets and chai are on it
const menuTiles = [
  {
    title: { en: 'Thali’s', de: 'Thalis' },
    image: menuThali,
    text: { en: 'A full regional meal on one plate.', de: 'Eine ganze regionale Mahlzeit auf einem Teller.' },
  },
  {
    title: { en: 'Biryani', de: 'Biryani' },
    image: menuBiryani,
    text: { en: 'Slow-cooked, layered, fragrant.', de: 'Langsam gegart, geschichtet, duftend.' },
  },
  {
    title: { en: 'Curries', de: 'Currys' },
    image: menuCurry,
    text: { en: 'Paneer, dal and more, the way it’s cooked at home.', de: 'Paneer, Dal und mehr – so wie zu Hause gekocht.' },
  },
  {
    title: { en: 'Breads & Snacks', de: 'Brot & Snacks' },
    image: menuBread,
    text: { en: 'Fresh chapatis and street-food favourites.', de: 'Frische Chapatis und Streetfood-Klassiker.' },
  },
  {
    title: { en: 'Sweets & Chai', de: 'Süßes & Chai' },
    image: menuSweet,
    text: { en: 'A sweet ending with a cup of masala chai.', de: 'Ein süßer Abschluss mit einer Tasse Masala Chai.' },
  },
]

const weekdays = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' }

// What search engines read about the restaurant: address, phone, opening hours and menu
function restaurantSchema(lang) {
  const { name, url, address, phone, email, instagram, openingHours } = siteInfo
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name,
    url: url + pages.home[lang],
    telephone: phone.href.replace('tel:', ''),
    email,
    servesCuisine: 'Indian',
    hasMenu: url + pages.menu[lang],
    address: {
      '@type': 'PostalAddress',
      streetAddress: address.street,
      postalCode: address.postcode,
      addressLocality: address.city,
      addressCountry: 'DE',
    },
    openingHoursSpecification: Object.entries(openingHours)
      .filter(([, hours]) => Array.isArray(hours))
      .map(([day, [opens, closes]]) => ({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: `https://schema.org/${weekdays[day]}`,
        opens,
        closes,
      })),
    sameAs: [instagram],
  }
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"
      />
      <circle cx="12" cy="10" r="2.3" fill="currentColor" />
    </svg>
  )
}

// Where a line of the overlapping text changes over the photo, as positions in its characters:
// from `split` on it's white (nudged right by `shift` pixels if that letter hung just over the
// edge); the black letters from `edge` up to there already reach onto the photo.
const NO_OVERLAP = { split: null, edge: null, shift: 0 }

function measureLine(line, box, fontSize) {
  const range = document.createRange()
  // what's applied now, taken off again so every measurement starts from the unshifted text
  const applied = line.dataset.split === '' ? Infinity : Number(line.dataset.split)
  const appliedShift = Number(line.dataset.shift) || 0
  const letters = []
  const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT)
  let index = 0
  while (walker.nextNode()) {
    const node = walker.currentNode
    if (node.parentElement.closest('.overlap__gap')) continue // the wider space isn't counted
    for (let i = 0; i < node.length; i++, index++) {
      if (/\s/.test(node.data[i])) continue
      range.setStart(node, i)
      range.setEnd(node, i + 1)
      const r = range.getBoundingClientRect()
      const dx = index >= applied ? appliedShift : 0
      // level with the photo: its capital height, between cap line and baseline, is inside
      const level = r.top + r.height * 0.23 >= box.top && r.top + r.height * 0.81 <= box.bottom
      letters.push({ index, char: node.data[i], left: r.left - dx, right: r.right - dx, level })
    }
  }

  let edge = null
  for (const letter of letters) {
    if (!letter.level || letter.right <= box.left) continue
    const mostlyOn = (letter.left + letter.right) / 2 > box.left && letter.left >= box.left - fontSize * 0.14
    if (mostlyOn) {
      // punctuation on its own doesn't turn white: it stays with its word
      if (!letters.some((other) => other.index >= letter.index && /[\p{L}\p{N}]/u.test(other.char))) {
        return { split: null, edge: edge ?? letter.index, shift: 0 }
      }
      const shift = letter.left < box.left ? Math.ceil(box.left - letter.left) + 1 : 0
      return { split: letter.index, edge, shift }
    }
    edge ??= letter.index
  }
  return { split: null, edge, shift: 0 }
}

// Text that runs over a photo, black beside it and white on it. Each letter is wholly one colour,
// so the photo's edge never cuts through a letter. Where the text doesn't overlap the photo (phones
// and tablets stack them) it's all black.
function OverlapText({ lines }) {
  const ref = useRef(null)
  const [marks, setMarks] = useState([])

  useLayoutEffect(() => {
    const text = ref.current
    // found next to the text: a ref to it wouldn't be set yet when the text first measures
    const photo = text.parentElement.querySelector('.overlap__photo')
    let frame = 0

    const measure = () => {
      frame = 0
      const box = photo.getBoundingClientRect()
      const fontSize = parseFloat(getComputedStyle(text).fontSize)
      const next = [...text.querySelectorAll('.overlap__line')].map((line) => measureLine(line, box, fontSize))
      setMarks((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next))
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }

    measure()
    const observer = new ResizeObserver(schedule)
    observer.observe(text)
    observer.observe(photo)
    document.fonts?.ready.then(schedule)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [lines])

  return (
    <p ref={ref} className="overlap__text">
      {lines.map((line, n) => {
        // A pair: the second part starts further along, where the design puts it
        const parts = Array.isArray(line) ? line : [line]
        const { split, edge, shift } = marks[n] ?? NO_OVERLAP
        let offset = 0
        return (
          <span key={String(line)} className="overlap__line" data-split={split ?? ''} data-shift={shift}>
            {parts.map((part, k) => {
              const start = offset
              offset += part.length
              const within = (i) => Math.min(Math.max(i - start, 0), part.length)
              const white = split === null ? part.length : within(split)
              const reach = edge === null ? white : Math.min(within(edge), white)
              const startsHere = split !== null && split >= start && split < offset
              return (
                <Fragment key={k}>
                  {k > 0 && <span className="overlap__gap"> </span>}
                  {part.slice(0, reach)}
                  {reach < white && <span className="overlap__edge">{part.slice(reach, white)}</span>}
                  {white < part.length && (
                    <span className="overlap__on-photo" style={startsHere && shift ? { marginLeft: shift } : undefined}>
                      {part.slice(white)}
                    </span>
                  )}
                </Fragment>
              )
            })}{' '}
          </span>
        )
      })}
    </p>
  )
}

function RegionalFlavours() {
  const { t } = useT()

  return (
    <section className="home-overlap" aria-label={t({ de: 'Über unsere Küche', en: 'About our kitchen' })}>
      <div className="overlap overlap--regional" data-reveal="up">
        <OverlapText lines={t(intro.lines)} />
        <div className="overlap__photo">
          <DosaPhoto />
          <p className="overlap__stat">
            <strong>{t(intro.stat.value)}</strong> <span>{t(intro.stat.label)}</span>
          </p>
        </div>
      </div>
    </section>
  )
}

function DosaPhoto() {
  return (
    <img
      src={heroDosa}
      srcSet={`${heroDosaSmall} 960w, ${heroDosa} 1728w`}
      sizes="(max-width: 760px) calc(100vw - 40px), 54vw"
      width="1728"
      height="1100"
      alt=""
      loading="lazy"
    />
  )
}

function WeeklySpecials() {
  const { t, pathTo } = useT()
  const lines = t(weeklyLines)

  return (
    <section className="home-overlap" aria-labelledby="home-weekly-title">
      <div className="overlap overlap--weekly" data-reveal="up">
        <h2 id="home-weekly-title" className="overlap__heading">
          {t({ de: 'Thali der Woche', en: 'Weekly Specials' })}
        </h2>
        <OverlapText lines={lines} />
        <div className="overlap__photo">
          <DosaPhoto />
        </div>
        <Link className="overlap__button" to={pathTo('weekly')}>
          {t({ de: 'Alle Thalis der Woche', en: 'View Special Weekly Thali’s' })} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  )
}

// The timeline's curves on phones and tablets, one per photo, drawn in a 100 × 100 box that spans
// the screen's width. dot: a point the curve passes through, on the side the photo leaves free.
const smallCurves = [
  { path: 'M0 100 C4 58 11 34 22 28 C45 16 74 22 100 62', dot: [22, 28] },
  { path: 'M100 100 C96 62 89 38 77 32 C55 20 26 14 0 56', dot: [77, 32] },
  { path: 'M0 96 C5 52 13 32 25 30 C50 24 74 46 100 18', dot: [25, 30] },
]

// A milestone's text: on its photo on large screens, under it on phones and tablets
function MilestoneCaption({ milestone }) {
  const { t } = useT()
  return (
    <div className="home-timeline__caption">
      <h3 className="home-timeline__title">{t(milestone.title)}</h3>
      <p className="home-timeline__text">
        {t(milestone.text)}
        {milestone.more && <span> {t(milestone.more)}</span>}
      </p>
    </div>
  )
}

export default function Home() {
  const { t, lang, pathTo } = useT()

  return (
    <>
      <title>{t(seo.title)}</title>
      <meta name="description" content={t(seo.description)} />
      <script type="application/ld+json">{JSON.stringify(restaurantSchema(lang))}</script>

      <section className="hero" aria-labelledby="hero-title">
        <img
          className="hero__photo"
          src={heroDosa}
          srcSet={`${heroDosaSmall} 960w, ${heroDosa} 1728w`}
          sizes="100vw"
          alt={t(hero.alt)}
          fetchPriority="high"
        />
        <div className="hero__content" data-reveal="up">
          {/* As in the design, the spaces between the words are in Regular weight */}
          <p className="hero__title">
            {t(hero.display)
              .split(' ')
              .map((word, i) => (
                <Fragment key={word}>
                  {i > 0 && <span className="hero__title-space"> </span>}
                  {word}
                </Fragment>
              ))}
          </p>
          <h1 id="hero-title" className="hero__subline">
            {t(hero.subline)}
          </h1>
          <p className="hero__location">
            <PinIcon />
            {siteInfo.address.city}
          </p>
          <a href={siteInfo.orderUrl[lang]} target="_blank" rel="noopener noreferrer" className="hero__order">
            {t(hero.button)}
          </a>
        </div>
      </section>

      {/* Hello in many Indian languages, over a skyline of landmarks */}
      <section className="namaste" aria-labelledby="namaste-title">
        <NamasteGreeting />
        <div className="namaste__skyline">
          <img
            src={skyline}
            srcSet={`${skylineSmall} 900w, ${skylineMedium} 1728w, ${skylineLarge} 2600w`}
            sizes="100vw"
            width="1728"
            height="1306"
            alt={t(skylineAlt)}
          />
        </div>
      </section>

      <WeeklySpecials />

      <section className="home-menu" aria-labelledby="home-menu-title">
        <h2 id="home-menu-title" className="home-menu__title" data-reveal="up">
          {t({ de: 'Speisekarte', en: 'Menu' })}
        </h2>
        <p className="home-menu__intro" data-reveal="up">{t({ de: 'Fünf Wege, Indien zu schmecken.', en: 'Five ways to taste India.' })}</p>
        {/* As in the design: a tall picture per category
            with its name on it, then a line and an arrow; each card leads to the menu */}
        <ul className="home-menu__tiles">
          {menuTiles.map((tile, i) => (
            <li
              key={tile.title.en}
              className="home-menu__tile"
              data-reveal="up"
              style={{ '--reveal-delay': `${i * 0.08}s` }}
            >
              {/* Each category opens our Wolt ordering page, where the dishes and prices are */}
              <a className="home-menu__card" href={siteInfo.orderUrl[lang]} target="_blank" rel="noopener noreferrer">
                <span className="home-menu__photo">
                  <img src={tile.image} width="640" height="887" alt="" loading="lazy" />
                  <h3 className="home-menu__name">{t(tile.title)}</h3>
                </span>
                <span className="home-menu__about">
                  <span>{t(tile.text)}</span>
                  <span className="home-menu__arrow" aria-hidden="true">
                    →
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        {/* The full menu, with prices, is on Wolt */}
        <a className="home-menu__all" href={siteInfo.orderUrl[lang]} target="_blank" rel="noopener noreferrer">
          {t({ de: 'Ganze Speisekarte', en: 'View Full Menu' })} <span aria-hidden="true">→</span>
        </a>
      </section>

      <RegionalFlavours />

      <FactSection
        id="fact-tiger"
        image={tiger}
        title={t({
          de: (
            <>
              Indiens Nationaltier
              <br />
              ist der <strong>Tiger.</strong>
            </>
          ),
          en: (
            <>
              India’s National
              <br />
              Animal Is <strong>Tiger.</strong>
            </>
          ),
        })}
        text={t({
          de: 'Kraftvoll, feurig und nicht zu übersehen – ein bisschen wie unser Kolhapuri-Thali.',
          en: 'Bold, fiery and impossible to ignore a bit like our Kolhapuri thali.',
        })}
      />

      <AboutSection />

      <section className="home-timeline" aria-labelledby="home-timeline-title">
        <h2 id="home-timeline-title" className="visually-hidden">
          {t({ de: 'Unsere Geschichte', en: 'Our story' })}
        </h2>
        <div className="home-timeline__stage">
          {/* The thin curves across the page, each with its dot */}
          <svg className="home-timeline__lines" viewBox="0 0 304 420" aria-hidden="true" focusable="false">
            <path d="M0 68C12 56 28 50 43 48C110 42 200 44 304 45" />
            <path d="M0 188C40 200 120 207 220 210C255 212 285 222 304 236" />
            <path d="M0 366C12 367 24 367 36 367C120 372 225 382 304 352" />
            <circle cx="43" cy="48" r="1.5" />
            <circle cx="220" cy="210" r="1.5" />
            <circle cx="36" cy="367" r="1.5" />
          </svg>
          <ol className="home-timeline__list">
            {milestones.map((milestone, i) => (
              <li
                key={milestone.title.en}
                className={`home-timeline__item home-timeline__item--${i + 1}`}
                data-reveal="up"
                style={{ '--reveal-delay': `${i * 0.12}s` }}
              >
                <p className="home-timeline__year">({milestone.year ?? '12_34'})</p>
                {/* Phones and tablets: a curve with its dot sweeps in above each photo */}
                <span className="home-timeline__curve" aria-hidden="true">
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
                    <path d={smallCurves[i].path} />
                  </svg>
                  <span
                    className="home-timeline__dot"
                    style={{ left: `${smallCurves[i].dot[0]}%`, top: `${smallCurves[i].dot[1]}%` }}
                  />
                </span>
                <div className="home-timeline__photo">
                  <img src={kitchenRecipes} width="603" height="401" alt="" loading="lazy" />
                </div>
                <MilestoneCaption milestone={milestone} />
              </li>
            ))}
          </ol>
        </div>
      </section>

      <FactSection
        id="fact-peacock"
        image={peacock}
        imageSide="left"
        title={t({
          de: (
            <>
              Indiens Nationalvogel
              <br />
              ist der <strong>Pfau.</strong>
            </>
          ),
          en: (
            <>
              India’s National
              <br />
              Bird Is <strong>Peacock.</strong>
            </>
          ),
        })}
        text={t({
          de: 'Farbenfroh, stolz und wie gemacht zum Feiern – genau wie ein festliches Thali.',
          en: 'Colourful, proud and made for celebrations, just like a festive thali.',
        })}
        link={{
          to: pathTo(`thali-${weeklySpecial.id}`),
          label: t({ de: 'Zum Thali der Woche', en: 'See This Week’s Thali' }),
        }}
      />

      <ReviewsSection />
    </>
  )
}
