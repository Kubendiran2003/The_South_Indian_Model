import assert from 'node:assert/strict'
import test from 'node:test'
import { gmailLink, whatsappLink } from '../src/data/compose.js'
import { clientMessage } from './updates.js'

test('Gmail compose preserves recipient aliases, line breaks and edited text', () => {
  const email = 'client+shoot@example.com'
  const subject = 'Bridal & fashion · reference #123'
  const body = 'Date changed\nA + B & C?'
  const link = new URL(gmailLink(email, subject, body))
  assert.equal(link.origin, 'https://mail.google.com')
  assert.equal(link.searchParams.get('view'), 'cm')
  assert.equal(link.searchParams.get('to'), email)
  assert.equal(link.searchParams.get('su'), subject)
  assert.equal(link.searchParams.get('body'), body)
})

test('WhatsApp draft requires permission and a valid mobile number', () => {
  const client = { mobile:'09876543210' }
  const text = 'New date\n1 May & 2 May'
  assert.equal(whatsappLink(client, text), null)
  const link = new URL(whatsappLink(client, text, true))
  assert.equal(link.pathname, '/919876543210')
  assert.equal(link.searchParams.get('text'), text)
  assert.equal(whatsappLink({ ...client, whatsappConsent:true }, text), link.href)
  assert.equal(whatsappLink({ mobile:'123' }, text, true), null)
})

test('older decisions have drafts even before reply details are saved', () => {
  const booking = { status:'Declined', service:'Saree Shoot', id:'test', date:'2099-01-01' }
  const result = clientMessage(booking)
  assert.match(result.subject, /Declined/)
  assert.doesNotMatch(result.text, /undefined/)
  assert.equal(clientMessage({ ...booking, status:'Requested' }), null)
})
