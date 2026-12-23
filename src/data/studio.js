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
