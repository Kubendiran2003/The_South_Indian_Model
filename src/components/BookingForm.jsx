import { useState } from 'react'
import { FiArrowRight, FiCheckCircle, FiRefreshCw } from 'react-icons/fi'
import { api } from '../api'
import { prettyDate, services, mobileDigits, validEmail } from '../data/studio'
import Calendar from './Calendar'

const budgets = ['Free Collaboration', 'Under ₹3,000', '₹3,000 – ₹5,000', '₹5,000 – ₹10,000', '₹10,000 – ₹15,000', 'Above ₹15,000']

export default function BookingForm({ service, setService, unavailable, blocked, onRefresh, looks }) {
  const [step, setStep] = useState(0)
  const [flexible, setFlexible] = useState(true)
  const [date, setDate] = useState('')
  const [details, setDetails] = useState({})
  const [include, setInclude] = useState(true)
  const [receipt, setReceipt] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const fields = { ...details, service, date, looks: include ? looks : '' }
  const summary = [service, prettyDate(date), fields.location, fields.company, fields.budget, fields.message,
    fields.looks && 'Looks: ' + fields.looks].filter(Boolean).join(' · ')
  const conflict = date && unavailable?.includes(date)

  function update(e) {
    setDetails({ ...details, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  }
  function go(next) {
    setError('')
    setStep(next)
    document.querySelector('#booking').scrollIntoView()
  }
  async function refresh() {
    try { onRefresh(await api()) } catch { setError('Calendar unavailable. Please refresh or try again later.') }
  }
  async function submit(e) {
    e.preventDefault()
    if (busy) return
    if (step === 1 && (!details.name?.trim() || !details.message?.trim() ||
      !validEmail(details.email) || !mobileDigits(details.mobile))) {
      return setError('Enter your name, email, mobile number and project description. Include the country code for numbers outside India.')
    }
    if (step < 2) return go(step + 1)
    setBusy(true)
    setError('')
    try {
      const { id } = await api('book', fields)
      setReceipt({ id })
      setDetails({})
      setDate('')
      setFlexible(true)
      go(0)
    } catch (err) {
      if (err.status === 409) {
        setDate('')
        go(0)
        await refresh()
      }
      setError(err.message)
    } finally { setBusy(false) }
  }
  return <section id="booking" className="section-padding bg-ivory-100">
    <div className="container-padding max-w-6xl mx-auto">
      <div className="text-center mb-10">
        <span className="text-label">Booking & collaboration</span>
        <h2 className="heading-section mt-4">Let’s work <span className="text-gradient">together</span></h2>
      </div>
      {receipt ? <div className="panel text-center max-w-xl mx-auto space-y-5" role="status">
        <FiCheckCircle className="mx-auto" size={36}/><h3>Request received</h3>
        <strong>Reference {receipt.id}</strong>
        <p>Save this reference for follow-up. Your shoot is pending confirmation.</p>
        <button className="block mx-auto underline" onClick={() => setReceipt(null)}>New inquiry</button>
      </div> :
      <form onSubmit={submit} className="studio-form">
        <aside>
          <span className="text-xs tracking-widest uppercase">Step {step + 1} of 3</span>
          <h3>{['Plan your shoot', 'Your details', 'Review request'][step]}</h3>
          <p>{service}</p><p>{prettyDate(date)}</p>
          <hr className="my-5 opacity-30"/>
          <p>A request keeps the date open. We’ll contact you to confirm the shoot.</p>
        </aside>
        <div className="panel">
          <div key={step} className="fields">
            {step === 0 && <>
              <label>Service<select value={service} onChange={e => setService(e.target.value)}>
                {services.map(s => <option key={s}>{s}</option>)}
              </select></label>
              <div className="flex justify-between items-center"><strong>Preferred date</strong>
                <button type="button" aria-label="Refresh availability" onClick={refresh}><FiRefreshCw/></button>
              </div>
              {unavailable ? <Calendar blocked={blocked} unavailable={unavailable} value={date} onSelect={day => { setDate(day); setFlexible(false) }}/> :
                <p>{unavailable === null ? 'Calendar unavailable. Please refresh or try again later.' : 'Loading calendar…'}</p>}
              <label className="choice"><input type="checkbox" checked={flexible} onChange={e => { setFlexible(e.target.checked); setDate('') }}/> My date is flexible</label>
              {looks && <label className="choice"><input type="checkbox" checked={include} onChange={() => setInclude(!include)}/> Include favourites · {looks}</label>}
            </>}
            {step === 1 && <>
              {[
                ['name','Full name','text',100], ['email','Email address','email',254], ['mobile','Mobile number','tel',22],
                ['location','Shoot location','text',120], ['company','Company or brand','text',120]
              ].map(([name, label, type, maxLength], i) => <label key={name}>{label}{i < 3 && ' *'}
                <input type={type} name={name} maxLength={maxLength} required={i < 3} value={details[name] || ''} onChange={update}/>
              </label>)}
              <p className="text-xs">Use a 10-digit Indian mobile number or include the international country code with +.</p>
              <label className="choice"><input type="checkbox" name="whatsappConsent" checked={!!details.whatsappConsent} onChange={update}/>
                I’d like booking updates on WhatsApp at this number.
              </label>
              <label>Budget<select name="budget" value={details.budget || ''} onChange={update}>
                <option value="">To be discussed</option>{budgets.map(b => <option key={b}>{b}</option>)}
              </select></label>
              <label>Project description *<textarea name="message" rows="3" required maxLength="1500" value={details.message || ''} onChange={update}/></label>
            </>}
            {step === 2 && <>
              <h3>{details.name}</h3><p>{details.email} · {details.mobile}</p>
              <p>{summary}</p>
              <p>Updates by email{details.whatsappConsent ? ' and WhatsApp' : ''}. Please check your contact details before sending.</p>
              <p className="text-sm">We store your details to manage this request and contact you about it.</p>
            </>}
          </div>
          {(error || conflict) && <p role="alert" className="my-4 font-semibold">{error || 'Date no longer available. Please choose another.'}</p>}
          <div className="flex items-center gap-4 mt-6">
            {step > 0 && <button type="button" disabled={busy} onClick={() => go(step - 1)}>Back</button>}
            <button className="primary ml-auto" disabled={busy || !!conflict || !unavailable || (!date && !flexible)} type="submit">
              {busy ? 'Sending…' : ['Continue', 'Review', 'Send request'][step]} <FiArrowRight/>
            </button>
          </div>
        </div>
      </form>}
    </div>
  </section>
}
