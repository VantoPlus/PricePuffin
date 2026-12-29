// Copyright (c) 2026 VantoPlus. SPDX-License-Identifier: MIT

'use strict';
const test = require('node:test'),
  assert = require('node:assert/strict');
const { boot, active, route, due, scanPage, used } = require('../src/pages');
const { render, report, send } = require('../src/monitor');
const { publicUrl, publicIP, startProxy } = require('../src/network');
const { localizedCommands } = require('../src/i18n');
const { commands } = require('../src/telegram');
const cfg = {
  ...require('./sample.json'),
  telegram: { token: '123:FAKE', chat_id: '88', offset: 24 },
};
const scan = async (c) =>
  (c.discover ? Array.from({ length: 60 }, (_, i) => 'Product ' + (i + 1)) : c.items).map(
    (item, i) => ({ name: item, item, amount: (10 + i).toFixed(2) }),
  );
const first = () => {
  const s = {};
  boot(s, cfg);
  return s;
};
const act = (s, t) => route(s, cfg, t, scan);
const step = (s, key) => act(s, '/step ' + s.draft.nonce + ' ' + key);
const drain = async (s) => {
  while (s.queue.length)
    await send(
      s,
      cfg,
      async (m, a) => {
        assert.equal(m, 'sendMessage');
        assert.ok(a.text.length <= 4096);
        for (const b of a.reply_markup?.inline_keyboard.flat() || [])
          assert.ok(b.url || Buffer.byteLength(b.callback_data) <= 64);
        return { message_id: 1, chat: { id: 88 } };
      },
      () => {},
      () => {},
    );
};

async function second(s) {
  for (const cmd of ['/newpage', 'Shop', 'https://store.example.com/products', '30', 'EUR', 'auto'])
    await act(s, cmd);
  assert.equal(s.draft.suggestions.length, 20);
  assert.equal(s.draft.data.items.length, 0);
  for (let i = 0; i < 20; i++) await step(s, 'toggle' + i);
  await act(s, 'Product 10000\nProduct 401');
  await step(s, 'test');
  assert.equal(s.draft.step, 'preview');
  await step(s, 'save');
  assert.equal(s.pages.length, 2);
}
test('Multiple sites: suggest 20, select all, include manual positions outside suggestions and restart', async () => {
  let s = first();
  assert.equal(report(s).pending, 1);
  await scanPage(s, s.pages[0], cfg, scan);
  await second(s);
  assert.equal(used(s), 24);
  assert.equal(s.pages[1].settings.items[20], 'Product 10000');
  assert.equal(s.pages[1].currency, 'EUR');
  assert.equal(s.pages[1].history.length, 22);
  assert.equal(s.pages[0].history.length, 2);
  assert.equal(s.queue.filter((q) => q.kind === 'initial').length, 2);
  assert.ok(s.queue.at(-1).text.includes('30.00 EUR'));
  await drain(s);
  assert.ok(report(s).verified);
  s = JSON.parse(JSON.stringify(s));
  boot(s, cfg);
  assert.equal(s.pages.length, 2);
  assert.equal(used(s), 24);
  assert.equal(due(s).p.id, 'demo');
  await act(s, '/pause');
  assert.ok(s.pages[1].paused);
  await act(s, '#demo /interval 60');
  assert.equal(s.pages[0].settings.minutes, 60);
  assert.equal(s.pages[1].settings.minutes, 30);
  await act(s, '/checkall');
  assert.ok(s.pages[0].manual);
  assert.ok(!s.pages[1].manual);
  await scanPage(s, s.pages[0], cfg, async () => {
    throw Error('failure');
  });
  assert.ok(s.pages[0].issue);
  assert.equal(s.pages[1].issue, '');
  await act(s, '/archive');
  await act(s, '/yes ' + s.action.code);
  assert.equal(active(s).length, 1);
  assert.equal(due(s), undefined);
  await act(s, '/restore demo');
  assert.ok(s.pages[0].archived);
  await act(s, '/activate demo');
  assert.equal(due(s).p.id, 'demo');
  assert.equal(s.pages[0].history.length, 2);
});
test('Multi-line manual additions and unambiguous validation; failed preview cannot save', async () => {
  const s = first();
  await act(s, '/add');
  await act(s, 'Third\nFourth');
  assert.equal(used(s), 4);
  await act(s, '/items');
  await act(s, 'Fifth');
  await route(s, cfg, '/step ' + s.draft.nonce + ' test', async () => {
    throw Error('failure');
  });
  assert.equal(s.draft.step, 'items');
  assert.equal(used(s), 4);
  await act(s, '/cancel');
  assert.ok(!s.draft);
});
test('Empty setup offers the first page once', async () => {
  const c = {...cfg,pages:[]}, s = {};
  boot(s,c);
  boot(s,c);
  assert.equal(s.queue.length,1);
  assert.equal(report(s).verified,false);
  await route(s,c,s.queue[0].keys[0][0].callback_data);
  assert.equal(s.draft.step,'label');
});

