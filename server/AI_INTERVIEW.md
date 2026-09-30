# AI Interview implementation and operations

## What changed

The existing `/ai-interview` page and its six components now provide module/duration/difficulty setup, an explicit device check, editable browser transcription, optional camera preview, a timed question workspace, and a persisted question-by-question report. The scripted conversation, invented fallback answers, immediate permissions, and ungrounded score-based evaluation endpoint were removed.

Reused: authentication and admin guards, authenticated Axios and token refresh, existing MongoDB connection, Mongoose, Sarvam SDK/provider account, browser SpeechRecognition and speechSynthesis, NowScripts component colours and typography. The original interview flow added no runtime packages; the admin PDF importer below adds PDF.js. Database settings, auth behavior, global CSS, and NowDevCard files are unchanged.

The homepage's eight learning-area titles now come from `interviewCatalog.ts`; the interview uses that same source. Existing learning/roadmap path identifiers are reused. The homepage previously had titles only; `app-engine-studio` supplies an identifier for its existing App Engine Studio area. Homepage appearance is preserved.

## Content needed before interviews are available

### Admin question management

Open **Admin → Content → Interview Prep**, at `/admin/interviews`, using a normal Admin or Super Admin login. Use **Import questions** to select a reviewed JSON file or text-based PDF. The page uses the existing authenticated Axios client; no token copying is needed.

- JSON uses `{ "reviewRequired": false, "questions": [...] }`, with up to 200 entries per import. The on-page template lists every field. Invalid entries are flagged individually; missing reference answers are never generated.
- PDFs use `Q:`/`A:` or `Question:`/`Answer:` labels on separate lines. Extraction is page-based; continuation pages, unassigned text and low-text pages require manual correction using the displayed source pages. Other layouts can be transcribed with **Add draft**. Keep the original document for comparison.
- Imports stay local until saved. Fill module, difficulty, topic, reference answer, required/optional points, misconceptions, estimated seconds, stable question ID, revision version and source/page. The existing bank contract requires complete valid metadata before a draft can be saved. Unsaved entries are lost when leaving the page; they are never stored in browser persistent storage.
- Select entries and **Save selected drafts**. Each entry reports success or failure; successful drafts remain saved if another entry fails. Review the saved content, tick its review checkbox, then **Publish selected revisions → Confirm publication**. Editing invalidates the review confirmation. Publication compares the saved timestamp atomically to reject concurrent changes.
- Published content is read-only. **Create corrected version** copies the question into a local draft with an empty version that the editor must supply. Reusing the published version with different content is rejected. Previously started interviews retain their original references.
- Published revisions enter the existing catalogue and question selection at `/ai-interview`; reload the interview setup to refresh availability. Reference answers and evaluation criteria remain restricted to bank admins and server-side evaluation.

`POST /api/ai/interview/bank/import-pdf?name=source.pdf` accepts raw `application/pdf`, authenticates and checks the admin role before consuming bytes, and only extracts candidates—it performs no database writes. It rejects files above 20 MB, documents above 100 pages, encrypted documents (including empty user passwords), unusable/scanned text and unsupported/malformed PDFs. Mixed pages produce review warnings; no OCR or AI extraction is used. This route is mounted before the shared JSON parsers/sanitizers. All existing bank endpoints retain authentication and admin authorization.

Deployment is Node 20 Alpine with no Python runtime. The added direct dependency is pinned `pdfjs-dist@4.8.69` (Node >=18); text extraction works without its optional native canvas packages. The lockfile includes those optional transitive packages. No Docker, OS, database, authentication or provider configuration changed. Extraction runs in one worker per process, with a 30-second timeout, a 128 MB JavaScript heap limit, 1 million extracted characters and 200 candidates maximum. Concurrent uploads receive a retryable 429. Workers are terminated on success, failure, cancellation and timeout. PDF bytes are memory-only: no temporary files are created or retained. Heap limits do not constitute a total process RSS limit; hosting-specific memory/load testing remains necessary.

Sarvam configuration is not required for any management action. The page reports unavailable feedback when the existing catalogue says the evaluator is unconfigured; it does not claim that configured credentials guarantee provider availability.

Focused checks, using only synthetic PDFs and an isolated temporary MongoDB:

```text
cd server
node test/interview-management.cjs
node test/ai-interview.cjs
cd ..
node scripts/test-interview-management.cjs
```

The browser test starts a temporary Vite server at `127.0.0.1:5189`, uses mocked APIs, and checks partial failures, review/publish controls, immutable revisions, admin-only rendering and a 390px mobile viewport. It never sends mutations to Atlas. Real editorial extraction quality, deployed resource limits and a real admin's end-to-end import remain manual checks.

