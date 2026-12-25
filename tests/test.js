// Copyright (c) 2026 VantoPlus. SPDX-License-Identifier: MIT

'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const pair = require('../src/pair');
const { boot, scanPage } = require('../src/pages');
const { command, check, loadConfig, next, record, enqueue } = require('../src/logic');
const { send, handle, report } = require('../src/monitor');
const c = {
  ...require('./sample.json').pages[0],
  telegram: { token: '123:TEST', chat_id: '456', offset: 30 },
};
const scan = async (cfg) =>
  cfg.items.map((item, i) => ({ item, name: item, amount: ['27.49', '38.49', '49.00'][i] }));
const fresh = () => {
  const s = {};
  loadConfig(s, c);
  return s;
};
const noop = () => {};
const ok = async () => ({ message_id: 1, chat: { id: 456 } });
const msg = (update_id, text, uid = 456) => ({
  update_id,
  message: { text, date: Date.now() / 1000, chat: { id: uid, type: 'private' }, from: { id: uid } },
});
const input = (s, text) => command(s, c, text, scan);
test('Private pairing, code and offset', async () => {
  let code;
  const linked = await pair(
    async (method, params) => {
      if (method === 'getMe') return { username: 'demo' };
      if (method === 'getWebhookInfo') return {};
      if (method === 'getChat') return { id: params.chat_id, type: 'private' };
      if (!params.offset) return [msg(26, '/start', 5), msg(27, '/start 0', 8)];
      assert.equal(params.offset, 28);
      return [msg(29, code)];
    },
    (x) => {
      if (x.startsWith('/start ')) code = x;
    },
  );
  assert.equal(linked.chat_id, '456');
  assert.equal(linked.offset, 30);
});
test('One initial report, retained through Telegram failure and restart, two directions, no repeats', async () => {
  let s = fresh();
  await check(s, c, scan);
  assert.equal(s.queue.length, 1);
  assert.equal(s.queue[0].kind, 'initial');
  for (const x of [...c.items, '$27.49', '$38.49', '10 min'])
    assert.ok(s.queue[0].text.includes(x));
  assert.equal(report(s).verified, false);
  await send(
    s,
    c,
    async () => {
      throw Error('network');
    },
    noop,
    noop,
  );
  assert.equal(s.queue.length, 1);
  assert.equal(report(s).ok, false);
  s = JSON.parse(JSON.stringify(s));
  loadConfig(s, c);
  await check(s, c, scan);
  assert.equal(s.queue.length, 1);
  await send(s, c, ok, noop, noop);
  assert.equal(report(s).verified, true);
  assert.equal(report(s).ok, true);
  s = JSON.parse(JSON.stringify(s));
  loadConfig(s, c);
  await check(s, c, scan);
  assert.equal(s.queue.length, 0);
  const rows = await scan(c);
  rows[0].amount = '19.99';
  rows[1].amount = '40.00';
  record(s, c, rows);
  record(s, c, rows);
  assert.equal(s.queue.length, 2);
  assert.deepEqual(
    s.history.map((x) => x.event),
    ['INIT', 'INIT', 'DOWN', 'UP'],
  );
  assert.match(s.queue[0].text, /▼.*19\.99/);
  assert.match(s.queue[1].text, /▲.*40\.00/);
  await input(s, '/history');
  assert.match(s.queue.at(-1).text, /19\.99/);
});
test('Partial failure, complete first report, outage and recovery', async () => {
  const s = fresh(),
    rows = await scan(c);
  rows[1] = { item: c.items[1], error: 'Item not found' };
  record(s, c, rows);
  assert.equal(next(s) - s.checked, 600000);
  record(s, c, rows);
  assert.equal(s.queue.length, 1);
  assert.equal(s.announced, undefined);
  await check(s, c, scan);
  assert.equal(s.queue[1].kind, 'initial');
  assert.equal(s.history.length, 2);
  for (let i = 0; i < 3; i++)
    await check(s, c, async () => {
      throw Error('secret');
    });
  assert.equal(s.queue.length, 3);
  assert.ok(!s.queue[2].text.includes('secret'));
  await check(s, c, scan);
  assert.match(s.queue[3].text, /available again/);
  assert.equal(s.history.length, 2);
});
test('Authorization, callback, expiry, duplicate delivery, pause and settings after restart', async () => {
  const b = {};
  boot(b, {pages:[c],telegram:c.telegram});
  const s = b.pages[0];
  const act = (u) => handle(b, c, u, noop, scan, noop, noop);
  await act(msg(30, '/pause', 999));
  const old = msg(31, '/pause');
  old.message.date -= 600;
  await act(old);
  await act(msg(31, '/pause'));
  assert.equal(s.queue.length, 0);
  await act(msg(32, '/settings'));
  assert.match(b.queue.at(-1).text, /App settings/);
  const cb = {
    id: 'q',
    data: '/interval 5',
    from: { id: 777 },
    message: { chat: { id: 456, type: 'private' } },
  };
  await act({ update_id: 33, callback_query: cb });
  assert.equal(s.settings.minutes, 10);
  cb.from.id = 456;
  await act({ update_id: 34, callback_query: cb });
  await act(msg(35, '/pause'));
  await act(msg(36, '/check'));
  assert.equal(next(s), null);
  loadConfig(s, c);
  assert.equal(s.settings.minutes, 5);
  assert.equal(s.paused, true);
  await act(msg(37, '/resume'));
  await scanPage(b, s, c, scan);
  assert.equal(next(s) - s.checked, 300000);
  await act(msg(38, '/status'));
  assert.match(b.queue.at(-1).text, /Next/);
  assert.ok(!JSON.stringify(s).includes('123:TEST'));
  assert.throws(
    () => loadConfig(s, { ...c, telegram: { ...c.telegram, chat_id: '888' } }),
    /binding/,
  );
});
test('Add, validate, cancel and confirm remove, URL limits', async () => {
  const s = fresh();
  await input(s, '/add');
  await input(s, 'New subscription');
  assert.equal(s.settings.items.length, 3);
  await command(s, c, '/add Missing', async () => {
    throw Error('fail');
  });
  assert.equal(s.settings.items.length, 3);
  await input(s, '/remove 2');
  const code = s.queue.at(-1).keys[0][0].callback_data;
  await input(s, '/cancel');
  await input(s, code);
  assert.equal(s.settings.items.length, 3);
  await input(s, '/remove 3');
  await input(s, s.queue.at(-1).keys[0][0].callback_data);
  assert.deepEqual(s.settings.items, c.items);
  await input(s, '/url https://localhost/other');
  assert.equal(s.settings.url, c.url);
  await input(s, '/interval 0');
  assert.equal(s.settings.minutes, 10);
  await input(s, '/interval 30');
  loadConfig(s, { ...c, minutes: 15 });
  assert.equal(s.settings.minutes, 15);
});
test('Limits for long price reports', () => {
  const s = fresh();
  enqueue(s, 'x'.repeat(9500), [], 'initial');
  assert.ok(s.queue.every((x) => x.text.length <= 4096));
  assert.equal(s.queue.filter((x) => x.kind === 'initial').length, 1);
});

