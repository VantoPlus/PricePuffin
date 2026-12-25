// Copyright (c) 2026 VantoPlus. SPDX-License-Identifier: MIT

'use strict';
const { MINUTES, testing } = require('./traffic');
const { isScanError, scannerPatterns } = require('./i18n');
const { randomBytes } = require('node:crypto');
const { commands } = require('./telegram');
const { publicUrl } = require('./network');
const currencies = Object.keys(scannerPatterns.currencies);

function money(value, currency = 'USD') {
  return currency === 'USD' ? '$' + value : value + ' ' + currency;
}
const norm = (x) => x.trim().replace(/\s+/g, ' ').toLowerCase();
const iso = (t) => new Date(t).toISOString();
// All stored instants remain UTC. Schedules and Telegram use the chat's zone.
function zoneName(value) {
  if (typeof value !== 'string' || value.length > 64) return null;
  if (/^utc$/i.test(value)) return 'UTC';
  const offset = /^(?:UTC)?([+-])(\d{1,2})(?::([0-5]\d))?$/i.exec(value);
  if (offset) {
    const minutes = +offset[2] * 60 + Number(offset[3] || 0);
    if (minutes > 840) return null;
    return minutes ? 'UTC' + offset[1] + offset[2].padStart(2, '0') + ':' + (offset[3] || '00') : 'UTC';
  }
  if (!/^[a-z_]+(?:\/[a-z0-9_+-]+)+$/i.test(value)) return null;
  try {
    return new Intl.DateTimeFormat('en', { timeZone: value }).resolvedOptions().timeZone;
  } catch {
    return null;
  }
}

const clocks = new Map();
function time(t, zone = 'UTC') {
  if (!t) return 'never';
  if (zone === 'UTC') return iso(t).slice(0, 19).replace('T', ' ') + ' UTC';
  if (/^UTC[+-]/.test(zone)) {
    const delta = (Number(zone.slice(4, 6)) * 60 + Number(zone.slice(7))) * 60000;
    return iso(t + (zone[3] === '-' ? -delta : delta)).slice(0, 19).replace('T', ' ') + ' ' + zone;
  }
  if (!clocks.has(zone)) {
    if (clocks.size >= 16) clocks.clear();
    clocks.set(zone, new Intl.DateTimeFormat('en-GB', {
      timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
      timeZoneName: 'longOffset',
    }));
  }
  const d = Object.fromEntries(clocks.get(zone).formatToParts(t).map(({type, value}) => [type, value]));
  return d.year + '-' + d.month + '-' + d.day + ' ' + d.hour + ':' + d.minute + ':' + d.second +
    ' ' + d.timeZoneName.replace('GMT', 'UTC');
}

const id = () => randomBytes(6).toString('hex');
const button = (text, callback_data) => ({ text, callback_data });
const menu = [
  [button('Status', '/status'), button('Check now', '/check')],
  [button('Prices', '/prices'), button('Settings', '/settings')],
];
const stop = [[button('Cancel', '/cancel')]];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function validate(c) {
  if (
    !publicUrl(c.url) ||
    !currencies.includes(c.currency || 'USD') ||
    !['auto', 'css'].includes(c.mode || 'css') ||
    !Number.isSafeInteger(c.minutes) ||
    c.minutes < MINUTES ||
    c.minutes > 10080 ||
    !Array.isArray(c.items) ||
    !c.items.length ||
    c.items.some((x) => typeof x !== 'string' || !norm(x) || x.length > 160 || /[\r\n]/.test(x)) ||
    new Set(c.items.map(norm)).size !== c.items.length ||
    (c.mode !== 'auto' &&
      [c.name, c.price, c.row].some((x) => typeof x !== 'string' || !x.trim() || x.length > 300)) ||
    typeof c.cycle !== 'string' ||
    c.cycle.length > 100 ||
    typeof (c.header ?? '') !== 'string'
  )
    throw Error('config');
}

