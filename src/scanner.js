// Copyright (c) 2026 VantoPlus. SPDX-License-Identifier: MIT

'use strict';

const { execFile } = require('node:child_process');
const norm = (s) => s.replace(/\s+/g, ' ').trim().toLowerCase();

// Localized currency markers, price labels and billing suffixes are data.
const { readFileSync, writeFileSync, statSync, renameSync, rmSync } = require('node:fs');
const { join, isAbsolute } = require('node:path');
const { gunzipSync, gzipSync } = require('node:zlib');
const { createHash, randomUUID } = require('node:crypto');
const { scannerPatterns: patterns } = require('./i18n');
const currencies = Object.fromEntries(
  Object.entries(patterns.currencies).map(([code, source]) => [code, new RegExp(source, 'iu')]),
);
const labelPattern = new RegExp(patterns.label, 'iu');
const periodPattern = new RegExp(patterns.period, 'iu');

// Only a single comma followed by three digits is ambiguous.
const decimalComma = new Set([
  'RUB', 'BYN', 'UAH', 'KZT', 'KGS', 'UZS', 'TJS', 'MDL', 'PLN', 'EUR',
  'ARS', 'CLP', 'COP', 'BRL', 'UYU', 'AOA', 'MZN', 'CVE', 'STN',
]);

function parseAmount(raw, currency) {
  const text = raw
    .replace(/\s+/gu, ' ')
    .trim()
    .replace(labelPattern, '')
    .replace(periodPattern, '')
    .trim();
  const parts = /^([^\d]*)(\d[\d., ]*)([^\d]*)$/u.exec(text);
  if (!parts || !Object.hasOwn(currencies, currency)) return;
  const [, prefix, digits, suffix] = parts;
  const marks = [prefix.trim(), suffix.trim()].filter(Boolean);
  if (!marks.every((x) => currencies[currency].test(x))) return;
  // Separate HTML nodes for major and minor units may add a space after the comma.
  const number = digits.trim().replace(/^(\d+|\d{1,3}(?: \d{3})+), (\d{2})$/, '$1,$2');
  let canonical;
  // Distinguish grouped thousands from fractions. Reject inconsistent separators.
  if (decimalComma.has(currency) && /^\d{1,3},\d{3}$/.test(number))
    canonical = number.replace(',', '.');
  else if (/^[1-9]\d{0,2}(?:,\d{3})+(?:\.\d{1,8})?$/.test(number))
    canonical = number.replaceAll(',', '');
  else if (['ARS', 'COP', 'CLP'].includes(currency) && /^[1-9]\d{0,2}(?:\.\d{3})+$/.test(number))
    canonical = number.replaceAll('.', '');
  else if (/^\d{1,3}(?:\.\d{3})+,\d{1,8}$/.test(number))
    canonical = number.replaceAll('.', '').replace(',', '.');
  else if (/^(?:\d+|\d{1,3}(?: \d{3})+)(?:[.,]\d{1,8})?$/.test(number))
    canonical = number.replaceAll(' ', '').replace(',', '.');
  else return;
  canonical = canonical.replace(/^0+(?=\d)/, '');
  if (canonical.length <= 23 && Number(canonical) > 0 && Number(canonical) <= Number.MAX_SAFE_INTEGER / 100)
    return canonical;
}

function parse(rows, items, currency = 'USD') {
  const index = new Map();
  for (const row of rows) {
    const key = norm(row[0]);
    if (!index.has(key)) index.set(key, []);
    index.get(key).push(row);
  }
  const results = items.map((item) => {
    const query = norm(item);
    if (!query) return { item, error: 'Empty item name' };
    const hits = index.get(query) || rows.filter(([n]) => norm(n).includes(query));
    if (!hits.length) return { item, error: 'Item not found' };
    if (hits.length !== 1) return { item, error: 'Multiple matches (' + hits.length + ')' };
    const [name, raw] = hits[0];
    const amount = parseAmount(raw, currency);
    if (!amount) return { item, error: 'Check the price in ' + currency };
    return { item, name: name.trim().replace(/\s+/g, ' '), amount };
  });
  const seen = new Set(),
    duplicates = new Set();
  for (const { name } of results) {
    if (!name) continue;
    if (seen.has(name)) duplicates.add(name);
    seen.add(name);
  }
  return results.map((r) =>
    duplicates.has(r.name) ? { item: r.item, error: 'Two search terms matched the same item' } : r,
  );
}

class ScanError extends Error {}

// Executed in the page. Keep prices scoped to the same row or product container.

