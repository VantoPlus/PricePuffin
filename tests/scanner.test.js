// Copyright (c) 2026 VantoPlus. SPDX-License-Identifier: MIT

'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parse, extract, runScan } = require('../src/scanner');

test('Exact and partial names match only one USD price each', () => {
  const rows = [
    ['Starter Duo Music Plan', '$27.49'],
    ['Starter Duo Music Plan XL', '$50'],
    ['Premium\nMusic Plan', 'US$ 1,038.49/mo'],
  ];
  const items = ['Starter Duo Music Plan', 'premium music'];
  assert.deepEqual(parse(rows, items), [
    { item: items[0], name: items[0], amount: '27.49' },
    { item: items[1], name: 'Premium Music Plan', amount: '1038.49' },
  ]);
  for (const result of parse(rows, [
    'Starter',
    'missing',
    'Premium',
    'Music Plan XL',
    'Plan XL',
  ])) {
    if (result.item === 'Premium') assert.equal(result.amount, '1038.49');
    else assert.ok(result.error);
  }
  assert.equal(parse([...rows, rows[0]], [items[0]])[0].error, 'Multiple matches (2)');
  for (const price of ['$0', 'EUR5', '$25 $26', '$12.345678901', '$1,5,5', '']) {
    assert.equal(parse([['A', price]], ['A'])[0].error, 'Check the price in USD');
  }
});

test('Price markers, grouping, decimals and monthly suffixes match the configured currency', () => {
  const amounts = [
    ['USD', 'US$ 1,299.99/mo'],
    ['EUR', '1.299,99 EUR'],
    ['RUB', '1\u00a0299,99 RUB / month'],
    ['GEL', 'GEL 1 299,99'],
    ['GBP', '1 299,99 GBP'],
    ['GBP', 'GBP 1,299.99'],
    ['UAH', '1 299,99 UAH'],
    ['PLN', '1 299,99 PLN'],
  ];
  for (const [code, raw] of amounts) {
    for (const s of [raw, '1299.99 ' + code, code + ' 1 299,99']) {
      const [r] = parse([['A', s]], ['A'], code);
      assert.equal(r.amount, '1299.99', s);
    }
    const [wrong] = parse([['A', raw]], ['A'], code === 'USD' ? 'EUR' : 'USD');
    assert.ok(wrong.error);
  }
  for (const raw of [
    'USD 120 EUR',
    'EUR 15,99 / EUR 20,99',
    'USD 12,34,567.89',
    '-3 USD',
    '12 USD 13 USD',
  ]) {
    assert.ok(parse([['A', raw]], ['A'])[0].error);
  }
});

test('Auto mode keeps a missing card separate from a neighboring price and rejects competing prices', async () => {
  // Minimal visible DOM shape for the browser-side discovery function.
  const element = (text, kind, parent) => ({
    innerText: text,
    getClientRects: () => [{}],
    checkVisibility: () => true,
    closest: (css) => (css.startsWith('del') ? null : parent),
    querySelector: () => null,
    contains(e) {
      return this === e;
    },
    matches: (css) =>
      (kind === 'title' && css.startsWith('h1')) || (kind === 'card' && css.startsWith('tr')),
  });
  function card(name, ...prices) {
    const root = element('', 'card');
    const heading = element(name, 'title', root);
    const nodes = [heading, ...prices.map((x) => element(x, 'span', root))];
    root.querySelectorAll = (css) => (css === '*' ? nodes : [heading]);
    return root;
  }
  const cards = [card('One'), card('Two', '1 299,99 EUR'), card('Three', 'EUR15', 'EUR20')];
  const body = { querySelectorAll: (css) => (css.startsWith('tr') ? cards : []) };
  const page = {
    locator: () => ({ waitFor: async () => {}, evaluate: async (fn, opts) => fn(body, opts) }),
    waitForTimeout: async () => {},
  };
  const [one, two, three] = await extract(page, {
    mode: 'auto',
    currency: 'EUR',
    items: ['One', 'Two', 'Three'],
  });
  assert.ok(one.error);
  assert.equal(two.amount, '1299.99');
  assert.ok(three.error);
  const suggestions = await extract(page, {
    mode: 'auto',
    currency: 'EUR',
    items: [],
    discover: true,
  });
  assert.deepEqual(suggestions, [{ item: 'Two', name: 'Two', amount: '1299.99' }]);

});

