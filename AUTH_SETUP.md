# Authentication, Google Sign-In and Confirmation Email Setup

This document covers everything that must be configured **outside the repository** for
email sign-up and Google Sign-In to work in production, plus how to verify the result.

The code side of these flows is already implemented. Nothing here is optional: the
symptoms described at the end of this file are all caused by missing configuration, not
by missing code.

---

## 1. How the flows work

### Email sign-up

```
POST /api/auth/register
  -> validate the request
  -> create the account with isVerified: false
  -> store a 6-digit single-use confirmation code (10 minute expiry)
  -> send the code by email
  -> 201 { verificationRequired: true }        email delivered
     503 { code: "EMAIL_DELIVERY_FAILED" }    account kept, waiting for confirmation
     409 { code: "ACCOUNT_EXISTS_PENDING" }   the address already has an unconfirmed account
```

The account is **not usable** until `POST /api/auth/verify-email` succeeds. If delivery
fails the account is deliberately kept as unconfirmed rather than deleted, so the same
address can recover through `POST /api/auth/resend-verification` without creating a
second account and without ever overwriting the password from an unauthenticated retry.

### Google Sign-In

```
frontend: Google Identity Services button -> ID token (JWT)
POST /api/auth/google/direct { credential }
  -> verify the ID token against GOOGLE_CLIENT_ID (audience check, signature, expiry)
  -> reject unless the token says email_verified === true
  -> find or create the account, then issue the normal access/refresh tokens
```

The ID token is **verified server-side**. The decoded token is never trusted on its own,
and only the *client* ID is involved — the ID token flow needs no client secret.
`POST /api/auth/google/direct` answers `503 GOOGLE_NOT_CONFIGURED` when
`GOOGLE_CLIENT_ID` is unset, rather than verifying against a placeholder.

---

## 2. Environment variables

### Frontend (`client/`) — **build-time**

Vite inlines `VITE_*` values into the bundle when the frontend is built. They are not
read at runtime, so changing one requires a **new build and redeploy**.

| Variable | Example value (placeholder) | Notes |
| --- | --- | --- |
| `VITE_API_URL` | `https://api.nowscripts.in` | Required. The app refuses to start without it. No trailing slash. |
| `VITE_GOOGLE_CLIENT_ID` | `123456789012-xxxxxxxxxxxxxxxx.apps.googleusercontent.com` | Google OAuth **Web application** client ID. Leave unset and the Google button stays visible but disabled. |

### Backend (`server/`) — **runtime**

| Variable | Example value (placeholder) | Notes |
| --- | --- | --- |
| `NODE_ENV` | `production` | In production the server refuses to start if any `SMTP_*` value below is missing. |
| `GOOGLE_CLIENT_ID` | `123456789012-xxxxxxxxxxxxxxxx.apps.googleusercontent.com` | Must be **the same** client ID as `VITE_GOOGLE_CLIENT_ID`. Used as the expected token audience. |
| `SMTP_HOST` | `smtp.resend.com` | Mail provider SMTP host. |
| `SMTP_PORT` | `465` | `465` = implicit TLS, `587` = STARTTLS. |
| `SMTP_USER` | `resend` | Provider SMTP username. |
| `SMTP_PASS` | `re_xxxxxxxxxxxxxxxxxxxx` | Provider API key / SMTP password. **Server-only secret.** |
| `SMTP_FROM` | `NowScripts <no-reply@yourdomain.com>` | Must be on a domain verified with the provider. |
| `MAIL_TIMEOUT_MS` | `15000` | Hard ceiling for one delivery attempt. Defaults to `15000`. Keep it below the frontend's 25s request timeout. |
| `CLIENT_URL` | `https://nowscripts.in` | Used for CORS and links in emails. |

Copy the templates to get started:

