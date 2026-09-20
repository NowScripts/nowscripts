const { EMPTY, parseDashboardResponses } = require('./model.cjs');

const REQUIRED = ['points', 'keys', 'level', 'mainline', 'micro', 'accreditation', 'suite', 'inprogress', 'completed', 'achievements'];
function isDashboardResponse(url) {
  try {
    const parsed = new URL(url);
    return parsed.origin === 'https://learning.servicenow.com' && parsed.pathname.startsWith('/api/');
  } catch { return false; }
}

// Retain only normalized card values. Never retain response headers or raw bodies.
function createCollector() {
  const data = { ...EMPTY };
  let updated = 0;
  return {
    add(text) {
      let parsed;
      try { parsed = parseDashboardResponses([text]); } catch { return false; }
      let changed = false;
      for (const key of Object.keys(EMPTY)) {
        if (parsed[key] !== null && parsed[key] !== data[key]) {
          data[key] = parsed[key]; changed = true;
        }
      }
      if (changed) updated = Date.now();
      return changed;
    },
    get data() { return { ...data }; },
    get hasData() { return Object.values(data).some(value => value !== null); },
    get complete() { return REQUIRED.every(key => data[key] !== null); },
    get missing() { return REQUIRED.filter(key => data[key] === null); },
    get updated() { return updated; }
  };
}

exports.isDashboardResponse = isDashboardResponse;
exports.createCollector = createCollector;
