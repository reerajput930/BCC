import { useT } from '../i18n.js'
import { siteInfo } from '../siteInfo.js'
import Placeholder from '../components/Placeholder.jsx'

// The terms and conditions. Supplied by the client (or a legal generator), not written by us.
export default function Agb() {
  const { t } = useT()
  const title = t({ de: 'Allgemeine Geschäftsbedingungen', en: 'Terms & Conditions' })

  return (
    <div className="container page legal">
      <title>{`${t({ de: 'AGB', en: 'Terms & Conditions' })} · ${siteInfo.name}`}</title>
      <h1>{title}</h1>
      <p>
        <Placeholder>{t({ de: 'AGB-Text', en: 'Terms and conditions text' })}</Placeholder>
      </p>
    </div>
  )
}
