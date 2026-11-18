// The regional thalis of the weekly specials, in the order the overview page shows them. Each has
// its own page (WeeklySpecials.jsx); this week's one is also on Home ("This Week's Thali").
//
// THIS WEEK: change `currentThaliId` when the special changes.
//
// A thali's file (src/thalis/) holds:
// - id: its address on the site (also listed in thaliIds in src/i18n.js), region: the word
//   before "Weekly Special" in its title, where: shown on Home
// - days, price: TO CONFIRM with the client (null shows a placeholder)
// - teaser: its line on the overview card; intro: the text at the top of its page
// - hero: the thali photo at the top, `mirror` to put it on the left, and `art` around it
//   ('below-text' or 'behind-plate')
// - fact: the "Did you know?"; thali: its name, name in an Indian language (and that
//   language's code), round photo and text
// - vehicle: what drives down the road (`heading`: 'down' or 'up', the way the picture faces, so
//   it turns with the bends; 'spin': it spins as it goes; null: it doesn't turn),
//   `mirrorRoad`: start the road on the right; milestone: the road's milestones
// - dishes: in the order the road passes them, up to eight
// Texts are { en, de }. DRAFT marks texts written for the design, which had placeholder text.
import kolhapuri from './thalis/kolhapuri.js'
import goan from './thalis/goan.js'
import dakshin from './thalis/dakshin.js'
import nawabi from './thalis/nawabi.js'

export const thalis = [kolhapuri, goan, dakshin, nawabi]

export const currentThaliId = 'kolhapuri'

export const thaliById = (id) => thalis.find((thali) => thali.id === id)

// This week's thali
export const weeklySpecial = thaliById(currentThaliId)
