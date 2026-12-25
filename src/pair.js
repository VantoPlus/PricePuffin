// Copyright (c) 2026 VantoPlus. SPDX-License-Identifier: MIT

'use strict';
const { randomInt } = require('node:crypto');
const fs = require('node:fs');
const { localizedCommands } = require('./i18n');
const { commands, client } = require('./telegram');
const { definitions } = require('./pages');

async function pair(call, show = console.log) {
  const bot = await call('getMe');
  if ((await call('getWebhookInfo')).url) throw Error('webhook');
  const code = randomInt(10000000, 100000000);
  show('PricePuffin setup for @' + bot.username + '. Open the link and tap START.');
  show('https://t.me/' + bot.username + '?start=' + code);
  show('Alternatively, send this command in a private chat with the bot.');
  show('/start ' + code);
  show('You have 3 minutes. Keep the link and code private.');
  const end = Date.now() + 180000;
  let offset;
  while (Date.now() < end) {
    const list = await call('getUpdates', {
      offset,
      timeout: 8,
      allowed_updates: ['message', 'callback_query'],
    });
    for (const u of list) {
      offset = u.update_id + 1;
      const m = u.message;
      if (
        m?.chat?.type === 'private' &&
        m.from?.id === m.chat.id &&
        m.text?.trim() === '/start ' + code
      ) {
        const chat = await call('getChat', { chat_id: m.chat.id });
        if (chat.type === 'private' && chat.id === m.chat.id && Number.isSafeInteger(chat.id))
          return { chat_id: String(chat.id), offset, username: bot.username };
      }
    }
  }
  throw Error('timeout');
}

async function run() {
  const cfg = JSON.parse(fs.readFileSync('base.json', 'utf8').replace(/^\uFEFF/, ''));
  definitions(cfg);
  const token = process.env.PRICEPUFFIN_TOKEN;
  delete process.env.PRICEPUFFIN_TOKEN;
  const call = client(token);
  const bound = await pair(call);
  const { dpapi } = require('./privacy');
  const protectedToken = dpapi(token);
  if (dpapi(protectedToken, true) !== token) throw Error('config');
  cfg.telegram = { protectedToken, ...bound };
  try {
    await call('setMyCommands', {
      scope: { type: 'chat', chat_id: bound.chat_id },
      commands: localizedCommands(commands, cfg.language || 'en'),
    });
  } catch {
    console.log(
      'WARN Could not register the Telegram menu. You can still type /status and /settings.',
    );
  }
  fs.writeFileSync('paired.tmp', JSON.stringify(cfg, null, 2), { flush: true });
  fs.renameSync('paired.tmp', 'config.json');
  console.log('Private chat linked.');
}
module.exports = pair;
if (require.main === module)
  run().catch((e) => {
    const help = {
      webhook: 'This bot has an active webhook. Use a dedicated bot.',
      timeout: 'Pairing timed out. Run the installer again.',
      network: 'Could not connect to Telegram.',
      config: 'Check config.json.',
      token: 'Check the token format.',
      'HTTP 409': 'Another process is already reading messages from this bot.',
      'HTTP 401': 'Telegram rejected the token.',
    };
    console.error(
      'FAIL ' +
        (help[e.message] ||
          'Pairing failed. Check the token, network connection and folder permissions.'),
    );
    process.exitCode = 1;
  });
