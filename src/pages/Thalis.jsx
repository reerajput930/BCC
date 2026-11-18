import { Link } from 'react-router'
import { useT } from '../i18n.js'
import { siteInfo } from '../siteInfo.js'
import { currentThaliId, thalis, weeklySpecial } from '../weeklySpecial.js'
import ThaliPlate from '../components/ThaliPlate.jsx'

// The weekly specials' overview, after the "Thali's" design: an intro with this week's thali,
// then a card for each regional thali, leading to its page. DRAFT texts (the design had
// placeholder text).
export default function Thalis() {
  const { t, pathTo } = useT()

  return (
    <div className="thalis-page">
      <title>{`${t({ de: 'Thali der Woche', en: 'Weekly Specials' })} · ${siteInfo.name}`}</title>
      <meta
        name="description"
        content={t({
          de: `Jede Woche ein regionales Thali aus einer anderen Ecke Indiens – diese Woche: ${weeklySpecial.thali.name}. Frisch gekocht in Stuttgart.`,
          en: `A regional thali from a different corner of India every week – this week: ${weeklySpecial.thali.name}. Cooked fresh in Stuttgart.`,
        })}
      />

      <section className="thalis-hero" aria-labelledby="thalis-title">
        <div data-reveal="left">
          <h1 id="thalis-title" className="thalis-hero__title">
            Thalis
          </h1>
          <p className="thalis-hero__intro">
            <strong>{t({ de: 'Ein Thali – jede Woche eine andere Ecke Indiens.', en: 'One thali, a different corner of India every week.' })}</strong>{' '}
            {t({
              de: 'Jedes Thali ist ein ganzes regionales Essen auf einem Teller – Currys, Reis, Brot, Salat und etwas Süßes –, frisch gekocht in Stuttgart. Wähle eine Region und lerne ihre Gerichte kennen.',
              en: 'Each thali is a whole regional meal on one plate – curries, rice, bread, salad and something sweet – cooked fresh in Stuttgart. Pick a region to meet its dishes.',
            })}
          </p>
        </div>
        <Link to={pathTo(`thali-${currentThaliId}`)} className="thalis-hero__plate" data-reveal="right">
          <ThaliPlate />
          <span className="thalis-hero__caption">
            {t({ de: 'Diese Woche:', en: 'This week:' })} {weeklySpecial.thali.name} →
          </span>
        </Link>
      </section>

      <section className="thalis-list" aria-labelledby="thalis-list-title">
        <h2 id="thalis-list-title" className="thalis-list__title">
          {t({ de: 'Unsere regionalen Thalis', en: 'Our regional thalis' })}
        </h2>
        <ul className="thalis-list__grid">
          {thalis.map((thali) => (
            <li key={thali.id} data-reveal="up">
              <Link className="thali-card" to={pathTo(`thali-${thali.id}`)}>
                <ThaliPlate thali={thali} className="thali-card__plate" />
                <h3 className="thali-card__name">
                  {thali.thali.name}
                  {thali.id === currentThaliId && (
                    <span className="thali-card__badge">{t({ de: 'Diese Woche', en: 'This week' })}</span>
                  )}
                </h3>
                <span className="thali-card__local" lang={thali.thali.lang}>
                  {thali.thali.localName}
                </span>
                <span className="thali-card__text">{t(thali.teaser)}</span>
                <span className="thali-card__more">{t({ de: 'Entdecken →', en: 'Discover →' })}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