function discover(body, { items, markers, label, start, size }) {
  const block =
    'tr,[role="row"],article,li,[itemtype*="/Product" i],[data-product-id],.product,.product-card,.product-item,.item-card,.card,.plan,.pricing-plan,.pricing-card,.offer,.catalog-item,.product_item,' +
    '.goods-item,.product-container,.product-info-main,.fn_product,.prd_item,.card-product-container,' +
    '.product-selection-area .details,[class*="productlistblock_item" i],.product-info';
  const title =
    'h1,h2,h3,h4,h5,h6,[role="heading"],[itemprop="name"],.title,.name,.product-name,.product-title,.plan-name,.card-title,.product_name,.prd_title,.product-link,' +
    '.card-product-name,[data-testid="product-title"],[class*="__title"],.card__heading';
  const clean = (s) => (s || '').replace(/\s+/gu, ' ').trim();
  const visible = (e) =>
    e.getClientRects().length &&
    e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const queries = items.map((x) => clean(x).toLowerCase());
  const exact = new Set(queries);
  const wanted = (s) =>
    s &&
    s.length <= 300 &&
    (size || exact.has(s.toLowerCase()) || queries.some((q) => s.toLowerCase().includes(q)));
  const money = new RegExp(
    '^(?:' +
      label +
      ')?(?:(?:' +
      markers +
      ')\\s*\\d|\\d[\\d .,\\s]*\\s*(?:' +
      markers +
      ')(?:$|\\s|/))',
    'iu',
  );
  // Never treat arbitrary counts, ranks or dates as prices.
  const isPrice = (el, value) => money.test(value) ||
    (/^\d[\d .,]*$/.test(value) &&
      (!!el.closest('[itemprop="price"],.price,[class*="price-" i],[class*="-price" i],[data-price]') || priceColumn(el)));
  const priceColumn = (el) => {
    const cell = el.closest('td');
    if (!cell) return false;
    const head = cell.closest('table')?.querySelector('tr')?.cells?.[cell.cellIndex];
    return head?.matches('th') && /^(price|rate|quote)(?:\s*\([A-Z]{3}\))?$/i.test(clean(head.innerText));
  };
  const result = [];
  // Resolve a complete offer locally. Never borrow a price from a sibling card.
  const omit = 'del,s,strike,.line-through,.is-hidden,[hidden],' +
    '[class*="old-price" i],[class*="oldprice" i],[class*="price-old" i],[class*="compare-at" i],' +
    '.shipping,.shipping-cost,.delivery,.delivery-cost,.installments,.installment,.monthly';
  const current = '[itemprop="price"],[data-price-type="finalPrice"],[data-test="price"],' +
    '[class*="current-price" i],.current_price,.price-current,.price-final_price,ins';
  const complete = new RegExp('^(?:' + label + ')?(?:' + markers +
    ')\\s*\\d[\\d., ]*$|^\\d[\\d., ]*\\s*(?:' + markers + ')$', 'iu');
  const linked = new Set();
  function offer(root, names, fields, link) {
    const inside = (e) => {
      const excluded = e.closest(omit);
      const owner = e.closest(block);
      return visible(e) && !(excluded && root.contains(excluded)) && (!owner || owner === root);
    };
    const values = Array.from(root.querySelectorAll(fields)).filter(inside);
    const candidates = [];
    for (const e of values) {
      if (e.childElementCount > 6 || e.matches(title)) continue;
      if (e.querySelector('[data-testid="discount-tag"]') ||
          e.parentElement.querySelector(':scope > [data-testid="discount-tag"]')) continue;
      let value = clean(e.innerText);
      if (e.querySelector('.total_price_int + .total_price_float')) {
        value = Array.from(e.children).filter(inside).map(x => clean(x.innerText)).join(' ');
      }
      if (value.length > 64 || !complete.test(value) || e.querySelector(block)) continue;
      let crossed = false;
      for (let p = e; p && p !== root; p = p.parentElement)
        if (getComputedStyle(p).textDecorationLine.includes('line-through')) crossed = true;
      if (!crossed) candidates.push({ value, preferred: !!e.closest(current) });
    }
    const preferred = candidates.filter(x => x.preferred);
    const amounts = new Set((preferred.length ? preferred : candidates).map(x => x.value));
    if (amounts.size !== 1) return;
    const labels = new Set(names.map(clean).filter(Boolean));
    if (labels.size !== 1) return;
    const [name] = labels;
    if (!wanted(name) || name.length > 160 || money.test(name)) return;
    const [raw] = amounts;
    // Repeated carousel links identify the same offer only when the amounts also agree.
    if (link && /^(?:https?:|cached:)/i.test(link)) {
      const key = JSON.stringify([name, link, raw]);
      if (linked.has(key)) return true;
      linked.add(key);
    }
    result.push([name, raw]);
    return true;
  }
  function read(container, heading) {
    const root = heading ? null : container;
    const owned = (selector) =>
      Array.from(container.querySelectorAll(selector)).filter(
        (e) => e.closest(block) === root && visible(e),
      );
    if (container.closest('del,s,strike,.line-through,.is-hidden,[hidden]')) return;
    if (container.matches('.product-selection-area .details') && headings.length === 1) {
      const attrs = owned('[class*="dimension" i],.carrier-logos').map(e => {
        const copy = e.cloneNode(true);
        for (const note of copy.querySelectorAll('sup,.visuallyhidden')) note.remove();
        return clean(copy.textContent);
      }).filter(Boolean);
      if (attrs.length && visible(headings[0]))
        offer(container, [[clean(headings[0].innerText), ...attrs].join(' · ')], current);
      return;
    }
    // Nested title and price wrappers of a single product are not separate cards.
    if (container.matches('.page-title-wrapper.product,.product.attribute,.price-box[data-product-id]') &&
        container.closest('.product-info-main')) return;
    let names = owned(title);
    if (container.ownerDocument && !container.closest(omit)) {
      if (container.matches('.product-info-main')) {
        const main = Array.from(container.querySelectorAll('h1')).filter(visible);
        const final = Array.from(container.querySelectorAll('[data-price-type="finalPrice"]')).filter(visible);
        if (main.length === 1 && final.length === 1 && !final[0].closest(omit)) {
          const value = clean(final[0].innerText), name = clean(main[0].innerText);
          if (complete.test(value) && wanted(name)) result.push([name, value]);
          return;
        }
      }
      const explicit = owned('.product_name,.prd_title,.product-link,.card-product-name,' +
        '[data-testid="product-title"],[class*="__title"],.card__heading,.preview_image,.product-title');
      const options = explicit.length ? explicit : names;
      const labels = options.filter(e => !options.some(other => other !== e && e.contains(other)));
      const anchor = 'a[href],a[data-pp-link]';
      const link = labels[0]?.closest(anchor) || labels[0]?.querySelector(anchor);
      const identity = link?.href || (link?.dataset.ppLink && 'cached:' + link.dataset.ppLink);
      if (labels.length && offer(container, labels.map(e => e.innerText),
          'span,b,strong,div,p,ins,em,data,a.price,[itemprop="price"]', identity)) return;
    }
    const fallback = !names.length;
    if (fallback && !heading) {
      if (container.matches('tr,[role="row"]')) names = owned('td,th,[role="cell"]');
      else names = owned('a,strong,b,span,div,p').filter((e) => !e.childElementCount);
      names = names.filter((e) => wanted(clean(e.innerText)) && !money.test(clean(e.innerText)));
      if (size) names = names.slice(0, 1);
    }
    const unique = [...new Set(names.map((e) => clean(e.innerText)).filter(Boolean))];
    if (!unique.some(wanted)) return;
    if (fallback && !owned('*').some(e => isPrice(e, clean(e.innerText)))) return;
    if (unique.length > 1) {
      for (const n of unique.filter(wanted)) result.push([n, '']);
      return;
    }
    const prices = owned('*').filter(
      (e) =>
        !e.matches(title) &&
        !(container.ownerDocument && e.closest(omit) && container.contains(e.closest(omit))) &&
        !names.some((n) => n.contains(e)) &&
        isPrice(e, clean(e.innerText)) &&
        !e.querySelector(block),
    );
    // A price often has a nested span with the same text. Independent prices are ambiguous.
    const outer = prices.filter((e) => !prices.some((p) => p !== e && p.contains(e)));
    const raw =
      outer.length === 1 &&
      !outer[0].closest('del,s,strike') &&
      !outer[0].querySelector('del,s,strike')
        ? clean(outer[0].innerText)
        : '';
    result.push([unique[0], raw]);
  }
  // Infer selectors per render. Never persist a merchant's generated class names.
  function selector(scope, node) {
    const candidates = [];
    if (node.id) candidates.push('#' + CSS.escape(node.id));
    for (const key of ['itemprop', 'data-testid', 'data-widget']) {
      const value = node.getAttribute(key);
      if (value) candidates.push('[' + key + '="' + CSS.escape(value) + '"]');
    }
    if (node.classList.length)
      candidates.push(Array.from(node.classList, (c) => '.' + CSS.escape(c)).join(''));
    candidates.push(CSS.escape(node.localName));
    for (const css of candidates) {
      const matches = scope.querySelectorAll(css);
      if (matches.length === 1 && matches[0] === node) return css;
    }
    const parts = [];
    for (let el = node; el !== scope; el = el.parentElement) {
      const index = Array.prototype.indexOf.call(el.parentElement.children, el) + 1;
      parts.unshift(':nth-child(' + index + ')');
    }
    return ':scope > ' + parts.join(' > ');
  }

  function product(heading) {
    const excluded = 'nav,footer,del,s,strike,[data-widget*="recommend" i],' +
      '[data-widget*="similar" i],[class*="old-price" i],[class*="oldPrice" i],[class*="shipping" i],[data-widget*="delivery" i],[class*="delivery" i]';
    const scope = heading.closest('main,[role="main"]') || body;
    if (heading.closest(excluded)) return;
    const priceField = scope.querySelectorAll('[data-test="price"]');
    if (priceField.length === 1 && !priceField[0].closest(block + ',' + excluded + ',' + omit) &&
        visible(priceField[0]) && complete.test(clean(priceField[0].innerText)))
      return clean(priceField[0].innerText);
    const prices = [];
    const parents = new Set();
    for (const el of scope.querySelectorAll('span,b,strong,div,p,ins,em,data,[itemprop="price"]')) {
      if (el.childElementCount > 8 || el.closest(block) || el.closest(excluded) ||
          heading.contains(el) || el.contains(heading) || !visible(el)) continue;
      const value = clean(el.innerText);
      if (value.length > 80 || !isPrice(el, value) || el.querySelector(block + ',' + excluded)) continue;
      let crossed = false;
      for (let p = el; p && p !== scope; p = p.parentElement) {
        if (getComputedStyle(p).textDecorationLine.includes('line-through')) crossed = true;
      }
      if (crossed) continue;
      prices.push(el);
      for (let p = el.parentElement; p && p !== scope; p = p.parentElement) parents.add(p);
    }
    const current = prices.filter((el) => !parents.has(el));
    if (current.length !== 1) return;
    const price = current[0];
    let root = heading.parentElement;
    while (!root.contains(price)) root = root.parentElement;
    if (root.querySelector('h2,h3,[role="heading"]:not(h1)') &&
        !price.closest('[itemprop="price"],[data-widget*="price" i],[class*="price" i]')) return;
    const container = root === body ? body : body.querySelector(selector(body, root));
    if (container !== root) return;
    const nameNode = container.querySelector(selector(root, heading));
    const priceNode = container.querySelector(selector(root, price));
    if (nameNode === heading && priceNode === price) return clean(priceNode.innerText);
  }
  const primary = 'h1,[itemprop="name"],[data-widget="webProductHeading"],[class*="tsHeadline550"]';
  const headings = Array.from(body.querySelectorAll('h1')).filter(
    (h) => visible(h) && !h.closest(block),
  );
  if (!headings.length) {
    for (const h of body.querySelectorAll(primary)) {
      if (!h.closest(block) && visible(h) && !headings.some((n) => n.contains(h))) headings.push(h);
      if (headings.length > 1) break;
    }
  }
  // Compact accessory tiles may only have a labelled button, an image and a price.
  if (start === 0 && body.ownerDocument) {
    for (const control of body.querySelectorAll('button')) {
      if (!visible(control) || control.closest(block + ',' + omit + ',nav,footer')) continue;
      const name = clean(control.innerText);
      if (!wanted(name) || name.length < 4 || money.test(name)) continue;
      let tile = control.parentElement;
      for (let depth = 0; depth < 3 && tile && tile !== body; depth++, tile = tile.parentElement) {
        if (tile.querySelector(block) || Array.from(tile.querySelectorAll('button')).some(b => b !== control && clean(b.innerText))) break;
        const images = tile.querySelectorAll('img[alt],[data-pp-alt]');
        if (images.length !== 1 || !clean(images[0].alt || images[0].dataset.ppAlt).toLowerCase().includes(name.toLowerCase())) continue;
        if (offer(tile, [name], 'span,div,b,strong')) break;
      }
    }
  }
  const containers = body.querySelectorAll(block + (headings.length === 1 ? ',' + primary : ',h1'));
  const end = size ? Math.min(containers.length, start + size) : containers.length;
  for (let i = start; i < end; i++) {
    const element = containers[i];
    if (!visible(element)) continue;
    if (element.matches(block)) read(element);
    else if (headings.length === 1 && headings[0] === element && wanted(clean(element.innerText)))
      result.push([clean(element.innerText), product(element) || '']);
  }
  return { data: result, more: end < containers.length };
}
const markers = Object.values(currencies)
  .map((re) => re.source.slice(1, -1))
  .join('|');