test('Independent item incidents, reminders, restart, suggestion and price after recovery', async () => {
  let s = fresh();
  const hour = 3600000;
  const start = Date.now();
  const rows = await scan(c);
  const missing = rows.map(({ item }) => ({ item, error: 'Item not found' }));
  const sample = (hours, data) => record(s, c, data, start + hours * hour);
  sample(-1, rows);
  s.queue = [];
  sample(0, [missing[0], rows[1]]);
  sample(1, missing);
  sample(2, missing);
  sample(3, missing);
  assert.equal(next(s) - s.checked, 600000);
  assert.equal(s.queue.length, 2);
  assert.equal(s.history.length, 2);
  s = JSON.parse(JSON.stringify(s));
  loadConfig(s, c);
  sample(24, missing);
  assert.match(s.queue.at(-1).text, /Still unavailable/);
  assert.ok(!s.queue.at(-1).text.includes(rows[1].name));
  await command(s, c, '/reminders 0', scan);
  s.queue = [];
  sample(48, missing);
  sample(168, missing);
  assert.equal(s.queue.length, 1);
  assert.match(s.queue[0].text, /7 days/);
  sample(169, missing);
  sample(190, missing);
  assert.equal(s.queue.length, 2);
  assert.deepEqual(s.settings.items, c.items);
  sample(200, [{ ...rows[0], amount: '20.00' }, missing[1]]);
  assert.match(s.queue.at(-2).text, /available again.*\n.*20\.00/);
  assert.equal(s.queue.at(-1).kind, 'change');
  assert.equal(s.history.at(-1).old, '27.49');
  assert.equal(s.availability.length, 3);
});

test('Page outage preserves item state and backs off until a partial page recovery', async () => {
  const s = fresh();
  const good = await scan(c);
  const rows = [{ item: c.items[0], error: 'Item not found' }, good[1]];
  record(s, c, rows);
  const fail = async () => { throw Error('Could not load the page HTTP 503'); };
  for (const minutes of [10, 10, 20, 40, 80, 160, 320, 360, 360]) {
    await check(s, c, fail);
    assert.equal(next(s) - s.checked, minutes * 60000);
  }
  assert.equal(s.queue.length, 2);
  assert.match(s.queue[1].text, /HTTP 503/);
  record(s, c, rows);
  assert.match(s.queue.at(-1).text, /Page available again/);
  assert.equal(s.availability.length, 3);
  assert.equal(next(s) - s.checked, 600000);
  assert.equal(s.history.length, 1);
});

test('Unreadable price does not suggest removal and reminders respect the selected interval', async () => {
  const s = fresh();
  const rows = await scan(c);
  rows[0] = { item: c.items[0], error: 'Check the price in USD' };
  await command(s, c, '/reminders 6', scan);
  await command(s, c, '/reminders 999', scan);
  assert.equal(s.reminderHours, 6);
  s.queue = [];
  for (const hour of [0, 5, 6, 200]) record(s, c, rows, Date.now() + hour * 3600000);
  assert.equal(s.queue.length, 3);
  assert.match(s.queue.at(-1).text, /Still unavailable/);
  assert.equal(s.availability.length, 1);
});
