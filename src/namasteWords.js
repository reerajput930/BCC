// The greetings of the Namaste section on Home, placed as in the design (1728px wide), measured
// from it: x = the word's centre across the page, y = the top of its line in the greeting band
// (93% of the page wide, 1609 × 579 at the design's size), both in %. Phones use the same places
// in a taller band. tone: 'mid' = the design's grey #989898, 'light' = the same grey at 50%
// (index.css). order: when it appears as the section scrolls into view (1 first); name, language:
// the card shown on hover. NAMASTE! (main) is in Clash Display and comes last.
export const namasteWords = [
  { text: 'ନମସ୍କାର', lang: 'or', name: 'NAMASKARA', language: { en: 'Odia', de: 'Odia' }, x: 57.12, y: 0, tone: 'light', order: 5 },
  { text: 'खम्मा घणी', lang: 'raj', name: 'KHAMMA GHANI', language: { en: 'Rajasthani', de: 'Rajasthani' }, x: 17.01, y: 7.43, tone: 'light', order: 11 },
  { text: 'வணக்கம்!', lang: 'ta', name: 'VANAKKAM', language: { en: 'Tamil', de: 'Tamil' }, x: 83.62, y: 8.46, tone: 'light', order: 4 },
  { text: 'नमस्ते!', lang: 'hi', name: 'NAMASTE', language: { en: 'Hindi', de: 'Hindi' }, x: 37.73, y: 16.58, tone: 'mid', order: 10 },
  { text: 'নমস্কার!', lang: 'bn', name: 'NOMOSHKAR', language: { en: 'Bengali', de: 'Bengalisch' }, x: 64.41, y: 30.4, tone: 'mid', order: 6 },
  { text: 'ನಮಸ್ಕಾರ', lang: 'kn', name: 'NAMASKARA', language: { en: 'Kannada', de: 'Kannada' }, x: 28.24, y: 40.93, tone: 'mid', order: 1 },
  { text: 'NAMASTE!', name: 'NAMASTE!', x: 50, y: 47.32, order: 14, main: true },
  { text: 'नमस्कार', lang: 'mr', name: 'NAMASKAR', language: { en: 'Marathi', de: 'Marathi' }, x: 81.37, y: 50.95, tone: 'light', order: 8 },
  { text: 'నమస్కారం', lang: 'te', name: 'NAMASKARAM', language: { en: 'Telugu', de: 'Telugu' }, x: 18.52, y: 66.67, tone: 'light', order: 9 },
  { text: 'ਅਕਾਲ', lang: 'pa', name: 'AKAL', language: { en: 'Punjabi', de: 'Panjabi' }, x: 67.42, y: 75.13, tone: 'mid', order: 2 },
  { text: 'খুরুমজরি', lang: 'mni', name: 'KHURUMJARI', language: { en: 'Manipuri', de: 'Manipuri' }, x: 90.22, y: 77.89, tone: 'light', order: 12 },
  { text: 'آداب', lang: 'ur', name: 'ADAAB', language: { en: 'Urdu', de: 'Urdu' }, x: 32.58, y: 82.9, tone: 'mid', order: 13 },
  { text: 'নমস্কাৰ', lang: 'as', name: 'NOMOSKAR', language: { en: 'Assamese', de: 'Assamesisch' }, x: 12.96, y: 91.71, tone: 'light', order: 3 },
  { text: 'કેમ છો?!', lang: 'gu', name: 'KEM CHO', language: { en: 'Gujarati', de: 'Gujarati' }, x: 53.3, y: 94.47, tone: 'mid', order: 7 },
]