function cssRows(list, { name, price, column, start, size, plans }) {
  const batch = size ? list.slice(start, start + size) : list;
  const data = batch.map((row) => {
    function text(css) {
      const cells = Array.from(row.querySelectorAll(css)).filter(
        (e) =>
          e.getClientRects().length &&
          e.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
      );
      return cells.length === 1 ? cells[0].innerText || '' : '';
    }
    if (plans && row.querySelector('.plan-table__price-col')) {
      const header = row.closest('table')?.querySelector('th.plan-table__price-col');
      return [text('.plan-table__plan-title'), text('td.plan-table__price-col .plan-table__price'),
        header?.innerText || ''];
    }
    const title = column
      ? row.closest('table')?.querySelector('th:nth-child(' + column + ')')?.innerText
      : '';
    return [text(name), text(price), title || ''];
  });
  return { data, more: start + batch.length < list.length };
}

// Explicit monthly CSS settings also work with the class-based table layout.
function monthlySettings(c) {
  return c.cycle === 'Monthly' && c.row === 'tr' && c.price === 'td:nth-child(9)' &&
    c.name === 'td:first-child' && c.header === 'Price/mo';
}

async function extract(page, c, hasRelatedFrame = () => false) {
  let plans = monthlySettings(c);
  let auto = c.mode === 'auto';
  let cycle, rows, column;
  async function prepare() {
    cycle = c.cycle && page.getByRole('button', { name: c.cycle, exact: true });
    if (cycle) await cycle.waitFor();
    column = !auto && c.header && /^td:nth-child\((\d+)\)$/i.exec(c.price)?.[1];
    if (!auto && c.header && !column)
      throw new ScanError('Use td:nth-child(N) to verify the column heading');
    rows = auto ? page.locator('body') : page.locator(c.row).filter({ visible: true });
    if (auto) await rows.waitFor();
    else await rows.locator(plans ? '.plan-table__price, td:nth-child(9)' : c.price)
      .filter({ visible: true }).first().waitFor();
  }
  await prepare();
  // Only the suggestion picker stops at 20. Regular checks search the full page.
  const size = c.discover === true && !c.items.length ? 64 : 0;
  async function snapshot() {
    // Detect the layout on the rendered page and on the inert replay. A frame
    // may finish populating the main page in between two successive samples.
    if (auto && c.url && (!c.cycle || c.cycle === 'Monthly')) {
      const table = await page.locator('tr').filter({ visible: true }).evaluateAll(list =>
        list.some(row => row.querySelector('.plan-table__price-col') ||
          (row.querySelector('th:nth-child(9)')?.innerText.trim() === 'Price/mo' &&
           Array.from(document.querySelectorAll('button,[role=button]')).some(el =>
             el.getClientRects().length && (el.getAttribute('aria-label') || el.innerText).trim() === 'Monthly'))));
      if (table) {
        plans = true;
        auto = false;
        c = { ...c, mode: 'css', cycle: 'Monthly', row: 'tr', name: 'td:first-child',
          header: 'Price/mo', price: 'td:nth-child(9)' };
        await prepare();
      }
    }
    if (
      cycle &&
      !String(await cycle.getAttribute('class'))
        .split(/\s+/)
        .includes('active')
    )
      throw new ScanError('The page has a different billing period');
    const suggestions = new Map();
    let haveHeader = auto || !c.header;
    for (let start = 0; ; start += size) {
      const { data, more } = auto
        ? await rows.evaluate(discover, {
            items: c.items,
            markers,
            label: patterns.label,
            start,
            size,
          })
        : await rows.evaluateAll(cssRows, { name: c.name, price: c.price, column, start, size, plans });
      const matching = !auto && c.header ? data.filter((r) => norm(r[2]) === norm(c.header)) : data;
      if (matching.length) haveHeader = true;
      if (!more && !haveHeader) throw new ScanError('The price column heading has changed');
      if (!size) return parse(matching, c.items, c.currency);
      for (const [label, raw] of matching) {
        const name = label.trim().replace(/\s+/gu, ' ');
        const amount = parseAmount(raw, c.currency || 'USD');
        if (!name || name.length > 160 || !amount || suggestions.has(norm(name))) continue;
        suggestions.set(norm(name), { item: name, name, amount });
        if (suggestions.size === 20) break;
      }
      if (!more || suggestions.size === 20) return [...suggestions.values()];
    }
  }
  const deadline = Date.now() + 55000;
  let last = await snapshot();
  if (c.offline) return last;
  for (let i = 0, empty = 0; i < 3;) {
    await page.waitForTimeout(1500);
    const current = await snapshot();
    // An iframe may itself be inserted late. Allow a short grace period on
    // empty auto results, extending it only after a permitted child navigation.
    if (auto && c.url && !current.some(r => !r.error) && Date.now() < deadline &&
        ++empty <= (hasRelatedFrame() ? 33 : 5)) {
      last = current;
      continue;
    }
    if (
      JSON.stringify(last) === JSON.stringify(current) &&
      (i === 2 || (current.length && current.every((r) => !r.error)))
    )
      return current;
    last = current;
    i++;
  }
  throw new ScanError('Prices did not stabilize in time');
}

