// tools/test-protopack.js — headless verification of pwlists, jwt toolkit, ASN.1 cert parser
const fs = require('fs');
const vm = require('vm');
const crypto = require('crypto');
const ctx = { window:{}, navigator:{hardwareConcurrency:8},
  localStorage:{_m:{},getItem:()=>null,setItem:()=>{},removeItem:()=>{}},
  document:{querySelector:()=>null,querySelectorAll:()=>({length:0}),createElement:()=>({style:{}}),documentElement:{dataset:{}},title:'',body:{appendChild(){},remove(){}}},
  fetch:async()=>{throw 0},console,Math,Date,JSON,RegExp,Array,Object,String,Number,Set,Map,Promise,URL,URLSearchParams,
  setTimeout,clearTimeout,TextEncoder,TextDecoder,escape,unescape,
  atob:s=>Buffer.from(s,'base64').toString('binary'), btoa:s=>Buffer.from(s,'binary').toString('base64'),
  crypto:{subtle:crypto.webcrypto.subtle,getRandomValues:a=>crypto.randomFillSync(a)},
  performance:require('perf_hooks').performance,addEventListener:()=>{} };
// restructured layout: resolve project paths from this file's location
try{ process.chdir(require('path').join(__dirname, '..', '..', 'app')); }catch(e){}

Object.defineProperty(ctx,'NX',{get(){return ctx.window.NX},set(v){ctx.window.NX=v},configurable:true});
vm.createContext(ctx);
for(const f of ['fs.js','common.js','cmds.js','kali-pack.js','crackpack.js','copilot.js','pwlists.js','protopack.js'])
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
const b64u = buf => Buffer.from(buf).toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');

