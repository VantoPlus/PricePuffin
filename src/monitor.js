// Copyright (c) 2026 VantoPlus. SPDX-License-Identifier: MIT

'use strict';
const fs = require('node:fs');
const { setTimeout: wait } = require('node:timers/promises');
const { client, commands } = require('./telegram');
const { translate, localizedCommands } = require('./i18n');
const { runScan } = require('./scanner');
const { createLimiter } = require('./traffic');
const { authorized, priceLines } = require('./logic');
const { boot, active, route, due, scanPage } = require('./pages');
const { dpapi, safeMessage, clearArtifacts } = require('./privacy');
const stateFile = 'data/prices.json';
const read = (path) => JSON.parse(fs.readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
const stamp = () => new Date().toISOString();

function log(text) {
  const path = 'data/run.log';
  if (fs.existsSync(path) && fs.statSync(path).size > 1_000_000)
    fs.renameSync(path, 'data/run.old');
  fs.appendFileSync(path, stamp() + ' ' + text + '\r\n');
}

function write(path, data) {
  const file = path + '.tmp';
  fs.writeFileSync(file, JSON.stringify(data, null, 2), { flush: true });
  fs.renameSync(file, path);
}

function save(s) {
  write(stateFile, s);
}

function report(s, pollError = '') {
  const pages = s.pages ? active(s) : [s],
    running = pages.filter((p) => !p.paused);
  const pending = running.filter((p) => !p.checked).length;
  const details = [
    ...pages.map((p) =>
      [
        p.label,
        p.paused ? 'Pause' : p.checked ? new Date(p.checked).toISOString() : '—',
        priceLines(p),
        p.issue,
      ]
        .filter(Boolean)
        .join(' · '),
    ),
    pollError,
    s.sendError,
  ]
    .filter(Boolean)
    .join('\n');
  return {
    at: stamp(),
    version: '0.9.1',
    menuReady: s.menuLocale === '0.9.1-' + s.language,
    ok:
      (!!running.length || !pages.length) && !pending && running.every((p) => !p.issue) && !pollError && !s.sendError,
    details,
    pending,
    queue: s.queue.length,
    empty: !pages.length,
    paused: !running.length,
    verified: !pages.length ? !!s.welcomeSent : running.every((p) => !!p.verified),
  };
}

// Store only safe view routes. Navigation must never repeat a mutation or a scan.
function navigation(s, input, msg, source) {
  const page = msg.pageId || s.selected;
  const settings = page ? '/pick ' + page : '/pages';
  const cmd = input.replace(/^#[-\w]+ /, '').split(/[@ ]/)[0];
  const buttons = (msg.keys || []).flat();
  const action = buttons.map(b => b.callback_data || '');
  const parent = source?.view;
  const pageList = /^\/(?:pages|list)(?: \d+)?$/.test(parent) ? parent : '/pages';
  if (msg.kind === 'home') return { view: '/menu' };
  if (action.some(x => x.startsWith('/step '))) return {};
  if (cmd === '/settings' && !msg.pageId) return { view: '/settings' };
  // Carry the two archive offsets with the originating Telegram message.
  const archive = [parent, source?.archive].find(x => /^\/archives(?: \d+)?$/.test(x)) || '/archives';
  if (cmd === '/saved' || cmd === '/restore' && input !== '/restore') {
    const view = input.replace(/^\/restore /, '/saved ');
    return { view, archive, back: archive };
  }
  if (cmd === '/log') {
    const p = input.split(' ')[1];
    if (active(s).some(x => x.id === p)) return { back: '#' + p + ' /prices' };
    const saved = /^\/saved ([-\w]+)(?: \d+)?$/.exec(parent);
    const view = saved && saved[1] === p ? parent : '/saved ' + p;
    return { view, archive, back: view };
  }
  if (cmd === '/deletepage' || cmd === '/emptyarchive') return { back: '/archives' };
  if (['/trash','/discard','/untrash','/discardyes','/purgeyes'].includes(cmd)) return { back: '/pages' };
  if (cmd === '/archives' || cmd === '/restore' && input === '/restore')
    return { view: /^\/archives \d+$/.test(input) ? input : '/archives', back: '/pages' };
  if (cmd === '/pages' || cmd === '/list' || cmd === '/yes') {
    return { view: /^\/list \d+$/.test(input) ? input : '/pages' };
  }
  if (cmd === '/language' || cmd === '/timezone' || cmd === '/help') {
    const view = cmd;
    return { view, back: parent === view ? source.back : parent && parent !== '/menu' ? parent : null };
  }
  if (cmd === '/status') return { view: '/status' };
  if (cmd === '/checkall') return { back: '/status' };
  if (cmd === '/pick' || cmd === '/settings' || cmd === '/cancel' || msg.text.includes('⚙ Settings'))
    return { view: settings, back: source?.list || pageList };
  if (msg.pageId || s.action || (s.pages || []).some(p => p.prompt || p.confirmation))
    return { back: settings, list: parent === settings ? source.back : source?.list };
  return {};
}

function withNavigation(s, item) {
  const rows = (item.keys || []).map(row => row.slice());
  if (item.kind === 'home' || item.kind === 'part') return rows;
  const nav = item.nav || navigation(s, '', item);
  const footer = [];
  for (const row of rows) {
    for (let i = row.length - 1; i >= 0; i--) {
      const btn = row[i];
      if (btn.text === 'Cancel' || (btn.text === 'Back' && btn.callback_data?.startsWith('/step '))) {
        footer.unshift(...row.splice(i, 1));
      }
    }
  }
  if (nav.back && nav.back !== '/menu' && !footer.some(b => b.text === 'Back' || b.callback_data === nav.back))
    footer.unshift({ text: 'Back', callback_data: nav.back });
  const keys = rows.map(row => row.filter(b => b.callback_data !== '/menu' &&
    (!nav.back || b.callback_data !== nav.back))).filter(row => row.length);
  footer.push({ text: 'Main menu', callback_data: '/menu' });
  keys.push(footer);
  return keys;
}

function render(s, item) {
  item = safeMessage(item);
  if (item.rendered) return { text: item.text, keys: item.keys };
  const locale = s.language || 'en';
  const tr = (t) => translate(t, locale);
  const keys = withNavigation(s, item).map((row) =>
    row.map((b) => ({
      ...b,
      text:
        b.callback_data === '/language'
          ? '🌐 ' + tr('Language')
          : b.callback_data?.startsWith('/language ')
            ? b.text
            : tr(b.text),
    })),
  );
  const text = tr(item.text);
  return { text, keys };
}

async function send(s, c, api, commit = save, note = log) {
  const item = s.queue[0];
  if (!item) return;
  if (item.pageId && item.kind === 'change' && !active(s).some(p => p.id === item.pageId)) {
    s.queue.shift();
    commit(s);
    return true;
  }
  try {
    const payload = render(s, item);
    if (payload.text.length > 4000) {
      let i = payload.text.lastIndexOf('\n', 3900);
      if (i < 1) i = 3800;
      const next = {
        ...item,
        text: payload.text.slice(i).trimStart(),
        rendered: true,
        keys: payload.keys,
      };
      s.queue.splice(1, 0, next);
      Object.assign(item, {
        text: payload.text.slice(0, i),
        kind: 'part',
        keys: undefined,
        edit: undefined,
        rendered: true,
      });
      payload.text = item.text;
      payload.keys = undefined;
      commit(s);
    }
    const args = {
      chat_id: c.telegram.chat_id,
      text: payload.text,
      link_preview_options: { is_disabled: true },
      reply_markup: payload.keys ? { inline_keyboard: payload.keys } : undefined,
    };
    let msg;
    if (item.kind === 'push' || item.kind === 'change') args.disable_notification = false;
    if (item.edit && item.kind !== 'push' && item.kind !== 'change') {
      try {
        msg = await api('editMessageText', { ...args, message_id: item.edit });
      } catch (e) {
        if (e.message !== 'HTTP 400') throw e;
      }
    }
    if (!msg) msg = await api('sendMessage', args);
    if (!msg?.message_id || String(msg.chat?.id) !== c.telegram.chat_id)
      throw Error('unexpected response');
    if (item.nav) {
      const screens = s.screens ??= {};
      screens[msg.message_id] = item.nav;
      for (const id of Object.keys(screens).slice(0, -80)) delete screens[id];
    }
  } catch (e) {
    s.sendError = 'Telegram ' + e.message + ' · pending messages ' + s.queue.length;
    s.retry = Date.now() + Math.max(30, Number(e.retry) || 0) * 1000;
    commit(s);
    note('FAIL ' + s.sendError);
    return false;
  }
  s.sendError = '';
  s.retry = 0;
  s.queue.shift();
  if (item.kind === 'welcome') s.welcomeSent = true;
  if (item.kind === 'initial') {
    const p = s.pages ? s.pages.find((p) => p.id === item.pageId) : s;
    if (p) p.verified = stamp();
  }
  commit(s);
  note('PASS Telegram ' + item.kind + ' pending=' + s.queue.length);
  return true;
}

async function handle(s, c, u, api, scan = runScan, commit = save, note = log) {
  if (!Number.isSafeInteger(u.update_id) || u.update_id < s.offset) return;
  const text = authorized(u, c);
  if (text && u.callback_query) {
    try {
      await api('answerCallbackQuery', { callback_query_id: u.callback_query.id });
    } catch {}
  }
  const before = new Map(s.pages.map(p => [p.id, p.checked]));
  const oldQueue = s.queue;
  const count = s.queue.length;
  const source = s.screens?.[u.callback_query?.message?.message_id];
  if (text && /^\/(?:menu|start)(?:@\w+)?(?: |$)/.test(text)) {
    delete s.draft;
    delete s.action;
    for (const p of s.pages) {
      delete p.prompt;
      delete p.confirmation;
    }
  }
  if (text) {
    await route(s, c, text, scan);
  }
  if (
    u.callback_query &&
    s.queue.length === count + 1 &&
    s.queue[count].kind === 'picker' &&
    text.startsWith('/step ') &&
    / (toggle[0-9]+|clear)$/.test(text)
  ) {
    s.queue[count].edit = u.callback_query.message.message_id;
  }
  if (text) for (const msg of s.queue.slice(s.queue === oldQueue ? count : -1)) {
    if (msg.kind !== 'part') msg.nav = navigation(s, text, msg, source);
  }
  if (commit === save && [...before.keys()].some(id => !s.pages.some(p => p.id === id))) {
    clearArtifacts('data', s.pages);
    write('data/status.json', report(s));
  }
  s.offset = u.update_id + 1;
  commit(s);
  s.pages.forEach((p) => {
    if (p.checked && before.get(p.id) !== p.checked) scanLog(p, note);
  });
}

function scanLog(p, note = log) {
  note((p.issue ? 'FAIL ' : 'PASS ') + 'page check');
}

function queueTest(s) {
  if (!s.pushAt || s.pushAt > Date.now()) return false;
  delete s.pushAt;
  s.queue.push({ kind: 'push', text: 'PricePuffin · Test notification',
    keys: [[{ text: 'Settings', callback_data: '/settings' }]] });
  return true;
}

async function main() {
  process.chdir(__dirname);
  const s = fs.existsSync(stateFile) ? read(stateFile) : {};
  let c,
    api,
    version,
    heartbeat = 0,
    pollError = '',
    pollRetry = 0,
    refreshMenu = 0;
  let job = null,
    poll = null;
  // Only one browser at a time. A long-running scan does not block Telegram status.
  const { limited, prune } = createLimiter(runScan, 'data');
  const serial = async (cfg) => {
    if (job) await job;
    return limited(cfg);
  };
  for (;;) {
    const updated = fs.statSync('config.json').mtimeMs;
    if (updated !== version && !job) {
      c = read('config.json');
      c.telegram.token = dpapi(c.telegram.protectedToken, true);
      if (fs.existsSync('source-profiles.json')) c.frameDomains = read('source-profiles.json');
      boot(s, c);
      api = client(c.telegram.token);
      version = updated;
      save(s);
      log('PricePuffin 0.9.1 · configuration loaded');
    }
    if (s.menuLocale !== '0.9.1-' + s.language && Date.now() >= refreshMenu) {
      try {
        await api('setMyCommands', {
          scope: { type: 'chat', chat_id: c.telegram.chat_id },
          commands: localizedCommands(commands, s.language),
        });
        s.menuLocale = '0.9.1-' + s.language;
        save(s);
      } catch {
        log('WARN Telegram menu');
        refreshMenu = Date.now() + 300000;
      }
    }
    if (queueTest(s)) save(s);
    const task = due(s);
    if (!job && task?.at <= Date.now()) {
      const p = task.p;
      job = scanPage(s, p, c, limited)
        .then((changed) => {
          if (changed) {
            save(s);
            scanLog(p);
            heartbeat = 0;
          }
        })
        .catch((e) => {
          log('FAIL scan storage');
          process.exit(3);
        })
        .finally(() => {
          job = null;
        });
    }
    if (s.queue.length && !(s.retry > Date.now())) {
      const sent = await send(s, c, api);
      heartbeat = 0;
      if (sent && s.queue.length) {
        await wait(1100);
        continue;
      }
    }
    if (Date.now() >= heartbeat) {
      if (!job) prune();
      write('data/status.json', report(s, pollError));
      heartbeat = Date.now() + 55000;
    }
    const now = Date.now();
    const wake = Math.min(
      now + 25000,
      s.pushAt || Infinity,
      job ? Infinity : (due(s)?.at ?? Infinity),
      s.queue.length ? s.retry : Infinity,
      heartbeat,
    );
    if (!poll && now >= pollRetry) {
      poll = api('getUpdates', {
        offset: s.offset,
        timeout: 25,
        allowed_updates: ['message', 'callback_query'],
        limit: 10,
      }).then(
        (updates) => ({ updates }),
        (e) => ({ e }),
      );
    }
    const ac = new AbortController();
    const timer = wait(Math.max(30, Math.min(wake, poll ? Infinity : pollRetry) - now), null, {
      signal: ac.signal,
    }).catch(() => null);
    const result = await Promise.race([timer, ...(job ? [job] : []), ...(poll ? [poll] : [])]);
    ac.abort();
    if (!result) continue;
    poll = null;
    const { e, updates } = result;
    if (e) {
      const error =
        'Telegram polling ' +
        e.message +
        (e.message === 'HTTP 409' ? ' · check for another instance of this bot' : '');
      if (error !== pollError) {
        log('FAIL ' + error);
        heartbeat = 0;
      }
      pollError = error;
      pollRetry = Date.now() + Math.max(15, e.retry || 0) * 1000;
      continue;
    }
    if (pollError) {
      log('PASS Telegram polling');
      pollError = '';
      heartbeat = 0;
    }
    for (const u of updates) {
      // Let the scanner finish writing its snapshot before a confirmed purge.
      if (job && s.action?.type === 'purge') await job;
      await handle(s, c, u, api, serial);
      heartbeat = 0;
      if (s.queue.length) break;
    }
  }
}
module.exports = { queueTest, send, handle, report, render };
if (require.main === module)
  main().catch((e) => {
    const cause =
      e.message === 'binding'
        ? 'The bot and chat must match the saved history'
        : e.message === 'config' || e instanceof SyntaxError
          ? 'Check config.json and data/prices.json'
          : 'Check settings and data directory permissions';
    try {
      log('FAIL ' + cause);
      write('data/status.json', {
        at: stamp(),
        ok: false,
        verified: false,
        queue: null,
        paused: false,
        details: cause,
      });
    } catch {}
    process.exitCode = 3;
  });
