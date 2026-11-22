// The greetings of the Namaste section on Home. x, y: the word's centre across and its top, in % of
// the greeting band; m: the same [x, y] on phones, where every word stays on screen.
// order: when it appears as the section scrolls into view (1 first); tone: its grey in the design;
// name, language: the card shown on hover. NAMASTE! stays the design's image and comes last.
import namaste from './assets/home/namaste/greeting-08.png'

export const namasteWords = [
  { text: 'કેમ છો?!', lang: 'gu', name: 'KEM CHO', language: { en: 'Gujarati', de: 'Gujarati' }, x: 58, y: 0, m: [17, 2], tone: 'light', order: 7 },
  { text: 'ਅਕਾਲ', lang: 'pa', name: 'AKAL', language: { en: 'Punjabi', de: 'Panjabi' }, x: 16.2, y: 3.5, m: [52, 3], tone: 'mid', order: 2 },
  { text: 'வணக்கம்!', lang: 'ta', name: 'VANAKKAM', language: { en: 'Tamil', de: 'Tamil' }, x: 86.6, y: 8.3, m: [84, 1], tone: 'light', order: 4 },
  { text: 'नमस्ते!', lang: 'hi', name: 'NAMASTE', language: { en: 'Hindi', de: 'Hindi' }, x: 38.9, y: 17.3, m: [33, 16], tone: 'mid', order: 10 },
  { text: 'آداب', lang: 'ur', name: 'ADAAB', language: { en: 'Urdu', de: 'Urdu' }, x: 74.5, y: 22, m: [68, 17], tone: 'mid', order: 13 },
  { text: 'খুরুমজরি', lang: 'mni', name: 'KHURUMJARI', language: { en: 'Manipuri', de: 'Manipuri' }, x: 11, y: 24, m: [16, 31], tone: 'light', order: 12 },
  { text: 'নমস্কার!', lang: 'bn', name: 'NOMOSHKAR', language: { en: 'Bengali', de: 'Bengalisch' }, x: 64.8, y: 35.2, m: [50, 31], tone: 'mid', order: 6 },
  { text: 'ನಮಸ್ಕಾರ', lang: 'kn', name: 'NAMASKARA', language: { en: 'Kannada', de: 'Kannada' }, x: 23.6, y: 41.5, m: [84, 32], tone: 'mid', order: 1 },
  { text: 'నమస్కారం', lang: 'te', name: 'NAMASKARAM', language: { en: 'Telugu', de: 'Telugu' }, x: 84.2, y: 49.1, m: [18, 63], tone: 'light', order: 9 },
  { src: namaste, name: 'NAMASTE!', x: 48.97, y: 53.9, m: [50, 46], w: 19.888, order: 14, main: true },
  { text: 'ନମସ୍କାର', lang: 'or', name: 'NAMASKARA', language: { en: 'Odia', de: 'Odia' }, x: 13.3, y: 64.9, m: [82, 64], tone: 'light', order: 5 },
  { text: 'नमस्कार', lang: 'mr', name: 'NAMASKAR', language: { en: 'Marathi', de: 'Marathi' }, x: 70.9, y: 73.2, m: [34, 78], tone: 'mid', order: 8 },
  { text: 'নমস্কাৰ', lang: 'as', name: 'NOMOSKAR', language: { en: 'Assamese', de: 'Assamesisch' }, x: 31, y: 81.5, m: [68, 79], tone: 'mid', order: 3 },
  { text: 'खम्मा घणी', lang: 'raj', name: 'KHAMMA GHANI', language: { en: 'Rajasthani', de: 'Rajasthani' }, x: 53.7, y: 92.6, m: [50, 92], tone: 'light', order: 11 },
]
