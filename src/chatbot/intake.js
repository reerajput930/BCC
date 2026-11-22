// The chat's guided conversations: catering requests and complaints. The bot asks one question at
// a time, then the answers are emailed to the team (netlify/functions/chat-lead.js):
// - catering: after the customer approves the summary, or asks for a person;
// - complaint: as soon as everything is collected, or when the customer asks for a person.
// The bot never quotes, books, confirms an order or promises a refund; staff decide those.
// While a conversation runs, its state travels in `context.intake`.
import { pages } from '../i18n.js'
import { replyFor, topicReply } from './replies.js'
import { words } from './text.js'

const emailIn = (text) => text.match(/[^\s@<>(),;:]+@[^\s@<>(),;:]+\.[a-z]{2,}/i)?.[0] ?? null

function phoneIn(text) {
  const number = text.match(/\+?\d[\d\s()/.-]{4,}\d/)?.[0]
  const digits = number?.replace(/\D/g, '').length
  return digits >= 6 && digits <= 15 ? number.trim() : null
}

function guestsIn(text) {
  const count = Number(text.match(/\d+/)?.[0])
  return count >= 1 && count <= 5000 ? text.trim() : null
}

const notSure = { en: 'Not sure yet', de: 'Noch nicht sicher' }

// Asked together in one message at the end (contactPrompt). `ask` is only used to change one of
// them on the catering summary.
const contactSteps = [
  {
    id: 'name',
    contact: true,
    label: { en: 'Name', de: 'Name' },
    ask: { en: 'What name should our team use?', de: 'Auf welchen Namen dürfen wir Sie ansprechen?' },
  },
  {
    id: 'email',
    contact: true,
    label: { en: 'Email', de: 'E-Mail' },
    ask: { en: 'What’s your email address?', de: 'Wie lautet Ihre E-Mail-Adresse?' },
    check: emailIn,
    retry: {
      en: 'That doesn’t look like an email address. Could you check it?',
      de: 'Das sieht nicht nach einer E-Mail-Adresse aus. Können Sie sie bitte prüfen?',
    },
  },
  {
    id: 'phone',
    contact: true,
    label: { en: 'Phone', de: 'Telefon' },
    ask: { en: 'What’s your phone number?', de: 'Wie lautet Ihre Telefonnummer?' },
    check: phoneIn,
    retry: {
      en: 'That doesn’t look like a phone number. Could you check it?',
      de: 'Das sieht nicht nach einer Telefonnummer aus. Können Sie sie bitte prüfen?',
    },
  },
]

// Complaints: where the customer wants updates decides which contact detail the bot asks for
const updateChannels = {
  email: { en: 'Email', de: 'E-Mail' },
  phone: { en: 'Phone', de: 'Telefon' },
  whatsapp: { en: 'WhatsApp', de: 'WhatsApp' },
}
const wantsEmail = (channel) => /mail/i.test(channel)

function channelIn(text, lang) {
  if (/whats\s*app/iu.test(text)) return updateChannels.whatsapp[lang]
  if (/mail|@/iu.test(text)) return updateChannels.email[lang]
  if (/phone|call|number|telefon|anruf|handy|nummer|\d{6}/iu.test(text)) return updateChannels.phone[lang]
  return null
}

// An address or number given right away ("email me at …"), so the bot doesn't ask for it again
function contactsIn(text) {
  const email = emailIn(text)
  const phone = phoneIn(email ? text.replace(email, '') : text)
  return { ...(email && { email }), ...(phone && { phone }) }
}

