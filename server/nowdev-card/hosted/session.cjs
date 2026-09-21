const { fork } = require('node:child_process');
const { mkdtempSync, rmSync } = require('node:fs');
const path = require('node:path');

function spawnSession(publish, { root = '/sessions', proxy = process.env.NOWDEV_EGRESS_PROXY } = {}) {
  const directory = mkdtempSync(path.join(root, 'capture-'));
  let child, finished = false;
  const pending = new Map();
  let sequence = 0;
  const cleanup = () => {
    if (finished) return;
    finished = true;
    clearTimeout(deadline);
    // Kill the entire process group, including Chromium, before removing its tmpfs profile.
    try { process.kill(-child.pid, 'SIGKILL'); } catch {}
    for (const item of pending.values()) { clearTimeout(item.timer); item.resolve(null); }
    pending.clear();
    rmSync(directory, { recursive: true, force: true });
    publish({ type: 'closed' });
  };
  try {
    child = fork(path.join(__dirname, 'browser.cjs'), [], {
      detached: true, stdio: ['ignore', 'ignore', 'ignore', 'ipc'],
      // No application secrets, database credentials, debug settings, or recording configuration.
      env: { PATH: process.env.PATH, DISPLAY: process.env.DISPLAY, LANG: 'C.UTF-8',
        PLAYWRIGHT_BROWSERS_PATH: process.env.PLAYWRIGHT_BROWSERS_PATH || '/ms-playwright',
        HOME: directory, TMPDIR: directory, NOWDEV_EGRESS_PROXY: proxy }
    });
  } catch {
    rmSync(directory, { recursive: true, force: true });
    throw new Error('Browser process unavailable.');
  }
  const deadline = setTimeout(() => {
    publish({ type: 'failure' });
    cleanup();
  }, 7 * 60000);
  child.on('message', message => {
    if (finished) return;
    if (message.type === 'reply') {
      const item = pending.get(message.id);
      if (item) { pending.delete(message.id); clearTimeout(item.timer); item.resolve(message.value); }
    } else publish(message);
  });
  child.once('error', () => { publish({ type: 'failure' }); cleanup(); });
  child.once('exit', cleanup);
  const send = message => {
    if (finished || !child.connected) return false;
    child.send(message, () => {});
    return true;
  };
  return {
    request(action, value) {
      if (finished || pending.size >= 2) return Promise.resolve(null);
      const id = ++sequence;
      return new Promise(resolve => {
        const timer = setTimeout(() => { pending.delete(id); resolve(null); }, 5000);
        pending.set(id, { resolve, timer });
        if (!send({ id, action, value })) { clearTimeout(timer); pending.delete(id); resolve(null); }
      });
    },
    stop() { send({ action: 'stop' }); },
    cancel() { send({ action: 'cancel' }); },
    kill: cleanup
  };
}

module.exports = { spawnSession };
