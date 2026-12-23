import { useState } from 'react'
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import { today } from '../data/studio'

export default function Calendar({ unavailable, blocked = [], value, onSelect }) {
  const now = today()
  const [offset, setOffset] = useState(0)
  const month = new Date(now.slice(0, 7) + '-01T00:00:00Z')
  month.setUTCMonth(month.getUTCMonth() + offset)
  const days = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0)).getUTCDate()
  return <div className="calendar">
    <div className="flex items-center justify-between">
      <button type="button" disabled={!offset} aria-label="Previous month" onClick={() => setOffset(offset - 1)}><FiChevronLeft/></button>
      <strong aria-live="polite">{month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</strong>
      <button type="button" aria-label="Next month" onClick={() => setOffset(offset + 1)}><FiChevronRight/></button>
    </div>
    <div className="days">
      {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => <small key={d}>{d}</small>)}
      {Array.from({ length: days }, (_, i) => {
        const day = month.toISOString().slice(0, 8) + String(i + 1).padStart(2, '0')
        const status = day < now ? 'Past' : blocked.includes(day) ? 'Blocked'
          : unavailable.includes(day) ? 'Booked' : 'Available'
        return <span key={day} className="day" data-status={status}
          style={{ gridColumn: i ? undefined : month.getUTCDay() + 1 }}>
          <button type="button" aria-label={day + ' · ' + status} disabled={status !== 'Available'}
            aria-pressed={day === value && status === 'Available'} onClick={() => onSelect(day)}>{i + 1}</button>
          <span className="date-tip" aria-hidden="true">{status}</span>
        </span>
      })}
    </div>
    <div className="date-key">
      {['Available','Booked','Blocked','Past'].map(status =>
        <span data-status={status} key={status}>{status}</span>)}
    </div>
    <p className="text-xs mt-3">India time · Select a green date</p>
  </div>
}
