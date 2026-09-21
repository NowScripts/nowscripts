# Hosted NowDevCard: preview candidate, not production validated

## Hosting inspection

- `render.yaml` describes only a static frontend and disables PR previews.
- Both Vercel configurations build/serve the frontend; neither provisions capture.
- The existing API Dockerfile uses Alpine, has no browser/display runtime, and previously omitted the feature directory from its runtime image. Only the packaging omission is changed.
- No remote viewing, ownership, or public capture service existed. The legacy local router remains locked to development/loopback and is not used by the new page.
- Render web services support WebSockets (https://render.com/docs/websocket). Static hosting does not execute a browser service. Vercel now documents WebSocket Functions (https://vercel.com/docs/functions/websockets); that alone does not provide the sandbox, process lifetime or tmpfs isolation required here. Do not infer suitability from WebSocket support.
- Live provider/project, deployment branch and API hosting could not be verified from repository configuration. No deployment settings are changed by these files.

## Required infrastructure before a preview

1. An existing, authorized Linux container host. Start with one replica, 2 CPUs, 2 GiB RAM and two browser slots; measure memory with real sessions before setting public capacity. Limits and ticket replay protection are in process. Multiple replicas/rolling overlap are unsupported until shared atomic admission, rate limiting and owner routing are implemented.
2. Non-root Chromium with its sandbox enabled, working user namespaces and a reviewed Docker seccomp profile. Extend the Docker default with the user-namespace permissions described at https://playwright.dev/docs/docker. Do not use `--no-sandbox`, privileged containers or an unconfined seccomp profile. The startup probe must pass on the actual host.
3. `/sessions` on tmpfs with no swap, backups, snapshots or core dumps. All per-capture HOME/TMPDIR/profile files live here and are removed after the browser process group exits. `/tmp` and `/dev/shm` must also be ephemeral. Disable host swap/core dumps for this workload; a tmpfs mount alone does not prove absence of host-level persistence.
4. A private HTTP CONNECT proxy permitting only public HTTPS destinations on port 443. It must resolve and pin public IPs for every connection, rejecting loopback/private/link-local/metadata/reserved IPv4 and IPv6 destinations, DNS rebinding and connections back to application/capture infrastructure. The container network must deny all direct egress except this proxy, including UDP/QUIC, IPv6 bypasses and direct DNS. No credentials are sent to the proxy. This is a required external control, not supplied by the application. Permit ServiceNow, CAPTCHA and the account's real SSO identity provider; validate their assets and popup redirects without bypassing challenges.
5. TLS reverse proxy for `https://<capture-preview-host>` with WebSocket Upgrade passthrough on `/nowdev-stream/`, at least a 9-minute connection timeout, and edge handshake/request rate limits. Disable payload/header/query logging, session replay, tracing and recording. Only public port 443; never expose Playwright/CDP, X11, raw Chromium or the egress proxy. `/healthz` reports startup readiness, not a validated login.
6. Existing NowScripts preview API and frontend deployments and their normal authentication configuration. Do not create or change a database for this feature. Set `VITE_API_URL` to the preview HTTPS API using the existing frontend build process.

Use `compose.yaml` as a container-host preview template, after providing the required isolated network and seccomp profile. It deliberately cannot silently deploy without these dependencies. It does not purchase a service or modify `render.yaml`, Vercel projects, domains or production branches. A managed provider must confirm equivalent controls before adapting this template.

## Configuration

Set on both the existing preview API and dedicated capture service:

- `NOWDEV_CAPTURE_SECRET`: independent random secret, at least 32 characters, delivered through the provider's secret store. Never reuse `JWT_SECRET`, put it in `VITE_*`, commit it or pass it to a browser worker.
- `NOWDEV_CAPTURE_ORIGINS`: comma-separated exact HTTPS frontend origins, without trailing slashes. No wildcard previews. For production use `https://nowscripts.in,https://www.nowscripts.in` only after validation.

Set on the API only: `NOWDEV_CAPTURE_URL=https://<capture-preview-host>`.
Set on capture only: `NOWDEV_EGRESS_PROXY=http://<private-proxy>:<port>` and optionally `NOWDEV_MAX_SESSIONS=2`.
The compose launcher also requires `NOWDEV_SECCOMP_PROFILE` and `NOWDEV_EGRESS_NETWORK`.

Unconfigured APIs return 503 for tickets and the page explains that hosted capture is unavailable. The main authentication middleware, token-refresh interceptor, UI navigation and database settings are unchanged. API deployment must include `nowdev-card` next to `dist` (the existing Dockerfile now does).

## Protocol and lifecycle

`POST /api/nowdev-card/hosted/ticket` uses the existing NowScripts bearer authentication. It issues a 60-second, one-use, origin-bound ticket for the capture audience. Only that ticket reaches the capture host, in the Socket.IO authentication message over TLS, never in a URL. The NowScripts access/refresh tokens stay with the existing API.

An authenticated socket owns all its actions; no client-supplied owner/job ID controls access. One socket and one active capture per user; global capacity two by default. Admission is atomic within the single replica. Three starts/user/hour, connection and ticket limits, per-action bounds, bounded request bodies and worker queues apply. A socket lease lasts eight minutes; reconnect obtains a new ticket. Captures finish at six minutes, disconnected browsers stop collecting after 15 seconds, and an independent seven-minute watchdog kills the entire worker/Chromium process group if graceful shutdown hangs.

Each capture launches a new browser process and non-persistent context in a distinct memory-only directory. Workers receive no app/database secrets and have stdout/stderr disabled. Live JPEG frames exist only in transit/memory; no screenshot files, videos, traces, HARs, storage state or recordings are created. Input goes straight to the active page, never an email/password capture API. Browser pages may use in-memory/transient profile cookies for login; these are never exported and are destroyed on cleanup. Host-level logging and persistence still require the controls above.

The view supports clicks, dragging, keyboard text/control keys, scrolling and SSO popup selection. CAPTCHA/MFA remain manual. Device-bound passkeys, smartcards, client certificates, native dialogs, device compliance and some enterprise SSO policies may not work through streamed web content. No bypass or successful-login claim is made for these cases.

The existing collector/parser/greeting reader and card/PNG renderer are reused. The UI and service both reject success without usable statistics, including preserving valid zeros. Cancellation clears captured data; interruption/timeouts retain already collected statistics as partial results where the runner can finish. Results stay only in service memory for five minutes after cleanup, are recoverable by the same authenticated owner, and are never written to the app database. Reconnect after that window requires a fresh capture. Leaving the page requests cancellation; transport failure falls back to disconnect/absolute deadlines.

## Validation and release gate

Run the feature mocks: `cd server && npm run nowdev-card:test`.
Run hosted frontend tests: `cd client && npx vitest run src/features/nowdev-card/hostedCapture.test.ts`.
Build the existing frontend and API using their existing commands. Record any unrelated baseline build failures separately.

Before calling this production-ready, record the preview frontend/API/capture URLs, commit and host controls, then verify:

- Two different NowScripts users cannot view, control, reconnect to or cancel each other's sessions. Third concurrent browser is denied; ticket reuse/expiry, invalid origin, user limits and anonymous connections fail.
- ServiceNow login is visible and interactive over hosted WSS from an ordinary browser with no localhost or extension. The owner manually completes password login, the real MFA challenge, CAPTCHA if presented and a real company SSO redirect/popup. Never fabricate a CAPTCHA or MFA success from fixtures. Owner must supply credentials privately in the hosted browser, not chat or logs.
- Real dashboard totals and Unicode account name match the source; preview and downloaded PNG match. Partial/no-result captures are labelled correctly. Zero stays zero; unavailable stays a dash.
- Disconnect/reconnect, cancel during launch, timeouts, closed SSO tabs, process crashes, service shutdown and concurrent captures clean up browser processes and tmpfs directories. A worker that hangs is killed by the watchdog.
- Proxy/network attempts to metadata/private IPv4/IPv6 and DNS rebinding fail. Chromium sandbox probe passes; disk/observability checks find no credentials, cookies, payloads or recordings. Test disk/host policy without collecting real secrets.

Mocks and local fixtures are not evidence of hosted MFA compatibility. This workspace currently has no validated preview URL or hosted login evidence.

Production action after all gates pass: have the owner deploy the reviewed revision to the existing API and frontend through their current production pipeline, configure the approved capture service and exact production origins, and verify WSS/login/cancellation on `nowscripts.in`. Do not automatically merge into main or change the production deployment branch. Keep the capture URL unset (503) until infrastructure is ready; removing it disables new tickets during rollback. Drain/cancel sessions before replacing the single capture replica.
