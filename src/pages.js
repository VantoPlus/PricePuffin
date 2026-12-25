// Copyright (c) 2026 VantoPlus. SPDX-License-Identifier: MIT

'use strict';
const { MINUTES, WINDOW, testing, visitWindow } = require('./traffic');
const { isScanError, languages, scannerPatterns, cssHelp } = require('./i18n');
const {
  validate,
  loadConfig,
  next,
  timing,
  record,
  command,
  enqueue,
  readPrices,
  settings,
  button,
  time,
  zoneName, systemZone, scheduled,
  id,
  norm,
  currencies,
  money,
} = require('./logic');
const { publicUrl } = require('./network');
const { commands } = require('./telegram');

function setZone(s, zone) {
  s.timeZone = zone;
  for (const page of s.pages) page.timeZone = zone;
}

function chooseZone(s, arg) {
  const selected = arg === 'system' ? systemZone() : zoneName(arg);
  if (selected) setZone(s, selected);
  const names = [...new Set([s.timeZone, systemZone(), 'UTC'].filter(Boolean))];
  const keys = [];
  const pick = (name) => button((name === s.timeZone ? '✓ ' : '') + name, '/timezone ' + name);
  while (names.length) keys.push(names.splice(0, 2).map(pick));
  keys.push([button('Use system time zone', '/timezone system')]);
  keys.push([button('Overview', '/status'), button('Settings', '/settings')]);
  const lines = [arg && !selected ? 'Invalid time zone' : 'Time zone', s.timeZone,
    time(Date.now(), s.timeZone), '', '/timezone ±HH:MM'];
  return globalReply(s, lines.join('\n'), keys);
}

function language(s, arg) {
  if (Object.hasOwn(languages, arg)) s.language = arg;
  const choices = Object.entries(languages).map(([code, label]) =>
    button((s.language === code ? '✓ ' : '') + label, '/language ' + code),
  );
  const rows = [];
  while (choices.length) rows.push(choices.splice(0, 2));
  rows.push([button('Pages', '/pages'), button('Settings', '/settings')]);
  globalReply(s, '🌐 ' + languages[s.language] + ' · /language', rows);
}
const active = (s) => s.pages.filter((p) => !p.archived);
const used = (s) => active(s).reduce((n, p) => n + p.settings.items.length, 0);
const quota = (s) => 'Items tracked — ' + used(s);
const current = (s) => active(s).find((p) => p.id === s.selected);
const auto = { mode: 'auto', cycle: '', header: '', row: '', price: '', name: '' };
const runtime = (p, c) => ({
  frameDomain: c.frameDomains?.[p.settings.url],
  ...p.spec,
  ...p.settings,
  browser: c.browser,
  executablePath: c.executablePath,
});
const globalMenu = [
  [button('Pages', '/pages'), button('Add a page', '/newpage')],
  [button('Overview', '/status'), button('Settings', '/settings')],
];
const globalReply = (s, t, k = globalMenu) => enqueue(s, t, k);

function spec(x) {
  const mode = x.mode || 'css';
  const d = {
    mode,
    cycle: x.cycle || '',
    header: x.header || '',
    row: x.row || '',
    name: x.name || '',
    price: x.price || '',
    currency: x.currency || 'USD',
    url: x.url,
    minutes: x.minutes,
    items: x.items,
  };
  validate(d);
  return d;
}

function definitions(c) {
  const configs = c.pages;
  if (!Array.isArray(configs)) throw Error('config');
  const seen = new Set();
  const list = configs.map((x) => {
    if (
      typeof x.id !== 'string' ||
      !/^[-a-zA-Z0-9_]{1,16}$/.test(x.id) ||
      seen.has(x.id) ||
      !validLabel(x.label)
    )
      throw Error('config');
    seen.add(x.id);
    return { id: x.id, label: x.label, spec: spec(x) };
  });
  return list;
}
const validLabel = (x) =>
  typeof x === 'string' && !!x.trim() && x.length <= 48 && !/[\r\n]/.test(x);

function newPage(d, c) {
  const p = { ...d };
  loadConfig(p, { ...d.spec, telegram: c.telegram });
  return p;
}

