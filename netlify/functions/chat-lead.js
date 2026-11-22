// Emails a catering request or complaint from the website chat to the team. Runs on Netlify, and
// inside the Vite dev server locally (vite.config.js). Settings: see .env.example.
// The recipient is only set here on the server, so visitors can't send mail anywhere else.
import { randomBytes } from 'node:crypto'
import nodemailer from 'nodemailer'
import { leadFields } from '../../src/chatbot/leadFields.js'

const MAX_BODY = 12_000
const MAX_VALUE = 500
const LIMIT = 5 // emails per visitor…
const WINDOW_MS = 10 * 60 * 1000 // …in this time. Best effort: each server instance counts on its own
const recent = new Map()

const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)
const clean = (value) =>
  typeof value === 'string'
    ? value
        .replace(/\p{Cc}+/gu, ' ')
        .trim()
        .slice(0, MAX_VALUE)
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

// Only the known fields, cleaned. A finished request must have a name and an email or phone number.
// Someone who asked for a person part-way through may not have given them yet.
function readLead(body) {
  const fields = leadFields[body?.kind]
  if (!fields || !['approved', 'complete', 'human'].includes(body.reason)) return null
  const values = Object.fromEntries(fields.map(({ id }) => [id, clean(body.answers?.[id])]))
  if (!Object.values(values).some(Boolean)) return null
  const reachable = validEmail(values.email) || values.phone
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
  const lead = readLead(body)
  if (!lead) return json(400, { error: 'Invalid request' })

  if (overLimit(request.headers.get('x-nf-client-connection-ip') ?? 'local')) {
    return json(429, { error: 'Too many requests' })
  }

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
      from: `"BCC Website Chat" <${SMTP_USER}>`,
      to: CHAT_EMAIL_TO,
      replyTo: validEmail(lead.values.email) ? lead.values.email : undefined,
      subject: subjectFor(lead, reference),
      text: bodyFor(lead, reference),
    })
  } catch (error) {
    console.error(`Chat email failed: ${error.message}`)
    return json(502, { error: 'Email failed' })
  }
  return json(200, { reference })
}
