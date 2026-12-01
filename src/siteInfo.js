// Business details used in the footer, the chat bot and anywhere else they're needed.
// Links still set to null show as plain text until Om sends the URL.
// TO CONFIRM marks details still waiting for the client (see the chatbot info checklist).
export const siteInfo = {
  name: 'Beyond Chai & Curry',
  // TO CONFIRM: the main domain (bccstuttgart.de, beyondchaicurry-stuttgart.de or shop-bccstuttgart.de).
  // Used for the language links search engines read.
  url: 'https://bccstuttgart.de',
  tagline: {
    en: ['Made by women. Rooted in tradition.', 'Sustainably delivered.'],
    de: ['Von Frauen gemacht. In Tradition verwurzelt.', 'Nachhaltig geliefert.'],
  },
  // The footer's brand line, from the content plan
  brandLine: {
    en: 'Home-style regional Indian food, made by women in Stuttgart.',
    de: 'Regionale indische Küche wie zu Hause – von Frauen gemacht in Stuttgart.',
  },

  address: {
    street: 'Möhringer Landstraße 95',
    postcode: '70563',
    city: 'Stuttgart',
  },
  // The pickup point's Google Maps link, from the old website
  mapsUrl: 'https://maps.app.goo.gl/Xpt5kBTHsUddvV3Z6',

  phone: { display: '0711 88866400', href: 'tel:+4971188866400' },
  email: 'info@bccstuttgart.de',

  // Opening times per weekday, 24-hour clock. null: closed all day.
  // 'unknown': not confirmed yet, so the bot and the footer ask people to call.
  openingHours: {
    mon: null,
    tue: ['18:00', '21:00'],
    wed: ['11:00', '21:00'],
    thu: ['11:00', '21:00'],
    fri: ['11:00', '21:00'],
    sat: ['11:00', '21:00'],
    sun: 'unknown', // TO CONFIRM: the usual Sunday hours
  },
  // Days the restaurant is closed although it would normally be open. Dates as YYYY-MM-DD.
  closedOn: [{ date: '2026-11-01', name: { en: 'All Saints’ Day', de: 'Allerheiligen' } }],

  instagram: 'https://www.instagram.com/beyondchaiandcurry/',
  // The blog shown on the Journal page. TO CONFIRM: that this is the account BCC will write on.
  medium: 'https://medium.com/@singhom3242',

  // WhatsApp chat with our team: used by "Talk to BCC" in the website chat, the footer link and
  // Order & Contact. number: with the country code (spaces and + are fine). This is the client's
  // WhatsApp number, the same as the phone number above.
  whatsapp: {
    number: '+49 711 88866400',
    // PLACEHOLDER pre-filled message
    message: 'Hi Beyond Chai & Curry! I have a question.',
  },

  // BCC's own ordering page on Wolt (Wolt Storefront), in each language. Every "Order now" on the
  // site opens it in a new tab. Prices live only there, so the site never shows any.
  orderUrl: {
    de: 'https://order.site/beyond-chai-and-curry/de/deu/stuttgart/restaurant/beyond-chai-and-curry-sf',
    en: 'https://order.site/beyond-chai-and-curry/en/deu/stuttgart/restaurant/beyond-chai-and-curry-sf',
  },
  // The other way to order online
  orderLinks: {
    uberEats: 'https://www.ubereats.com/de/store/beyond-chai-and-curry/eY_VoW9gSs2Ejc7Q9Xc1ew',
  },
  // BCC on Google Maps (place ID ChIJBUr5SKjdmUcR376lW1yh-xw): all its reviews, and the form to
  // write one. The Reviews section on Home links to both.
  googleReviews:
    'https://www.google.com/maps/search/?api=1&query=Beyond%20Chai%20and%20Curry%2C%20M%C3%B6hringer%20Landstra%C3%9Fe%2095%2C%20Stuttgart&query_place_id=ChIJBUr5SKjdmUcR376lW1yh-xw',
  googleWriteReview: 'https://search.google.com/local/writereview?placeid=ChIJBUr5SKjdmUcR376lW1yh-xw',
}

const dayNames = {
  en: { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' },
  de: { mon: 'Mo', tue: 'Di', wed: 'Mi', thu: 'Do', fri: 'Fr', sat: 'Sa', sun: 'So' },
}

// The opening hours as lines, with days that share their hours grouped: 'Wed–Sat 11:00–21:00'
export function hoursLines(lang = 'en') {
  const names = dayNames[lang]
  const describe = (hours) => {
    if (hours === null) return lang === 'de' ? 'geschlossen' : 'closed'
    if (hours === 'unknown') return lang === 'de' ? 'bitte anrufen' : 'please call us'
    return `${hours[0]}–${hours[1]}`
  }
  const groups = []
  for (const [day, hours] of Object.entries(siteInfo.openingHours)) {
    const last = groups.at(-1)
    if (last && describe(last.hours) === describe(hours)) last.to = day
    else groups.push({ from: day, to: day, hours })
  }
  return groups.map(({ from, to, hours }) => {
    const days = from === to ? names[from] : `${names[from]}–${names[to]}`
    return `${days} ${describe(hours)}`
  })
}

// Opens a chat with the pre-filled message. Without a number, WhatsApp asks who to send it to.
export function whatsappUrl({ number, message } = siteInfo.whatsapp) {
  return `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
}
