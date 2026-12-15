// tools/test-kali-pack.js — headless smoke test for js/kali-pack.js
const fs = require('fs');
const vm = require('vm');
const path = require('path');
// restructured layout: resolve project paths from this file's location
try{ process.chdir(require('path').join(__dirname, '..', '..', 'app')); }catch(e){}


const ctx = {
  window: {}, navigator: { hardwareConcurrency: 8 },
  localStorage: { _m:{}, getItem(k){ return this._m[k] ?? null; }, setItem(k,v){ this._m[k]=String(v); }, removeItem(k){ delete this._m[k]; } },
  document: {
    querySelector: () => null, querySelectorAll: () => ({ length: 0 }),
    createElement: () => ({ style: {}, classList: { add(){}, remove(){} }, appendChild(){}, setAttribute(){} }),
    documentElement: { dataset: {} }, addEventListener: () => {}, title: '',
  },
  fetch: async () => { throw new Error('offline'); },
  console, Math, Date, JSON, RegExp, Array, Object, String, Number, Set, Map, Promise,
  AbortController: class { constructor(){ this.signal = {}; } abort(){} },
  setTimeout, clearTimeout, TextEncoder, TextDecoder, escape, unescape, crypto,
};
ctx.globalThis = ctx;
vm.createContext(ctx);
/* bare `NX` in scripts must track window.NX (fs.js re-assigns window.NX) */
Object.defineProperty(ctx, 'NX', {
  get(){ return ctx.window.NX; },
  set(v){ ctx.window.NX = v; },
  configurable: true,
});

const load = f => vm.runInContext(fs.readFileSync(path.join('js', f), 'utf8'), ctx, { filename: f });

try {
  load('fs.js');
} catch (e) { console.log('fs.js eval err (may be ok):', e.stack.slice(0,400)); }
ctx.NX = ctx.window.NX;
if (!ctx.NX.FS) { console.log('FS failed to load'); process.exit(1); }
try { load('common.js'); } catch (e) { console.log('(common.js partial:', e.message.slice(0, 100), ')'); }
ctx.NX = ctx.window.NX;

  try {
    load('cmds.js');
  } catch (e) { console.log('cmds.js eval err:', e.stack.slice(0,400)); process.exit(1); }
  ctx.NX = ctx.window.NX;
  ctx.NX.open = () => {};          /* GUI openers are no-ops headless */
  ctx.NX.ach = { unlock(){} };

const before = Object.keys(ctx.NX.cmds).length;
try {
  load('kali-pack.js');
} catch (e) { console.log('kali-pack.js eval err:', e.stack.slice(0,400)); process.exit(1); }

const after = Object.keys(ctx.NX.cmds).length;
console.log(`cmds before: ${before}  after kali-pack: ${after}  (+${after - before})`);

/* ---- run a few commands through a fake io ---- */
const mkIO = () => {
  const out = [];
  const io = {
    out,
    print(t){ if(t!=null) out.push(String(t).replace(/<[^>]+>/g,'')); },
    html(){}, err(t){ out.push('ERR: '+String(t).replace(/<[^>]+>/g,'')); },
    warn(t){ out.push('WARN: '+String(t)); }, ok(t){ out.push('OK: '+String(t)); },
    dim(t){ out.push(String(t).replace(/<[^>]+>/g,'')); },
    clear(){}, cwd(){ return '/root'; }, in: '',
  };
  return io;
};

const sess = { cwd:'/root', aliases:{}, env:{} };
const run = (name, args, input) => {
  const io = mkIO(); if(input !== undefined) io.in = input;
  const cmd = ctx.NX.cmds[name];
  if(!cmd){ console.log(`  [MISS] ${name}: not registered`); return io; }
  try { const r = cmd.r(io, args || [], '', sess); if(r && r.then) { io.out.push('(async)'); } } catch(e){ io.err('THROW: ' + e.message); }
  return io;
};

/* seed a test file */
ctx.NX.FS.load();
ctx.NX.FS.writeFile('/root/data.txt', 'alpha 1\nbeta 2\ngamma 3\nbeta 7\n', '/root');

const tests = [
  ['awk', ['$2', ''], ],
];
console.log('\n--- awk: sum column 2 ---');
console.log(run('awk', ['{s+=$2} END{print "sum="s}'], 'a 1\nb 2\nc 3\n').out.join('\n'));

console.log('--- awk: -F, NR/NF ---');
console.log(run('awk', ['-F:', '{print NR": "$1}'], 'root:x:0\ndaemon:x:1\n').out.join('\n'));

console.log('--- awk: pattern + sub ---');
console.log(run('awk', ['{sub(/a/,"A"); print}'], 'cat\nbat\n').out.join('\n'));

console.log('--- sed: s/// ---');
console.log(run('sed', ['s/beta/BETA/g'], 'beta 1\nbeta 2\n').out.join('\n'));

console.log('--- sed: address + delete ---');
console.log(run('sed', ['1d'], 'one\ntwo\nthree\n').out.join('\n'));

console.log('--- seq ---');
console.log(run('seq', ['3']).out.join('\n'));
console.log(run('seq', ['-s,', '2', '6']).out.join('\n'));

console.log('--- printf ---');
console.log(run('printf', ['%s=%05d\n', 'x', 42]).out.join('\n'));

console.log('--- column ---');
console.log(run('column', [], 'name val\nfoo 1\nbarbar 22\n').out.join('\n'));

console.log('--- cksum ---');
console.log(run('cksum', ['data.txt']).out.join('\n'));

console.log('--- od -x ---');
console.log(run('od', ['-x'], 'AB').out.join('\n'));

console.log('--- test ---');
console.log(run('test', ['-f', 'data.txt']).out.join('\n'));

console.log('--- alias ---');
run('alias', ['ll=ls -l'], '');
console.log(run('alias', []).out.join('\n'));

console.log('--- kali count ---');
console.log(run('kali', ['count']).out.join('\n'));

console.log('--- kali find sqli (first 12 lines) ---');
console.log(run('kali', ['find', 'sql']).out.slice(0, 12).join('\n'));

console.log('--- kali info mimikatz ---');
console.log(run('kali', ['info', 'mimikatz']).out.join('\n'));

console.log('--- tier x sample: airodump-ng ---');
console.log(run('airodump-ng', []).out.join('\n'));

console.log('--- tier g sample: maltego (engine osintel app) ---');
console.log(run('maltego', []).out.join('\n'));

console.log('--- tier r alias: dnsutils -> dig (offline) ---');
console.log(run('dnsutils', ['example.com']).out.join('\n'));

console.log('--- hint: typo "airodumppp" ---');
console.log(ctx.NX.kaliHint ? ctx.NX.kaliHint('airodumppp') : '(no hint fn)');

console.log('--- hint: typo "hydraa" ---');
console.log(ctx.NX.kaliHint ? ctx.NX.kaliHint('hydraa') : '(no hint fn)');

console.log('\nSMOKE TEST DONE');
