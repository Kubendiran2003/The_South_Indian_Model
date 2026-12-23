import { mobileDigits, prettyDate, validEmail } from '../src/data/studio.js'
import { check, change } from './store.js'
import { escapeHtml } from './email.js'

export async function saveContact(store, { phone, email }) {
  const number = mobileDigits(phone)
  check(number && validEmail(email), 'Enter a valid reply email and mobile number.')
  await store.setJSON('reply-contact', { phone: '+' + number, email })
}

// Build both drafts only for a saved decision, never as part of the public receipt.
export function clientMessage(booking, contact) {
  if (!booking.update && booking.status === 'Requested') return null
  const { id, service, date, status, update = {} } = booking
  const label = update.changedDate ? 'Date changed' : status
  const subject = 'Prabavathi · ' + label + ' · ' + id
  const intro = {
    Requested: 'Your shoot request is awaiting confirmation.',
    Confirmed: 'Your shoot is confirmed.',
    Declined: 'Thank you for your interest. Unfortunately, we can’t accept this request.',
    Cancelled: 'Your booking has been cancelled.'
  }[status]
  const when = (update.changedDate ? 'Previous date: ' + prettyDate(update.previousDate) + '\nNew date: ' : 'Shoot date: ') + prettyDate(date)
  const text = ['Hello,', intro, service + ' · ' + id, when,
    contact ? 'For questions, contact Prabavathi\n' + contact.phone + '\n' + contact.email : 'Thank you,\nPrabavathi'].join('\n\n')
  const html = '<div style="font:16px/1.6 Arial,sans-serif;max-width:540px;margin:auto;padding:24px;background:#fffbf5;color:#42101c">' +
    '<h2 style="color:#6d071a;border-bottom:2px solid #d4af37">Prabavathi · ' + escapeHtml(label) + '</h2>' +
    escapeHtml(text).replaceAll('\n','<br>') + '</div>'
  return { subject, text, html, number: mobileDigits(booking.mobile) }
}

export async function sendUpdate(store, booking, contact, delivery) {
  const message = clientMessage(booking, contact)
  const result = {
    email: 'Manual',
    whatsapp: booking.whatsappConsent && mobileDigits(booking.mobile) ? 'Manual' : 'Not opted in'
  }
  if (message && contact && delivery?.email) {
    try {
      await delivery.email(booking, message, contact)
      result.email = 'Accepted by provider'
    } catch {
      result.email = 'Failed'
    }
  }
  await change(store, 'calendar', {}, calendar => {
    const current = calendar.bookings.find(b => b.id === booking.id)
    if (current?.update?.key === booking.update.key) current.update.delivery = result
  })
}