function loadConfig(s, c) {
  validate(c);
  const bound = c.telegram.token.split(':')[0] + '@' + c.telegram.chat_id;
  if (!/^\d+@\d+$/.test(bound) || (s.bound && s.bound !== bound)) throw Error('binding');
  if (!s.bound)
    Object.assign(s, {
      bound,
      offset: c.telegram.offset,
      last: {},
      history: [],
      queue: [],
      settings: {},
      base: {},
      paused: false,
    });
  const base = {
    url: c.url,
    items: c.items,
    minutes: c.minutes,
    selectors: [c.cycle, c.header, c.row, c.price, c.name],
  };
  for (const key of ['url', 'items', 'minutes']) {
    if (!same(s.base[key], base[key])) s.settings[key] = base[key];
  }
  if (
    !same(s.base.selectors, base.selectors) ||
    !same(s.base.url, base.url) ||
    !same(s.base.items, base.items)
  ) {
    s.revision = id();
    s.current = [];
    s.checked = s.good = 0;
    s.issue = '';
    s.force = true;
    delete s.prompt;
  }
  s.base = base;
  validate({ ...c, ...s.settings });
  s.currency = c.currency || 'USD';
}

function enqueue(s, text, keys = menu, kind = 'reply') {
  ({ text, keys } = require('./privacy').safeMessage({ text, keys }));
  let rest = text;
  while (rest.length > 3800) {
    let i = rest.lastIndexOf('\n', 3800);
    if (i < 1) i = 3700;
    s.queue.push({ text: rest.slice(0, i), kind: 'part' });
    rest = rest.slice(i).trimStart();
  }
  s.queue.push({ text: rest, keys, kind });
}

function systemZone() {
  try { return zoneName(new Intl.DateTimeFormat().resolvedOptions().timeZone) || 'UTC'; }
  catch { return 'UTC'; }
}

function parseHours(arg) {
  if (arg === '24/7') return '';
  const m = /^((?:[01]\d|2[0-3]):[0-5]\d)\s*[-–—]\s*((?:[01]\d|2[0-3]):[0-5]\d)$/.exec(arg);
  return m && m[1] !== m[2] ? m[1] + '-' + m[2] : null;
}
function hoursMenu(prefix) {
  return [['05:00-21:00', '17:00-02:00'], ['24/7']].map(row =>
    row.map(v => button(v, prefix + v)));
}
function hoursLine(p, zone) {
  return 'Scan hours — ' + (p.hours || '24/7') + ' · ' + zone;
}
// Walk real minutes to handle skipped or repeated local times. Cache closed spans.
const openings = new WeakMap();
function scheduled(p, zone, at, now = Date.now()) {
  if (!p.hours || at == null) return at;
  const start = Math.max(now, at);
  const cached = openings.get(p);
  if (cached && cached.zone === zone && cached.hours === p.hours &&
      start >= cached.from && start < cached.to) return cached.to;
  const [a,b] = p.hours.split('-');
  for (let t = start; t < start + 72 * 3600000; t += 60000 - t % 60000) {
    const hm = time(t, zone).slice(11,16);
    if (a < b ? hm >= a && hm < b : hm >= a || hm < b) {
      if (t === start) return at;
      openings.set(p, { zone, hours: p.hours, from: start, to: t });
      return t;
    }
  }
  return Infinity;
}

function next(s) {
  const at = intervalDue(s);
  return scheduled(s, s.timeZone, at);
}

function intervalDue(s) {
  if (s.paused) return null;
  if (!s.checked || s.force) return 0;
  // A scheduled visit past the end of the test window uses normal timing.
  if (testing(s) && s.checked + 120000 < s.testUntil) return s.checked + 120000;
  const delay = s.health?.outage
    ? Math.max(s.settings.minutes, Math.min(360, MINUTES * 2 ** Math.min(7, s.failed - 1)))
    : s.settings.minutes;
  return s.checked + delay * 60000;
}

function timing(s) {
  return [
    s.paused ? '⏸ Paused' : 'Interval ' + (testing(s) ? 2 : s.settings.minutes) + ' min',
    s.paused ? '' : 'Next check — ' + (next(s) > Date.now() ? time(next(s), s.timeZone) : 'queued'),
    testing(s) ? 'Test mode ends — ' + time(s.testUntil, s.timeZone) : '',
  ]
    .filter(Boolean)
    .join('\n');
}

function source(c) {
  return (
    new URL(c.url).hostname +
    (c.cycle ? ' · ' + (c.cycle === 'Monthly' ? 'monthly billing' : c.cycle) : '')
  );
}

function priceLines(s) {
  if (!s.current?.length) return 'No prices yet.';
  return s.current
    .map((r) =>
      r.error ? '⚠ ' + r.item + ' — ' + r.error : r.name + ' — ' + money(r.amount, s.currency),
    )
    .join('\n');
}

