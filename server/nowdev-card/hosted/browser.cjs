const { runCapture } = require('../lib/runner.cjs');

function validInput(value) {
  if (!value || typeof value !== 'object') return false;
  if (value.kind === 'text') return typeof value.text === 'string' && value.text.length > 0 && value.text.length <= 256;
  if (value.kind === 'key') return ['Backspace', 'Delete', 'Tab', 'Shift+Tab', 'Enter', 'Escape', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'ControlOrMeta+A'].includes(value.key);
  if (['down', 'up', 'move'].includes(value.kind)) return Number.isFinite(value.x) && Number.isFinite(value.y) && value.x >= 0 && value.x <= 1280 && value.y >= 0 && value.y <= 850;
  if (value.kind === 'wheel') return Number.isFinite(value.delta) && Math.abs(value.delta) <= 1000;
  return false;
}

async function runBrowser() {
  const job = { cancelled: false };
  let activePage, context, working = false, framing = false;
  const publish = message => { if (process.connected) process.send(message, () => {}); };
  process.on('disconnect', () => { job.cancelled = true; void job.closeBrowser?.(); });
  process.on('message', async message => {
    const reply = value => publish({ type: 'reply', id: message.id, value });
    if (message.action === 'cancel') { job.cancelled = true; await job.closeBrowser?.(); return; }
    if (message.action === 'stop') { job.stopRequested = true; return; }
    if (message.action === 'dashboard') { job.navigateRequested = true; return reply(true); }
    if (!activePage || activePage.isClosed() || job.cancelled || job.finished) return reply(null);
    try {
      if (message.action === 'frame') {
        if (framing) return reply(null);
        framing = true;
        try {
          const pages = context.pages().filter(page => !page.isClosed());
          const origin = new URL(activePage.url()).origin;
          const frame = await activePage.screenshot({ type: 'jpeg', quality: 65, timeout: 3000 });
          reply({ jpeg: frame.toString('base64'), origin, tabs: pages.map((page, id) => ({ id, origin: new URL(page.url()).origin })), active: pages.indexOf(activePage) });
          frame.fill(0);
        } finally { framing = false; }
      } else if (message.action === 'tab') {
        const pages = context.pages().filter(page => !page.isClosed());
        if (Number.isInteger(message.value) && pages[message.value]) {
          activePage = pages[message.value]; await activePage.bringToFront();
        }
        reply(true);
      } else if (message.action === 'input') {
        if (working || !validInput(message.value)) return reply(false);
        working = true;
        const value = message.value;
        try {
          if (value.kind === 'text') await activePage.keyboard.insertText(value.text);
          if (value.kind === 'key') await activePage.keyboard.press(value.key);
          if (['down', 'up', 'move'].includes(value.kind)) {
            await activePage.mouse.move(value.x, value.y);
            if (value.kind === 'down') await activePage.mouse.down();
            if (value.kind === 'up') await activePage.mouse.up();
          }
          if (value.kind === 'wheel') await activePage.mouse.wheel(0, value.delta);
          reply(true);
        } finally { value.text = ''; message.value = null; working = false; }
      } else reply(null);
    } catch { reply(null); }
  });
  await runCapture(job, { email: '', password: '' }, patch => publish({ type: 'state', patch }), {
    manualLogin: true,
    launchOptions: {
      chromiumSandbox: true,
      proxy: { server: process.env.NOWDEV_EGRESS_PROXY, bypass: '<-loopback>' },
      args: ['--disable-quic', '--force-webrtc-ip-handling-policy=disable_non_proxied_udp']
    },
    async prepareContext(browserContext, firstPage) {
      context = browserContext; activePage = firstPage;
      await context.route('**/*', route => {
        const url = new URL(route.request().url());
        return url.protocol === 'https:' && !url.username && !url.password ? route.continue() : route.abort();
      });
      const setup = page => {
        activePage = page;
        page.on('dialog', dialog => { void dialog.dismiss().catch(() => {}); });
        page.on('download', download => { void download.cancel().catch(() => {}); });
        page.on('close', () => { activePage = context.pages().filter(item => !item.isClosed()).at(-1); });
      };
      setup(firstPage);
      context.on('page', page => {
        if (context.pages().length > 5) { void page.close(); return; }
        setup(page);
      });
    },
    selectPage: page => activePage && !activePage.isClosed() ? activePage : page
  });
  if (process.connected) process.disconnect();
}

if (require.main === module) runBrowser().catch(() => { process.exitCode = 1; if (process.connected) process.disconnect(); });
module.exports = { validInput };