// Persist only text and inert structural data. Replay never parses site-provided HTML.
const allowedTags =
  'main section article header footer aside nav div span p b i em strong small sup sub s del ins strike br hr h1 h2 h3 h4 h5 h6 a button table thead tbody tfoot th td tr caption ol ul li dl dt dd label data time figure figcaption details summary'.split(
    ' ',
  );
const allowedAttrs = 'class id role itemprop data-widget data-product-id data-testid data-test data-price-type aria-label'.split(' ');
const maxRaw = 12 * 1024 * 1024;
const maxPacked = 3 * 1024 * 1024;
const replayAttrs = [...allowedAttrs, 'data-pp-link', 'data-pp-alt'];
const cacheKey = (url) => createHash('sha256').update(url).digest('hex');

async function saveSnapshot(page, path, url) {
  if (!path || !isAbsolute(path)) return;
  const tree = await page.evaluate(
    ({ allowedTags, allowedAttrs, origin, maxRaw }) => {
      if (location.origin !== origin || !document.body) return;
      const tags = new Set(allowedTags);
      // Keep only page-local link equality, never the destination or its query string.
      const links = new Map();
      let size = 0;
      function copy(node, depth) {
        if (depth > 100 || (size += 12) > maxRaw) throw Error();
        if (node.nodeType === 3) {
          size += node.data.length;
          return node.data;
        }
        if (node.nodeType !== 1) return null;
        const tag = tags.has(node.localName) ? node.localName : 'div';
        if (
          node.matches(
            'script,style,noscript,template,iframe,object,embed,svg,canvas,input,textarea,select,[contenteditable]',
          ) ||
          (!node.checkVisibility({ visibilityProperty: true, opacityProperty: true }) &&
            getComputedStyle(node).display !== 'contents')
        )
          return [tag, null, []]; // Keep the original column position without hidden content.
        const attrs = {};
        if (tag === 'a' && /^https?:/.test(node.href)) {
          if (!links.has(node.href)) links.set(node.href, String(links.size + 1));
          attrs['data-pp-link'] = links.get(node.href);
        }
        if (node.localName === 'img' && node.alt && node.alt.length <= 160 && !/[:/]/.test(node.alt))
          attrs['data-pp-alt'] = node.alt;
        for (const attr of allowedAttrs) {
          const value = node.getAttribute(attr);
          if (value && value.length <= 512 && !/[:/\\]/.test(value)) attrs[attr] = value;
        }
        return [
          getComputedStyle(node).textDecorationLine.includes('line-through') ? 'del' : tag,
          attrs,
          Array.from(node.childNodes, (n) => copy(n, depth + 1)).filter((n) => n !== null),
        ];
      }
      return copy(document.body, 0);
    },
    { allowedTags, allowedAttrs, origin: url.origin, maxRaw },
  );
  if (!tree || !tree[1] || new URL(page.url()).origin !== url.origin) return;
  const json = JSON.stringify({ key: cacheKey(url.href), tree });
  if (Buffer.byteLength(json) > maxRaw) return;
  const packed = gzipSync(json, { level: 3 });
  if (packed.length > maxPacked) return;
  const tmp = path + '.' + randomUUID() + '.tmp';
  try {
    writeFileSync(tmp, packed, { flag: 'wx', mode: 0o600 });
    renameSync(tmp, path);
  } finally {
    rmSync(tmp, { force: true });
  }
}