function summary(s, c, title) {
  return [title, source(c), time(s.checked, s.timeZone), priceLines(s), timing(s), c.url].join('\n');
}

// Scale only for comparison. Keep the original decimal text in history.
function units(value) {
  const [whole, fraction = ''] = value.split('.');
  return BigInt(whole + fraction.padEnd(8, '0'));
}
function changeLine(e) {
  const diff = units(e.amount) - units(e.old);
  const percent = Math.abs(Number(diff)) * 100 / Number(units(e.old));
  const magnitude = percent < 1e-8 ? '<0.00000001' :
    percent < 0.01 ? percent.toFixed(8).replace(/0+$/, '') : percent.toFixed(2);
  return [
    diff > 0 ? '▲' : '▼',
    e.name,
    money(e.old, e.currency) + ' → ' + money(e.amount, e.currency),
    '(' + (diff > 0 ? '+' : '-') + magnitude + '%)',
  ].join(' ');
}

const HOUR = 3600000;

// A failed page read gives no evidence about individual items.
function availability(s, c, rows, at) {
  const scope = JSON.stringify([c.url, c.cycle, c.currency || 'USD']);
  if (s.health?.scope !== scope) s.health = { scope, items: {} };
  const h = s.health;
  const log = (s.availability ??= []);
  const notices = [];
  const period = (s.reminderHours ?? 24) * HOUR;
  function event(title, item = '', error = '') {
    log.push({ at, url: c.url, title, item, error });
    notices.push([title, item, error].filter(Boolean).join('\n'));
  }
  function reminder(state, item) {
    if (period && at - state.sent >= period) {
      state.sent = at;
      notices.push(['⏰ Still unavailable', item, state.error].filter(Boolean).join('\n'));
    }
  }
  const tracked = new Set(c.items.map(norm));
  for (const key of Object.keys(h.items)) if (!tracked.has(key)) delete h.items[key];
  if (rows.pageError) {
    if (!h.outage) {
      h.outage = { since: at, sent: at, error: rows.pageError };
      event('🔴 Page check failed', '', rows.pageError);
    } else {
      h.outage.error = rows.pageError;
      reminder(h.outage);
    }
    return notices;
  }
  if (h.outage) {
    delete h.outage;
    event('🟢 Page available again');
  }
  for (const { item, name, amount, error } of rows) {
    const key = norm(item);
    const old = Object.hasOwn(h.items, key) ? h.items[key] : null;
    if (!error) {
      if (old) {
        event('✅ Item price available again', name + ' — ' + money(amount, c.currency));
        delete h.items[key];
      }
      continue;
    }
    const missing = error === 'Item not found';
    if (!old || old.missing !== missing) {
      // Product names are untrusted, including special object property names.
      Object.defineProperty(h.items, key, {
        value: { since: at, sent: at, missing, error },
        enumerable: true, configurable: true, writable: true,
      });
      event(missing ? '⚠️ Item missing' : '⚠️ Price unavailable', item, error);
    } else if (missing && !old.suggested && at - old.since >= 168 * HOUR) {
      old.suggested = true;
      old.sent = at;
      notices.push(item + '\n' + (c.items.length === 1
        ? 'Missing for 7 days. Consider pausing this page with /pause.'
        : 'Missing for 7 days. Use /remove to review removal.'));
    } else {
      old.error = error;
      reminder(old, item);
    }
  }
  return notices;
}

function availabilityLog(s, offset) {
  const log = s.availability || [];
  const end = Math.max(0, log.length - offset);
  const entries = log.slice(Math.max(0, end - 6), end).reverse();
  const keys = [];
  if (end > 6) keys.push(button('Older', '/availability ' + (offset + 6)));
  if (offset) keys.push(button('Newer', '/availability ' + Math.max(0, offset - 6)));
  const lines = entries.map((e) =>
    [time(e.at, s.timeZone), new URL(e.url).hostname, e.title, e.item, e.error].filter(Boolean).join('\n'),
  );
  enqueue(s, ['Availability log', ...lines].join('\n\n') + (lines.length ? '' : '\n—'),
    [...(keys.length ? [keys] : []), ...menu]);
}

