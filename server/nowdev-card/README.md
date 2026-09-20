# NowDevCard capture in the NowScripts backend

Capture now belongs to the existing backend. There is no second HTTP server,
helper process, port selector or Connect button. The frontend reads the normal
`client/src/baseUrl.ts` setting and connects to `/api/nowdev-card` on that backend.
The page, capture state, card preview and canvas PNG renderer remain in `client`.

## Local operation

Use the normal frontend and backend commands. If they are already running, do
not launch duplicates. The migrated backend code must be loaded on the next
user-controlled start; the migration itself does not start or restart servers.

The migration carries the already installed pinned Playwright packages from the
old helper into `server/node_modules`, without reinstalling unrelated packages.
On a fresh checkout, install the server dependencies normally. Chromium is a
one-time prerequisite and can be installed from the server directory with:

```powershell
Set-Location D:\nowscripts\server
npm run nowdev-card:install-browser
```

Start the backend using the project's normal `npm run dev` command when you are
ready to start it. Leave existing database settings unchanged. Its existing
startup logic can re-seed company/job records when configured with a local
MongoDB URI; this feature does not alter or invoke that startup routine itself.

Open `http://localhost:5173/nowdev-card` or
`http://127.0.0.1:5173/nowdev-card` with the normal frontend running. Wait for Ready,
enter your own learning account details and consent, then start capture. Complete
MFA/SSO in the separate ServiceNow browser. Open dashboard and Cancel controls
remain available. Partial results and missing names are clearly labeled; zero
values remain zero. A captured card can be downloaded as a canvas-rendered PNG.

## Backend integration

`server/src/app.ts` mounts `nowdev-card/router.cjs` before shared parsers,
sanitizers and request logging so credentials are neither transformed nor logged.
The handler uses the same HTTP listener; it never calls `listen()`.
Each browser capture runs in an isolated worker thread in that backend process,
so disabling Playwright debug output does not change other backend features.
CommonJS modules work in both `src/app.ts` and compiled `dist/app.js` without
changing the TypeScript configuration or backend start scripts. Include the
`server/nowdev-card` directory along with `dist` in any built local distribution.

Routes under `/api/nowdev-card`:

- `GET /config`: temporary in-memory process token
- `POST /start`: consented capture
- `GET /jobs/:id`: status and normalized result
- `POST /jobs/:id/dashboard`: request dashboard navigation
- `POST /jobs/:id/cancel`: close capture and clear details

Capture is enabled only with the existing development flag and outside
`NODE_ENV=production`. Every endpoint, including config and preflight, requires
an exact allowed local frontend Origin, exact loopback Host with the listener's
port, and a direct loopback socket. Forwarded headers do not grant access. All
job endpoints also require the capture token, separate from NowScripts login.
Other routes retain their original authentication and CORS behavior.

Only exact `https://signon.servicenow.com` pages receive automatic credentials.
Other providers and MFA/CAPTCHA remain manual. Collection is restricted to
successful JSON fetch/XHR responses from `https://learning.servicenow.com/api/`.
The parser retains normalized achievement values only. The greeting is read
through the component's open shadow root, with visible headings as a fallback,
before closing the temporary browser. Passwords and tokens stay in memory;
credentials clear on use, cancellation and failure. No authenticated browser
state, screenshots, HAR files or traces are exported. JavaScript cannot guarantee
secure memory erasure. Navigation cancellation remains best-effort.

## Offline checks

```powershell
Set-Location D:\nowscripts\server
npm run nowdev-card:test
```

This uses fake runners, temporary loopback listeners and local fixtures. It does
not import the main backend, access its database, launch Chromium, or use a real
ServiceNow account. The real Chromium greeting test is disabled by default.

Frontend mock tests run in-process from the repository root:

```powershell
node -e "const fs = require('node:fs'); const ts = require('./client/node_modules/typescript'); const load = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText, filename); require.extensions['.ts'] = load; require.extensions['.tsx'] = load; require('./client/src/features/nowdev-card/nowdevCard.test.ts');"
```

The migration was checked with 21 backend mock tests and 14 frontend mock tests.
Real login, current ServiceNow markup/API responses, MFA/SSO and actual PNG
appearance still need live validation. Browser capture still requires an
interactive desktop: moving it into Express does not make it a public hosted
multi-user login service. Public/production capture remains disabled.