test('Suggestions stop after 20 distinct valid positions. Monitoring still accepts position 10000', async () => {
  const cell = (innerText) => ({
    innerText,
    getClientRects: () => [{}],
    checkVisibility: () => true,
  });
  const table = Array.from({ length: 10000 }, (_, i) => ({
    querySelectorAll: (s) => [
      cell(s === '.name' ? 'Item ' + (i === 1 ? 1 : i + 1) : i < 2 || i > 60 ? '$5' : 'wrong'),
    ],
  }));
  let count = 0;
  const loc = {
    filter: () => loc,
    locator: () => loc,
    first: () => loc,
    waitFor: async () => {},
    evaluateAll: async (fn, opts) => {
      const result = fn(table, opts);
      count += result.data.length;
      return result;
    },
  };
  const page = { locator: () => loc, waitForTimeout: async () => {} };
  const c = { mode: 'css', row: 'tr', name: '.name', price: '.price', items: [], discover: true };
  const suggestions = await extract(page, c);
  assert.equal(suggestions.length, 20);
  assert.equal(suggestions[0].item, 'Item 1');
  assert.equal(suggestions[1].item, 'Item 62');
  assert.equal(suggestions[19].item, 'Item 80');
  assert.ok(count < 300);
  const last = await extract(page, { ...c, items: ['Item 10000'], discover: false });
  assert.deepEqual(last, [{ name: 'Item 10000', item: 'Item 10000', amount: '5' }]);
});

test('Wait for stable prices and reject wrong cycle or column', async () => {
  const c = { cycle: 'Monthly', items: ['A'], price: 'td:nth-child(9)', header: 'Price/mo' };
  let active = 'button active',
    header = '  Price/mo ',
    prices = ['$1', '$2', '$2'];
  const loc = {
    filter: () => loc,
    locator: () => loc,
    first: () => loc,
    waitFor: async () => {},
    getAttribute: async () => active,
    evaluateAll: async () => ({ data: [['A', prices.shift(), header]], more: false }),
  };
  const page = { locator: () => loc, getByRole: () => loc, waitForTimeout: async () => {} };
  assert.equal((await extract(page, c))[0].amount, '2');
  active = 'not-active';
  await assert.rejects(extract(page, c), { message: 'The page has a different billing period' });
  active = 'active';
  header = 'Price/year';
  await assert.rejects(extract(page, c), { message: 'The price column heading has changed' });
});

test('Child rejects unsafe URL without loading Playwright in parent or echoing secrets', async () => {
  await assert.rejects(runScan({ url: 'http://example.com', telegram: { token: 'NEVER_ECHO' } }), {
    message: 'Use an HTTPS URL without a username or password',
  });
  assert.ok(!require.cache[require.resolve('playwright-core', {paths:[require('node:path').join(__dirname,'../src')]})]);
});