// Use the configured item, never its position in the editable list.
function alertKey(c, item) {
  return JSON.stringify([c.url, c.cycle || '', c.currency || 'USD', norm(item)]);
}
function reached(rule, value) {
  return rule.op === '≥' ? units(value) >= units(rule.amount) :
    rule.op === '≤' ? units(value) <= units(rule.amount) : units(value) === units(rule.amount);
}
function targetMenu(s, c, arg, reply) {
  const currency = c.currency || 'USD';
  const items = new Map(c.items.map(item => [alertKey(c,item), {item}]));
  s.history.forEach((e,i) => {
    const row = items.get(alertKey(e, e.item || e.name));
    if (!row) return;
    row.index ??= i;
    row.latest = e.amount;
  });
  const [id, value, extra] = arg.split(/\s+/);
  const back = [button('Price alerts', '/target')];
  if (!arg || /^list \d+$/.test(arg)) {
    const offset = Number(value || 0);
    const keys = [...items].slice(offset,offset+10).map(([key,row]) => {
      const rule = s.targets?.[key];
      const mark = rule ? rule.op + ' ' + rule.amount : '↕';
      return [button(mark + ' · ' + Array.from(row.item).slice(0,42).join(''),
        row.index == null ? '/target pending' : '/target ' + row.index)];
    });
    const nav=[];
    if (offset) nav.push(button('Previous','/target list '+Math.max(0,offset-10)));
    if (offset+10 < items.size) nav.push(button('Next','/target list '+(offset+10)));
    if (nav.length) keys.push(nav);
    return reply('Price alerts\n↕ · '+currency+'\nAny price change',keys);
  }
  const entry = /^\d+$/.test(id) && s.history[+id];
  if (!entry) return reply('Waiting for the first price',[back]);
  const key = alertKey(entry,entry.item || entry.name);
  const row = items.get(key);
  if (row?.index !== +id) return reply('Record not found.',[back]);
  const cmd = '/target '+id;
  const lines = ['• '+row.item,'Initial price',money(entry.amount,currency),
    'Latest price',money(row.latest,currency)];
  if (value === 'all' && !extra) {
    if (s.targets) delete s.targets[key];
    return reply('✅ Settings saved\nAny price change\n• '+row.item,[back]);
  }
  if (value && !extra && /^\d{1,12}([.,]\d{1,8})?$/.test(value) && +value.replace(',','.') > 0) {
    const amount = value.replace(',','.');
    const op = units(amount) > units(entry.amount) ? '≥' : units(amount) < units(entry.amount) ? '≤' : '=';
    const rule = {amount,op};
    (s.targets ??= {})[key] = rule;
    lines.unshift('✅ Settings saved');
    lines.push('🎯 '+op+' '+money(amount,currency));
    if (reached(rule,row.latest)) lines.push('Target reached');
    return reply(lines.join('\n'),[[button('Any price change',cmd+' all')],back]);
  }
  const rule = s.targets?.[key];
  lines.push(rule ? '🎯 '+rule.op+' '+money(rule.amount,currency) : 'Any price change');
  if (value) lines.push('⚠️ 12.50 / 12,50');
  lines.push('Enter a target price. You have 3 minutes to reply.');
  s.prompt = {cmd,expires:Date.now()+180000};
  return reply(lines.join('\n'),[[button('Any price change',cmd+' all')],back,...stop]);
}

