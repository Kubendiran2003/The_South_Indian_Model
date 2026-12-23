import { useEffect, useState } from 'react'
import { FiArrowRight, FiLock, FiLogOut, FiRefreshCw, FiTrash2 } from 'react-icons/fi'
import { api } from '../api'
import { prettyDate, statuses, today } from '../data/studio'
import portfolio, { categories } from '../data/portfolioData'
import Calendar from './Calendar'
import { uploadMedia } from '../upload'

function Inbox({ bookings, run }) {
  const [query, search] = useState('')
  const [filter, setFilter] = useState('')
  const rows = bookings.filter(b => (!filter || filter === b.status) &&
    [b.name,b.email,b.service,b.id,b.date,b.mobile].join(' ').toLowerCase().includes(query.toLowerCase()))
  return <div className="space-y-5">
    <div className="flex flex-wrap gap-3">
      <input className="grow min-w-0" type="search" placeholder="Search by name, date or reference" aria-label="Search bookings" value={query} onChange={e => search(e.target.value)}/>
      <select aria-label="Filter bookings" value={filter} onChange={e => setFilter(e.target.value)}>
        <option value="">All statuses</option>{statuses.map(status => <option key={status}>{status}</option>)}
      </select>
    </div>
    {!rows.length && <p className="panel">No matching requests.</p>}
    {rows.map(b => <article className="panel space-y-3" key={b.id}>
      <div className="flex justify-between items-center flex-wrap gap-3">
        <h3>{b.name}</h3><span className="tag">{b.status}</span>
      </div>
      <p className="text-sm">{b.id} · {new Date(b.created).toLocaleString('en-IN', { timeZone:'Asia/Kolkata' })} IST</p>
      <strong>{[b.service,prettyDate(b.date),b.location,b.company,b.budget].filter(Boolean).join(' · ')}</strong>
      <p className="whitespace-pre-wrap">{b.message}</p>
      {b.looks && <p>Favourites · {b.looks}</p>}
      <p><a className="underline" href={'mailto:' + encodeURIComponent(b.email) + '?subject=' + encodeURIComponent('Shoot request ' + b.id)}>{b.email}</a> · <a href={'tel:' + b.mobile}>{b.mobile}</a></p>
      <form key={b.status + b.date} className="flex flex-wrap items-end gap-3" onSubmit={e => {
        e.preventDefault()
        run('status', { id: b.id, ...Object.fromEntries(new FormData(e.currentTarget)) })
      }}>
        <label>Confirmation date<input type="date" defaultValue={b.date} name="date"/></label>
        <label>Status<select defaultValue={b.status} name="status">
          {statuses.map(s => <option key={s}>{s}</option>)}
        </select></label>
        <button className="primary">Update</button>
        {b.status !== 'Confirmed' && <button className="p-3" type="button" aria-label="Delete booking" onClick={() => {
          if (window.confirm('Permanently delete this inquiry?')) run('deleteBooking', { id: b.id })
        }}><FiTrash2/></button>}
      </form>
      <p className="text-xs">Confirming reserves the selected date. Contact the client separately to share your decision.</p>
    </article>)}
  </div>
}

function Schedule({ data, run }) {
  const [date, select] = useState('')
  const bookings = data.bookings.filter(b => b.status === 'Confirmed' && b.date >= today())
  const blocked = data.blocked.filter(d => d >= today()).sort()
  return <div className="grid md:grid-cols-2 gap-5">
    <div className="panel space-y-5"><h3>Block a day</h3>
      <Calendar value={date} onSelect={select} unavailable={[...blocked, ...bookings.map(b => b.date)]}/>
      <button className="primary" disabled={!date} onClick={async () => {
        if (await run('block', { date })) select('')
      }}>Block {date && prettyDate(date)}</button>
    </div>
    <div className="panel space-y-4"><h3>Unavailable dates</h3>
      {!blocked.length && !bookings.length && <p>No upcoming dates blocked.</p>}
      {blocked.map(day => <div key={day} className="flex justify-between">
        {prettyDate(day)} <button className="underline" onClick={() => run('unblock', { date:day })}>Reopen</button>
      </div>)}
      {bookings.map(b => <p key={b.id}>{prettyDate(b.date)} · {b.name} · Confirmed</p>)}
    </div>
  </div>
}

