const { setTimeout: delay } = require('node:timers/promises');
const { createCollector, isDashboardResponse } = require('./capture.cjs');

const DASHBOARD =
  'https://learning.servicenow.com/now/lxp/learning-dashboard';

const SIGNON_ORIGIN = 'https://signon.servicenow.com';
const TIMEOUT = 6 * 60 * 1000;

function canFillCredentials(url) {
  try {
    return new URL(url).origin === SIGNON_ORIGIN;
  } catch {
    return false;
  }
}

// Extract the full name from "Hello, Full Name".
function nameFromGreeting(text) {
  if (typeof text !== 'string') return null;

  const greeting = text.replace(/\s+/gu, ' ').trim();
  const match = greeting.match(/^(?:Hello|Hi)\s*,\s*(.+)$/iu);
  const name = match?.[1]?.trim();

  if (!name || name.length > 200 || /(?:\.{3}|…)$/u.test(name)) {
    return null;
  }

  return name;
}

// Read the greeting through the component's open shadow root.
async function readDashboardName(page) {
  try {
    if (
      page.isClosed() ||
      new URL(page.url()).origin !== 'https://learning.servicenow.com'
    ) {
      return null;
    }

    const greeting = page
      .locator('now-stylized-text span')
      .filter({ hasText: /^\s*(?:Hello|Hi)\s*,\s*\S/iu })
      .filter({ visible: true })
      .first();

    try {
      await greeting.waitFor({
        state: 'visible',
        timeout: 8000
      });

      const text = await greeting.innerText({ timeout: 2000 });
      const name = nameFromGreeting(text);

      if (name) return name;
    } catch {
      // Try ordinary headings if the component is unavailable.
    }

    const headings = await page
      .locator('h1,h2,[role="heading"]')
      .filter({ visible: true })
      .allTextContents();

    for (const text of headings) {
      const name = nameFromGreeting(text);
      if (name) return name;
    }
  } catch {
    // The page may have closed or navigated away.
  }

  return null;
}

async function firstVisible(locators) {
  for (const locator of locators) {
    const count = Math.min(await locator.count(), 8);

    for (let i = 0; i < count; i++) {
      const item = locator.nth(i);

      if (await item.isVisible() && await item.isEnabled()) {
        return item;
      }
    }
  }

  return null;
}

function classifyFailure(error) {
  // Do not return raw Playwright errors containing credential values.
  const message = String(error?.message ?? '');

  if (/Cannot find package|Cannot find module/.test(message)) {
    return 'Browser package missing. Stop the app, run npm install, and start it again.';
  }

  if (
    /Executable doesn.t exist|browserType.launch|Missing X server|DISPLAY/.test(
      message
    )
  ) {
    return 'Could not open Chromium. Run npm run nowdev-card:install-browser from the server folder and use a desktop session.';
  }

  return 'The browser session ended before capture finished. Start again, or complete sign-in directly in the browser window.';
}