function record(s, c, rows, at = Date.now(), manual = false, testRun = false) {
  // Each price change has its own immutable history reference and source URL.
  const newEvents = [];
  let added = false;
  const wasDown = !!s.health?.outage;
  const notices = availability(s, c, rows, at);
  s.checked = at;
  s.force = false;
  s.current = rows;
  const errors = rows.filter((r) => r.error);
  if (s.testUntil && (!testing(s) || (!errors.length && !rows.pageError && at >= s.testUntil - 1800000))) {
    delete s.testUntil;
    if (!errors.length) notices.push('✅ /normal');
  }
  s.issue = rows.pageError ? '🔴 Page check failed'
    : errors.length ? 'Missing prices — ' + errors.length + ' of ' + c.items.length : '';
  for (const { item, name, amount, error } of rows) {
    if (error) continue;
    const currency = c.currency || 'USD';
    const key = JSON.stringify([
      c.url,
      c.cycle,
      norm(item),
      norm(name),
      ...(currency === 'USD' ? [] : [currency]),
    ]);
    const old = s.last[key];
    if (old !== undefined && units(old) === units(amount)) {
      s.last[key] = amount;
      continue;
    }
    const event = old === undefined ? 'INIT' : units(amount) > units(old) ? 'UP' : 'DOWN';
    const entry = {
      time: iso(at),
      event,
      item,
      name,
      old,
      amount,
      currency,
      url: c.url,
      cycle: c.cycle,
    };
    s.history.push(entry);
    s.last[key] = amount;
    const rule = s.targets?.[alertKey(c,item)];
    if (event === 'INIT') added = true;
    else if (!rule || (!reached(rule,old) && reached(rule,amount)))
      newEvents.push({ entry, index: s.history.length - 1, rule });
  }
  s.failed = rows.pageError ? (wasDown && !testing(s) ? s.failed + 1 : 1) : 0;
  if (!s.issue) s.good = at;
  let title = '',
    kind = 'report';
  if (!s.issue && !s.announced) {
    title = '✅ PricePuffin · Initial prices';
    s.announced = true;
    kind = 'initial';
  } else if (testRun || manual || added) {
    title = typeof manual === 'string' ? manual : 'PricePuffin · Check complete';
  }
  if (testRun) {
    const result = rows.pageError ? '🔴' : errors.length ? '⚠️' : '✅';
    const count = rows.length - errors.length;
    title = result + ' /test2 · ' + count + '/' + rows.length + '\n' + title;
  }
  if (title && (testRun || !newEvents.length || kind === 'initial' || typeof manual === 'string')) {
    enqueue(s, [...notices, summary(s, c, title)].join('\n'), menu, kind);
  } else if (notices.length) {
    const review = notices.some((n) => n.includes('Missing for 7 days.')) && c.items.length > 1;
    enqueue(s, [...notices, time(at, s.timeZone), timing(s), c.url].join('\n'), [
      [button('Availability log', '/availability'), button('Reminders', '/reminders')],
      ...(review ? [[button('Remove Item', '/remove')]] : []),
      ...menu,
    ]);
  }
  for (const { entry, index, rule } of newEvents) {
    const keys = [
      [
        button('Price history', '/log ' + (s.id || c.id) + ' ' + index + ' 0'),
        { text: 'Open page', url: entry.url },
      ],
    ];
    enqueue(
      s,
      [rule ? 'Target reached' : 'PricePuffin · Price change', source(c),
        rule ? '🎯 '+rule.op+' '+money(rule.amount,entry.currency) : '',
        changeLine(entry), time(at, s.timeZone)].filter(Boolean).join('\n'),
      keys,
      'change',
    );
  }
}

function status(s, c) {
  return [
    'PricePuffin 0.9.1 · ' + (s.paused ? 'paused' : s.issue ? 'check failed' : 'running'),
    source(c),
    'Last check — ' + time(s.checked, s.timeZone),
    'Last complete check — ' + time(s.good, s.timeZone),
    s.issue ? '⚠ ' + s.issue : '',
    priceLines(s),
    timing(s),
    'Messages queued — ' + s.queue.length,
  ]
    .filter(Boolean)
    .join('\n');
}

function settings(s, c) {
  const keys = [
    [button('Availability log', '/availability'), button('Reminders', '/reminders')],
    [button('Interval', '/interval'), button('Scan hours', '/hours')],
    [button('Page URL', '/url')],
    [button('Choose items', '/items'), button('Price alerts', '/target')],
    [button('Add item', '/add'), button('Remove Item', '/remove')],
    [
      s.paused ? button('Resume checks', '/resume') : button('Pause', '/pause'),
      button('History', '/history'),
    ],
    [button('Edit page', '/editpage'), button('Rename', '/rename')],
    [button('Pages', '/pages'), button('New page', '/newpage')],
    [button('Move to Archive', '/archive'), button('Help', '/help')],
    menu[0],
  ];
  enqueue(
    s,
    [
      s.paused ? '⚙ Settings · Paused' : '⚙ Settings · Monitoring active',
      c.url,
      'Currency — ' + (c.currency || 'USD') + ' · ' + (c.mode === 'auto' ? 'auto-detect' : 'CSS'),
      c.cycle ? 'Billing period — ' + c.cycle : 'Billing period not set',
      'Interval — ' + c.minutes + ' min',
      hoursLine(s, s.timeZone),
      ...c.items.map((x, i) => i + 1 + '. ' + x),
    ].join('\n'),
    keys,
  );
}

