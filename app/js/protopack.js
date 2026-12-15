/* ============================================================
 * NexHigh Linux — protopack.js (real protocol toolkits)
 *  1. `jwt` — decode / inspect / HS256 verify (WebCrypto HMAC) /
 *     alg:none tamper detection / dictionary attack on the secret.
 *     RS256/ES256 verify with a provided PEM public key.
 *  2. `certparse` — real ASN.1/DER X.509 parser (PEM or base64 DER):
 *     version, serial, signature alg (OID), issuer, validity,
 *     subject, key size, SANs, SHA-256 fingerprint.
 *  All local, all real, zero dependencies.
 * ============================================================ */
(() => {
const C = NX.cmds;
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hexB = b => b.toString(16).padStart(2, '0');
const bytesToHex = a => [...a].map(hexB).join('');
const b64uToBytes = s => {
  s = String(s).replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};
const bytesToB64u = a => {
  let s = '';
  for (const b of a) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const utf8 = a => new TextDecoder().decode(a);
const enc = new TextEncoder();

/* ---------------- JWT toolkit ---------------- */
function jwtDecode(token){
  const parts = String(token).trim().split('.');
  if(parts.length < 2) throw new Error('not a JWT — expected header.payload[.signature]');
  let header, payload;
  try { header = JSON.parse(utf8(b64uToBytes(parts[0]))); }
  catch(e){ throw new Error('header is not valid base64url JSON'); }
  try { payload = JSON.parse(utf8(b64uToBytes(parts[1]))); }
  catch(e){ throw new Error('payload is not valid base64url JSON'); }
  const sig = parts[2] ? b64uToBytes(parts[2]) : null;
  return { header, payload, sig, signedPart: parts[0] + '.' + parts[1], parts };
}
async function verifyHS256(token, secret){
  const t = jwtDecode(token);
  if(t.header.alg !== 'HS256') throw new Error(`header says alg ${t.header.alg}, not HS256 — use the matching verify path`);
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(t.signedPart)));
  const sig = t.sig || new Uint8Array(0);
  /* constant-time-ish compare */
  let diff = sig.length ^ mac.length;
  const n = Math.min(sig.length, mac.length);
  for(let i = 0; i < n; i++) diff |= sig[i] ^ mac[i];
  return { ok: diff === 0, expected: bytesToB64u(mac) };
}
async function verifyAsym(token, pem){
  const t = jwtDecode(token);
  const b64 = String(pem).replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const bin = atob(b64);
  const der = new Uint8Array(bin.length);
  for(let i = 0; i < bin.length; i++) der[i] = bin.charCodeAt(i);
  if(t.header.alg === 'RS256' || t.header.alg === 'RS384' || t.header.alg === 'RS512'){
    const h = 'SHA-' + t.header.alg.slice(2);
    const key = await crypto.subtle.importKey('spki', der, { name: 'RSASSA-PKCS1-v1_5', hash: h }, false, ['verify']);
    return { ok: await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, t.sig, enc.encode(t.signedPart)) };
  }
  if(t.header.alg === 'ES256' || t.header.alg === 'ES384'){
    const h = 'SHA-' + t.header.alg.slice(2);
    const curve = t.header.alg === 'ES256' ? 'P-256' : 'P-384';
    const key = await crypto.subtle.importKey('spki', der, { name: 'ECDSA', namedCurve: curve }, false, ['verify']);
    /* JWS signature is raw r||s — exactly what WebCrypto expects for ECDSA */
    return { ok: await crypto.subtle.verify({ name: 'ECDSA', hash: h }, key, t.sig, enc.encode(t.signedPart)) };
  }
  throw new Error(`asymmetric verify supports RS256/RS384/RS512/ES256 — token says ${t.header.alg}`);
}
async function crackSecret(token, words, onProgress, timeCapMs){
  const t0 = performance.now();
  let tried = 0;
  for(const s of words){
    tried++;
    if(tried % 400 === 0){
      if(onProgress) onProgress(tried);
      if(performance.now() - t0 > (timeCapMs || 20000)) break;
      await new Promise(r => setTimeout(r, 0));
    }
    let ok = false;
    try { ok = (await verifyHS256(token, s)).ok; } catch(e){ continue; }
    if(ok) return { secret: s, tried, seconds: (performance.now() - t0) / 1000 };
  }
  return { secret: null, tried, seconds: (performance.now() - t0) / 1000 };
}
NX.jwtTool = { decode: jwtDecode, verifyHS256, verifyAsym, crackSecret, b64uToBytes, bytesToB64u };

