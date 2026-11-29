// Emails a catering request or complaint from the website chat, or a message from the website's
// Catering and Contact forms, to the team. Runs on Netlify, and inside the Vite dev server locally
// (vite.config.js). Settings: see .env.example.
// The recipient is only set here on the server, so visitors can't send mail anywhere else.
import { randomBytes } from 'node:crypto'
import nodemailer from 'nodemailer'
import { leadFields } from '../../src/chatbot/leadFields.js'

const MAX_BODY = 12_000
const MAX_VALUE = 500
const MAX_LONG = 3000 // a form's message
const LIMIT = 5 // emails per visitor…
const WINDOW_MS = 10 * 60 * 1000 // …in this time. Best effort: each server instance counts on its own
const recent = new Map()

const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)
const validPhone = (value) => (value.match(/\d/g) ?? []).length >= 6 && /^[\d\s+()/.-]+$/.test(value)
const clean = (value, max = MAX_VALUE) =>
  typeof value === 'string'
    ? value
        .replace(/\p{Cc}+/gu, (match) => (max > MAX_VALUE && /^[\r\n]+$/.test(match) ? '\n' : ' ')) // a message keeps its line breaks
        .trim()
        .slice(0, max)
    : ''

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

function overLimit(visitor) {
  const now = Date.now()
  for (const [key, times] of recent) {
    const current = times.filter((time) => now - time < WINDOW_MS)
    if (current.length) recent.set(key, current)
    else recent.delete(key)
  }
  const times = recent.get(visitor) ?? []
  if (times.length >= LIMIT) return true
  recent.set(visitor, [...times, now])
  return false
}

function sameSite(request) {
  const origin = request.headers.get('origin')
  if (!origin) return true
  try {
    return new URL(origin).host === new URL(request.url).host
  } catch {
    return false
  }
}

const isForm = (kind) => kind === 'cateringForm' || kind === 'contactForm'

// Only the known fields, cleaned. A finished request must have a name and an email or phone number.
// Someone who asked for a person part-way through may not have given them yet. A form sends
// reason 'form' and one "phone or email" field.
function readLead(body) {
  const fields = leadFields[body?.kind]
  const reasons = isForm(body?.kind) ? ['form'] : ['approved', 'complete', 'human']
  if (!fields || !reasons.includes(body.reason)) return null
  const values = Object.fromEntries(
    fields.map(({ id, long }) => [id, clean(body.answers?.[id], long ? MAX_LONG : MAX_VALUE)]),
  )
  if (!Object.values(values).some(Boolean)) return null
  if (isForm(body.kind)) {
    if (!values.name || !(validEmail(values.contact) || validPhone(values.contact))) return null
    if (body.kind === 'contactForm' && !values.message) return null
    values.email = validEmail(values.contact) ? values.contact : ''
  }
  const reachable = validEmail(values.email) || values.phone || values.contact
  if (body.reason !== 'human' && !(values.name && reachable)) return null
  return {
    kind: body.kind,
    reason: body.reason,
    lang: body.lang === 'de' ? 'German' : 'English',
    urgent: body.kind === 'complaint' && body.urgent === true,
    fields,
    values,
  }
}

function subjectFor({ kind, reason, urgent, values }, reference) {
  if (kind === 'cateringForm') {
    const about = [values.guests && `${values.guests} guests`, values.location].filter(Boolean).join(', ')
    return `[BCC Catering] Website form – ${values.name}${about ? `, ${about}` : ''} (${reference})`
  }
  if (kind === 'contactForm') return `[BCC Contact] ${values.topic || 'Message'} – ${values.name} (${reference})`
  const tag = kind === 'catering' ? 'BCC Catering' : 'BCC Complaint'
  const flag = urgent ? 'URGENT – ' : ''
  const about =
    kind === 'catering'
      ? [values.event, values.date, values.guests && `${values.guests} guests`].filter(Boolean).join(', ')
      : [values.issue, values.platform].filter(Boolean).join(', ')
  const human = reason === 'human' ? 'Customer asked for a person – ' : ''
  return `[${tag}] ${flag}${human}${about || 'New message'} (${reference})`
}