async function readPrices(c, scan) {
  try {
    const rows = await scan(c);
    if (
      rows.length !== c.items.length ||
      rows.some(
        (r, i) =>
          r.item !== c.items[i] || (!r.error && (!r.name || typeof r.amount !== 'string' || !/^\d{1,14}(?:\.\d{1,8})?$/.test(r.amount) || +r.amount <= 0)),
      )
    )
      throw Error('Incomplete response');
    return rows;
  } catch (e) {
    const error = isScanError(e) && e.message.length <= 150 ? e.message : 'Could not read the page';
    const rows = c.items.map((item) => ({ item, error }));
    rows.pageError = error;
    return rows;
  }
}

async function check(s, c, scan, manual = false) {
  const rows = await readPrices(c, scan);
  record(s, c, rows, rows.observedAt ?? Date.now(), manual);
}

function authorized(u, c) {
  const cb = u.callback_query,
    m = cb ? cb.message : u.message;
  if (
    !m ||
    m.chat?.type !== 'private' ||
    m.chat.id !== (cb ? cb.from : m.from)?.id ||
    String(m.chat.id) !== String(c.telegram.chat_id)
  )
    return '';
  if (!cb && (!m.text || m.date * 1000 < Date.now() - 300000)) return '';
  return (cb ? cb.data : m.text)?.trim() || '';
}

