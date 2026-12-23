export const escapeHtml = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;')

export function bookingEmail(booking) {
  const rows = [
    ['Client Name', booking.name], ['Email Address', booking.email], ['Phone / Mobile', booking.mobile],
    ['Company', booking.company], ['Inquiry Type', booking.service], ['Budget Range', booking.budget],
    ['Preferred Date', booking.date || 'Flexible'], ['Shoot Location', booking.location],
    ['Favourite Looks', booking.looks], ['WhatsApp updates', booking.whatsappConsent ? 'Opted in' : 'Not requested'], ['Reference', booking.id], ['Status', booking.status]
  ].filter(([label, value]) => label !== 'Favourite Looks' || value)
  const subject = '✨ New Booking Inquiry: ' + booking.service + ' - ' + booking.name.replace(/[\r\n]/g, ' ')
  const text = rows.map(([label,value]) => label + ': ' + (value || 'Not provided')).join('\n') +
    '\n\nMessage / Details:\n' + booking.message
  const table = rows.map(([label, value]) => {
    let content = escapeHtml(value || 'Not provided')
    if (label === 'Email Address') content = '<a style="color:#6D071A" href="mailto:' + encodeURIComponent(value).replace('%40','@') + '">' + content + '</a>'
    if (label === 'Phone / Mobile') content = '<a href="tel:' + value.replace(/[^+0-9]/g, '') + '">' + content + '</a>'
    if (label === 'Inquiry Type') content = '<span style="background:#efefe8;padding:4px 8px;border-radius:4px">' + content + '</span>'
    return '<tr><th align="left" scope="row" style="width:32%;padding:8px 6px 8px 0;color:#540513">' + label +
      ':</th><td style="padding:8px 0;color:#333;overflow-wrap:anywhere">' + content + '</td></tr>'
  }).join('')
  const html = '<div style="font:14px/1.5 Arial,sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #eee;border-radius:8px;background:#fcfcfb">' +
    '<h2 style="color:#6D071A;border-bottom:2px solid #D4AF37;padding-bottom:10px;margin-top:0">New Booking Inquiry</h2>' +
    '<table style="width:100%;border-collapse:collapse;table-layout:fixed">' + table + '</table>' +
    '<div style="margin-top:24px;padding-top:15px;border-top:1px dashed #deded0;color:#540513"><strong>Message / Details:</strong></div>' +
    '<div style="background:white;padding:15px;border-left:4px solid #D4AF37;color:#444;overflow-wrap:anywhere">' +
    escapeHtml(booking.message).replaceAll('\n','<br>') + '</div></div>'
  return [subject, text, html]
}
