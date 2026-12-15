/* ============================================================
 * NexHigh Linux — crackpack (loaded after kali-pack.js)
 *  REAL browser-tier capabilities that were previously on the
 *  "can't do" list:
 *   1. crack      — real dictionary/rule hash cracker (pure-JS MD5
 *                   + SHA-256, SubtleCrypto SHA-1/384/512, honest H/s)
 *   2. crunch     — real wordlist generator (charset product, caps)
 *   3. mp         — real mask-based generator (maskprocessor syntax)
 *   4. cupp       — real profile-based personal wordlist builder
 *  Nothing here pretends: GPU/OPENCL is impossible, and the
 *  output says so — this is CPU-tier, measured honestly.
 * ============================================================ */
(() => {
const C = NX.cmds;
const F = () => NX.FS;
const esc = s => String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

/* ================================================================
 * REAL pure-JS MD5 (sync — needed for speed; SubtleCrypto has no MD5)
 * Paul Johnston-style core, verified against node:crypto in tests.
 * ================================================================ */
const MD5 = (() => {
  function safeAdd(x, y){ const lsw = (x & 0xFFFF) + (y & 0xFFFF); const msw = (x >> 16) + (y >> 16) + (lsw >> 16); return (msw << 16) | (lsw & 0xFFFF); }
  function bitRol(num, cnt){ return (num << cnt) | (num >>> (32 - cnt)); }
  function cmn(q, a, b, x, s, t){ return safeAdd(bitRol(safeAdd(safeAdd(a, q), safeAdd(x, t)), s), b); }
  function ff(a, b, c, d, x, s, t){ return cmn((b & c) | ((~b) & d), a, b, x, s, t); }
  function gg(a, b, c, d, x, s, t){ return cmn((b & d) | (c & ~d), a, b, x, s, t); }
  function hh(a, b, c, d, x, s, t){ return cmn(b ^ c ^ d, a, b, x, s, t); }
  function ii(a, b, c, d, x, s, t){ return cmn(c ^ (b | ~d), a, b, x, s, t); }
  /* T[i] = floor(|sin(i+1)| * 2^32) — the real RFC 1321 constant table */
  const T = (() => { const t = []; for(let i = 0; i < 64; i++) t[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296); return t; })();

  function core(x, len){
    x[len >> 5] |= 0x80 << (len % 32);
    x[(((len + 64) >>> 9) << 4) + 14] = len;
    let a = 1732584193, b = -271733879, c = -1732584194, d = 271733878;
    for(let i = 0; i < x.length; i += 16){
      const olda = a, oldb = b, oldc = c, oldd = d;
      const X = [];
      for(let j = 0; j < 16; j++) X[j] = x[i + j] | 0;
      a = ff(a,b,c,d,X[0],7,T[0]);   d = ff(d,a,b,c,X[1],12,T[1]);  c = ff(c,d,a,b,X[2],17,T[2]);  b = ff(b,c,d,a,X[3],22,T[3]);
      a = ff(a,b,c,d,X[4],7,T[4]);   d = ff(d,a,b,c,X[5],12,T[5]);  c = ff(c,d,a,b,X[6],17,T[6]);  b = ff(b,c,d,a,X[7],22,T[7]);
      a = ff(a,b,c,d,X[8],7,T[8]);   d = ff(d,a,b,c,X[9],12,T[9]);  c = ff(c,d,a,b,X[10],17,T[10]); b = ff(b,c,d,a,X[11],22,T[11]);
      a = ff(a,b,c,d,X[12],7,T[12]); d = ff(d,a,b,c,X[13],12,T[13]); c = ff(c,d,a,b,X[14],17,T[14]); b = ff(b,c,d,a,X[15],22,T[15]);
      a = gg(a,b,c,d,X[1],5,T[16]);  d = gg(d,a,b,c,X[6],9,T[17]);  c = gg(c,d,a,b,X[11],14,T[18]); b = gg(b,c,d,a,X[0],20,T[19]);
      a = gg(a,b,c,d,X[5],5,T[20]);  d = gg(d,a,b,c,X[10],9,T[21]); c = gg(c,d,a,b,X[15],14,T[22]); b = gg(b,c,d,a,X[4],20,T[23]);
      a = gg(a,b,c,d,X[9],5,T[24]);  d = gg(d,a,b,c,X[14],9,T[25]); c = gg(c,d,a,b,X[3],14,T[26]);  b = gg(b,c,d,a,X[8],20,T[27]);
      a = gg(a,b,c,d,X[13],5,T[28]); d = gg(d,a,b,c,X[2],9,T[29]);  c = gg(c,d,a,b,X[7],14,T[30]);  b = gg(b,c,d,a,X[12],20,T[31]);
      a = hh(a,b,c,d,X[5],4,T[32]);  d = hh(d,a,b,c,X[8],11,T[33]); c = hh(c,d,a,b,X[11],16,T[34]); b = hh(b,c,d,a,X[14],23,T[35]);
      a = hh(a,b,c,d,X[1],4,T[36]);  d = hh(d,a,b,c,X[4],11,T[37]); c = hh(c,d,a,b,X[7],16,T[38]);  b = hh(b,c,d,a,X[10],23,T[39]);
      a = hh(a,b,c,d,X[13],4,T[40]); d = hh(d,a,b,c,X[0],11,T[41]); c = hh(c,d,a,b,X[3],16,T[42]);  b = hh(b,c,d,a,X[6],23,T[43]);
      a = hh(a,b,c,d,X[9],4,T[44]);  d = hh(d,a,b,c,X[12],11,T[45]); c = hh(c,d,a,b,X[15],16,T[46]); b = hh(b,c,d,a,X[2],23,T[47]);
      a = ii(a,b,c,d,X[0],6,T[48]);  d = ii(d,a,b,c,X[7],10,T[49]); c = ii(c,d,a,b,X[14],15,T[50]); b = ii(b,c,d,a,X[5],21,T[51]);
      a = ii(a,b,c,d,X[12],6,T[52]); d = ii(d,a,b,c,X[3],10,T[53]); c = ii(c,d,a,b,X[10],15,T[54]); b = ii(b,c,d,a,X[1],21,T[55]);
      a = ii(a,b,c,d,X[8],6,T[56]);  d = ii(d,a,b,c,X[15],10,T[57]); c = ii(c,d,a,b,X[6],15,T[58]);  b = ii(b,c,d,a,X[13],21,T[59]);
      a = ii(a,b,c,d,X[4],6,T[60]);  d = ii(d,a,b,c,X[11],10,T[61]); c = ii(c,d,a,b,X[2],15,T[62]);  b = ii(b,c,d,a,X[9],21,T[63]);
      a = safeAdd(a, olda); b = safeAdd(b, oldb); c = safeAdd(c, oldc); d = safeAdd(d, oldd);
    }
    return [a, b, c, d];
  }

  function str2words(s){
    const n = s.length;
    const x = new Array(((n + 8) >> 6) << 4).fill(0);
    let j = 0;
    for(let i = 0; i < n; i += 4){
      x[j++] = (s.charCodeAt(i) & 0xFF) | ((s.charCodeAt(i+1) || 0) & 0xFF) << 8 |
               ((s.charCodeAt(i+2) || 0) & 0xFF) << 16 | ((s.charCodeAt(i+3) || 0) & 0xFF) << 24;
    }
    return { x, len: n * 8 };
  }
  function hex(words){
    const tab = '0123456789abcdef';
    let out = '';
    for(const w of words) for(let i = 0; i < 4; i++) out += tab[(w >> (i*8+4)) & 15] + tab[(w >> (i*8)) & 15];
    return out;
  }
  return function(str){
    const s = unescape(encodeURIComponent(str));
    const { x, len } = str2words(s);
    return hex(core(x, len));
  };
})();

/* real pure-JS SHA-256 (sync) — standard FIPS 180-4 core */
const SHA256 = (() => {
  const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  function rotr(x, n){ return (x >>> n) | (x << (32 - n)); }
  function core(bytes, len){
    const w = new Array(64);
    const H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    /* pad */
    const bitLen = len * 8;
    const padded = new Uint8Array((((len + 9) >> 6) + 1) << 6);
    padded.set(bytes.subarray(0, len));
    padded[len] = 0x80;
    const dv = new DataView(padded.buffer);
    dv.setUint32(padded.length - 4, bitLen >>> 0);
    dv.setUint32(padded.length - 8, Math.floor(bitLen / 4294967296));
    for(let off = 0; off < padded.length; off += 64){
      for(let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i*4);
      for(let i = 16; i < 64; i++){
        const s0 = rotr(w[i-15],7) ^ rotr(w[i-15],18) ^ (w[i-15] >>> 3);
        const s1 = rotr(w[i-2],17) ^ rotr(w[i-2],19) ^ (w[i-2] >>> 10);
        w[i] = (w[i-16] + s0 + w[i-7] + s1) | 0;
      }
      let [a,b,c,d,e,f,g,h] = H;
      for(let i = 0; i < 64; i++){
        const S1 = rotr(e,6) ^ rotr(e,11) ^ rotr(e,25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[i] + w[i]) | 0;
        const S0 = rotr(a,2) ^ rotr(a,13) ^ rotr(a,22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }
  return function(str){
    const bytes = new TextEncoder().encode(str);
    return core(bytes, bytes.length);
  };
})();

/* ================================================================
 * REAL rule engine — best64-lite mutations
 * ================================================================ */
const SUFFIXES = ['', '!', '123', '1234', '1', '01', '2024', '2025', '2026', '@', '#', '!!'];
const YEARS = [];
for(let y = 1990; y <= 2026; y++) YEARS.push(String(y));
const LEET = { a:'4', e:'3', i:'1', o:'0', s:'$', t:'7' };

function leetify(w){
  let changed = false, out = '';
  for(const ch of w){ const l = LEET[ch.toLowerCase()]; if(l){ changed = true; out += l; } else out += ch; }
  return changed ? out : null;
}
/* returns array of rule-applied variants (deduped against base later) */
function applyRules(w){
  const out = [];
  const push = v => { if(v != null && v !== w) out.push(v); };
  push(w[0] ? w[0].toUpperCase() + w.slice(1) : w);         /* capitalize */
  push(w.toUpperCase());
  push(w.toLowerCase());
  push([...w].reverse().join(''));                            /* reverse   */
  push(leetify(w));
  push('!' + w);
  push(w + '!');
  return out;
}
/* suffix-rule pass: base × years × digits × suffixes (bounded) */
function* ruleCandidates(word){
  for(const s of SUFFIXES) yield word + s;
  for(const y of YEARS){ yield word + y; yield word[0].toUpperCase() + word.slice(1) + y; }
  for(let d = 0; d <= 9; d++){ yield word + d; yield word + d + d; }
}
function* baseCandidates(words, useRules){
  for(const w of words){
    if(useRules){
      for(const v of applyRules(w)) yield v;
      yield* ruleCandidates(w);
    } else yield w;
  }
}

/* ================================================================
 * REAL cracker engine (exposed for the HashLab GUI too)
 * ================================================================ */
const ALGOS = {
  md5:    { pure: w => MD5(w),    len: 32 },
  sha256: { pure: w => SHA256(w), len: 64 },
  sha1:   { subtle: 'SHA-1',   len: 40 },
  sha384: { subtle: 'SHA-384', len: 96 },
  sha512: { subtle: 'SHA-512', len: 128 },
};
function looksLike(hash, algo){
  const a = ALGOS[algo];
  return a && new RegExp('^[0-9a-f]{' + a.len + '}$').test(hash.toLowerCase());
}
function autodetect(hash){
  for(const [name, a] of Object.entries(ALGOS)) if(looksLike(hash, name)) return name;
  return null;
}

async function crackRun(opts){
  /* opts: {hashes:[{algo,hash}], words:[base words], useRules, onProgress?, timeCapMs?} */
  const t0 = performance.now();
  const timeCap = opts.timeCapMs || 20000;
  const maxCands = 800000;
  const targets = new Map();
  for(const { algo, hash } of opts.hashes){
    const h = hash.toLowerCase();
    if(!targets.has(h)) targets.set(h, { algo, hash: h, plain: null });
  }
  const results = [];
  let tried = 0;
  const subtleSet = {};
  for(const [name, a] of Object.entries(ALGOS)) if(a.subtle) subtleSet[name] = new Set([...targets.values()].filter(t => t.algo === name).map(t => t.hash));
  const subtleNames = Object.keys(subtleSet);

  const enc = new TextEncoder();
  const checkPure = w => {
    for(const t of targets.values()){
      if(t.plain) continue;
      const a = ALGOS[t.algo];
      if(a.pure && a.pure(w) === t.hash){ t.plain = w; results.push({ algo: t.algo, hash: t.hash, plain: w, at: tried }); }
    }
  };
  const checkSubtle = async w => {
    for(const name of subtleNames){
      const set = subtleSet[name];
      if(!set.size) continue;
      const buf = await crypto.subtle.digest(ALGOS[name].subtle, enc.encode(w));
      const hex = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
      if(set.has(hex)){
        const t = targets.get(hex);
        if(t && !t.plain){ t.plain = w; results.push({ algo: name, hash: hex, plain: w, at: tried }); }
      }
    }
  };

  const words = opts.words;
  const useRules = !!opts.useRules;
  let lastYield = t0;
  for(const w of baseCandidates(words, useRules)){
    tried++;
    checkPure(w);
    if(subtleNames.length) await checkSubtle(w);
    if(tried % 2000 === 0){
      const now = performance.now();
      if(now - lastYield > 120){ await new Promise(r => setTimeout(r, 0)); lastYield = performance.now(); }
      if(opts.onProgress) opts.onProgress(tried, results.length, (tried / ((now - t0) / 1000)));
      if(now - t0 > timeCap || tried >= maxCands) break;
    }
    if(results.length === targets.size) break;
  }
  const elapsed = (performance.now() - t0) / 1000;
  return { results, tried, seconds: elapsed, hps: elapsed > 0 ? Math.round(tried / elapsed) : 0, exhausted: results.length < targets.size };
}
NX.crackEngine = { MD5, SHA256, ALGOS, autodetect, looksLike, applyRules, crackRun,
  builtinWords: () => {
    const base = (typeof NX_TOP_PASSWORDS !== 'undefined') ? NX_TOP_PASSWORDS.slice() : [];
    const extra = (typeof NX !== 'undefined' && Array.isArray(NX.PW_TOP1000)) ? NX.PW_TOP1000 : [];
    return base.concat(extra);
  } };

/* ================================================================
 * TERMINAL: crack
 *   crack <hash|hashfile> [--algo auto|md5|sha1|sha256|sha384|sha512]
 *         [--file wordlist.txt] [--rules] [--builtin-only]
 *         [--mask ?u?l?l?d?d] [--increment]   (hashcat -a 3 / -a 6 modes)
 * ================================================================ */
function readVfsText(io, s, path){
  const n = path && F().resolve(path, s.cwd);
  if(!n || n.t !== 'f'){ io.err('crack: cannot read ' + path); return null; }
  return n.c;
}
const linesOf = t => String(t).split('\n').map(x => x.trim()).filter(Boolean);

C['crack'] = { name:'crack', d:'REAL dictionary+rules hash cracker (CPU tier — honest, measured)', usage:'<hash|hashfile> [--algo auto] [--file wl.txt] [--rules] [--mask ?u?l?l?d?d]',
  r: async (io, a, line, s) => {
    let algo = 'auto', wlFile = null, useRules = false, targets = [], mask = null, increment = false;
    const positional = [];
    for(let i = 0; i < a.length; i++){
      const x = a[i];
      if(x === '--algo' || x === '-a'){ algo = a[++i] || 'auto'; continue; }
      if(x === '--file' || x === '-w'){ wlFile = a[++i]; continue; }
      if(x === '--rules' || x === '-r'){ useRules = true; continue; }
      if(x === '--mask' || x === '-m'){ mask = a[++i] || null; continue; }
      if(x === '--increment' || x === '-i'){ increment = true; continue; }
      if(x.startsWith('--algo=')){ algo = x.slice(7); continue; }
      if(x.startsWith('--')) continue;
      positional.push(x);
    }
    if(!positional.length) return io.err(`crack: usage crack <hash|hashfile> [--algo auto|md5|sha1|sha256|sha384|sha512] [--file wordlist] [--rules] [--mask ?u?l?l?d?d]`);

    /* hash or hash-file */
    let hashText = null;
    if(/^[0-9a-f]{32,128}$/i.test(positional[0])) hashText = positional[0];
    else { hashText = readVfsText(io, s, positional[0]); if(hashText === null) return; }
    for(const ln of linesOf(hashText)){
      const m = ln.match(/([0-9a-f]{128}|[0-9a-f]{96}|[0-9a-f]{64}|[0-9a-f]{40}|[0-9a-f]{32})/i);
      if(!m){ io.dim(`crack: skipped line (no hash): ${ln.slice(0, 50)}`); continue; }
      const h = m[1].toLowerCase();
      const alg = (algo === 'auto') ? autodetect(h) : algo;
      if(!alg){ io.err(`crack: cannot determine algo for ${h.slice(0, 16)}…`); continue; }
      targets.push({ algo: alg, hash: h });
    }
    if(!targets.length) return io.err('crack: no usable hashes found');
    const multi = targets.length > 1;

    /* candidate source:
       --mask            → mask brute force (hashcat -a 3)
       --file + --mask   → hybrid wordlist × mask (hashcat -a 6)
       plain/rules       → dictionary / best64-lite mutations */
    let sourceWords = null;
    if(mask){
      const slots = parseMask(mask);
      if(!slots.length) return io.err('crack: bad mask — classes ?u ?l ?d ?s ?a ?h ?b');
      if(slots.length > 10) return io.err('crack: mask longer than 10 slots — CPU tier honesty cap (real hashcat+GPU handles 20+)');
      const words_ = [];
      if(wlFile){
        const t = readVfsText(io, s, wlFile);
        if(t === null) return;
        words_.push(...linesOf(t).slice(0, 5000));
      } else words_.push('');
      const brute = maskGen(slots, 2000000, increment);
      const cands = [];
      outer: for(const w of words_) for(const m2 of brute){
        cands.push(w + m2);
        if(cands.length >= 2000000) break outer;
      }
      sourceWords = cands;
      io.print(`<span class="a1">crack</span> — ${targets.length} hash(es) · algo ${targets[0].algo} · mask attack ${mask}${wlFile ? ' × wordlist (hybrid -a 6)' : ' (pure -a 3)'}${increment ? ' · --increment' : ''}`);
      io.dim(`${sourceWords.length} mask candidates (honest CPU cap 2M — real hashcat+GPU does billions/s)`);
    } else {
      /* words: builtin + optional VFS wordlist(s) */
      let words = NX.crackEngine.builtinWords();
      const srcs = ['builtin ' + words.length + ' passwords'];
      if(wlFile){
        const t = readVfsText(io, s, wlFile);
        if(t === null) return;
        const wl = linesOf(t);
        words = words.concat(wl);
        srcs.push(`wordlist ${wlFile} (${wl.length} entries)`);
      }
      sourceWords = words;
      io.print(`<span class="a1">crack</span> — ${targets.length} hash(es) · algo ${targets[0].algo}${useRules ? ' · rules ON (best64-lite)' : ' · plain dictionary'}`);
      io.dim(`word sources: ${srcs.join(' + ')}`);
    }

    io.print('⏳ running… (browser CPU tier — honest: this is NOT hashcat+GPU, it is orders of magnitude slower; progress below)');
    const lastNode = (s.out && s.out.lastChild && s.out.lastChild.nodeType === 1) ? s.out.lastChild : null;
    if(lastNode) lastNode.classList.add('c-dim');
    const res = await NX.crackEngine.crackRun({
      hashes: targets, words: sourceWords, useRules: !mask && useRules,
      onProgress: (tried, found, hps) => { if(lastNode) lastNode.textContent = `  ${tried} candidates · ${found} cracked · ${hps} H/s`; },
      timeCapMs: 25000,
    });
    if(lastNode) lastNode.textContent = `  ${res.tried} candidates tested in ${res.seconds.toFixed(1)}s — average ${res.hps} H/s (real, measured)`;

    const found = new Set(res.results.map(r => r.hash));
    for(const t of targets){
      const r = res.results.find(x => x.hash === t.hash);
      if(r) io.print(`<span class="ok">✅ CRACKED</span> [${t.algo}] ${t.hash.slice(0, 16)}… → <b>${esc(r.plain)}</b>  <span class="c-dim">(candidate #${r.at})</span>`);
      else io.print(`<span class="c-warn">✗</span> [${t.algo}] ${t.hash.slice(0, 16)}…  <span class="c-dim">not cracked — try --rules for mutations, --mask ?u?l?l?d?d for brute/hybrid, or a bigger wordlist</span>`);
    }
    if(res.results.length){
      try{ NX.ach.unlock('cracker'); }catch(e){}
      try{ NX.addArtifact('hashcrack', { algo: res.results[0].algo, hash: res.results[0].hash, plain: res.results[0].plain }); }catch(e){}
    }
    return { out: res.results.map(r => `${r.hash}:${r.plain}`).join('\n') };
  } };
C['hashcat'] = C['crack']; /* hashcat → real CPU crack engine (GUI engine stays in HashLab) */

/* ================================================================
 * TERMINAL: crunch — real charset-product wordlist generator
 *   crunch MIN MAX CHARSET [-o out.txt] [-t @,%^ pattern]
 * ================================================================ */
C['crunch'] = { name:'crunch', d:'REAL wordlist generator (charset product, honest cap)', usage:'MIN MAX CHARSET [-o file] [-t @,%^pattern]',
  r: (io, a, line, s) => {
    const flags = {};
    let pattern = null;
    const positional = [];
    for(let i = 0; i < a.length; i++){
      if(a[i] === '-o'){ flags.out = a[++i]; continue; }
      if(a[i] === '-t'){ pattern = a[++i]; continue; }
      positional.push(a[i]);
    }
    const min = parseInt(positional[0], 10);
    const max = parseInt(positional[1], 10);
    const charset = positional[2] || '';
    if(!(min >= 1) || !(max >= 1) || !charset) return io.err('crunch: usage crunch MIN MAX CHARSET [-o file] [-t @,%^pattern]');
    const lo = Math.min(min, max), hi = Math.min(Math.max(min, max), 12);
    const CAP = 200000;
    const out = [];
    function emit(slots, pre){
      if(out.length >= CAP) return;
      if(!slots.length){ out.push(pre); return; }
      for(const ch of slots[0]){
        if(out.length >= CAP) return;
        emit(slots.slice(1), pre + ch);
      }
    }
    for(let n = lo; n <= hi && out.length < CAP; n++){
      if(pattern && pattern.length === n){
        /* crunch pattern: @ lower, , upper, % digit, ^ symbol, other = literal */
        emit([...pattern].map(ch => {
          if(ch === '@') return 'abcdefghijklmnopqrstuvwxyz';
          if(ch === ',') return 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
          if(ch === '%') return '0123456789';
          if(ch === '^') return '!@#$%^&*()_+-=';
          return ch; /* literal */
        }), '');
      } else {
        emit(Array(n).fill(charset), '');
      }
    }
    const truncated = out.length >= CAP;
    if(flags.out){
      F().writeFile(flags.out, out.join('\n') + '\n', s.cwd);
      io.print(`<span class="ok">crunch:</span> ${out.length} candidates → <b>${esc(flags.out)}</b>${truncated ? ' <span class="c-warn">(capped at ' + CAP + ' — real crunch keeps going; the VFS has limits)</span>' : ''}`);
      try{ NX.ach.unlock('wordlist'); }catch(e){}
    } else {
      io.print(out.slice(0, 200).join('\n'));
      if(out.length > 200) io.dim(`… ${out.length - 200} more (preview capped at 200 lines — use -o to write the full list)`);
    }
    return { out: out.join('\n') + '\n' };
  } };

/* ================================================================
 * TERMINAL: mp (maskprocessor) — real mask generator
 *   mp ?u?l?l?d [-o file] [--increment]
 * masks: ?u upper ?l lower ?d digit ?s symbol ?a all ?h hex ?b byte
 * ================================================================ */
const MASK_CLASSES = {
  l: 'abcdefghijklmnopqrstuvwxyz',
  u: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  d: '0123456789',
  s: '!@#$%^&*()_+-=',
  a: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=',
  h: '0123456789abcdef',
  b: null, /* 0..255 */
};
function parseMask(mask){
  const slots = [];
  for(let i = 0; i < mask.length; i++){
    if(mask[i] === '?' && MASK_CLASSES[mask[i+1]] !== undefined){
      const k = mask[i+1]; i++;
      slots.push(k === 'b' ? Array.from({length:256}, (_, n) => String.fromCharCode(n)) : [...MASK_CLASSES[k]]);
    } else slots.push([mask[i]]);
  }
  return slots;
}
function maskGen(slots, cap, increment){
  const out = [];
  const n = slots.length;
  const startLen = increment ? 1 : n;
  for(let L = startLen; L <= n && out.length < cap; L++){
    const sub = slots.slice(n - L); /* hcmask semantics: increment trims from the left */
    (function emit(sl, pre){
      if(out.length >= cap) return;
      if(!sl.length){ out.push(pre); return; }
      for(const ch of sl[0]){ if(out.length >= cap) return; emit(sl.slice(1), pre + ch); }
    })(sub, '');
  }
  return out;
}
function regMask(name, alias){
  C[name] = { name, d:'REAL mask-based wordlist generator (maskprocessor syntax, honest cap)', usage:'?u?l?l?d [-o file] [--increment]',
    r: (io, a, line, s) => {
      let mask = null, outFile = null, increment = false, cap = 200000;
      for(let i = 0; i < a.length; i++){
        const x = a[i];
        if(x === '-o') outFile = a[++i];
        else if(x === '--increment' || x === '-i') increment = true;
        else if(x.startsWith('--')) continue;
        else if(x.includes('?')) mask = x;
      }
      if(!mask) return io.err(`${name}: usage ${name} ?u?l?l?d [-o file] [--increment]  (classes: ?u ?l ?d ?s ?a ?h ?b)`);
      const out = maskGen(parseMask(mask), cap, increment);
      if(outFile){
        F().writeFile(outFile, out.join('\n') + '\n', s.cwd);
        io.print(`<span class="ok">${name}:</span> ${out.length} candidates from mask ${esc(mask)} → <b>${esc(outFile)}</b>`);
        try{ NX.ach.unlock('wordlist'); }catch(e){}
      } else {
        io.print(out.slice(0, 200).join('\n'));
        if(out.length > 200) io.dim(`… ${out.length - 200} more (preview cap 200 — use -o)`);
      }
      return { out: out.join('\n') + '\n' };
    } };
  if(alias) C[alias] = C[name];
}
regMask('maskprocessor', 'mp');

/* ================================================================
 * TERMINAL: cupp — real profile-based personal wordlist
 *   cupp --name john --pet rex --year 1991 --sport football [-o file]
 * ================================================================ */
C['cupp'] = { name:'cupp', d:'REAL personal-profile wordlist builder (cupp-lite)', usage:'--name x --pet y --year z … [-o file]',
  r: (io, a, line, s) => {
    const p = {};
    let outFile = null;
    for(let i = 0; i < a.length; i++){
      if(a[i] === '-o') outFile = a[++i];
      else if(a[i].startsWith('--')) p[a[i].slice(2)] = a[++i];
    }
    if(!Object.keys(p).length) return io.err('cupp: usage cupp --name john --pet rex --year 1991 --sport football --company acme [-o file]');
    const seeds = Object.values(p).filter(Boolean);
    const base = new Set();
    for(const w of seeds){
      const lw = w.toLowerCase();
      base.add(w); base.add(lw); base.add(w.toUpperCase());
      base.add(w[0].toUpperCase() + lw.slice(1));
      base.add(lw + '123'); base.add(lw + '!'); base.add(lw + '1');
      if(p.year){ base.add(lw + p.year); base.add(lw[0].toUpperCase() + lw.slice(1) + p.year); base.add(lw + p.year.slice(2)); }
    }
    /* cross-combos (bounded) */
    const arr = [...base];
    if(arr.length < 400) for(const x of seeds) for(const y of seeds){ if(x !== y){ base.add(x.toLowerCase() + y.toLowerCase()); if(base.size >= 400) break; } if(base.size >= 400) break; }
    const out = [...base];
    if(outFile){
      F().writeFile(outFile, out.join('\n') + '\n', s.cwd);
      io.print(`<span class="ok">cupp:</span> ${out.length} personal candidates (profile: ${Object.entries(p).map(([k, v]) => k + '=' + v).join(', ')}) → <b>${esc(outFile)}</b>`);
      try{ NX.ach.unlock('wordlist'); }catch(e){}
    } else {
      io.print(out.join('\n'));
    }
    return { out: out.join('\n') + '\n' };
  } };

})();
