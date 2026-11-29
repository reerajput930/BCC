import { useState } from 'react'
import { useT } from '../i18n.js'
import { siteInfo } from '../siteInfo.js'

const topics = [
  { de: 'Frage zu einer Bestellung', en: 'Question about an order' },
  { de: 'Catering', en: 'Catering' },
  { de: 'Feedback', en: 'Feedback' },
  { de: 'Etwas anderes', en: 'Something else' },
]

const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)
const validPhone = (value) => (value.match(/\d/g) ?? []).length >= 6 && /^[\d\s+()/.-]+$/.test(value)

// The message form on Order & Contact (kind 'contact': with a topic) and Catering (kind 'catering':
// with the number of guests and the location, as in the design). It's emailed to the team from the
// server (netlify/functions/chat-lead.js, the same as the chat's requests); the address it goes to
// is set there (CHAT_EMAIL_TO), never in the page.
export default function EnquiryForm({ kind = 'contact' }) {
  const { t, lang } = useT()
  // idle | sending | sent | error | contact (the phone or email doesn't look right)
  const [status, setStatus] = useState('idle')
  const [reference, setReference] = useState('')
  const id = (field) => `${kind}-${field}`

  async function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const answers = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, String(value).trim()]))
    if (!validEmail(answers.contact) && !validPhone(answers.contact)) {
      setStatus('contact')
      form.elements.contact.focus()
      return
    }
    setStatus('sending')
    try {
      const response = await fetch('/.netlify/functions/chat-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: `${kind}Form`, reason: 'form', lang, answers }),
      })
      if (!response.ok) throw new Error(String(response.status))
      setReference((await response.json()).reference ?? '')
      setStatus('sent')
      form.reset()
    } catch {
      setStatus('error')
    }
  }

  const notes = {
    idle: { de: 'Wir melden uns per Telefon oder E-Mail bei dir.', en: 'We’ll get back to you by phone or email.' },
    sending: { de: 'Wird gesendet …', en: 'Sending…' },
    sent: {
      de: `Danke! Deine Nachricht ist bei uns angekommen${reference ? ` (Referenz ${reference})` : ''}. Wir melden uns bald bei dir.`,
      en: `Thank you! Your message has reached us${reference ? ` (reference ${reference})` : ''}. We’ll get back to you soon.`,
    },
    error: {
      de: `Das hat leider nicht geklappt. Bitte versuch es noch einmal, ruf uns an (${siteInfo.phone.display}) oder schreib an ${siteInfo.email}.`,
      en: `Sorry, that didn’t send. Please try again, call us (${siteInfo.phone.display}) or write to ${siteInfo.email}.`,
    },
    contact: {
      de: 'Bitte gib eine Telefonnummer oder E-Mail-Adresse an, unter der wir dich erreichen.',
      en: 'Please enter a phone number or email address we can reach you on.',
    },
  }

  return (
    <form className="enquiry-form" onSubmit={handleSubmit}>
      <div className="enquiry-form__field">
        <label htmlFor={id('name')}>{t({ de: 'Dein Name', en: 'Your name' })}</label>
        <input
          id={id('name')}
          name="name"
          autoComplete="name"
          placeholder={t({ de: 'Vor- und Nachname', en: 'Your full name' })}
          required
        />
      </div>
      <div className="enquiry-form__field">
        <label htmlFor={id('contact')}>{t({ de: 'Telefon oder E-Mail', en: 'Phone or email' })}</label>
        <input
          id={id('contact')}
          name="contact"
          autoComplete="email"
          placeholder={t({ de: 'Deine Telefonnummer oder E-Mail', en: 'Your phone number or email' })}
          aria-invalid={status === 'contact' || undefined}
          aria-describedby={id('note')}
          required
        />
      </div>
      {/* Hidden from people, so left empty; spam bots fill it in */}
      <div className="visually-hidden" aria-hidden="true">
        <label htmlFor={id('website')}>Website</label>
        <input id={id('website')} name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {kind === 'catering' ? (
        <>
          <div className="enquiry-form__field">
            <label htmlFor={id('guests')}>{t({ de: 'Ungefähre Gästezahl', en: 'Approximate guests' })}</label>
            <input
              id={id('guests')}
              name="guests"
              type="number"
              inputMode="numeric"
              min="1"
              placeholder={t({ de: 'Ungefähre Anzahl der Gäste', en: 'Enter the approximate number of guests' })}
            />
          </div>
          <div className="enquiry-form__field">
            <label htmlFor={id('location')}>{t({ de: 'Ort', en: 'Location' })}</label>
            <input
              id={id('location')}
              name="location"
              autoComplete="address-level2"
              placeholder={t({ de: 'Wo findet es statt?', en: 'Enter your location' })}
            />
          </div>
        </>
      ) : (
        <div className="enquiry-form__field enquiry-form__field--wide">
          <label htmlFor={id('topic')}>{t({ de: 'Worum geht es?', en: 'What is it about?' })}</label>
          <select id={id('topic')} name="topic">
            {topics.map((topic) => (
              <option key={topic.en}>{t(topic)}</option>
            ))}
          </select>
        </div>
      )}

      <div className="enquiry-form__field enquiry-form__field--wide">
        <label htmlFor={id('message')}>
          {kind === 'catering'
            ? t({ de: 'Weitere Wünsche', en: 'Any other preferences' })
            : t({ de: 'Nachricht', en: 'Message' })}
        </label>
        <textarea
          id={id('message')}
          name="message"
          rows="5"
          maxLength={3000}
          placeholder={
            kind === 'catering'
              ? t({
                  de: 'Datum, Anlass, Ernährungswünsche …',
                  en: 'The date, the occasion, dietary needs…',
                })
              : t({ de: 'Deine Nachricht an uns …', en: 'Your message to us…' })
          }
          required={kind !== 'catering'}
        />
      </div>
      <button type="submit" className="enquiry-form__send" disabled={status === 'sending'}>
        {status === 'sending' ? t({ de: 'Wird gesendet …', en: 'Sending…' }) : t({ de: 'Senden', en: 'Send' })}
      </button>
      <p
        id={id('note')}
        className={`enquiry-form__note${status === 'sent' ? ' is-sent' : ''}${status === 'error' || status === 'contact' ? ' is-error' : ''}`}
        role="status"
      >
        {t(notes[status])}
      </p>
    </form>
  )
}
