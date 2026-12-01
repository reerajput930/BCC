import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { useLanguage, useT } from '../i18n.js'
import { siteInfo } from '../siteInfo.js'
import LanguageSwitch from './LanguageSwitch.jsx'
import logo from '../assets/logo/logo.png'

// As in the content plan: the logo leads home, then the pages (Home first, as in the designs),
// the order button and DE / EN
const navItems = [
  { page: 'home', label: { de: 'Start', en: 'Home' } },
  { page: 'menu', label: { de: 'Speisekarte', en: 'Menu' } },
  { page: 'weekly', label: { de: 'Thali-Erlebnis', en: 'Thali Experience' } },
  { page: 'catering', label: { de: 'Catering', en: 'Catering' } },
  { page: 'about', label: { de: 'Über uns', en: 'About us' } },
  { page: 'journal', label: { de: 'Journal', en: 'Journal' } },
  { page: 'contact', label: { de: 'Kontakt', en: 'Contact' } },
]

// The header stays at the top of the screen: it slides away while you scroll down and comes back
// as soon as you scroll up. "scrolled": away from the top of the page (the bar gets its shadow,
// and on Home its background).
function useScrollState() {
  const [state, setState] = useState({ scrolled: false, hidden: false })

  useEffect(() => {
    let lastY = window.scrollY
    let frame = 0
    const set = (scrolled, hidden) =>
      setState((prev) => (prev.scrolled === scrolled && prev.hidden === hidden ? prev : { scrolled, hidden }))

    const update = () => {
      frame = 0
      const y = window.scrollY
      if (y < 40) {
        set(false, false)
      } else if (Math.abs(y - lastY) > 8) {
        // ignore tiny movements, e.g. a finger resting on the screen
        set(true, y > lastY && y > 240)
      } else {
        return
      }
      lastY = y
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return state
}

export default function Header() {
  const { page } = useLanguage()
  const { t, lang, pathTo } = useT()
  const { pathname } = useLocation()
  const { scrolled, hidden } = useScrollState()
  const toggleRef = useRef(null)

  // The menu belongs to the page it was opened on, so it closes by itself on any page change
  const [openOn, setOpenOn] = useState(null)
  const menuOpen = openOn === pathname
  const closeMenu = () => setOpenOn(null)

  // Escape closes the menu and puts the focus back on its button
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (event) => {
      if (event.key !== 'Escape') return
      setOpenOn(null)
      toggleRef.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  // On phones the open menu fills the screen, so the page behind it shouldn't scroll (index.css)
  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', menuOpen)
    return () => document.documentElement.classList.remove('menu-open')
  }, [menuOpen])

  // On Home and Catering the header sits transparent over the hero photo until you scroll;
  // everywhere else it's the dark bar, the same colour as the footer
  const variant = page === 'home' || page === 'catering' ? ' site-header--overlay' : ''
  const states = `${scrolled ? ' is-scrolled' : ''}${hidden && !menuOpen ? ' is-hidden' : ''}${menuOpen ? ' is-menu-open' : ''}`

  return (
    <header className={`site-header${variant}${states}`}>
      <div className="site-header__inner">
        <Link to={pathTo('home')} className="wordmark" onClick={closeMenu}>
          {/* 555px wide, shown at 139px: sharp on every screen */}
          <img src={logo} width="139" height="45" alt="Beyond Chai & Curry" />
        </Link>
        {/* Phones, tablets and small laptops: "Order now" stays in the bar while the rest of the
            nav folds away (Wolt asks for an order button that's always in view) */}
        <a className="site-header__cta" href={siteInfo.orderUrl[lang]} target="_blank" rel="noopener noreferrer">
          <span className="site-header__cta-long">{t({ de: 'Jetzt bestellen', en: 'Order now' })}</span>
          <span className="site-header__cta-short" aria-hidden="true">
            {t({ de: 'Bestellen', en: 'Order' })}
          </span>
        </a>
        {/* Always visible, also on phones where the rest of the nav folds away */}
        <LanguageSwitch className="site-header__lang" />
        <button
          ref={toggleRef}
          type="button"
          className="site-header__toggle"
          aria-expanded={menuOpen}
          aria-controls="site-nav"
          onClick={() => setOpenOn(menuOpen ? null : pathname)}
        >
          <span className="site-header__toggle-bars" aria-hidden="true" />
          <span className="site-header__toggle-label">
            {menuOpen ? t({ de: 'Schließen', en: 'Close' }) : t({ de: 'Menü', en: 'Menu' })}
          </span>
        </button>
        <nav aria-label={t({ de: 'Hauptmenü', en: 'Main' })} id="site-nav" className={menuOpen ? 'is-open' : undefined}>
          <ul className="site-nav">
            {navItems.map((item, i) => (
              <li key={item.page} style={{ '--i': i }}>
                {/* end: Home's address starts every other one, so it only counts as current on Home */}
                <NavLink to={pathTo(item.page)} end={item.page === 'home'} onClick={closeMenu}>
                  {t(item.label)}
                </NavLink>
              </li>
            ))}
          </ul>
          <a
            href={siteInfo.orderUrl[lang]}
            target="_blank"
            rel="noopener noreferrer"
            className="site-header__order"
            style={{ '--i': navItems.length }}
            onClick={closeMenu}
          >
            {t({ de: 'Jetzt bestellen', en: 'Order now' })}
          </a>
        </nav>
      </div>
    </header>
  )
}