test('Public HTTPS input and loopback proxy reject private network targets and non-HTTPS ports', async () => {
  for (const u of [
    'http://example.org',
    'https://localhost',
    'https://127.1/',
    'https://a.example.org:1234',
    'https://host.local',
    'https://user:secret@example.com',
  ])
    assert.ok(!publicUrl(u));
  for (const ip of ['::1', '192.168.0.1', '127.0.0.1', '10.1.2.3', '169.254.169.254', '172.17.0.1'])
    assert.ok(!publicIP(ip));
  assert.ok(publicUrl('https://example.org/product?model=5'));
  const proxy = await startProxy();
  try {
    await new Promise((resolve, reject) => {
      const req = require('node:http').request(proxy.server, {
        method: 'CONNECT',
        path: 'localhost:443',
      });
      req.on('connect', (res, socket) => {
        socket.destroy();
        if (res.statusCode === 403) resolve();
        else reject(Error('not blocked'));
      });
      req.on('error', reject);
      req.end();
    });
  } finally {
    await proxy.close();
  }
});
test('All nine languages, dynamic messages, menu, saved language and intact product names', async () => {
  const s = first();
  assert.equal(s.language, 'en');
  await scanPage(s, s.pages[0], cfg, scan);
  for (const cmd of [
    '/status',
    '/pages',
    '/settings',
    '/detail',
    '/help',
    '/history',
    '/interval',
    '/newpage',
    'Shop',
    'https://example.com/products',
    '10',
    'EUR',
    'auto',
  ])
    await act(s, cmd);
  const original = s.queue.slice();
  for (const lang of ['ru', 'en', 'de', 'es', 'pt', 'zh', 'ko', 'ja', 'fr']) {
    await act(s, '/language ' + lang);
    assert.equal(s.language, lang);
    const reloaded = JSON.parse(JSON.stringify(s));
    boot(reloaded, cfg);
    assert.equal(reloaded.language, lang);
    assert.equal(localizedCommands(commands, lang).length, commands.length);
    const { catalogs } = JSON.parse(
      require('node:zlib').gunzipSync(
        require('node:fs').readFileSync(require('node:path').join(__dirname, '../src/languages.gz')),
      ),
    );
    if (lang !== 'en')
      assert.deepEqual(Object.keys(catalogs[lang]).sort(), Object.keys(catalogs.ru).sort());
    if (lang === 'ru') continue;
    for (const q of original) {
      const { text, keys } = render(s, q);
      assert.ok(!/\p{Script=Cyrillic}/u.test(text), lang + ' ' + text);
      for (const b of keys?.flat() || [])
        assert.ok(!/\p{Script=Cyrillic}/u.test(b.text), lang + ' ' + b.text);
    }
    const r = render(s, { text: '📄 Demo Company\nDemo Product — $27.49' });
    assert.equal(r.text, '📄 Demo Company\nDemo Product — $27.49');
  }
});
test('Item history opens the original page across selection, archive, restart and pagination', async () => {
  let s = first();
  const p = s.pages[0];
  await scanPage(s, p, cfg, scan);
  for (let i = 1; i <= 13; i++) {
    await scanPage(s, p, cfg, async (c) => {
      const rows = await scan(c);
      rows[0].amount = (i + 10).toFixed(2);
      return rows;
    });
  }
  const alert = s.queue.at(-1);
  const [log, link] = alert.keys[0];
  assert.equal(link.url, p.settings.url);
  assert.equal(render(s, alert).keys[0][1].text, 'Open page');
  assert.equal(render({ ...s, language: 'ru' }, alert).keys[0][1].url, p.settings.url);
  await second(s);
  const selected = s.selected;
  p.archived = true;
  s = JSON.parse(JSON.stringify(s));
  boot(s, cfg);
  await act(s, log.callback_data);
  assert.equal(s.selected, selected);
  const history = s.queue.at(-1);
  assert.ok(history.text.includes('Starter Duo Music Plan'));
  assert.ok(!history.text.includes('Premium Music Plan'));
  assert.match(history.text, /10\.00/);
  assert.match(history.text, /23\.00/);
  await act(s, history.keys[0][0].callback_data);
  assert.match(s.queue.at(-1).text, /11\.00/);
  assert.equal(s.queue.at(-1).keys.at(-1)[0].url, link.url);
});