function ts(x){
  const n = typeof x === 'number' ? (x > 1e12 ? x : x * 1000) : null;
  if(n == null) return '';
  const d = new Date(n);
  const now = Date.now();
  const rel = n > now ? ` (in ${Math.round((n - now) / 86400000)}d)` : ` (${Math.round((now - n) / 86400000)}d ago)`;
  return d.toISOString().slice(0, 16).replace('T', ' ') + 'Z' + rel;
}

/* terminal: jwt */
C['jwt'] = { name:'jwt', d:'REAL JWT toolkit — decode, verify HS256 (WebCrypto), alg:none tamper check, crack the secret',
  usage:'[token|--file f.jwt] [--secret s] [--crack] [--tamper] [--pub key.pem]',
  r: async (io, a, line, s) => {
    let token = null, secret = null, mode = 'inspect', pub = null, file = null;
    for(let i = 0; i < a.length; i++){
      const x = a[i];
      if(x === '--secret' || x === '-S'){ secret = a[++i]; mode = 'verify'; continue; }
      if(x === '--crack'){ mode = 'crack'; continue; }
      if(x === '--tamper'){ mode = 'tamper'; continue; }
      if(x === '--pub'){ pub = a[++i]; mode = 'verify'; continue; }
      if(x === '--file' || x === '-f'){ file = a[++i]; continue; }
      token = x;
    }
    if(file && !token){
      const n = NX.FS.resolve(file, s.cwd);
      if(!n || n.t !== 'f') return io.err(`jwt: ${file}: No such file`);
      token = n.c.trim().split('\n').find(l => l.includes('.')) || n.c.trim();
    }
    if(!token) return io.err('jwt: usage jwt TOKEN [--secret s | --crack | --tamper | --pub key.pem]   (paste the token, or --file token.txt)');

    /* ---- inspect (always) ---- */
    let t;
    try { t = jwtDecode(token); }
    catch(e){ return io.err('jwt: ' + e.message); }
    io.print(`<span class="a1">jwt</span> — decoded token (all local, WebCrypto only)`);
    io.print(`  header : <b>${esc(JSON.stringify(t.header))}</b>`);
    io.print(`  payload: ${esc(JSON.stringify(t.payload))}`);
    io.print(`  signature: ${t.sig ? bytesToHex(t.sig).slice(0, 32) + '… (' + t.sig.length + ' B)' : '(none)'}`);
    const claims = [];
    if(t.payload.exp != null) claims.push(`exp ${ts(t.payload.exp)} — ${t.payload.exp * 1000 > Date.now() ? '<span class="ok">valid</span>' : '<span class="c-warn">EXPIRED</span>'}`);
    if(t.payload.iat != null) claims.push(`iat ${ts(t.payload.iat)}`);
    if(t.payload.nbf != null) claims.push(`nbf ${ts(t.payload.nbf)}`);
    claims.forEach(c => io.dim('  ' + c));
    if(!t.parts[2] || /^none$/i.test(t.header.alg)){
      io.print(`<span class="c-warn">⚠ TAMPER CHECK: alg=none / no signature — this token is UNSIGNED. Anyone can forge its claims.</span>`);
    }
    try{ NX.ach.unlock('jwt'); }catch(e){}

    /* ---- tamper: forge an alg:none version ---- */
    if(mode === 'tamper'){
      const h = bytesToB64u(enc.encode(JSON.stringify({ alg: 'none', typ: 'JWT' })));
      const p = bytesToB64u(enc.encode(JSON.stringify(t.payload)));
      io.print(`forged alg:none token (accepted by libraries with none-support enabled — never do):`);
      io.print(`  ${esc(h + '.' + p + '.')}`);
      io.dim('real defense: reject alg=none server-side; pin expected alg; verify before trusting claims.');
      return { out: h + '.' + p + '.' };
    }

    /* ---- verify ---- */
    if(mode === 'verify'){
      try{
        const res = pub ? await verifyAsym(token, pub) : await verifyHS256(token, secret || '');
        if(res.ok) io.print(`<span class="ok">✅ signature VERIFIED (${pub ? 'asymmetric, PEM key' : 'HS256'})</span>`);
        else io.print(`<span class="c-warn">✗ signature INVALID — token was modified or the key is wrong</span>`);
        return { out: res.ok ? 'valid' : 'invalid' };
      }catch(e){ return io.err('jwt: verify failed — ' + e.message); }
    }

    /* ---- crack the HS256 secret (dictionary) ---- */
    if(mode === 'crack'){
      if(t.header.alg !== 'HS256') return io.err(`jwt: --crack works on HS256 (symmetric) — this token is ${t.header.alg}; asymmetric keys can't be recovered from the token (that's the point).`);
      const words = NX.crackEngine.builtinWords();
      io.print(`⏳ dictionary attack on the HMAC secret — ${words.length} candidates (weak secrets only; a strong secret is uncrackable at CPU tier, honestly)`);
      const lastNode = (s.out && s.out.lastChild && s.out.lastChild.nodeType === 1) ? s.out.lastChild : null;
      if(lastNode) lastNode.classList.add('c-dim');
      const res = await crackSecret(token, words,
        n => { if(lastNode) lastNode.textContent = `  ${n} secrets tried…`; }, 25000);
      if(res.secret){
        io.print(`<span class="ok">✅ SECRET CRACKED: <b>"${esc(res.secret)}"</b></span>  (${res.tried} tried in ${res.seconds.toFixed(1)}s)`);
        io.dim(`with the secret you can now mint arbitrary tokens — try: jwt --secret ${res.secret} --verify`);
        try{ NX.addArtifact('jwtcrack', { secret: res.secret }); }catch(e){}
        return { out: res.secret };
      }
      io.print(`<span class="c-warn">✗ secret not in the dictionary (${res.tried} tried, ${(res.tried / Math.max(res.seconds, 0.001) | 0)} secrets/s) — good secret hygiene detected</span>`);
      return { out: '' };
    }

    io.dim('next: --secret S to verify HS256 · --pub key.pem for RS/ES · --crack dictionary on the secret · --tamper forge alg:none demo');
    return { out: JSON.stringify(t.payload) };
  } };
