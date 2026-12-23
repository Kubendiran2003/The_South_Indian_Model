import { createHash, randomBytes, randomInt } from 'node:crypto'
import { check, change, limit, read } from './store.js'

export const digest = value => createHash('sha256').update(value).digest('hex')
const seconds = 4 * 60 * 60
const cookie = (token, age) => ({
  'Set-Cookie': 'studio_session=' + token + '; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=' + age
})

export async function login(store, mail, action, code) {
  if (action === 'requestCode') {
    await limit(store, 'mail', 6, 3600000)
    const pin = String(randomInt(10000000, 100000000))
    await change(store, 'login', {}, state => {
      check(!state.sent || state.sent + 60000 <= Date.now(), 'Please wait a minute before requesting another code.', 429)
      Object.assign(state, { sent: Date.now(), attempts: 0, hash: digest(pin) })
    })
    await mail('Studio sign-in code', 'Your admin code is ' + pin + '. It expires in 10 minutes. Never share this code. Ignore this email if you did not request it.')
    return {}
  }
  const token = randomBytes(32).toString('hex')
  const valid = await change(store, 'login', {}, state => {
    check(state.hash && state.sent + 600000 > Date.now() && state.attempts < 5, 'Request a new code.', 401)
    state.attempts++
    if (digest(String(code)) !== state.hash) return false
    delete state.hash
    state.session = digest(token)
    state.expires = Date.now() + seconds * 1000
    return true
  })
  check(valid, 'Incorrect code. Please try again.', 401)
  return cookie(token, seconds)
}

export async function authorize(store, request, logout) {
  const token = request.headers.get('cookie')?.match(/(?:^|;\s*)studio_session=([a-f0-9]{64})(?:;|$)/)?.[1]
  const verify = state => check(token && state?.session === digest(token) && state.expires > Date.now(),
    'Sign in to continue.', 401)
  if (logout) {
    await change(store, 'login', {}, state => {
      verify(state)
      delete state.session
    })
    return cookie('', 0)
  }
  verify(await read(store, 'login'))
}
