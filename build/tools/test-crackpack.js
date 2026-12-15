// tools/test-crackpack.js — headless verification of crackpack.js
const fs = require('fs');
const vm = require('vm');
const crypto = require('crypto');
// restructured layout: resolve project paths from this file's location
try{ process.chdir(require('path').join(__dirname, '..', '..', 'app')); }catch(e){}


const ctx = { window:{}, navigator:{hardwareConcurrency:8},
  localStorage:{_m:{},getItem(k){return this._m[k]??null;},setItem(k,v){this._m[k]=String(v);},removeItem(k){delete this._m[k];}},
  document:{querySelector:()=>null,querySelectorAll:()=>({length:0}),createElement:()=>({style:{}}),documentElement:{dataset:{}},title:''},
  fetch:async()=>{throw new Error('offline');},
  console,Math,Date,JSON,RegExp,Array,Object,String,Number,Set,Map,Promise,
  AbortController:class{constructor(){this.signal={}}abort(){}},
  setTimeout,clearTimeout,TextEncoder,TextDecoder,escape,unescape,
  crypto:{ subtle: crypto.webcrypto.subtle, getRandomValues: a => crypto.randomFillSync(a) },
  performance: require('perf_hooks').performance, addEventListener:()=>{} };
Object.defineProperty(ctx,'NX',{get(){return ctx.window.NX;},set(v){ctx.window.NX=v;},configurable:true});
vm.createContext(ctx);
const load=f=>vm.runInContext(fs.readFileSync('js/'+f,'utf8'),ctx,{filename:f});
for(const f of ['fs.js','common.js','cmds.js','kali-pack.js','crackpack.js']){
  try{ load(f); }catch(e){ console.log(`${f} eval err:`, e.message); process.exit(1); }
}
ctx.NX.FS.load();

const sess = { cwd:'/root', aliases:{}, env:{} };
const mkIO = () => { const out=[]; const io={out,
  print(t){ if(t!=null) out.push(String(t).replace(/<[^>]+>/g,'')); }, html(){},
  err(t){ out.push('ERR: '+String(t).replace(/<[^>]+>/g,'')); },
  warn(t){ out.push(String(t)); }, ok(t){ out.push(String(t)); },
  dim(t){ out.push(String(t).replace(/<[^>]+>/g,'')); },
  clear(){}, cwd(){ return '/root'; }, in:'' };
  return io; };
const run = (name, args, input) => { const io = mkIO(); if(input !== undefined) io.in = input;
  return Promise.resolve(ctx.NX.cmds[name].r(io, args, '', sess)).then(r => ({ io, r })); };

(async () => {
  /* ---- 1. MD5 & SHA-256 correctness vs node:crypto ---- */
  const vectors = ['', 'a', 'abc', 'toor', 'The quick brown fox jumps over the lazy dog',
    'password1', 'ünïcödé-µ', 'x'.repeat(1000)];
  let md5ok = 0, shaok = 0;
  for(const v of vectors){
    const want = crypto.createHash('md5').update(v, 'utf8').digest('hex');
    const got = ctx.NX.crackEngine.MD5(v);
    if(got !== want){ console.log('MD5 MISMATCH:', JSON.stringify(v), 'got', got, 'want', want); process.exit(1); }
    md5ok++;
    const want256 = crypto.createHash('sha256').update(v, 'utf8').digest('hex');
    const got256 = ctx.NX.crackEngine.SHA256(v);
    if(got256 !== want256){ console.log('SHA256 MISMATCH:', JSON.stringify(v), 'got', got256, 'want', want256); process.exit(1); }
    shaok++;
  }
  console.log(`MD5 vectors: ${md5ok}/${vectors.length} match node:crypto`);
  console.log(`SHA256 vectors: ${shaok}/${vectors.length} match node:crypto`);

  /* ---- 2. crack: plain dictionary hits 'toor' (builtin list) ---- */
  const md5toor = crypto.createHash('md5').update('toor').digest('hex');
  let res = await run('crack', [md5toor]);
  console.log('crack md5(toor):', res.io.out.join(' | ').slice(0, 400));

  /* ---- 3. crack: rules ON hits 'Password2024' style mutation ---- */
  const t = 'pentest2024';
  const sha256t = crypto.createHash('sha256').update(t).digest('hex');
  res = await run('crack', [sha256t, '--algo', 'sha256', '--rules']);
  const joined = res.io.out.join(' | ');
  console.log('crack sha256(pentest2024) rules:', joined.includes(t) ? 'CRACKED OK' : 'MISS', '→', joined.slice(0, 300));

  /* ---- 4. crack: hash FILE with multiple hashes + wordlist file ---- */
  const wl = ['hunter2','fallback','secret!123','letmein99'];
  ctx.NX.FS.writeFile('/root/wl.txt', wl.join('\n') + '\n', '/root');
  const hashes = [
    crypto.createHash('md5').update('hunter2').digest('hex'),
    crypto.createHash('sha1').update('letmein99').digest('hex'),
  ].join('\n');
  ctx.NX.FS.writeFile('/root/hashlist.txt', hashes + '\n', '/root');
  res = await run('crack', ['/root/hashlist.txt', '--file', '/root/wl.txt']);
  const out4 = res.io.out.join(' | ');
  console.log('crack hashfile+wl:', out4.slice(0, 500));

  /* ---- 5. crunch ---- */
  res = await run('crunch', ['1', '2', 'ab']);
  console.log('crunch 1-2 ab:', JSON.stringify(res.r.out.split('\n').slice(0, 8)));
  res = await run('crunch', ['2', '2', '0123456789']);
  console.log('crunch 2-digit count:', res.r.out.trim().split('\n').length, '(expect 100)');
  res = await run('crunch', ['3', '3', 'abc', '-t', 'a@b']);
  console.log('crunch pattern a@b (a?b):', JSON.stringify(res.r.out.trim().split('\n')));

  /* ---- 6. maskprocessor ---- */
  res = await run('mp', ['?d?d']);
  console.log('mp ?d?d count:', res.r.out.trim().split('\n').length, '(expect 100)');
  res = await run('mp', ['?u?l', '--increment']);
  const inc = res.r.out.trim().split('\n');
  console.log('mp ?u?l increment: first 4 =', JSON.stringify(inc.slice(0,4)), ' total', inc.length, '(expect 26+676=702)');

  /* ---- 7. cupp ---- */
  res = await run('cupp', ['--name','John','--pet','Rex','--year','1991']);
  const c7 = res.r.out.trim().split('\n');
  console.log('cupp count:', c7.length, ' has john1991:', c7.includes('john1991'));

  /* ---- 8. speed sanity: 50k md5 sync ---- */
  const t0 = Date.now();
  for(let i = 0; i < 50000; i++) ctx.NX.crackEngine.MD5('candidate-' + i);
  const dt = Date.now() - t0;
  console.log(`pure-JS MD5 speed: ${Math.round(50000 / (dt / 1000))} H/s in browser-class JS`);

  console.log('\nCRACKPACK TEST DONE');
})().catch(e => { console.error('TEST THROW:', e); process.exit(1); });
