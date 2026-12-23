import { mobileDigits } from './studio.js'

export function gmailLink(to, subject, text = '') {
  const params = new URLSearchParams({ view: 'cm', fs: '1', to, su: subject, body: text })
  return 'https://mail.google.com/mail/?' + params.toString()
}

export function whatsappLink(booking, text, permissionConfirmed) {
  const digits = mobileDigits(booking.mobile)
  if (!digits || !text.trim() || !(booking.whatsappConsent || permissionConfirmed)) return null
  return 'https://wa.me/' + digits + '?text=' + encodeURIComponent(text)
}
