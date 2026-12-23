import { endpoint } from './data/studio'
import siteConfig from './data/siteConfig'

export async function api(action, fields = {}, file) {
  const response = await fetch(endpoint + (file ? '?' + new URLSearchParams(fields) : ''), action ? {
    method: 'POST', headers: { 'X-Studio': '1', 'Content-Type': file ? 'application/octet-stream' : 'application/json' },
    body: file || JSON.stringify({ ...fields, action })
  } : {})
  const result = await response.json().catch(() => ({ error: 'Service unavailable. Please try again.' }))
  if (!response.ok || result.error) throw Object.assign(new Error(result.error || 'Request failed.'), { status: response.status })
  return result
}

export const track = (event, id) => {
  if (navigator.doNotTrack !== '1') api('track', { event, id }).catch(() => {})
}
export function whatsapp(text) {
  return 'https://wa.me/' + siteConfig.contact.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent(text)
}