function boot(s, c) {
  const list = definitions(c);
  const bound = c.telegram.token.split(':')[0] + '@' + c.telegram.chat_id;
  if (!/^\d+@\d+$/.test(bound) || (s.bound && s.bound !== bound)) throw Error('binding');
  if (!s.pages) {
    if (s.bound) throw Error('config');
    Object.assign(s, { timeZone: c.initialZone, language: c.language || 'en', bound,
      offset: c.telegram.offset, queue: [], pages: [], selected: list[0]?.id });
    if (!list.length) enqueue(s, 'PricePuffin 0.9.1\n/newpage',
      [[button('Add a page', '/newpage'), button('Settings', '/settings')], [button('CoinCodex · BTC + ETH · 5 min', '/coincodex')]], 'welcome');
  }
  if (!Object.hasOwn(languages, s.language)) s.language = 'en';
  for (const p of s.pages) {
    delete p.trashed;
    if (p.origin && !list.some((x) => x.id === p.id)) p.archived = true;
  }
  if (s.deletedConfigIds) s.deletedConfigIds = s.deletedConfigIds.filter(key => list.some(d => d.id === key));
  for (const d of list) {
    if (s.deletedConfigIds?.includes(d.id)) continue;
    let p = s.pages.find((x) => x.id === d.id);
    if (!p) {
      p = newPage(d, c);
      p.origin = d;
      s.pages.push(p);
    } else {
      if (!p.origin) throw Error('config');
      if (p.origin.label !== d.label) p.label = d.label;
      const keys = Object.keys(d.spec).filter(
        (k) => JSON.stringify(p.origin.spec[k]) !== JSON.stringify(d.spec[k]),
      );
      for (const key of keys) {
        p.spec[key] = d.spec[key];
        if (['url', 'minutes', 'items'].includes(key)) p.settings[key] = d.spec[key];
      }
      if (keys.some((k) => k !== 'minutes')) {
        p.current = [];
        p.force = true;
        p.currency = d.spec.currency;
        p.checked = p.good = 0;
        p.issue = '';
        p.announced = false;
        p.verified = false;
        p.revision = id();
      }
      p.origin = d;
    }
  }
  for (const p of s.pages) if (!p.archived) validate(runtime(p, c));
  setZone(s, zoneName(s.timeZone) || 'UTC');
  if (!current(s)) s.selected = active(s)[0]?.id;
}

function out(s, p) {
  for (const msg of p.queue.splice(0)) {
    msg.pageId = p.id;
    msg.text = '📄 ' + p.label + '\n' + msg.text;
    if (msg.keys && msg.kind !== 'change') {
      msg.keys = msg.keys.map((row) =>
        row.map((b) =>
          button(
            b.text,
            '#' + p.id + ' ' + (b.callback_data === '/status' ? '/detail' : b.callback_data),
          ),
        ),
      );
      if (msg.kind === 'initial' || msg.text.includes('⚙ Settings'))
        msg.keys.push([button('App settings', '/settings')]);
      if (!msg.keys.flat().some((b) => b.callback_data.endsWith(' /pages')))
        msg.keys.push([button('Pages', '/pages'), button('Overview', '/status')]);
    }
    s.queue.push(msg);
  }
}

function overview(s) {
  const blocks = active(s).map((p, i) => {
    const mode = p.paused
      ? 'paused'
      : p.issue
        ? '⚠ ' + p.issue
        : !p.checked
          ? 'waiting for a check'
          : 'running';
    return [
      (p.id === s.selected ? '▶ ' : '') + (i + 1) + '. ' + p.label + ' · ' + mode,
      new URL(p.settings.url).hostname +
        ' · Items — ' +
        p.settings.items.length +
        ' · ' +
        (testing(p) ? 2 : p.settings.minutes) +
        ' min',
      'Last check — ' + time(p.checked, s.timeZone),
      p.paused ? '' : 'Next check — ' + (next(p) <= Date.now() ? 'queued' : time(next(p), s.timeZone)),
      testing(p) ? 'Test mode ends — ' + time(p.testUntil, s.timeZone) : '',
    ]
      .filter(Boolean)
      .join('\n');
  });
  return globalReply(
    s,
    [
      'PricePuffin 0.9.1 · Pages — ' + blocks.length,
      quota(s),
      'Messages queued — ' + s.queue.length,
      ...blocks,
      '/pages — select a page · /detail — prices and status',
    ].join('\n\n'),
  );
}