async function command(s, base, text, scan) {
  const c = { ...base, ...s.settings };
  const reply = (t, k) => enqueue(s, t, k);
  const prompt = s.prompt,
    confirmation = s.confirmation;
  delete s.prompt;
  delete s.confirmation;
  if (!text.startsWith('/') && prompt?.expires > Date.now()) text = prompt.cmd + ' ' + text;
  const [raw, ...args] = text.split(/\s+/);
  const cmd = raw.toLowerCase().split('@')[0],
    arg = args.join(' ');
  const input = (msg, keys = []) => {
    s.prompt = { cmd, expires: Date.now() + 180000 };
    reply(msg + ' You have 3 minutes to reply.', [...keys, ...stop]);
  };
  switch (cmd) {
    case '/start':
    case '/status':
      return reply(status(s, c));
    case '/settings':
    case '/cancel':
      return settings(s, c);
    case '/help':
      return reply(commands.map((x) => '/' + x.command + ' — ' + x.description).join('\n'));
    case '/prices':
      return reply(summary(s, c, 'Last check'));
    case '/availability':
      return availabilityLog(s, /^\d{1,9}$/.test(arg) ? Number(arg) : 0);
    case '/reminders': {
      const valid = /^\d{1,3}$/.test(arg) && +arg <= 168;
      if (valid) s.reminderHours = +arg;
      const hours = s.reminderHours ?? 24;
      const label = (n) => n ? n + ' h' : 'Off';
      return reply(['Reminders', label(hours), arg && !valid ? '⚠️' : '',
        '/reminders 1–168 h · 0 = OFF'].filter(Boolean).join('\n'), [
        [6, 12, 24, 48, 0].map((n) => button(label(n), '/reminders ' + n)),
        [button('Settings', '/settings')],
      ]);
    }
    case '/history': {
      const lines = s.history
        .filter(
          (e) =>
            e.url === c.url &&
            e.cycle === c.cycle &&
            (e.currency || 'USD') === (c.currency || 'USD') &&
            e.event !== 'INIT',
        )
        .slice(-10)
        .reverse()
        .map((e) => time(Date.parse(e.time), s.timeZone) + '\n' + changeLine(e));
      return reply(
        lines.length
          ? 'Recent price changes\n' + lines.join('\n')
          : 'No price changes on this page yet.',
      );
    }
    case '/pause':
      s.paused = true;
      return reply('⏸ Automatic checks paused. Use /resume to restart them.', [
        [button('Resume checks', '/resume'), button('Settings', '/settings')],
      ]);
    case '/resume':
      s.paused = false;
      break;
    case '/check':
      break;
    case '/target':
      return targetMenu(s, c, arg, reply);
    case '/hours': {
      const hours = parseHours(arg);
      if (hours === null)
        return input(hoursLine(s, s.timeZone) + '\nHH:MM-HH:MM', hoursMenu('/hours '));
      s.hours = hours;
      return reply('✅ Settings saved\n' + hoursLine(s, s.timeZone) + '\n' + timing(s));
    }
    case '/interval': {
      if (!arg)
        return input('Enter the interval in minutes, from 5 to 10080.', [
          [5, 10, 30, 60].map((n) => button(n + ' min', '/interval ' + n)),
        ]);
      if (!/^\d+$/.test(arg) || +arg < MINUTES || +arg > 10080)
        return reply('Enter a whole number of minutes from 5 to 10080. Try /interval 10.');
      s.settings.minutes = Number(arg);
      return reply(
        s.paused
          ? 'Saved — ' + Number(arg) + ' min. Monitoring is paused.'
          : '✅ Settings saved\n' + timing(s),
      );
    }
    case '/add':
    case '/url': {
      if (!arg)
        return input(
          cmd === '/add'
            ? 'Enter an item name or a unique part of it.'
            : 'Enter the new public HTTPS URL without sensitive information. Use /editpage to change price detection.',
        );
      const candidate = { ...c };
      if (cmd === '/add') {
        const names = text
          .replace(/^\S+\s+/, '')
          .split(/\r?\n/)
          .map((x) => x.trim())
          .filter(Boolean);
        const seen = new Set(c.items.map(norm));
        candidate.items = [...c.items];
        for (const name of names)
          if (!seen.has(norm(name))) {
            candidate.items.push(name);
            seen.add(norm(name));
          }
        if (candidate.items.length === c.items.length)
          return reply('This item is already on the list.');
      } else {
        let u;
        try {
          u = new URL(arg);
        } catch {}
        if (!u || !publicUrl(arg))
          return reply('Use a public HTTPS URL with the standard port and no password.');
        candidate.url = u.href;
      }
      try {
        validate(candidate);
      } catch {
        return reply(
          'Check your input. The limit is 160 characters for a name and 1000 for a URL.',
        );
      }
      const rows = await readPrices(candidate, scan);
      const bad = rows.find((r) => r.error);
      if (bad) return reply('Settings unchanged.\n' + bad.item + ' — ' + bad.error);
      if (new Set(rows.map((r) => norm(r.name))).size !== rows.length)
        return reply('This item is already tracked under another name.');
      s.settings.url = candidate.url;
      s.settings.items = candidate.items;
      s.revision = id();
      return record(
        s,
        candidate,
        rows,
        rows.observedAt ?? Date.now(),
        cmd === '/add' ? '✅ Item added' : '✅ Page URL saved',
      );
    }
    case '/remove': {
      if (c.items.length === 1) return reply('Keep at least one item. Use /pause to stop checks.');
      if (!arg)
        return input(
          'Enter the number of the item to stop tracking.\n' +
            c.items.map((x, i) => i + 1 + '. ' + x).join('\n'),
        );
      if (!/^\d+$/.test(arg) || !c.items[Number(arg) - 1])
        return reply('Check the item number in /settings.');
      s.confirmation = {
        code: id(),
        index: Number(arg),
        revision: s.revision,
        expires: Date.now() + 180000,
      };
      return reply('Stop tracking “' + c.items[+arg - 1] + '”? Your history will be kept.', [
        [button('Remove Item', '/confirm ' + s.confirmation.code), button('Cancel', '/cancel')],
      ]);
    }
    case '/confirm': {
      const n = confirmation?.index;
      if (
        !confirmation ||
        arg !== confirmation.code ||
        confirmation.revision !== s.revision ||
        confirmation.expires < Date.now() ||
        !c.items[n - 1] ||
        c.items.length < 2
      )
        return reply('This confirmation expired. Open /settings.');
      if (s.health) delete s.health.items[norm(c.items[n - 1])];
      s.settings.items = c.items.filter((_, i) => i !== n - 1);
      s.current = s.current.filter((r) => r.item !== c.items[n - 1]);
      if (s.current.length && s.current.every((r) => !r.error)) {
        s.issue = '';
        s.good = s.checked;
      }
      s.revision = id();
      s.force = true;
      return settings(s, { ...c, ...s.settings });
    }
    default:
      return reply('Choose a command in /help or open /settings.');
  }
  await check(s, c, scan, true);
}
module.exports = {
  validate,
  loadConfig,
  next,
  timing,
  record,
  check,
  authorized,
  command,
  enqueue,
  priceLines,
  readPrices,
  settings,
  button,
  time,
  zoneName, systemZone, parseHours, hoursLine, hoursMenu, scheduled,
  menu,
  id,
  norm,
  currencies,
  money,
};