### Optional offline workflow (existing)

No reviewed question PDF or bank with source versions, page provenance and review approval was found in the repository. Existing interview-prep markdown/seed questions are not silently promoted. The unrelated SQL PDF is not an interview source. No production database was inspected or populated.

Supply a text-based PDF containing reviewed question/answer pairs, plus an editor who can verify the extracted pairs and assign catalogue module IDs, topics, difficulty, required/optional points, known misconceptions and time estimates.

Offline preparation, on a workstation rather than Render:

```text
python -m pip install pypdf
python scripts/prepare-interview-pdf.py reviewed.pdf review.json
```

The optional `pypdf` dependency is used only by this offline tool. Inputs are bounded to 20 MB/100 pages. Explicit `Question:`/`Answer:` or `Q:`/`A:` pairs on one page become draft candidates. All extracted pages remain available for manual pairing and checking continuation pages. Scanned, encrypted and oversized files fail clearly; no OCR is installed. PDFs with partial or poor extraction require manual transcription/review. Extraction is never a publication decision.

In `review.json`, fill every question's stable `questionId`, content `version`, `moduleId`, topic, difficulty (`Beginner`, `Medium`, `Hard`), question, reference answer, required/optional points, misconceptions, estimated seconds (30–600), source document/version and page. IDs must stay stable between revisions. Compare each pair with the original PDF. Keep source metadata and original PDFs in your existing editorial storage; the app stores question text and provenance, not uploaded PDFs.

Set `INTERVIEW_API_URL` to the backend origin and `INTERVIEW_ADMIN_TOKEN` to an existing admin login token in the local environment. Do not put tokens in source files or command arguments.

```text
node scripts/import-interview-bank.cjs review.json draft
```

Admins can inspect drafts through authenticated `GET /api/ai/interview/bank` (latest 200 records) or the review JSON. Edit the JSON and reimport while draft. Once every pair is checked, explicitly change the file's `reviewRequired` to `false`, then:

```text
node scripts/import-interview-bank.cjs review.json publish-reviewed
```

Publishing records the admin and review time. Published revisions cannot be edited; use a new version. Identical imports/publication requests are safe to retry. Preparation files do not contain production-ready synthetic samples. Synthetic content exists only in tests. Publication is sequential, so a failed batch may contain both published records and drafts; retrying the unchanged file resumes safely.

## Provider configuration

Reuse `SARVAM_API_KEY` and set `AI_INTERVIEW_MODEL=sarvam-105b`. AI Interview calls Sarvam Chat Completion V1 directly with a strict JSON schema; it never falls back to another provider. The installed Sarvam SDK is reused. Each attempt has an 18-second abortable deadline, with at most two attempts and SDK retries disabled. Truncated or malformed feedback is rejected by the existing strict validator. The shared provider's hardcoded model is not assumed to be available. This feature uses the existing Sarvam SDK directly for schema-constrained, timed requests, without changing unrelated AI services or their logging.

The existing Sarvam key is reused without printing or modifying it. A single synthetic live evaluation was attempted; it failed after approximately 301 ms and no feedback was accepted. The sanitized check did not retain a provider error category. No new paid provider was added. Without these settings, the UI explains that feedback is unavailable; answers persist and report generation can be retried after configuration.

Evaluation sends the exact saved question, finalized answer and reviewed reference/points to Sarvam. Provider processing and retention follow that account's applicable terms; this implementation does not promise zero retention. Browser recognition may send speech to the browser's provider and is not uniformly supported. NowScripts does not capture, upload or retain audio/video. Camera is preview-only. Typed input works without devices.

## Optional local guest testing

Guest testing is off by default. Add these settings only to your local backend environment (for example `server/.env`, when launching from `server`):

```dotenv
NODE_ENV=development
DEV=true
AI_INTERVIEW_LOCAL_GUEST=true
```

The flag must be exactly `true`. It has no effect unless `NODE_ENV` is exactly `development`; `NODE_ENV=production`, an unspecified environment, or `DEV=false`/`DEV=0` refuse guest access. The normal authenticated flow continues to work. There is no frontend bypass flag and no alternative Sarvam key.

Files changed for guest access only: `server/src/middlewares/aiInterviewAccess.ts`, `server/src/models/AIInterview.ts`, `server/src/routes/aiRoutes.ts`, `server/src/routes/aiInterviewRoutes.ts`, `client/src/pages/ai-interview/interviewApi.ts`, `client/src/pages/ai-interview/AIInterviewWizard.tsx`, `client/src/pages/ai-interview/guestAccess.test.ts`, `server/test/ai-interview-guest.cjs`, and this document. Global authentication, other page guards and admin guards are unchanged.

