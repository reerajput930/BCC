import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Fonts are bundled with the site (not loaded from Google) to keep visitors' IPs away from third
// parties. Clash Display and General Sans are in src/assets/fonts (see index.css); this one is
// only for the BEYOND logo.
import '@fontsource/cormorant-garamond/600.css'
import './index.css'
import App from './App.jsx'

// Turns on the scroll reveal (see Layout.jsx) before the first paint, so nothing flashes up and
// then disappears again. Not for visitors who asked their device for less motion.
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js-reveal')
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
