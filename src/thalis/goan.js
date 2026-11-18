// The Goan thali (Goa, India's west coast). The fields are explained in src/weeklySpecial.js.
import thaliPhoto from '../assets/weekly/goan/thali.png'
import thaliWithSpices from '../assets/weekly/goan/thali-with-spices.png'
import fishingBoat from '../assets/weekly/goan/fishing-boat.png'
import fishingBoatTop from '../assets/weekly/goan/fishing-boat-top.png'
import azulejoTiles from '../assets/weekly/goan/azulejo-tiles.png'
import milestone from '../assets/weekly/goan/milestone.png'
import solKadhi from '../assets/weekly/goan/sol-kadhi.png'
import goanChickenCurry from '../assets/weekly/goan/goan-chicken-curry.png'
import beansFoogath from '../assets/weekly/goan/beans-foogath.png'
import chickenCafreal from '../assets/weekly/goan/chicken-cafreal.png'
import steamedRice from '../assets/weekly/goan/steamed-rice.png'
import chapati from '../assets/weekly/goan/chapati.png'
import onionTomatoSalad from '../assets/weekly/goan/onion-tomato-salad.png'
import wholeGoanSpices from '../assets/weekly/goan/whole-goan-spices.png'

export default {
  id: 'goan',
  region: 'Goan',
  where: { en: 'Goa, India’s west coast', de: 'Goa, Indiens Westküste' },

  // TO CONFIRM with the client. null shows a placeholder.
  days: null,
  price: null,

  // DRAFT
  teaser: {
    en: 'Coconut, kokum and chillies from India’s west coast.',
    de: 'Kokosnuss, Kokum und Chili von Indiens Westküste.',
  },

  // DRAFT
  intro: {
    lead: { en: 'This time our thali sails to Goa.', de: 'Diesmal segelt unser Thali nach Goa.' },
    rest: {
      en: 'On India’s west coast, coconut, kokum and red chillies meet Portuguese influences – from the green, fiery chicken cafreal to a cooling pink sol kadhi.',
      de: 'An Indiens Westküste treffen Kokosnuss, Kokum und rote Chilis auf portugiesische Einflüsse – vom grünen, feurigen Chicken Cafreal bis zum kühlenden rosa Sol Kadhi.',
    },
  },

  hero: {
    photo: { image: thaliWithSpices, width: 637, height: 690 },
    art: [{ image: fishingBoat, width: 787, height: 543, place: 'below-text' }],
  },

  fact: {
    place: { en: 'Goa', de: 'Goa' },
    rest: {
      en: 'is famous for its beautiful Portuguese-inspired azulejo tiles.',
      de: 'ist berühmt für seine schönen, portugiesisch inspirierten Azulejo-Fliesen.',
    },
    image: azulejoTiles,
    width: 522,
    height: 261,
  },

  thali: {
    name: 'Goan Thali',
    localName: 'गोअन थाली',
    lang: 'hi',
    photo: { image: thaliPhoto, width: 557, height: 560 },
    // DRAFT
    lead: { en: 'A taste of the Goan coast on one plate.', de: 'Die Küste Goas auf einem Teller.' },
    rest: {
      en: 'Goan chicken curry and chicken cafreal with steamed rice and chapati, beans foogath and an onion-tomato salad, sol kadhi to cool down and a bowl of whole Goan spices. Follow the boat to meet every dish.',
      de: 'Goan Chicken Curry und Chicken Cafreal mit Reis und Chapati, Beans Foogath und ein Zwiebel-Tomaten-Salat, Sol Kadhi zum Abkühlen und eine Schale ganzer Goa-Gewürze. Folge dem Boot und lerne jedes Gericht kennen.',
    },
  },

  // The boat comes in from the right, so the road is mirrored
  vehicle: { image: fishingBoatTop, width: 216, height: 648, heading: 'down', size: 'clamp(26px, 3.2vw, 46px)' },
  mirrorRoad: true,
  milestone: { image: milestone, width: 168, height: 206 },

  // Names and texts as in the design (DRAFT German)
  dishes: [
    {
      name: 'Sol Kadhi',
      localName: 'सोल कढ़ी',
      text: {
        en: 'A refreshing pink drink made with kokum, coconut milk, green chillies and garlic.',
        de: 'Ein erfrischendes rosa Getränk aus Kokum, Kokosmilch, grünen Chilis und Knoblauch.',
      },
      image: solKadhi,
    },
    {
      name: 'Goan Chicken Curry',
      localName: 'गोअन चिकन करी',
      text: {
        en: 'Tender chicken cooked in a rich coconut gravy with red chillies and traditional Goan spices.',
        de: 'Zartes Hähnchen in einer reichhaltigen Kokossoße mit roten Chilis und traditionellen Goa-Gewürzen.',
      },
      image: goanChickenCurry,
    },
    {
      name: 'Beans Foogath',
      localName: 'बीन्स फुगाथ',
      text: {
        en: 'A simple stir-fry of green beans, grated coconut, mustard seeds and curry leaves.',
        de: 'Grüne Bohnen, kurz gebraten mit geriebener Kokosnuss, Senfsamen und Curryblättern.',
      },
      image: beansFoogath,
    },
    {
      name: 'Chicken Cafreal',
      localName: 'चिकन कैफ्रियल',
      text: {
        en: 'Chicken marinated in a flavourful green paste of coriander, chillies, garlic and spices.',
        de: 'Hähnchen, mariniert in einer aromatischen grünen Paste aus Koriander, Chili, Knoblauch und Gewürzen.',
      },
      image: chickenCafreal,
    },
    {
      name: 'Steamed Rice',
      localName: 'उबले हुए चावल',
      text: {
        en: 'Soft, fluffy rice that pairs perfectly with Goan curries and gravies.',
        de: 'Weicher, lockerer Reis – der perfekte Begleiter zu den Currys und Soßen aus Goa.',
      },
      image: steamedRice,
    },
    {
      name: 'Chapati',
      localName: 'चपाती',
      text: {
        en: 'A soft whole-wheat flatbread, rolled thin and cooked on a hot griddle.',
        de: 'Ein weiches Vollkorn-Fladenbrot, dünn ausgerollt und auf einer heißen Platte gebacken.',
      },
      image: chapati,
    },
    {
      name: 'Onion-Tomato Salad',
      localName: 'प्याज़-टमाटर का सलाद',
      text: {
        en: 'A fresh mix of sliced onions, tomatoes and coriander, served with lemon.',
        de: 'Frische Zwiebeln, Tomaten und Koriander, serviert mit Zitrone.',
      },
      image: onionTomatoSalad,
    },
    {
      name: 'Whole Goan Spices',
      localName: 'साबुत गोअन मसाले',
      text: {
        en: 'An aromatic blend of whole spices that adds depth and warmth to Goan dishes.',
        de: 'Eine aromatische Mischung ganzer Gewürze, die den Gerichten aus Goa Tiefe und Wärme gibt.',
      },
      image: wholeGoanSpices,
    },
  ],
}