function loadSnapshot(path, url) {
  try {
    if (!path || !isAbsolute(path) || statSync(path).size > maxPacked) throw Error();
    const data = JSON.parse(gunzipSync(readFileSync(path), { maxOutputLength: maxRaw }));
    if (data.key !== cacheKey(url.href) || !Array.isArray(data.tree) || !data.tree[1])
      throw Error();
    return data.tree;
  } catch {
    throw new ScanError('No cached page available');
  }
}

async function replay(page, tree) {
  try {
    await page.context().route('**/*', (route) => route.abort());
    await page.setContent(
      "<!doctype html><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; base-uri 'none'; form-action 'none'\"><body></body>",
    );
    await page.evaluate(
      ({ tree, allowedTags, allowedAttrs }) => {
        function append(node, depth) {
          if (typeof node === 'string') return document.createTextNode(node);
          if (depth > 100 || !Array.isArray(node) || node.length !== 3) throw Error();
          const [tag, attrs, children] = node;
          if (!allowedTags.includes(tag) || !Array.isArray(children)) throw Error();
          const el = depth ? document.createElement(tag) : document.body;
          if (attrs === null) el.hidden = true;
          else {
            if (!attrs || typeof attrs !== 'object' || Array.isArray(attrs)) throw Error();
            for (const [k, v] of Object.entries(attrs)) {
              if (!allowedAttrs.includes(k) || typeof v !== 'string') throw Error();
              el.setAttribute(k, v);
            }
          }
          for (const child of children) el.appendChild(append(child, depth + 1));
          return el;
        }
        append(tree, 0);
      },
      { tree, allowedTags, allowedAttrs: replayAttrs },
    );
  } catch {
    throw new ScanError('No cached page available');
  }
}