```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

`.env` files are git-ignored. **Never commit real credentials.**

---

## 3. Google Cloud Console actions (manual)

Console: <https://console.cloud.google.com/apis/credentials>

1. **Create the OAuth client** — *Create credentials* → *OAuth client ID* →
   Application type: **Web application**.
   Do **not** use an API key (Browsers) or a service-account credential.
2. **Authorized JavaScript origins** — add the origins that serve the frontend:

   | Origin | Required? |
   | --- | --- |
   | `https://nowscripts.in` | Yes |
   | `https://www.nowscripts.in` | Only if the app is also served from the `www` host. The backend already allows it. |
   | `https://nowscripts.vercel.app` | Only if the Vercel deployment is still in use. The backend already allows it. |
   | `http://localhost:5173` | For local development only. |

   Origins are scheme + host + port only — **no trailing slash, no path**.
3. **Authorized redirect URIs** — not needed for this flow. Sign-in uses the ID token
   (button / One Tap), not a redirect-based OAuth flow. Add nothing here.
4. **OAuth consent screen** — must be configured and published (or the Google account
   must be added as a test user) or the button will fail for other people.
5. Put the generated client ID in **both** places:
   - frontend build env `VITE_GOOGLE_CLIENT_ID`
   - backend env `GOOGLE_CLIENT_ID`

   If those two differ, sign-in fails with `401 GOOGLE_VERIFICATION_FAILED` because the
   token audience will not match.

---

## 4. Email provider actions (manual)

1. **Verify the sending domain** with the provider and publish its SPF and DKIM records.
   Until the domain is verified, sends are rejected and users never receive a code.
2. **Check the sender address** in `SMTP_FROM` belongs to that verified domain. A
   `resend.dev` sandbox sender can only deliver to the account owner's own address.
3. **Confirm outbound SMTP is reachable from the backend host.** This is the most common
   cause of confirmation emails that never arrive:

   ```bash
   # from the machine or container running the API
   node -e "const s=require('net').connect(465,'smtp.resend.com',()=>{console.log('reachable');s.end()});s.on('error',e=>console.log('BLOCKED',e.code));s.setTimeout(8000,()=>{console.log('TIMEOUT');s.destroy()})"
   ```

   A `TIMEOUT` or `BLOCKED` result means the host's firewall blocks the port. Either use
   a port the host allows (commonly `587`) or switch to the provider's HTTPS API.
4. **Check the provider dashboard** for recent sends and rejections — it distinguishes
   "the app never sent" from "the provider refused it".

With `MAIL_TIMEOUT_MS` in place, a blocked or unreachable provider produces a bounded
`503 EMAIL_DELIVERY_FAILED` response within about 15 seconds instead of a request that
hangs until the platform's own timeout.

---

## 5. Redeploy steps

### Frontend (required for Google Sign-In)

`VITE_*` values are baked in at build time, so the frontend **must be rebuilt**:

- **Render** (per `render.yaml`, static service `nowscripts-frontend`):
  *Environment* → add `VITE_GOOGLE_CLIENT_ID` → *Manual Deploy* → **Clear build cache &
  deploy** (a cached build can reuse the old bundle).
- **Vercel** (per `client/vercel.json`):
  *Settings* → *Environment Variables* → add `VITE_GOOGLE_CLIENT_ID` for
  **Production** (and Preview if wanted) → *Deployments* → **Redeploy** with
  *Use existing build cache* **unchecked**.

After deploying, confirm the value reached the browser:

```bash
curl -s https://nowscripts.in/assets/$(curl -s https://nowscripts.in/ \
  | grep -o 'assets/index-[^"]*\.js' | head -1) | grep -o 'apps\.googleusercontent\.com'
```

A match means the client ID is in the shipped bundle. No match means the variable was
still missing at build time.

### Backend (required for Google verification and mail settings)

Backend variables are read at runtime, so a **restart/redeploy is enough** — no rebuild
is required. The server logs its effective configuration at boot (host, port, sender and
whether each integration is configured; never credentials):

```json
{"event":"config.mail","configured":true,"host":"smtp.resend.com","port":465,"secure":true}
{"event":"config.google_client_id","configured":true}
```

