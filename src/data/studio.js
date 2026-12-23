export const services = ['Bridal Shoot', 'Saree Shoot', 'Jewelry Promotion', 'Fashion Campaign',
  'Brand Collaboration', 'Event Appearance', 'Influencer Campaign', 'Other', 'Sponsorship', 'General Inquiry']
export const statuses = ['Requested', 'Confirmed', 'Declined', 'Cancelled']
export const chunkSize = 3 * 1024 * 1024
export const maxVideo = 15 * 1024 * 1024
export const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date())
export const prettyDate = date => date ? new Date(date + 'T00:00:00Z').toLocaleDateString('en-IN', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
}) : 'Flexible date'
export const endpoint = '/.netlify/functions/studio'

// Accept local Indian mobile formats and explicit international numbers.
export function mobileDigits(value) {
  if (typeof value !== 'string' || !/^\+?[\d ()-]+$/.test(value.trim())) return ''
  const digits = value.replace(/\D/g, '')
  if (value.trim().startsWith('+') && !digits.startsWith('91')) {
    return /^[1-9]\d{7,14}$/.test(digits) ? digits : ''
  }
  const local = digits.match(/^(?:91|0)?([6-9]\d{9})$/)
  return local ? '91' + local[1] : ''
}

export function validEmail(value) {
  return typeof value === 'string' && value.length <= 254 &&
    /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(value)
}
