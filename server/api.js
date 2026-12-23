import { saveContact, sendUpdate, clientMessage } from './updates.js'
import { authorize, login, digest } from './auth.js'
import { emptyCalendar, busyDates, book, manage } from './bookings.js'
import { upload, publish, serve, removeMedia } from './media.js'
import { change, check, read, limit } from './store.js'
import { today } from '../src/data/studio.js'

function json(data = {}, status = 200, headers = {}) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store', ...headers } })
}

async function track(store, { event, id }) {
  check(['visits', 'views', 'saves', 'reels', 'downloads'].includes(event), 'Unknown event.')
  const day = today()
  await change(store, 'analytics', {}, stats => {
    const row = stats[day] ??= { photos: {} }
    row[event] = (row[event] || 0) + 1
    if (event === 'views' && /^(\d{1,2}|[a-f0-9-]{36})$/.test(id) &&
        (row.photos[id] || Object.keys(row.photos).length < 300)) {
      row.photos[id] = (row.photos[id] || 0) + 1
    }
    for (const old of Object.keys(stats)) if (Date.parse(day) - Date.parse(old) >= 30 * 86400000) delete stats[old]
  })
}

export async function handle(request, { store, ip, mail, delivery }) {
  try {
    const url = new URL(request.url)
    const params = url.searchParams
    if (request.method === 'GET') {
      if (params.has('file')) return await serve(store, params.get('file'), request.headers.get('range'))
      const calendar = await read(store, 'calendar') || emptyCalendar
      return json({ unavailable: busyDates(calendar), blocked: calendar.blocked, media: await read(store, 'media') || [] })
    }
    check(request.method === 'POST' && request.headers.get('x-studio') === '1' &&
      (!request.headers.get('origin') || request.headers.get('origin') === url.origin), 'Invalid request.', 403)
    if (params.has('kind')) {
      await authorize(store, request)
      return json(await upload(store, request, params))
    }
    const raw = await request.text()
    check(raw.length < 10000, 'Request too large.', 413)
    const body = JSON.parse(raw)
    const action = body?.action
    const client = digest(ip || 'local').slice(0, 24)
    if (action === 'track') {
      await track(store, body)
      return json()
    }
    if (action === 'book') {
      await limit(store, 'booking-' + client, 6, 3600000)
      return json(await book(store, body, mail))
    }
    if (action === 'requestCode' || action === 'verify') {
      await limit(store, 'login-' + client, 15, 900000)
      return json({}, 200, await login(store, mail, action, body.code))
    }
    const headers = await authorize(store, request, action === 'logout')
    if (action === 'logout') return json({}, 200, headers)
    if (action === 'saveContact') await saveContact(store, body)
    const contact = await read(store, 'reply-contact')
    if (action === 'status') {
      const updated = await manage(store, body)
      if (updated) await sendUpdate(store, updated, contact, delivery)
    }
    else if (action === 'publish') await publish(store, body)
    else if (action === 'removeMedia') await removeMedia(store, body.id)
    else if (['deleteBooking', 'block', 'unblock'].includes(action)) await manage(store, body)
    else check(['dashboard','saveContact'].includes(action), 'Unknown action.')
    const [calendar, media, stats] = await Promise.all(['calendar', 'media', 'analytics'].map(key => read(store, key)))
    const data = calendar || emptyCalendar
    const bookings = data.bookings.map(booking => {
      const message = clientMessage(booking, contact)
      if (!message) return booking
      const { subject, text, number } = message
      return { ...booking, draft: { subject, text, number: booking.whatsappConsent ? number : '' } }
    })
    return json({ ...data, bookings, contact, media: media || [], stats: stats || {},
      automatic: { email: !!delivery?.email } })

  } catch (error) {
    if (error.httpStatus) return json({ error: error.message }, error.httpStatus)
    if (error instanceof SyntaxError) return json({ error: 'Invalid request.' }, 400)
    console.error('Studio service failed', error.name)
    return json({ error: 'Service unavailable. Please try again later.' }, 503)
  }
}
