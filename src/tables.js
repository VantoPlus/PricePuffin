// Copyright (c) 2026 VantoPlus. SPDX-License-Identifier: MIT
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const https = require('node:https');
const dns = require('node:dns').promises;
const { execFileSync } = require('node:child_process');
const { publicIP, publicUrl } = require('./network');
const {gzipSync,gunzipSync}=require('node:zlib');
const limit = 5 * 1024 * 1024;

function pythonPath() {
  if (process.platform !== 'win32') return 'python3';
  const exe = path.join(__dirname, 'runtime314', 'python.exe');
  if (fs.existsSync(exe)) return exe;
  throw Error('Python required');
}

function readTable(exe,fmt,data) {
  return JSON.parse(execFileSync(exe,['-I','-S',path.join(__dirname,'tables.pyz'),fmt],
      {input:data,timeout:15000,maxBuffer:12*1024*1024,windowsHide:true,stdio:['pipe','pipe','pipe']}));
}

// Executed by setup from the target directory before the live task is stopped.
if (require.main === module && process.argv[2] === '--self-test') {
  for (const fmt of ['xls','xlsx']) {
    const sample = fs.readFileSync(path.join(process.argv[3], 'price.' + fmt));
    const rows = readTable(pythonPath(),fmt,sample);
    if (rows.length !== 1 || rows[0][0] !== 'Tea' || Number(rows[0][1]) !== 12.5)
      throw Error('Spreadsheet self-test failed: ' + fmt);
  }
  console.log('PASS  XLS and XLSX');
}

async function download(url) {
  const ips = await dns.lookup(url.hostname, {family:4, all:true});
  if (!ips.length || !ips.every(i=>publicIP(i.address))) throw Error('Invalid host');
  return new Promise((resolve,reject)=>{
    const req = https.get(url, {
      family:4, agent:false, signal:AbortSignal.timeout(25000),
      lookup: (_,opts,done)=>done(null,ips[0].address,4),
    }, res=>{
      if (res.statusCode!==200 || +res.headers['content-length']>limit) {
        res.destroy();
        return reject(Error('Invalid response'));
      }
      const data=[];
      let size=0;
      res.on('error',reject);
      res.on('data',buf=>{
        size+=buf.length;
        if (size>limit) res.destroy(Error('File too large'));
        else data.push(buf);
      });
      res.on('end',()=>resolve(Buffer.concat(data)));
    });
    req.on('error',reject);
  });
}

async function scanFile(c, parse) {
  if (!publicUrl(c.url)) throw Error('Invalid URL');
  const url = new URL(c.url);
  const fmt = url.pathname.split('.').pop().toLowerCase();
  const id = require('node:crypto').createHash('sha256').update(c.url).digest('hex');
  let rows;
  if (c.offline) {
    const cache = JSON.parse(gunzipSync(fs.readFileSync(c.snapshotPath),{maxOutputLength:12*1024*1024}));
    if (cache.id!==id) throw Error('Wrong snapshot');
    rows=cache.rows;
  } else {
    const exe=pythonPath();
    const data=await download(url);
    rows=readTable(exe,fmt,data);
    if (!rows.length) throw Error('Empty file');
    if (c.snapshotPath) fs.writeFileSync(c.snapshotPath,gzipSync(JSON.stringify({id,rows})),{flag:'wx'});
  }
  const currency=c.currency || 'USD';
  const pairs=rows.map(([name,value,unit])=>{
    if (unit && unit.toUpperCase()!==currency) return [name,''];
    if (/^\d[\d.,\s]*$/.test(value)) value=currency+' '+value;
    return [name,value];
  });
  if (!c.discover) return parse(pairs,c.items,currency);
  const seen=new Set(), result=[];
  for (const [name,value] of pairs) {
    const key=name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const row=parse([[name,value]],[name],currency)[0];
    if (!row.error) result.push(row);
    if (result.length===20) break;
  }
  return result;
}
module.exports={scanFile,pythonPath};