test('Availability navigation and reminder settings stay bound to their page', async () => {
  const s = first();
  const p = s.pages[0];
  await act(s, '/pick ' + p.id);
  const buttons = s.queue.at(-1).keys.flat();
  const reminders = buttons.find((b) => b.text === 'Reminders');
  await act(s, reminders.callback_data);
  assert.match(s.queue.at(-1).text, /24 h/);
  await act(s, s.queue.at(-1).keys[0][0].callback_data);
  assert.equal(p.reminderHours, 6);
  for (let i = 0; i < 8; i++) {
    await scanPage(s, p, cfg, async (c) => {
      const rows = await scan(c);
      if (!(i % 2)) rows[0] = { item: c.items[0], error: 'Item not found' };
      return rows;
    });
  }
  await act(s, buttons.find((b) => b.text === 'Availability log').callback_data);
  const older = s.queue.at(-1).keys.flat().find((b) => b.text === 'Older');
  await act(s, older.callback_data);
  assert.match(s.queue.at(-1).text, /Item missing/);
  assert.equal(p.availability.length, 8);
  await drain(s);
});

test('A denied document returns to URL entry without requesting CSS or items', async () => {
  const s = first();
  for (const cmd of ['/newpage','Shop','https://shop.example.org/','10','USD']) await act(s, cmd);
  await route(s, cfg, 'auto', async () => { throw Error('Could not load the page HTTP 403'); });
  assert.equal(s.draft.step, 'url');
  assert.match(s.queue.at(-1).text, /HTTP 403/);
  assert.doesNotMatch(s.queue.at(-1).text, /No suggestions/);
});

test('Navigation returns to setup steps, discards drafts and opens the localized menu', async () => {
  const s = first();
  s.language = 'ru';
  const buttons = () => render(s, s.queue.at(-1)).keys.flat();
  const click = (label) => act(s, buttons().find(b => b.text === label).callback_data);
  await act(s, '/newpage');
  assert.deepEqual(buttons().slice(-2).map(b => b.text), ['Cancel','Main menu'].map(k=>require('../src/i18n').translate(k,'ru')));
  s.language = 'en';
  await act(s, 'Trial');
  await click('Back');
  assert.equal(s.draft.step, 'label');
  await click('Cancel');
  assert.equal(s.draft, undefined);
  await act(s, '/newpage');
  await click('Main menu');
  assert.equal(s.draft, undefined);
  assert.equal(s.queue.at(-1).kind, 'home');
  assert.equal(buttons().some(b => b.callback_data === '/menu'), false);
});

test('CoinCodex preview is opt-in, cancelable and idempotent', async () => {
  const s={}, c={...cfg,pages:[]};
  boot(s,c);
  const read=async opts=>{
    assert.equal(opts.url,'https://coincodex.com/');
    assert.deepEqual(opts.items,['Bitcoin','Ethereum']);
    return opts.items.map((item,i)=>({item,name:item,amount:i?'1500.60':'50000'}));
  };
  const go=text=>route(s,c,text,read);
  await go('/coincodex');
  assert.equal(s.pages.length,0);
  await go('/step '+s.draft.nonce+' cancel');
  assert.equal(s.pages.length,0);
  await go('/coincodex');
  await go('/step '+s.draft.nonce+' save');
  await go('/coincodex');
  assert.equal(s.pages.length,1);
  assert.equal(s.pages[0].settings.minutes,5);
  assert.deepEqual(s.pages[0].history.map(x=>x.amount),['50000','1500.60']);
});