function listPages(s, archive = false, from = 0) {
  const link = archive ? '/archives ' : '/list ';
  const pages = s.pages.filter((p) => !!p.archived === archive);
  const part = pages.slice(from, from + 10);
  const keys = part.map((p) => [
    button(
      (!archive && p.id === s.selected ? '✓ ' : '') +
        p.label +
        ' · Items — ' +
        p.settings.items.length,
      (archive ? '/saved ' : '/pick ') + p.id,
    ),
    ...(archive ? [button('Delete Forever', '/deletepage ' + p.id)] : []),
  ]);
  if (from) keys.push([button('Previous', link + (from - 10))]);
  if (from + 10 < pages.length)
    keys.push([button('Next', link + (from + 10))]);
  if (archive && pages.length) keys.push([button('Empty Archive', '/emptyarchive')]);
  if (!archive) keys.push([button('＋ Add page', '/newpage'), button('View Archive', '/archives')]);
  globalReply(
    s,
    [
      archive ? 'View Archive' : 'Select a page · ' + quota(s),
      ...part.map(
        (p, i) =>
          i +
          from +
          1 +
          '. ' +
          p.label +
          ' · ' +
          p.settings.minutes +
          ' min' +
          (p.paused ? ' · paused' : '') +
          '\n' +
          p.settings.url,
      ),
    ].join('\n'),
    keys,
  );
}

function show(s, p, c) {
  s.selected = p.id;
  settings(p, runtime(p, c));
  out(s, p);
}
const steps = ['label', 'url', 'minutes', 'currency', 'mode', 'css', 'items', 'preview'];

function ask(s, d, error = '') {
  d.expires = Date.now() + 900000;
  d.nonce = id();
  s.draft = d;
  const a = d.data,
    k = d.step;
  const one = (t, v) => button(t, '/step ' + d.nonce + ' ' + v);
  let text = '',
    keys = [];
  switch (k) {
    case 'label':
      text = 'Enter a page name of up to 48 characters.';
      break;
    case 'url':
      text = 'Send the full public HTTPS URL. Omit passwords and other secrets.\nHTML · XLS · XLSX · CSV · TSV · JSON';
      break;
    case 'minutes':
      text = 'How often should I check? Enter a number of minutes from 5 to 10080.';
      keys = [[5, 10, 30, 60].map((n) => one(n + ' min', n))];
      break;
    case 'currency': {
      const regions = scannerPatterns.regions;
      const codes = d.allCurrencies ? [...currencies].sort() : [...new Set(Object.values(regions[s.language] || regions.en))];
      text = 'Choose the currency to use for prices without a symbol. Marked prices must match.';
      for (let i = 0; i < codes.length; i += 4)
        keys.push(codes.slice(i, i + 4).map(code => one(code, code)));
      keys.push([one(d.allCurrencies ? 'Suggested currencies' : 'All currencies', 'currencies')]);
      break;
    }
    case 'items':
      return picker(s, d, error);
    case 'mode':
      text =
        'How should I find prices? Try auto-detection first. For complex pages, use CSS selectors.';
      keys = [[one('Auto-detect', 'auto'), one('Use CSS', 'css')]];
      break;
    case 'css':
      text =
        'Send three CSS selectors, one per line, for the container, name and price. For example\n.product\n.title\n.price\nYou can add two lines for the active billing period button text and the column heading (for td:nth-child(N)). Use - to skip a line.';
      break;
    case 'preview':
      text = [
        a.label,
        a.url,
        a.minutes + ' min · ' + a.currency + ' · ' + (a.mode === 'auto' ? 'auto-detect' : 'CSS'),
        a.cycle || '',
        'Check the matches',
        ...d.rows.map((r) => r.item + ' → ' + r.name + ' · ' + money(r.amount, a.currency)),
        'Save these settings?',
      ]
        .filter(Boolean)
        .join('\n');
      keys = [[one('Save', 'save'), one('Edit items', 'items')]];
      if (!/\.(xlsx?|csv|tsv|json)$/i.test(new URL(a.url).pathname))
        keys.push([one('Price detection', 'mode')]);
      break;
  }
  if (k === 'mode' || k === 'css') keys.push([one('How to find CSS selectors', 'csshelp')]);
  if (k !== 'preview' && a[k] !== undefined && a[k] !== '' && k !== 'css') {
    const v = a[k];
    text += '\nCurrent value\n' + v;
    keys.push([one('Keep current value', 'keep')]);
  }
  if (error && k === 'mode') keys.push([one('Currency', 'currency'), one('URL', 'url')]);
  keys.push([...(k !== 'label' ? [one('Back', 'back')] : []), one('Cancel', 'cancel')]);
  globalReply(
    s,
    [error, d.edit ? 'Edit page' : 'New page', text].filter(Boolean).join('\n\n'),
    keys,
  );
}

