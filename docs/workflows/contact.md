# Contact form setup

Set up a contact form that forwards messages to the site owner's email using Cloudflare Workers and Turnstile.

## Prerequisites

- Site deployed to Cloudflare Workers (`/anglesite:deploy` completed)
- Custom domain configured (`SITE_DOMAIN` in `.site-config`)

## What gets created

- `/contact` page — form with name, email, and message fields
- `/contact/thanks` — confirmation page shown after submission
- Cloudflare Worker — receives submissions, validates, and forwards via email
- Turnstile widget — spam protection (no CAPTCHAs)

## Configuration

These values are saved to `.site-config` during setup:

| Key | Purpose |
|---|---|
| `TURNSTILE_SITE_KEY` | Turnstile widget public key |
| `CONTACT_WORKER_URL` | Deployed Worker endpoint URL (also add it to `form-action` in `public/_headers`) |

Plain variables in `worker/wrangler.toml` (`[vars]`):

| Variable | Purpose |
|---|---|
| `SITE_DOMAIN` | From address domain and allowed CORS origin |
| `SITE_NAME` | Display name on the From address |

Secrets stored in Cloudflare (not in code). Set with `npx wrangler secret put <NAME> --config worker/wrangler.toml`:

| Secret | Purpose |
|---|---|
| `TURNSTILE_SECRET_KEY` | Server-side Turnstile verification |
| `CONTACT_EMAIL` | Destination email. Must be a verified [Email Routing destination address](https://developers.cloudflare.com/email-service/configuration/email-routing-addresses/#destination-addresses) |

Deploy the Worker with an explicit config path. Without `--config`, Wrangler picks up the site's own redirected config and deploys the site Worker instead:

```bash
npx wrangler deploy --config worker/wrangler.toml
```

## How it works

1. Visitor fills out the form on `/contact`
2. Turnstile verifies the visitor is human (no interaction needed most of the time)
3. Form submits to the Cloudflare Worker
4. Worker validates input, verifies Turnstile token, checks rate limit
5. Worker sends the email with the Cloudflare Email Service [`send_email` binding](https://developers.cloudflare.com/email-service/configuration/send-bindings/). From is `contact@SITE_DOMAIN`; Reply-To is the visitor
6. Visitor is redirected (303) to `/contact/thanks/`

If something fails, a plain HTML form post is redirected (303) to an error page, not shown raw JSON. A JSON (`fetch`) caller still gets JSON with the HTTP status.

| Failure | HTTP status (JSON) | Page |
|---|---|---|
| Missing or bad name, email or message | 400 | `/contact/error/invalid/` |
| Turnstile token missing or rejected | 400 / 403 | `/contact/error/verification/` |
| More than 3 posts a minute from one IP | 429 | `/contact/error/rate-limit/` |
| Email send failed | 500 | `/contact/error/send/` |

The rate limit uses the [Workers Rate Limiting binding](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) (`RATE_LIMITER` in `worker/wrangler.toml`, namespace `2001`). Its count is shared by all Worker instances in one Cloudflare location, but it is approximate and counted per location. If the binding is missing, the Worker falls back to a per-instance in-memory limit of 1 post a minute. If the limiter fails, the Worker lets the post through and Turnstile still checks it.

The Worker redirects only to the site's own origin (`https://SITE_DOMAIN` or `https://www.SITE_DOMAIN`). A post from any other origin, such as a preview host, goes to the production site.

No data is stored unless the optional `SUBMISSIONS` KV binding is set — messages are forwarded and discarded.

### Email sending requirements

- [Email Routing](https://developers.cloudflare.com/email-service/get-started/route-emails/) must be on for the From domain. It adds MX, SPF and DKIM records for that domain. To keep existing mail (for example iCloud on the apex domain), turn it on for the site's subdomain only.
- Sending to a [verified destination address](https://developers.cloudflare.com/email-service/platform/pricing/) is free on all Workers plans. Sending to other addresses needs Workers Paid.
- MailChannels no longer gives free sending to Workers (ended 2024-08-31). Do not use it.

## Customization

- Edit `src/pages/contact.astro` to change the form fields or layout
- Edit `src/pages/contact/thanks.astro` to customize the confirmation message
- Edit `src/pages/contact/error/[reason].astro` to change the error pages
- The Worker source is in `worker/contact-worker.js` if you need to modify the backend logic
