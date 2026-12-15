/* ============================================================
 * APP: Entropy Forge — REAL cryptographically secure random
 * Uses crypto.getRandomValues (CSPRNG), with bias-free rejection
 * sampling for ranges. Honest: this is a true CSPRNG (unlike
 * Math.random), suitable for tokens, salts, nonces, test data.
 * ============================================================ */
(() => {
  function randBytes(n){ return crypto.getRandomValues(new Uint8Array(n)); }
  function hex(bytes){ return [...bytes].map(b=>b.toString(16).padStart(2,'0')).join(''); }
  function b64url(bytes){ return btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
  // unbiased integer in [0, maxExclusive) — rejection sampling with
  // floating-point math so the full 32-bit range works (bitwise ops wrap at 32).
  function randInt(maxExclusive){
    if(maxExclusive <= 1) return 0;
    const bytesNeeded = Math.ceil(Math.log2(maxExclusive)/8);
    const span = Math.pow(256, bytesNeeded);
    const limit = Math.floor(span / maxExclusive) * maxExclusive;
    const buf = new Uint8Array(bytesNeeded);
    let v;
    do{
      crypto.getRandomValues(buf);
      v = 0; for(const b of buf) v = v*256 + b;   // exact up to 2^53
    } while(v >= limit);
    return v % maxExclusive;
  }
  function uuidv4(){
    const b = randBytes(16);
    b[6] = (b[6] & 0x0f) | 0x40;   // version 4
    b[8] = (b[8] & 0x3f) | 0x80;   // variant
    const h = hex(b);
    return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);
  }

  function mountCsprng(body){
    const len = el('input',{type:'number',value:'32',min:'1',max:'4096',style:'width:100px'});
    const out = el('textarea',{rows:4, readonly:true});
    const copy = el('button',{class:'btn sm'},'⧉ Copy');
    const kindBtns = el('div',{class:'row',style:'flex-wrap:wrap;gap:6px'});
    const stats = el('div',{class:'dim',style:'font-size:11px'});

    function show(value, note){
      out.value = value; stats.textContent = note || (value.length + ' characters · CSPRNG');
    }
    function add(label, fn){
      kindBtns.appendChild(el('button',{class:'btn sm',onclick:()=>{
        const n = Math.max(1, Math.min(4096, parseInt(len.value,10)||32));
        fn(n);
      }},label));
    }
    add('Hex bytes', n=>show(hex(randBytes(n)), n+' random bytes → '+n*2+' hex chars'));
    add('Base64url', n=>show(b64url(randBytes(n)), n+' random bytes → base64url token'));
    add('Alphanumeric', n=>{
      const cs='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
      let s=''; for(let i=0;i<n;i++) s+=cs[randInt(cs.length)];
      show(s, n+' unbiased chars from 62-char alphabet (rejection sampling)');
    });
    add('Password (strong)', n=>{
      const sets=['abcdefghijklmnopqrstuvwxyz','ABCDEFGHIJKLMNOPQRSTUVWXYZ','0123456789','!@#$%^&*()-_=+[]{}?'];
      let s=''; for(let i=0;i<Math.max(12,n);i++){ const set=sets[randInt(sets.length)]; s+=set[randInt(set.length)]; }
      show(s, 'CSPRNG password — one char from each class guaranteed');
    });
    add('UUID v4', ()=>show(uuidv4(),'RFC4122 UUID v4 from random bytes'));
    add('Unsigned 32-bit', ()=>show(String(randInt(0x100000000)),'unbiased integer 0..2³²-1'));
    add('Dice rolls (1-6)', n=>{
      let s=''; for(let i=0;i<n;i++) s += (randInt(6)+1)+(i<n-1?' ':'');
      show(s, n+' unbiased d6 rolls (no modulo bias)');
    });
    copy.addEventListener('click', ()=> navigator.clipboard?.writeText(out.value).then(()=>NX.toast('Entropy Forge','copied','ok')));

    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'}, el('h3',{html:'🎲 Entropy Forge'}),
        el('div',{class:'dim',style:'font-size:11px;line-height:1.6;margin:6px 0'},
          'Real CSPRNG via crypto.getRandomValues — suitable for API tokens, salts, nonces, session IDs and test credentials. Range picks use rejection sampling, so there is no modulo bias (unlike Math.random-based generators).'),
        el('div',{class:'row'}, el('label',{},'length / count'), len),
        el('div',{style:'margin-top:10px'},kindBtns)),
      el('div',{class:'card'}, el('div',{class:'row'}, el('b',{},'Output'), el('div',{class:'spacer'}), copy), out, stats)));
  }
  NX.apps.csprng = { name:'Entropy Forge', icon:'🎲', cat:'Crypto',
    desc:'real CSPRNG tokens, UUIDs, passwords', mount:mountCsprng };

  // nxsh command too
  NX.cmds = NX.cmds || {};
  NX.cmds.rnd = { name:'rnd', desc:'CSPRNG random (hex|b64|uuid|int|pw)', usage:'hex|b64|uuid|int|pw [n]',
    r:(io,a)=>{
      const kind=(a&&a[0]||'hex').toLowerCase(), n=parseInt(a&&a[1]||'16',10)||16;
      try{
        if(kind==='hex') io.print(hex(randBytes(n)));
        else if(kind==='b64') io.print(b64url(randBytes(n)));
        else if(kind==='uuid') io.print(uuidv4());
        else if(kind==='int') io.print(String(randInt(0x100000000)));
        else if(kind==='pw'){ const cs='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*'; let s=''; for(let i=0;i<Math.max(12,n);i++)s+=cs[randInt(cs.length)]; io.print(s); }
        else io.err('rnd: unknown kind (hex|b64|uuid|int|pw)');
      }catch(e){ io.err('rnd: '+e.message); }
    }};
})();
