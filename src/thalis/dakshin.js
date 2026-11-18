// The Dakshin thali (South India). The fields are explained in src/weeklySpecial.js.
import thaliPhoto from '../assets/weekly/dakshin/thali.png'
import coracle from '../assets/weekly/dakshin/coracle.png'
import filterCoffee from '../assets/weekly/dakshin/filter-coffee.png'
import milestone from '../assets/weekly/dakshin/milestone.png'
import chettinadChicken from '../assets/weekly/dakshin/chettinad-chicken.png'
import pepperChicken from '../assets/weekly/dakshin/pepper-chicken.png'
import carrotHalwa from '../assets/weekly/dakshin/carrot-halwa.png'
import freshSalad from '../assets/weekly/dakshin/fresh-salad.png'
import steamedBasmatiRice from '../assets/weekly/dakshin/steamed-basmati-rice.png'
import chapati from '../assets/weekly/dakshin/chapati.png'

const photo = { image: thaliPhoto, width: 408, height: 408 }

export default {
  id: 'dakshin',
  region: 'Dakshin',
  where: { en: 'South India', de: 'Südindien' },

  // TO CONFIRM with the client. null shows a placeholder.
  days: null,
  price: null,

  // DRAFT
  teaser: {
    en: 'Curry leaves, black pepper and coconut from the south.',
    de: 'Curryblätter, schwarzer Pfeffer und Kokosnuss aus dem Süden.',
  },

  // DRAFT
  intro: {
    lead: { en: 'This time our thali heads south.', de: 'Diesmal zieht unser Thali in den Süden.' },
    rest: {
      en: 'Dakshin means south: curry leaves, black pepper, coconut and slowly roasted spices – from Chettinad chicken to a sweet carrot halwa.',
      de: 'Dakshin heißt Süden: Curryblätter, schwarzer Pfeffer, Kokosnuss und langsam geröstete Gewürze – vom Chettinad-Chicken bis zum süßen Karotten-Halwa.',
    },
  },

  // As in the design, the thali comes first and the text sits on the right.
  // TO DO: the design has a palm tree beside the thali. Save it as
  // src/assets/weekly/dakshin/palm-tree.png, import it above and add to `art`:
  // { image: palmTree, width: …, height: …, place: 'behind-plate' }
  hero: {
    photo,
    mirror: true,
    art: [],
  },

  fact: {
    place: { en: 'South India', de: 'Südindien' },
    rest: { en: 'is famous for its traditional filter coffee.', de: 'ist berühmt für seinen traditionellen Filterkaffee.' },
    image: filterCoffee,
    width: 631,
    height: 306,
  },

  thali: {
    name: 'Dakshin Thali',
    localName: 'दक्षिण भारतीय थाली',
    lang: 'hi',
    photo,
    // DRAFT
    lead: { en: 'South India on one plate.', de: 'Südindien auf einem Teller.' },
    rest: {
      en: 'Chettinad chicken and pepper chicken with basmati rice and chapati, a fresh salad and carrot halwa to finish. Follow the coracle to meet every dish.',
      de: 'Chettinad-Chicken und Pfeffer-Hähnchen mit Basmatireis und Chapati, ein frischer Salat und Karotten-Halwa zum Abschluss. Folge dem Korbboot und lerne jedes Gericht kennen.',
    },
  },

  // A round coracle: it spins as it floats down the road
  vehicle: { image: coracle, width: 373, height: 373, heading: 'spin', size: 'clamp(48px, 6.5vw, 92px)' },
  milestone: { image: milestone, width: 175, height: 215 },

  // Names and texts as in the design (DRAFT German)
  dishes: [
    {
      name: 'Chettinad Chicken',
      localName: 'चेट्टिनाड चिकन',
      text: {
        en: 'Chicken cooked in a rich gravy with roasted spices, coconut, cashews and aromatic herbs.',
        de: 'Hähnchen in einer reichhaltigen Soße mit gerösteten Gewürzen, Kokosnuss, Cashews und aromatischen Kräutern.',
      },
      image: chettinadChicken,
    },
    {
      name: 'Pepper Chicken',
      localName: 'पेपर चिकन',
      text: {
        en: 'Tender chicken cooked with crushed black pepper, curry leaves and traditional south Indian spices.',
        de: 'Zartes Hähnchen mit zerstoßenem schwarzem Pfeffer, Curryblättern und traditionellen südindischen Gewürzen.',
      },
      image: pepperChicken,
    },
    {
      name: 'Carrot Halwa',
      localName: 'गाजर का हलवा',
      text: {
        en: 'A traditional sweet made by slow-cooking grated carrots with milk, sugar, ghee and nuts.',
        de: 'Eine traditionelle Süßspeise aus langsam gegarten Karotten mit Milch, Zucker, Ghee und Nüssen.',
      },
      image: carrotHalwa,
    },
    {
      name: 'Fresh Salad',
      localName: 'ताज़ा सलाद',
      text: {
        en: 'A refreshing mix of fresh vegetables, lightly seasoned and served as a crisp accompaniment to the meal.',
        de: 'Eine erfrischende Mischung aus frischem Gemüse, leicht gewürzt – eine knackige Beilage zum Essen.',
      },
      image: freshSalad,
    },
    {
      name: 'Steamed Basmati Rice',
      localName: 'बासमती चावल',
      text: {
        en: 'Long-grain aromatic rice, steamed until soft and fluffy, served alongside the curries.',
        de: 'Duftender Langkornreis, weich und locker gedämpft, zu den Currys serviert.',
      },
      image: steamedBasmatiRice,
    },
    {
      name: 'Chapati',
      localName: 'चपाती',
      text: {
        en: 'A soft whole-wheat flatbread, rolled thin and cooked on a hot griddle until lightly golden.',
        de: 'Ein weiches Vollkorn-Fladenbrot, dünn ausgerollt und auf der heißen Platte leicht goldbraun gebacken.',
      },
      image: chapati,
    },
  ],
}