test('Offline checks fail closed without a cached page', async () => {
  await assert.rejects(runScan({ url: 'https://example.com/', offline: true, items: [] }), {
    message: 'No cached page available',
  });
});
test(
  'A static local fixture supports new items and selectors without network access',
  { skip: !process.env.PRICE_TEST_CHROMIUM },
  async (t) => {
    const { chromium } = require('node:module').createRequire(require('node:path').resolve(__dirname,'../src/package.json'))('playwright-core');
    const { scan } = require('../src/scanner');
    const fs = require('node:fs');
    const dir = fs.mkdtempSync(
      require('node:path').join(require('node:os').tmpdir(), 'pm-fixture-'),
    );
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const snapshotPath = require('node:path').join(dir, 'snapshot.gz');
    const c = {
      url: 'https://example.com/plans',
      snapshotPath,
      items: ['First'],
      mode: 'css',
      row: 'article',
      name: 'h2',
      price: '.price',
    };
    const launch = chromium.launch.bind(chromium);
    let requests = 0;
    t.mock.method(chromium, 'launch', async (opts) => {
      const browser = await launch({
        ...opts,
        executablePath: process.env.PRICE_TEST_CHROMIUM,
        chromiumSandbox: false,
      });
      const open = browser.newPage.bind(browser);
      browser.newPage = async (options) => {
        const p = await open({ ...options, offline: true });
        if (options.offline) p.on('request', () => requests++);
        else
          await p.route('**/*', (route) =>
            route.fulfill({
              contentType: 'text/html',
              body:
                '<main><script>/*discard-me*/</script><input value="discard-me"><div hidden>discard-me</div>' +
                '<div class="card"><h2><a href="https://discard-me.example/first">First</a></h2><span class="price">$10</span></div>' +
                '<article><h2><a href="https://discard-me.example/first">First</a></h2><a href="https://discard-me.example/" class="price">$10</a></article>' +
                '<article><h2>Second</h2><span onclick="discard-me" class="price">$20</span></article></main>',
            }),
          );
        return p;
      };
      return browser;
    });
    assert.equal((await scan(c))[0].amount, '10');
    assert.ok(
      !require('node:zlib')
        .gunzipSync(fs.readFileSync(snapshotPath))
        .toString()
        .includes('discard-me'),
    );
    const offline = { ...c, offline: true };
    assert.equal((await scan({ ...offline, mode: 'auto', items: ['First'] }))[0].amount, '10');
    assert.equal((await scan({ ...offline, items: ['Second'] }))[0].amount, '20');
    assert.equal((await scan({ ...offline, mode: 'auto', items: [], discover: true })).length, 2);
    assert.equal(requests, 0);
    await assert.rejects(scan({ ...offline, url: c.url + '/other' }), {
      message: 'No cached page available',
    });
    fs.writeFileSync(snapshotPath, 'invalid');
    await assert.rejects(scan(offline), { message: 'No cached page available' });
  },
);

test('Ordering page permits a provider child but blocks unrelated frame navigation',
  { skip: !process.env.PRICE_TEST_CHROMIUM }, async (t) => {
    const { chromium } = require('node:module').createRequire(require('node:path').resolve(__dirname,'../src/package.json'))('playwright-core');
    const { scan } = require('../src/scanner');
    const fs = require('node:fs');
    const path = require('node:path');
    const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'puffin-ordering-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const c = {
      ...require('./sample.json').pages[0],
      frameDomain: 'example.org', snapshotPath: path.join(dir, 'snapshot.gz'),
    };
    const child = 'https://fixture.example.org/ready';
    const table = '<button class="active">Monthly</button><table><tr>' +
      '<th></th>'.repeat(8) + '<th>Price/mo</th></tr>' +
      c.items.map((name, i) => '<tr><td>' + name + '</td>' + '<td></td>'.repeat(7) +
        '<td>$' + [27.49, 38.49][i] + '</td></tr>').join('') + '</table>';
    const main = '<main>Ordering</main><script>window.addEventListener("message", e => {' +
      'if(e.origin==="https://fixture.example.org" && e.data==="ready")' +
      'document.querySelector("main").innerHTML=' + JSON.stringify(table) + '})</script>' +
      '<iframe src="' + child + '"></iframe><iframe src="https://elsewhere.example.net/other"></iframe>';
    const launch = chromium.launch.bind(chromium);
    t.mock.method(chromium, 'launch', async (options) => {
      const browser = await launch({ ...options, executablePath: process.env.PRICE_TEST_CHROMIUM,
        chromiumSandbox: false });
      const open = browser.newPage.bind(browser);
      browser.newPage = async (options) => {
        const page = await open({ ...options, offline: true });
        await page.route('**/*', (route) => route.fulfill({
          contentType: 'text/html',
          body: route.request().url() === child
            ? '<script>parent.postMessage("ready","https://catalog.example.org")</script>'
            : route.request().url() === c.url ? main : 'Other',
        }));
        return page;
      };
      return browser;
    });
    const result = await scan(c);
    assert.deepEqual(result.map((row) => row.amount), ['27.49', '38.49']);
    const report = JSON.parse(fs.readFileSync(path.join(dir, 'PricePuffin-0.9.2.json')));
    assert.equal(report.providerFramesAllowed, 1);
    assert.deepEqual(report.policyBlocks.map((block) => block.group), ['external']);
  });