async function runCapture(job, credentials, update, {
  loadChromium = async () => (await import('playwright')).chromium,
  sleep = delay,
  manualLogin = false,
  launchOptions = {},
  prepareContext = async () => {},
  selectPage = current => current
} = {}) {
  let browser;
  let page;

  const collector = createCollector();
  const tasks = new Set();
  const deadline = Date.now() + TIMEOUT;

  let done = false;

  job.navigateRequested = false;

  const publish = (state, message, extra = {}) => {
    if (!job.cancelled) {
      update({ state, message, ...extra });
    }
  };

  const finishCapture = async () => {
    const displayName = page ? await readDashboardName(page) : null;
    await browser?.close().catch(() => {});
    job.closeBrowser = null;
    const missing = [...collector.missing, ...(displayName ? [] : ['displayName'])];
    publish(missing.length ? 'partial' : 'complete',
      (collector.complete ? 'Achievements captured.' : 'Captured part of the dashboard. Missing totals show —.') +
      (displayName ? ' Account name read from your dashboard.' : ' Account name could not be read.') +
      ' Your browser session has been closed.',
      { data: collector.data, displayName, missing, capturedAt: new Date().toISOString() });
  };

  try {
    // Avoid debug output containing credential values.
    delete process.env.DEBUG;
    delete process.env.PWDEBUG;

    const chromium = await loadChromium();

    if (job.cancelled) return;

    browser = await chromium.launch({ headless: false, ...launchOptions });

    job.closeBrowser = () => browser.close().catch(() => {});

    if (job.cancelled) return;

    const context = await browser.newContext({
      viewport: { width: 1280, height: 850 },
      acceptDownloads: false,
      serviceWorkers: 'block'
    });

    page = await context.newPage();
    await prepareContext(context, page);

    context.on('response', response => {
      if (
        done ||
        job.cancelled ||
        tasks.size >= 16 ||
        !isDashboardResponse(response.url())
      ) {
        return;
      }

      if (
        !['fetch', 'xhr'].includes(response.request().resourceType()) ||
        !response.ok()
      ) {
        return;
      }

      const headers = response.headers();

      if (
        !/json/i.test(headers['content-type'] ?? '') ||
        Number(headers['content-length'] ?? 0) > 5 * 1024 * 1024
      ) {
        return;
      }

      const task = (async () => {
        let text = await response.text();

        if (
          !done &&
          !job.cancelled &&
          Buffer.byteLength(text) <= 5 * 1024 * 1024 &&
          collector.add(text)
        ) {
          publish('capturing', 'Reading your dashboard totals and points…');
        }

        text = '';
      })()
        .catch(() => {})
        .finally(() => tasks.delete(task));

      tasks.add(task);
    });

    publish(
      'opening',
      manualLogin ? 'Opening ServiceNow in your temporary hosted browser. Complete login and verification there.' : 'Opening ServiceNow University in a separate browser window…'
    );

    await page
      .goto(DASHBOARD, {
        waitUntil: 'domcontentloaded',
        timeout: 45000
      })
      .catch(() => {});

    let emailAttempted = false;
    let passwordAttempted = false;
    let lastNavigation = 0;
    let lastAttention = '';

    while (Date.now() < deadline && !job.cancelled && !job.stopRequested) {
      page = selectPage(page);
      if (!browser.isConnected() || page.isClosed()) break;

      const current = page.url();

      if (
        job.navigateRequested &&
        Date.now() - lastNavigation > 5000
      ) {
        job.navigateRequested = false;
        lastNavigation = Date.now();

        publish('capturing', 'Opening the learning dashboard…');

        await page
          .goto(DASHBOARD, {
            waitUntil: 'domcontentloaded',
            timeout: 30000
          })
          .catch(() => {});
      }

      if (!manualLogin && canFillCredentials(current)) {
        try {
          if (credentials.email && !emailAttempted) {
            const field = await firstVisible([
              page.getByLabel(/^(?:\*\s*)?email(?: address)?$/i),
              page.locator(
                'input[type="email"], input[name="identifier"], input[autocomplete="username"]'
              )
            ]);

            if (field && canFillCredentials(page.url())) {
              emailAttempted = true;

              await field.fill(credentials.email, {
                timeout: 5000
              });

              const next = await firstVisible([
                page.getByRole('button', { name: /^next$/i }),
                page.locator('input[type="submit"][value="Next"]')
              ]);

              if (next && canFillCredentials(page.url())) {
                await next.click({ timeout: 5000 });
              }

              publish('signing_in', 'Continuing ServiceNow sign-in…');
            }
          }

          if (credentials.password && !passwordAttempted) {
            const field = await firstVisible([
              page.locator('input[type="password"]')
            ]);

            if (field && canFillCredentials(page.url())) {
              passwordAttempted = true;

              await field.fill(credentials.password, {
                timeout: 5000
              });

              credentials.password = '';
              credentials.email = '';

              const button = await firstVisible([
                page.getByRole('button', {
                  name: /^(?:sign in|log in)$/i
                }),
                page.locator('input[type="submit"]')
              ]);

              if (button && canFillCredentials(page.url())) {
                await button.click({ timeout: 5000 });
              }

              publish(
                'waiting_for_user',
                'If sign-in needs verification, complete it in the ServiceNow browser window.'
              );
            }
          }
        } catch {
          credentials.password = '';
          credentials.email = '';

          emailAttempted = true;
          passwordAttempted = true;

          publish(
            'waiting_for_user',
            'Please complete sign-in directly in the ServiceNow browser window.'
          );
        }
      } else if (
        current.startsWith('https://learning.servicenow.com/')
      ) {
        if (
          !current.includes('/now/lxp/learning-dashboard') &&
          lastAttention !== 'dashboard'
        ) {
          lastAttention = 'dashboard';

          publish(
            'waiting_for_user',
            'After signing in, click Open dashboard here to capture your achievements.'
          );
        }
      } else if (
        /^https:\/\//.test(current) &&
        lastAttention !== 'sso'
      ) {
        credentials.password = '';
        credentials.email = '';
        lastAttention = 'sso';

        publish(
          'waiting_for_user',
          'Your account uses another sign-in provider. Complete sign-in in the browser, then click Open dashboard.'
        );
      }

      if (
        !collector.hasData &&
        Date.now() > deadline - TIMEOUT + 25000 &&
        !lastAttention
      ) {
        lastAttention = 'manual';

        publish(
          'waiting_for_user',
          'Check the ServiceNow browser window for sign-in, verification, or a Sign in button. Then open the dashboard.'
        );
      }

      if (
        collector.complete &&
        Date.now() - collector.updated > 3500
      ) {
        break;
      }

      if (
        collector.hasData &&
        Date.now() - collector.updated > 15000
      ) {
        break;
      }

      await sleep(600);
    }

    done = true;
    credentials.password = '';
    credentials.email = '';

    await Promise.allSettled([...tasks]);

    if (job.cancelled) return;

    if (collector.hasData) {
      // Read the greeting (including open shadow roots) before browser cleanup.
      await finishCapture();
    } else {
      publish(
        'error',
        'No dashboard totals were captured. Sign-in may be incomplete, the session may have been blocked, or ServiceNow may have changed its response format.'
      );
    }
  } catch (error) {
    if (!job.cancelled) {
      done = true;
      await Promise.allSettled([...tasks]);
      if (collector.hasData) await finishCapture();
      else publish('error', classifyFailure(error));
    }
  } finally {
    done = true;
    credentials.password = '';
    credentials.email = '';

    if (browser) {
      await browser.close().catch(() => {});
    }

    job.closeBrowser = null;
    job.finished = true;
  }
}

exports.DASHBOARD = DASHBOARD;
exports.canFillCredentials = canFillCredentials;
exports.nameFromGreeting = nameFromGreeting;
exports.readDashboardName = readDashboardName;
exports.runCapture = runCapture;