const contactLabels = /\b(?:my|mein|meine|name|is|ist|i am|i[’']m|this|ich heiße|ich bin|email address|email|e-mail|mail|phone number|phone|mobile|number|tel|telefonnummer|telefon|nummer|handy|and|und)\b/giu

// What's left of "Riya, riya@example.com" once the address, number and labels are gone
function nameIn(text) {
  const name = text
    .replace(/\S*@\S*/g, ' ')
    .replace(/\+?\d[\d\s()/.-]*/g, ' ')
    .replace(contactLabels, ' ')
    .replace(/[,;:|()]+/g, ' ')
    .replace(/(^|\s)[-–/.]+(?=\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80)
  return /\p{L}/u.test(name) ? name : null
}

// What the bot still needs: complaints the detail for the chosen update channel, catering either one
function missingContact({ kind, answers }) {
  const missing = answers.name ? [] : ['name']
  if (kind === 'catering') {
    if (!answers.email && !answers.phone) missing.push('reach')
  } else if (wantsEmail(answers.updates)) {
    if (!answers.email) missing.push('email')
  } else if (!answers.phone) {
    missing.push('phone')
  }
  return missing
}

const events = {
  corporate: { en: 'Corporate event', de: 'Firmenveranstaltung' },
  birthday: { en: 'Birthday', de: 'Geburtstag' },
  wedding: { en: 'Wedding', de: 'Hochzeit' },
  family: { en: 'Family gathering', de: 'Familienfeier' },
  other: { en: 'Something else', de: 'Etwas anderes' },
}

const eventHints = [
  [/\b(?:office|company|corporate|firma|firmen\w*|büro)\b/iu, events.corporate],
  [/birthday|geburtstag/iu, events.birthday],
  [/wedding|hochzeit/iu, events.wedding],
  [/family|familie/iu, events.family],
]

const issues = {
  missing: { en: 'Missing or wrong item', de: 'Fehlender oder falscher Artikel' },
  late: { en: 'Late order', de: 'Bestellung verspätet' },
  quality: { en: 'Food quality', de: 'Qualität des Essens' },
  unsafe: { en: 'Food may be unsafe', de: 'Essen möglicherweise verdorben' },
  refund: { en: 'Refund or payment', de: 'Erstattung oder Zahlung' },
  other: { en: 'Something else', de: 'Etwas anderes' },
}

// Marks a complaint as urgent for the team
const unsafeFood = /unsafe|spoil|rotten|mou?ld|poison|sick|vomit|allergic reaction|verdorben|schimmel|vergift|krank|erbroch|allergische reaktion/iu

const issueHints = [
  [unsafeFood, issues.unsafe],
  [/refund|charged|payment|erstatt|abgebucht|geld zurück/iu, issues.refund],
  [/wrong|missing|forgot|falsch|fehlt|vergessen/iu, issues.missing],
  [/\blate\b|delay|verspät/iu, issues.late],
  [/\bcold\b|taste|quality|kalt|geschmack|schmeckt|qualität/iu, issues.quality],
]

const flows = {
  catering: {
    intro: {
      en: 'We’d love to help with your event! 🎉 I’ll ask a few quick questions so our team can prepare a personalised proposal.',
      de: 'Wir helfen gern bei Ihrer Veranstaltung! 🎉 Ich stelle Ihnen ein paar kurze Fragen, damit unser Team ein persönliches Angebot vorbereiten kann.',
    },
    // What the first message already says ("catering for 30 guests at our office")
    prefill(said, lang) {
      const answers = {}
      const guests = said.match(/(\d+)\s*(?:guests?|people|persons?|pax|gäste|personen|leute)/iu)?.[1]
      if (guests && guestsIn(guests)) answers.guests = guests
      const event = eventHints.find(([pattern]) => pattern.test(said))?.[1]
      if (event) answers.event = event[lang]
      return answers
    },
    steps: [
      {
        id: 'event',
        label: { en: 'Event', de: 'Anlass' },
        ask: { en: 'What kind of event is it?', de: 'Was für eine Veranstaltung ist es?' },
        options: Object.values(events),
      },
      {
        id: 'date',
        label: { en: 'Date', de: 'Datum' },
        ask: { en: 'What date is the event?', de: 'An welchem Datum findet sie statt?' },
      },
      {
        id: 'time',
        label: { en: 'Serving time', de: 'Uhrzeit' },
        ask: { en: 'What time should the food be served?', de: 'Um wie viel Uhr soll das Essen serviert werden?' },
      },
      {
        id: 'guests',
        label: { en: 'Guests', de: 'Gäste' },
        ask: { en: 'Roughly how many guests?', de: 'Mit wie vielen Gästen rechnen Sie ungefähr?' },
        check: guestsIn,
        retry: { en: 'Please send a rough number, for example 25.', de: 'Bitte nennen Sie eine ungefähre Zahl, zum Beispiel 25.' },
      },
      {
        id: 'location',
        label: { en: 'Location', de: 'Ort' },
        ask: { en: 'Where will it take place?', de: 'Wo findet die Veranstaltung statt?' },
      },
      {
        id: 'diet',
        label: { en: 'Veg / non-veg', de: 'Vegetarisch / nicht vegetarisch' },
        ask: {
          en: 'What’s the rough vegetarian and non-vegetarian split?',
          de: 'Wie ist ungefähr die Aufteilung zwischen vegetarisch und nicht vegetarisch?',
        },
        options: [
          { en: 'Mostly vegetarian', de: 'Überwiegend vegetarisch' },
          { en: 'Mostly non-vegetarian', de: 'Überwiegend nicht vegetarisch' },
          { en: 'About half and half', de: 'Etwa halb und halb' },
          notSure,
        ],
      },
      {
        id: 'allergies',
        label: { en: 'Allergies / dietary needs', de: 'Allergien / Ernährung' },
        ask: {
          en: 'Any allergies or dietary needs? Our kitchen team will confirm these with you directly.',
          de: 'Gibt es Allergien oder besondere Ernährungswünsche? Unser Küchenteam klärt das direkt mit Ihnen.',
        },
        options: [{ en: 'None known', de: 'Keine bekannt' }, notSure],
      },
      {
        id: 'style',
        label: { en: 'Food style', de: 'Art des Essens' },
        ask: { en: 'Which style would you prefer?', de: 'Welche Art von Essen wünschen Sie sich?' },
        options: [
          { en: 'Buffet', de: 'Buffet' },
          { en: 'Thali', de: 'Thali' },
          { en: 'Biryani', de: 'Biryani' },
          { en: 'Starters and snacks', de: 'Vorspeisen und Snacks' },
          { en: 'Open to suggestions', de: 'Offen für Vorschläge' },
        ],
      },
      {
        id: 'service',
        label: { en: 'Service', de: 'Service' },
        ask: { en: 'How would you like to receive the food?', de: 'Wie möchten Sie das Essen erhalten?' },
        options: [
          { en: 'Pickup', de: 'Abholung' },
          { en: 'Delivery', de: 'Lieferung' },
          { en: 'Delivery with on-site service', de: 'Lieferung mit Service vor Ort' },
          notSure,
        ],
      },
      ...contactSteps,
    ],
  },

  complaint: {
    intro: {
      en: 'I’m sorry to hear that. I’ll take a few details so our team can look into it.',
      de: 'Das tut uns leid. Ich nehme kurz ein paar Angaben auf, damit sich unser Team darum kümmern kann.',
    },
    // What the first message already says ("my order was missing a lassi")
    prefill(said, lang) {
      const issue = issueHints.find(([pattern]) => pattern.test(said))?.[1]
      if (!issue) return {}
      return { issue: issue[lang], ...(words(said).length > 4 ? { details: said.trim() } : {}) }
    },
    steps: [
      {
        id: 'issue',
        label: { en: 'Issue', de: 'Problem' },
        ask: { en: 'What went wrong?', de: 'Was ist passiert?' },
        options: Object.values(issues),
      },
      {
        id: 'platform',
        label: { en: 'Ordered through', de: 'Bestellt über' },
        ask: { en: 'Where did you place the order?', de: 'Wo haben Sie bestellt?' },
        options: [
          { en: 'Web shop', de: 'Webshop' },
          { en: 'Wolt', de: 'Wolt' },
          { en: 'Uber Eats', de: 'Uber Eats' },
          { en: 'Lieferando', de: 'Lieferando' },
          { en: 'Phone or direct', de: 'Telefon oder direkt' },
        ],
      },
      {
        id: 'orderNumber',
        label: { en: 'Order number', de: 'Bestellnummer' },
        ask: { en: 'What’s your order number?', de: 'Wie lautet Ihre Bestellnummer?' },
        options: [{ en: 'I don’t have it', de: 'Habe ich nicht' }],
      },
      {
        id: 'details',
        label: { en: 'What happened', de: 'Was passiert ist' },
        ask: { en: 'Please tell me briefly what happened.', de: 'Bitte beschreiben Sie kurz, was passiert ist.' },
      },
      {
        id: 'updates',
        label: { en: 'Updates via', de: 'Updates über' },
        ask: {
          en: 'Where should we send updates about this, including any refund?',
          de: 'Wo sollen wir Sie dazu informieren, auch zu einer möglichen Erstattung?',
        },
        options: Object.values(updateChannels),
        check: channelIn,
        retry: { en: 'Please choose email, phone or WhatsApp.', de: 'Bitte wählen Sie E-Mail, Telefon oder WhatsApp.' },
      },
      ...contactSteps,
    ],
  },
}

const texts = {
  privacy: {
    en: 'We only use your details to handle this request.',
    de: 'Wir nutzen Ihre Angaben nur zur Bearbeitung dieser Anfrage.',
  },
  privacyLink: { en: 'Privacy policy', de: 'Datenschutz' },
  // Name and contact detail together, by what's needed
  contactAsk: {
    reach: {
      en: 'Almost done. Please send your name and your email or phone number in one message.',
      de: 'Fast geschafft. Bitte senden Sie in einer Nachricht Ihren Namen und Ihre E-Mail-Adresse oder Telefonnummer.',
    },
    email: {
      en: 'Almost done. Please send your name and email address in one message.',
      de: 'Fast geschafft. Bitte senden Sie in einer Nachricht Ihren Namen und Ihre E-Mail-Adresse.',
    },
    phone: {
      en: 'Almost done. Please send your name and phone number in one message.',
      de: 'Fast geschafft. Bitte senden Sie in einer Nachricht Ihren Namen und Ihre Telefonnummer.',
    },
  },
  // When one of them is still missing
  contactStill: {
    name: { en: 'Thanks! What name should our team use?', de: 'Danke! Auf welchen Namen dürfen wir Sie ansprechen?' },
    reach: { en: 'Thanks! I still need your email or phone number.', de: 'Danke! Ich brauche noch Ihre E-Mail-Adresse oder Telefonnummer.' },
    email: { en: 'Thanks! I still need a valid email address.', de: 'Danke! Ich brauche noch eine gültige E-Mail-Adresse.' },
    phone: { en: 'Thanks! I still need a valid phone number.', de: 'Danke! Ich brauche noch eine gültige Telefonnummer.' },
  },
  safety: {
    en: 'Please don’t eat any more of it. If anyone feels unwell, contact a doctor, or call 112 in an emergency. I’m marking this as urgent for our team.',
    de: 'Bitte essen Sie nichts mehr davon. Wenn sich jemand unwohl fühlt, wenden Sie sich an einen Arzt oder rufen Sie im Notfall die 112. Ich markiere das für unser Team als dringend.',
  },
  reviewIntro: { en: 'Here’s your request:', de: 'Das ist Ihre Anfrage:' },
  reviewAsk: { en: 'Is everything correct?', de: 'Stimmt alles so?' },
  approve: { en: 'Approve and send', de: 'Bestätigen und senden' },
  change: { en: 'Change something', de: 'Etwas ändern' },
  talk: { en: 'Talk to BCC', de: 'Mit BCC sprechen' },
  whichField: { en: 'What would you like to change?', de: 'Was möchten Sie ändern?' },
  failed: {
    en: 'Sorry, I couldn’t send your details just now, so our team hasn’t received them yet. Please try again or contact us directly.',
    de: 'Entschuldigung, ich konnte Ihre Angaben gerade nicht senden, unser Team hat sie also noch nicht erhalten. Bitte versuchen Sie es noch einmal oder kontaktieren Sie uns direkt.',
  },
  tryAgain: { en: 'Try again', de: 'Noch einmal versuchen' },
  startOver: {
    en: 'No problem, I’ve cleared that. What can I help you with?',
    de: 'Kein Problem, das habe ich gelöscht. Wie kann ich Ihnen helfen?',
  },
  switched: { en: 'Sure, let’s continue in English.', de: 'Gern, dann machen wir auf Deutsch weiter.' },
}

const restartWords = new Set(['start over', 'start again', 'restart', 'main menu', 'neu starten', 'neustart', 'von vorne', 'hauptmenü'])
// Only mean "leave" during a conversation; otherwise "menu" asks for the food menu
const leaveWords = new Set(['menu', 'menü', 'speisekarte', 'cancel', 'stop', 'abbrechen', 'abbruch'])
const languageWords = new Map([
  ['english', 'en'], ['englisch', 'en'], ['in english', 'en'], ['auf englisch', 'en'],
  ['deutsch', 'de'], ['german', 'de'], ['auf deutsch', 'de'], ['in german', 'de'],
])
const humanRequest = /\b(?:human|real person|talk to|speak to|speak with|agent|mitarbeiter|mensch|mit jemandem|mit dem team|sprechen)\b/iu
const approveWords = /^\s*(?:yes|yep|ok|okay|correct|approve|send|confirm|ja|passt|stimmt|senden|bestätigen|korrekt)\b/iu
const changeWords = /^\s*(?:no|nope|change|edit|nein|ändern|korrigieren)\b/iu
const retryWords = /try again|retry|noch einmal|nochmal/iu

const stepOf = (intake, id) => flows[intake.kind].steps.find((step) => step.id === id)

// The field a message names ("change the guests"), if any
function fieldNamed(intake, text, lang) {
  const said = words(text)
  return flows[intake.kind].steps.find((step) => words(step.label[lang]).some((word) => said.includes(word)))
}

function question(step, lang) {
  return {
    text: step.ask[lang],
    suggestions: step.options?.map((option) => ({ label: option[lang] })),
  }
}

// Asks for the name and contact detail together; `note` adds the privacy line the first time
function contactPrompt(intake, lang, note) {
  const missing = missingContact(intake)
  const ask = missing.length === 2 ? texts.contactAsk[missing[1]] : texts.contactStill[missing[0]]
  return {
    text: note ? `${ask[lang]}\n${texts.privacy[lang]}` : ask[lang],
    link: note ? { label: texts.privacyLink[lang], href: pages.datenschutz[lang] } : undefined,
  }
}

function review(intake, lang) {
  const lines = flows[intake.kind].steps
    .filter((step) => intake.answers[step.id])
    .map((step) => `• ${step.label[lang]}: ${intake.answers[step.id]}`)
  return {
    text: `${texts.reviewIntro[lang]}\n\n${lines.join('\n')}\n\n${texts.reviewAsk[lang]}`,
    suggestions: [
      { label: texts.approve[lang], topic: 'lead-approve' },
      { label: texts.change[lang], topic: 'lead-change' },
      { label: texts.talk[lang], topic: 'human' },
    ],
  }
}

const fieldList = (intake, lang) => ({
  text: texts.whichField[lang],
  suggestions: flows[intake.kind].steps.map((step) => ({ label: step.label[lang], topic: `lead-edit:${step.id}` })),
})

const failedReply = (lang) => ({
  text: texts.failed[lang],
  handoff: true,
  suggestions: [{ label: texts.tryAgain[lang], topic: 'lead-retry' }],
})

// What the bot is waiting for right now, in the current language
function currentPrompt(intake, lang) {
  if (intake.step === 'review') return review(intake, lang)
  if (intake.step === 'edit') return fieldList(intake, lang)
  if (intake.step === 'retry') return failedReply(lang)
  if (intake.step === 'contact') return contactPrompt(intake, lang, false)
  return question(stepOf(intake, intake.step), lang)
}

// `submit` tells src/chatReplies.js to email the lead, then afterSubmit() writes the last message.
// The conversation stays open until the email has gone out, so "Try again" still has the answers.
function submit(intake, lang, reason, before = []) {
  return {
    replies: before,
    context: { lang, intake: { ...intake, step: 'retry', reason } },
    submit: { kind: intake.kind, lang, reason, urgent: intake.urgent, answers: intake.answers },
  }
}

// The next unanswered question, the catering summary, or (complaints) sending it off
function advance(intake, lang, before = []) {
  const step = flows[intake.kind].steps.find(({ id, contact }) => !contact && !intake.answers[id])
  if (step) return { replies: [...before, question(step, lang)], context: { lang, intake: { ...intake, step: step.id } } }
  if (missingContact(intake).length) {
    const prompt = contactPrompt(intake, lang, intake.step !== 'contact')
    return { replies: [...before, prompt], context: { lang, intake: { ...intake, step: 'contact' } } }
  }
  if (intake.kind === 'catering') {
    return { replies: [...before, review(intake, lang)], context: { lang, intake: { ...intake, step: 'review' } } }
  }
  return submit(intake, lang, 'complete', before)
}

function startIntake(kind, lang, said, before) {
  const urgent = kind === 'complaint' && unsafeFood.test(said)
  const opening = [...before, { text: flows[kind].intro[lang] }, ...(urgent ? [{ text: texts.safety[lang] }] : [])]
  return advance({ kind, step: null, answers: flows[kind].prefill(said, lang), urgent }, lang, opening)
}

// A real question in the middle ("are you open on Sunday?") gets its answer, then the bot asks again
function sideAnswer(text, lang, step) {
  if (!text.includes('?') || step.id === 'details') return null
  const result = replyFor(text, { lang })
  const { topic, dishes } = result.context
  if ((!topic && !dishes) || flows[topic] || topic === 'human') return null
  return { replies: result.replies.map((reply) => ({ ...reply, suggestions: undefined })), lang: result.context.lang }
}

function answerStep(intake, text, lang) {
  const step = stepOf(intake, intake.step)
  const side = sideAnswer(text, lang, step)
  if (side) return { replies: [...side.replies, question(step, side.lang)], context: { lang: side.lang, intake } }

  const value = step.check ? step.check(text, lang) : text.trim()
  if (!value) return { replies: [{ ...question(step, lang), text: step.retry[lang] }], context: { lang, intake } }

  const nowUrgent =
    intake.kind === 'complaint' && !intake.urgent && ['issue', 'details'].includes(step.id) && unsafeFood.test(value)
  const answered = {
    ...intake,
    answers: { ...intake.answers, ...(step.id === 'updates' ? contactsIn(text) : {}), [step.id]: value },
    urgent: intake.urgent || nowUrgent,
  }
  return advance(answered, lang, nowUrgent ? [{ text: texts.safety[lang] }] : [])
}

// One message with the name and contact detail, in any order; asks again only for what's missing
function contactTurn(intake, text, lang) {
  const side = sideAnswer(text, lang, { id: 'contact' })
  if (side) return { replies: [...side.replies, contactPrompt(intake, side.lang, false)], context: { lang: side.lang, intake } }
  const name = intake.answers.name ?? nameIn(text)
  return advance({ ...intake, answers: { ...intake.answers, ...contactsIn(text), ...(name && { name }) } }, lang)
}

function reviewTurn(intake, text, id, lang) {
  if (id === 'lead-approve' || (!id && approveWords.test(text))) return submit(intake, lang, 'approved')
  if (id === 'lead-change' || (!id && changeWords.test(text))) {
    const field = id ? null : fieldNamed(intake, text, lang)
    if (field) return { replies: [question(field, lang)], context: { lang, intake: { ...intake, step: field.id } } }
    return { replies: [fieldList(intake, lang)], context: { lang, intake: { ...intake, step: 'edit' } } }
  }
  return { replies: [review(intake, lang)], context: { lang, intake } }
}

function editTurn(intake, text, id, lang) {
  const field = id?.startsWith('lead-edit:') ? stepOf(intake, id.slice('lead-edit:'.length)) : fieldNamed(intake, text, lang)
  if (!field) return { replies: [fieldList(intake, lang)], context: { lang, intake } }
  return { replies: [question(field, lang)], context: { lang, intake: { ...intake, step: field.id } } }
}

function intakeTurn(intake, text, id, lang) {
  const typedHuman = !id && humanRequest.test(text) && (intake.step !== 'details' || words(text).length <= 3)
  if (id === 'human' || typedHuman) {
    // Nothing collected yet: there's nothing to email
    if (!Object.keys(intake.answers).length) return topicReply('human', lang)
    return submit(intake, lang, 'human')
  }
  if (intake.step === 'retry') {
    if (id === 'lead-retry' || (!id && retryWords.test(text))) return submit(intake, lang, intake.reason)
    return { replies: [failedReply(lang)], context: { lang, intake } }
  }
  if (intake.step === 'review') return reviewTurn(intake, text, id, lang)
  if (intake.step === 'edit') return editTurn(intake, text, id, lang)
  if (intake.step === 'contact') return contactTurn(intake, text, lang)
  return answerStep(intake, text, lang)
}

// Every chat turn: { text, quickReply, context } → { replies, context, submit? }
export function conversationReply({ text, quickReply, context = {} }) {
  const lang = context.lang ?? 'de'
  const id = quickReply?.id
  const said = words(text).join(' ')
  const { intake } = context

  if (id === 'restart' || restartWords.has(said) || (intake && !id && leaveWords.has(said))) {
    return { replies: [{ text: texts.startOver[lang] }], context: { lang } }
  }

  const newLang = id ? null : languageWords.get(said)
  if (newLang) {
    const replies = [{ text: texts.switched[newLang] }, ...(intake ? [currentPrompt(intake, newLang)] : [])]
    return { replies, context: { ...context, lang: newLang } }
  }

  if (intake) return intakeTurn(intake, text, id, lang)

  const result = (id && topicReply(id, lang)) ?? replyFor(text, context)
  const starts = result.replies.find((reply) => flows[reply.topic])
  if (!starts) return result
  const others = result.replies.filter((reply) => reply !== starts)
  return startIntake(starts.topic, result.context.lang, id ? '' : text, others)
}

// The last message, once the email has gone out (`reference`) or failed (null)
export function afterSubmit(turn, reference) {
  const { lang } = turn.context
  if (!reference) return { replies: [...turn.replies, failedReply(lang)], context: turn.context }
  return { replies: [...turn.replies, sentReply(turn.submit, reference)], context: { lang } }
}

function sentReply({ kind, lang, reason, urgent, answers }, reference) {
  if (reason === 'human') {
    return {
      text:
        lang === 'de'
          ? `Ich habe Ihre Angaben an unser Team weitergegeben (Referenz ${reference}). Hier erreichen Sie uns direkt:`
          : `I’ve passed your details to our team (reference ${reference}). You can reach us directly here:`,
      handoff: true,
    }
  }
  const name = answers.name
  if (kind === 'catering') {
    return {
      text:
        lang === 'de'
          ? `Vielen Dank, ${name}! 🎉 Ihre Catering-Anfrage (Referenz ${reference}) liegt jetzt bei unserem Team. Wir prüfen die Verfügbarkeit und melden uns mit einem persönlichen Angebot. Gebucht ist Ihre Veranstaltung erst, wenn unser Team sie bestätigt.`
          : `Thank you, ${name}! 🎉 Your catering request (reference ${reference}) is now with our team. We’ll check availability and get back to you with a personalised proposal. Your event is booked only once our team confirms it.`,
    }
  }
  const channel = lang === 'en' && answers.updates !== 'WhatsApp' ? answers.updates.toLowerCase() : answers.updates
  const urgentLine = urgent
    ? lang === 'de'
      ? ' Da es um Lebensmittelsicherheit gehen kann, ist Ihr Anliegen als dringend markiert.'
      : ' As this may concern food safety, it has been marked urgent.'
    : ''
  return {
    text:
      lang === 'de'
        ? `Vielen Dank, ${name}. Ihr Anliegen (Referenz ${reference}) ist bei unserem Team angekommen und wird bearbeitet.${urgentLine} Wir prüfen es und melden uns über: ${channel}. Über eine Erstattung oder einen Ersatz entscheidet unser Team und teilt es Ihnen direkt mit.`
        : `Thank you, ${name}. Your report (reference ${reference}) has reached our team and is being taken care of.${urgentLine} We’ll review it and update you via ${channel}. Our team will confirm any refund or replacement with you directly.`,
  }
}