async function advance(s, c, text, scan) {
  const d = s.draft;
  if (!d || d.expires < Date.now()) {
    delete s.draft;
    return globalReply(s, 'This session expired. Open /pages.');
  }
  let action;
  if (text.startsWith('/step ')) {
    const [, nonce, cmd] = text.split(' ');
    if (nonce !== d.nonce) return globalReply(s, 'This button expired. Use the latest prompt.');
    action = cmd;
    if (d.step === 'mode' || d.step === 'css') {
      if (cmd === 'cssreturn') return ask(s, d);
      if (cmd === 'csshelp') {
        d.nonce = id();
        d.expires = Date.now() + 900000;
        const one = (label, key) => button(label, '/step ' + d.nonce + ' ' + key);
        return globalReply(s, cssHelp[s.language] || cssHelp.en, [
          [one('Use CSS', 'css')],
          [one('Back', 'cssreturn'), one('Cancel', 'cancel')],
        ]);
      }
    }
    if (cmd === 'cancel') {
      delete s.draft;
      const page = active(s).find(p => p.id === d.edit);
      return page ? show(s, page, c) : listPages(s);
    }
    if (d.step === 'currency' && (cmd === 'currencies' || (cmd === 'back' && d.allCurrencies))) {
      d.allCurrencies = !d.allCurrencies;
      return ask(s, d);
    }
    if (cmd === 'back') {
      d.step = d.step === 'items' ? (d.previousMode || 'mode') : steps[Math.max(0, steps.indexOf(d.step) - 1)];
      return ask(s, d);
    }
    if (['mode', 'items', 'currency', 'url'].includes(cmd)) {
      d.step = cmd;
      return ask(s, d);
    }
    text = cmd;
  }
  const a = d.data,
    k = d.step;
  const retry = (t) => ask(s, d, t);
  if (k === 'items') return pickItems(s, c, d, text, action, scan);
  if (k === 'preview') {
    if (action !== 'save') return retry('Tap Save to confirm.');
    if (Date.now() - d.previewed > 120000 || Date.now() - d.sample >= WINDOW)
      return preview(s, c, d, scan);
    let p = active(s).find((p) => p.id === d.edit);
    if (d.edit && !p) {
      delete s.draft;
      return listPages(s);
    }
    const fresh = { id: p?.id || id(), label: a.label, spec: spec(a) };
    if (!p) {
      p = newPage(fresh, c);
      p.timeZone = s.timeZone;
      s.pages.push(p);
    } else {
      if (p.checked > d.sample) return preview(s, c, d, scan);
      Object.assign(p, fresh);
      p.settings = { items: a.items, minutes: a.minutes, url: a.url };
      p.currency = a.currency;
      p.revision = id();
      delete p.confirmation;
      delete p.prompt;
    }
    s.selected = p.id;
    delete s.draft;
    record(p, runtime(p, c), d.rows, d.sample, '✅ Settings saved');
    out(s, p);
    return;
  }
  if (action !== 'keep') {
    if (k === 'label') {
      if (
        !validLabel(text) ||
        active(s).some((p) => p.id !== d.edit && norm(p.label) === norm(text))
      )
        return retry('Choose a short, unique name.');
      a.label = text;
    }
    if (k === 'url') {
      if (!publicUrl(text))
        return retry('Enter a public HTTPS URL with a domain name and the standard port.');
      a.url = new URL(text).href;
    }
    if (k === 'minutes') {
      if (!/^\d+$/.test(text) || +text < MINUTES || +text > 10080)
        return retry('Enter a whole number of minutes from 5 to 10080.');
      a.minutes = +text;
    }
    if (k === 'currency') {
      if (!currencies.includes(text.toUpperCase()))
        return retry('Choose a currency from the list.');
      delete d.allCurrencies;
      a.currency = text.toUpperCase();
      if (/\.(xlsx?|csv|tsv|json)$/i.test(new URL(a.url).pathname)) {
        Object.assign(a, auto);
        d.previousMode = 'currency';
        return discover(s, c, d, scan);
      }
    }
    if (k === 'mode') {
      if (text === 'auto') Object.assign(a, auto);
      else if (text === 'css') {
        d.step = 'css';
        return ask(s, d);
      } else return retry('Tap a button to choose a detection method.');
    }
    if (k === 'css') {
      const lines = text.split(/\r?\n/).map((x) => (x.trim() === '-' ? '' : x.trim()));
      if (
        lines.length < 3 ||
        lines.length > 5 ||
        lines.slice(0, 3).some((v) => !v || v.length > 300)
      )
        return retry('Enter three selectors, one per line.');
      const [row, name, price, cycle = '', header = ''] = lines;
      Object.assign(a, { mode: 'css', row, name, price, cycle, header });
    }
  }
  if (k === 'mode' || k === 'css') {
    d.previousMode = k;
    return discover(s, c, d, scan);
  }
  d.step = steps[steps.indexOf(k) + 1];
  return ask(s, d);
}

