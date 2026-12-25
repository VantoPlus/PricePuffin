// Copyright (c) 2026 VantoPlus. SPDX-License-Identifier: MIT

'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const MINUTES = 5;
const WINDOW = MINUTES * 60000;
const testing = (p, now = Date.now()) =>
  Number.isFinite(p.testUntil) && now < p.testUntil && p.testUntil - now <= 30 * 60000;
const visitWindow = (p, now) => testing(p, now) ? 120000 : WINDOW;

function pageKey(address) {
  const u = new URL(address);
  u.hash = '';
  u.searchParams.sort();
  return createHash('sha256').update(u.href).digest('hex');
}

// A durable reservation covers crashes, failed requests and duplicate page definitions.

function createLimiter(scan, directory, clock = Date.now) {
  const index = path.resolve(directory, 'visits.json');
  const visits = fs.existsSync(index) ? JSON.parse(fs.readFileSync(index, 'utf8')) : {};
  const snapshot = (key) => path.resolve(directory, 'page-' + key + '.gz');
  function persist() {
    fs.writeFileSync(index + '.tmp', JSON.stringify(visits), { flush: true });
    fs.renameSync(index + '.tmp', index);
  }
  function prune() {
    let changed = false;
    for (const [key, at] of Object.entries(visits)) {
      if (!/^[a-f0-9]{64}$/.test(key) || !Number.isFinite(at)) throw Error('config');
      if (clock() >= at + WINDOW) {
        fs.rmSync(snapshot(key), { force: true });
        delete visits[key];
        changed = true;
      }
    }
    if (changed) persist();
  }
  async function limited(c) {
    const key = pageKey(c.url);
    const snapshotPath = snapshot(key);
    const at = visits[key];
    if (at !== undefined && clock() < at + visitWindow(c, clock())) {
      if (!fs.existsSync(snapshotPath)) throw Error('No cached page available');
      const rows = await scan({ ...c, offline: true, snapshotPath });
      rows.observedAt = at;
      return rows;
    }
    fs.rmSync(snapshotPath, { force: true });
    visits[key] = clock();
    persist();
    let rows;
    try {
      rows = await scan({ ...c, offline: false, snapshotPath });
    } finally {
      visits[key] = clock();
      persist();
    }
    rows.observedAt = visits[key];
    return rows;
  }
  return { prune, limited };
}
module.exports = { pageKey, MINUTES, WINDOW, createLimiter, testing, visitWindow };