function Media({ media, run }) {
  const [category, setCategory] = useState('bridal')
  return <div className="space-y-6">
    <form className="panel fields" onSubmit={async e => {
      e.preventDefault()
      const form = e.currentTarget
      if (await run('upload', new FormData(form))) {
        form.reset()
        setCategory('bridal')
      }
    }}>
      <h3>Publish a new look</h3>
      <label>Collection<select name="category" value={category} onChange={e => setCategory(e.target.value)}>
        {categories.slice(1).map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
        <option value="reel">Reels</option>
      </select></label>
      <label>Title<input name="title" required maxLength="70"/></label>
      <label>{category === 'reel' ? 'Cover photo' : 'Photo'}<input name="photo" type="file" accept="image/png,image/jpeg,image/webp" required/></label>
      {category === 'reel' && <label>Video (MP4 up to 15 MB)<input type="file" name="video" accept="video/mp4" required/></label>}
      <button className="primary">Publish to website</button>
    </form>
    <h3>Uploaded media</h3>
    {!media.length && <p>Your new uploads will appear here.</p>}
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {media.map(item => <div key={item.id}>
        <img className="aspect-[3/4] w-full rounded-xl object-cover" loading="lazy" src={item.thumbnail} alt={item.title}/>
        <p className="my-2">{item.title}</p>
        <button className="underline" onClick={() => {
          if (window.confirm('Remove this upload from the website?')) run('removeMedia', { id: item.id })
        }}>Remove</button>
      </div>)}
    </div>
  </div>
}

function Analytics({ data }) {
  const rows = Object.entries(data.stats).filter(([key]) => Date.parse(today()) - Date.parse(key) < 30 * 86400000).map(([,r]) => r)
  const total = key => rows.reduce((sum,row) => sum + (row[key] || 0), 0)
  const popular = [...portfolio,...data.media.filter(m => !m.video)].map(item => ({
    ...item, count: rows.reduce((n,row) => n + (row.photos[item.id] || 0), 0)
  })).filter(item => item.count).sort((a,b) => b.count - a.count).slice(0,5)
  return <div className="space-y-5">
    <h3>Last 30 days</h3>
    <div className="metrics">
      {Object.entries({visits:'Page loads',views:'Photo opens',saves:'Hearts added',reels:'Reel opens',downloads:'PDF clicks',whatsapp:'WhatsApp clicks'}).map(([key,label]) =>
        <div key={key}>{label}<strong>{total(key)}</strong></div>)}
    </div>
    <div className="panel space-y-4"><h3>Most viewed photos</h3>
      {!popular.length && <p>Waiting for gallery views.</p>}
      {popular.map(item => <div key={item.id} className="flex gap-4 items-center">
        <img className="rounded w-14 h-16 object-cover" src={item.image} alt=""/>
        <div className="grow">{item.title}
          <div className="mt-2 h-2 rounded-full bg-maroon-600" style={{ width: 100 * item.count / popular[0].count + '%' }}/>
        </div><strong>{item.count}</strong>
      </div>)}
    </div>
    <p className="text-sm">Counts include repeat actions and exclude browsers with Do Not Track enabled.</p>
  </div>
}

export default function Admin() {
  const [data, setData] = useState(null)
  const [tab, setTab] = useState('Bookings')
  const [sent, setSent] = useState(false)
  const [message, notify] = useState('')
  const [busy, setBusy] = useState(true)
  useEffect(() => {
    document.title = 'Studio · Prabavathi'
    let active = true
    api('dashboard').then(result => { if (active) setData(result) })
      .catch(e => { if (active && e.status !== 401) notify(e.message) })
      .finally(() => { if (active) setBusy(false) })
    return () => { active = false }
  }, [])

  async function run(action, fields) {
    setBusy(true)
    notify('')
    try {
      const result = action === 'upload' ? await uploadMedia(fields) : await api(action, fields)
      if (action === 'requestCode') {
        setSent(true)
        notify('Check the booking inbox. The code expires in 10 minutes.')
      } else if (action === 'logout') {
        setData(null)
        setSent(false)
      } else {
        setData(action === 'verify' ? await api('dashboard') : result)
        if (!['verify','dashboard'].includes(action)) notify('Changes saved.')
      }
      return true
    } catch (e) {
      if (e.status === 401 && data) {
        setData(null)
        setSent(false)
      }
      notify(e.message)
      return false
    } finally { setBusy(false) }
  }

  return <main className="admin min-h-screen bg-ivory-100">
    <header className="flex justify-between items-center bg-maroon-900 text-white py-5 px-[6vw]">
      <a className="font-display text-2xl" href="/">Prabavathi</a>
      {data && <div className="flex gap-6">
        <button aria-label="Refresh dashboard" disabled={busy} onClick={() => run('dashboard')}><FiRefreshCw/></button>
        <button className="flex items-center gap-2" onClick={() => run('logout')} disabled={busy}>Sign out <FiLogOut/></button>
      </div>}
    </header>
    <fieldset disabled={busy} className="mx-auto max-w-5xl px-5 py-10 min-w-0">
      {(message || busy) && <div className="notice" role="status">{busy ? 'Working…' : message}</div>}
      {!data ? <form className="panel fields max-w-md mx-auto mt-16" onSubmit={e => {
        e.preventDefault()
        if (sent) run('verify', { code: e.currentTarget.elements.code.value.trim() })
        else run('requestCode')
      }}>
        <FiLock size={26}/><h3>Studio sign-in</h3>
        {sent ? <label>One-time code<input name="code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{8}" required/></label>
          : <p>Use a one-time code sent to the private booking inbox.</p>}
        <button className="primary">{sent ? 'Sign in' : 'Send email code'} <FiArrowRight/></button>
        {sent && <button type="button" onClick={() => run('requestCode')}>Send a new code</button>}
      </form> : <>
        <h1 className="font-display text-5xl mb-6">Studio overview</h1>
        <div className="metrics">
          {['Requested','Confirmed'].map(s => <div key={s}>{s}<strong>{data.bookings.filter(b => b.status === s).length}</strong></div>)}
          <div>Uploads<strong>{data.media.length}</strong></div>
        </div>
        <nav className="flex flex-wrap my-7 gap-2">
          {['Bookings','Availability','Media','Analytics'].map(t => <button key={t} aria-pressed={tab === t} onClick={() => {setTab(t); notify('')}}>{t}</button>)}
        </nav>
        {tab === 'Bookings' && <Inbox bookings={data.bookings} run={run}/>}
        {tab === 'Availability' && <Schedule data={data} run={run}/>}
        {tab === 'Media' && <Media media={data.media} run={run}/>}
        {tab === 'Analytics' && <Analytics data={data}/>}
      </>}
    </fieldset>
  </main>
}
