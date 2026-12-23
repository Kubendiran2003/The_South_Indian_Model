import { useState } from 'react'
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import { today } from '../data/studio'

export default function Calendar({ unavailable, value, onSelect }) {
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
        return <button key={day} type="button" style={{ gridColumn: i ? undefined : month.getUTCDay() + 1 }}
          aria-label={day} disabled={!unavailable || day < now || unavailable.includes(day)}
          aria-pressed={day === value} onClick={() => onSelect(day)}>{i + 1}</button>
      })}
    </div>
    <p className="text-xs mt-4">India time · Crossed dates are unavailable</p>
  </div>
}