C['jwt-decode'] = C['jwt'];

/* ---------------- ASN.1 / DER parser ---------------- */
/* Minimal TLV reader — enough for X.509 (no indefinite length) */
function derRead(buf, pos){
  let p = pos;
  const tag = buf[p++];
  if((tag & 0x1f) === 0x1f){ /* multi-byte tag (rare in X.509) */
    while(buf[p] & 0x80) p++;
    p++;
  }
  let len = buf[p++];
  if(len & 0x80){
    const n = len & 0x7f;
    len = 0;
    for(let i = 0; i < n; i++) len = len * 256 + buf[p++];
  }
  return { tag, start: p, end: p + len, next: p + len, content: buf.subarray(p, p + len) };
}
function derChildren(node){
  const out = [];
  let off = 0;
  const c = node.content;
  while(off < c.length){
    const ch = derRead(c, off);
    out.push({ tag: ch.tag, content: ch.content, start: ch.start, end: ch.end });
    off = ch.next;
  }
  return out;
}
const TAGS = { 0x30:'SEQUENCE', 0x31:'SET', 0x02:'INTEGER', 0x03:'BIT STRING', 0x04:'OCTET STRING', 0x05:'NULL', 0x06:'OID', 0x0c:'UTF8String', 0x13:'PrintableString', 0x14:'TeletexString', 0x16:'IA5String', 0x17:'UTCTime', 0x18:'GeneralizedTime', 0x01:'BOOLEAN', 0x0a:'ENUMERATED', 0xa0:'[0]', 0xa1:'[1]', 0xa3:'[3]' };
const tagStr = t => TAGS[t] || ('0x' + hexB(t));
const intOf = b => { let v = 0; for(const x of b) v = v * 256 + x; return v; };
const OIDS = {
  '1.2.840.113549.1.1.1':'rsaEncryption', '1.2.840.113549.1.1.11':'sha256WithRSAEncryption',
  '1.2.840.113549.1.1.12':'sha384WithRSAEncryption', '1.2.840.113549.1.1.13':'sha512WithRSAEncryption',
  '1.2.840.113549.1.1.5':'sha1WithRSAEncryption', '1.2.840.10045.2.1':'ecPublicKey',
  '1.2.840.10045.4.3.2':'ecdsa-with-SHA256', '1.2.840.10045.4.3.3':'ecdsa-with-SHA384',
  '1.2.840.10045.4.3.4':'ecdsa-with-SHA512', '1.2.840.10045.3.1.7':'prime256v1',
  '1.3.132.0.34':'secp384r1', '1.3.132.0.35':'secp521r1',
  '2.5.4.3':'CN', '2.5.4.6':'C', '2.5.4.7':'L', '2.5.4.8':'ST', '2.5.4.10':'O', '2.5.4.11':'OU',
  '2.5.4.4':'SN', '2.5.4.42':'GN', '2.5.29.17':'subjectAltName', '2.5.29.19':'basicConstraints',
  '2.5.29.15':'keyUsage', '2.5.29.31':'cRLDistributionPoints', '2.5.29.37':'extKeyUsage',
  '1.3.6.1.5.5.7.1.1':'authorityInfoAccess', '2.5.29.14':'subjectKeyIdentifier',
  '2.5.29.35':'authorityKeyIdentifier', '1.3.6.1.5.5.7.3.1':'serverAuth', '1.3.6.1.5.5.7.3.2':'clientAuth',
};
const oidName = b => { const oid = oidStr(b); return OIDS[oid] || oid; };
function oidStr(b){
  const out = [Math.floor(b[0] / 40), b[0] % 40];
  let v = 0;
  for(let i = 1; i < b.length; i++){
    v = v * 128 + (b[i] & 0x7f);
    if(!(b[i] & 0x80)){ out.push(v); v = 0; }
  }
  return out.join('.');
}
function dn(seq){
  /* RDNSequence: SET OF (SEQUENCE (OID, value)) */
  const parts = [];
  for(const set of derChildren(seq)){
    for(const atv of derChildren(set)){
      const kids = derChildren(atv);
      if(kids.length >= 2 && kids[0].tag === 0x06){
        const val = utf8(kids[1].content).trim();
        parts.push(`${oidName(kids[0].content)}=${val}`);
      }
    }
  }
  return parts.join(', ');
}
function timeStr(b, tag){
  const s = utf8(b);
  let m;
  if(tag === 0x17){ m = s.match(/^(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)?Z?$/); if(m) return `20${m[1]}-${m[2]}-${m[3]} ${m[4]}:${m[5]}:${m[6] || '00'}Z`; }
  if(tag === 0x18){ m = s.match(/^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)?Z?$/); if(m) return `${m[1]}-${m[2]}-${m[3]} ${m[4]}:${m[5]}:${m[6] || '00'}Z`; }
  return s;
}
function parseCert(der){
  const root = derRead(der, 0);
  if(root.tag !== 0x30) throw new Error('not a DER certificate (expected SEQUENCE)');
  const top = derChildren(root);
  if(top.length < 3) throw new Error('certificate structure too short');
  const tbs = top[0];
  const tbsKids = derChildren(tbs);
  const out = { raw: der };
  let i = 0;
  /* [0] version */
  if(tbsKids[i] && tbsKids[i].tag === 0xa0){
    const v = derChildren(tbsKids[i])[0];
    out.version = ['v1', 'v2', 'v3'][intOf(v.content)] || 'v?'; i++;
  } else out.version = 'v1';
  out.serial = bytesToHex(tbsKids[i++].content).toUpperCase();
  /* AlgorithmIdentifier: SEQUENCE whose first child is the OID (or a bare OID) */
  const algId = n => {
    const kids = n.tag === 0x30 ? derChildren(n) : [n];
    return kids[0] && kids[0].tag === 0x06 ? oidName(kids[0].content) : null;
  };
  out.sigAlg = algId(tbsKids[i++]);
  out.issuer = dn(tbsKids[i++]);
  const val = tbsKids[i++];
  const valKids = derChildren(val);
  out.notBefore = timeStr(valKids[0].content, valKids[0].tag);
  out.notAfter = timeStr(valKids[1].content, valKids[1].tag);
  out.subject = dn(tbsKids[i++]);
  /* subjectPublicKeyInfo */
  const spki = tbsKids[i++];
  const spkiKids = derChildren(spki);
  out.keyAlg = algId(spkiKids[0]);
  const algKids = spkiKids[0].tag === 0x30 ? derChildren(spkiKids[0]) : [];
  if(out.keyAlg === 'rsaEncryption' && spkiKids[1]){
    /* BIT STRING: content = 0x00 (unused bits) || RSAPublicKey SEQUENCE */
    const seq = derRead(spkiKids[1].content, 1);
    const modulus = derChildren(seq)[0];
    out.keySize = (modulus.content.length - (modulus.content[0] === 0 ? 1 : 0)) * 8 + ' bit RSA';
  } else if(out.keyAlg === 'ecPublicKey'){
    out.keySize = algKids[1] && algKids[1].tag === 0x06 ? oidName(algKids[1].content) : 'EC curve?';
  }
  /* [3] extensions */
  out.sans = [];
  out.exts = [];
  while(i < tbsKids.length){
    const k = tbsKids[i++];
    if(k.tag === 0xa3){
      for(const ext of derChildren(derChildren(k)[0])){
        const kids = derChildren(ext);
        const oid = oidName(kids[0].content);
        out.exts.push(oid);
        if(oid === 'subjectAltName'){
          const octNode = kids.find(k2 => k2.tag === 0x04); /* extnValue — 2nd or 3rd depending on `critical` */
          if(octNode){
            let oct = octNode.content;
            if(oct[0] === 0x04) oct = oct.subarray(2 + (oct[1] & 0x80 ? oct[1] & 0x7f : 0)); /* rare double-wrap */
            const gs = derRead(oct, 0);
            for(const g of derChildren(gs)){
              if(g.tag === 0x82) out.sans.push('DNS:' + utf8(g.content));
              else if(g.tag === 0x87) out.sans.push('IP:' + [...g.content].join('.'));
              else if(g.tag === 0x86) out.sans.push('URI:' + utf8(g.content));
            }
          }
        }
      }
    }
  }
  return out;
}
async function fingerprint(der){
  const d = await crypto.subtle.digest('SHA-256', der);
  return [...new Uint8Array(d)].map(hexB).join(':').toUpperCase();
}
function pemToDer(text){
  const m = String(text).match(/-----BEGIN CERTIFICATE-----([\s\S]*?)-----END CERTIFICATE-----/);
  const b64 = (m ? m[1] : text).replace(/\s+/g, '');
  const bin = atob(b64);
  const der = new Uint8Array(bin.length);
  for(let i = 0; i < bin.length; i++) der[i] = bin.charCodeAt(i);
  return der;
}
NX.certParse = { parse: parseCert, pemToDer, fingerprint, derRead };