function denied(s, d) {
  d.step = 'url';
  return ask(s, d, 'HTTP 403. Access denied before price detection. CSS cannot help. Try a public product URL or cancel.');
}

async function preview(s, c, d, scan) {
  const a = d.data;
  d.step = 'items';
  try {
    validate(a);
  } catch {
    return ask(s, d, 'Check the page settings.');
  }
  const rows = await readPrices(
    { ...a, browser: c.browser, executablePath: c.executablePath },
    scan,
  );
  const bad = rows.filter((x) => x.error);
  if (bad.some((r) => r.error === 'Could not load the page HTTP 403')) return denied(s, d);
  if (bad.length)
    return ask(s, d, 'Not saved. ' + bad.map((x) => x.item + ' — ' + x.error).join('\n'));
  d.rows = rows;
  d.sample = rows.observedAt ?? Date.now();
  d.previewed = Date.now();
  d.step = 'preview';
  return ask(s, d);
}

async function discover(s, c, d, scan) {
  let info = '';
  d.suggestions = [];
  try {
    const rows = await scan({
      ...d.data,
      items: [],
      discover: true,
      browser: c.browser,
      executablePath: c.executablePath,
    });
    d.suggestions = rows.filter((r) => !r.error && r.name && r.name.length <= 160).slice(0, 20);
  } catch (e) {
    if (e.message === 'Could not load the page HTTP 403') return denied(s, d);
    info = isScanError(e) ? e.message : 'Could not load suggested items.';
  }
  d.data.items = d.data.items || [];
  d.step = 'items';
  return ask(s, d, info);
}

function picker(s, d, error = '') {
  const a = d.data,
    options = d.suggestions || [];
  const one = (t, v) => button(t, '/step ' + d.nonce + ' ' + v);
  const checked = new Set(a.items.map(norm));
  const keys = options.map((r, i) => [
    one(
      (checked.has(norm(r.name)) ? '✅ ' : '▫️ ') +
        (i + 1) +
        '. ' +
        money(r.amount, a.currency) +
        ' · ' +
        Array.from(r.name).slice(0, 42).join(''),
      'toggle' + i,
    ),
  ]);
  const names = a.items.slice(-4).join(', ');
  const text = [
    error,
    a.label + ' · Choose items',
    options.length
      ? 'Suggestions — ' + options.length + ' (up to 20). Tap the items to track.'
      : 'No suggestions found. Enter item names or adjust price detection.',
    'To add more items, send names or unique parts of names, one per line. You can send several messages.',
    'Selected — ' + a.items.length + (names ? '\n' + (a.items.length > 4 ? '… ' : '') + names : ''),
    'Tap Check to verify the entire list.',
  ]
    .filter(Boolean)
    .join('\n');
  keys.push(
    [one('Check (' + a.items.length + ')', 'test'), one('Clear selection', 'clear')],
    [one('Price detection', 'mode')],
    [one('Back', 'back'), one('Cancel', 'cancel')],
  );
  enqueue(s, text, keys, 'picker');
}

async function pickItems(s, c, d, text, action, scan) {
  const a = d.data;
  d.expires = Date.now() + 900000;
  if (action === 'test') {
    if (!a.items.length) return picker(s, d, 'Select at least one item.');
    return preview(s, c, d, scan);
  }
  if (action === 'clear') a.items = [];
  else if (action?.startsWith('toggle')) {
    const row = d.suggestions[Number(action.slice(6))];
    if (!row) return picker(s, d, 'This item is unavailable.');
    const i = a.items.findIndex((n) => norm(n) === norm(row.name));
    if (i < 0) a.items.push(row.name);
    else a.items.splice(i, 1);
  } else if (!action) {
    const names = text
      .split(/\r?\n/)
      .map((x) => x.trim())
      .filter(Boolean);
    if (names.some((x) => x.length > 160))
      return picker(s, d, 'Each name can contain up to 160 characters.');
    const seen = new Set(a.items.map(norm));
    for (const n of names)
      if (!seen.has(norm(n))) {
        a.items.push(n);
        seen.add(norm(n));
      }
  }
  return picker(s, d);
}

function due(s) {
  return active(s)
    .filter((p) => !p.paused || p.manual)
    .map((p) => ({ p, at: p.manual ? 0 : p.checked > Date.now() + 60000 ? scheduled(p, s.timeZone, 0) : next(p) }))
    .sort((a, b) => a.at - b.at)[0];
}

