import { gmailLink, whatsappLink } from '../data/compose'
import Overlay from './Overlay'
import siteConfig from '../data/siteConfig'
import { useState } from 'react'
import { FiMail, FiLock, FiCopy, FiExternalLink } from 'react-icons/fi'
import { FaWhatsapp } from 'react-icons/fa'
import { mobileDigits, prettyDate } from '../data/studio'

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
    <p className="text-sm">Email · {automatic.email ? 'Automatic via Resend' : 'Review the draft in the dashboard, then open Gmail and press Send.'}</p>
    <p className="text-sm">WhatsApp · Open the client’s chat and press Send. Available for clients who opt in.</p>
  </form>
}

export function ClientUpdate({ booking }) {
  const { draft, update, email, mobile } = booking
  const [channel, setChannel] = useState(null)
  const [subject, setSubject] = useState(draft?.subject || '')
  const [emailBody, setEmailBody] = useState(draft?.text || '')
  const [chatBody, setChatBody] = useState(draft?.text || '')
  const [permission, setPermission] = useState(false)
  const [feedback, setFeedback] = useState('')
  if (!draft) return null

  const isEmail = channel === 'email'
  const body = isEmail ? emailBody : chatBody
  const number = mobileDigits(mobile)
  const chat = whatsappLink(booking, chatBody, permission)
  const href = isEmail ? (subject.trim() && body.trim() && gmailLink(email, subject, body)) : chat
  const title = isEmail ? 'Email draft' : 'WhatsApp draft'
  const emailStatus = update?.delivery?.email || 'Manual'

  function open(next) {
    setChannel(next)
    setFeedback('')
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(body)
      setFeedback('Message copied.')
    } catch {
      setFeedback('Select the message text and copy it manually.')
    }
  }

  return <div className="rounded-xl p-4 bg-ivory-100 space-y-3 text-sm">
    <strong>{update?.changedDate ? 'Date changed from ' + prettyDate(update.previousDate) : 'Client update'}</strong>
    <p>Email · {emailStatus}<br/>
      WhatsApp · {!number ? 'Check mobile number' : booking.whatsappConsent ? 'Manual' : 'Permission needed'}</p>
    <div className="flex flex-wrap gap-3">
      {emailStatus !== 'Accepted by provider' &&
        <button type="button" className="primary" onClick={() => open('email')}><FiMail/> Open email draft</button>}
      <button type="button" className="primary" onClick={() => open('chat')}><FaWhatsapp/> Open WhatsApp draft</button>
    </div>
    <p className="text-xs">Review and edit here. Press Send in Gmail or WhatsApp when you’re ready.</p>
    {channel && <Overlay title={title} onClose={() => open(null)}>
      <div className="draft-editor panel">
        <div className="flex items-center justify-between gap-2">
          <h3>{title}</h3><span className="tag">{booking.status}</span>
        </div>
        <p className="text-sm"><strong className="mr-3">To</strong>{isEmail ? email : number ? '+' + number : mobile}</p>
        {isEmail && <label>Subject
          <input value={subject} onChange={e => setSubject(e.target.value)}/>
        </label>}
        <label>Message
          <textarea value={body} onChange={e => {
            if (isEmail) setEmailBody(e.target.value)
            else setChatBody(e.target.value)
            setFeedback('')
          }}/>
        </label>
        {!isEmail && !number && <p>Check the client’s country code and mobile number before using WhatsApp.</p>}
        {!isEmail && number && !booking.whatsappConsent &&
          <label className="choice">
            <input type="checkbox" checked={permission} onChange={e => setPermission(e.target.checked)}/>
            The client gave me permission to send this booking update on WhatsApp.
          </label>}
        <div className="flex gap-4 flex-wrap items-center">
          {href ? <a className="primary" href={href} target="_blank" rel="noreferrer">
            {isEmail ? 'Open Gmail' : 'Open WhatsApp chat'} <FiExternalLink/>
          </a> : <button type="button" className="primary" disabled>{isEmail ? 'Open Gmail' : 'Open WhatsApp chat'}</button>}
          <button type="button" className="flex gap-2 items-center" onClick={copy}><FiCopy/> Copy message</button>
        </div>
        <p role="status" className="text-xs">{feedback || 'Nothing is sent until you press Send in ' + (isEmail ? 'Gmail.' : 'WhatsApp.')}</p>
      </div>
    </Overlay>}
  </div>
}
