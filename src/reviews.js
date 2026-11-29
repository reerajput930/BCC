// Real Google reviews of BCC, copied by hand word for word on 28 Nov 2026 (picked by the team).
// The Reviews section on Home (ReviewsSection.jsx) uses them for the notes Google's live reviews
// don't fill – always the sixth, and all six if the live ones aren't available – never one that's
// already on the page; the rest run in the moving strip with a sentence from each.
//
// Never change the wording (German law, UWG, forbids invented or edited reviews). full: false
// where Google cut the text off with "…". quote: a sentence from the review, word for word, for
// the strip. service, meal: as Google shows them. The order fills the notes when the live reviews
// are missing, so short ones come before the narrow notes (1, 3, 5) and long ones before the wide.
export const savedGoogleReviews = [
  {
    author: 'L',
    rating: 5,
    service: 'delivery',
    meal: 'dinner',
    full: true,
    text: 'Amazing food! Perfect combination of spices, good rice, tasty mango lassi and the sides were perfect.\n\nAlso very friendly personnel - will definitely repeat.',
    quote: 'Perfect combination of spices, good rice, tasty mango lassi and the sides were perfect.',
  },
  {
    author: 'Erin',
    rating: 5,
    service: 'delivery',
    meal: 'dinner',
    full: true,
    text: 'This is the absolute BEST Indian food in Stuttgart, such a gem. They are constantly adding creative new dishes to their menu, and everything is so flavorful and homemade with quality ingredients. They are only available for takeout or delivery, and I order delivery from them at least once per week. The food is fantastic every time and the packaging is good so none of the sauces spill. If you love Indian food then this is a “must try”.',
    quote: 'This is the absolute BEST Indian food in Stuttgart, such a gem.',
  },
  {
    author: 'Naresh Kuppuswamy',
    rating: 5,
    service: 'takeout',
    meal: 'lunch',
    full: false,
    text: 'I honestly cannot believe that I was not aware of this place although i live in the same neighborhood. The food was EXCELLENT (yes, in capital letters). I ordered Chicken Thali and I usually avoid chicken based foods at Indian restaurants …',
    quote: 'The food was EXCELLENT (yes, in capital letters).',
  },
  {
    author: 'Brandy Lynn',
    rating: 5,
    service: 'takeout',
    meal: 'dinner',
    full: true,
    text: 'This is someone’s house, so when you arrive to the pin, look for a sign. How exciting, right? For real! The food is extremely fresh and delicious. So full of flavor. We ordered 3 different meals and they were all 3 delicious. We’ll definitely be back and recommend this place to others.',
    quote: 'The food is extremely fresh and delicious. So full of flavor.',
  },
  {
    author: 'The magical book',
    rating: 5,
    full: false,
    text: 'Delicious healthy meal.\nCozy concept with friendly and sincere service. …',
    quote: 'Delicious healthy meal.',
  },
  {
    author: 'Jeevitha Rao',
    rating: 5,
    service: 'takeout',
    meal: 'lunch',
    full: true,
    text: 'Dear Beyond Chai and Curry Team,\n\nThank you for the catering. We and the guests simply loved the spread. The Shahi paneer and chapatis were very delicious. The Biriyani fans couldn’t help but take more servings of the perfectly flavoured and spiced veg Biriyani! Falooda tasted also very good, just the right amount of sweetness. All in all, it was really good. We really appreciate it.\n\nThank you so much 😊 😋',
    quote: 'We and the guests simply loved the spread.',
  },
  {
    author: 'Mateusz Dominik Nesterok',
    rating: 5,
    service: 'takeout',
    meal: 'dinner',
    full: false,
    text: "I was genuinely impressed. The food was absolutely delicious and tasted incredibly authentic. Having spent time in India, I can honestly say these are some of the closest homemade Indian flavors I've had outside the country. It was a very …",
    quote: 'The food was absolutely delicious and tasted incredibly authentic.',
  },
  {
    author: 'Ebin Roy',
    rating: 5,
    service: 'delivery',
    meal: 'lunch',
    full: false,
    text: 'The food was incredibly authentic, with vibrant flavors that immediately transport you to India. The Goan Chicken Xacuti and Nawabi Chicken were aromatic, creamy and perfectly spiced. Delivery was punctual, and the packaging kept everything …',
    quote: 'The Goan Chicken Xacuti and Nawabi Chicken were aromatic, creamy and perfectly spiced.',
  },
  {
    author: 'poornima raju',
    rating: 5,
    service: 'takeout',
    meal: 'lunch',
    full: false,
    text: 'After almost 3 weeks of amazing Italian food during our road trip, I was craving for our Indian meal, I never order India food but got impatient today on our way back to the Netherlands. Little research helped me find Beyond Chai and Curry …',
    quote: 'After almost 3 weeks of amazing Italian food during our road trip, I was craving for our Indian meal …',
  },
]
