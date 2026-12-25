// Copyright (c) 2026 VantoPlus. SPDX-License-Identifier: MIT
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { boot, route, due, scanPage } = require('../src/pages');
const { time, zoneName } = require('../src/logic');
const { render } = require('../src/monitor');
const ru = k=>require('../src/i18n').translate(k,'ru');
const seasonal = Intl.supportedValuesOf('timeZone').find(z=>
  time(Date.parse('2026-03-29T00:59Z'),z).endsWith('UTC+01:00') &&
  time(Date.parse('2026-03-29T01:00Z'),z).endsWith('UTC+02:00') &&
  time(Date.parse('2026-10-25T01:00Z'),z).endsWith('UTC+01:00'));
const cfg = { ...require('./sample.json'), telegram: { token: '72:TEST', chat_id: '88' } };
const good = async (c) => c.items.map((item) => ({ item, name: item, amount: '30.00' }));
const fail = async () => {
  throw Error('timeout');
};
test('Midnight rollover, DST and offset validation', () => {
  const t = Date.parse('2026-12-20T23:49:31Z');
  assert.equal(time(t, 'UTC-06:00'), '2026-12-20 17:49:31 UTC-06:00');
  assert.equal(time(t, 'UTC+04:00'), '2026-12-21 03:49:31 UTC+04:00');
  assert.equal(time(t, zoneName('+5:30')), '2026-12-21 05:19:31 UTC+05:30');
  assert.equal(zoneName('UTC+14:01'), null);
  assert.equal(zoneName('wrong/zone'), null);
  assert.match(time(t, seasonal), /UTC\+01:00/);
  assert.match(time(Date.parse('2026-06-01T12:00:00Z'), seasonal), /UTC\+02:00/);
});
test('Every test scan reports errors, partial results and success; normal mode stays quiet', async () => {
  const s = {};
  boot(s, cfg);
  const p = s.pages[0];
  await route(s, cfg, '/test2');
  const run = async (fn, expected) => {
    s.queue = [];
    await scanPage(s, p, cfg, fn);
    assert.equal(s.queue.length, 1);
    assert.ok(s.queue[0].text.includes('/test2 · ' + expected));
  };
  await run(fail, '0/2');
  await run(fail, '0/2');
  await run(
    async (c) => [{ item: c.items[0], error: 'Item not found' }, (await good(c))[1]],
    '1/2',
  );
  await run(good, '2/2');
  assert.equal(s.queue[0].kind, 'initial');
  assert.equal(p.testUntil, undefined);
  s.queue = [];
  await scanPage(s, p, cfg, good);
  assert.equal(s.queue.length, 0);
  await route(s, cfg, '/test2');
  await run(good, '2/2');
  await route(s, cfg, '/test2');
  s.queue = [];
  await scanPage(s, p, cfg, async (c) =>
    (await good(c)).map((r, i) => (i ? r : { ...r, amount: '10.00' })),
  );
  assert.deepEqual(
    s.queue.map((q) => q.kind),
    ['report', 'change'],
  );
  assert.match(s.queue[0].text, /2\/2/);
  assert.ok(s.queue[1].keys[0][1].url);
});
test('Zone persists without modifying schedule, price history or availability events', async () => {
  let s = {};
  boot(s, cfg);
  const p = s.pages[0];
  await scanPage(s, p, cfg, fail);
  await scanPage(s, p, cfg, good);
  await scanPage(s, p, cfg, async (c) =>
    (await good(c)).map((r) => ({ ...r, amount: '20.00' })),
  );
  const at = due(s).at,
    saved = JSON.stringify([p.history, p.availability]);
  await route(s, cfg, '/settings');
  assert.ok(
    s.queue
      .at(-1)
      .keys.flat()
      .some((b) => b.callback_data === '/timezone'),
  );
  await route(s, cfg, '/timezone');
  await route(s, cfg, '/timezone UTC-06:00');
  await route(s, cfg, '/timezone Test/Invalid');
  s = JSON.parse(JSON.stringify(s));
  boot(s, cfg);
  assert.equal(s.timeZone, 'UTC-06:00');
  assert.equal(at, due(s).at);
  assert.equal(saved, JSON.stringify([s.pages[0].history, s.pages[0].availability]));
  for (const cmd of [
    '/status',
    '/detail',
    '/prices',
    '/history',
    '/log demo 0 0',
    '/availability',
    '/test2',
  ]) {
    await route(s, cfg, cmd);
    assert.match(render(s, s.queue.at(-1)).text, /UTC-06:00/);
  }
});

test('Test start distinguishes the next visit from the end of the test window', async (t) => {
  let now = Date.parse('2026-12-20T23:59:48Z');
  t.mock.method(Date, 'now', () => now);
  const s = {};
  boot(s, cfg);
  await route(s, cfg, '/timezone UTC+03:00');
  await scanPage(s, s.pages[0], cfg, fail);
  now += 30000;
  for (const cmd of ['/test2', '/status', '/detail']) {
    await route(s, cfg, cmd);
    const msg = render(s, s.queue.at(-1)).text;
    assert.ok(msg.includes('Next check — 2026-12-21 03:01:48 UTC+03:00'));
    assert.ok(msg.includes('Test mode ends — 2026-12-21 03:30:18 UTC+03:00'));
  }
});