For a directly connected local frontend, use its existing API setting in `client/.env.local`:

```dotenv
VITE_API_URL=http://localhost:5000
```

Use your backend's actual port if different. Open `http://localhost:5173/ai-interview`. Guest requests must reach the backend directly over loopback with a localhost/loopback Host and, when present, Origin. Remote clients, non-local origins and forwarded client addresses are rejected. Use `localhost` consistently with the existing CORS allowlist; no CORS changes are needed. This mode intentionally does not support tunnels or reverse proxies.

After you choose to start/restart the local processes yourself so they read these settings:

1. Open the interview page in a signed-out browser. It should display **Local guest testing**, with the same setup controls and truthful question/provider availability.
2. Open it in a second independent browser profile or incognito context for another guest. Each receives a new random opaque credential, scoped only to Interview. Ordinary refresh in the same tab restores that guest. Duplicated tabs may copy session storage and therefore represent the same guest; use independent contexts to test isolation.
3. With published questions, create an interview in each context. Their histories must be separate. Requests for the other guest's session ID, drafts, answers or reports return 404.
4. Guest requests to `/api/ai/interview/bank` and other AI APIs return 401. Publishing still requires an actual existing admin login. Sign in normally to verify your existing interview access; guest sessions are never transferred to that account.
5. With `AI_INTERVIEW_LOCAL_GUEST` removed/false, or `NODE_ENV=production`, a new guest cannot be created (403), existing guest credentials cannot access sessions (401), and `/api/ai/interview/access` returns `localGuestEnabled: false`.

The browser stores the opaque credential in session storage, never as a JWT or global login token. MongoDB stores only its SHA-256 hash. Credentials expire after eight hours; each guest's interview documents have the same expiry and a TTL index. Authorization enforces expiry immediately, independently of MongoDB's asynchronous TTL cleanup. Clearing session storage loses access to that guest. No fake users, admins, signed login tokens or fixed guest owner are created.

Without a published bank, interview creation remains unavailable. Without `SARVAM_API_KEY` and `AI_INTERVIEW_MODEL`, evaluation fails honestly and saved answers remain pending. Guest access changes neither requirement. Do not put the flag in deployed production settings. The guest implementation did not change environment values. The later Sarvam migration sets only AI_INTERVIEW_MODEL locally; no manual backend restart was performed.

Automated checks (from `server`):

```text
node --test test/ai-interview.cjs test/ai-interview-guest.cjs
```

These use temporary test databases and synthetic fixtures only. They cover default-off/production refusal, loopback restrictions, distinct guest credentials, ownership on every session endpoint, expiry, denied admin/other-AI access, missing content/provider states, and existing authenticated access. The feature-local Vitest suite also verifies backend approval, guest transport isolation and switching back to the existing authenticated client.

## Persistence, timing and resource limits

New collections: `AIInterviewQuestion` and `AIInterviewSession`, on the existing connection. Their unique indexes enforce one active interview per user and idempotent creation. Ensure the normal Mongoose index creation completes before serving this feature; no seed, wipe, migration to another database or configuration change is required.

Sessions move through ready → in_progress → finalizing → completed, or ready → cancelled. A persisted deadline starts after the question set is prepared. Refresh/reconnect restores ordered question IDs, exact revision IDs, submitted answers, saved drafts and remaining time. Recent history reduces repetition; topic rotation and estimates bound a shuffled, duplicate-free set. Query size is capped at 2,000 eligible revisions and sessions at 30 questions; small banks may finish early. No other module/difficulty is substituted.

Only finalized speech text is debounced into editable drafts; interim hypotheses are not persisted. Submission freezes the corrected answer. At expiry the browser stops media and sends its frozen final text with the finish request. There is a five-second transport allowance for that finalization only. If offline beyond that allowance, only the latest server-saved draft can be evaluated. The timer continues offline; the UI keeps unsaved text available when finalization fails. Reopening an expired session closes it; no continuously running server timer/job is required.

Each report request evaluates at most one question. A persisted 60-second lease prevents duplicate generation; a process restart can be retried after lease expiry. Already saved feedback is reused. Provider calls have an 18-second timeout and at most two attempts, with one concurrent evaluation per process and no unbounded queue. Busy/provider failures produce a retry state, never fabricated feedback. Missing references produce “Unable to evaluate reliably”; unanswered/skipped questions produce “Not answered.”

