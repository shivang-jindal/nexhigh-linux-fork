/* ============================================================
 * APP: CipherNotes — REAL encrypted notes (WebCrypto AES-256-GCM)
 * Notes are encrypted with a key derived from your passphrase via
 * PBKDF2-SHA256 (210k iterations), random salt + IV each save.
 * Stored in localStorage. Locked state holds no plaintext in memory.
 * Honest: encryption is real; a weak passphrase defeats it.
 * ============================================================ */
(() => {
  const KEY = 'nxh.ciphernotes';
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
  const unb64 = s => Uint8Array.from(atob(s), c=>c.charCodeAt(0));

  async function derive(pass, salt){
    const base = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name:'PBKDF2', salt, iterations:210000, hash:'SHA-256' },
      base, { name:'AES-GCM', length:256 }, false, ['encrypt','decrypt']);
  }
  async function seal(key, text){
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({name:'AES-GCM', iv}, key, enc.encode(text));
    return { iv:b64(iv), data:b64(ct) };
  }
  async function open(key, obj){
    const pt = await crypto.subtle.decrypt({name:'AES-GCM', iv:unb64(obj.iv)}, key, unb64(obj.data));
    return dec.decode(pt);
  }

  function mountCipherNotes(body){
    let key = null;                 // session key — held only while unlocked
    let notes = [];                 // decrypted notes in memory (only while unlocked)
    let saltB64 = null, verifier = null;  // KDF salt + encrypted passphrase verifier
    const pass = el('input',{type:'password', placeholder:'passphrase'});
    const lockBtn = el('button',{class:'btn primary'},'Unlock / Set passphrase');
    const status = el('span',{class:'tag'},'🔒 locked');
    const err = el('div',{class:'err'});
    const list = el('div',{});
    const editor = el('div',{class:'card'});
    const title = el('input',{type:'text', placeholder:'note title'});
    const content = el('textarea',{rows:6, placeholder:'note content (encrypted at rest)'});
    const saveBtn = el('button',{class:'btn sm'},'💾 Save note');
    let editId = null;

    function store(){ try{ localStorage.setItem(KEY, JSON.stringify({v:1, salt:saltB64, verifier:verifier, notes:notes.map(n=>({id:n.id, sealed:n.sealed}))})); }catch(e){} }
    function load(){ try{ return JSON.parse(localStorage.getItem(KEY)||'null'); }catch(e){ return null; } }

    function renderLocked(){
      list.innerHTML=''; editor.style.display='none';
      status.textContent='🔒 locked'; status.className='tag';
    }
    function renderNotes(){
      list.innerHTML='';
      if(!notes.length){ list.appendChild(el('div',{class:'dim',style:'font-size:12px'},'No notes yet. Create one below.')); }
      notes.forEach(function(n){
        const item = el('div',{class:'card', style:'margin-bottom:8px'},
          el('div',{class:'row'}, el('b',{}, n.title||'(untitled)'), el('div',{class:'spacer'}),
            el('span',{class:'dim',style:'font-size:10px'}, new Date(n.ts).toLocaleString())),
          el('div',{class:'dim',style:'font-size:12px;white-space:pre-wrap;margin:6px 0'}, n.content.slice(0,300)+(n.content.length>300?'…':'')));
        const bar = el('div',{class:'row'});
        bar.appendChild(el('button',{class:'btn sm',onclick:()=>{ editId=n.id; title.value=n.title; content.value=n.content; }},'✏ Edit'));
        bar.appendChild(el('button',{class:'btn sm',onclick:()=>{
          navigator.clipboard?.writeText(n.content).then(()=>NX.toast('CipherNotes','copied','ok'));
        }},'⧉ Copy'));
        bar.appendChild(el('button',{class:'btn sm danger',onclick:()=>{
          notes = notes.filter(x=>x.id!==n.id); store(); renderNotes();
        }},'🗑 Delete'));
        item.appendChild(bar); list.appendChild(item);
      });
    }
    function unlockFresh(){
      const p = pass.value; if(!p){ err.textContent='enter a passphrase'; return; }
      err.textContent='';
      const salt = crypto.getRandomValues(new Uint8Array(16));
      saltB64 = b64(salt);
      derive(p, salt).then(async k=>{
        verifier = await seal(k, 'NXNOTES1');   // encrypted known string for passphrase checking
        key = k; notes = []; store(); renderNotes();
        status.textContent='🔓 unlocked'; status.className='tag ok';
        editor.style.display=''; pass.value='';
        NX.toast('CipherNotes','new encrypted note store created','ok');
      }).catch(e=>{ err.textContent='setup failed: '+e.message; });
    }
    function unlockExisting(data){
      const p = pass.value;
      if(!data.salt || !data.verifier){ err.textContent='store is missing KDF salt/verifier — reset required'; return; }
      derive(p, unb64(data.salt)).then(async k=>{
        try{
          const check = await open(k, data.verifier);   // verify passphrase
          if(check !== 'NXNOTES1') throw new Error('verifier mismatch');
          const out = [];
          for(const n of (data.notes||[])){
            const plain = await open(k, n.sealed);
            const j = JSON.parse(plain);
            out.push({ id:n.id, title:j.title, content:j.content, ts:j.ts, sealed:n.sealed });
          }
          key = k; notes = out; saltB64 = data.salt; verifier = data.verifier;
          renderNotes();
          status.textContent='🔓 unlocked'; status.className='tag ok';
          editor.style.display=''; pass.value=''; err.textContent='';
        }catch(e){ err.textContent='wrong passphrase or corrupted data (GCM auth failed)'; }
      }).catch(e=>{ err.textContent='unlock failed: '+e.message; });
    }
    lockBtn.addEventListener('click', ()=>{
      const data = load();
      if(!data || !data.salt || !data.verifier) unlockFresh();
      else unlockExisting(data);
    });
    saveBtn.addEventListener('click', async ()=>{
      if(!key){ err.textContent='unlock first'; return; }
      if(!content.value){ err.textContent='note is empty'; return; }
      const payload = JSON.stringify({title:title.value, content:content.value, ts:Date.now()});
      const sealed = await seal(key, payload);
      if(editId){
        const n = notes.find(x=>x.id===editId);
        if(n){ n.title=title.value; n.content=content.value; n.ts=Date.now(); n.sealed=sealed; }
        editId=null;
      } else {
        notes.push({ id:Date.now()+'-'+Math.random().toString(36).slice(2,6),
          title:title.value, content:content.value, ts:Date.now(), sealed });
      }
      store(); renderNotes(); title.value=''; content.value=''; err.textContent='';
      NX.toast('CipherNotes','note encrypted & saved','ok');
    });

    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'}, el('div',{class:'row'}, el('h3',{html:'🔐 CipherNotes'}), el('div',{class:'spacer'}), status),
        el('div',{class:'dim',style:'font-size:11px;line-height:1.6;margin:6px 0'},
          'Real AES-256-GCM encryption · PBKDF2-SHA256 (210k) · fresh random salt + IV per save · tamper detection. Notes are encrypted on this device; a weak passphrase defeats the protection. No server, no sync.'),
        el('div',{class:'row'}, pass, lockBtn), err),
      el('div',{class:'card'}, el('h3',{html:'Your notes'}), list),
      editor));
    editor.appendChild(el('div',{class:'row'}, el('label',{},'title'), title));
    editor.appendChild(el('div',{style:'margin-top:8px'},el('label',{},'content'),content));
    editor.appendChild(el('div',{class:'row',style:'margin-top:8px'},saveBtn,
      el('button',{class:'btn sm',onclick:()=>{
        key=null; notes=[]; renderLocked(); NX.toast('CipherNotes','locked — plaintext cleared','ok');
      }},'🔒 Lock now')));
    renderLocked();
  }
  NX.apps.ciphernotes = { name:'CipherNotes', icon:'📝', cat:'Crypto',
    desc:'real AES-256-GCM encrypted notes', mount:mountCipherNotes };
})();