If `config.google_client_id` logs `"configured":false`, the Google button on the site
will be disabled and `POST /auth/google/direct` will answer `503 GOOGLE_NOT_CONFIGURED`
until the variable is set and the backend restarted.

---

## 6. Production verification checklist

Run through this on the deployed site.

**Google Sign-In**

- [ ] The "Continue with Google" button is visible under the divider on **both** the
      Login and Create Account screens (it is intentionally never hidden).
- [ ] Clicking it opens the Google account chooser without a console error such as
      `The given client ID is not found.`
- [ ] In DevTools → Network there is no request carrying `client_id=missing-client-id`,
      and no `403` from `accounts.google.com/gsi/status` or `/gsi/button`.
- [ ] No console warning `Provided button width is invalid: 100%`.
- [ ] The button fits its container at 320px, 375px and 400px viewport widths and on
      desktop, without overflowing the modal.
- [ ] Signing in with a Google account creates or signs in the account and redirects to
      `/dashboard` (or `/admin/dashboard` for an admin).
- [ ] Signing in again with the same Google account reuses the same account.

**Google button sizing (no browser needed)**

`GoogleAuthButton` measures its own container and clamps the result to Google's
200–400px range. Inside the auth modal the container is
`viewport − 32px (modal gutter) − 64px (card padding)`, capped at 420px by the card:

| Viewport | Container | Button width |
| --- | --- | --- |
| 320px | 224px | 224px |
| 375px | 279px | 279px |
| 400px | 304px | 304px |
| ≥ 452px (desktop) | 356px | 356px |

At 320px the width still clears Google's 200px minimum, so the button fits without
overflow across the whole supported range. Below roughly a 296px viewport Google's own
200px minimum exceeds the available space — that is a hard limit of the library, not of
this layout.

**Email sign-up**

- [ ] Submitting the form returns promptly; the Create Account button stops spinning.
- [ ] The confirmation code email arrives, and its code confirms the account
      (`POST /auth/verify-email`), after which login succeeds.
- [ ] If the mail provider is unreachable, the form shows an explicit error and offers
      **Resend confirmation code** — it never spins forever and never claims an email
      was sent.
- [ ] Submitting the same address again while it is unconfirmed returns
      `409 ACCOUNT_EXISTS_PENDING` and offers a resend — it does not create a second
      account.
- [ ] An old confirmation code stops working after it is used once, and after 10 minutes.
- [ ] `POST /auth/resend-verification` returns the same message for a registered and an
      unregistered address.

**Logs**

- [ ] Every API response carries an `X-Request-Id` header, and server logs include the
      same `requestId`.
- [ ] No log line contains a password, OTP code, JWT or SMTP credential.

---

## 7. Symptom → cause map

| Symptom | Cause | Fix |
| --- | --- | --- |
| `client_id=missing-client-id`; `The given client ID is not found.`; `403` on `/gsi/status` | `VITE_GOOGLE_CLIENT_ID` was absent at frontend build time (the old code fell back to a placeholder). Confirmed: `render.yaml` passes no build-time variables and `client/.env` is empty. | §2 + §5 frontend: set the variable in the build environment and redeploy. |
| `Provided button width is invalid: 100%` | The Google button was given a percentage width; the library accepts only a pixel value between 200 and 400. | Fixed in code (`GoogleAuthButton` measures its container and clamps to 200–400). |
| "We could not send the confirmation email." | The mail provider rejected or could not be reached from the backend host. The code now reports the reason as a sanitized `providerCode` in the server logs. | §4, then check `mail.delivery_failed` log entries. |
| Create Account spins forever | Previously an unbounded SMTP wait. Now bounded by `MAIL_TIMEOUT_MS` (15s) server-side and a 25s client timeout, and the spinner always clears. | §2 `MAIL_TIMEOUT_MS`, §4 outbound connectivity. |
| `503 GOOGLE_NOT_CONFIGURED` from the API | `GOOGLE_CLIENT_ID` is unset on the backend. Confirmed: it is absent from `server/.env`. | §2 + §5 backend: set it to the same value as the frontend and restart. |
