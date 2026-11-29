import { useT } from '../i18n.js'
import { siteInfo } from '../siteInfo.js'
import Placeholder from './Placeholder.jsx'

// What a legal text may contain besides plain words: [something still to be confirmed], a web
// address, our email address and our phone number
const special = /(\[[^\]]*\]|https:\/\/\S*[^\s.,;)]|info@bccstuttgart\.de|\+49 711 88866400)/g

function format(text) {
  // split() with a group keeps the matches, at the odd positions
  return text.split(special).map((part, i) => {
    if (i % 2 === 0) return part
    // an open point, marked in yellow
    if (part.startsWith('[')) return <Placeholder key={i}>{part.slice(1, -1)}</Placeholder>
    if (part.startsWith('https://')) {
      return (
        <a key={i} href={part} target="_blank" rel="noopener noreferrer">
          {part}
        </a>
      )
    }
    return (
      <a key={i} href={part.includes('@') ? `mailto:${part}` : siteInfo.phone.href}>
        {part}
      </a>
    )
  })
}

// A legal page (Impressum, Datenschutz) in the page's language, from its text in src/legal/
export default function LegalPage({ content }) {
  const { lang } = useT()
  const { title, sections } = content[lang]

  return (
    <div className="container page legal">
      <title>{`${title} · ${siteInfo.name}`}</title>
      <h1>{title}</h1>
      {sections.map((section) => (
        <section key={section.title}>
          <h2>{section.title}</h2>
          {section.blocks.map((block, i) => (
            <p key={i}>
              {Array.isArray(block)
                ? block.map((line) => (
                    <span key={line} className="legal__line">
                      {format(line)}
                    </span>
                  ))
                : format(block)}
            </p>
          ))}
        </section>
      ))}
    </div>
  )
}
