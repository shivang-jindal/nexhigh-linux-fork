/* ============================================================
 * APPS: HashLab · CryptVault · StegoStudio · CipherLab
 * ============================================================ */

/* ---------- real WebCrypto helpers ---------- */
const encBytes = s => new TextEncoder().encode(s);
const decBytes = b => new TextDecoder().decode(b);

function b64buf(b){ const u8 = b instanceof Uint8Array ? b : new Uint8Array(b);
  let s=''; for(let i=0;i<u8.length;i+=8192) s += String.fromCharCode.apply(null, u8.subarray(i,i+8192));
  return btoa(s); }
function b64tobuf(s){ const bin = atob(s); const u8 = new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++) u8[i]=bin.charCodeAt(i); return u8; }

async function deriveAESKey(password, saltB64, iterations){
  const keyMat = await crypto.subtle.importKey('raw', encBytes(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    {name:'PBKDF2', salt: b64tobuf(saltB64), iterations, hash:'SHA-256'},
    keyMat, {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']);
}
async function aesEncrypt(password, text, iterations=210000){
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAESKey(password, b64buf(salt), iterations);
  const data = await crypto.subtle.encrypt({name:'AES-GCM', iv}, key, encBytes(text));
  return JSON.stringify({ magic:'NXVAULT1', kdf:{salt:b64buf(salt), iterations},
    iv: b64buf(iv), data: b64buf(data) }, null, 1);
}
async function aesDecrypt(password, container){
  let j;
  try{ j = JSON.parse(typeof container==='string' ? container.trim() : container); }
  catch(e){ throw new Error('not a .nxvault container'); }
  if(j.magic !== 'NXVAULT1') throw new Error('magic mismatch — not an NX vault');
  const key = await deriveAESKey(password, j.kdf.salt, j.kdf.iterations);
  try{
    const plain = await crypto.subtle.decrypt({name:'AES-GCM', iv: b64tobuf(j.iv)}, key, b64tobuf(j.data));
    return decBytes(plain);
  }catch(e){ throw new Error('AES-GCM auth failed — wrong password?'); }
}
NX.aesEncrypt = aesEncrypt;
NX.aesDecrypt = aesDecrypt;
NX.b64buf = b64buf; NX.b64tobuf = b64tobuf;

/* ---------- hash identification ---------- */
function identifyHash(h){
  const sugs = {
    32:'MD5 · NTLM · MD4 · MD5(HMAC)', 34:'bcrypt ($2a/$2y)',
    40:'SHA-1 · MySQL5 · RIPEMD-160', 60:'crypt SHA-256 ($5$)',
    64:'SHA-256 · BLAKE2s · SM3', 95:'crypt $6$ SHA-512',
    128:'SHA-512 · WHIRLPOOL · BLAKE2b'
  };
  let mode = 'hex';
  if(/^\$2[aby]\$/.test(h)) mode='bcrypt';
  else if(/^\$6\$/.test(h)) mode='SHA-512 crypt';
  else if(/^\$5\$/.test(h)) mode='SHA-256 crypt';
  else if(/^[0-9A-F]+$/.test(h)) mode='HEX-UPPER';
  else if(!/^[0-9a-f]+$/.test(h)) mode='mixed/non-hex';
  return {len:h.length, mode, sugs: sugs[h.length] || 'no DB match for this length'};
}

(() => {

/* ============ HashLab ============ */
function mountHashLab(body){
  const inp = el('input',{type:'text', placeholder:'text to hash…', style:'flex:1'});
  const digestBox = el('div',{class:'kv'});
  const crackHash = el('input',{type:'text', placeholder:'paste target hash (MD5 · SHA-1 · SHA-256 · SHA-384 · SHA-512)…', style:'flex:1'});
  const algoSel = el('select',{},
    el('option',{value:'auto'},'auto-detect'),
    el('option',{value:'md5'},'MD5'), el('option',{value:'sha1'},'SHA-1'),
    el('option',{value:'sha256'},'SHA-256'), el('option',{value:'sha384'},'SHA-384'),
    el('option',{value:'sha512'},'SHA-512'));
  const rulesChk = el('input',{type:'checkbox'});
  const crackLog = el('div',{class:'console', style:'min-height:150px'});
  const wlInput = el('textarea',{rows:3, placeholder:'optional: extra candidate passwords, one per line'});
  const idChip = el('div',{});

  function row(k, v){ digestBox.appendChild(el('div',{class:'k'},k));
    digestBox.appendChild(el('div',{class:'v copyable', title:'click to copy',
      onclick:()=>{NX.copy(v); NX.toast('Clipboard','Hash copied');}}, v)); }

  async function hashIt(){
    const t = inp.value;
    if(!t) { NX.toast('HashLab','Enter some text to hash','warn'); return; }
    digestBox.innerHTML='';
    row('MD5',    NX.md5(t));
    row('SHA-1',  NX.sha1(t));
    row('SHA-256',await NX.sha256(t));
    row('SHA-512',await NX.sha512(t));
    let h=0x811c9dc5; for(const c of t){ h^=c.charCodeAt(0); h=Math.imul(h,0x01000193)>>>0; }
    row('FNV-1a', h.toString(16));
    row('length', t.length+' chars · '+encBytes(t).length+' bytes');
    NX.addArtifact('hashlab',{algo:'sha256', hash:await NX.sha256(t)});
  }

  crackHash.addEventListener('input', () => {
    const h = crackHash.value.trim();
    idChip.innerHTML='';
    if(h.length > 8){
      const id = identifyHash(h);
      idChip.appendChild(el('span',{class:'tag info'}, `${id.len} chars · ${id.mode}`));
      idChip.appendChild(el('span',{class:'tag'}, id.sugs));
    }
  });

  /* REAL crack via NX.crackEngine (crackpack): pure-JS MD5+SHA-256, SubtleCrypto
     SHA-1/384/512, best64-lite rules, honest measured H/s. Browser CPU tier. */
  async function crack(){
    const h = crackHash.value.trim().toLowerCase();
    if(!h) return NX.toast('HashLab','Paste a hash first','warn');
    const algoSelVal = algoSel.value;
    const algo = algoSelVal === 'auto' ? NX.crackEngine.autodetect(h) : algoSelVal;
    if(!algo) { crackLog.innerHTML=''; crackLog.appendChild(el('div',{class:'c-warn', html:'hash length ' + h.length + ' not MD5/SHA-1/SHA-256/384/512 — check the format'})); return; }
    crackLog.innerHTML='';
    const P = (t, cls) => crackLog.appendChild(el('div',{class:cls||'', html:t}));
    const extra = wlInput.value.split(/\n+/).map(x=>x.trim()).filter(Boolean);
    const words = NX.crackEngine.builtinWords().concat(extra);
    const useRules = rulesChk.checked;
    const prog = P(`⏳ running ${words.length} candidates × ${useRules ? 'base+rules' : 'plain'} on ${algo}…`, 'c-dim');
    const res = await NX.crackEngine.crackRun({
      hashes: [{ algo, hash: h }], words, useRules,
      onProgress: (tried, found, hps) => { prog.textContent = `  ${tried} tried · ${found} found · ${hps} H/s`; },
      timeCapMs: 20000,
    });
    prog.className = 'c-dim';
    if(res.results.length){
      const r = res.results[0];
      P(`✅ CRACKED → <b>${esc(r.plain)}</b>`, 'c-ok');
      P(` ${res.tried} candidates in ${res.seconds.toFixed(2)}s · measured ${res.hps} H/s (browser CPU tier — NOT hashcat+GPU)`, 'c-dim');
      NX.ach.unlock('hash_cracked');
      NX.addArtifact('hashcrack',{algo, hash:r.hash, plain:r.plain});
    } else {
      P(`❌ exhausted ${res.tried} candidates in ${res.seconds.toFixed(1)}s — not cracked`, 'c-warn');
      P(` honest speed on this machine: ${res.hps} H/s. rockyou (14M) would take ~${res.hps ? Math.round(14344391 / res.hps / 3600) : '?'} h. Try --rules-style mutations, a bigger wordlist, or use real hashcat+GPU for anything serious.`, 'c-dim');
    }
  }

  body.appendChild(el('div',{class:'app'},
    el('div',{class:'card'},
      el('h3',{html:'↓ HashLab — compute digests (all real)'}),
      el('div',{class:'row'}, inp, el('button',{class:'btn primary', onclick:hashIt},'COMPUTE'))),
    el('div',{class:'grid2 full'},
      el('div',{class:'card'}, el('h3',{html:'digests'}), digestBox),
      el('div',{class:'card full'},
        el('h3',{html:'🧨 dictionary cracker (CPU engine)'}),
        el('div',{class:'row'}, crackHash, algoSel, el('button',{class:'btn danger', onclick:crack},'⚡ CRACK')),
        el('div',{class:'row'}, el('label',{style:'display:flex;gap:6px;align-items:center'}, rulesChk, ' apply mutation rules (best64-lite: caps · reverse · leet · years · suffixes)')),
        idChip,
        wlInput,
        crackLog))));
}

/* ============ CryptVault — real AES-256-GCM ============ */
function mountVault(body){
  const pw = el('input',{type:'password', placeholder:'master password'});
  const pw2 = el('input',{type:'password', placeholder:'retype (for encryption)'});
  const msg = el('textarea',{rows:4, placeholder:'plaintext secret…'});
  const container = el('textarea',{rows:8, placeholder:'the .nxvault container JSON will appear here — or paste one to decrypt'});
  const iterIn = el('input',{type:'number', value:210000, min:10000, max:2000000, style:'width:130px'});

  async function enc(){
    if(!pw.value) return NX.toast('Vault','Password required','warn');
    if(pw.value !== pw2.value) return NX.toast('Vault','Passwords do not match','bad');
    try{
      const t0 = performance.now();
      container.value = await aesEncrypt(pw.value, msg.value, +iterIn.value || 210000);
      NX.ach.unlock('vault_enc');
      NX.toast('Vault', `Encrypted ${encBytes(msg.value).length} bytes in ${(performance.now()-t0).toFixed(0)} ms (AES-256-GCM · ${iterIn.value} KDF rounds)`,'ok');
    }catch(e){ NX.toast('Vault', e.message,'bad'); }
  }
  async function dec(){
    if(!pw.value) return NX.toast('Vault','Enter the master password','warn');
    if(!container.value.trim()) return NX.toast('Vault','Paste a vault container','warn');
    try{
      const t0 = performance.now();
      msg.value = await aesDecrypt(pw.value, container.value);
      NX.toast('Vault', `Decrypted & GCM-verified in ${(performance.now()-t0).toFixed(0)} ms`,'ok');
    }catch(e){ NX.toast('Vault', e.message,'bad'); }
  }

  body.appendChild(el('div',{class:'app'},
    el('div',{class:'card'},
      el('h3',{html:'🔐 CryptVault — AES-256-GCM'}),
      el('div',{class:'dim', style:'margin-bottom:9px'},
        'PBKDF2-SHA256 derivation → AES-256-GCM. Any tampering fails authentication. Fully offline WebCrypto.'),
      el('div',{class:'row'}, pw, pw2, el('div',{}, el('label',{},'KDF rounds'), iterIn))),
    el('div',{class:'grid2 full'},
      el('div',{class:'card'}, el('h3',{html:'plaintext ↔ result'}), msg,
        el('div',{class:'row', style:'margin-top:9px'},
          el('button',{class:'btn primary', onclick:enc},'🔒 ENCRYPT →'),
          el('button',{class:'btn', onclick:dec},'⬅ 🔓 DECRYPT'),
          el('div',{class:'spacer'}),
          NX.btnCopy(()=>container.value),
          NX.btnDl(()=>container.value || '(empty)', 'vault-'+Date.now()+'.nxvault'))),
      el('div',{class:'card full'}, el('h3',{html:'vault container (.nxvault)'}), container))));
}

/* ============ StegoStudio — LSB image steganography ============ */
function mountStego(body){
  let ready = false;
  const msg = el('textarea',{rows:3, placeholder:'secret message to embed…'});
  const pw = el('input',{type:'password', placeholder:'optional AES password (encrypt payload first)'});
  const file = el('input',{type:'file', accept:'image/*'});
  const extractPw = el('input',{type:'password', placeholder:'password (only if the payload was AES-encrypted)'});
  const extractOut = el('div',{class:'console', style:'min-height:90px'});
  const pvA = el('canvas',{style:'max-width:100%;border-radius:8px;border:1px solid var(--stroke)'});
  const pvB = el('canvas',{style:'max-width:100%;border-radius:8px;border:1px solid var(--accent)'});
  const getInfo = el('div',{class:'dim', style:'min-height:16px'});

  function loadCanvas(ctx, img){ ctx.canvas.width=img.width; ctx.canvas.height=img.height;
    ctx.drawImage(img,0,0); }

  file.addEventListener('change', () => {
    const f = file.files[0]; if(!f) return;
    const rd = new FileReader();
    rd.onload = () => { const img = new Image();
      img.onload = () => {
        loadCanvas(pvA.getContext('2d'), img);
        loadCanvas(pvB.getContext('2d'), img);
        ready = true;
        getInfo.textContent = `${img.width}×${img.height} px · LSB capacity ≈ ${((img.width*img.height*3/8)|0)} bytes`;
      };
      img.src = rd.result;
    };
    rd.readAsDataURL(f);
  });

  /* bit-level LSB I/O — pixel order R,G,B sequential */
  const readBit = (data, k) => data[(((k/3)|0)*4) + (k%3)] & 1;
  const writeBit = (data, k, bit) => {
    const idx = ((k/3)|0)*4 + (k%3);
    data[idx] = (data[idx] & 0xFE) | bit;
  };

  async function embed(){
    if(!ready) return NX.toast('StegoStudio','Load a cover image first','warn');
    if(!msg.value) return NX.toast('StegoStudio','Nothing to embed','warn');
    let payload = msg.value;
    if(pw.value) payload = await aesEncrypt(pw.value, payload, 150000);
    const bytes = encBytes(payload);
    const all = [(bytes.length>>>24)&255,(bytes.length>>>16)&255,(bytes.length>>>8)&255,bytes.length&255, ...bytes];
    const totalBits = all.length*8;
    if(totalBits > pvA.width*pvA.height*3)
      return NX.toast('StegoStudio','Cover image too small for this payload','bad');
    const ctxB = pvB.getContext('2d');
    ctxB.drawImage(pvA,0,0);
    const img = ctxB.getImageData(0,0,pvB.width,pvB.height);
    const data = img.data;
    for(let b=0;b<totalBits;b++){
      const bit = (all[b>>3] >>> (7-(b&7))) & 1;
      const idx = ((b/3)|0)*4 + (b%3);
      data[idx] = (data[idx] & 0xFE) | bit;
    }
    ctxB.putImageData(img,0,0);
    pvB.toBlob(blob => {
      const url = URL.createObjectURL(blob);
      const a = el('a',{href:url, download:'stego-'+Date.now()+'.png'});
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(()=>URL.revokeObjectURL(url), 4000);
      extractOut.innerHTML='';
      extractOut.appendChild(el('div',{html:`<span class="c-ok">✅ embedded ${payload.length} chars → stego-*.png saved</span><br><span class="c-dim">only LSBs changed — load the output above and EXTRACT to verify</span>`}));
    });
    NX.ach.unlock('stego');
  }

  async function extract(){
    if(!ready) return NX.toast('StegoStudio','Load the stego image (cover slot gets reused as input)','warn');
    const data = pvA.getContext('2d').getImageData(0,0,pvA.width,pvA.height).data;
    let len = 0;
    for(let b=0;b<32;b++) len = (len<<1) | readBit(data, b);
    if(len <= 0 || len > 2_000_000)
      return NX.toast('StegoStudio','No valid payload header found','bad');
    const buf = new Uint8Array(len);
    for(let h=0;h<len;h++)
      for(let b=0;b<8;b++)
        buf[h] = (buf[h]<<1) | readBit(data, 32 + h*8 + b);
    let text = decBytes(buf);
    try{
      const j = JSON.parse(text);
      if(j.magic==='NXVAULT1'){
        if(!extractPw.value)
          text = '(payload is AES-encrypted — enter the password above and extract again)';
        else text = await aesDecrypt(extractPw.value, text);
      }
    }catch(e){ /* plain text payload */ }
    extractOut.innerHTML='';
    extractOut.appendChild(el('div',{class:'c-dim'},`header → ${len} bytes recovered`));
    extractOut.appendChild(el('div',{html:'<span class="c-ok">'+esc(text).slice(0,3000)+'</span>'}));
  }

  body.appendChild(el('div',{class:'app'},
    el('div',{class:'card'},
      el('h3',{html:'🖼️ StegoStudio — LSB pixel steganography'}),
      el('div',{class:'row'}, file, getInfo),
      el('div',{class:'grid2', style:'margin-top:10px'},
        el('div',{}, el('label',{},'payload'), msg, el('label',{style:'margin-top:8px'},'optional AES password'), pw),
        el('div',{class:'dim mono', style:'font-size:11px;align-self:end'},
          'bits stream: R→G→B per pixel · 32-bit big-endian length header'))),
    el('div',{class:'row'},
      el('button',{class:'btn primary', onclick:embed},'🪄 EMBED → save stego PNG'),
      el('button',{class:'btn', onclick:extract},'🔍 EXTRACT from loaded image')),
    el('div',{class:'grid2 full'},
      el('div',{class:'card'}, el('h3',{html:'image canvas (load → embed / load stego → extract)'}), pvA),
      el('div',{class:'card'}, el('h3',{html:'stego preview'}), pvB,
        el('label',{style:'margin-top:9px'},'extraction password'), extractPw, extractOut))));
}

/* ============ CipherLab ============ */
function mountCipher(body){
  const {box, panes} = NX.tabsUI(['Classical','Frequency & auto-crack','Codecs']);
  body.appendChild(el('div',{class:'app'}, box, el('div',{style:'flex:1;min-height:0;display:flex'}, ...panes.map(p=>{
    p.style.display = p.style.display; return p; }))));

  /* — classical — */
  const pin = panes[0]; pin.style.display='flex'; pin.style.flexDirection='column'; pin.style.gap='10px';
  const txt = el('textarea',{rows:4, placeholder:'text…'});
  const kk = el('input',{type:'text', placeholder:'key (Vigenère · XOR)', style:'width:220px'});
  const shiftIn = el('input',{type:'number', value:3, min:0, max:25, style:'width:90px'});
  const out1 = el('div',{class:'console', style:'min-height:170px'});
  const modeSel = el('select',{style:'width:170px'},
    el('option',{value:'caesar'},'Caesar (shift)'),
    el('option',{value:'rot13'},'ROT13'),
    el('option',{value:'vigenere'},'Vigenère'),
    el('option',{value:'atbash'},'Atbash'),
    el('option',{value:'xor'},'XOR (hex)'),
    el('option',{value:'base64'},'Base64'),
    el('option',{value:'morse'},'Morse'));
  function transform(t, m, sh, k, dec){
    const caesar = (s, i) => s.replace(/[a-z]/gi, c => String.fromCharCode((c<='Z'?65:97) +
      ((c.toLowerCase().charCodeAt(0)-97 + (dec?-i:i) + 26) % 26)));
    if(m==='caesar') return caesar(t, +sh);
    if(m==='rot13') return NX.encode('rot13', t);
    if(m==='vigenere'){
      const norm = k.toUpperCase().replace(/[^A-Z]/g,'')||'KEY'; let j=0;
      return t.replace(/[a-z]/gi, c => {
        const base = c<='Z'?65:97;
        const d = norm[j++ % norm.length].charCodeAt(0)-65;
        return String.fromCharCode(base + ((c.toLowerCase().charCodeAt(0)-base + (dec?-d:d) + 26) % 26));
      });
    }
    if(m==='atbash') return t.replace(/[a-z]/gi, c => {
      const base = c<='Z'?65:97; return String.fromCharCode(base + 25 - (c.charCodeAt(0)-base)); });
    if(m==='xor'){
      const key = k || 'nxkey';
      if(dec){
        const tClean = t.replace(/[^0-9a-f]/gi,'');
        return new TextDecoder().decode(new Uint8Array((tClean.match(/../g)||[]).map((h,i)=>parseInt(h,16)^key.charCodeAt(i%key.length))));
      }
      return [...t].map((c,i)=>(c.charCodeAt(0)^key.charCodeAt(i%key.length)).toString(16).padStart(2,'0')).join('');
    }
    if(m==='base64') return NX.encode('base64', t);
    if(m==='morse') return NX.encode('morse', t);
    return t;
  }
  function doRun(dec){
    const r = transform(txt.value, modeSel.value, shiftIn.value, kk.value, dec);
    out1.innerHTML='';
    out1.appendChild(el('div',{class:'c-head'},`${modeSel.value} ${dec?'decrypt':'encrypt'} →`));
    const line = el('div',{class:'c-ok', style:'white-space:pre-wrap;user-select:text', html: esc(r).slice(0,4000) || ' '});
    out1.appendChild(line);
    out1.appendChild(el('div',{html:`<span class="c-dim copyable" onclick="navigator.clipboard&&navigator.clipboard.writeText(this.dataset.t);window.NX.toast('Copy','copied')">📋 click to copy</span>`}));
    line.dataset && (out1.lastChild.firstChild.dataset.t = '');
  }
  pin.appendChild(el('div',{class:'card'},
    el('div',{class:'row', style:'flex-wrap:wrap'}, modeSel, shiftIn, kk,
      el('button',{class:'btn primary', onclick:()=>doRun(false)},'ENCRYPT'),
      el('button',{class:'btn', onclick:()=>doRun(true)},'DECRYPT')),
    txt, out1));

  /* — frequency/auto-crack — */
  const p2 = panes[1];
  p2.style.display='flex'; p2.style.flexDirection='column'; p2.style.gap='10px';
  const ctext = el('textarea',{rows:4, placeholder:'paste Caesar-encrypted text…'});
  const freqOut = el('div');
  const eng = [.082,.015,.028,.043,.127,.022,.02,.061,.07,.002,.008,.04,.024,.067,.075,.019,.001,.06,.063,.091,.028,.01,.023,.002,.02,.001];
  function chiScore(s, shift){
    const c = new Array(26).fill(0); let t=0;
    for(const ch of s.toUpperCase())
      if(ch>='A'&&ch<='Z'){ c[(((ch.charCodeAt(0)-65-shift)%26)+26)%26]++; t++; }
    if(!t) return 99999;
    let x=0;
    for(let i=0;i<26;i++){ const p=eng[i]; x += (c[i]-t*p)**2/(t*p); }
    return x;
  }
  function analyze(){
    const s = ctext.value;
    if(!s) return NX.toast('CipherLab','Paste encrypted text','warn');
    const scores = [];
    for(let sh=0;sh<26;sh++) scores.push([sh, chiScore(s, sh)]);
    scores.sort((a,b)=>a[1]-b[1]);
    const caesar = sh => s.replace(/[a-z]/gi, c => String.fromCharCode((c<='Z'?65:97) +
      ((c.toLowerCase().charCodeAt(0)-97 - sh + 26) % 26)));
    const [best, bestChi] = scores[0];
    const freq = new Array(26).fill(0);
    let tot=0;
    for(const ch of s.toUpperCase()) if(ch>='A'&&ch<='Z'){freq[ch.charCodeAt(0)-65]++;tot++;}
    freqOut.innerHTML='';
    freqOut.appendChild(el('div',{class:'finding'},
      el('div',{class:'f-head'},
        el('span',{class:'sev low'},'PLAUSIBLE'),
        el('b',{},`shift = ${best} (χ² ${bestChi.toFixed(1)})`)),
      el('div',{class:'mono', style:'margin-top:6px;color:var(--ok)'}, esc(caesar(best).slice(0,600)))));
    freqOut.appendChild(el('h3',{html:'top ciphertext letters'}));
    const sorted = freq.map((n,i)=>({n, c:String.fromCharCode(65+i)})).sort((a,b)=>b.n-a.n).slice(0,12);
    const maxN = Math.max(1, sorted[0]?.n||1);
    freqOut.appendChild(el('div',{class:'mini-list', style:'margin-bottom:12px'},
      sorted.map(o=>el('div',{class:'freq-bar'},
        el('span',{class:'mono'},o.c),
        el('div',{class:'fb-track'}, el('div',{class:'fb-fill', style:`width:${(o.n/maxN*100).toFixed(0)}%`})),
        el('span',{class:'fb-n'},o.n)))));
    freqOut.appendChild(el('h3',{html:'ranked shifts'}));
    freqOut.appendChild(el('div',{class:'mini-list'},
      scores.slice(0,8).map(([sh,sc])=>el('div',{class:'mini-item'},
        el('b',{},`shift ${sh}`),
        el('span',{class:'dim'}, `χ²=${sc.toFixed(0)} → ${esc(caesar(sh).slice(0,50))}…`)))));
  }
  p2.appendChild(el('div',{class:'card'},
    el('div',{class:'row'},
      el('button',{class:'btn primary', onclick:analyze},'🎲 AUTO-CRACK (χ² fit to English)'),
      el('button',{class:'btn', onclick:()=>{ ctext.value='Wkh txlhw vwdoo vhd pruh wkdq hqrxjkw'; analyze(); }},'sample')),
    ctext,
    el('div',{style:'overflow:auto;max-height:420px'}, freqOut)));

  /* — codecs — */
  const p3 = panes[2];
  p3.style.display='flex'; p3.style.flexDirection='column'; p3.style.gap='10px';
  const cc = el('textarea',{rows:4, placeholder:'type/decode anything…'});
  const list = el('div',{class:'mini-list'});
  const mk = (kind, encDec) => el('div',{class:'mini-item', onclick:()=>{
    try{
      const r = encDec==='enc' ? NX.encode(kind, cc.value) : NX.decode(kind, cc.value);
      NX.copy(r); NX.toast(kind, 'copied: '+r.slice(0,40)+'…');
    }catch(e){ NX.toast(kind, e.message,'bad'); }
  }},
    el('span',{class:'m-ic'}, encDec==='enc'?'⇒':'⇐'), el('b',{},kind),
    el('span',{class:'dim'}, encDec==='enc'?'encode → clipboard':'decode → clipboard'));
  ['base64','url','du','hex','bin','rot13','unicode','morse'].forEach(k=>list.appendChild(mk(k,'enc')));
  list.appendChild(el('div',{class:'ctx-sep'}));
  ['base64','url','du','hex','bin','rot13','unicode','morse'].forEach(k=>list.appendChild(mk(k,'dec')));
  p3.appendChild(el('div',{class:'card'}, cc, list));
}

NX.apps.hashlab = { name:'HashLab', icon:'🔓', cat:'Crypto', desc:'hash · identify · crack', mount: mountHashLab };
NX.apps.vault = { name:'CryptVault', icon:'🔐', cat:'Crypto', desc:'AES-256-GCM vault', mount: mountVault };
NX.apps.stego = { name:'StegoStudio', icon:'🖼️', cat:'Forensics', desc:'LSB image steganography', mount: mountStego };
NX.apps.cipher = { name:'CipherLab', icon:'🧮', cat:'Crypto', desc:'classical ciphers + χ² attack', mount: mountCipher };

})();