// Classify requests locally. Never persist URLs, page content, headers or error messages.
function target(raw) {
  try {
    const u = new URL(raw);
    const host = u.hostname;
    if (/(^|\.)googletagmanager\.com$/.test(host)) return 'tag-manager';
    if (/(^|\.)google-analytics\.com$/.test(host)) return 'analytics';
    return 'external';
  } catch { return 'unknown'; }
}

function observeOrdering(page) {
  const started = Date.now();
  const report = { build: '0.9.2', started: new Date(started).toISOString(),
    stage: 'navigation', requests: {}, failures: {}, scriptsFailed: 0,
    providerFramesAllowed: 0, policyBlocks: [], consoleSignals: {}, activity: [], pending: {}, socketsBlocked: 0 };
  const count = (bucket, key) => { bucket[key] = (bucket[key] || 0) + 1; };
  const kinds = new Set(['script', 'document', 'xhr', 'fetch', 'stylesheet']);
  const inflight = new Map();
  function signal(text) {
    const key = /chunkloaderror|loading chunk|dynamically imported module/i.test(text) ? 'module-load'
      : /cors|cross-origin/i.test(text) ? 'cors'
      : /content security policy|violates.*directive/i.test(text) ? 'csp'
      : /websocket/i.test(text) ? 'socket'
      : /failed to fetch|networkerror|network error/i.test(text) ? 'network'
      : /unauthorized|forbidden/i.test(text) ? 'authorization'
      : /syntaxerror|unexpected token/i.test(text) ? 'parse'
      : /timeout|timed out/i.test(text) ? 'timeout' : 'other';
    count(report.consoleSignals, key);
  }
  page.on('pageerror', (e) => { report.scriptsFailed++; signal(e.message); });
  page.on('console', (msg) => { if (msg.type() === 'error') signal(msg.text()); });
  page.on('request', (r) => {
    const kind = r.resourceType();
    if (!kinds.has(kind)) return;
    let frame = 'unknown';
    try { frame = r.frame() === page.mainFrame() ? 'main' : 'child'; } catch {}
    const entry = { ms: Date.now() - started, kind, frame, group: target(r.url()), state: 'pending' };
    inflight.set(r, entry);
    if (report.activity.length < 48) report.activity.push(entry);
  });
  page.on('response', (response) => {
    const r = response.request(), kind = r.resourceType();
    if (kinds.has(kind)) count(report.requests, kind + '_' + response.status());
    const entry = inflight.get(r);
    if (!entry) return;
    entry.status = response.status();
    const mime = response.headers()['content-type'] || '';
    entry.format = /json/i.test(mime) ? 'json' : /html/i.test(mime) ? 'html'
      : /javascript/i.test(mime) ? 'js' : 'other';
  });
  function end(r, state) {
    const entry = inflight.get(r);
    if (!entry) return;
    entry.state = state;
    entry.duration = Date.now() - started - entry.ms;
    inflight.delete(r);
  }
  page.on('requestfinished', (r) => end(r, 'done'));
  page.on('requestfailed', (r) => {
    const kind = r.resourceType();
    if (!kinds.has(kind)) return;
    const code = r.failure()?.errorText?.match(/^net::(ERR_[A-Z0-9_]{1,60})$/)?.[1] || 'failed';
    count(report.failures, kind + '_' + code);
    end(r, code);
  });
  Object.defineProperty(report, 'summarize', { value() {
    for (const e of inflight.values()) count(report.pending, e.kind + '_' + e.group);
  } });
  return report;
}

async function waitForPlans(page, report, c) {
  if (report) report.stage = 'waiting-for-cycle';
  const deadline = Date.now() + 55000;
  const remaining = () => Math.max(1, deadline - Date.now());
  await page.getByRole('button', { name: c.cycle, exact: true })
    .waitFor({ state: 'visible', timeout: remaining() });
  if (report) report.stage = 'waiting-for-price-rows';
  await page.waitForFunction(({cycle,selector}) => {
    const active = Array.from(document.querySelectorAll('button,[role=button]')).some(
      (b) => b.getClientRects().length && b.classList.contains('active') &&
        (b.getAttribute('aria-label') || b.innerText).trim() === cycle,
    );
    return active && Array.from(document.querySelectorAll(selector)).some(
      (td) => td.getClientRects().length && /[0-9]/.test(td.innerText),
    );
  }, {cycle:c.cycle,selector:c.row+' '+c.price}, { polling: 400, timeout: remaining() });
}