test('Precision follows each quote, with numeric comparisons and tiny changes',async()=>{
  const s=first(), p=s.pages[0];
  const visit=async price=>{
    s.queue=[];
    await scanPage(s,p,cfg,async c=>c.items.map((item,i)=>({item,name:item,amount:i?'1.20':price})));
    return s.queue.filter(x=>x.kind==='change').map(x=>x.text);
  };
  await visit('1000');
  assert.deepEqual(await visit('1000.000'),[]);
  assert.equal(p.history.length,2);
  assert.match((await visit('1000.01'))[0],/1000\.000 → \$1000\.01 \(\+0\.001%\)/);
  await route(s,cfg,'/target 0 0.00001230');
  assert.deepEqual(await visit('0.00001231'),[]);
  assert.match((await visit('0.00001230'))[0],/0\.00001230/);
});

test('Archive purge requires a fresh confirmation and preserves active pages across restarts', async () => {
  const c = { ...cfg, pages: ['a', 'b', 'c'].map(id => ({ ...cfg.pages[0], id, label: id })) };
  const s = {};
  boot(s, c);
  s.pages[0].archived = s.pages[1].archived = true;
  s.selected = 'c';
  const run = text => route(s, c, text, scan);
  await run('/deletepage a');
  const canceled = s.action.code;
  await run('/archives');
  await run('/purgeyes ' + canceled);
  assert.equal(s.pages.length, 3);
  await run('/emptyarchive');
  s.pages[1].archived = false;
  await run('/purgeyes ' + s.action.code);
  assert.equal(s.pages.length, 3);
  s.pages[1].archived = true;
  await run('/emptyarchive');
  await run('/purgeyes ' + s.action.code);
  boot(s, c);
  assert.deepEqual(s.pages.map(p => p.id), ['c']);
});

test('Currency shortcuts follow language, with all codes reachable and Back preserving the draft', async () => {
  const { scannerPatterns } = require('../src/i18n');
  const codes = Object.keys(scannerPatterns.currencies).sort();
  for (const [language, regions] of Object.entries(scannerPatterns.regions)) {
    const s = first();
    s.language = language;
    const visible = () => s.queue.at(-1).keys.flat().map(b => b.text).filter(t => codes.includes(t));
    for (const cmd of ['/newpage', 'Shop', 'https://store.example.com/products', '30']) await act(s, cmd);
    const expected = [...new Set(Object.values(regions))];
    assert.ok(expected.length && Object.keys(regions).length <= 10);
    assert.deepEqual(visible(), expected);
    await step(s, 'currencies');
    assert.deepEqual(visible(), codes);
    await step(s, 'back');
    assert.deepEqual(visible(), expected);
    await step(s, 'currencies');
    await step(s, 'PLN');
    assert.equal(s.draft.data.currency, 'PLN');
    assert.equal(s.draft.step, 'mode');
  }
});

test('Private URL parameters stay out of replies, buttons and archived page confirmations', async () => {
  const url = 'https://example.org/list?access=synthetic-sentinel#private';
  const c = { ...cfg, pages: [{ ...cfg.pages[0], url }] };
  const s = {};
  boot(s,c);
  await route(s,c,'/pages');
  const p = s.pages[0];
  assert.equal(p.settings.url,url);
  assert.doesNotMatch(JSON.stringify(s.queue), /synthetic-sentinel|#private/);
  const payload = render(s,{ rendered:true, text:url, keys:[[{text:'Open',url}]] });
  assert.equal(payload.text,'https://example.org/list');
  assert.deepEqual(payload.keys,[]);
  p.archived = true;
  await route(s,c,'/deletepage '+p.id);
  assert.doesNotMatch(JSON.stringify(s.queue), /synthetic-sentinel|#private/);
  await route(s,c,'/purgeyes '+s.action.code);
  assert.equal(s.pages.length,0);
  assert.doesNotMatch(JSON.stringify(s.queue), /example.org|Sample plans/);
});

test('Purge removes temporary page data and keeps unrelated files', t => {
  const fs = require('node:fs'), path = require('node:path');
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(),'purge-'));
  t.after(() => fs.rmSync(dir,{ recursive:true,force:true }));
  for (const file of ['page-'+'a'.repeat(64)+'.gz','run.log','run.old','status.json',
    'PricePuffin-0.9.1.json','PricePuffin-0.9.2.json','visits.json','unrelated.txt']) fs.writeFileSync(path.join(dir,file),'test');
  require('../src/privacy').clearArtifacts(dir);
  assert.deepEqual(fs.readdirSync(dir).sort(),['unrelated.txt','visits.json']);
});

