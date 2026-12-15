// tools/test-sysinfo.js — headless verification of the stats round:
//   1. NX.sysStats + batt/memstat/mem/nproc/sensors/sysinfo (real-API tier, stubbed navigator)
//   2. Kali parity sweep commands: olefile/olevba, readpe, ssdeep, maskgen/statsgen/policygen,
//      rsmangler, bopscrk, uro, urlcrazy, netmask, apache-users (graceful offline), nuclei (graceful offline)
//   3. FULL parity: every name from tools/tmp-kalinames.txt registered in NX.kaliTools ∪ NX.cmds
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const perf = require('perf_hooks').performance;
// restructured layout: resolve project paths from this file's location
try{ process.chdir(require('path').join(__dirname, '..', '..', 'app')); }catch(e){}


const mem = { usedJSHeapSize: 37.5 * 1048576, totalJSHeapSize: 64 * 1048576, jsHeapSizeLimit: 2048 * 1048576 };
const battery = { level: 0.87, charging: true, chargingTime: 3600, dischargingTime: Infinity, addEventListener(){} };

const ctx = {
  window:{}, console, Math, Date, JSON, RegExp, Array, Object, String, Number, Set, Map, Promise,
  URL, URLSearchParams, Uint8Array, ArrayBuffer, DataView, TextEncoder, TextDecoder, escape, unescape,
  Intl, atob: s => Buffer.from(s, 'base64').toString('binary'), btoa: s => Buffer.from(s, 'binary').toString('base64'),
  setTimeout, clearTimeout, addEventListener:()=>{}, requestAnimationFrame:()=>{},
  screen:{ width:1920, height:1080 },
  navigator:{
    hardwareConcurrency: 12, deviceMemory: 16, maxTouchPoints: 0, language: 'en-US', onLine: true,
    platform: 'Win32', vendor: 'Google Inc.',
    userAgentData:{ brands:[{brand:'Chromium'},{brand:'Google Chrome'}] },
    connection:{ effectiveType:'4g', downlink: 10, rtt: 50 },
    getBattery: async () => battery,
    storage:{ estimate: async () => ({ usage: 50 * 1048576, quota: 2048 * 1048576 }) },
  },
  performance:{ now: () => perf.now(), memory: mem },
  localStorage:{ _m:{}, getItem(){ return this._m[k => null]; }, setItem(){}, removeItem(){} },
  fetch: async () => { throw new Error('offline (headless test)'); },
  document:{ querySelector:()=>null, querySelectorAll:()=>({length:0}), createElement:()=>({style:{},addEventListener(){},classList:{add(){},remove(){}}}), documentElement:{dataset:{}}, title:'', body:{appendChild(){},remove(){}} },
  crypto:{ subtle: crypto.webcrypto.subtle, getRandomValues: a => crypto.randomFillSync(a) },
};
ctx.localStorage.getItem = k => ctx.localStorage._m[k] || null;
ctx.localStorage.setItem = (k, v) => { ctx.localStorage._m[k] = String(v); };
Object.defineProperty(ctx, 'NX', { get(){ return ctx.window.NX; }, set(v){ ctx.window.NX = v; }, configurable: true });
vm.createContext(ctx);
for(const f of ['fs.js','common.js','cmds.js','kali-pack.js','crackpack.js','copilot.js','pwlists.js','protopack.js'])
  vm.runInContext(fs.readFileSync('js/' + f, 'utf8'), ctx, { filename: f });
ctx.NX.FS.load();

const sess = { cwd: '/root', aliases: {}, env: {} };
const mkIO = () => { const out = []; const io = { out,
  print(t){ if(t != null) out.push(String(t).replace(/<[^>]+>/g, '')); }, html(){},
  err(t){ out.push('ERR: ' + String(t).replace(/<[^>]+>/g, '')); },
  warn(t){ out.push('W: ' + String(t).replace(/<[^>]+>/g, '')); },
  ok(t){ out.push(String(t).replace(/<[^>]+>/g, '')); }, dim(t){ out.push(String(t).replace(/<[^>]+>/g, '')); },
  clear(){}, cwd(){ return '/root'; }, in: '' };
  return io; };
