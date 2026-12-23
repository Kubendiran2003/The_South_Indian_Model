import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { localStore } from './local.js'
import { handle } from './api.js'
import { change } from './store.js'

async function setup(t, delivery) {
  const directory = await mkdtemp(join(tmpdir(), 'studio-'))
  const { store, close } = await localStore(directory)
  t.after(async () => {
    await close()
    await rm(directory, { recursive: true, force: true })
  })
  const inbox = []
  const request = (action, fields = {}, cookie = '') => handle(new Request('https://site.test/', action ? {
    method: 'POST', body: JSON.stringify({ action, ...fields }), headers: { cookie, 'x-studio': '1' }
  } : {}), { store, delivery, ip: 'local', mail: async (subject, text, html) => inbox.push({ subject, text, html }) })
  const login = async () => {
    assert.equal((await request('requestCode')).status, 200)
    const code = inbox.at(-1).text.match(/\d{8}/)[0]
    const result = await request('verify', { code })
    assert.match(result.headers.get('set-cookie'), /HttpOnly; Secure; SameSite=Strict/)
    const cookie = result.headers.get('set-cookie').split(';')[0]
    return { code, admin: (action, fields) => request(action, fields, cookie) }
  }
  return { request, login, store, inbox }
}

test('only authenticated sessions can manage bookings and media, OTP cannot be replayed', async t => {
  const { request, login, store } = await setup(t)
  for (const action of ['dashboard','block','status','deleteBooking','publish','removeMedia']) {
    assert.equal((await request(action)).status, 401)
  }
  const { code, admin } = await login()
  assert.equal((await request('verify', { code })).status, 401)
  assert.equal((await admin('dashboard')).status, 200)
  assert.equal((await admin('logout')).status, 200)
  assert.equal((await admin('dashboard')).status, 401)
  await change(store, 'login', {}, state => { state.sent = 0 })
  const next = await login()
  await change(store, 'login', {}, state => { state.expires = 0 })
  assert.equal((await next.admin('dashboard')).status, 401)
})

test('a code expires after ten minutes and locks after five incorrect guesses', async t => {
  const { request, store, inbox } = await setup(t)
  await request('requestCode')
  assert.equal((await request('requestCode')).status, 429)
  const old = inbox[0].text.match(/\d{8}/)[0]
  await change(store, 'login', {}, state => { state.sent = Date.now() - 601000 })
  assert.equal((await request('verify', { code:old })).status, 401)
  await request('requestCode')
  const code = inbox.at(-1).text.match(/\d{8}/)[0]
  for (let i = 0; i < 5; i++) assert.equal((await request('verify', { code:'00000000' })).status, 401)
  assert.equal((await request('verify', { code })).status, 401)
})

test('shared requests, competing confirmations, cancellation, blocking and public privacy', async t => {
  const { request, login, inbox } = await setup(t)
  const { admin } = await login()
  const date = '2099-04-05'
  const fields = { date, name:'Private client', service:'Bridal Shoot', email:'client@example.com',
    message:'Test', mobile:'9999999999', status:'Confirmed' }
  const first = await (await request('book', fields)).json()
  const second = await (await request('book', fields)).json()
  assert.ok(first.id && second.id && first.id !== second.id)
  assert.ok(inbox[1].text.includes(first.id))
  const publicData = async () => (await request()).json()
  assert.deepEqual(await publicData(), { unavailable:[], blocked:[], media:[] })
  const results = await Promise.all([first,second].map(({ id }) => admin('status', { date, id, status:'Confirmed' })))
  assert.deepEqual(results.map(r => r.status).sort(), [200,409])
  assert.deepEqual(await publicData(), { unavailable:[date], blocked:[], media:[] })
  assert.equal((await request('book',fields)).status, 409)
  assert.equal((await admin('block',{ date })).status, 409)
  const { bookings } = await (await admin('dashboard')).json()
  const { id } = bookings.find(b => b.status === 'Confirmed')
  assert.equal((await admin('deleteBooking',{ id })).status, 400)
  await admin('status',{ id,status:'Cancelled' })
  await admin('deleteBooking',{ id })
  assert.equal((await admin('block',{ date })).status, 200)
  assert.equal((await request('book',fields)).status, 409)
  assert.deepEqual(await publicData(), { unavailable:[date], blocked:[date], media:[] })
  await admin('unblock',{ date })
  assert.equal((await request('book',fields)).status, 200)
  assert.equal((await request('book',{...fields,date:'2099-02-31'})).status, 400)
})

test('analytics expose aggregate counts only to the admin', async t => {
  const { request, login } = await setup(t)
  const { admin } = await login()
  assert.equal((await request('track', { event:'unknown' })).status, 400)
  await request('track', { event:'views', id: 2 })
  await request('track', { event:'views', id: 2 })
  const [day] = Object.values((await (await admin('dashboard')).json()).stats)
  assert.equal(day.photos[2], 2)
  assert.equal(day.views, 2)
  assert.deepEqual(await (await request()).json(), { unavailable:[], blocked:[], media:[] })
})