test('Infer CSS on a single product and reject ambiguous pricing',
  { skip: !process.env.PRICE_TEST_CHROMIUM }, async () => {
    const browser = await require('node:module').createRequire(require('node:path').resolve(__dirname,'../src/package.json'))('playwright-core').chromium.launch({
      executablePath: process.env.PRICE_TEST_CHROMIUM, chromiumSandbox: false,
    });
    try {
      const page = await browser.newPage();
      await page.setContent('<h1>Single product</h1><span>14,90 PLN</span>');
      assert.deepEqual(
        await extract(page, { mode: 'auto', currency: 'PLN', items: [], discover: true, offline: true }),
        [{ item: 'Single product', name: 'Single product', amount: '14.90' }],
      );
      const discover = () => extract(page, {
        mode: 'auto', currency: 'USD', items: [], discover: true, offline: true,
      });
      await page.setContent(`<main><div class="ga5_4_8-a3 tsBodyControl400Small">
        <div><span class="pdp_ib7 tsHeadline550Medium">Curtain lights</span></div>
        <div><span class="amount">15,93&thinsp;USD</span>
        <span style="text-decoration:line-through">59,29 USD</span></div>
        </div><div class="shipping">5 USD</div></main>`);
      assert.equal((await discover())[0].amount, '15.93');
      await page.locator('[style]').evaluate((el) => el.removeAttribute('style'));
      assert.deepEqual(await discover(), []);
      await page.setContent('<main><section><h1>Curtain lights</h1></section>' +
        '<section><del>59 USD</del><span>17 USD</span></section></main>');
      const rows = await extract(page, { mode: 'auto', currency: 'USD', items: ['Curtain'], offline: true });
      assert.equal(rows[0].amount, '17');
      await page.setContent('<table><tr><th>Name</th><th>Price</th><th>Volume</th></tr><tr><td>ABC</td><td>0.00001230</td><td>5000</td></tr></table>');
      assert.equal((await discover())[0].amount,'0.00001230');
      await page.setContent(`<h1>Tablet</h1><div class="product-selection-area">
        <div class="details"><span class="dimensionCapacity">64GB<sup>1</sup></span>
          <span class="current_price">$310</span><span class="monthly">$20</span></div>
        <div class="details"><span class="dimensionCapacity">128GB</span>
          <span class="current_price">$440</span></div></div>`);
      assert.deepEqual((await discover()).map(x => [x.name, x.amount]),
        [['Tablet · 64GB', '310'], ['Tablet · 128GB', '440']]);
      await page.setContent(`<article class="shipping-taxable"><h3>Tea</h3><span class="line-through">$22</span>
        <span>$19</span><div class="shipping">$5</div></article>
        <article><h3>Coffee</h3><span>$20</span><span>$30</span></article>
        <article><h3>Cocoa</h3><s>$25</s></article>
        <article><h3>Empty</h3></article>`);
      assert.deepEqual((await discover()).map(x => [x.name, x.amount]), [['Tea', '19']]);
      await page.setContent(`<article><h3><a href="https://example.org/a">Tea</a></h3><span>$19</span></article>
        <article><h3><a href="https://example.org/a">Tea</a></h3><span>$29</span></article>`);
      const selected = () => extract(page, { mode: 'auto', items: ['Tea'], offline: true });
      assert.match((await selected())[0].error, /Multiple/);
      await page.locator('article span').last().evaluate(e => e.textContent = '$19');
      assert.equal((await selected())[0].amount, '19');
      await page.locator('a').last().evaluate(e => e.href = 'https://example.org/b');
      assert.match((await selected())[0].error, /Multiple/);
      await page.setContent('<h1>Lights</h1><div data-widget="recommendations">4 USD</div>');
      assert.deepEqual(await discover(), []);
    } finally {
      await browser.close();
    }
  });

