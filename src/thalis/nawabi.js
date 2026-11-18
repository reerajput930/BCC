// The Nawabi thali (Lucknow, Uttar Pradesh). The fields are explained in src/weeklySpecial.js.
import thaliPhoto from '../assets/weekly/nawabi/thali.png'
import minarets from '../assets/weekly/nawabi/minarets.png'
import cycleRickshaw from '../assets/weekly/nawabi/cycle-rickshaw.png'
import chikankari from '../assets/weekly/nawabi/chikankari.png'
import milestone from '../assets/weekly/nawabi/milestone.png'
import nawabiChickenCurry from '../assets/weekly/nawabi/nawabi-chicken-curry.png'
import keemaMatar from '../assets/weekly/nawabi/keema-matar.png'
import matarMasala from '../assets/weekly/nawabi/matar-masala.png'
import steamedRice from '../assets/weekly/nawabi/steamed-rice.png'
import chapati from '../assets/weekly/nawabi/chapati.png'
import nawabiSweet from '../assets/weekly/nawabi/nawabi-sweet.png'
import freshSalad from '../assets/weekly/nawabi/fresh-salad.png'

const photo = { image: thaliPhoto, width: 428, height: 428 }

export default {
  id: 'nawabi',
  region: 'Nawabi',
  where: { en: 'Lucknow, Uttar Pradesh', de: 'Lucknow, Uttar Pradesh' },

  // TO CONFIRM with the client. null shows a placeholder.
  days: null,
  price: null,

  // DRAFT
  teaser: {
    en: 'Creamy, fragrant dishes from the royal kitchens of Lucknow.',
    de: 'Cremige, duftende Gerichte aus den königlichen Küchen von Lucknow.',
  },

  // DRAFT
  intro: {
    lead: {
      en: 'This time our thali visits the royal kitchens of Lucknow.',
      de: 'Diesmal besucht unser Thali die königlichen Küchen von Lucknow.',
    },
    rest: {
      en: 'Nawabi cooking is slow and generous: creamy gravies with cashews and milk, fragrant keema and a sweet to finish, fit for royalty.',
      de: 'Nawabi-Küche ist langsam und großzügig: cremige Soßen mit Cashews und Milch, duftendes Keema und eine Süßigkeit zum Abschluss – wie bei Hofe.',
    },
  },

  hero: {
    photo,
    art: [{ image: minarets, width: 564, height: 906, place: 'behind-plate' }],
  },

  fact: {
    place: { en: 'Lucknow', de: 'Lucknow' },
    rest: {
      en: 'is famous for its royal Nawabi heritage and intricate Chikankari embroidery.',
      de: 'ist berühmt für sein königliches Nawabi-Erbe und die filigrane Chikankari-Stickerei.',
    },
    image: chikankari,
    width: 416,
    height: 379,
  },

  thali: {
    name: 'Nawabi Thali',
    localName: 'नवाबी थाली',
    lang: 'hi',
    photo,
    // DRAFT
    lead: { en: 'A royal meal on one plate.', de: 'Ein königliches Essen auf einem Teller.' },
    rest: {
      en: 'Nawabi chicken curry, keema matar and matar masala with steamed rice and chapati, a fresh salad and a Nawabi sweet. Follow the cycle rickshaw to meet every dish.',
      de: 'Nawabi Chicken Curry, Keema Matar und Matar Masala mit Reis und Chapati, ein frischer Salat und eine Nawabi-Süßigkeit. Folge der Fahrradrikscha und lerne jedes Gericht kennen.',
    },
  },

  vehicle: { image: cycleRickshaw, width: 179, height: 437, heading: 'down', size: 'clamp(30px, 4vw, 58px)' },
  milestone: { image: milestone, width: 171, height: 210 },

  // Names and texts as in the design (DRAFT German)
  dishes: [
    {
      name: 'Nawabi Chicken Curry',
      localName: 'नवाबी चिकन करी',
      text: {
        en: 'Tender chicken simmered in a creamy orange gravy made with cashews, milk and traditional aromatic spices.',
        de: 'Zartes Hähnchen, geschmort in einer cremigen orangefarbenen Soße mit Cashews, Milch und traditionellen Gewürzen.',
      },
      image: nawabiChickenCurry,
    },
    {
      name: 'Keema Matar',
      localName: 'कीमा मटर',
      text: {
        en: 'Minced meat cooked with green peas, onions and aromatic spices in a rich, flavourful masala.',
        de: 'Hackfleisch mit grünen Erbsen, Zwiebeln und aromatischen Gewürzen in einer kräftigen Masala.',
      },
      image: keemaMatar,
    },
    {
      name: 'Matar Masala',
      localName: 'मटर मसाला',
      text: {
        en: 'Green peas cooked in a spiced onion-tomato gravy, garnished with fresh coriander.',
        de: 'Grüne Erbsen in einer würzigen Zwiebel-Tomaten-Soße, mit frischem Koriander.',
      },
      image: matarMasala,
    },
    {
      name: 'Steamed Rice',
      localName: 'उबले हुए चावल',
      text: {
        en: 'Soft, fluffy rice steamed until perfectly cooked, served as a base for the rich curries.',
        de: 'Weicher, lockerer Reis – die Grundlage für die reichhaltigen Currys.',
      },
      image: steamedRice,
    },
    {
      name: 'Chapati',
      localName: 'चपाती',
      text: {
        en: 'Freshly baked whole-wheat flatbreads, cooked until soft with lightly golden spots.',
        de: 'Frisch gebackene Vollkorn-Fladenbrote, weich und mit leicht goldenen Stellen.',
      },
      image: chapati,
    },
    {
      name: 'Nawabi Sweet',
      localName: 'नवाबी मिठाई',
      text: {
        en: 'A rich, milk-based sweet garnished with pistachios, offering a delicate and indulgent finish.',
        de: 'Eine reichhaltige Süßigkeit auf Milchbasis mit Pistazien – ein feiner, genussvoller Abschluss.',
      },
      image: nawabiSweet,
    },
    {
      name: 'Fresh Salad',
      localName: 'ताज़ा सलाद',
      text: {
        en: 'A refreshing mix of sliced onions, tomatoes and colourful vegetables, adding a crisp contrast to the meal.',
        de: 'Eine erfrischende Mischung aus Zwiebeln, Tomaten und buntem Gemüse – ein knackiger Kontrast zum Essen.',
      },
      image: freshSalad,
    },
  ],
}
