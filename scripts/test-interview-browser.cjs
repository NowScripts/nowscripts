const { chromium } = require('../server/node_modules/playwright');
const assert = require('node:assert/strict');
const origin = process.env.INTERVIEW_TEST_ORIGIN || 'http://127.0.0.1:5187';
async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  const fixture = { id: 'test', moduleId: 'csa-certification', moduleTitle: 'CSA Preparation', duration: 10, difficulty: 'Beginner', status: 'in_progress', deadline: new Date(Date.now() + 600000).toISOString(), serverNow: new Date().toISOString(), questions: [{ questionId: 'q1', question: 'Synthetic browser test question one', version: 'v1' }, { questionId: 'q2', question: 'Synthetic browser test question two', version: 'v1' }], answers: [], feedback: [] };
  let current = structuredClone(fixture);
  await page.route('**/api/ai/interview/**', async route => {
    const path = new URL(route.request().url()).pathname;
    const body = route.request().postDataJSON();
    if (path.endsWith('/draft')) current.draft = body;
    if (path.endsWith('/answers')) { current.answers.push(body); delete current.draft; }
    if (path.endsWith('/finish')) { current.status = 'finalizing'; current.draft = body; }
    await route.fulfill({ json: current });
  });
  await page.addInitScript(() => {
    window.mediaRequests = 0; window.mediaStops = 0; window.recognitions = [];
    navigator.mediaDevices.getUserMedia = async constraints => {
      window.mediaRequests++;
      if (constraints.audio) throw new DOMException('Denied', 'NotAllowedError');
      if (window.cameraFailure) throw new DOMException('Camera failed', window.cameraFailure);
      const canvas = document.createElement('canvas');
      canvas.getContext('2d').fillRect(0, 0, 20, 20);
      const stream = canvas.captureStream(10);
      const track = stream.getVideoTracks()[0], stop = track.stop.bind(track);
      track.stop = () => { window.mediaStops++; stop(); };
      window.cameraTrack = track;
      return stream;
    };
    window.SpeechRecognition = class {
      constructor() { window.recognitions.push(this); }
      start() { this.onstart?.(); }
      abort() { this.aborted = true; }
    };
    window.speechSynthesis.speak = utterance => { window.playing = utterance; };
    window.speechSynthesis.cancel = () => {};
  });
  const html = `<!doctype html><html><head><meta charset="utf-8"></head><body><div id="root"></div><script type="module">
    import RefreshRuntime from '/@react-refresh'; RefreshRuntime.injectIntoGlobalHook(window); window.$RefreshReg$=()=>{}; window.$RefreshSig$=()=>type=>type; window.__vite_plugin_react_preamble_installed__=true;
    </script><script type="module">
    import React from '/node_modules/.vite/deps/react.js';
    import ReactDOM from '/node_modules/.vite/deps/react-dom_client.js';
    import {InterviewSetup} from '/src/pages/ai-interview/InterviewSetup.tsx';
    import {LiveInterview} from '/src/pages/ai-interview/LiveInterview.tsx';
    import {useInterviewMedia} from '/src/pages/ai-interview/useInterviewMedia.ts';
    import '/src/index.css';
    const h=React.createElement, useState=React.useState;
    function App() { const media=useInterviewMedia(); const [session,setSession]=useState(null); const [gone,setGone]=useState(false);
      window.showLive=(overrides={})=>setSession({...${JSON.stringify(fixture)}, serverNow:new Date().toISOString(), ...overrides}); window.leave=()=>setGone(true);
      return gone ? h('p',null,'Left interview') : session ? h(LiveInterview,{session,media,onUpdate:setSession}) : h(InterviewSetup,{modules:[{id:'csa-certification',title:'CSA Preparation',difficulties:['Beginner','Medium','Hard']},{id:'cad-certification',title:'CAD Preparation',difficulties:[]}],media,onNext:config=>{window.chosenConfig=config;},busy:false,evaluatorReady:true});
    }
    ReactDOM.createRoot(document.getElementById('root')).render(h(App));
  </script></body></html>`;
  await page.route('**/interview-test.html', route => route.fulfill({ contentType: 'text/html', body: html }));
  try {
    await page.goto(origin + '/interview-test.html');
    await page.getByLabel('ServiceNow module', { exact: true }).waitFor();
    assert.equal(await page.evaluate(() => window.mediaRequests), 0);
    await page.getByLabel('ServiceNow module', { exact: true }).selectOption('csa-certification');
    await page.getByRole('button', { name: '15 minutes', exact: true }).click();
    await page.getByRole('button', { name: 'Hard', exact: true }).click();
    await page.getByRole('button', { name: '10 minutes', exact: true }).click();
    await page.getByText('Quick practice · Beginner').waitFor();
    assert.equal(await page.getByRole('button', { name: 'Start interview', exact: true }).isDisabled(), true);
    for (const [failure, message] of [['NotAllowedError', 'Camera permission denied.'], ['NotFoundError', 'No camera found.'], ['NotReadableError', 'Camera is busy or could not start.']]) {
      await page.evaluate(failure => { window.cameraFailure = failure; }, failure);
      const requests = await page.evaluate(() => window.mediaRequests);
      await page.getByRole('button', { name: 'Enable camera', exact: true }).click();
      await page.getByText(message, { exact: false }).waitFor();
      assert.equal(await page.getByRole('button', { name: 'Start interview', exact: true }).isDisabled(), true);
      await page.waitForTimeout(600);
      assert.equal(await page.evaluate(() => window.mediaRequests), requests + 1);
    }
    await page.evaluate(() => { window.cameraFailure = null; });
    await page.getByRole('button', { name: 'Enable camera', exact: true }).click();
    await page.getByRole('button', { name: 'Start interview', exact: true }).click();
    assert.equal((await page.evaluate(() => window.chosenConfig)).difficulty, 'Beginner');
    await page.getByRole('button', { name: 'Check microphone', exact: true }).click();
    await page.getByText('Microphone: Unavailable — type your answers').waitFor();
    await page.getByText('Camera preview', { exact: true }).waitFor();
    assert.equal(await page.getByText('LIVE', { exact: true }).count(), 0);
    await page.evaluate(() => window.showLive());
    await page.getByRole('heading', { name: fixture.questions[0].question }).waitFor();
    await page.getByText('LIVE', { exact: true }).waitFor();
    const elapsed = page.getByLabel('Interview elapsed time');
    assert.match(await elapsed.textContent(), /^\d{2}:\d{2}:\d{2}$/);
    const parseTime = text => text.split(':').reduce((total, value) => total * 60 + Number(value), 0);
    const beforeElapsed = parseTime(await elapsed.textContent());
    const beforeRemaining = parseTime(await page.getByLabel('Time remaining').textContent());
    await page.waitForFunction(value => {
      const text = document.querySelector('[aria-label="Interview elapsed time"]')?.textContent;
      return text && text.split(':').reduce((total, v) => total * 60 + Number(v), 0) > value;
    }, beforeElapsed);
    await page.waitForFunction(value => document.querySelector('[aria-label="Time remaining"]').textContent.split(':').reduce((total, v) => total * 60 + Number(v), 0) < value, beforeRemaining);
    const elapsedBeforeRefresh = parseTime(await elapsed.textContent());
    await page.reload();
    assert.equal(await page.evaluate(() => window.mediaRequests), 0);
    await page.evaluate(() => window.showLive());
    await page.getByRole('heading', { name: 'Reconnect your camera to continue' }).waitFor();
    assert.equal(await page.getByLabel('Your answer', { exact: false }).isDisabled(), true);
    assert.equal(await page.evaluate(() => window.mediaRequests), 0);
    await page.getByRole('button', { name: 'Enable camera', exact: true }).click();
    await page.getByText('LIVE', { exact: true }).waitFor();
    assert.ok(parseTime(await elapsed.textContent()) >= elapsedBeforeRefresh);
    await page.getByLabel('Your answer', { exact: false }).fill('Preserved during camera loss');
    await page.getByRole('button', { name: 'Listen', exact: true }).click();
    await page.evaluate(() => { window.cameraTrack.enabled = false; });
    await page.getByText('LIVE', { exact: true }).waitFor({ state: 'hidden' });
    await page.getByRole('heading', { name: 'Reconnect your camera to continue' }).waitFor();
    assert.equal(await page.getByLabel('Your answer', { exact: false }).isDisabled(), true);
    assert.equal(await page.getByRole('button', { name: 'Listen', exact: true }).isDisabled(), true);
    assert.equal(await page.getByRole('button', { name: 'Skip', exact: true }).isDisabled(), true);
    assert.ok(await page.evaluate(() => window.recognitions.at(-1).aborted));
    assert.equal(await page.getByLabel('Your answer', { exact: false }).inputValue(), 'Preserved during camera loss');
    const disconnectedRemaining = parseTime(await page.getByLabel('Time remaining').textContent());
    for (const width of [360, 390, 1366]) {
      await page.setViewportSize({ width, height: 844 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      const panel = page.getByRole('region', { name: 'Reconnect your camera to continue' });
      assert.ok(await panel.evaluate(el => {
        const outer = el.getBoundingClientRect(), inner = el.firstElementChild.getBoundingClientRect();
        return inner.left >= outer.left && inner.right <= outer.right && inner.top >= outer.top && inner.bottom <= outer.bottom;
      }));
    }
    await page.waitForTimeout(1100);
    assert.ok(parseTime(await page.getByLabel('Time remaining').textContent()) < disconnectedRemaining);
    await page.evaluate(() => { window.cameraTrack.enabled = true; });
    await page.getByText('LIVE', { exact: true }).waitFor();
    assert.ok(parseTime(await page.getByLabel('Time remaining').textContent()) < disconnectedRemaining);
    await page.evaluate(() => {
      Object.defineProperty(window.cameraTrack, 'muted', { value: true, configurable: true });
      window.cameraTrack.dispatchEvent(new Event('mute'));
    });
    await page.getByText('LIVE', { exact: true }).waitFor({ state: 'hidden' });
    await page.evaluate(() => {
      Object.defineProperty(window.cameraTrack, 'muted', { value: false, configurable: true });
      window.cameraTrack.dispatchEvent(new Event('unmute'));
    });
    await page.getByText('LIVE', { exact: true }).waitFor();
    await page.evaluate(() => { window.cameraTrack.stop(); window.cameraTrack.dispatchEvent(new Event('ended')); });
    await page.getByText('LIVE', { exact: true }).waitFor({ state: 'hidden' });
    await page.getByText('Camera disconnected or permission was revoked.', { exact: false }).waitFor();
    await page.evaluate(() => { window.cameraFailure = 'NotAllowedError'; });
    await page.getByRole('button', { name: 'Enable camera', exact: true }).click();
    await page.getByText('Camera permission denied.', { exact: false }).waitFor();
    assert.equal(await page.getByText('LIVE', { exact: true }).count(), 0);
    await page.evaluate(() => { window.cameraFailure = null; });
    await page.getByRole('button', { name: 'Enable camera', exact: true }).click();
    await page.getByText('LIVE', { exact: true }).waitFor();
    await page.getByLabel('Your answer', { exact: false }).fill('');
    await page.getByRole('button', { name: 'Listen', exact: true }).click();
    await page.evaluate(() => {
      const r = window.recognitions.at(-1);
      const final = Object.assign([{ transcript: 'first phrase' }], { isFinal: true });
      const interim = Object.assign([{ transcript: 'still speaking' }], { isFinal: false });
      r.onresult({ results: [final, interim] }); r.onresult({ results: [final, interim] });
      window.lateResult = r.onresult;
    });
    await page.waitForFunction(() => document.querySelector('#interview-answer')?.value === 'first phrase');
    await page.getByText('still speaking', { exact: false }).waitFor();
    await page.getByRole('button', { name: 'Read question aloud', exact: true }).click();
    assert.equal(await page.getByRole('button', { name: 'Listen', exact: true }).isDisabled(), true);
    await page.getByRole('button', { name: 'Submit answer & Next', exact: true }).click();
    await page.getByRole('heading', { name: fixture.questions[1].question }).waitFor();
    assert.equal(await page.getByRole('button', { name: 'Listen', exact: true }).isEnabled(), true);
    await page.evaluate(() => window.lateResult({ results: [Object.assign([{ transcript: 'late wrong question' }], { isFinal: true })] }));
    assert.equal(await page.getByLabel('Your answer', { exact: false }).inputValue(), '');
    await page.getByLabel('Your answer', { exact: false }).fill('Typed fallback works');
    await page.getByRole('button', { name: 'End interview', exact: true }).click();
    await page.getByRole('button', { name: 'Keep practicing', exact: true }).click();
    await page.getByRole('button', { name: 'Submit answer & Next', exact: true }).click();
    await page.getByText('All questions submitted', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Finish and view report', exact: true }).waitFor();
    for (const width of [360, 390]) {
      await page.setViewportSize({ width, height: 844 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
      assert.ok(await elapsed.evaluate(el => {
        const overlay = el.parentElement.getBoundingClientRect(), preview = el.parentElement.parentElement.getBoundingClientRect();
        return overlay.left >= preview.left && overlay.right <= preview.right && overlay.bottom <= preview.bottom;
      }));
    }
    await page.getByRole('button', { name: 'Finish and view report', exact: true }).click();
    await page.getByText('LIVE', { exact: true }).waitFor({ state: 'hidden' });
    await page.evaluate(() => window.leave());
    await page.getByText('Left interview').waitFor();
    assert.ok(await page.evaluate(() => window.mediaStops > 0 && window.recognitions.every(r => r.aborted)));
    await page.reload();
    await page.getByRole('button', { name: 'Enable camera', exact: true }).waitFor();
    current = structuredClone(fixture);
    await page.evaluate(() => window.showLive({ deadline: new Date(Date.now() + 1800).toISOString(), draft: { questionId: 'q1', text: 'Restored draft' } }));
    await page.getByRole('heading', { name: 'Reconnect your camera to continue' }).waitFor();
    assert.equal(await page.getByLabel('Your answer', { exact: false }).inputValue(), 'Restored draft');
    await page.waitForFunction(() => document.body.textContent.includes('Time is up'));
    await page.waitForTimeout(200);
    assert.equal(current.status, 'finalizing');
    assert.equal(current.draft.text, 'Restored draft');
    assert.equal(await page.evaluate(() => window.mediaRequests), 0);
    assert.equal(await page.getByRole('heading', { name: 'Reconnect your camera to continue' }).count(), 0);
    assert.deepEqual(errors, []);
    console.log('Browser mocks passed: mandatory camera, denied/missing/busy errors without automatic retry, LIVE/elapsed and separate countdown, refresh gate, interruption/disabled/ended tracks, blocked typing/speech/skip, preserved answers, recovery without deadline reset, mobile blocking overlay, expiry while disconnected, cleanup and transcription.');
  } catch (error) { if (errors.length) console.error('Browser errors:', errors.join('; ')); throw error; }
  finally { await browser.close(); }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
