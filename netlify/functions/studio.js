import { getStore } from '@netlify/blobs'
import { Resend } from 'resend'
import { handle } from '../../server/api.js'
import { check } from '../../server/store.js'

export async function sendMail(subject, text, html) {
  const { RESEND_API_KEY, TO_EMAIL, FROM_EMAIL } = process.env
  check(RESEND_API_KEY && TO_EMAIL, 'Configure RESEND_API_KEY and TO_EMAIL in Netlify first.', 503)
  const { error } = await new Resend(RESEND_API_KEY).emails.send({
    from: FROM_EMAIL || 'Model Portfolio <onboarding@resend.dev>', to: [TO_EMAIL], subject, text, html
  })
  check(!error, 'Email delivery failed. Check Resend settings.', 503)
}

export default function studio(request, context) {
  const name = context.deploy.context === 'production' ? 'studio' : 'studio-preview'
  return handle(request, { ip: context.ip, store: getStore({ name, consistency: 'strong' }), mail: sendMail })
}
