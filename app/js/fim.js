/* ============================================================
 * NexHigh FIM — REAL File Integrity Monitoring
 * SHA-256 baselines of every VFS file; detects added/modified/
 * deleted files across snapshots. Real hashing, real comparisons.
 * ============================================================ */
(() => {
  const KEY='nxh.fim.baseline';
  const enc=new TextEncoder();
  const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
  async function sha(s){return hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));}
  function files(){
    const out={};
    try{
      const fs=NX.FS&&NX.FS.root; if(!fs)return out;
      (function walk(n,p){
        if(!n||n.t!=='d'||!n.c)return;
        Object.keys(n.c).forEach(k=>{
          const c=n.c[k],path=(p?p+'/':'')+k;
          if(c&&c.t==='f') out[path]=String(c.c||'');
          if(c&&c.t==='d') walk(c,path);
        });
      })(fs,'');
    }catch(e){}
    return out;
  }
  async function snapshot(){
    const fs=files(), snap={};
    for(const p of Object.keys(fs)) snap[p]=await sha(fs[p]);
    localStorage.setItem(KEY,JSON.stringify({ts:Date.now(),hashes:snap}));
    return {count:Object.keys(snap).length,ts:Date.now()};
  }
  function baseline(){try{return JSON.parse(localStorage.getItem(KEY)||'null');}catch(e){return null;}}
  async function check(){
    const b=baseline();
    if(!b) return {error:'no baseline — take one first'};
    const fs=files(), cur={};
    for(const p of Object.keys(fs)) cur[p]=await sha(fs[p]);
    const added=[],modified=[],deleted=[];
    Object.keys(cur).forEach(p=>{
      if(!(p in b.hashes)) added.push(p);
      else if(b.hashes[p]!==cur[p]) modified.push(p);
    });
    Object.keys(b.hashes).forEach(p=>{if(!(p in cur)) deleted.push(p);});
    return {added,modified,deleted,baselineTs:b.ts,checked:Object.keys(cur).length,
      clean:added.length+modified.length+deleted.length===0};
  }
  NX.fim={snapshot,check,baseline,files,sha};
  NX.cmds.fim={name:'fim',desc:'file integrity: snap|check',usage:'snap|check',r:async(io,a)=>{
    const sub=(a&&a[0]||'check').toLowerCase();
    if(sub==='snap'){const s=await snapshot();io.ok('baseline saved: '+s.count+' files hashed');return;}
    const r=await check();
    if(r.error){io.err('fim: '+r.error);return;}
    io.print('FIM check: '+r.checked+' files, '+(r.clean?'CLEAN':'CHANGES DETECTED'));
    r.added.forEach(p=>io.warn('  ADDED    '+p));
    r.modified.forEach(p=>io.warn('  MODIFIED '+p));
    r.deleted.forEach(p=>io.warn('  DELETED  '+p));
  }};
})();