async function scanPage(s, p, c, scan) {
  const testRun = testing(p);
  const info = { ...runtime(p, c), testUntil: p.testUntil },
    revision = p.revision,
    at = p.checked;
  const rows = await readPrices(info, scan);
  if (p.archived || p.revision !== revision || at !== p.checked || (p.paused && !p.manual))
    return false;
  record(p, runtime(p, c), rows, rows.observedAt ?? Date.now(), !!p.manual, testRun);
  p.manual = false;
  out(s, p);
  return true;
}
// A button identifies an immutable history entry, not the current page selection.

function itemHistory(s, callback) {
  const [, pageId, entryId, offset] = callback.split(' ');
  const page = s.pages.find((p) => p.id === pageId);
  const ref = page?.history[Number(entryId)];
  const start = Number(offset);
  if (!ref || !publicUrl(ref.url) || !Number.isSafeInteger(start) || start < 0)
    return globalReply(s, 'Record not found.');
  const rows = page.history.filter(
    (e) =>
      e.url === ref.url &&
      e.cycle === ref.cycle &&
      (e.currency || 'USD') === (ref.currency || 'USD') &&
      norm(e.item || e.name) === norm(ref.item || ref.name) &&
      norm(e.name) === norm(ref.name),
  );
  const size = 12;
  if (start >= rows.length) return globalReply(s, 'Record not found.');
  const title =
    '📄 ' +
    page.label +
    ' · ' +
    (Math.floor(start / size) + 1) +
    '/' +
    Math.max(1, Math.ceil((rows.length - 1) / size));
  const lines = rows
    .slice(1)
    .reverse()
    .slice(start, start + size)
    .map((e) => {
      const price = money(e.amount, e.currency);
      const change = (e.event === 'UP' ? ' ▲ ' : ' ▼ ') + money(e.old, e.currency) + ' → ';
      return time(Date.parse(e.time), s.timeZone) + '   ' + change + price;
    });
  const nav = [];
  const action = (n) => '/log ' + pageId + ' ' + entryId + ' ' + n;
  if (start) nav.push(button('Previous', action(Math.max(0, start - size))));
  if (start + size < rows.length - 1) nav.push(button('Next', action(start + size)));
  const keys = [[{ text: 'Open page', url: ref.url }]];
  if (nav.length) keys.unshift(nav);
  globalReply(
    s,
    [
      title,
      'Price history',
      '• ' + ref.name,
      'Initial price',
      money(rows[0].amount, ref.currency) + ' · ' + time(Date.parse(rows[0].time), s.timeZone),
      ...lines,
    ].join('\n'),
    keys,
  );
}

function archivedPrices(s, page, offset = 0) {
  if (!page?.archived) return listPages(s, true);
  const items = new Map();
  page.history.forEach((e, i) => {
    const key = JSON.stringify([e.url, e.cycle, e.currency || 'USD', norm(e.item || e.name), norm(e.name)]);
    items.set(key, [e, i]);
  });
  const start = Number.isSafeInteger(offset) && offset >= 0 && offset < items.size ? offset : 0;
  const rows = [...items.values()].slice(start, start + 8);
  const keys = rows.map(([e, i]) => [button(e.name.slice(0, 48) + ' — ' + money(e.amount, e.currency),
    '/log ' + page.id + ' ' + i + ' 0')]);
  const nav = [];
  const link = '/saved ' + page.id + ' ';
  if (start) nav.push(button('Previous', link + Math.max(0, start - 8)));
  if (start + 8 < items.size) nav.push(button('Next', link + (start + 8)));
  if (nav.length) keys.push(nav);
  keys.push([button('Restore page', '/activate ' + page.id)]);
  keys.push([button('View Archive', '/archives')]);
  return globalReply(s, ['📄 ' + page.label, page.settings.url, page.settings.minutes + ' min',
    rows.length ? 'Select an item to view its price history.' : 'No saved prices.'].join('\n'), keys);
}

