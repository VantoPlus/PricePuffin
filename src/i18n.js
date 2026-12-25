// Copyright (c) 2026 VantoPlus. SPDX-License-Identifier: MIT

'use strict';
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { gunzipSync } = require('node:zlib');

// The application uses English message templates. Locale packs contain only data.
const { languages, catalogs, scannerPatterns, cssHelp } = JSON.parse(
  gunzipSync(readFileSync(join(__dirname, 'languages.gz'))),
);
const source = Object.keys(Object.values(catalogs)[0]);
const templates = source
  .filter((key) => key.includes('{1}'))
  .map((key) => {
    const slot =
      key.includes('“') || key.startsWith('Not saved.') || key.startsWith('Billing period')
        ? '(.+)'
        : key.startsWith('PricePuffin')
          ? '([0-9.]+)'
          : key.startsWith('Check the price')
            ? '([A-Z]{3})'
            : '(\\d+)';
    const pattern = key
      .split(/\{\d+\}/)
      .map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join(slot);
    return [key, new RegExp('^' + pattern + '$')];
  });

function isScanError(error) {
  const message = error?.message || '';
  return (
    source.includes(message) || /^Could not load the page HTTP \d{3}$/.test(message)
  );
}

function translate(text, language) {
  if (typeof text !== 'string' || !Object.hasOwn(catalogs, language)) return text;
  const dict = catalogs[language];
  const get = (key) => (Object.hasOwn(dict, key) ? dict[key] : key);
  function phrase(t) {
    if (Object.hasOwn(dict, t)) return get(t);
    for (const [key, re] of templates) {
      const m = re.exec(t);
      if (m)
        return get(key).replace(/\{(\d+)\}/g, (_, i) =>
          key === 'Not saved. {1}' ? line(m[i]) : m[i],
        );
    }
    return t.replace(
      /^Could not load the page( HTTP \d+)$/,
      (_, code) => get('Could not load the page') + code,
    );
  }
  const timeout = ' You have 3 minutes to reply.';
  function line(t) {
    if (!t || /^(?:📄 |▲ |▼ |https:\/\/|✅ \d+\. |▫️ \d+\. )/.test(t)) return t;
    if (/ — (?:\$\d+(?:\.\d{1,8})?|\d+(?:\.\d{1,8})? [A-Z]{3})$/.test(t)) return t;
    if (t.endsWith(timeout)) return line(t.slice(0, -timeout.length)) + get(timeout);
    if (t === '⚠ 🔴 Page check failed') return get('🔴 Page check failed');
    const translated = phrase(t);
    if (translated !== t) return translated;
    if (/^\/\w+ — /.test(t)) return t.replace(/^(\/\w+ — )(.+)$/, (_, cmd, d) => cmd + get(d));
    if (/^(?:Scan hours|Next check|Last check|Last complete check|Test mode ends) — /.test(t))
      return t.replace(/^(.+?) — (.+)$/, (_, name, v) => get(name) + ' — ' + get(v));
    if (/^Interval (?:— )?\d+ min$/.test(t))
      return get('Interval') + ' — ' + phrase(t.replace(/^Interval (?:— )?/, ''));
    if (/^Currency — /.test(t))
      return t.replace(
        /^Currency — (.+) · (auto-detect|CSS)$/,
        (_, currency, mode) => get('Currency') + ' — ' + currency + ' · ' + get(mode),
      );
    if (/^\d+ min · /.test(t))
      return t.replace(
        /^(\d+ min) · (.+) · (auto-detect|CSS)$/,
        (_, mins, currency, mode) => phrase(mins) + ' · ' + currency + ' · ' + get(mode),
      );
    if (/^(?:Select a page|Restore a page) · /.test(t))
      return t.split(' · ').map(phrase).join(' · ');
    if (/Missing prices — \d+ of \d+$/.test(t))
      return t.replace(/Missing prices — \d+ of \d+$/, phrase);
    if (/^(?:▶ )?\d+\. .+ · \d+ min(?: · paused)?$/.test(t))
      return t.replace(
        /(\d+ min)( · paused)?$/,
        (_, mins, paused) => phrase(mins) + (paused ? ' · ' + get('paused') : ''),
      );
    if (t.endsWith(' · ⚠ 🔴 Page check failed'))
      return t.replace('⚠ 🔴 Page check failed', get('🔴 Page check failed'));
    if (t.includes(' · ')) {
      const header = t.replace(
        / · (Items — \d+(?: · \d+ min)?|paused|running|waiting for a check|check failed|Choose items|monthly billing)$/,
        (_, suffix) => ' · ' + phrase(suffix),
      );
      if (header !== t) return header;
    }
    const i = t.lastIndexOf(' — ');
    if (i >= 0) return t.slice(0, i + 3) + phrase(t.slice(i + 3));
    return t;
  }
  return text.split('\n').map(line).join('\n');
}

function localizedCommands(commands, language) {
  return commands.map((c) => ({ ...c, description: translate(c.description, language) }));
}
module.exports = { translate, localizedCommands, languages, isScanError, scannerPatterns, cssHelp };
