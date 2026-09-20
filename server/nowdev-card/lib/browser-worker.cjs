const { parentPort, workerData } = require('node:worker_threads');
const { runCapture } = require('./runner.cjs');

const job = { cancelled: false, finished: false };
const credentials = workerData.credentials;
parentPort.on('message', message => {
  if (message.action === 'dashboard') job.navigateRequested = true;
  if (message.action === 'cancel') {
    job.cancelled = true;
    credentials.email = ''; credentials.password = '';
    // runCapture's finally also closes a browser still being launched.
    void job.closeBrowser?.().catch(() => {});
  }
});
runCapture(job, credentials, patch => parentPort.postMessage(patch))
  .catch(() => {
    if (!job.cancelled) parentPort.postMessage({ state: 'error', message: 'The capture browser stopped unexpectedly.' });
  })
  .finally(() => {
    credentials.email = ''; credentials.password = '';
    parentPort.close();
  });