async function route(s, c, text, scan) {
  if (/^\/log [-a-zA-Z0-9_]+ \d+ \d+$/.test(text)) return itemHistory(s, text);
  const scoped = text.match(/^#([-a-zA-Z0-9_]+) (\/.+)$/);
  if (scoped) {
    if (scoped[2] === '/history' && s.pages.some(x => x.archived && x.id === scoped[1]))
      return archivedPrices(s, s.pages.find(x => x.id === scoped[1]));
    if (!active(s).some((p) => p.id === scoped[1]))
      return globalReply(s, 'This page is archived. Open /restore.');
    s.selected = scoped[1];
    text = scoped[2];
  }
  if (/^\/language(?:@\w+)?(?: |$)/.test(text)) return language(s, text.split(/\s+/)[1]);
  if (text.startsWith('/step ') || (s.draft && !text.startsWith('/')))
    return advance(s, c, text, scan);
  const [raw, ...args] = text.split(/\s+/);
  const cmd = raw.toLowerCase().split('@')[0],
    arg = args.join(' ');
  const p = current(s);
  const pending = s.action;
  delete s.action;
  delete s.draft;
  for (const other of s.pages)
    if (other !== p) {
      delete other.prompt;
      delete other.confirmation;
    }
  if (p && cmd.startsWith('/') && cmd !== '/confirm') {
    delete p.prompt;
    delete p.confirmation;
  }
  switch (cmd) {
    case '/settings':
      if (scoped && p) return show(s, p, c);
      return globalReply(s, ['App settings', '🌐 ' + languages[s.language], s.timeZone,
        'Push notifications', 'Allow Telegram notifications on your phone and unmute this chat. Lock your screen after starting the test.'].join('\n'), [
        [button('🌐 Language', '/language'), button('Time zone', '/timezone')],
        [button('Test notification', '/push')],
        ...(p ? [[button('Page settings', '/pick ' + p.id)]] : []),
        [button('Pages', '/pages'), button('View Archive', '/archives')],
      ]);
    case '/push':
      s.pushAt = Date.now() + 15000;
      return globalReply(s, 'Lock your phone. A test notification will be sent in 15 seconds.', [[button('Settings', '/settings')]]);
    case '/saved':
    case '/restore':
      return archivedPrices(s, s.pages.find(x => x.id === args[0]), Number(args[1]));
    case '/timezone':
      return chooseZone(s, arg);
    case '/start':
    case '/menu':
      return enqueue(s, 'PricePuffin 0.9.1\nMain menu', [
        [button('Overview', '/status')],
        [button('Pages', '/pages'), button('Add a page', '/newpage')],
        [button('Settings', '/settings'), button('View Archive', '/archives')],
        [button('CoinCodex · BTC + ETH · 5 min', '/coincodex')],
        [button('Help', '/help')],
      ], 'home');
    case '/status':
      return overview(s);
    case '/pages':
    case '/list':
      return listPages(s, false, +arg || 0);
    case '/deletepage':
    case '/emptyarchive': {
      const all = cmd === '/emptyarchive';
      const targets = s.pages.filter(x => x.archived && (all || x.id === arg));
      if (!targets.length) return listPages(s, true);
      s.action = { type: 'purge', all, ids: targets.map(x => x.id), code: id(), expires: Date.now() + 180000 };
      const question = all ? 'Permanently delete all archived pages and their history? (' + targets.length + ')'
        : 'Permanently delete “' + targets[0].label + '” and its history?' + '\n' + targets[0].settings.url;
      return globalReply(s, question, [[
        button(all ? 'Delete All Forever' : 'Delete Forever', '/purgeyes ' + s.action.code),
        button('Cancel', '/archives'),
      ]]);
    }
    case '/purgeyes': {
      if (pending?.type !== 'purge' || pending.code !== arg || !(pending.expires > Date.now()))
        return globalReply(s, 'This confirmation expired.');
      const ids = new Set(pending.ids);
      const targets = s.pages.filter(x => x.archived && (pending.all || ids.has(x.id)));
      if (!ids.size || targets.length !== ids.size || targets.some(x => !ids.has(x.id)))
        return globalReply(s, 'This confirmation expired.');
      for (const page of targets) if (page.origin) (s.deletedConfigIds ??= []).push(page.id);
      s.pages = s.pages.filter(x => !ids.has(x.id));
      // Global summaries and confirmations may contain multiple pages.
      s.queue = s.queue.filter(msg => msg.pageId && !ids.has(msg.pageId));
      delete s.screens;
      if (ids.has(s.selected)) s.selected = active(s)[0]?.id;
      return listPages(s, true);
    }
    // Older keyboards can only open the merged archive.
    case '/discard':
    case '/discardyes':
    case '/untrash':
    case '/trash':
      return listPages(s, true);
    case '/archives':
      return listPages(s, true, +arg || 0);
    case '/help':
      return globalReply(
        s,
        commands.map((x) => '/' + x.command + ' — ' + x.description).join('\n'),
      );
    case '/pick': {
      const selected = active(s).find((x) => x.id === arg);
      return selected ? show(s, selected, c) : listPages(s);
    }
    case '/activate': {
      if (!arg) return listPages(s, true);
      const page = s.pages.find((x) => x.archived && x.id === arg);
      if (!page) return listPages(s, true);
      if (active(s).some((x) => norm(x.label) === norm(page.label)))
        return globalReply(
          s,
          'An active page already has this name. Rename it first with /rename.',
        );
      page.archived = false;
      page.paused = false;
      page.force = true;
      return show(s, page, c);
    }
    case '/coincodex': {
      const label = 'CoinCodex', url = 'https://coincodex.com/';
      const existing = active(s).find(x => x.settings.url === url || norm(x.label) === norm(label));
      if (existing) return show(s, existing, c);
      return preview(s, c, { data: {
        label, url, minutes: 5, currency: 'USD', mode: 'css', cycle: '', header: '',
        row: 'tbody tr', name: '.full-name', price: 'td.price', items: ['Bitcoin', 'Ethereum'],
      } }, scan);
    }
    case '/newpage':
      return ask(s, { step: 'label', data: { items: [] } });
    case '/checkall': {
      const all = active(s).filter((x) => !x.paused);
      for (const x of all) x.manual = true;
      return globalReply(s, 'Checks queued — ' + all.length + '. Paused pages skipped.');
    }
  }
  if (!p && cmd === '/history' && s.pages.length) return listPages(s, true);
  if (!p) return listPages(s);
  if (
    !cmd.startsWith('/') &&
    pending?.type === 'rename' &&
    pending.page === p.id &&
    pending.expires > Date.now()
  )
    return route(s, c, '/rename ' + text, scan);
  switch (cmd) {
    case '/editpage':
    case '/items': {
      const d = {
        step: 'label',
        edit: p.id,
        data: structuredClone({ ...p.spec, ...p.settings, label: p.label }),
      };
      return cmd === '/items' ? discover(s, c, d, scan) : ask(s, d);
    }
    case '/rename':
      if (!arg) {
        s.action = { type: 'rename', page: p.id, expires: Date.now() + 180000 };
        return globalReply(s, 'What’s the new name for “' + p.label + '”?', [
          [button('Cancel', '/cancel')],
        ]);
      }
      if (!validLabel(arg) || active(s).some((x) => x !== p && norm(x.label) === norm(arg)))
        return globalReply(s, 'Choose a unique name of up to 48 characters.');
      p.label = arg;
      return show(s, p, c);
    case '/archive':
      s.action = { type: 'archive', page: p.id, code: id(), expires: Date.now() + 180000 };
      return globalReply(
        s,
        'Archive “' + p.label + '”? Checks will stop. Use /restore to bring it back.',
        [[button('Move to Archive', '/yes ' + s.action.code), button('Cancel', '/cancel')]],
      );
    case '/yes':
      if (
        pending?.type !== 'archive' ||
        pending.page !== p.id ||
        pending.code !== arg ||
        pending.expires < Date.now()
      )
        return globalReply(s, 'This confirmation expired.');
      p.archived = true;
      s.queue = s.queue.filter(m => m.pageId !== p.id);
      p.manual = false;
      s.selected = active(s)[0]?.id;
      return listPages(s);
    case '/test2':
    case '/normal': {
      if (cmd === '/test2') {
        if (p.paused) return globalReply(s, '⏸ /resume → /test2');
        p.testUntil = Date.now() + 30 * 60000;
        if (p.failed) p.failed = 1;
      } else delete p.testUntil;
      const title = (testing(p) ? '🧪 Test mode enabled' : '✅ /normal') + '\n' + timing(p);
      enqueue(p, title, [[button('/normal', '/normal'), button('Status', '/status')]]);
      return out(s, p);
    }
    case '/check':
    case '/resume':
      if (cmd === '/resume') {
        p.paused = false;
        if (p.hours) return show(s, p, c);
      }
      if (p.checked && Date.now() - p.checked < visitWindow(p) && !p.force) {
        await command(p, runtime(p, c), '/prices', scan);
        p.queue[0].text = (testing(p) ? '⏱ /test2\nInterval 2 min\n' : 'Saved prices · at least 5 minutes between visits.\n') + p.queue[0].text;
        out(s, p);
        return;
      }
      p.manual = true;
      return;
    case '/pause':
      delete p.testUntil;
      p.manual = false;
      break;
    case '/detail':
      text = '/status';
      break;
  }
  await command(p, runtime(p, c), text, scan);
  out(s, p);
}
module.exports = { boot, definitions, active, route, due, scanPage, used, runtime };
