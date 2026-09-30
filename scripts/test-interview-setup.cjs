// Real page/layout with mocked interview APIs and media. No application backend calls.
const { chromium } = require('../server/node_modules/playwright');
const assert = require('node:assert/strict');
const origin = process.env.INTERVIEW_TEST_ORIGIN || 'http://localhost:5187';
async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  let empty = false;
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    if (path.startsWith('/api/ai/interview/')) {
      const data = path.endsWith('/access') ? { localGuestEnabled: true }
        : path.endsWith('/guest') ? { token: 'a'.repeat(64), expiresAt: new Date(Date.now() + 3600000).toISOString() }
        : path.endsWith('/catalog') ? { evaluatorReady: false, modules: [
          { id: 'csa-certification', title: 'CSA Preparation', difficulties: empty ? [] : ['Beginner', 'Medium', 'Hard'] },
          { id: 'cad-certification', title: 'CAD Preparation', difficulties: [] },
          { id: 'itsm-incident-problem', title: 'ITSM Modules', difficulties: empty ? [] : ['Beginner'] },
        ] } : { sessions: [] };
      return route.fulfill({ json: data });
    }
    if (url.origin !== new URL(origin).origin || path.startsWith('/socket.io')) return route.fulfill({ json: {} });
    return route.continue();
  });
  await page.addInitScript(() => {
    localStorage.clear();
    window.cameraRequests = 0;
    navigator.mediaDevices.getUserMedia = async () => {
      window.cameraRequests++;
      const canvas = document.createElement('canvas');
      canvas.getContext('2d').fillRect(0, 0, 20, 20);
      return canvas.captureStream(10);
    };
  });
  const select = page.getByLabel('ServiceNow module', { exact: true });
  const start = page.getByRole('button', { name: 'Start interview', exact: true });
  const duration = value => page.getByRole('button', { name: `${value} minutes`, exact: true });
  const difficulty = value => page.getByRole('button', { name: value, exact: true });

  async function checkCameraCopy(cameraOn) {
    const main = page.locator('main');
    assert.equal(await page.getByRole('button', { name: cameraOn ? 'Turn camera off' : 'Enable camera', exact: true }).count(), 1);
    const copy = await main.innerText();
    for (const old of ['Enable optional camera', 'Camera is preview only', 'never recorded or uploaded']) assert.equal(copy.includes(old), false);
    await page.getByText('Check your microphone and position yourself clearly in the frame.', { exact: true }).waitFor();
    assert.equal(await page.getByText('LIVE', { exact: true }).count(), 0);
    if (cameraOn) await page.getByText('Camera preview', { exact: true }).waitFor();
    const disclosure = main.locator('details');
    assert.equal(await disclosure.getAttribute('open'), null);
    assert.equal(await disclosure.locator('div').isVisible(), false);
    const summary = disclosure.locator('summary');
    assert.equal(await summary.textContent(), 'Privacy details');
    await summary.focus(); await page.keyboard.press('Enter');
    assert.equal(await disclosure.locator('div').isVisible(), true);
    assert.equal(await summary.evaluate(el => el.matches(':focus-visible')), true);
    assert.ok((await disclosure.innerText()).includes('NowScripts does not record or upload video or audio.'));
    assert.ok((await disclosure.innerText()).includes('Browser speech recognition may send audio'));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.keyboard.press('Space');
    assert.equal(await disclosure.getAttribute('open'), null);
  }

  async function checkLayout(width, height) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => window.scrollTo(0, 0));
    const measured = await page.evaluate(() => {
      const main = document.querySelector('main');
      const settings = document.querySelector('[aria-label="Interview settings"]');
      const nav = document.querySelector('header.fixed');
      const controls = [...main.querySelectorAll('button, select')].filter(el => el.getClientRects().length);
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        navBottom: nav?.getBoundingClientRect().bottom || 0,
        titleTop: main.querySelector('header').getBoundingClientRect().top,
        badControls: controls.filter(el => {
          const box = el.getBoundingClientRect();
          return box.left < 0 || box.right > innerWidth + 1 || box.height < 44 || el.scrollWidth > el.clientWidth + 1;
        }).map(el => el.textContent),
        nestedScroll: [...main.querySelectorAll('*')].some(el => ['auto', 'scroll', 'hidden'].includes(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 1),
        settingsWidth: settings.getBoundingClientRect().width,
        video: (() => { const v = main.querySelector('video'); if (!v) return { width: 0 }; const box = v.getBoundingClientRect(); return { width: box.width, height: box.height, parent: v.parentElement.clientWidth }; })(),
        startBottom: [...main.querySelectorAll('button')].find(el => el.textContent === 'Start interview').getBoundingClientRect().bottom,
      };
    });
    assert.equal(measured.overflow, false, `horizontal overflow at ${width}`);
    assert.deepEqual(measured.badControls, [], `clipped/undersized controls at ${width}`);
    assert.equal(measured.nestedScroll, false, `nested scrolling at ${width}`);
    assert.ok(measured.titleTop >= measured.navBottom, `navbar overlap at ${width}`);
    if (measured.video.width) {
      assert.ok(measured.video.width <= measured.video.parent);
      assert.ok(Math.abs(measured.video.width / measured.video.height - 16 / 9) < 0.02);
    }
    if (width === 1366) assert.ok(measured.startBottom <= height, `desktop setup ends at ${measured.startBottom}px, beyond ${height}px`);
  }
  try {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto(origin + '/ai-interview');
    await select.waitFor();
    await page.getByText('Local guest testing', { exact: true }).waitFor();
    assert.equal(await select.inputValue(), '');
    assert.equal(await select.locator('option[value=""]').textContent(), 'Choose a ServiceNow module');
    assert.equal(await select.locator('option[value="cad-certification"]').isDisabled(), true);
    assert.match(await select.locator('option[value="cad-certification"]').textContent(), /Unavailable/);
    assert.equal(await start.isDisabled(), true);
    await page.getByText('AI feedback is not configured.', { exact: false }).waitFor();
    // Native keyboard navigation skips the unavailable option.
    await select.focus(); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter');
    assert.equal(await select.inputValue(), 'csa-certification');
    const focus = await select.evaluate(el => ({ visible: el.matches(':focus-visible'), width: getComputedStyle(el).outlineWidth, offset: getComputedStyle(el).outlineOffset }));
    assert.equal(focus.visible, true); assert.equal(focus.width, '2px'); assert.equal(focus.offset, '2px');
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter');
    assert.equal(await select.inputValue(), 'itsm-incident-problem');
    await select.selectOption('csa-certification');
    await page.getByText('Quick practice · Beginner').waitFor();
    assert.equal(await difficulty('Medium').count(), 0);
    assert.equal(await start.isDisabled(), true);
    await page.getByRole('button', { name: 'Enable camera', exact: true }).click();
    await page.getByRole('button', { name: 'Turn camera off', exact: true }).waitFor();
    assert.equal(await start.isEnabled(), true);
    await duration(15).focus(); await page.keyboard.press('Space');
    assert.equal(await duration(15).getAttribute('aria-pressed'), 'true');
    assert.deepEqual(await duration(15).evaluate(el => ({ visible: el.matches(':focus-visible'), width: getComputedStyle(el).outlineWidth })), { visible: true, width: '2px' });
    assert.equal(await difficulty('Beginner').count(), 0);
    assert.equal(await difficulty('Medium').getAttribute('aria-pressed'), 'false');
    assert.equal(await start.isDisabled(), true);
    await page.getByText('Select Medium or Hard to continue.').waitFor();
    await difficulty('Medium').focus(); await page.keyboard.press('Enter');
    assert.equal(await start.isEnabled(), true);
    await duration(30).click(); assert.equal(await difficulty('Medium').getAttribute('aria-pressed'), 'true');
    await difficulty('Hard').click(); await duration(15).click();
    assert.equal(await difficulty('Hard').getAttribute('aria-pressed'), 'true');
    await duration(10).click(); await page.getByText('Quick practice · Beginner').waitFor();
    await duration(30).click(); assert.equal(await start.isDisabled(), true);
    assert.equal(await difficulty('Hard').getAttribute('aria-pressed'), 'false');
    await difficulty('Hard').click();
    await select.selectOption('itsm-incident-problem');
    assert.equal(await start.isDisabled(), true);
    await page.getByText('No published hard questions for this module.', { exact: false }).waitFor();
    await select.selectOption('csa-certification');
    await page.getByText('Camera preview', { exact: true }).waitFor();
    for (const [width, height] of [[360, 800], [390, 844], [768, 1024], [1366, 768]]) {
      await checkLayout(width, height);
      await checkCameraCopy(true);
      await page.getByRole('button', { name: 'Turn camera off', exact: true }).click();
      await checkCameraCopy(false);
      await page.getByRole('button', { name: 'Enable camera', exact: true }).click();
      await page.getByText('Camera preview', { exact: true }).waitFor();
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(await duration(15).evaluate(el => getComputedStyle(el).transitionProperty), 'none');
    empty = true; await page.reload(); await select.waitFor();
    await page.getByText('No published question banks are available yet.').waitFor();
    assert.equal(await start.isDisabled(), true);
    assert.equal(await select.locator('option:not([disabled])').count(), 0);
    for (const [width, height] of [[360, 800], [390, 844], [768, 1024], [1366, 768]]) await checkLayout(width, height);
    // Exercise the wizard's restored prepared-session branch and real refresh path.
    const saved = { id: 'prepared-test', moduleId: 'csa-certification', moduleTitle: 'CSA Preparation', duration: 10, difficulty: 'Beginner', status: 'ready', serverNow: new Date().toISOString(), questions: [{ questionId: 'q1', question: 'Synthetic camera requirement test', version: 'v1' }], answers: [], feedback: [] };
    let starts = 0;
    await page.route('**/api/ai/interview/sessions**', async route => {
      const path = new URL(route.request().url()).pathname;
      if (path.endsWith('/start')) {
        starts++;
        assert.deepEqual(route.request().postDataJSON(), {});
        saved.status = 'in_progress'; saved.deadline = new Date(Date.now() + 600000).toISOString();
      }
      if (path.endsWith('/draft')) saved.draft = route.request().postDataJSON();
      saved.serverNow = new Date().toISOString();
      return route.fulfill({ json: path.endsWith('/sessions') ? { sessions: [saved] } : saved });
    });
    await page.reload();
    const preparedStart = page.getByRole('button', { name: 'Start prepared interview', exact: true });
    await preparedStart.waitFor();
    assert.equal(await preparedStart.isDisabled(), true);
    assert.equal(await page.evaluate(() => window.cameraRequests), 0);
    await page.getByRole('button', { name: 'Enable camera', exact: true }).click();
    await preparedStart.click();
    await page.getByText('LIVE', { exact: true }).waitFor();
    assert.equal(starts, 1);
    await page.getByLabel('Your answer', { exact: false }).fill('Answer preserved on refresh');
    await page.waitForTimeout(600);
    const deadline = saved.deadline;
    await page.reload();
    await page.getByRole('heading', { name: 'Reconnect your camera to continue' }).waitFor();
    assert.equal(await page.evaluate(() => window.cameraRequests), 0);
    assert.equal(await page.getByLabel('Your answer', { exact: false }).isDisabled(), true);
    assert.equal(await page.getByLabel('Your answer', { exact: false }).inputValue(), 'Answer preserved on refresh');
    await page.getByRole('button', { name: 'Enable camera', exact: true }).click();
    await page.getByText('LIVE', { exact: true }).waitFor();
    assert.equal(await page.getByLabel('Your answer', { exact: false }).isEnabled(), true);
    assert.equal(saved.deadline, deadline); assert.equal(starts, 1);
    assert.deepEqual(errors, []);
    console.log('Setup checks passed: actual route at 360, 390, 768 and 1366x768, camera off/on labels, old main-panel copy absent, keyboard privacy disclosure, duration rules, availability, focus and reduced motion. APIs/media mocked.');
  } catch (error) {
    await page.screenshot({ path: require('node:path').join(require('node:os').tmpdir(), 'nowscripts-setup-review.png'), fullPage: true });
    throw error;
  } finally { await browser.close(); }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