test('Fresh installation, saved zone, system button and Russian settings', async () => {
  const s = {};
  boot(s, {...cfg, initialZone:'UTC+03:00'});
  assert.equal(s.timeZone,'UTC+03:00');
  await route(s,cfg,'/timezone UTC+05:45');
  boot(s,{...cfg, initialZone:'UTC'});
  assert.equal(s.timeZone,'UTC+05:45');
  s.language = 'ru';
  await route(s,cfg,'/timezone');
  const key = render(s,s.queue.at(-1)).keys.flat().find(b=>b.text===ru('Use system time zone'));
  await route(s,cfg,key.callback_data);
  assert.equal(s.pages[0].timeZone,require('../src/logic').systemZone());
  await route(s,cfg,'/pick ' + s.pages[0].id);
  assert.ok(render(s,s.queue.at(-1)).text.includes(ru('Scan hours')));
});

test('Local hours, restart, overnight, interval and manual override',async t=>{
  const at = h => Date.parse('2026-12-20T'+h+':00+03:00');
  let now = at('04:59');
  t.mock.method(Date,'now',()=>now);
  let s={};
  boot(s,{...cfg,initialZone:'UTC+03:00'});
  await route(s,cfg,'/hours');
  await route(s,cfg,'05:00 – 21:00');
  s=JSON.parse(JSON.stringify(s));
  boot(s,cfg);
  assert.equal(due(s).at,at('05:00'));
  now=at('05:00');
  assert.ok(due(s).at<=now);
  const p=s.pages[0];
  p.force=false;
  p.checked=at('04:56');
  assert.equal(due(s).at,at('05:06'));
  p.checked=0;
  now=at('21:00');
  assert.equal(due(s).at,at('05:00')+86400000);
  await route(s,cfg,'/hours 17:00-02:00');
  for(const h of ['17:00','23:59','00:00','01:59']){
    now=at(h); assert.ok(due(s).at<=now);
  }
  now=at('02:00');
  for(const bad of ['25:00-03:00','10:00-10:00','12:60-13:00']){
    await route(s,cfg,'/hours '+bad);
    assert.equal(due(s).at,at('17:00'));
  }
  await route(s,cfg,'/timezone UTC');
  assert.ok(due(s).at<=now);
  await route(s,cfg,'/timezone UTC+03:00');
  await route(s,cfg,'/check');
  assert.equal(due(s).at,0);
  p.manual=false;
  await route(s,cfg,'/hours 24/7');
  assert.equal(p.hours,'');
});

test('Seasonal spring gap and repeated autumn hour',()=>{
  const {scheduled}=require('../src/logic');
  const first=(date,hours)=>scheduled({hours},seasonal,0,Date.parse(date));
  assert.equal(first('2026-03-29T00:50Z','02:10-03:30'),Date.parse('2026-03-29T01:00Z'));
  assert.equal(first('2026-10-25T00:55Z','02:10-02:40'),Date.parse('2026-10-25T01:10Z'));
});

test('Telegram per-item targets, crossing, restart, history and reset',async()=>{
  let s={};
  boot(s,cfg);
  const act=text=>route(s,cfg,text);
  const visit=async(a,b)=>{
    s.queue=[];
    await scanPage(s,s.pages[0],cfg,async c=>c.items.map((item,i)=>({item,name:item,amount:[a,b][i].toFixed(2)})));
    return s.queue.filter(m=>m.kind==='change').map(m=>m.text);
  };
  await visit(100,100);
  s.language='ru';
  await act('/pick ' + s.pages[0].id);
  const press=async i=>act(s.queue.at(-1).keys.flat()[i].callback_data);
  await act(render(s,s.queue.at(-1)).keys.flat().find(x=>x.text===ru('Price alerts')).callback_data);
  await press(0);
  await act('90,00');
  assert.match(s.queue.at(-1).text,/≤/);
  assert.equal((await visit(95,102)).length,1);
  await act('/target');
  await press(1);
  await act('110');
  assert.match(s.queue.at(-1).text,/≥/);
  assert.equal((await visit(94,105)).length,0);
  assert.equal((await visit(90,111)).length,2);
  s=JSON.parse(JSON.stringify(s));
  boot(s,cfg);
  assert.equal((await visit(88,115)).length,0);
  assert.equal((await visit(94,107)).length,0);
  assert.equal((await visit(80,110)).length,2);
  assert.equal(s.pages[0].history.length,14);
  await act('/target 0');
  await act('0');
  assert.match(s.queue.at(-1).text,/⚠/);
  await act('100');
  assert.match(s.queue.at(-1).text,/🎯 =/);
  assert.equal((await visit(99,111)).length,0);
  assert.equal((await visit(100,112)).length,1);
  await act('/target 0 all');
  assert.equal((await visit(101,113)).length,1);
});
