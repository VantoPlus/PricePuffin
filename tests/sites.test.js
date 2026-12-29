// Copyright (c) 2026 VantoPlus. SPDX-License-Identifier: MIT
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const file = path.join(__dirname,'../src/scanner.js');
const text = fs.readFileSync(file,'utf8');
const load = src => new Function('require','module','__filename',src+'\nreturn {site,relatedChild}')(
  require('node:module').createRequire(file),{exports:{}},file);
const {site,relatedChild} = load(text);
const {publicUrl} = require('../src/network');
test('Public suffix boundaries, private registries, wildcard, exception, IDN, unknown',()=>{
  for(const [name, expected] of [
    ['co.uk',null],['billing.store.co.uk','store.co.uk'],['checkout.a.github.io','a.github.io'],
    ['a.b.ck','a.b.ck'],['b.ck',null],['x.www.ck','www.ck'],['shop.com','shop.com'],
    ['a.b.kawasaki.jp','a.b.kawasaki.jp'],['x.city.kawasaki.jp','city.kawasaki.jp'],
    ['shop.no-such-tld',null],['app.\u043f\u0440\u0438\u043c\u0435\u0440.\u0440\u0444','xn--e1afmkfd.xn--p1ai']
  ]) assert.equal(site(new URL('https://'+name).hostname),expected,name);
});
test('Only public same-site HTTPS child GETs, no profile escalation',()=>{
  const allowed=(a,b,method,profile)=>relatedChild(new URL(a),new URL(b),method||'GET',profile,publicUrl);
  const base='https://shop.example.co.uk';
  assert.ok(allowed(base,'https://cdn.example.co.uk/'));
  assert.ok(allowed('https://example.co.uk',base));
  assert.ok(!allowed(base,'https://assets.example.co.uk/', 'POST'));
  for(const to of ['https://notexample.co.uk','https://foo.co.uk','https://example.co.uk.bad.org',
      'http://cdn.example.co.uk','https://cdn.example.co.uk:9443','https://user@cdn.example.co.uk',
      'https://127.0.0.1','https://169.254.169.254','https://[::1]'])
    assert.ok(!allowed(base,to,'GET','co.uk'),to);
  assert.ok(!allowed('https://a.github.io','https://b.github.io','GET','github.io'));
  assert.ok(!allowed('https://a.customer.ck','https://b.customer.ck'));
  assert.ok(allowed('https://a.www.ck','https://b.www.ck'));
  assert.ok(!allowed('https://www.unknownsuffix','https://foo.unknownsuffix'));
  assert.ok(!allowed('https://shop.example.com','https://www.example.com','GET','shop.example.com'));
});
test('Failure to load suffixes closes the extra document permission',()=>{
  const broken=load(text.replace(/Buffer\.from\('[A-Za-z0-9+/=]{40000,}'/,"Buffer.from('AAAA'"));
  assert.equal(broken.site('a.example.com'),null);
});

test('Bundled public suffix source matches the offline rules used by the scanner',()=>{
  const rules=fs.readFileSync(path.join(__dirname,'../src/public-suffixes.txt'),'utf8')
    .split(/\r?\n/).filter(line=>line&&!line.startsWith('//')).join('\n');
  const encoded=text.match(/Buffer\.from\('([A-Za-z0-9+/=]{40000,})'/)[1];
  assert.equal(require('node:zlib').gunzipSync(Buffer.from(encoded,'base64')).toString('ascii'),rules);
});
