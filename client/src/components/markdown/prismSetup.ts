import { PrismLight } from 'react-syntax-highlighter';
import javascript from 'react-syntax-highlighter/dist/esm/languages/prism/javascript';
import typescript from 'react-syntax-highlighter/dist/esm/languages/prism/typescript';
import jsx from 'react-syntax-highlighter/dist/esm/languages/prism/jsx';
import tsx from 'react-syntax-highlighter/dist/esm/languages/prism/tsx';
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash';
import powershell from 'react-syntax-highlighter/dist/esm/languages/prism/powershell';
import sql from 'react-syntax-highlighter/dist/esm/languages/prism/sql';
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json';
import java from 'react-syntax-highlighter/dist/esm/languages/prism/java';
import markdown from 'react-syntax-highlighter/dist/esm/languages/prism/markdown';
import markup from 'react-syntax-highlighter/dist/esm/languages/prism/markup';
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css';
import yaml from 'react-syntax-highlighter/dist/esm/languages/prism/yaml';
import regex from 'react-syntax-highlighter/dist/esm/languages/prism/regex';
import properties from 'react-syntax-highlighter/dist/esm/languages/prism/properties';
import gherkin from 'react-syntax-highlighter/dist/esm/languages/prism/gherkin';
import batch from 'react-syntax-highlighter/dist/esm/languages/prism/batch';
import http from 'react-syntax-highlighter/dist/esm/languages/prism/http';

const languages: Record<string, any> = {
  javascript,
  typescript,
  jsx,
  tsx,
  bash,
  powershell,
  sql,
  json,
  java,
  markdown,
  markup,
  css,
  yaml,
  regex,
  properties,
  gherkin,
  batch,
  http,
};

Object.entries(languages).forEach(([name, definition]) => {
  PrismLight.registerLanguage(name, definition);
});

const aliases: Record<string, string> = {
  js: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  ts: 'typescript',
  sh: 'bash',
  shell: 'bash',
  zsh: 'bash',
  html: 'markup',
  xml: 'markup',
  svg: 'markup',
  vue: 'markup',
  yml: 'yaml',
  md: 'markdown',
  ps1: 'powershell',
  pwsh: 'powershell',
  cmd: 'batch',
  bat: 'batch',
  jsonc: 'json',
};

/**
 * Map a markdown code-fence language to a registered Prism language.
 * Returns undefined for plain text or unregistered languages so the
 * highlighter falls back to rendering unhighlighted code.
 */
export function resolvePrismLanguage(language?: string): string | undefined {
  if (!language) return undefined;
  const normalized = language.toLowerCase();
  const candidate = aliases[normalized] || normalized;
  return Object.prototype.hasOwnProperty.call(languages, candidate) ? candidate : undefined;
}

export { PrismLight };
