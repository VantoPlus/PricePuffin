// Copyright (c) 2026 VantoPlus. SPDX-License-Identifier: MIT
'use strict';
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

// Setup and LOCAL SERVICE use different accounts. File ACLs restrict access on this PC.
function dpapi(value, decrypt = false) {
  if (process.platform !== 'win32' || typeof value !== 'string' || !value) throw Error('config');
  const script = `
    $ErrorActionPreference='Stop'
    Add-Type -AssemblyName System.Security
    $inputBytes=[Convert]::FromBase64String([Console]::In.ReadToEnd())
    $result=[System.Security.Cryptography.ProtectedData]::${decrypt ? 'Unprotect' : 'Protect'}($inputBytes,$null,[System.Security.Cryptography.DataProtectionScope]::LocalMachine)
    [Console]::Out.Write([Convert]::ToBase64String($result))
  `;
  const ps = path.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  const result = spawnSync(ps, ['-NoProfile','-NonInteractive','-Command',script], {
    input: decrypt ? value : Buffer.from(value).toString('base64'),
    encoding: 'utf8', windowsHide: true, timeout: 15000,
  });
  if (result.status !== 0 || !result.stdout?.trim()) throw Error('config');
  return decrypt ? Buffer.from(result.stdout, 'base64').toString() : result.stdout.trim();
}

// Keep complete addresses only in scanner state. Never put signed URLs on buttons.
function safeMessage(item) {
  const mask = text => text.replace(/https?:\/\/[^\s]+/gi, url => url.split(/[?#]/, 1)[0]);
  const keys = item.keys?.map(row => row.filter(b => !b.url || !/[?#]/.test(b.url))
    .map(b => ({ ...b, text: mask(b.text) }))).filter(row => row.length);
  return { ...item, text: mask(item.text), keys };
}

function clearArtifacts(dir, pages = []) {
  const { pageKey } = require('./traffic');
  const keep = new Set(pages.map(p => 'page-' + pageKey(p.settings.url) + '.gz'));
  // Earlier versions did not associate logs, reports or snapshots with page IDs.
  // Retain hashed visit timestamps so deletion cannot bypass request limits.
  for (const name of fs.readdirSync(dir)) {
    if (keep.has(name)) continue;
    if (/^(?:run\.(?:log|old)|status\.json(?:\.tmp)?|(?:page-[a-f0-9]{64}\.gz|PricePuffin-0\.9\.[012]\.json)(?:\.[\da-f-]+\.tmp)?)$/.test(name))
      fs.rmSync(path.join(dir, name), { force: true });
  }
}

module.exports = { dpapi, safeMessage, clearArtifacts };

if (require.main === module && process.argv[2] === '--migrate') {
  try {
    const cfg = JSON.parse(fs.readFileSync('config.json','utf8').replace(/^\uFEFF/, ''));
    const tg = cfg.telegram;
    if (tg.token) {
      tg.protectedToken = dpapi(tg.token);
      if (dpapi(tg.protectedToken, true) !== tg.token) throw Error('config');
      delete tg.token;
      fs.writeFileSync('paired.tmp', JSON.stringify(cfg, null, 2), { flush: true });
      fs.renameSync('paired.tmp','config.json');
    } else dpapi(tg.protectedToken, true);
  } catch { process.exitCode = 1; }
}
