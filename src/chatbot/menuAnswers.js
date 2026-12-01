// Answers about dishes on the menu: which dishes a message names, what it asks about them (price,
// allergens, vegetarian/vegan/halal, spice), and the reply. Prices are never quoted: they're on
// our Wolt ordering page.
// The menu is the current one from Wolt once the chat has loaded it (liveMenu.js), else the
// printed menu in src/menu.js. Wolt's menu has no allergen details, only its tags (vegan,
// vegetarian, gluten-free, halal): for its dishes, allergen questions go to our team.
// Allergen answers only repeat what the menu says and always point to our team:
// the bot never says a dish is safe for someone.
import { additiveNames, allergenNames, dishes as printedDishes, menuSections } from '../menu.js'
import { siteInfo } from '../siteInfo.js'
import { similarWord, words } from './text.js'

const sections = new Map(menuSections.map((section) => [section.id, section]))

// Other words people use for words in the dish names
const aliases = {
  hähnchen: 'chicken',
  hühnchen: 'chicken',
  huhn: 'chicken',
  fisch: 'fish',
  prawn: 'prawns',
  shrimp: 'prawns',
  shrimps: 'prawns',
  garnelen: 'prawns',
  garnele: 'prawns',
  dal: 'daal',
  dhal: 'daal',
  chili: 'chilli',
}
// Words that only narrow dishes down: "veg" or "Goan" alone is a general question, not a dish
const weakWords = new Set(['veg', 'vegetable', 'goan', 'dakshin', 'nawabi', 'chilli', 'masala'])
// Words in Wolt's dish names that don't name a dish ("with", "2 Stück", "0.25 l")
const fillerWords = new Set([
  'with', 'mit', 'and', 'und', 'the', 'der', 'die', 'das', 'for', 'für', 'bone', 'knochen', 'stück',
  'pieces', 'homemade', 'hausgemachtes', 'hausgemachter', 'hausgemachte', 'fresh', 'frisches',
  'frische', 'whole', 'wheat', 'vollkorn',
])

// The current menu from Wolt, once loaded: { de: { categories, dishes }, en: { … } }
let live = null
export function setLiveMenu(menus) {
  live = menus
}
const dishesFor = (lang) => live?.[lang]?.dishes ?? printedDishes

const nameWords = new WeakMap()
function wordsOf(dish) {
  if (!nameWords.has(dish)) {
    const all = words(dish.name)
    const kept = dish.live ? all.filter((word) => word.length >= 2 && !/^\d+$/.test(word) && !fillerWords.has(word)) : all
    nameWords.set(dish, [...new Set(kept)])
  }
  return nameWords.get(dish)
}

const withoutNames = (said, named) => {
  const nameWords = named.flatMap((dish) => words(dish.name))
  return said.filter((word) => !nameWords.some((nameWord) => similarWord(aliases[word] ?? word, nameWord)))
}

// The dishes a message names. A full name wins ("chicken biryani"); otherwise every dish that
// shares the most words with it ("biryani" → both biryanis, "lassi" → all three).
export function findDishes(text, lang = 'de') {
  return dishesIn(dishesFor(lang), text)
}

// Dishes of the printed menu that a message names but that aren't on Wolt's current menu
export function formerDishes(text, lang = 'de') {
  if (!live) return []
  const current = new Set(dishesFor(lang).map((dish) => dish.name.toLowerCase()))
  return dishesIn(printedDishes, text).filter((dish) => !current.has(dish.name.toLowerCase()))
}

function dishesIn(list, text) {
  const said = words(text).map((word) => aliases[word] ?? word)
  let found = []
  let bestScore = 0
  for (const dish of list) {
    const name = wordsOf(dish)
    const matched = name.filter((word) => said.some((saidWord) => similarWord(saidWord, word)))
    if (!matched.some((word) => !weakWords.has(word))) continue
    // A full name beats any partial match, and a longer full name beats a shorter one
    const score = matched.length + (matched.length === name.length ? 10 : 0)
    if (score > bestScore) {
      found = [dish]
      bestScore = score
    } else if (score === bestScore) {
      found.push(dish)
    }
  }
  return found
}

