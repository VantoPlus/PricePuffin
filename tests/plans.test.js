// Copyright (c) 2026 VantoPlus. SPDX-License-Identifier: MIT

'use strict';
const test = require('node:test'),
  assert = require('node:assert/strict');
const { boot, active, route, due, scanPage, used } = require('../src/pages');
const cfg = {language:'en',pages:[],initialZone:'UTC',telegram:{token:'123:FAKE',offset:1,chat_id:'88'}};
const first = () => { const s={}; boot(s,cfg); return s; };
test('Monthly plan discovery, saved selection and rescan', async () => {
  const { extract } = require('../src/scanner');
  const plan = {"id": "subscriptions", "label": "Subscriptions", "url": "https://billing.example.com/plans", "minutes": 10, "items": ["Starter plan", "Studio plan"], "currency": "USD", "mode": "css", "cycle": "Monthly", "header": "Price/mo", "row": "tr", "name": "td:first-child", "price": "td:nth-child(9)"};
  const target = 'Premium Music Plan';
  let amount = '$24.50', active = 'active', header = 'Price/mo';
  const row = (title, value) => ({
    querySelector: (css) => css === '.plan-table__price-col',
    closest: () => ({ querySelector: () => ({ innerText: header }) }),
    querySelectorAll: (css) => [{
      innerText: css === '.plan-table__plan-title' ? title :
        css === 'td.plan-table__price-col .plan-table__price' ? value : value + ' 10% off',
      checkVisibility: () => true, getClientRects: () => [1],
    }],
  });
  const loc = {
    locator: () => loc, filter: () => loc, first: () => loc, waitFor: async () => {},
    getAttribute: async () => active,
    evaluateAll: (fn, options) => fn([row('Other plan', '$10'), row(target, amount)], options),
  };
  const page = { locator: () => loc, getByRole: () => loc, waitForTimeout: async () => {} };
  let last;
  const read = async (c) => last = await extract(page, c);
  let s = first();
  const act = (cmd) => route(s, cfg, cmd, read);
  const click = (key) => act('/step ' + s.draft.nonce + ' ' + key);
  for (const cmd of ['/newpage', 'Plans', plan.url, '30', 'USD', 'auto']) await act(cmd);
  assert.equal(s.draft.suggestions[1].amount, '24.50');
  await click('toggle1');
  await click('test');
  await click('save');
  s = JSON.parse(JSON.stringify(s));
  boot(s, cfg);
  assert.deepEqual(s.pages[0].settings.items, [target]);
  amount = '$27.25';
  await scanPage(s, s.pages[0], cfg, read);
  assert.deepEqual(last.map(r => [r.name, r.amount]), [[target, '27.25']]);
  const discover = { ...plan, items: [], discover: true };
  amount = 'EUR 12';
  assert.deepEqual((await read(discover)).map(r => r.name), ['Other plan']);
  header = 'Price/year';
  await assert.rejects(read(discover), /heading/);
  active = '';
  await assert.rejects(read(discover), /billing period/);
});

