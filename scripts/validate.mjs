import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const manifest = read('orca-plugin.json');
const reference = read('reference/orca.json');
const catalog = read('locales/vi-VN.json');
const keepEnglish = read('scripts/keep-english.json').terms;
const forbiddenTerms = Object.entries(read('scripts/forbidden-terms.json').terms);
const word = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const keepPatterns = keepEnglish.map(t => typeof t === 'string' ? { term: t } : t)
  .map(({ term, except = [] }) => [term, new RegExp(`(?<![\\p{L}\\d-])${word(term)}(?:s|es|ed|ing)?(?![\\p{L}\\d-])`, 'iu'), except.map(e => new RegExp(e))]);
const forbiddenPatterns = forbiddenTerms.map(([t, use]) => [t, use, new RegExp(`(?<!\\p{L})${word(t)}(?!\\p{L})`, 'iu')]);
const errors = [];
const warnings = [];
function flatten(node, prefix = '', result = {}) {
  for (const [key, value] of Object.entries(node)) {
    const full = prefix ? `${prefix}.${key}` : key;
    if (!key || key.length > 128 || key.includes('.') || ['__proto__', 'prototype', 'constructor'].includes(key)) errors.push(`Invalid key: ${full}`);
    if (typeof value === 'string') result[full] = value;
    else if (value && typeof value === 'object' && !Array.isArray(value)) flatten(value, full, result);
    else errors.push(`Invalid value: ${full}`);
  }
  return result;
}
const translated = flatten(catalog);
reference.entries = Object.fromEntries(Object.entries(flatten(reference.entries)).map(([key, text]) => [key, { text }]));
const tokens = text => [...text.matchAll(/\{\{[^{}]+\}\}|\$\{[^{}]+\}|(?<!\{)\{[A-Za-z_][\w.:-]*\}(?!\})|%[sdif]/g)].map(m => m[0]).sort().join('|');
const forbidden = /[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u2028\u2029\ufeff]|\p{Bidi_Control}/u;
const stripLiterals = s => s.replace(/`[^`]*`/g, '').replace(/<[^>]*>/g, '').replace(/\{\{[^}]*\}\}|\$\{[^}]*\}|\{[A-Za-z_][\w.:-]*\}/g, '');
const countBackslashes = s => (s.match(/\\/g) || []).length;
for (const [key, source] of Object.entries(reference.entries)) {
  const value = translated[key];
  if (typeof value !== 'string' || (!value.trim() && source.text.trim())) { errors.push(`Missing: ${key}`); continue; }
  if (tokens(source.text) !== tokens(value)) errors.push(`Placeholder mismatch: ${key}`);
  const srcCheck = stripLiterals(source.text);
  const valCheck = stripLiterals(value);
  for (const [term, re, except] of keepPatterns) if (re.test(srcCheck) && !except.some(e => e.test(srcCheck)) && !re.test(valCheck)) errors.push(`Keep "${term}" in English: ${key}`);
  for (const [term, use, re] of forbiddenPatterns) if (re.test(valCheck)) errors.push(`Forbidden "${term}" (use "${use}"): ${key}`);
  if (countBackslashes(source.text) !== countBackslashes(value)) errors.push(`Backslash count changed: ${key}`);
  const inlineCode = s => [...s.matchAll(/`([^`]+)`/g)].map(m => m[1]).sort().join('|');
  if (inlineCode(source.text) !== inlineCode(value)) errors.push(`Inline code changed: ${key}`);
  for (const [label, pattern] of Object.entries({
    URL: /https?:\/\/[A-Za-z0-9][^\s<>"`\])]+/g,
    tag: /<\/?[A-Za-z][A-Za-z0-9_-]*>/g,
  })) {
    const literals = s => [...s.matchAll(pattern)].map(m => m[0].replace(/[.,;:]$/, '')).sort().join('|');
    if (literals(source.text) !== literals(value)) errors.push(`${label} changed: ${key}`);
  }
  if (forbidden.test(value)) errors.push(`Forbidden control character: ${key}`);
  if (/\[\[\[|ZXQ\d+QXZ|ORCA_\d+/.test(value)) errors.push(`Translation marker: ${key}`);
  if (value.includes('\n') && !source.text.includes('\n')) errors.push(`Added line break: ${key}`);
  if (value.split('\n').length !== source.text.split('\n').length) errors.push(`Line break count changed: ${key}`);
  if (value.length > Math.min(8192, Math.max(64, source.text.length * 4))) errors.push(`Overlong translation: ${key}`);
  if (/[\p{Script=Hangul}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(value) && !/[\p{Script=Hangul}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(source.text)) errors.push(`Unexpected foreign script: ${key}`);
  if (value === source.text && source.text.trim() && source.text.trim().split(/\s+/).length >= 5) warnings.push(key);
}
for (const key of Object.keys(translated)) if (!reference.entries[key]) warnings.push('Extra key: ' + key);
if (fs.statSync(path.join(root, 'locales/vi-VN.json')).size > 2 * 1024 * 1024) errors.push('Language file exceeds 2 MiB: the marketplace holds it for size review');
if (manifest.id !== 'vietnamese' || manifest.execution !== 'data') errors.push('Unexpected plugin identity or execution mode');
if (manifest.publisher !== 'chuccv') errors.push('Publisher must match repository owner');
if (manifest.engines?.orca !== '>=1.4.293') errors.push('Engine requirement must match minimum supported Orca version');
if (manifest.contributes?.languagePacks?.[0]?.path !== 'locales/vi-VN.json') errors.push('Invalid language pack path');
console.log(JSON.stringify({ version: manifest.version, orcaBaseline: reference.version, referenceKeys: Object.keys(reference.entries).length, translatedKeys: Object.keys(translated).length, errors: errors.length, warnings: warnings.length }, null, 2));
if (errors.length) { console.error(errors.slice(0, 80).join('\n')); process.exitCode = 1; }
if (warnings.length) console.error('Untranslated (identical to English): ' + warnings.slice(0, 40).join(', '));