function bodyFor(lead, reference) {
  const { kind, reason, urgent, lang, fields, values } = lead
  const received = new Date().toLocaleString('en-GB', {
    timeZone: 'Europe/Berlin',
    dateStyle: 'medium',
    timeStyle: 'short',
  })
  if (isForm(kind)) {
    return [
      kind === 'cateringForm' ? 'New catering enquiry from the website form' : 'New message from the website contact form',
      '',
      `Reference: ${reference}`,
      'Status: NEW – awaiting a reply from BCC',
      `Received: ${received} (Stuttgart time)`,
      `Customer language: ${lang}`,
      '',
      ...fields.map(({ id, label, long }) =>
        long ? `${label}:\n${values[id] || '(not given)'}` : `${label}: ${values[id] || '(not given)'}`,
      ),
      '',
      'Sent from the website form. Nothing has been quoted, booked or confirmed yet.',
    ].join('\n')
  }
  const status =
    reason === 'human'
      ? 'Customer asked to talk to a person. Details may be incomplete.'
      : kind === 'catering'
        ? 'NEW – approved by the customer, awaiting BCC review'
        : 'NEW – awaiting BCC review'
  return [
    kind === 'catering' ? 'New catering request' : 'New complaint',
    urgent ? '\nURGENT: possible food safety issue. Please respond right away.\n' : '',
    `Reference: ${reference}`,
    `Status: ${status}`,
    `Received: ${received} (Stuttgart time)`,
    `Customer language: ${lang}`,
    '',
    ...fields.map(({ id, label }) => `${label}: ${values[id] || '(not given)'}`),
    '',
    'Sent from the website chat. The bot has not quoted, booked, confirmed or refunded anything.',
  ]
    .filter((line, i) => line !== '' || i > 1)
    .join('\n')
}

export default async function chatLead(request) {
  if (request.method !== 'POST') return json(405, { error: 'POST only' })
  if (!sameSite(request)) return json(403, { error: 'Not allowed' })

  const { SMTP_HOST = 'smtp.gmail.com', SMTP_PORT = '465', SMTP_USER, SMTP_PASS, CHAT_EMAIL_TO } = process.env
  if (!SMTP_USER || !SMTP_PASS || !CHAT_EMAIL_TO) {
    console.error('Chat email is not set up: fill in SMTP_USER, SMTP_PASS and CHAT_EMAIL_TO (see .env.example)')
    return json(503, { error: 'Email is not set up' })
  }

  const raw = await request.text()
  if (raw.length > MAX_BODY) return json(413, { error: 'Too long' })
  let body
  try {
    body = JSON.parse(raw)
  } catch {
    return json(400, { error: 'Invalid request' })
  }
  // A form's hidden "website" field is only ever filled in by spam bots: pretend it worked
  if (isForm(body?.kind) && body.answers?.website) return json(200, { reference: 'BCC-000000' })
  const lead = readLead(body)
  if (!lead) return json(400, { error: 'Invalid request' })

  // On Netlify every request carries the visitor's address; locally (no address) there's no limit,
  // so testing the chat doesn't lock you out
  const visitor = request.headers.get('x-nf-client-connection-ip')
  if (visitor && overLimit(visitor)) return json(429, { error: 'Too many requests' })

  const reference = `BCC-${randomBytes(3).toString('hex').toUpperCase()}`
  const port = Number(SMTP_PORT)
  const mailer = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS.replace(/\s/g, '') }, // Google shows app passwords with spaces
  })
  try {
    await mailer.sendMail({
      from: `"${isForm(lead.kind) ? 'BCC Website Form' : 'BCC Website Chat'}" <${SMTP_USER}>`,
      to: CHAT_EMAIL_TO,
      replyTo: validEmail(lead.values.email) ? lead.values.email : undefined,
      subject: subjectFor(lead, reference),
      text: bodyFor(lead, reference),
    })
  } catch (error) {
    console.error(`Website email failed: ${error.message}`)
    return json(502, { error: 'Email failed' })
  }
  return json(200, { reference })
}