// What a message asks about a dish. The first that matches wins.
const intents = [
  {
    id: 'allergens',
    prefixes: ['allerg', 'gluten', 'lactose', 'dairy', 'milk', 'nut', 'peanut', 'egg', 'soy', 'soja', 'sesam', 'mustard', 'senf', 'crustacean', 'shellfish', 'intoleran', 'contain', 'laktose', 'milch', 'nüss', 'erdnuss', 'enthält', 'unverträglich', 'krebs', 'schalenfr'],
    words: ['ei', 'eier'],
  },
  { id: 'diet', prefixes: ['vegan', 'vegetar', 'veggie', 'meat', 'fleisch', 'halal'], words: ['veg'] },
  { id: 'spice', prefixes: ['spic', 'hot', 'mild', 'scharf', 'würzig'], words: [] },
  { id: 'price', prefixes: ['price', 'cost', 'expensive', 'cheap', 'euro', 'preis', 'kost', 'teuer', 'günstig'], words: ['much'] },
]
export const intentIds = intents.map((intent) => intent.id)

// Words of the dishes named don't count: "Goan Veg Thali" isn't a question about "veg"
export function detectIntent(text, named = []) {
  const said = withoutNames(words(text), named)
  const matches = ({ prefixes, words: exact }) =>
    said.some((word) => exact.includes(word) || prefixes.some((prefix) => word.startsWith(prefix)))
  return intents.find(matches)?.id ?? (text.includes('€') ? 'price' : null)
}

// Allergens a message names, as menu letters: "does it contain nuts?" → ['H']
const allergenWords = {
  A: ['gluten', 'wheat', 'weizen'],
  B: ['crustacean', 'shellfish', 'krebs'],
  C: ['egg', 'ei', 'eier'],
  D: ['fish', 'fisch'],
  E: ['peanut', 'erdnuss', 'erdnüsse'],
  F: ['soy', 'soja'],
  G: ['milk', 'dairy', 'lactose', 'milch', 'laktose'],
  H: ['nut', 'nuts', 'nüsse', 'schalenfrüchte'],
  J: ['mustard', 'senf'],
  K: ['sesame', 'sesam'],
}
function askedAllergens(text, dish) {
  const said = withoutNames(words(text), [dish])
  return Object.keys(allergenWords).filter((letter) =>
    allergenWords[letter].some((name) => said.some((word) => word === name || (name.length >= 5 && word.startsWith(name)))),
  )
}

// What a dish contains that makes it not vegetarian, from its name
const meatWords = {
  chicken: { en: 'chicken', de: 'Hähnchen' },
  keema: { en: 'chicken', de: 'Hähnchen' },
  fish: { en: 'fish', de: 'Fisch' },
  prawns: { en: 'prawns', de: 'Garnelen' },
}
function meatIn(dish, lang) {
  const word = words(dish.name).find((nameWord) => meatWords[nameWord])
  return word && meatWords[word][lang]
}

// Prices live only on our Wolt ordering page: the chat points there instead of quoting one
const orderLink = (lang) => ({
  label: lang === 'de' ? 'Jetzt bestellen' : 'Order now',
  href: siteInfo.orderUrl[lang],
})

const dietTag = (dish, lang) => {
  if (dish.diet === 'vegan') return ' 🌱 vegan'
  if (dish.diet === 'vegetarian') return lang === 'de' ? ' 🟢 vegetarisch' : ' 🟢 vegetarian'
  return ''
}

// "gluten (A), milk (G), colourings (4)"
function allergenList(dish, lang) {
  return [
    ...dish.allergens.map((letter) => `${allergenNames[letter][lang]} (${letter})`),
    ...(dish.additives ?? []).map((number) => `${additiveNames[number][lang]} (${number})`),
  ].join(', ')
}

const severeAllergyNote = {
  en: 'If you have a severe allergy, please check with our team before you order.',
  de: 'Bei einer schweren Allergie sprechen Sie bitte vor der Bestellung mit unserem Team.',
}

// Notes for a dish from its menu section: weekly changes, Fridays, what's served with it
function sectionNotes(section, lang) {
  const de = lang === 'de'
  const notes = []
  if (section.weekly) {
    notes.push(de ? 'Wechselt jede Woche – fragen Sie unser Team, was diese Woche auf der Karte steht.' : 'This changes every week – ask our team what’s on this week.')
  }
  if (section.friday) notes.push(de ? 'Gibt es freitags.' : 'Served on Fridays.')
  return notes
}

// The same notes, short, for a line in a list of dishes
function listNote(section, lang) {
  if (section.weekly) return lang === 'de' ? ' · wöchentlich' : ' · weekly'
  if (section.friday) return lang === 'de' ? ' · freitags' : ' · Fridays'
  return ''
}

