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

- Clients can save looks in the current browser, filter the gallery, zoom, and include saved looks with a request. The WhatsApp link opens a draft for the visitor to send. WhatsApp messages do not create database bookings.
- The booking form returns a reference on screen. **Requested** dates remain open. To reserve a full day, go to **Bookings**, choose a confirmation date, set **Confirmed**, and select **Update**. Dates follow India time. The public calendar marks available dates green, confirmed dates red, manually blocked dates amber and past dates grey. Only green dates can be selected. Send the decision to the client using the email or phone link. Status changes do not automatically message clients.
- Changing a confirmed request to Cancelled or Declined releases the date. Use **Availability** to block other days or reopen them. Delete old requests from Bookings when no longer needed. Deleting one does not remove previously delivered emails.
- **Media** publishes photos and MP4 reels with a cover image. Use browser-compatible H.264/AAC MP4 up to 15 MiB. Photos are resized and exported to WebP before upload. Choose Gallery, Instagram or Reels to add, edit or delete items, including the original collection. When editing, leave file fields empty to keep the existing files. Instagram tiles link to an optional Instagram post or reel and affect only this website. Removing an original hides it in that section while keeping the source asset in the repository. The [four-page PDF](public/Prabavathi-Portfolio.pdf) is static.
- **Analytics** shows the last 30 days of page loads, photo opens, heart additions, reel opens and download and WhatsApp clicks. Counts can include repeat actions. The app sends no analytics events with Do Not Track enabled.

## Local development

Use Node 22.12+ and run `npm ci`. Copy `.env.example` to `.env.local` and supply your own test Resend settings for local email. Keep development on localhost. Never commit secrets or the local data directory.

- `npm run dev` starts Vite with the local Blobs emulator in `.studio/`. Use localhost for the Secure session cookie. Local records stay separate from production.
- `npm test` runs API tests with a temporary Blobs store and a simulated inbox. It sends no mail.
- `npm run lint` and `npm run build` check code and build the frontend. A static file server alone cannot run the booking and admin APIs.