async function saveReport(page, report, snapshotPath) {
  if (!snapshotPath || !isAbsolute(snapshotPath)) return;
  report.summarize();
  report.finished = new Date().toISOString();
  try {
    report.dom = await page.evaluate(() => {
      const text = document.body?.innerText || '';
      return {
        iframes: document.querySelectorAll('iframe').length,
        appError: /failed to load|try again|something went wrong|server error/i.test(text),
        chars: text.length, monthly: /monthly/i.test(text), tables: document.querySelectorAll('table').length,
        rows: document.querySelectorAll('tr').length, header: /price\s*\/\s*mo/i.test(text),
        challenge: /captcha|verify you are human|just a moment/i.test(text),
        login: /sign in|log in|login/i.test(text),
      };
    });
  } catch {}
  const file = join(snapshotPath, '..', 'PricePuffin-0.9.2.json');
  const tmp = file + '.' + randomUUID() + '.tmp';
  try {
    writeFileSync(tmp, JSON.stringify(report, null, 2), { flag: 'wx', mode: 0o600 });
    renameSync(tmp, file);
  } finally { rmSync(tmp, { force: true }); }
}

// Public Suffix List, ICANN and PRIVATE, normalized to ASCII, one rule per line.
// Source: https://github.com/publicsuffix/list/blob/HEAD/public_suffix_list.dat
// Git blob d50b4e50ad21ad14f07a3ee2b89569ec8b507c4b. Rules under MPL 2.0:
// https://mozilla.org/MPL/2.0/ . Offline copy, never updated during a scan.
let suffixes;
function site(host) {
  if (!suffixes) {
    suffixes = new Set();
    try {
      const data = gunzipSync(Buffer.from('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', 'base64'), { maxOutputLength: 512 * 1024 });
      if (createHash('sha256').update(data).digest('hex') === 'dcf4dcc000fd9dadfdee6a589261a16805c883c3bf5557bf9ff362e922424434')
        suffixes = new Set(data.toString('ascii').split('\n'));
    } catch {} // A missing or invalid list must never expand navigation privileges.
  }
  // URL.hostname is canonical ASCII. Match the longest rule, exceptions first.
  const labels = host.split('.');
  if (!labels.every(Boolean)) return null;
  for (let i = 0; i < labels.length; i++) {
    const suffix = labels.slice(i).join('.');
    if (suffixes.has('!' + suffix)) return suffix;
    if (suffixes.has(suffix) || suffixes.has('*.' + labels.slice(i + 1).join('.')))
      return i ? labels.slice(i - 1).join('.') : null;
  }
  return null;
}

// Check every document hop. A profile can narrow this boundary, never widen it.
function relatedChild(parent, next, method, profile, publicUrl) {
  if (method !== 'GET' || next.origin === parent.origin || !publicUrl(next.href)) return false;
  if (profile && ![parent.hostname, next.hostname].every(h => h === profile || h.endsWith('.' + profile)))
    return false;
  const base = site(parent.hostname);
  return !!base && base === site(next.hostname);
}

