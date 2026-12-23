# Prabavathi · The South Indian Model

[Public portfolio](https://thesouthindianmodel.netlify.app/) · [Studio sign-in](https://thesouthindianmodel.netlify.app/admin)

The public website uses React, Vite, Tailwind CSS and Framer Motion. A Netlify Function handles admin sessions, booking requests, media and analytics. Netlify Blobs stores data across deployments. Resend delivers login codes and booking notifications.

## Netlify setup

1. Use the existing Netlify project connected to this repository. The build command, Node version, publish directory and function path are in `netlify.toml`.
2. Under **Project configuration → Environment variables**, set the following for **Functions** in the production context. Use a private inbox. **Everyone who can read that inbox can sign in as admin.** Keep the key out of source control and browser variables.
   - `RESEND_API_KEY` is a Resend key with permission to send mail.
   - `TO_EMAIL` is the single address that receives booking alerts and one-time codes.
   - `FROM_EMAIL` is optional. The default sender is `onboarding@resend.dev`, which can only send to your Resend account email. To use another recipient, set a sender on your verified domain.
3. Redeploy after changing variables. Open `/admin` over HTTPS, request a code and enter it in the studio. A code lasts 10 minutes, allows five guesses and can be used once. One session is active at a time and lasts four hours. Sign out on shared devices.
4. Check a test request, its inbox notification and the calendar before accepting clients. A saved request stays in the dashboard even if the notification fails. Check Netlify function logs for delivery failures. Preview deployments use a separate shared preview store. Use only test data in previews.

## Managing shoots

- Clients can save looks in the current browser, filter the gallery, zoom, and include saved looks with a request. Clients must supply an email and a mobile number. Local Indian numbers and international numbers with a + prefix are accepted. WhatsApp consent is optional.
- The booking form returns a reference on screen. **Requested** dates remain open. To reserve a full day, go to **Bookings**, choose a confirmation date, set **Confirmed**, and select **Save update**. Dates follow India time. The public calendar marks available dates green, confirmed dates red, manually blocked dates amber and past dates grey. Only green dates can be selected.
- Before updating clients, sign in and open **Settings**. Enter a reply email and mobile number. These values are stored separately from the login inbox and used for private client messages. Preview settings do not carry over to production.
- When a status or date changes, the dashboard prepares a private message. A changed requested date stays open until confirmed. Use **Open WhatsApp draft** to review or edit the message. If no opt-in is recorded, confirm only if the client gave you permission separately. Select **Open WhatsApp chat** and press Send in WhatsApp.
- To enable automatic client email, verify a domain in Resend, set `FROM_EMAIL` to an address on that domain and redeploy. Check that Settings shows automatic email. Resend accepts or rejects each submission. Acceptance does not guarantee inbox delivery. If email is manual or rejected, use **Open email draft**, check the client address and message, then select **Open Gmail** and press Send. Saving an unchanged booking does not resend a message.
- Changing a confirmed request to Cancelled or Declined releases the date. Use **Availability** to block other days or reopen them. Delete old requests from Bookings when no longer needed. Deleting one does not remove previously delivered emails.
- **Media** publishes photos and MP4 reels with a cover image. Use browser-compatible H.264/AAC MP4 up to 15 MiB. Photos are resized and exported to WebP before upload. Choose Gallery, Instagram or Reels to add, edit or delete items, including the original collection. When editing, leave file fields empty to keep the existing files. Instagram tiles link to an optional Instagram post or reel and affect only this website. Removing an original hides it in that section while keeping the source asset in the repository. The [four-page PDF](public/Prabavathi-Portfolio.pdf) is static.
- **Analytics** shows the last 30 days of page loads, photo opens, heart additions, reel opens and download clicks. Counts can include repeat actions. The app sends no analytics events with Do Not Track enabled.

## Local development

Use Node 22.12+ and run `npm ci`. Copy `.env.example` to `.env.local` and supply your own test Resend settings for local email. Keep development on localhost. Never commit secrets or the local data directory.

- `npm run dev` starts Vite with the local Blobs emulator in `.studio/`. Use localhost for the Secure session cookie. Local records stay separate from production.
- `npm test` runs API tests with a temporary Blobs store and a simulated inbox. It sends no mail.
- `npm run lint` and `npm run build` check code and build the frontend. A static file server alone cannot run the booking and admin APIs.
