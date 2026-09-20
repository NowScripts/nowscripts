// Runs only in-process mock fixtures; never launches a real browser or the app.
delete process.env.NOWDEV_REAL_BROWSER_TESTS;
Promise.all([
  import('./capture.test.mjs'),
  import('./runner.test.mjs'),
  import('./server.test.mjs'),
]).catch(() => { console.error('Could not load NowDevCard mock tests.'); process.exitCode = 1; });