test('booking email includes styled details, HTML escaping and a plain text alternative', async t => {
  const { request, inbox } = await setup(t)
  const body = { name: 'R & D', service: 'Saree Shoot', mobile: '9000000000', email: 'studio@example.com',
    message: '<img src=x>\nSecond line', location: 'Chennai', looks: 'Bridal Elegance' }
  const result = await (await request('book', body)).json()
  const [message] = inbox
  assert.equal(message.subject, '✨ New Booking Inquiry: Saree Shoot - R & D')
  assert.match(message.html, /R &amp; D/)
  assert.match(message.html, /&lt;img src=x&gt;<br>Second line/)
  assert.match(message.html, /<table/)
  assert.ok(message.html.includes(result.id))
  assert.ok(message.text.includes(body.message))
})

test('original photo, Instagram and reel edits are independent and deletions persist', async t => {
  const { request, login } = await setup(t)
  const { admin } = await login()
  for (const [editId, category] of [[1,'bridal'], ['instagram-1','instagram'], ['reel-1','reel']]) {
    const edit = { editId, category, title: 'Updated ' + category }
    assert.equal((await admin('publish', edit)).status, 200)
    assert.equal((await admin('publish', { ...edit, category: category === 'reel' ? 'instagram' : 'reel' })).status, 400)
  }
  const records = async () => (await (await request()).json()).media
  assert.equal((await records()).length, 3)
  assert.equal((await admin('removeMedia', { id: 1 })).status, 200)
  const media = await records()
  assert.deepEqual(media.find(m => m.id === 1), { id: 1, deleted: true })
  assert.equal(media.find(m => m.id === 'instagram-1').title, 'Updated instagram')
  assert.equal((await admin('publish', { editId:'instagram-1', category:'instagram',
    title:'Post', link:'https://example.com/post' })).status, 400)
})

const client = { name:'Client', email:'client@example.com', mobile:'09876543210', service:'Bridal Shoot', message:'Details' }
const replies = { phone:'+919000000001', email:'private@example.com' }

test('private details are admin-only and new inquiries require valid client details', async t => {
  const outgoing = []
  const { request, login, inbox } = await setup(t, { email: async (...args) => outgoing.push(args) })
  const { admin } = await login()
  assert.equal((await request('saveContact', replies)).status, 401)
  assert.equal((await admin('saveContact', replies)).status, 200)
  for (const invalid of [{ mobile:'' }, {email:''}, {mobile:'1'}, {email:'a@b.co,c@d.co'}]) {
    assert.equal((await request('book',{ ...client,...invalid })).status, 400)
  }
  const receipt = await (await request('book', { ...client, whatsappConsent:true })).json()
  assert.deepEqual(Object.keys(receipt),['id'])
  assert.equal(outgoing.length,0)
  assert.ok(inbox.at(-1).subject.includes('New Booking Inquiry'))
  const pending = await (await admin('dashboard')).json()
  assert.equal(pending.bookings[0].draft, undefined)
  const change = (status,date) => admin('status',{ id:receipt.id,status,date })
  const first = await (await change('Confirmed','2099-04-10')).json()
  assert.equal(first.bookings[0].draft.number, '919876543210')
  assert.equal(first.bookings[0].update.delivery.email, 'Accepted by provider')
  await change('Confirmed','2099-04-10')
  assert.equal(outgoing.length,1)
  await change('Confirmed','2099-04-11')
  assert.match(outgoing[1][1].text,/Previous date:.*10.*\nNew date:.*11/)
  await change('Cancelled')
  await change('Declined')
  assert.equal(outgoing.length,4)
  assert.match(outgoing[2][1].subject,/Cancelled/)
  assert.match(outgoing[3][1].subject,/Declined/)
  for (const [booking, message] of outgoing) {
    assert.equal(booking.email,client.email)
    assert.ok(message.text.includes(replies.phone))
    assert.ok(message.text.includes(replies.email))
  }
  assert.deepEqual(await (await request()).json(), { unavailable:[],blocked:[],media:[] })
})

test('a provider failure keeps the booking and offers email only without WhatsApp consent', async t => {
  const { request, login } = await setup(t,{ email:async () => { throw new Error('Test failure') } })
  const { admin } = await login()
  await admin('saveContact',replies)
  const { id } = await (await request('book',client)).json()
  const result = await (await admin('status',{ id,status:'Requested',date:'2099-01-10' })).json()
  const booking = result.bookings[0]
  assert.equal(booking.date,'2099-01-10')
  assert.equal(booking.update.delivery.email,'Failed')
  assert.equal(booking.draft.number,'')
  assert.ok(booking.draft.text.includes('awaiting confirmation'))
  assert.deepEqual((await (await request()).json()).unavailable,[])
})