test('Bare numbers, explicit currency and zero to eight decimal places',()=>{
  const price=x=>parse([['A',x]],['A'],'USD')[0].amount;
  for(const x of ['12','12.0','12.00','12.345','0.00001230','0.00000001','50000.00000001'])
    assert.equal(price(x),x);
  assert.equal(price('USD 1,234.5600'),'1234.5600');
  assert.equal(price('0,00001230'),'0.00001230');
  assert.equal(price('1.234,5678'),'1234.5678');
  for(const x of ['0.000000001','12%','EUR 12','4 units','100 200 55','1.3.5','$12 €'])
    assert.equal(price(x),undefined);
});

test('All localized codes parse and explicit conflicting codes are rejected', () => {
  const { currencies, regions } = require('../src/i18n').scannerPatterns;
  for (const group of Object.values(regions))
    for (const code of Object.values(group)) assert.ok(currencies[code]);
  const amount = (code, text) => parse([['A', text]], ['A'], code)[0].amount;
  for (const code of Object.keys(currencies)) {
    assert.equal(amount(code, code + ' 125.50'), '125.50');
    assert.equal(amount(code, '125 ' + (code === 'USD' ? 'EUR' : 'USD')), undefined);
  }
  for (const [code, text] of [['BRL', 'Preço: R$ 125,50'], ['CAD', 'CA$125.50'],
    ['MXN', '$125.50'], ['CHF', 'Preis: Fr. 125.50'], ['JPY', '価格：125.50円'],
    ['CNY', '价格：￥125.50'], ['KRW', '가격: 125.50원'], ['PEN', 'Precio: S/ 125.50'],
    ['XOF', 'Prix: 125,50 F CFA']]) assert.equal(amount(code, text), '125.50', code);
  assert.equal(amount('USD', 'CA$125'), undefined);
  assert.equal(amount('JPY', 'CN¥125'), undefined);
});

test('Peso prices with dot groups retain their magnitude without changing other currencies', () => {
  const quote = (currency, raw) => parse([['A', raw]], ['A'], currency)[0].amount;
  for (const [code, raw, amount] of [
    ['ARS', '$399.999', '399999'], ['COP', '$ 31.600', '31600'],
    ['CLP', '$1.099.990', '1099990'], ['ARS', '1.299,95', '1299.95'],
    ['COP', '0.125', '0.125'], ['CLP', '12.50', '12.50'],
    ['USD', '$1.234', '1.234'], ['ARS', '1.00.999', undefined],
    ['COP', '1.099.99', undefined], ['CLP', 'USD 1.999', undefined],
  ]) assert.equal(quote(code, raw), amount, raw);
});

test('Decimal comma and grouping respect the page currency, including nonbreaking spaces', () => {
  for (const [code, raw, expected] of [
    ['RUB', '1 299,99 RUB', '1299.99'], ['RUB', '1\u00a0299,99 ₽', '1299.99'],
    ['RUB', '1\u202f299,990 ₽', '1299.990'], ['RUB', '1,234', '1.234'],
    ['RUB', '12.50', '12.50'], ['BYN', '70,00 BYN', '70.00'],
    ['EUR', '1.299,99 €', '1299.99'], ['BRL', 'R$ 1.234,56', '1234.56'],
    ['CRC', '₡22,900', '22900'], ['USD', '$1,234', '1234'], ['JPY', '159,800円', '159800'],
    ['RUB', '1,234.56', '1234.56'], ['RUB', '1,234,567', '1234567'],
    ['RUB', '989, 42 \u0440\u0443\u0431', '989.42'], ['RUB', '1 234, 50', '1234.50'],
    ['RUB', '0,00 RUB 989, 42 RUB', undefined], ['RUB', '1 23,45', undefined], ['RUB', '1,2,3', undefined],
  ]) assert.equal(parse([['A', raw]], ['A'], code)[0].amount, expected, raw);
});