// Wolt's tags in words
const tagNames = {
  vegan: { en: 'vegan', de: 'vegan' },
  vegetarian: { en: 'vegetarian', de: 'vegetarisch' },
  gluten_free: { en: 'gluten-free', de: 'glutenfrei' },
  halal: { en: 'halal', de: 'halal' },
}

// "Besan Laddu – Kichererbsen-Konfektkugeln I 2 Stück" → "Besan Laddu", for lists
export const shortName = (name) => name.split(/\s*[–/]\s*|\s+-\s+|\s+I\s+/)[0].trim() || name

// A dish from Wolt's menu: what it is, its tags and where it's on the menu
function liveDishCard(dish, lang) {
  const de = lang === 'de'
  const lines = [`${dish.name}${dietTag(dish, lang)}`]
  if (dish.description) lines.push(dish.description)
  const marked = dish.diets.filter((diet) => diet === 'halal' || diet === 'gluten_free')
  if (marked.length) lines.push(`${de ? 'Gekennzeichnet als' : 'Marked'}: ${marked.map((diet) => tagNames[diet][lang]).join(', ')}`)
  lines.push(`${de ? 'Auf der Karte unter' : 'On our menu under'}: ${dish.categories.join(', ')}`)
  if (dish.soldOut) lines.push(de ? 'Gerade ausverkauft.' : 'Sold out right now.')
  return { text: lines.join('\n'), link: orderLink(lang) }
}

// Wolt's menu has no allergen details: only its gluten-free tag, then our team
function liveAllergenAnswer(dish, lang, text) {
  const de = lang === 'de'
  const asksGluten = words(text).some((word) => /^(gluten|zöliak|coeliac|celiac|weizen|wheat)/.test(word))
  const lines = []
  if (asksGluten && dish.diets.includes('gluten_free')) {
    lines.push(
      de
        ? `${dish.name} ist auf unserer Bestellseite als glutenfrei gekennzeichnet.`
        : `${dish.name} is marked gluten-free on our ordering page.`,
    )
  }
  lines.push(
    de
      ? `Genaue Allergen-Angaben zu ${dish.name} habe ich hier nicht – bitte fragen Sie unser Team, bevor Sie bestellen.`
      : `I don’t have the full allergen details for ${dish.name} here – please check with our team before you order.`,
  )
  return { text: lines.join('\n'), handoff: true }
}

function dishCard(dish, lang) {
  if (dish.live) return liveDishCard(dish, lang)
  const section = sections.get(dish.section)
  const de = lang === 'de'
  const lines = [`${dish.name}${dietTag(dish, lang)}`, (dish.about ?? section.about)[lang]]
  const allergens = allergenList(dish, lang)
  lines.push(
    allergens
      ? `${de ? 'Allergene' : 'Allergens'}: ${allergens}`
      : de
        ? 'Auf der Karte sind keine Allergene angegeben.'
        : 'No allergens are listed on our menu.',
  )
  if (section.servedWith) lines.push(`${de ? 'Dazu' : 'Served with it'}: ${section.servedWith[lang]}.`)
  lines.push(...sectionNotes(section, lang))
  return { text: lines.join('\n') }
}

function allergenAnswer(dish, lang, asked) {
  const de = lang === 'de'
  const section = sections.get(dish.section)
  const lines = []
  if (asked.length) {
    for (const letter of asked) {
      const name = `${allergenNames[letter][lang]} (${letter})`
      lines.push(
        dish.allergens.includes(letter)
          ? de
            ? `Ja – laut unserer Speisekarte enthält ${dish.name} ${name}.`
            : `Yes – according to our menu, ${dish.name} contains ${name}.`
          : de
            ? `Unsere Speisekarte gibt für ${dish.name} kein ${name} an.`
            : `Our menu doesn’t list ${name} for ${dish.name}.`,
      )
    }
  } else {
    const allergens = allergenList(dish, lang)
    lines.push(
      allergens
        ? de
          ? `Laut unserer Speisekarte enthält ${dish.name}: ${allergens}.`
          : `According to our menu, ${dish.name} contains: ${allergens}.`
        : de
          ? `Unsere Speisekarte gibt für ${dish.name} keine Allergene an.`
          : `Our menu lists no allergens for ${dish.name}.`,
    )
  }
  if (section.servedWith) lines.push(`${de ? 'Dazu' : 'Served with it'}: ${section.servedWith[lang]}.`)
  lines.push(severeAllergyNote[lang])
  return { text: lines.join('\n'), handoff: true }
}

