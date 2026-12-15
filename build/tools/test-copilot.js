// tools/test-copilot.js — headless verification of wc fix, mask crack, copilot, qsreplace
const fs = require('fs');
const vm = require('vm');
const crypto = require('crypto');
const ctx = { window:{}, navigator:{hardwareConcurrency:8},
  localStorage:{_m:{},getItem:()=>null,setItem:()=>{},removeItem:()=>{}},
  document:{querySelector:()=>null,querySelectorAll:()=>({length:0}),createElement:()=>({style:{}}),documentElement:{dataset:{}},title:'',body:{appendChild(){},remove(){}}},
  fetch:async()=>{throw 0},console,Math,Date,JSON,RegExp,Array,Object,String,Number,Set,Map,Promise,URL,URLSearchParams,
  setTimeout,clearTimeout,TextEncoder,TextDecoder,escape,unescape,
  crypto:{subtle:crypto.webcrypto.subtle,getRandomValues:a=>crypto.randomFillSync(a)},
  performance:require('perf_hooks').performance,addEventListener:()=>{} };
// restructured layout: resolve project paths from this file's location
try{ process.chdir(require('path').join(__dirname, '..', '..', 'app')); }catch(e){}

Object.defineProperty(ctx,'NX',{get(){return ctx.window.NX},set(v){ctx.window.NX=v},configurable:true});
vm.createContext(ctx);
for(const f of ['fs.js','common.js','cmds.js','kali-pack.js','crackpack.js','copilot.js'])
  vm.runInContext(fs.readFileSync('js/'+f,'utf8'),ctx,{filename:f});
ctx.NX.FS.load();
const sess = { cwd:'/root', aliases:{}, env:{} };
const mkIO = () => { const out=[]; const io={out,
  print(t){ if(t!=null) out.push(String(t).replace(/<[^>]+>/g,'')); }, html(){},
  err(t){ out.push('ERR: '+String(t).replace(/<[^>]+>/g,'')); },
  warn(t){ out.push('W: '+String(t).replace(/<[^>]+>/g,'')); },
  ok(t){ out.push(String(t)); }, dim(t){ out.push(String(t).replace(/<[^>]+>/g,'')); },
  clear(){}, cwd(){ return '/root'; }, in:'' };
  return io; };
const run = (name, args, input) => { const io = mkIO(); if(input !== undefined) io.in = input;
  return Promise.resolve(ctx.NX.cmds[name].r(io, args, '', sess)).then(r => ({ io, r })); };

