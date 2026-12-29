// Copyright (c) 2026 VantoPlus. SPDX-License-Identifier: MIT
'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const path=require('node:path'), fs=require('node:fs'), os=require('node:os');
const {scan}=require('../src/scanner');
test('Auto picker without a profile waits for a delayed same-site child and confirms the cached plan',
  {skip:!process.env.PRICE_TEST_CHROMIUM},async t=>{
    const {chromium}=require('node:module').createRequire(path.resolve(__dirname,'../src/package.json'))('playwright-core');
    const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pp-child-'));
    t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
    const c={url:'https://console.store.co.uk/list',currency:'USD',mode:'auto',discover:true,items:[],
      executablePath:process.env.PRICE_TEST_CHROMIUM,snapshotPath:path.join(dir,'page.gz')};
    const child='https://catalog.store.co.uk/start';
    const target='Premium Music Plan';
    const rows=Array.from({length:17},(_,i)=>'<tr><td><span class="plan-table__plan-title">'+
      (i===8?target:'Plan '+i)+'</span></td><td class="plan-table__price-col"><span class="plan-table__price">$'+
      (i===8?'37.49':(i+1)+'.99')+'</span><span>Save 20%</span></td></tr>').join('');
    const table='<button class="active">Monthly</button><table><tr><th>Plan</th><th class="plan-table__price-col">Price/mo</th></tr>'+rows+'</table>';
    const main='<main>Loading</main><script>window.addEventListener("message",e=>{if(e.origin==="https://catalog.store.co.uk"&&e.data==="ready")document.querySelector("main").innerHTML='+
      JSON.stringify(table)+'});setTimeout(()=>{const f=document.createElement("iframe");f.src="'+child+'";document.body.appendChild(f)},5500)</script>';
    const launch=chromium.launch.bind(chromium);
    t.mock.method(chromium,'launch',async options=>{
      assert.equal(options.chromiumSandbox,true);
      const b=await launch(options), open=b.newPage.bind(b);
      b.newPage=async opt=>{
        const page=await open({...opt,offline:true});
        if(!opt.offline)await page.route('**/*',route=>route.fulfill({contentType:'text/html',
          body:route.request().url()===child?'<script>parent.postMessage("ready","https://console.store.co.uk")</script>':
            route.request().url()===c.url?main:'Other'}));
        return page;
      };
      return b;
    });
    const got=await scan(c);
    assert.equal(got.length,17);
    assert.deepEqual(got[8],{name:target,item:target,amount:'37.49'});
    assert.deepEqual(await scan({...c,offline:true,items:[target],discover:false}),[got[8]]);
  });