function dietAnswer(dish, lang, text) {
  const de = lang === 'de'
  if (words(text).some((word) => word.startsWith('halal'))) {
    if (dish.live && dish.diets.includes('halal')) {
      return { text: de ? `Ja, ${dish.name} ist auf unserer Bestellseite als halal gekennzeichnet.` : `Yes, ${dish.name} is marked halal on our ordering page.` }
    }
    return {
      text: de
        ? `${dish.name} ist nicht als halal gekennzeichnet – bitte fragen Sie unser Team.`
        : `${dish.name} isn’t marked halal – please ask our team to be sure.`,
      handoff: true,
    }
  }
  const askedVegan = words(text).some((word) => word.startsWith('vegan'))
  const meat = meatIn(dish, lang)
  if (dish.diet === 'vegan') {
    return { text: de ? `Ja, ${dish.name} ist laut Speisekarte vegan 🌱` : `Yes, ${dish.name} is marked vegan on our menu 🌱` }
  }
  if (dish.diet === 'vegetarian') {
    if (askedVegan) {
      return {
        text: de
          ? `${dish.name} ist vegetarisch 🟢, aber nicht als vegan gekennzeichnet.`
          : `${dish.name} is vegetarian 🟢, but it isn’t marked vegan.`,
      }
    }
    return { text: de ? `Ja, ${dish.name} ist vegetarisch 🟢` : `Yes, ${dish.name} is vegetarian 🟢` }
  }
  if (meat) return { text: de ? `Nein, ${dish.name} enthält ${meat}.` : `No, ${dish.name} contains ${meat}.` }
  return {
    text: de
      ? `${dish.name} ist auf unserer Speisekarte nicht als vegetarisch oder vegan gekennzeichnet – bitte fragen Sie unser Team.`
      : `${dish.name} isn’t marked vegetarian or vegan on our menu – please ask our team to be sure.`,
    handoff: true,
  }
}

function priceAnswer(dish, lang) {
  const de = lang === 'de'
  const section = sections.get(dish.section)
  const text = de
    ? `Den aktuellen Preis für ${dish.name} finden Sie auf unserer Bestellseite.`
    : `You’ll find the current price of ${dish.name} on our ordering page.`
  const discount = de ? ' Bei Selbstabholung sparen Sie 15 %.' : ' Pick it up yourself and save 15%.'
  return { text: section?.pickupDiscount ? text + discount : text, link: orderLink(lang) }
}

function spiceAnswer(names, lang) {
  return {
    text:
      lang === 'de'
        ? `Wie scharf ${names} ist, sagt Ihnen gern unser Team 🌶️ Fragen Sie einfach vor der Bestellung.`
        : `Our team can tell you how hot ${names} is 🌶️ Just ask before you order.`,
    handoff: true,
  }
}

// Several dishes: a list, with what was asked about each
const LIST_LIMIT = 8
function listAnswer(found, intent, lang) {
  const de = lang === 'de'
  if (intent === 'spice') return spiceAnswer(found.map((dish) => dish.name).join(', '), lang)

  const shown = found.slice(0, LIST_LIMIT)
  const lines = shown.map((dish) => {
    if (intent === 'allergens' && dish.live) return `• ${dish.name}: ${de ? 'bitte unser Team fragen' : 'please ask our team'}`
    if (intent === 'allergens') {
      const allergens = allergenList(dish, lang)
      return `• ${dish.name}: ${allergens || (de ? 'keine angegeben' : 'none listed')}`
    }
    if (intent === 'diet') {
      const tag = dietTag(dish, lang).trim()
      const meat = meatIn(dish, lang)
      return `• ${dish.name}: ${tag || (meat ? (de ? `mit ${meat}` : `with ${meat}`) : de ? 'nicht gekennzeichnet' : 'not marked')}`
    }
    if (dish.live) return `• ${dish.name}${dietTag(dish, lang)}${dish.soldOut ? (de ? ' · ausverkauft' : ' · sold out') : ''}`
    return `• ${dish.name}${dietTag(dish, lang)}${listNote(sections.get(dish.section), lang)}`
  })
  if (found.length > shown.length) {
    lines.push(de ? `… und ${found.length - shown.length} weitere` : `… and ${found.length - shown.length} more`)
  }

  const intro = de ? 'Auf unserer Speisekarte:' : 'On our menu:'
  const outro =
    intent === 'allergens'
      ? severeAllergyNote[lang]
      : de
        ? 'Zu welchem Gericht möchten Sie mehr wissen?'
        : 'Which one would you like to know more about?'
  return {
    text: [intro, ...lines, outro].join('\n'),
    handoff: intent === 'allergens' || undefined,
    suggestions: intent === 'allergens' ? undefined : shown.slice(0, 4).map((dish) => ({ label: dish.name })),
  }
}

