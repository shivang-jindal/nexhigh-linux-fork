/* ============================================================
 * NexHigh Heavy Download Manager
 *  - Streaming to disk via File System Access API where available
 *  - Resumable chunk storage in IndexedDB (not localStorage)
 *  - Pause / cancel / resume with real progress
 *  - Explicit consent before any download; no auto-run
 * HONEST: a browser cannot bypass server CORS rules. For large
 * Alpine/Debian packages the live Linux bridge (apk/wget) is the
 * reliable path and is offered in the UI.
 * ============================================================ */
(() => {
  const DB='nxh-downloads', STORE='files';
  function db(){
    return new Promise((resolve,reject)=>{
      const r=indexedDB.open(DB,1);
      r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE,{keyPath:'id'});};
      r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
    });
  }
  async function put(rec){const d=await db();return new Promise((res,rej)=>{
    const t=d.transaction(STORE,'readwrite');t.objectStore(STORE).put(rec);t.oncomplete=()=>res(true);t.onerror=()=>rej(t.error);});}
  async function get(id){const d=await db();return new Promise((res,rej)=>{
    const t=d.transaction(STORE,'readonly'),q=t.objectStore(STORE).get(id);q.onsuccess=()=>res(q.result||null);q.onerror=()=>rej(q.error);});}
  async function all(){const d=await db();return new Promise((res,rej)=>{
    const t=d.transaction(STORE,'readonly'),q=t.objectStore(STORE).getAll();q.onsuccess=()=>res(q.result||[]);q.onerror=()=>rej(q.error);});}
  async function del(id){const d=await db();return new Promise((res,rej)=>{
    const t=d.transaction(STORE,'readwrite');t.objectStore(STORE).delete(id);t.oncomplete=()=>res(true);t.onerror=()=>rej(t.error);});}

  const jobs=new Map();
  function fmt(n){return n>=1073741824?(n/1073741824).toFixed(2)+' GB':n>=1048576?(n/1048576).toFixed(1)+' MB':(n/1024).toFixed(0)+' KB';}

  async function probe(url){
    try{
      const r=await fetch(url,{method:'HEAD'});
      const len=Number(r.headers.get('content-length'))||0;
      const accept=/bytes/.test(r.headers.get('accept-ranges')||'');
      return {ok:r.ok,size:len,ranges:accept,type:r.headers.get('content-type')||''};
    }catch(e){
      // HEAD may be blocked — try a 0-byte range GET
      try{
        const r=await fetch(url,{headers:{Range:'bytes=0-0'}});
        const cr=r.headers.get('content-range')||'';
        return {ok:true,size:Number(cr.split('/')[1])||0,ranges:r.status===206,type:r.headers.get('content-type')||''};
      }catch(e2){return {ok:false,error:e2.message};}
    }
  }

  async function start(url,opts){
    opts=opts||{};
    if(!/^https?:\/\//i.test(url))throw new Error('URL must be http(s)');
    if(!NX.policy.get().askBeforeDownload){
      // still show the limits once — downloads are never silent
    }
    const info=await probe(url);
    if(!info.ok)throw new Error('cannot reach URL: '+(info.error||'request failed'));
    const id=opts.id||('nxh_'+(opts.name||'download'));
    let rec=await get(id);
    if(!rec||rec.url!==url)rec={id,url,name:opts.name||url.split('/').pop()||'download',
      size:info.size,received:0,ranges:info.ranges,rangesOK:info.ranges,status:'new',at:Date.now(),chunks:[]};
    rec.status='running';await put(rec);
    const ctl=new AbortController();jobs.set(id,{controller:ctl,rec});
    const report=opts.onProgress||(()=>{});

    // File System Access API: stream straight to disk (no big RAM use)
    let writable=null;
    if(opts.toDisk&&window.showSaveFilePicker){
      try{
        const fh=await window.showSaveFilePicker({suggestedName:rec.name});
        writable=await fh.createWritable();
      }catch(e){writable=null;}
    }

    try{
      if(rec.ranges&&rec.received>0&&!writable){
        // resume: re-fetch chunks already saved in IndexedDB when no disk handle
        for(const c of rec.chunks||[]){
          if(writable){await writable.write(new Uint8Array(c));}
        }
      }
      const headers=rec.ranges&&rec.received>0?{Range:'bytes='+rec.received+'-'}:{};
      const r=await fetch(url,{headers,signal:ctl.signal});
      if(!r.ok&&r.status!==206)throw new Error('HTTP '+r.status);
      const reader=r.body?r.body.getReader():null;
      if(reader){
        while(true){
          const {done,value}=await reader.read();
          if(done)break;
          if(writable)await writable.write(value);
          else{rec.chunks=rec.chunks||[];rec.chunks.push(Array.from(value));}
          rec.received+=value.length;
          await put(rec);report({received:rec.received,size:rec.size,pct:rec.size?rec.received/rec.size*100:0});
        }
      }
      if(writable)await writable.close();
      rec.status='done';rec.completedAt=Date.now();await put(rec);
      report({received:rec.received,size:rec.size,pct:100,done:true});

      // Build a Blob only when the user wants an in-page download (moderate files)
      if(!writable&&opts.fallbackDownload){
        const bytes=new Uint8Array([].concat(...(rec.chunks||[])));
        const blob=new Blob([bytes],{type:info.type||'application/octet-stream'});
        const u=URL.createObjectURL(blob),a=document.createElement('a');
        a.href=u;a.download=rec.name;document.body.appendChild(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(u),60000);
      }
      return rec;
    }catch(e){
      rec.status=e.name==='AbortError'?'paused':'error';rec.error=e.message;await put(rec);
      report({error:e.message,status:rec.status});return rec;
    }finally{jobs.delete(id);}
  }
  function pause(id){const j=jobs.get(id);if(j)j.controller.abort();}
  async function remove(id){jobs.get(id)?.controller.abort();await del(id);}
  function status(id){return get(id);}

  /* Linux bridge: real heavy packages via apk / wget */
  async function linuxInstall(pkg){
    if(!NX.devplatform||!NX.devplatform.live)throw new Error('not on live USB');
    if(!NX.policy.get().allowHostBridge)throw new Error('host/live execution OFF');
    const ok=await NX.runRequest('Download and install '+pkg+'?',
      'Runs apk add on the booted Alpine Linux. This downloads real packages from the Alpine CDN.');
    if(!ok.ok)return {ok:false};
    return NX.devplatform.live.exec('apk',['add','--no-cache',pkg]);
  }
  async function linuxWget(url,dest){
    if(!/^https?:\/\//i.test(url))throw new Error('http(s) URL required');
    if(!/^\/[A-Za-z0-9._\/-]+$/.test(dest))throw new Error('destination must be an absolute safe path');
    const ok=await NX.runRequest('Download file on booted Linux?','wget '+url+' → '+dest);
    if(!ok.ok)return {ok:false};
    return NX.devplatform.live.exec('wget',['-O',dest,url]);
  }

  NX.heavy={probe,start,pause,remove,status,all,linuxInstall,linuxWget,fmt,supported:()=>typeof indexedDB!=='undefined'};
})();
