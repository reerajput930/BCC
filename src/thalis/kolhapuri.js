// The Kolhapuri thali (Maharashtra). The fields are explained in src/weeklySpecial.js.
import thaliPhoto from '../assets/weekly/kolhapuri/thali.png'
import elephants from '../assets/weekly/kolhapuri/elephants.png'
import chappalTools from '../assets/weekly/kolhapuri/chappal-tools.png'
import autoRickshaw from '../assets/weekly/kolhapuri/auto-rickshaw.png'
import milestone from '../assets/weekly/kolhapuri/milestone.png'
import kolhapuriChicken from '../assets/weekly/kolhapuri/kolhapuri-chicken.png'
import eggCurry from '../assets/weekly/kolhapuri/egg-curry.png'
import tambdaRassa from '../assets/weekly/kolhapuri/tambda-rassa.png'
import pandhraRassa from '../assets/weekly/kolhapuri/pandhra-rassa.png'
import jeeraRice from '../assets/weekly/kolhapuri/jeera-rice.png'
import bhakri from '../assets/weekly/kolhapuri/bhakri.png'
import gulabJamun from '../assets/weekly/kolhapuri/gulab-jamun.png'
import kandaLimbu from '../assets/weekly/kolhapuri/kanda-limbu.png'

const photo = { image: thaliPhoto, width: 381, height: 376 }

export default {
  id: 'kolhapuri',
  region: 'Kolhapuri',
  where: { en: 'Kolhapur, Maharashtra', de: 'Kolhapur, Maharashtra' },

  // TO CONFIRM with the client. null shows a placeholder.
  days: null, // e.g. { de: 'Mi–Fr', en: 'Wed–Fri' }
  price: null, // e.g. '14,90 €'

  // DRAFT
  teaser: {
    en: 'Fiery red and creamy white rassa from Maharashtra.',
    de: 'Feurig roter und cremig weißer Rassa aus Maharashtra.',
  },

  // DRAFT
  intro: {
    lead: {
      en: 'Every week our thali travels to a different corner of India.',
      de: 'Jede Woche reist unser Thali in eine andere Ecke Indiens.',
    },
    rest: {
      en: 'This time we stop in Kolhapur, in the south of Maharashtra – home of the fiery red tambda rassa, the creamy white pandhra rassa and spice blends that don’t hold back.',
      de: 'Diesmal halten wir in Kolhapur im Süden von Maharashtra – Heimat des feurig roten Tambda Rassa, des cremig weißen Pandhra Rassa und von Gewürzmischungen, die sich nicht zurückhalten.',
    },
  },

  // TO DO: the design also has a patterned fabric strip and chillies around the thali; add them
  // to `art` when the images arrive
  hero: {
    photo,
    art: [{ image: elephants, width: 477, height: 255, place: 'below-text' }],
  },

  fact: {
    place: { en: 'Kolhapur', de: 'Kolhapur' },
    rest: { en: 'is known for its special chappals.', de: 'ist bekannt für seine besonderen Chappals.' },
    image: chappalTools,
    width: 720,
    height: 411,
  },

  thali: {
    name: 'Kolhapuri Thali',
    localName: 'कोल्हापुरी थाळी',
    lang: 'mr',
    photo,
    // DRAFT
    lead: { en: 'A whole Kolhapuri meal on one plate.', de: 'Ein ganzes Kolhapuri-Essen auf einem Teller.' },
    rest: {
      en: 'Two rassas, Kolhapuri chicken and egg curry with jeera rice and bhakri, kanda-limbu on the side and gulab jamun to finish. Follow the road to meet every dish.',
      de: 'Zwei Rassas, Kolhapuri-Chicken und Eiercurry mit Jeera-Reis und Bhakri, dazu Kanda-Limbu und Gulab Jamun zum Abschluss. Folge der Straße und lerne jedes Gericht kennen.',
    },
  },

  vehicle: { image: autoRickshaw, width: 330, height: 424, heading: 'down', size: 'clamp(44px, 6vw, 86px)' },
  milestone: { image: milestone, width: 166, height: 204 },

  // Names and texts as in the design (DRAFT German)
  dishes: [
    {
      name: 'Kolhapuri Chicken',
      localName: 'कोल्हापुरी चिकन',
      text: {
        en: 'Tender chicken cooked in a bold Kolhapuri masala, packed with warmth and spice.',
        de: 'Zartes Hähnchen in einer kräftigen Kolhapuri-Masala, voller Wärme und Würze.',
      },
      image: kolhapuriChicken,
    },
    {
      name: 'Egg Curry',
      localName: 'अंडा करी',
      text: {
        en: 'Boiled egg simmered in a vibrant, spice-rich gravy for a comforting, hearty bite.',
        de: 'Gekochte Eier, geschmort in einer lebhaften, gewürzreichen Soße – herzhaft und wohltuend.',
      },
      image: eggCurry,
    },
    {
      name: 'Tambda Rassa',
      localName: 'तांबडा रस्सा',
      text: {
        en: 'A fiery red Kolhapuri curry, rich with spices and deep, smoky flavour.',
        de: 'Ein feurig rotes Curry aus Kolhapur, reich an Gewürzen und mit tiefem, rauchigem Aroma.',
      },
      image: tambdaRassa,
    },
    {
      name: 'Pandhra Rassa',
      localName: 'पांढरा रस्सा',
      text: {
        en: 'A creamy, mildly spiced white curry, traditionally served alongside the fiery tambda rassa.',
        de: 'Ein cremiges, mild gewürztes weißes Curry, traditionell zum feurigen Tambda Rassa serviert.',
      },
      image: pandhraRassa,
    },
    {
      name: 'Jeera Rice',
      localName: 'जिरा राइस',
      text: {
        en: 'Fragrant rice gently seasoned with spices, making the perfect companion to the curries.',
        de: 'Duftender Reis, sanft mit Kreuzkümmel gewürzt – der perfekte Begleiter zu den Currys.',
      },
      image: jeeraRice,
    },
    {
      name: 'Bhakri',
      localName: 'भाकरी',
      text: {
        en: 'A rustic Maharashtrian flatbread, traditionally made to soak up rich curries and rassa.',
        de: 'Ein rustikales Fladenbrot aus Maharashtra, traditionell gemacht, um kräftige Currys und Rassa aufzunehmen.',
      },
      image: bhakri,
    },
    {
      name: 'Gulab Jamun',
      localName: 'गुलाबजाम',
      text: {
        en: 'Soft, syrup-soaked milk dumplings offering a sweet finish to the spicy meal.',
        de: 'Weiche, in Sirup getränkte Milchbällchen – ein süßer Abschluss für das scharfe Essen.',
      },
      image: gulabJamun,
    },
    {
      name: 'Kanda-Limbu',
      localName: 'कांदा-लिंबू',
      text: {
        en: 'Fresh sliced onions and lemon that add a crisp, tangy contrast to the spicy thali.',
        de: 'Frische Zwiebelscheiben und Zitrone – ein knackiger, säuerlicher Kontrast zum scharfen Thali.',
      },
      image: kandaLimbu,
    },
  ],
}