// The reply about `found` dishes for the question `text`
export function dishAnswer(found, intent, lang, text) {
  if (found.length > 1) return listAnswer(found, intent, lang)
  const [dish] = found
  if (intent === 'allergens') {
    return dish.live ? liveAllergenAnswer(dish, lang, text) : allergenAnswer(dish, lang, askedAllergens(text, dish))
  }
  if (intent === 'diet') return dietAnswer(dish, lang, text)
  if (intent === 'price') return priceAnswer(dish, lang)
  if (intent === 'spice') return spiceAnswer(dish.name, lang)
  return dishCard(dish, lang)
}

// Dishes from an earlier answer, by name (the chat sends them back as context)
export function dishesNamed(names, lang = 'de') {
  const lists = live ? [dishesFor(lang), dishesFor(lang === 'de' ? 'en' : 'de')] : [printedDishes]
  return names.map((name) => lists.map((list) => list.find((dish) => dish.name === name)).find(Boolean)).filter(Boolean)
}

// Replies to the menu topics, from Wolt's current menu; null until it's loaded (or for other
// topics), and the topic's own answer in src/chatConfig.js is used
export function liveTopic(id, lang) {
  const menu = live?.[lang]
  if (!menu) return null
  const de = lang === 'de'
  const names = (dishes) => dishes.map((dish) => shortName(dish.name)).join(', ')

  if (id === 'food') {
    const lines = menu.categories.map((category) => {
      const shown = category.dishes.slice(0, 3)
      return `• ${category.name}: ${names(shown)}${category.dishes.length > shown.length ? ' …' : ''}`
    })
    return {
      text: [
        de ? 'Das gibt es gerade bei uns 🍛' : 'Here’s what’s on our menu right now 🍛',
        ...lines,
        de ? 'Fragen Sie mich nach einem Gericht – was drin ist oder ob es vegetarisch ist.' : 'Ask me about any dish – what’s in it or whether it’s vegetarian.',
      ].join('\n'),
      link: { label: { en: 'See the full menu', de: 'Zur Speisekarte' }, page: 'menu' },
    }
  }
  if (id === 'vegetarian') {
    const vegan = menu.dishes.filter((dish) => dish.diet === 'vegan')
    const vegetarian = menu.dishes.filter((dish) => dish.diet === 'vegetarian')
    if (!vegan.length && !vegetarian.length) return null
    return {
      text: [
        de ? 'Ja! 🌱' : 'Yes! 🌱',
        vegan.length && `${de ? 'Vegan' : 'Vegan'}: ${names(vegan)}.`,
        vegetarian.length && `${de ? 'Vegetarisch' : 'Vegetarian'}: ${names(vegetarian)}.`,
        de
          ? 'Die übrigen Gerichte sind nicht so gekennzeichnet – fragen Sie gern unser Team.'
          : 'Other dishes aren’t marked that way – just ask our team.',
      ]
        .filter(Boolean)
        .join('\n'),
      link: { label: { en: 'See the full menu', de: 'Zur Speisekarte' }, page: 'menu' },
    }
  }
  if (id === 'weekly') {
    const weekly = menu.categories.find((category) => /week|woche/i.test(category.name))
    if (!weekly) return null
    return {
      text: [
        de ? `Diese Woche bei uns (${weekly.name}) ✨` : `This week (${weekly.name}) ✨`,
        ...weekly.dishes.map((dish) => `• ${shortName(dish.name)}${dietTag(dish, lang)}`),
      ].join('\n'),
      link: { label: { en: 'Order now', de: 'Jetzt bestellen' }, href: siteInfo.orderUrl },
    }
  }
  if (id === 'allergies') {
    return {
      text: de
        ? 'Auf unserer Bestellseite sind vegane, vegetarische, glutenfreie und Halal-Gerichte gekennzeichnet – fragen Sie mich gern nach einem Gericht. Zu Allergenen fragen Sie bitte vor der Bestellung unser Team, besonders bei einer schweren Allergie.'
        : 'Our ordering page marks vegan, vegetarian, gluten-free and halal dishes – ask me about any dish. For allergens, please check with our team before you order, especially if you have a severe allergy.',
      handoff: true,
    }
  }
  return null
}
