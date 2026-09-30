// Diagnostic only: adapt one existing TS5-only dependency declaration in memory.
// No installed dependency is changed. The normal client type-check remains blocked.
const ts = require('../../client/node_modules/typescript');
const path = require('node:path');
const root = path.resolve(__dirname, '../../client');
const config = ts.readConfigFile(path.join(root, 'tsconfig.json'), ts.sys.readFile);
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
const host = ts.createCompilerHost(parsed.options), read = host.readFile;
host.readFile = file => {
  const text = read(file);
  return file.replace(/\\/g, '/').endsWith('/@types/d3-dispatch/index.d.ts') ? text.replace('const EventNames', 'EventNames') : text;
};
const diagnostics = ts.getPreEmitDiagnostics(ts.createProgram(parsed.fileNames, parsed.options, host));
const changed = diagnostics.filter(d => d.file && /ai-interview|interviewCatalog|DarkLandingComponents/.test(d.file.fileName));
console.log(ts.formatDiagnosticsWithColorAndContext(changed, { getCurrentDirectory: ts.sys.getCurrentDirectory, getCanonicalFileName: p => p, getNewLine: () => '\n' }));
console.log(`Interview file errors: ${changed.length}; other project errors: ${diagnostics.length - changed.length}.`);
process.exitCode = changed.length ? 1 : 0;