test('Windows DPAPI round trip and invalid input', { skip: process.platform !== 'win32' }, () => {
  const {dpapi} = require('../src/privacy');
  const encrypted = dpapi('123:FAKE');
  assert.notEqual(encrypted,'123:FAKE');
  assert.equal(dpapi(encrypted,true),'123:FAKE');
  assert.throws(() => dpapi('invalid',true), /config/);
});

test('Confirmed purge rewrites persisted state and status without losing active alerts', async t => {
  const fs = require('node:fs'), path = require('node:path');
  const { handle } = require('../src/monitor');
  const { pageKey } = require('../src/traffic');
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(),'privacy-'));
  const cwd = process.cwd();
  t.after(() => { process.chdir(cwd); fs.rmSync(dir,{recursive:true,force:true}); });
  process.chdir(dir);
  fs.mkdirSync('data');
  const c = { ...cfg, pages: ['old','live'].map(id => ({...cfg.pages[0], id,
    label:id, url:'https://example.org/'+id})) };
  const s = {};
  boot(s,c);
  for (const p of s.pages)
    fs.writeFileSync('data/page-'+pageKey(p.settings.url)+'.gz',p.label);
  const input = text => handle(s,c,{update_id:s.offset,message:{chat:{type:'private',id:88},
    from:{id:88},date:Math.floor(Date.now()/1000),text}});
  await input('/pages');
  s.pages[0].archived = true;
  s.selected = 'live';
  s.queue.push({pageId:'live',kind:'change',text:'keep this alert'});
  await input('/deletepage old');
  await input('/purgeyes '+s.action.code);
  const saved = fs.readFileSync('data/prices.json','utf8');
  assert.doesNotMatch(saved,/example.org\/old/);
  assert.match(saved,/keep this alert/);
  assert.doesNotMatch(fs.readFileSync('data/status.json','utf8'),/old/);
  assert.equal(fs.readdirSync('data').filter(f => f.endsWith('.gz')).length,1);
  assert.equal(fs.readFileSync('data/page-'+pageKey(c.pages[1].url)+'.gz','utf8'),'live');
});

test('CSS help in all languages preserves the draft and accepts the three-line example', async () => {
  const { languages, cssHelp, translate } = require('../src/i18n');
  for (const lang of Object.keys(languages)) {
    const s = first();
    s.language = lang;
    for (const input of ['/newpage', 'Tea', 'https://shop.example.org/tea', '30', 'USD']) await act(s, input);
    const saved = JSON.stringify(s.draft.data);
    for (const from of ['mode', 'css']) {
      assert.equal(s.draft.step, from);
      const buttons = render(s, s.queue.at(-1)).keys.flat();
      const help = buttons.find(b => b.callback_data?.endsWith(' csshelp'));
      assert.equal(help.text, translate('How to find CSS selectors', lang));
      await act(s, help.callback_data);
      const view = render(s, s.queue.at(-1));
      assert.equal(view.text, cssHelp[lang]);
      assert.ok(view.text.length < 3800 && view.text.includes('.product\n.title\n.price'));
      await step(s, 'cssreturn');
      assert.equal(s.draft.step, from);
      assert.equal(JSON.stringify(s.draft.data), saved);
      await step(s, 'csshelp');
      await step(s, 'css');
    }
    await act(s, '.product\n.title\n.price');
    assert.equal(s.draft.step, 'items');
    const { row, name, price } = s.draft.data;
    assert.deepEqual([row, name, price], ['.product', '.title', '.price']);
  }
});

test('Archive is read-only until explicit restore, including legacy buttons', async () => {
  const s = first(), p = s.pages[0];
  await scanPage(s, p, cfg, scan);
  await scanPage(s, p, cfg, async c => (await scan(c)).map(x=>({...x,amount:'25.01'})));
  const history = structuredClone(p.history);
  await act(s, '/archive');
  await act(s, '/yes ' + s.action.code);
  assert.ok(!s.queue.some(m => m.kind === 'change'));
  await act(s, '/history');
  const link = s.queue.at(-1).keys[0][0].callback_data;
  assert.equal(link, '/saved demo');
  for (const cmd of [link, '/restore demo', '#demo /history']) {
    await act(s, cmd);
    const card = s.queue.at(-1);
    assert.ok(card.keys.flat().some(b => b.callback_data === '/activate demo'));
    await act(s, card.keys[0][0].callback_data);
    assert.match(s.queue.at(-1).text, /Initial price/);
    assert.match(s.queue.at(-1).text, /25.01/);
    assert.equal(due(s), undefined);
    assert.deepEqual(p.history, history);
  }
  await act(s, '/settings');
  assert.ok(s.queue.at(-1).keys.flat().some(b => b.callback_data === '/push'));
  await drain(s);
});

