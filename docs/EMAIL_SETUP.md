# Almost Formal email setup

The live API runs on **Cloudflare Workers**. Its production email path uses Resend over HTTPS. The local Node API also supports Gmail or another SMTP server. The admin Settings page reports production email configuration and has a test button that sends only to the configured store inbox.

## Live store (Cloudflare)

1. Verify `almostformal.shop` as a sending domain in Resend. Add the DNS records Resend provides in the domain's DNS manager and wait for verification.
2. Create a Resend API key. In Cloudflare Dashboard, open **Workers & Pages → almost-formal-api-production → Settings → Variables and Secrets**. Add `RESEND_API_KEY` as a secret, `EMAIL_FROM` as a verified sender such as `Almost Formal <orders@almostformal.shop>`, and `STORE_NOTIFICATION_EMAIL` as the inbox that should receive order and contact notifications. The store inbox is currently `almostformal@gmail.com`; the API key is still needed. The latter two values can be ordinary variables, though secrets are also accepted. Do not put the API key in Git or in the browser admin form.
3. Deploy the Worker after saving the variables. In **Admin → Settings → Transactional email**, confirm the status says **Configured**, then use **Send test to store inbox** and check the inbox and spam folder. Place a controlled test order only after the sender and recipient have been confirmed.

CLI alternative for the key: `npx wrangler secret put RESEND_API_KEY --env production` from `apps/api-worker`. The two non-secret values can be added to the production Worker settings in the dashboard. The production Wrangler config currently defines `EMAIL_FROM`; update that value to your verified sender when it differs.

## Local Node SMTP / Gmail

Copy `.env.example` to `.env` locally, then set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_USER` to the sending Gmail address, `SMTP_PASSWORD` to a Google App Password, `SMTP_FROM` to a sender using that account, and `STORE_NOTIFICATION_EMAIL` to the receiving inbox. Enable 2-Step Verification on the Google Account before creating an App Password. Run `npm run smtp:test` and confirm receipt. Never use the normal Google password or commit `.env`.

## If hosting a Node API on Google Cloud Run

The live Almost Formal API is **not** hosted on Google Cloud Run. If you move the Node API there, open **Google Cloud Console → Cloud Run → your service → Edit & deploy new revision → Container(s) → Variables & Secrets**. Add non-secret SMTP settings as environment variables and keep `SMTP_PASSWORD` in **Secret Manager**, exposed to the service as a secret-backed environment variable. Deploy the revision, then run the email test against that service. Adding these values to Google Cloud Console does not configure the current Cloudflare Worker.

The Settings page intentionally shows status and a test action, not credential fields. SMTP credentials belong in the server environment; the live Worker uses the HTTPS provider configuration above.