const run = (name, args, input) => { const io = mkIO(); if(input !== undefined) io.in = input;
  return Promise.resolve(ctx.NX.cmds[name].r(io, args, '', sess)).then(r => ({ io, r })); };

(async () => {
  let pass = 0, fail = 0;
  const check = (name, cond, extra) => { if(cond){ pass++; console.log('OK   ' + name); }
    else { fail++; console.log('FAIL ' + name + (extra ? ' — ' + String(extra).slice(0, 300) : '')); } };

  /* ---------- 1. stats commands ---------- */
  let r = await run('batt');
  let o = r.io.out.join('\n');
  check('batt shows real level 87%', o.includes('87%') && o.includes('⚡ charging'), o);
  check('batt names the real API', o.includes('navigator.getBattery'), o);

  r = await run('memstat');
  o = r.io.out.join('\n');
  check('memstat heap used ~37.5 MB', o.includes('37.5 MB'), o);
  check('memstat device RAM 16 GB', o.includes('16 GB'), o);
  check('memstat site quota (storage.estimate)', o.includes('2.0 GB') || o.includes('2048'), o);

  r = await run('mem');
  check('mem alias of memstat', r.io.out.join('\n').includes('heap used'), r.io.out.join('\n'));

  r = await run('nproc');
  o = r.io.out.join('\n');
  check('nproc prints 12', o.trim().startsWith('12'), o);

  r = await run('sensors');
  o = r.io.out.join('\n');
  check('sensors honest: no thermal API claimed', o.includes('no thermal sensors'), o);
  check('sensors shows real rows (battery + threads)', o.includes('87%') && o.includes('12'), o);

  r = await run('sysinfo');
  o = r.io.out.join('\n');
  check('sysinfo platform Win32', o.includes('Win32'), o);
  check('sysinfo battery row', o.includes('charging'), o);
  check('sysinfo network type 4g', o.includes('4g'), o);
  check('sysinfo timezone present', !!Intl.DateTimeFormat().resolvedOptions().timeZone ? o.includes('/') : true, o);
  check('sysinfo storage quota row', o.includes('site quota'), o);

  /* hidden-API honesty: no getBattery, no memory */
  const nav2 = { hardwareConcurrency: 8 };
  const ctxSave = ctx.navigator, perfSave = ctx.performance;
  ctx.navigator = nav2; ctx.performance = { now: () => perf.now() };
  r = await run('batt');
  o = r.io.out.join('\n');
  check('batt hidden → honest "not exposed"', o.includes('not exposed') && !/\d+%/.test(o), o);
  r = await run('memstat');
  o = r.io.out.join('\n');
  check('memstat hidden → honest note', o.includes('not exposed'), o);
  ctx.navigator = ctxSave; ctx.performance = perfSave;

  /* ---------- 2. parity-sweep real commands ---------- */
  ctx.NX.FS.writeFile('/root/wl.txt', 'P@ss123\nPassword123\nadmin\nAdmin\nroot2020\nqwerty\n', '/root');
  r = await run('maskgen', ['-f', '/root/wl.txt']);
  o = r.io.out.join('\n');
  check('maskgen counts 6 → 6 masks', o.includes('6 passwords') && o.includes('6 distinct'), o);
  check('maskgen top mask ?u?s?l?l?d?d?d (P@ss123)', o.includes('?u?s?l?l?d?d?d'), o);

  r = await run('statsgen', ['-f', '/root/wl.txt']);
  o = r.io.out.join('\n');
  check('statsgen lengths + charsets', o.includes('lengths:') && o.includes('charsets:'), o);

  r = await run('policygen', ['-f', '/root/wl.txt']);
  o = r.io.out.join('\n');
  check('policygen hashcat proposal', o.includes('hashcat -a 3 --increment'), o);

  r = await run('rsmangler', [], 'acme\n');
  o = r.io.out.join('\n');
  check('rsmangler produces year+mangled candidates', o.includes('Acme1990') || o.includes('acme1990'), o);

  r = await run('bopscrk', [], 'corp\nceo\n');
  o = r.io.out.join('\n');
  check('bopscrk combines clues', o.includes('corpceo') || o.includes('CorpCeo') || o.includes('corp_ceo'), o);

  const urls = 'https://t/x?a=1&b=2\nhttps://t/x?b=2&a=1\nhttps://t/x?a=99&b=2\nhttps://t/y\n';
  r = await run('uro', [], urls);
  o = r.io.out.join('\n');
  check('uro dedupes by param KEYS (4 → 2)', o.includes('4 → 2'), o);

  r = await run('urlcrazy', ['example.com']);
  o = r.io.out.join('\n');
  check('urlcrazy generates typos incl. omission', o.includes('examle.com') || o.includes('exampe.com') || o.includes('exaple.com'), o);

  r = await run('netmask', ['10.0.0.0/8']);
  o = r.io.out.join('\n');
  check('netmask /8 math', o.includes('255.0.0.0') && o.includes('10.255.255.255') && o.includes('16,777,214'), o);
  r = await run('netmask', ['192.168.1.5-192.168.1.10']);
  o = r.io.out.join('\n');
  check('netmask range summarize', o.includes('192.168.1.5/32') && o.includes('192.168.1.6/31') && o.includes('192.168.1.8/31') && o.includes('192.168.1.10/32'), o);

  r = await run('apache-users', ['http://target.invalid']);
  o = r.io.out.join('\n');
  check('apache-users graceful offline (honest W line)', r.io.out.some(l => l.startsWith('W:')), o);

  r = await run('nuclei', ['http://target.invalid']);
  o = r.io.out.join('\n');
  check('nuclei graceful offline → 0 findings', o.includes('0 finding'), o);

  r = await run('gitxray', ['someuser']);
  o = r.io.out.join('\n');
  check('gitxray graceful offline', r.io.out.some(l => l.startsWith('W:')), o);

  /* ssdeep on two similar + one different blob */
  const blobA = ('The quick brown fox jumps over the lazy dog. '.repeat(50));
  const blobB = ('The quick brown fox jumps over the lazy dog! '.repeat(50));
  ctx.NX.FS.writeFile('/root/a.bin', blobA, '/root');
  ctx.NX.FS.writeFile('/root/b.bin', blobB, '/root');
  ctx.NX.FS.writeFile('/root/c.bin', crypto.randomBytes(600).toString('binary'), '/root');
  r = await run('ssdeep', ['/root/a.bin']); o = r.io.out.join('\n');
  check('ssdeep emits blocksize:hash:hash triple', /\d+:[\w+/]+:[\w+/]+/.test(o), o);

  /* ---------- 3. synthetic PE → readpe ---------- */
  const PE = Buffer.alloc(0x800);
  PE.write('MZ', 0, 'latin1');
  const peOff = 192;
  PE.writeUInt32LE(peOff, 0x3C);
  PE.write('PE\0\0', peOff, 'latin1');
  PE.writeUInt16LE(0x8664, peOff + 4);      // AMD64
  PE.writeUInt16LE(2, peOff + 6);           // 2 sections
  PE.writeUInt32LE(1700000000, peOff + 8);  // timestamp
  PE.writeUInt16LE(240, peOff + 20);        // optional header size
  const opt = peOff + 24;
  PE.writeUInt16LE(0x10B, opt);             // PE32 magic... but machine AMD64? keep 32-bit for simpler thunks
  PE.writeUInt32LE(0x1000, opt + 16);       // entry RVA
  PE.writeUInt32LE(0x400000, opt + 28);     // image base
  PE.writeUInt16LE(3, opt + 68);            // console
  PE.writeUInt32LE(16, opt + 92);           // 16 data dirs
  PE.writeUInt32LE(0x2000, opt + 96 + 8);   // import dir VA
  PE.writeUInt32LE(0x100, opt + 96 + 12);
  const secOff = opt + 240;
  const wsec = (i, name, vsize, vaddr, rsize, rptr, chr) => {
    const o = secOff + i * 40; const nm = Buffer.from(name.padEnd(8, '\0'), 'latin1');
    nm.copy(PE, o); PE.writeUInt32LE(vsize, o + 8); PE.writeUInt32LE(vaddr, o + 12);
    PE.writeUInt32LE(rsize, o + 16); PE.writeUInt32LE(rptr, o + 20); PE.writeUInt32LE(chr, o + 36);
  };
  wsec(0, '.text', 0x1000, 0x1000, 0x200, 0x400, 0x60000020);
  wsec(1, '.idata', 0x100, 0x2000, 0x200, 0x600, 0xC0000040);
  /* import descriptors at file 0x600 (RVA 0x2000): OFT@+0, TimeDate@+4, FwdChain@+8, Name@+12, FirstThunk@+16 */
  PE.writeUInt32LE(0x2018, 0x600);          // OriginalFirstThunk RVA
  PE.writeUInt32LE(0, 0x604); PE.writeUInt32LE(0, 0x608);
  PE.writeUInt32LE(0x2020, 0x60C);          // Name RVA
  PE.writeUInt32LE(0x2050, 0x610);          // FirstThunk RVA
  /* name "kernel32.dll" at RVA 0x2020 → file 0x620 */
  Buffer.from('kernel32.dll\0', 'latin1').copy(PE, 0x620);
  /* thunk at RVA 0x2018 → file 0x618: RVA 0x2030 → Hint/Name at 0x2030 → file 0x630 */
  PE.writeUInt32LE(0x2030, 0x618);          // thunk[0]
  PE.writeUInt32LE(0, 0x61C);               // terminator
  PE.writeUInt16LE(0, 0x630);               // hint
  Buffer.from('CreateFileA\0', 'latin1').copy(PE, 0x632);
  ctx.NX.FS.writeFile('/root/test.exe', PE.toString('latin1'), '/root');
  r = await run('readpe', ['/root/test.exe']);
  o = r.io.out.join('\n');
  check('readpe machine AMD64', o.includes('AMD64'), o);
  check('readpe PE32 + console subsystem', o.includes('PE32') && o.includes('console'), o);
  check('readpe sections .text/.idata', o.includes('.text') && o.includes('.idata'), o);
  check('readpe imports kernel32.dll → CreateFileA', o.includes('kernel32.dll') && o.includes('CreateFileA'), o);
  check('readpe compile timestamp printed', o.includes('2023-11'), o);

  /* ---------- 4. synthetic CFB → olefile + olevba ---------- */
  const SSZ = 512;
  const src = 'Attribute VB_Name = "Mod1"\r\nSub AutoOpen()\r\n  Shell "calc.exe"\r\n  CreateObject("WScript.Shell")\r\nEnd Sub\r\n';
  const srcB = Buffer.from(src, 'latin1');
  const mod = Buffer.alloc(SSZ);
  mod[0] = 1; // container signature
  mod.writeUInt16LE(0x3000 | (srcB.length - 1), 1); // uncompressed chunk header (flag=0)
  srcB.copy(mod, 3);
  for(let i = 3 + srcB.length; i < SSZ; i++) mod[i] = 0xFF; // padding → invalid chunk header stops decompress
  const dir = Buffer.alloc(SSZ);
  const wentry = (i, name, type, start, size, left, right, child) => {
    const o = i * 128; const nm = Buffer.from(name + '\0', 'utf16le');
    nm.copy(dir, o);
    dir.writeUInt16LE(nm.length, o + 64);   // length INCLUDES the UTF-16 NUL
    dir[o + 66] = type;
    dir.writeUInt32LE(left, o + 68); dir.writeUInt32LE(right, o + 72); dir.writeUInt32LE(child, o + 76);
    dir.writeUInt32LE(start, o + 116); dir.writeUInt32LE(size, o + 120);
  };
  wentry(0, 'Root Entry', 5, 0xFFFFFFFE, 0, 0xFFFFFFFF, 0xFFFFFFFF, 1);
  wentry(1, 'VBA', 1, 0xFFFFFFFE, 0, 0xFFFFFFFF, 0xFFFFFFFF, 2);
  wentry(2, 'ThisDocument', 2, 3, SSZ, 0xFFFFFFFF, 0xFFFFFFFF, 0xFFFFFFFF);
  const fat = Buffer.alloc(SSZ);
  /* sector map: 0=FAT, 1=dir, 2=unused, 3=module stream */
  fat.writeUInt32LE(0xFFFFFFFC, 0 * 4);  // sector 0 = the FAT itself
  fat.writeUInt32LE(0xFFFFFFFE, 1 * 4);  // sector 1 = dir (single)
  fat.writeUInt32LE(0xFFFFFFFE, 2 * 4);  // sector 2 = unused
  fat.writeUInt32LE(0xFFFFFFFE, 3 * 4);  // sector 3 = module stream (single)
  for(let i = 4; i < SSZ / 4; i++) fat.writeUInt32LE(0xFFFFFFFF, i * 4);
  const hdr = Buffer.alloc(SSZ);
  [0xD0,0xCF,0x11,0xE0,0xA1,0xB1,0x1A,0xE1].forEach((b, i) => hdr[i] = b);
  hdr.writeUInt16LE(9, 30);            // 512-byte sectors
  hdr.writeUInt32LE(1, 44);            // 1 FAT sector
  hdr.writeUInt32LE(1, 48);            // directory at sector 1
  hdr.writeUInt32LE(512, 56);          // mini cutoff 512 → module stream uses the regular FAT
  hdr.writeUInt32LE(0xFFFFFFFE, 60);   // no mini FAT
  hdr.writeUInt32LE(0, 64);
  hdr.writeUInt32LE(0xFFFFFFFE, 68);   // no DIFAT chain
  hdr.writeUInt32LE(0, 72);
  hdr.writeUInt32LE(0, 76);            // DIFAT[0] = sector 0 holds the FAT
  const out = Buffer.concat([hdr, fat, dir, Buffer.alloc(SSZ), mod]);
  ctx.NX.FS.writeFile('/root/macro.doc', out.toString('latin1'), '/root');
  r = await run('olefile', ['/root/macro.doc']);
  o = r.io.out.join('\n');
  check('olefile real CFB parse → VBA storage + stream', o.includes('VBA') && o.includes('ThisDocument'), o);
  r = await run('olevba', ['/root/macro.doc']);
  o = r.io.out.join('\n');
  check('olevba extracts module source', o.includes('AutoOpen') && o.includes('calc.exe'), o);
  check('olevba IOC scan flags Shell + CreateObject', o.includes('Shell') && o.includes('CreateObject'), o);

  /* ---------- 5. FULL registry parity ---------- */
  const names = fs.readFileSync(path.join(__dirname,'tmp-kalinames.txt'), 'utf8').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
  const norm = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
  const have = new Set([...Object.keys(ctx.NX.cmds || {}), ...Object.keys(ctx.NX.kaliTools || {})].map(norm));
  const missing = names.filter(n => !have.has(norm(n)));
  check('kali parity: all 484 official names registered', missing.length === 0, 'missing: ' + missing.join(', '));
  console.log(`   (checked ${names.length} names, cmds=${Object.keys(ctx.NX.cmds).length})`);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(1); });
