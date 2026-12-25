// Copyright (c) 2026 VantoPlus. SPDX-License-Identifier: MIT
'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'), dns=require('node:dns').promises;
const {Readable}=require('node:stream');
const {scan,runScan}=require('../src/scanner');
const {boot,route,scanPage}=require('../src/pages');
const cfg={...require('./sample.json'),telegram:{token:'12:TEST',chat_id:'88'}};
function remote(t,body){
  t.mock.method(dns,'lookup',async()=>[{address:'93.184.216.34'}]);
  t.mock.method(require('node:https'),'get',(u,opt,cb)=>{
    const r=Readable.from([body()]);
    r.statusCode=200;
    r.headers={};
    cb(r);
    return r;
  });
}
const files={
  xls:fs.readFileSync(path.join(__dirname,'fixtures/price.xls')),
  xlsx:fs.readFileSync(path.join(__dirname,'fixtures/price.xlsx')),
  csv:Buffer.from('Product;Price\nTea;12,50'),
  tsv:Buffer.from('Name\tPrice\nTea\t12.50'),
  json:Buffer.from('[{"name":"Tea","price":12.50,"currency":"USD"}]'),
};
for(const [ext,data] of Object.entries(files)) test(ext+' URL discovery, offline worker, price match',async t=>{
  const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'pf-'));
  t.after(()=>fs.rmSync(dir,{force:true,recursive:true}));
  remote(t,()=>data);
  const c={url:'https://example.com/shop.'+ext+'?v=2',currency:'USD',items:['Tea'],snapshotPath:path.join(dir,'prices.gz')};
  const rows=await scan({...c,discover:true,items:[]});
  assert.deepEqual(rows,[{name:'Tea',item:'Tea',amount:ext.startsWith('xls')?'12.5':'12.50'}]);
  assert.deepEqual(await runScan({...c,offline:true}),rows);
});
test('File wizard, change notification and page controls',async t=>{
  const s={};
  boot(s,cfg);
  let data=files.csv;
  remote(t,()=>data);
  const act=cmd=>route(s,cfg,cmd,scan);
  await act('/menu');
  assert.match(JSON.stringify(s.queue),/\/newpage/);
  for(const cmd of ['/newpage','Tea','https://example.com/tea.csv','10','USD']) await act(cmd);
  assert.equal(s.draft.suggestions[0].amount,'12.50');
  for(const step of ['toggle0','test','save']) await act('/step '+s.draft.nonce+' '+step);
  data=Buffer.from('Product;Price\nTea;10,50');
  await scanPage(s,s.pages[1],cfg,scan);
  assert.match(s.queue.find(m=>m.kind==='change').text,/10\.50/);
});
test('Reject private IP, invalid workbook and ambiguous rows',async t=>{
  const c={url:'https://example.com/tea.xlsx',currency:'USD',items:['Tea']};
  remote(t,()=>Buffer.from('Tea;11\nTea;12'));
  await assert.rejects(scan(c),/Cannot read price file/);
  c.url='https://example.com/tea.csv';
  assert.match((await scan(c))[0].error,/Multiple/);
  dns.lookup.mock.mockImplementation(async()=>[{address:'127.0.0.1'}]);
  await assert.rejects(scan(c),/Cannot read price file/);
});