test('Test push survives restart, sends once without an active page, no silent flag', async t => {
  const {queueTest} = require('../src/monitor');
  let now = Date.now();
  t.mock.method(Date, 'now', () => now);
  const empty = {...cfg,pages:[]};
  let s = {};
  boot(s,empty);
  await route(s, empty, '/menu');
  assert.ok(!s.queue.at(-1).keys.flat().some(b=>['/language','/timezone'].includes(b.callback_data)));
  await route(s, empty, '/settings');
  await route(s, empty, '/push');
  await drain(s);
  assert.equal(queueTest(s), false);
  s = JSON.parse(JSON.stringify(s));
  boot(s,empty);
  now += 15000;
  assert.equal(queueTest(s), true);
  let calls = 0;
  await send(s,empty, async (m,a) => {
    calls++;
    assert.equal(m,'sendMessage');
    assert.equal(a.disable_notification,false);
    return {message_id:42,chat:{id:88}};
  },()=>{},()=>{});
  assert.equal(calls,1);
  assert.equal(s.queue.length,0);
  boot(s,empty);
  assert.equal(queueTest(s),false);
});

test('Twelve archived prices, pagination and localized push controls', async () => {
  const s=first(), p=s.pages[0];
  await scanPage(s,p,cfg,scan);
  p.history=Array.from({length:12},(_,i)=>({...p.history[0],name:'Plan '+i,item:'Plan '+i}));
  p.archived=true;
  delete s.selected;
  s.queue=[];
  await act(s,'/saved demo');
  await act(s,s.queue.at(-1).keys.flat().find(b=>b.text==='Next').callback_data);
  const rows=s.queue.at(-1).keys.flat();
  await act(s,rows.find(b=>b.text.startsWith('Plan 11 ')).callback_data);
  assert.match(s.queue.at(-1).text,/Plan 11/);
  assert.equal(due(s),undefined);
  await act(s,'/settings');
  await act(s,'/push');
  const {translate,languages}=require('../src/i18n');
  for(const lang of Object.keys(languages)){
    if(lang==='en')continue;
    for(const label of ['App settings','Page settings','Restore page','Test notification','PricePuffin · Test notification',
      'Select an item to view its price history.',s.queue.at(-1).text,s.queue.at(-2).text.split('\n').at(-1)]){
      assert.notEqual(translate(label,lang),label,lang+' '+label);
    }
  }
  await drain(s);
});

test('Back preserves both archive offsets across history navigation and restart', async () => {
  const { handle } = require('../src/monitor');
  let s = first();
  const p = s.pages[0];
  await scanPage(s, p, cfg, scan);
  p.archived = true;
  p.history = Array.from({length: 12}, (_, i) => ({...p.history[0], name:'Plan '+i, item:'Plan '+i}));
  for (let i=0; i<14; i++) p.history.push({...p.history[11], event:'UP', old:'10', amount:'11'});
  s.pages = [...Array.from({length:10}, (_,i)=>({...p,id:'other'+i,label:'Other '+i})),p];
  s.queue = [];
  delete s.selected;
  let mid = 0, keys = [];
  const api = async (method, args) => {
    if (method === 'answerCallbackQuery') return true;
    keys = args.reply_markup.inline_keyboard.flat();
    return {message_id: ++mid, chat:{id:88}};
  };
  async function tap(label) {
    const data = label ? keys.find(b=>b.text.startsWith(label))?.callback_data : '/archives';
    assert.ok(data, label);
    await handle(s,cfg,{update_id:s.offset,callback_query:{id:'test',data,from:{id:88},
      message:{message_id:mid,chat:{type:'private',id:88}}}},api,scan,()=>{},()=>{});
    await send(s,cfg,api,()=>{},()=>{});
  }
  for (const label of [null,'Next',p.label,'Next','Plan 11','Next']) await tap(label);
  s = JSON.parse(JSON.stringify(s));
  await tap('Back');
  assert.ok(keys.some(b=>b.text.startsWith('Plan 11 ')));
  assert.ok(!keys.some(b=>b.text.startsWith('Plan 0 ')));
  await tap('Back');
  assert.ok(keys.some(b=>b.text.startsWith(p.label)));
  assert.equal(active(s).length,0);
});
