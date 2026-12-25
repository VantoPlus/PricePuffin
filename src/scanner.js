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

function cssRows(list, { name, price, column, start, size }) {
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
    const title = column
      ? row.closest('table')?.querySelector('th:nth-child(' + column + ')')?.innerText
      : '';
    return [text(name), text(price), title || ''];
  });
  return { data, more: start + batch.length < list.length };
}

async function extract(page, c) {
  const cycle = c.cycle && page.getByRole('button', { name: c.cycle, exact: true });
  if (cycle) await cycle.waitFor();
  const auto = c.mode === 'auto';
  const column = !auto && c.header && /^td:nth-child\((\d+)\)$/i.exec(c.price)?.[1];
  if (!auto && c.header && !column)
    throw new ScanError('Use td:nth-child(N) to verify the column heading');
  const rows = auto ? page.locator('body') : page.locator(c.row).filter({ visible: true });
  if (auto) await rows.waitFor();
  else await rows.locator(c.price).filter({ visible: true }).first().waitFor();
  // Only the suggestion picker stops at 20. Regular checks search the full page.
  const size = c.discover === true && !c.items.length ? 64 : 0;
  async function snapshot() {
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
        : await rows.evaluateAll(cssRows, { name: c.name, price: c.price, column, start, size });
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
  let last = await snapshot();
  if (c.offline) return last;
  for (let i = 0; i < 3; i++) {
    await page.waitForTimeout(1500);
    const current = await snapshot();
    if (
      JSON.stringify(last) === JSON.stringify(current) &&
      (i === 2 || (current.length && current.every((r) => !r.error)))
    )
      return current;
    last = current;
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
  const report = { build: '0.9.1', started: new Date(started).toISOString(),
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
  report.stage = 'waiting-for-cycle';
  const deadline = Date.now() + 55000;
  const remaining = () => Math.max(1, deadline - Date.now());
  await page.getByRole('button', { name: c.cycle, exact: true })
    .waitFor({ state: 'visible', timeout: remaining() });
  report.stage = 'waiting-for-price-rows';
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
        chars: text.length, tables: document.querySelectorAll('table').length,
        rows: document.querySelectorAll('tr').length,
        challenge: /captcha|verify you are human|just a moment/i.test(text),
        login: /sign in|log in|login/i.test(text),
      };
    });
  } catch {}
  const file = join(snapshotPath, '..', 'PricePuffin-0.9.1.json');
  const tmp = file + '.' + randomUUID() + '.tmp';
  try {
    writeFileSync(tmp, JSON.stringify(report, null, 2), { flag: 'wx', mode: 0o600 });
    renameSync(tmp, file);
  } finally { rmSync(tmp, { force: true }); }
}

// The public ordering page embeds provider-owned documents on sibling origins.
// Only a known child frame may load them. The proxy still checks DNS and public IPs.
function orderingChild(parent, next, method, rootFrame, frameId, domain) {
  return !!domain && parent.hostname.endsWith("." + domain) && !!rootFrame && !!frameId && frameId !== rootFrame &&
    method === 'GET' && next.protocol === 'https:' && !next.username && !next.password &&
    !next.port && (next.hostname === domain || next.hostname.endsWith("." + domain)) &&
    next.origin !== parent.origin;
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
    const rootFrame = report ? (await session.send('Page.getFrameTree')).frameTree.frame.id : null;
    session.on('Fetch.requestPaused', ({ requestId, request, resourceType, frameId }) => {
      let allowed = false;
      try {
        const next = new URL(request.url);
        const child = resourceType === 'Document' &&
          orderingChild(url, next, request.method, rootFrame, frameId, c.frameDomain);
        if (child) report.providerFramesAllowed++;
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
      if (report && c.cycle && c.row && c.price)
        await waitForPlans(page, report, c);
      if (report) report.stage = 'reading-prices';
      const result = await extract(page, c);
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