async function scan(c) {
  let url;
  try {
    url = new URL(c.url);
  } catch {
    throw new ScanError('Check the page URL');
  }
  if (url.protocol !== 'https:' || url.username || url.password)
    throw new ScanError('Use an HTTPS URL without a username or password');
  if (/\.(xlsx?|csv|tsv|json)$/i.test(url.pathname)) {
    try { return await require('./tables').scanFile(c, parse); }
    catch (e) { throw new ScanError(e.message === 'Python required' ? e.message : 'Cannot read price file'); }
  }
  let browser, proxy, page, report;
  const tree = c.offline ? loadSnapshot(c.snapshotPath, url) : null;
  let stage = 'Could not start the browser';
  try {
    const { chromium } = require('playwright-core');
    const { startProxy, publicUrl } = require('./network');
    if (!publicUrl(c.url)) throw new ScanError('A public HTTPS URL is required');
    if (!c.offline) proxy = await startProxy();
    browser = await chromium.launch({
      channel: c.browser,
      executablePath: c.executablePath,
      chromiumSandbox: true,
      timeout: 20000,
      proxy: { server: c.offline ? 'http://127.0.0.1:1' : proxy.server, bypass: '<-loopback>' },
      args: [
        '--disable-quic',
        '--force-webrtc-ip-handling-policy=disable_non_proxied_udp',
        ...(c.offline ? ['--host-resolver-rules=MAP * ~NOTFOUND'] : []),
      ],
    });
    page = await browser.newPage({
      locale: 'en-US',
      viewport: { width: 1600, height: 1000 },
      serviceWorkers: 'block',
      acceptDownloads: false,
      offline: Boolean(c.offline),
      javaScriptEnabled: !c.offline,
    });
    page.setDefaultTimeout(18000);
    stage = 'Could not open the page';
    page.context().on('page', (popup) => popup.close().catch(() => {}));
    await page.context().routeWebSocket('**/*', (ws) => {
      if (report) report.socketsBlocked++;
      return ws.close().catch(() => {});
    });
    if (c.offline) {
      await replay(page, tree);
      page.setDefaultTimeout(2000);
      stage = 'Check page access, billing period and selectors';
      return await extract(page, c);
    }
    if (c.frameDomain) report = observeOrdering(page);
    // Chromium pauses each redirect hop, unlike Playwright's high-level route handler.
    // Only Chromium sends the requests, through the same filtering CONNECT proxy.
    const session = await page.context().newCDPSession(page);
    await session.send('Page.enable');
    const rootFrame = (await session.send('Page.getFrameTree')).frameTree.frame.id;
    const children = new Set();
    let sawChild = false;
    session.on('Page.frameAttached', ({ frameId, parentFrameId }) => {
      if (rootFrame && frameId && frameId !== rootFrame &&
          (parentFrameId === rootFrame || children.has(parentFrameId))) children.add(frameId);
    });
    session.on('Page.frameDetached', ({ frameId }) => children.delete(frameId));
    session.on('Fetch.requestPaused', ({ requestId, request, resourceType, frameId }) => {
      let allowed = false;
      try {
        const next = new URL(request.url);
        const child = resourceType === 'Document' && children.has(frameId) &&
          relatedChild(url, next, request.method, c.frameDomain, publicUrl);
        if (child) {
          sawChild = true;
          if (report) report.providerFramesAllowed++;
        }
        allowed =
          next.protocol === 'https:' &&
          !next.username &&
          !next.password &&
          (resourceType !== 'Document' || child || (next.origin === url.origin && request.method === 'GET'));
      } catch {}
      if (!allowed && report && report.policyBlocks.length < 12) {
        report.policyBlocks.push({ kind: resourceType, group: target(request.url),
          get: request.method === 'GET', https: request.url.startsWith('https:'),
          frame: !frameId ? 'unknown' : frameId === rootFrame ? 'main' : 'child' });
      }
      const command = allowed
        ? session.send('Fetch.continueRequest', { requestId })
        : session.send('Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' });
      command.catch(() => {});
    });
    await session.send('Fetch.enable', {
      patterns: [{ urlPattern: '*', requestStage: 'Request' }],
    });
    const res = await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 35000 });
    if (!res || !res.ok())
      throw new ScanError('Could not load the page' + (res ? ' HTTP ' + res.status() : ''));
    if (new URL(page.url()).origin !== url.origin)
      throw new ScanError('The page redirected to a different site');
    stage = 'Check page access, billing period and selectors';
    try {
      if (monthlySettings(c))
        await waitForPlans(page, report, { cycle: 'Monthly', row: 'tr', price: '.plan-table__price, tr:not(:has(.plan-table__price-col)) td:nth-child(9)' });
      else if ((report || sawChild) && c.cycle && c.row && c.price)
        await waitForPlans(page, report, c);
      if (report) report.stage = 'reading-prices';
      const result = await extract(page, c, () => sawChild);
      if (report) {
        report.stage = 'complete';
        report.prices = result.filter((r) => !r.error).length;
        report.expected = c.items.length;
      }
      return result;
    } finally {
      if (new URL(page.url()).origin !== url.origin)
        throw new ScanError('The page redirected to a different site');
      if (c.snapshotPath) await saveSnapshot(page, c.snapshotPath, url).catch(() => {});
    }
  } catch (e) {
    if (e instanceof ScanError) throw e;
    throw new ScanError(stage);
  } finally {
    if (report) await saveReport(page, report, c.snapshotPath).catch(() => {});
    if (browser) await browser.close().catch(() => {});
    if (proxy) await proxy.close().catch(() => {});
  }
}

function runScan({
  browser,
  executablePath,
  frameDomain,
  url,
  row,
  name,
  price,
  header,
  cycle,
  items,
  mode,
  currency,
  discover,
  snapshotPath,
  offline,
}) {
  // Only the fields needed for rendering. No bot credentials or inherited debug variables.
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([key]) =>
      /^(path|pathext|temp|tmp|systemroot|windir|systemdrive|comspec|localappdata|appdata|programdata|programfiles|programfiles\(x86\)|programw6432|userprofile|home|homedrive|homepath|lang)$/i.test(
        key,
      ),
    ),
  );
  return new Promise((resolve, reject) => {
    const maxBuffer = Math.max(1024 * 1024, (items?.length || 0) * 4096);
    const child = execFile(
      process.execPath,
      [__filename],
      { env, timeout: frameDomain ? 145000 : 110000, windowsHide: true, maxBuffer },
      (err, out) => {
        if (!err) {
          try {
            const result = JSON.parse(out);
            if (Array.isArray(result)) return resolve(result);
            if (result.error) return reject(new Error(result.error));
          } catch {}
        }
        reject(new Error(err?.killed ? 'The check timed out' : 'The price checker failed'));
      },
    );
    child.stdin.on('error', () => {}); // Early child exit is handled by the execFile callback.
    child.stdin.end(
      JSON.stringify({
        browser,
        executablePath,
        frameDomain,
        url,
        row,
        name,
        price,
        header,
        cycle,
        items,
        mode,
        currency,
        discover,
        snapshotPath,
        offline,
      }),
    );
  });
}

module.exports = { parse, extract, scan, runScan };
if (require.main === module) {
  async function readInput() {
    let input = '';
    for await (const chunk of process.stdin.setEncoding('utf8')) input += chunk;
    return scan(JSON.parse(input));
  }
  readInput()
    .catch((e) => ({ error: e instanceof ScanError ? e.message : 'Price check failed' }))
    .then((result) => process.stdout.write(JSON.stringify(result)));
}
