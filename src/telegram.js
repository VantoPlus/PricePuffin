// Copyright (c) 2026 VantoPlus. SPDX-License-Identifier: MIT

'use strict';
const commands = [
  ['menu', 'Main menu'],
  ['language', 'Choose a language'],
  ['timezone', 'Time zone'],
  ['test2', 'Test every 2 minutes'],
  ['normal', 'Restore normal schedule'],
  ['status', 'Show the status of all pages'],
  ['pages', 'Select a page'],
  ['newpage', 'Add a page'],
  ['coincodex', 'CoinCodex · BTC + ETH · 5 min'],
  ['settings', 'App settings'],
  ['push', 'Test notification'],
  ['items', 'Choose items on the page'],
  ['editpage', 'Edit the page and price detection settings'],
  ['rename', 'Rename a page'],
  ['archive', 'Archive a page'],
  ['restore', 'Restore an archived page'],
  ['checkall', 'Check all active pages'],
  ['detail', 'Show the selected page’s status'],
  ['prices', 'Show the latest prices'],
  ['check', 'Check this page now'],
  ['availability', 'Availability log'],
  ['reminders', 'Reminders'],
  ['history', 'Show recent price changes'],
  ['interval', 'Change the check interval'],
  ['hours', 'Scan hours'],
  ['target', 'Price alerts'],
  ['add', 'Add an item'],
  ['remove', 'Stop tracking an item'],
  ['url', 'Change the page URL'],
  ['pause', 'Pause checks'],
  ['resume', 'Resume checks'],
  ['cancel', 'Cancel input'],
  ['help', 'Show all commands'],
].map(([command, description]) => ({ command, description }));

function client(token) {
  if (!/^\d+:[\w-]+$/.test(token)) throw Error('token');
  return async (method, args = {}) => {
    let r, j;
    try {
      r = await fetch('https://api.telegram.org/bot' + token + '/' + method, {
        method: 'POST',
        redirect: 'error',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(args),
        signal: AbortSignal.timeout(10000 + (args.timeout || 0) * 1000),
      });
      j = await r.json();
    } catch {
      throw Error('network');
    }
    if (!r.ok || !j.ok) {
      const e = Error('HTTP ' + r.status);
      e.retry = Number(j.parameters?.retry_after) || 0;
      throw e;
    }
    return j.result;
  };
}
module.exports = { commands, client };
