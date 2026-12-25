// Copyright (c) 2026 VantoPlus. SPDX-License-Identifier: MIT

'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { tmpdir } = require('node:os');
const { createLimiter, WINDOW } = require('../src/traffic');
const { boot, route } = require('../src/pages');
const cfg = { ...require('./sample.json'), telegram: { token: '77:test', chat_id: '978' } };
test('One live visit per URL in five minutes across discovery, manual checks, restarts and failures', async (t) => {
  const dir = fs.mkdtempSync(path.join(tmpdir(), 'puffin-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  let now = 1000,
    requests = 0;
  const c = { url: 'https://example.com/shop?b=2&a=1' };
  const run = async (opts) => {
    if (!opts.offline) {
      requests++;
      if (requests === 3) throw Error('timeout');
      fs.writeFileSync(opts.snapshotPath, 'test');
    }
    return [];
  };
  const clock = () => now;
  const first = createLimiter(run, dir, clock);
  await first.limited({ ...c, discover: true });
  now += WINDOW - 1;
  const after = createLimiter(run, dir, clock);
  const replay = await after.limited({ ...c, url: 'https://EXAMPLE.com/shop?a=1&b=2' });
  assert.equal(replay.observedAt, 1000);
  assert.equal(requests, 1);
  now++;
  await after.limited(c);
  assert.equal(requests, 2);
  now += WINDOW;
  await assert.rejects(after.limited(c), /timeout/);
  await assert.rejects(after.limited(c), /No cached/);
  assert.equal(requests, 3);
  now += WINDOW;
  after.prune();
  assert.equal(fs.readdirSync(dir).length, 1);
});
test('Reject intervals below five minutes in file, commands and wizard.', async () => {
  const s = {};
  boot(s, cfg);
  const page = s.pages[0];
  await route(s, cfg, '/interval 4');
  assert.equal(page.settings.minutes, 10);
  await route(s, cfg, '/interval 5');
  assert.equal(page.settings.minutes, 5);
  for (const line of ['/newpage', 'Example', 'https://example.org', '2']) await route(s, cfg, line);
  assert.equal(s.draft.step, 'minutes');
  assert.throws(() => boot({}, { ...cfg, pages: [{ ...cfg.pages[0], minutes: 4 }] }), /config/);
  assert.throws(() => boot({}, { ...cfg, pages: undefined }), /config/);
});