(async () => {
  let pass = 0, fail = 0;
  const check = (name, cond, extra) => { if(cond){ pass++; console.log('OK  ' + name); } else { fail++; console.log('FAIL ' + name + (extra ? ' — ' + extra : '')); } };

  /* 1. wc POSIX semantics */
  let r = await run('wc', [], 'one\ntwo\n');         // 2 lines (trailing \n not an extra line)
  check('wc "one\\ntwo\\n" → 2 2 8', r.r.out.trim() === '2 2 8', r.r.out);
  r = await run('wc', [], 'one\ntwo');               // no trailing newline → still 2 lines
  check('wc "one\\ntwo" → 2 2 7', r.r.out.trim() === '2 2 7', r.r.out);
  r = await run('wc', ['-l'], 'a\nb\nc\n');
  check('wc -l → 3', r.r.out.trim() === '3', r.r.out);
  r = await run('wc', ['-w'], 'a b  c\n');
  check('wc -w → 3', r.r.out.trim() === '3', r.r.out);
  r = await run('wc', ['-c'], 'héllo\n');            // é = 2 bytes
  check('wc -c bytes → 7', r.r.out.trim() === '7', r.r.out);
  ctx.NX.FS.writeFile('/root/lines.txt', 'x\ny\nz', '/root');
  r = await run('wc', ['/root/lines.txt']);
  check('wc file → 3 3 5', r.r.out.trim() === '3 3 5', r.r.out);

  /* 2. crack mask modes */
  const want = crypto.createHash('md5').update('Pass2024').digest('hex'); // ?u?l?l?l?d?d?d?d space is big; use smaller
  r = await run('crack', [want, '--mask', '?u?l?l?d?d']);
  const joined = r.io.out.join(' | ');
  const bruteHit = joined.includes('CRACKED') && /→/.test(joined);
  // ?u?l?l?d?d = 26*26*26*100 = 1.7576M candidates ≥ includes all 3-letter+2-digit; 'Pass2024' is 8 chars so NOT in this mask; instead test a mask that contains target
  const want2 = crypto.createHash('md5').update('Ab12').digest('hex');
  r = await run('crack', [want2, '--mask', '?u?l?d?d']);
  check('crack --mask ?u?l?d?d cracks Ab12', r.io.out.join('|').includes('CRACKED'), r.io.out.join('|').slice(-200));
  // hybrid -a 6: wordlist × mask
  ctx.NX.FS.writeFile('/root/hy.txt', 'p@ss\nhunter\n', '/root');
  const want3 = crypto.createHash('md5').update('p@ss99').digest('hex');
  r = await run('crack', [want3, '--file', '/root/hy.txt', '--mask', '?d?d']);
  check('crack hybrid (file × mask) cracks p@ss99', r.io.out.join('|').includes('CRACKED'), r.io.out.join('|').slice(-200));
  r = await run('crack', [crypto.createHash('md5').update('x').digest('hex'), '--mask', '?a?a?a?a?a?a?a?a?a?a?a']); // too long
  check('mask >10 slots rejected honestly', r.io.out.join('|').includes('honesty cap'), r.io.out.join('|'));

  /* 3. copilot */
  r = await run('ai', ['crack this md5 hash please']);
  check('ai: hash intent → crack', /crack/.test(r.r.out), r.r.out.slice(0, 200));
  r = await run('ai', ['find subdomains of example.com']);
  check('ai: subdomain intent', /nexintel|nxmap|dig/.test(r.r.out), r.r.out.slice(0, 200));
  r = await run('ai', ['scan ports of 10.0.0.7']);
  check('ai: port intent → nxmap', /nxmap/.test(r.r.out), r.r.out.slice(0, 200));
  r = await run('ai', ['generate a wordlist for me']);
  check('ai: wordlist intent → crunch', /crunch|cupp|mp/.test(r.r.out), r.r.out.slice(0, 200));
  r = await run('ai', ['grobnorkle the fizzbin']);
  check('ai: garbage → honest no-match or fuzzy', r.io.out.join('|').length > 0);
  r = await run('ollama', ['crack a password hash']);
  check('ollama → honest note + copilot mapping', /ai|intent|offline/i.test(r.io.out.join('|')), r.io.out.join('|').slice(0, 160));
  const sug = ctx.NX.copilot.suggest('help me crawl this website');
  check('NX.copilot.suggest API returns ranked list', Array.isArray(sug) && sug.length && sug[0].cmd === 'katana', JSON.stringify(sug.slice(0,2)));

  /* 4. qsreplace */
  r = await run('qsreplace', ['FUZZ'], 'https://x.com/a?id=1&page=2\nhttp://y.z/?q=abc');
  check('qsreplace replaces all values', r.r.out.trim().split('\n').join('|') === 'https://x.com/a?id=FUZZ&page=FUZZ|http://y.z/?q=FUZZ', r.r.out);

  /* 5. kali registry counts + new tools visible */
  const C2 = ctx.NX.cmds;
  check('qsreplace registered', !!C2['qsreplace']);
  check('rustscan registered', !!C2['rustscan']);
  check('katana registered', !!C2['katana']);
  check('dalfox registered', !!C2['dalfox']);
  check('snaffler-ng in registry', !!(ctx.NX.kaliTools['snaffler-ng']));
  check('sdrangel in registry', !!(ctx.NX.kaliTools['sdrangel']));

  console.log(`\nCOPILOT/BATCH TEST: ${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('THROW', e); process.exit(1); });
