import { useEffect, useState } from 'react'
import { useT } from '../i18n.js'
import { siteInfo } from '../siteInfo.js'

// The menu as it is on BCC's Wolt ordering page (netlify/functions/wolt-menu.js), so it's kept up
// to date in one place. No prices here: they live only on Wolt. Every dish leads to the ordering
// page. Waiting on the client: this page's intro and SEO texts.

const dietLabels = {
  vegan: { de: 'Vegan', en: 'Vegan' },
  vegetarian: { de: 'Vegetarisch', en: 'Vegetarian' },
  gluten_free: { de: 'Glutenfrei', en: 'Gluten-free' },
  halal: { de: 'Halal', en: 'Halal' },
}

// null while loading, then the categories (an empty list if Wolt can't be reached)
function useWoltMenu(lang) {
  const [menu, setMenu] = useState({ lang: null, categories: null })

  useEffect(() => {
    const controller = new AbortController()
    fetch(`/.netlify/functions/wolt-menu?lang=${lang}`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : { categories: [] }))
      .then((result) => setMenu({ lang, categories: result.categories ?? [] }))
      .catch((error) => {
        if (error.name !== 'AbortError') setMenu({ lang, categories: [] })
      })
    return () => controller.abort()
  }, [lang])

  return menu.lang === lang ? menu.categories : null
}

function Dish({ dish, orderUrl }) {
  const { t } = useT()
  return (
    <li>
      <a className="menu-dish" href={orderUrl} target="_blank" rel="noopener noreferrer">
        <span className="menu-dish__photo">{dish.photo && <img src={dish.photo} alt="" loading="lazy" />}</span>
        <span className="menu-dish__text">
          <h3 className="menu-dish__name">{dish.name}</h3>
          {(dish.diets.length > 0 || dish.soldOut) && (
            <span className="menu-dish__tags">
              {dish.soldOut && (
                <span className="menu-dish__tag menu-dish__tag--out">{t({ de: 'Ausverkauft', en: 'Sold out' })}</span>
              )}
              {dish.diets.map((diet) => (
                <span key={diet} className="menu-dish__tag">
                  {t(dietLabels[diet])}
                </span>
              ))}
            </span>
          )}
          {dish.description && <span className="menu-dish__about">{dish.description}</span>}
        </span>
      </a>
    </li>
  )
}

export default function Menu() {
  const { t, lang } = useT()
  const categories = useWoltMenu(lang)
  const orderUrl = siteInfo.orderUrl[lang]

  const orderButton = (
    <a className="menu-page__order" href={orderUrl} target="_blank" rel="noopener noreferrer">
      {t({ de: 'Jetzt bestellen', en: 'Order now' })} <span aria-hidden="true">→</span>
    </a>
  )

  return (
    <div className="menu-page">
      <title>{`${t({ de: 'Speisekarte', en: 'Menu' })} · ${siteInfo.name}`}</title>

      <header className="menu-page__intro">
        <h1>{t({ de: 'Speisekarte', en: 'Menu' })}</h1>
        <p>
          {t({
            de: 'Unsere aktuelle Karte – direkt von unserer Bestellseite. Preise und Bestellung findest du dort.',
            en: 'Our current menu, straight from our ordering page. You’ll find prices and ordering there.',
          })}
        </p>
        {orderButton}
      </header>

      {categories === null && <p className="menu-page__status">{t({ de: 'Speisekarte wird geladen …', en: 'Loading the menu…' })}</p>}

      {categories?.length === 0 && (
        <p className="menu-page__status">
          {t({
            de: 'Die Speisekarte lässt sich gerade nicht laden. Du findest sie auf unserer Bestellseite.',
            en: 'The menu can’t be loaded right now. You’ll find it on our ordering page.',
          })}
        </p>
      )}

      {categories?.length > 0 && (
        <>
          <nav className="menu-page__jump" aria-label={t({ de: 'Kategorien', en: 'Categories' })}>
            {categories.map((category) => (
              <a key={category.id} href={`#${category.id}`}>
                {category.name}
              </a>
            ))}
          </nav>
          {categories.map((category) => (
            <section key={category.id} id={category.id} className="menu-category" aria-labelledby={`${category.id}-title`}>
              <h2 id={`${category.id}-title`}>{category.name}</h2>
              {category.description && <p className="menu-category__about">{category.description}</p>}
              <ul className="menu-category__dishes">
                {category.dishes.map((dish) => (
                  <Dish key={dish.id} dish={dish} orderUrl={orderUrl} />
                ))}
              </ul>
            </section>
          ))}
          <p className="menu-page__end">
            {t({ de: 'Lust bekommen?', en: 'Feeling hungry?' })} {orderButton}
          </p>
        </>
      )}
    </div>
  )
}
