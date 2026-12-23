import { randomUUID } from 'node:crypto'
import { services, statuses, today } from '../src/data/studio.js'
import { change, check } from './store.js'

export const emptyCalendar = { bookings: [], blocked: [] }
export function busyDates({ blocked, bookings }) {
  return [...blocked, ...bookings.filter(b => b.status === 'Confirmed').map(b => b.date)]
}

function validateDate(value) {
  const parsed = new Date(value)
  check(/^\d{4}-\d\d-\d\d$/.test(value) && Number.isFinite(+parsed) &&
    parsed.toISOString().slice(0, 10) === value && value >= today(), 'Choose a valid upcoming date.')
}

function ensureOpen(calendar, date) {
  validateDate(date)
  check(!busyDates(calendar).includes(date), 'This date is unavailable. Choose another day.', 409)
}

export async function book(store, fields, mail) {
  const booking = {
    id: randomUUID().slice(0, 13).toUpperCase(), created: new Date().toISOString(), status: 'Requested'
  }
  for (const [key, size] of Object.entries({
    name: 100, email: 254, mobile: 22, service: 60, date: 10, location: 120,
    company: 120, budget: 80, message: 1500, looks: 500
  })) {
    const value = fields[key] ?? ''
    check(typeof value === 'string' && value.length <= size, 'Check the ' + key + ' field.')
    booking[key] = value.trim()
  }
  check(booking.name && booking.message && services.includes(booking.service) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(booking.email) &&
    /^\+?[\d ()-]+$/.test(booking.mobile) && /^\d{7,15}$/.test(booking.mobile.replace(/\D/g, '')),
  'Check your name, contact details and project description.')
  await change(store, 'calendar', emptyCalendar, calendar => {
    if (booking.date) ensureOpen(calendar, booking.date)
    calendar.bookings.unshift(booking)
  })
  try {
    await mail('Booking request ' + booking.id, Object.entries(booking).filter(([, value]) => value)
      .map(([key, value]) => key + ': ' + value).join('\n'))
  } catch {
    // A saved inquiry must never be resubmitted because email delivery failed.
    console.warn('Booking notification failed', booking.id)
  }
  return { id: booking.id }
}

export function manage(store, { action, date, id, status }) {
  return change(store, 'calendar', emptyCalendar, calendar => {
    if (action === 'block') {
      ensureOpen(calendar, date)
      calendar.blocked.push(date)
    } else if (action === 'unblock') {
      calendar.blocked = calendar.blocked.filter(d => d !== date)
    } else {
      const booking = calendar.bookings.find(b => b.id === id)
      check(booking, 'Booking not found.', 404)
      if (action === 'deleteBooking') {
        check(booking.status !== 'Confirmed', 'Cancel the confirmed booking first.')
        calendar.bookings = calendar.bookings.filter(b => b.id !== id)
      } else {
        check(statuses.includes(status), 'Invalid status.')
        if (status === 'Confirmed') {
          if (booking.status === 'Confirmed' && booking.date === date) return
          ensureOpen(calendar, date)
          booking.date = date
        }
        booking.status = status
      }
    }
  })
}
