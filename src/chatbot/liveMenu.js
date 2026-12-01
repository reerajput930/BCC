// The chat's menu: the current one from our Wolt ordering page (netlify/functions/wolt-menu.js,
// the same as the Menu page), loaded once when the chat is first used. Until it arrives, or if it
// can't be loaded, the bot answers from the printed menu in src/menu.js.
import { setLiveMenu } from './menuAnswers.js'

const WAIT_MS = 2500 // a reply waits at most this long for the menu
const RETRY_MS = 60 * 1000 // after a failure, try again no sooner than this

let loading = null
let failedAt = 0

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// "WEEK'S SPECIAL" → "Week's Special"; names that aren't all capitals stay as they are
const tidy = (name) =>
  name === name.toUpperCase() ? name.toLowerCase().replace(/(^|[\s(-])(\p{L})/gu, (match, gap, letter) => gap + letter.toUpperCase()) : name

// The categories, and each dish once (with every category it's listed in)
function toMenu(data) {
  const byId = new Map()
  const categories = data.categories.map((category) => {
    const name = tidy(category.name)
    const dishes = category.dishes.map((item) => {
      let dish = byId.get(item.id)
      if (!dish) {
        dish = {
          live: true,
          id: item.id,
          name: item.name.replace(/\s+/g, ' '),
          description: item.description,
          diets: item.diets,
          diet: item.diets.includes('vegan') ? 'vegan' : item.diets.includes('vegetarian') ? 'vegetarian' : undefined,
          soldOut: item.soldOut,
          categories: [],
        }
        byId.set(item.id, dish)
      }
      dish.categories.push(name)
      return dish
    })
    return { name, dishes }
  })
  return { categories, dishes: [...byId.values()] }
}

async function load() {
  const menus = await Promise.all(
    ['de', 'en'].map((lang) =>
      fetch(`/.netlify/functions/wolt-menu?lang=${lang}`).then((response) => (response.ok ? response.json() : null)),
    ),
  )
  if (!menus.every((menu) => menu?.categories?.length)) throw new Error('No menu')
  setLiveMenu({ de: toMenu(menus[0]), en: toMenu(menus[1]) })
}

// Resolves once the menu is there, or after WAIT_MS at the latest (the printed menu answers then)
export function liveMenuReady() {
  if (!loading && Date.now() - failedAt > RETRY_MS) {
    loading = load().catch(() => {
      failedAt = Date.now()
      loading = null
    })
  }
  return loading ? Promise.race([loading, pause(WAIT_MS)]) : Promise.resolve()
}