/* terminal: certparse */
C['certparse'] = { name:'certparse', d:'REAL X.509 parser — ASN.1/DER walk of PEM or base64 certificates',
  usage:'[pem | base64 | --file cert.pem | --url host]',
  r: async (io, a, line, s) => {
    let text = null, url = null, file = null;
    const pos = [];
    for(let i = 0; i < a.length; i++){
      const x = a[i];
      if(x === '--file' || x === '-f'){ file = a[++i]; continue; }
      if(x === '--url'){ url = a[++i]; continue; }
      pos.push(x);
    }
    /* a pasted PEM gets split by the shell tokenizer — rejoin; whitespace is meaningless in base64 */
    if(pos.length) text = pos.join('');
    try{
      if(url){
        io.print(`certparse — ${url}: browsers do not expose server certificates to JS (honest limit).`);
        io.dim('live alternative: fetch the host with `curl`/`httprecon` for the HTTP layer, or paste the PEM here / --file. On the ISO: openssl s_client -connect host:443');
      }
      if(file && !text){
        const n = NX.FS.resolve(file, s.cwd);
        if(!n || n.t !== 'f') return io.err(`certparse: ${file}: No such file`);
        text = n.c;
      }
      if(!text) return io.err('certparse: usage certparse PEM-or-base64   ·   certparse --file cert.pem   ·   certparse --url host');
      const der = pemToDer(text);
      const c = parseCert(der);
      const fp = await fingerprint(der);
      io.print(`<span class="a1">certparse</span> — X.509 ${c.version} certificate (real DER parse, ${der.length} B)`);
      io.print(`  subject   : <b>${esc(c.subject)}</b>`);
      io.print(`  issuer    : ${esc(c.issuer)}`);
      io.print(`  serial    : ${esc(c.serial)}`);
      io.print(`  signature : ${esc(c.sigAlg)}`);
      io.print(`  validity  : ${esc(c.notBefore)}  →  ${esc(c.notAfter)}`);
      const expired = new Date(c.notAfter.replace(' ', 'T')) < new Date();
      io.print(`            : ${expired ? '<span class="c-warn">EXPIRED</span>' : '<span class="ok">currently valid</span>'}`);
      io.print(`  public key: ${esc(c.keyAlg)}${c.keySize ? ' (' + esc(c.keySize) + ')' : ''}`);
      if(c.sans.length) io.print(`  SANs      : ${esc(c.sans.join('  '))}`);
      io.print(`  extensions: ${esc(c.exts.join(', ') || '(none)')}`);
      io.print(`  SHA-256   : ${esc(fp)}`);
      io.dim('parsed locally with a real ASN.1 TLV walker — nothing fetched, nothing faked.');
      try{ NX.ach.unlock('certparse'); }catch(e){}
      try{ NX.addArtifact('certparse', { subject: c.subject, fp }); }catch(e){}
      return { out: JSON.stringify({ subject: c.subject, issuer: c.issuer, notAfter: c.notAfter }) };
    }catch(e){ return io.err('certparse: ' + e.message + ' — need PEM (-----BEGIN CERTIFICATE-----) or base64 DER'); }
  } };
C['x509'] = C['certparse'];

/* registry meta for kali info */
try{
  const KT = NX.kaliTools || (NX.kaliTools = {});
  KT['jwt'] = { c:'Crypto', d:'REAL JWT toolkit — decode/verify/crack', t:'r', g:'jwt' };
  KT['certparse'] = { c:'Forensics', d:'REAL X.509 ASN.1/DER parser', t:'r', g:'certparse' };
}catch(e){}

})();
