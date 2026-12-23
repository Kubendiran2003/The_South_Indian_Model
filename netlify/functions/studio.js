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
  return handle(request, { delivery: clientDelivery(), ip: context.ip, store: getStore({ name, consistency: 'strong' }), mail: sendMail })
}

// Owner alerts and sign-in codes continue to use TO_EMAIL. Customer mail
// requires a verified sender and must never fall back to the admin inbox.
export function clientDelivery(env = process.env) {
  const { RESEND_API_KEY, FROM_EMAIL } = env
  const delivery = {}
  if (RESEND_API_KEY && FROM_EMAIL && !FROM_EMAIL.includes('@resend.dev')) {
    delivery.email = async (booking, { subject, text, html }, contact) => {
      const result = await new Resend(RESEND_API_KEY).emails.send({
        from: FROM_EMAIL, to: [booking.email], replyTo: contact.email, subject, text, html
      }, { idempotencyKey: booking.update.key })
      check(!result.error && result.data?.id, 'Client email failed.', 502)
    }
  }
  return delivery
}
