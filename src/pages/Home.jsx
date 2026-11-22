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
import skyline from '../assets/home/skyline.png'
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
      'Ingredients – It’s A Real',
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
  stat: { value: { en: '10,000+', de: '10.000+' }, label: { en: 'Thali’s Cooked', de: 'Thalis gekocht' } },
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
    title: { en: '10,000+ thalis', de: '10.000+ Thalis' },
    text: {
      en: 'Weekly regional thalis, Friday Finds, catering and our own web shop.',
      de: 'Wöchentliche Regional-Thalis, Friday Finds, Catering und unser eigener Webshop.',
    },
  },
]

// TO CONFIRM: that these five categories match the menu, and that sweets and chai are on it
const menuTiles = [
  {
    title: { en: 'Thalis', de: 'Thalis' },
    text: { en: 'A full regional meal on one plate.', de: 'Eine ganze regionale Mahlzeit auf einem Teller.' },
  },
  {
    title: { en: 'Biryani', de: 'Biryani' },
    text: { en: 'Slow-cooked, layered, fragrant.', de: 'Langsam gegart, geschichtet, duftend.' },
  },
  {
    title: { en: 'Curries', de: 'Currys' },
    text: { en: 'Paneer, dal and more, the way it’s cooked at home.', de: 'Paneer, Dal und mehr – so wie zu Hause gekocht.' },
  },
  {
    title: { en: 'Breads & Snacks', de: 'Brot & Snacks' },
    text: { en: 'Fresh chapatis and street-food favourites.', de: 'Frische Chapatis und Streetfood-Klassiker.' },
  },
  {
    title: { en: 'Sweets & Chai', de: 'Süßes & Chai' },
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

// Text that runs over a photo, black beside it and white on it. It's there twice in the same spot:
// the black copy lies under the photo, the white copy inside the photo, which cuts it off at its edges.
function OverlapText({ lines, over = false }) {
  return (
    <p className={`overlap__text${over ? ' overlap__text--over' : ''}`} aria-hidden={over || undefined}>
      {lines.map((line) => (
        <span key={line}>{line} </span>
      ))}
    </p>
  )
}

function DosaPhoto() {
  return (
    <img
      src={heroDosa}
      srcSet={`${heroDosaSmall} 960w, ${heroDosa} 1728w`}
      sizes="(max-width: 760px) 75vw, 54vw"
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
          <OverlapText lines={lines} over />
        </div>
        <Link className="overlap__button" to={pathTo('weekly')}>
          {t({ de: 'Alle Thalis der Woche', en: 'View Special Weekly Thali’s' })} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  )
}

// A milestone's text. As with OverlapText, one copy under the photo and a white one inside it.
function MilestoneCaption({ milestone, over = false }) {
  const { t } = useT()
  const Title = over ? 'p' : 'h3'
  return (
    <div className={`home-timeline__caption${over ? ' home-timeline__caption--over' : ''}`} aria-hidden={over || undefined}>
      <Title className="home-timeline__title">{t(milestone.title)}</Title>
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
          <p className="hero__title">{t(hero.display)}</p>
          <h1 id="hero-title" className="hero__subline">
            {t(hero.subline)}
          </h1>
          <p className="hero__location">
            <PinIcon />
            {siteInfo.address.city}
          </p>
          <Link to={`${pathTo('contact')}#order`} className="hero__order">
            {t(hero.button)}
          </Link>
        </div>
      </section>

      {/* Hello in many Indian languages, over a skyline of landmarks */}
      <section className="namaste" aria-labelledby="namaste-title">
        <NamasteGreeting />
        <div className="namaste__skyline">
          <img src={skyline} width="1728" height="1372" alt={t(skylineAlt)} />
        </div>
      </section>

      <WeeklySpecials />

      <section className="home-menu" aria-labelledby="home-menu-title">
        <h2 id="home-menu-title" className="home-menu__title" data-reveal="up">
          {t({ de: 'Unsere Speisekarte', en: 'Our Menu' })}
        </h2>
        <p className="home-menu__intro" data-reveal="up">{t({ de: 'Fünf Wege, Indien zu schmecken.', en: 'Five ways to taste India.' })}</p>
        <ul className="home-menu__tiles">
          {menuTiles.map((tile, i) => (
            <li
              key={tile.title.en}
              className="home-menu__tile"
              data-reveal="up"
              style={{ '--reveal-delay': `${i * 0.08}s` }}
            >
              <h3>{t(tile.title)}</h3>
              <p>{t(tile.text)}</p>
            </li>
          ))}
        </ul>
        <Link className="home-button" to={pathTo('menu')}>
          {t({ de: 'Zur Speisekarte', en: 'View full menu' })}
        </Link>
      </section>

      <section className="home-overlap" aria-label={t({ de: 'Über unsere Küche', en: 'About our kitchen' })}>
        <div className="overlap overlap--regional" data-reveal="up">
          <OverlapText lines={t(intro.lines)} />
          <div className="overlap__photo">
            <DosaPhoto />
            <OverlapText lines={t(intro.lines)} over />
            <p className="overlap__stat">
              <strong>{t(intro.stat.value)}</strong> <span>{t(intro.stat.label)}</span>
            </p>
          </div>
        </div>
      </section>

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
              Animal Is The <strong>Tiger.</strong>
            </>
          ),
        })}
        text={t({
          de: 'Kraftvoll, feurig und nicht zu übersehen – ein bisschen wie unser Kolhapuri-Thali.',
          en: 'Bold, fiery and impossible to ignore – a bit like our Kolhapuri thali.',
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
                <MilestoneCaption milestone={milestone} />
                <div className="home-timeline__photo">
                  <img src={kitchenRecipes} width="603" height="401" alt="" loading="lazy" />
                  <MilestoneCaption milestone={milestone} over />
                </div>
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
              Bird Is The <strong>Peacock.</strong>
            </>
          ),
        })}
        text={t({
          de: 'Farbenfroh, stolz und wie gemacht zum Feiern – genau wie ein festliches Thali.',
          en: 'Colourful, proud and made for celebrations – just like a festive thali.',
        })}
        link={{
          to: pathTo(`thali-${weeklySpecial.id}`),
          label: t({ de: 'Zum Thali der Woche →', en: 'See this week’s thali →' }),
        }}
      />

      <ReviewsSection />
    </>
  )
}
