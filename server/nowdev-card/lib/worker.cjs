// Keep Playwright debug settings and credential references isolated from the app.
const { Worker } = require('node:worker_threads');
const path = require('node:path');

function runCaptureInWorker(job, credentials, update, { WorkerClass = Worker } = {}) {
  const env = { ...process.env };
  delete env.DEBUG;
  delete env.PWDEBUG;
  let worker;
  try {
    worker = new WorkerClass(path.join(__dirname, 'browser-worker.cjs'), {
      env,
      workerData: { credentials }
    });
  } finally {
    // Worker construction copies its data; release the parent's references now.
    credentials.email = '';
    credentials.password = '';
  }
  const finished = new Promise((resolve, reject) => {
    worker.on('message', patch => { if (!job.cancelled) update(patch); });
    worker.once('error', () => reject(new Error('The capture browser worker stopped unexpectedly.')));
    worker.once('exit', code => {
      job.closeBrowser = null;
      if (code === 0 || job.cancelled) resolve();
      else reject(new Error('The capture browser worker stopped unexpectedly.'));
    });
  });
  job.closeBrowser = () => { worker.postMessage({ action: 'cancel' }); return finished; };
  Object.defineProperty(job, 'navigateRequested', {
    configurable: true,
    get: () => false,
    set: value => { if (value) worker.postMessage({ action: 'dashboard' }); }
  });
  if (job.cancelled) worker.postMessage({ action: 'cancel' });
  return finished;
}

exports.runCaptureInWorker = runCaptureInWorker;