These limits keep orchestration small but do not promise unlimited concurrency on 0.1 CPU/512 MB. There is no local model, video processing, runtime PDF parsing, vector database or full-session HTTP request. Request bodies are capped at 180 KB before parsing; answers at 12,000 characters. Browser polling is every 12 seconds during interviews. Feedback continues while the report page is open and resumes when reopened.

## Validation

Run from `server`:

```text
node node_modules/typescript/bin/tsc --noEmit --pretty false
node --test test/ai-interview.cjs
```

The isolated MongoDB test server uses its own temporary database, never the configured application database. Tests cover setup combinations, topic balance, duplicate prevention, authentication/ownership on all session actions, draft-only content, publication review, immutable revisions, safe response projections, stable order/deadline, duplicate submissions, exact reference retrieval, missing reference, mock provider failures/retries, report locking, unanswered entries and expiry recovery. SDK mocks verify complete/partial/incorrect/unreliable structured outputs and bounded retries; they do not validate the model's real semantic grading quality.

Run from `client`:

```text
node node_modules/vitest/vitest.mjs run --config src/pages/ai-interview/vitest.config.mts
node node_modules/vite/bin/vite.js build
```

From the repository root:

```text
python -B scripts/test-prepare-interview-pdf.py
node server/test/ai-interview-typecheck.cjs
node scripts/test-interview-browser.cjs
```

The browser check expects a frontend-only Vite instance at `http://127.0.0.1:5187` (override with `INTERVIEW_TEST_ORIGIN`), uses mocked media/API responses and synthetic fixtures, and launches headless Chromium using the existing Playwright install. It does not contact the backend or provider.

The normal client `tsc` is blocked by the existing TS4.9/TS5-syntax mismatch in `@types/d3-dispatch`. The diagnostic script adjusts that single declaration in memory and reports errors only in changed interview files, plus a count of other project errors; it does not modify installed dependencies. A successful Vite build does not replace a full project type-check.

Real microphone/browser-provider recognition, real PDF extraction quality, live Sarvam output, hosting load, and deployed recovery need validation with supplied content and the configured provider. No backend restart, commit, push or deployment was performed.

Recorded checks: server TypeScript passed; four original server suites passed against temporary MongoDB and mocked Gemini; transcript merging test passed; offline PDF preparation test passed with a mocked reader; mocked Chromium flow passed; production Vite build passed. Focused client diagnostics report zero interview-file errors and 29 errors elsewhere after the in-memory compatibility shim. The Vite build also reports an existing unresolved `/grid-pattern.svg` reference.

## Exact changed/new files

- `client/src/components/landing/dark/DarkLandingComponents.tsx`
- `client/src/pages/ai-interview/AIInterviewWizard.tsx`
- `client/src/pages/ai-interview/InterviewSetup.tsx`
- `client/src/pages/ai-interview/HardwareCheck.tsx`
- `client/src/pages/ai-interview/DeviceSetup.tsx`
- `client/src/pages/ai-interview/LiveInterview.tsx`
- `client/src/pages/ai-interview/InterviewReport.tsx`
- `client/src/pages/ai-interview/interviewApi.ts`
- `client/src/pages/ai-interview/useInterviewMedia.ts`
- `client/src/pages/ai-interview/speech.ts`
- `client/src/pages/ai-interview/speech.test.ts`
- `client/src/pages/ai-interview/guestAccess.test.ts`
- `client/src/pages/ai-interview/vitest.config.mts`
- `server/src/app.ts`
- `server/src/routes/aiRoutes.ts`
- `server/src/routes/aiInterviewRoutes.ts`
- `server/src/controllers/aiController.ts`
- `server/src/models/AIInterview.ts`
- `server/src/middlewares/aiInterviewAccess.ts`
- `server/src/services/ai/interviewCatalog.ts`
- `server/src/services/ai/interviewLogic.ts`
- `server/src/services/ai/interviewEvaluator.ts`
- `server/test/ai-interview.cjs`
- `server/test/ai-interview-guest.cjs`
- `server/test/ai-interview-typecheck.cjs`
- `scripts/prepare-interview-pdf.py`
- `scripts/import-interview-bank.cjs`
- `scripts/test-prepare-interview-pdf.py`
- `scripts/test-interview-browser.cjs`
- `server/AI_INTERVIEW.md`

## Admin button states

AdminInterviews.module.css scopes button styling to this page: 44px targets, 8px corners (9px hover), 160ms color/border/radius transitions, explicit pressed/focus/disabled states, reduced-motion support, and stable-width loading labels. Mobile actions stack. Draft/save/review/publication behavior and browser speech APIs are unchanged.
