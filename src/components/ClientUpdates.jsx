import siteConfig from '../data/siteConfig'
import { useState } from 'react'
import { FiMail, FiLock } from 'react-icons/fi'
import { FaWhatsapp } from 'react-icons/fa'
import { prettyDate } from '../data/studio'

export function ReplyContact({ data, run }) {
  const { contact, automatic } = data
  return <form className="panel fields max-w-2xl" onSubmit={event => {
    event.preventDefault()
    run('saveContact', Object.fromEntries(new FormData(event.currentTarget)))
  }}>
    <FiLock size={24}/>
    <h3>Private reply details</h3>
    <p>Your mobile number is shared only in booking updates. The public email stays on the website. Your sign-in inbox stays separate.</p>
    <label>Reply email<input required name="email" type="email" autoComplete="email" defaultValue={contact?.email || siteConfig.contact.email}/></label>
    <label>Mobile number<input required name="phone" type="tel" autoComplete="tel" defaultValue={contact?.phone}/></label>
    <button className="primary">Save private details</button>
    <p className="text-sm">Email · {automatic.email ? 'Automatic via Resend' : 'Open a draft in your email app and press Send.'}</p>
    <p className="text-sm">WhatsApp · Open the client’s chat and press Send. Available for clients who opt in.</p>
  </form>
}

export function ClientUpdate({ booking }) {
  const [copied, setCopied] = useState(false)
  const { draft, update, email } = booking
  if (!update) return null
  if (!draft) return <p>Save your private reply details in Settings to prepare this update.</p>
  const mailto = 'mailto:' + encodeURIComponent(email).replace('%40','@') +
    '?subject=' + encodeURIComponent(draft.subject) + '&body=' + encodeURIComponent(draft.text)
  return <div className="rounded-xl p-4 bg-ivory-100 space-y-3 text-sm">
    <strong>{update.changedDate ? 'Date changed from ' + prettyDate(update.previousDate) : 'Client update'}</strong>
    <p>Email · {update.delivery?.email || 'Check delivery'}<br/>
      WhatsApp · {update.delivery?.whatsapp || 'Check delivery'}</p>
    <details>
      <summary className="cursor-pointer">Preview message</summary>
      <p className="whitespace-pre-wrap my-3">{draft.text}</p>
      <button className="underline" onClick={async () => {
        try { await navigator.clipboard.writeText(draft.text); setCopied(true) }
        catch { setCopied(false) }
      }}>{copied ? 'Copied' : 'Copy message'}</button>
    </details>
    <div className="flex flex-wrap gap-3">
      {update.delivery?.email !== 'Accepted by provider' &&
        <a className="primary" href={mailto}><FiMail/> Open email draft</a>}
      {draft.number &&
        <a className="primary" target="_blank" rel="noreferrer" href={'https://wa.me/' + draft.number + '?text=' + encodeURIComponent(draft.text)}>
          <FaWhatsapp/> Open WhatsApp chat
        </a>}
    </div>
    <p className="text-xs">For manual delivery, review the draft and press Send in the app.</p>
  </div>
}