(async () => {
  let pass = 0, fail = 0;
  const check = (name, cond, extra) => { if(cond){ pass++; console.log('OK  ' + name); } else { fail++; console.log('FAIL ' + name + (extra ? ' — ' + extra : '')); } };

  /* 1. pwlists sanity */
  const wl = ctx.NX.PW_TOP1000;
  check('PW_TOP1000 present with 990+ entries', Array.isArray(wl) && wl.length >= 990, wl && wl.length);
  check('PW_TOP1000 deduplicated', new Set(wl).size === wl.length);
  check('PW_TOP1000 printable ASCII only', wl.every(w => /^[\x20-\x7e]+$/.test(w)));
  const bw = ctx.NX.crackEngine.builtinWords();
  check('builtinWords merged (110 base + top1000 = 1100+)', bw.length >= 1100 && bw.length > (bw.length - wl.length), bw.length);
  check('known corpus entries present', wl.includes('trustno1') && wl.includes('hunter') && wl.includes('swordfish'));

  /* 2. jwt round-trip with WebCrypto HMAC */
  const enc2 = new TextEncoder();
  const h = b64u(enc2.encode(JSON.stringify({alg:'HS256',typ:'JWT'})));
  const p = b64u(enc2.encode(JSON.stringify({sub:'root@nexhigh',exp:Math.floor(Date.now()/1000)+86400})));
  const key = await crypto.webcrypto.subtle.importKey('raw', enc2.encode('monkey-secret'), {name:'HMAC',hash:'SHA-256'}, false, ['sign']);
  const sig = b64u(new Uint8Array(await crypto.webcrypto.subtle.sign('HMAC', key, enc2.encode(h + '.' + p))));
  const token = h + '.' + p + '.' + sig;
  const dec = ctx.NX.jwtTool.decode(token);
  check('jwt decode: header payload round-trip', dec.header.alg === 'HS256' && dec.payload.sub === 'root@nexhigh');
  const v = await ctx.NX.jwtTool.verifyHS256(token, 'monkey-secret');
  check('jwt verify HS256 correct secret', v.ok === true);
  const v2 = await ctx.NX.jwtTool.verifyHS256(token, 'wrong');
  check('jwt verify rejects wrong secret', v2.ok === false);
  const tampered = h + '.' + p + '.' + sig.slice(0, -2) + 'AA';
  const v3 = await ctx.NX.jwtTool.verifyHS256(tampered, 'monkey-secret');
  check('jwt verify rejects tampered token', v3.ok === false);

  let r = await run('jwt', [token]);
  check('jwt command inspects + exp validity', r.io.out.join('|').includes('valid') && r.io.out.join('|').includes('HS256'), r.io.out.join('|').slice(0,200));
  r = await run('jwt', [token, '--secret', 'monkey-secret']);
  check('jwt --secret verifies', /VERIFIED/.test(r.io.out.join('|')), r.io.out.join('|').slice(-160));
  r = await run('jwt', [h + '.' + p + '.']);
  check('jwt alg:none flagged as tamper risk', /TAMPER/.test(r.io.out.join('|')), r.io.out.join('|').slice(-160));

  /* jwt crack — small dictionary, fast */
  const keyT = await crypto.webcrypto.subtle.importKey('raw', enc2.encode('monkey'), {name:'HMAC',hash:'SHA-256'}, false, ['sign']);
  const sigT = b64u(new Uint8Array(await crypto.webcrypto.subtle.sign('HMAC', keyT, enc2.encode(h + '.' + p))));
  const r2 = await ctx.NX.jwtTool.crackSecret(h + '.' + p + '.' + sigT, ['a','hunter','monkey','zzz'], null, 8000);
  check('jwt secret dictionary-cracked', r2.secret === 'monkey', JSON.stringify(r2));

  /* 3. ASN.1/DER cert parser — build a real DER certificate in-test */
  const dLen = n => n < 128 ? [n] : [0x80 | (n > 255 ? 2 : 1), ...(n > 255 ? [n >> 8, n & 0xff] : [n])];
  const mk = (tag, body) => { const b = [...body]; return Uint8Array.from([tag, ...dLen(b.length), ...b]); };
  const dInt = n => { const b=[]; let x=n; do{ b.unshift(x & 0xff); x >>>= 8; } while(x); return Uint8Array.from([0x02, ...dLen(b.length), ...b]); };
  const dOID = s => { const parts = s.split('.').map(Number); const first = parts[0]*40 + parts[1]; const rest=[]; for(const q of parts.slice(2)){ const ds=[]; let v=q; do{ ds.unshift(v & 0x7f); v >>>= 7; }while(v); ds.forEach((d,ix) => rest.push(ix < ds.length - 1 ? d | 0x80 : d)); } return Uint8Array.from([0x06, ...dLen(1 + rest.length), first, ...rest]); };
  const dStr = (tag, s) => { const b = new TextEncoder().encode(s); return Uint8Array.from([tag, ...dLen(b.length), ...b]); };
  const dSeq = (...kids) => mk(0x30, kids.flatMap(k => [...k]));
  const dSet = (...kids) => mk(0x31, kids.flatMap(k => [...k]));
  const dCtx = (tag, ...kids) => mk(tag, kids.flatMap(k => [...k]));
  const dBit = bytes => mk(0x03, [0, ...bytes]);
  const dOct = bytes => mk(0x04, [...bytes]);
  const CN = dOID('2.5.4.3');
  const name = cn => dSeq(dSet(dSeq(CN, dStr(0x0c, cn))));
  const rsaOID = dOID('1.2.840.113549.1.1.11'), rsaEnc = dOID('1.2.840.113549.1.1.1');
  const nul = Uint8Array.from([0x05, 0x00]);
  const modulus = new Uint8Array(65); modulus[0] = 0; modulus[1] = 0xc4; /* 512-bit-ish */
  const spki = dSeq(dSeq(rsaEnc, nul), dBit(dSeq(dInt(0xc4000001), dInt(65537))));
  const sanExt = dSeq(dOID('2.5.29.17'), dOct(dSeq(dCtx(0x82, new TextEncoder().encode('alt.nexhigh.dev')))));  const tbs = dSeq(dCtx(0xa0, dInt(2)), dInt(0x075BCD15), rsaOID, name('NexHigh Test Issuer'),
    dSeq(dStr(0x17, '250101000000Z'), dStr(0x17, '350101000000Z')), name('test.nexhigh.dev'), spki,
    dCtx(0xa3, dSeq(sanExt)));
  const cert = dSeq(tbs, dSeq(rsaOID), dBit(new Uint8Array(64).fill(0xab)));
  const parsed = ctx.NX.certParse.parse(cert);
  check('cert: version v3', parsed.version === 'v3', parsed.version);
  check('cert: serial hex', parsed.serial.toUpperCase() === '075BCD15', parsed.serial);
  check('cert: signature alg sha256WithRSAEncryption', parsed.sigAlg === 'sha256WithRSAEncryption', parsed.sigAlg);
  check('cert: issuer DN', parsed.issuer === 'CN=NexHigh Test Issuer', parsed.issuer);
  check('cert: subject DN', parsed.subject === 'CN=test.nexhigh.dev', parsed.subject);
  check('cert: validity window', parsed.notBefore.startsWith('2025-01-01') && parsed.notAfter.startsWith('2035-01-01'), parsed.notBefore + '..' + parsed.notAfter);
  check('cert: RSA key size', /RSA/.test(parsed.keySize || ''), parsed.keySize);
  check('cert: SAN dNSName extracted', parsed.sans.includes('DNS:alt.nexhigh.dev'), JSON.stringify(parsed.sans));
  check('cert: SAN extension listed', parsed.exts.includes('subjectAltName'));

  /* command path: PEM wrapper via --file */
  const pem = '-----BEGIN CERTIFICATE-----\n' + Buffer.from(cert).toString('base64').replace(/(.{64})/g, '$1\n').replace(/\n$/, '') + '\n-----END CERTIFICATE-----';
  ctx.NX.FS.writeFile('/root/test.pem', pem, '/root');
  r = await run('certparse', ['--file', '/root/test.pem']);
  const outTxt = r.io.out.join('|');
  check('certparse command: full field report', outTxt.includes('CN=test.nexhigh.dev') && outTxt.includes('subjectAltName') && /currently valid/.test(outTxt), outTxt.slice(0, 260));
  const fp = await ctx.NX.certParse.fingerprint(cert);
  check('cert: sha256 fingerprint format', /^[0-9A-F:]{95}$/.test(fp), fp);

  r = await run('certparse', ['not a cert']);
  check('certparse honest error on garbage', r.io.out.join('|').startsWith('ERR:'), r.io.out.join('|'));

  console.log(`\nPROTOPACK TEST: ${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('THROW', e); process.exit(1); });
