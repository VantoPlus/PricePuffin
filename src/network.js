// Copyright (c) 2026 VantoPlus. SPDX-License-Identifier: MIT

'use strict';
const net = require('node:net');
const http = require('node:http');
const dns = require('node:dns').promises;
const os = require('node:os');

// Resolve each CONNECT once, then open a socket to the vetted IPv4 literal.
// Keep TLS verification in the browser, without decrypting browser traffic.
const reserved = new net.BlockList();
for (const subnet of [
  '0.0.0.0/8',
  '10.0.0.0/8',
  '100.64.0.0/10',
  '127.0.0.0/8',
  '169.254.0.0/16',
  '172.16.0.0/12',
  '192.0.0.0/24',
  '192.0.2.0/24',
  '192.88.99.0/24',
  '192.168.0.0/16',
  '198.18.0.0/15',
  '198.51.100.0/24',
  '203.0.113.0/24',
  '224.0.0.0/4',
  '240.0.0.0/4',
]) {
  const [addr, bits] = subnet.split('/');
  reserved.addSubnet(addr, Number(bits));
}
reserved.addAddress('168.63.129.16');
if (process.platform === 'win32')
  for (const row of Object.values(os.networkInterfaces()).flat()) {
    if (row.family === 'IPv4') reserved.addAddress(row.address);
  }
const publicIP = (address) => net.isIPv4(address) && !reserved.check(address);

function domain(host) {
  return (
    host.length <= 253 &&
    !net.isIP(host) &&
    /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]*$/i.test(host) &&
    !/\.(?:localhost|local|internal|lan|home|intranet|onion|invalid|test|arpa)$/i.test(host)
  );
}

function publicUrl(value) {
  try {
    if (
      typeof value !== 'string' ||
      value.length > 1000 ||
      !/^https:\/\//i.test(value) ||
      /[\s\\]/.test(value)
    )
      return false;
    const u = new URL(value);
    return !u.username && !u.password && !u.port && domain(u.hostname);
  } catch {
    return false;
  }
}

async function startProxy() {
  const sockets = new Set();
  const attach = (socket) => {
    sockets.add(socket);
    socket.on('error', () => socket.destroy());
    socket.on('close', () => sockets.delete(socket));
    socket.setTimeout(45000, () => socket.destroy());
  };
  const server = http.createServer((req, res) => res.writeHead(403).end());
  server.on('connection', attach);
  server.on('connect', async (req, client, head) => {
    const refuse = () => client.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
    const host = req.url.match(/^([^:]+):443$/)?.[1];
    if (!host || !domain(host)) return refuse();
    try {
      const addresses = await dns.lookup(host, { family: 4, all: true });
      if (client.destroyed) return;
      if (!addresses.length || !addresses.every((a) => publicIP(a.address))) return refuse();
      const remote = net.connect({ host: addresses[0].address, port: 443, family: 4 });
      attach(remote);
      remote.once('close', () => client.destroy());
      client.once('close', () => remote.destroy());
      remote.once('connect', () => {
        client.write('HTTP/1.1 200 Connection Established\r\n\r\n');
        if (head.length) remote.write(head);
        remote.pipe(client).pipe(remote);
      });
    } catch {
      refuse();
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  return {
    server: 'http://127.0.0.1:' + server.address().port,
    close: async () => {
      for (const s of sockets) s.destroy();
      await new Promise((resolve) => server.close(resolve));
    },
  };
}
module.exports = { startProxy, publicUrl, publicIP };
