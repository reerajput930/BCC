import { useT } from '../i18n.js'
import { namasteWords } from '../namasteWords.js'
import { useInView } from '../useInView.js'

// Time between one greeting starting to arrive and the next
const STEP_MS = 140

const namasteCard = {
  lead: { en: 'One Country, Many Ways To Say Hello,', de: 'Ein Land, viele Arten, Hallo zu sagen,' },
  rest: { en: 'And Even More Ways To Cook.', de: 'und noch mehr Arten zu kochen.' },
}

// "Namaste!" and hello in other Indian languages. When the section scrolls into view the
// greetings arrive one by one as if from far away, in a scattered order, NAMASTE! last.
// Hovering (or tapping) a greeting shows a card with how it's said and its language.
export default function NamasteGreeting() {
  const [ref, inView] = useInView()
  const { t } = useT()
  const languageLabel = t({ de: 'Sprache', en: 'Language' })

  return (
    <h2 ref={ref} id="namaste-title" className={`namaste__greeting${inView ? ' is-visible' : ''}`}>
      {namasteWords.map((word) => (
        <span
          key={word.lang ?? 'main'}
          role="img"
          tabIndex={0}
          aria-label={word.main ? `Namaste! ${t(namasteCard.lead)} ${t(namasteCard.rest)}` : `${word.name}, ${t(word.language)}`}
          className={word.main ? 'namaste__word namaste__word--main' : `namaste__word namaste__word--${word.tone}`}
          style={{
            '--cx': word.x,
            '--y': word.y,
            '--cx-m': word.m[0],
            '--y-m': word.m[1],
            '--w': word.w,
            '--delay': `${(word.order - 1) * STEP_MS}ms`,
          }}
        >
          {word.main ? <img src={word.src} alt="" /> : <span lang={word.lang}>{word.text}</span>}
          <span
            className={`namaste__tip${word.x > 62 ? ' namaste__tip--left' : ''}${
              word.m[0] < 34 ? ' namaste__tip--m-start' : word.m[0] > 66 ? ' namaste__tip--m-end' : ''
            }`}
            aria-hidden="true"
          >
            {word.main ? (
              <span className="namaste__tip-line">
                <b>{t(namasteCard.lead)}</b> {t(namasteCard.rest)}
              </span>
            ) : (
              <>
                <b>{word.name}</b>
                <small>
                  {languageLabel}: {t(word.language)}
                </small>
              </>
            )}
          </span>
        </span>
      ))}
    </h2>
  )
}
