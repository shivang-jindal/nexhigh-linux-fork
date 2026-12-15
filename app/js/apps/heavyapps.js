/* ============================================================
 * Heavy Download Manager UI
 * ============================================================ */
(() => {
  const H=NX.heavy;
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const CATALOG=[
    ['Alpine: SuperTux','https://dl-cdn.alpinelinux.org/alpine/v3.22/community/x86_64/','supertux'],
    ['Alpine: Minetest','https://dl-cdn.alpinelinux.org/alpine/v3.22/community/x86_64/','minetest'],
    ['Alpine: OpenTTD','https://dl-cdn.alpinelinux.org/alpine/v3.22/community/x86_64/','openttd']
  ];

  function mount(body){
    const url=el('input',{type:'text',placeholder:'https://example.com/large-file.iso'});
    const name=el('input',{type:'text',placeholder:'filename (optional)',style:'width:150px'});
    const disk=el('input',{type:'checkbox'});disk.checked=true;
    const list=el('div',{});
    const info=el('div',{class:'dim',style:'font-size:11px;min-height:18px'});
    const bar=el('div',{style:'height:8px;background:var(--bg-4);border:1px solid var(--stroke);margin-top:6px'});
    const fill=el('div',{style:'height:100%;width:0;background:var(--accent)'});bar.appendChild(fill);

    async function refresh(){
      const rows=await H.all();list.innerHTML='';
      if(!rows.length){list.appendChild(el('div',{class:'dim'},'No downloads recorded.'));return;}
      rows.forEach(r=>list.appendChild(el('div',{class:'card',style:'margin-bottom:6px'},
        el('div',{class:'row'},el('b',{},esc(r.name)),el('div',{class:'spacer'}),
          el('span',{class:'tag '+(r.status==='done'?'ok':r.status==='error'?'bad':'')},r.status),
          el('button',{class:'btn sm',onclick:()=>H.pause(r.id)},'Pause'),
          el('button',{class:'btn sm',onclick:async()=>{
            info.textContent='resuming…';
            await H.start(r.url,{id:r.id,name:r.name,onProgress:p=>{
              fill.style.width=(p.pct||0).toFixed(1)+'%';info.textContent=H.fmt(p.received||0)+' / '+(p.size?H.fmt(p.size):'?');
            }});refresh();}},'Resume'),
          el('button',{class:'btn sm',onclick:async()=>{await H.remove(r.id);refresh();}},'Delete')),
        el('div',{class:'dim',style:'font-size:10px;word-break:break-all'},esc(r.url)),
        el('div',{class:'mono',style:'font-size:10px'},H.fmt(r.received||0)+' / '+(r.size?H.fmt(r.size):'?')+' · ranges '+r.ranges))));
    }
    const start=el('button',{class:'btn primary'},'Start download');
    start.addEventListener('click',async()=>{
      if(!url.value){info.textContent='enter a URL';return;}
      info.textContent='checking server…';
      const ok=await NX.runRequest('Start this download?',
        'File: '+url.value+'\nSaved locally. Nothing is installed or executed automatically.');
      if(!ok.ok){info.textContent='cancelled';return;}
      try{
        fill.style.width='0%';
        const r=await H.start(url.value,{name:name.value||undefined,toDisk:disk.checked&&!!window.showSaveFilePicker,
          onProgress:p=>{fill.style.width=(p.pct||0).toFixed(1)+'%';
            info.textContent=H.fmt(p.received||0)+' / '+(p.size?H.fmt(p.size):'?');}});
        info.textContent=r.status==='done'?('complete: '+r.name):('status: '+r.status+' '+(r.error||''));
        refresh();
      }catch(e){info.textContent=e.message;}
    });
    const linuxBox=el('div',{class:'card'},el('h3',{html:'Linux heavy packages (live USB)'}),
      el('div',{class:'dim',style:'font-size:11px;line-height:1.6'},
        'For big games/tools, the reliable path is the booted Alpine Linux: apk downloads real packages from the Alpine CDN with full disk speed. Each install needs approval.'));
    CATALOG.forEach(([label,u,pkg])=>linuxBox.appendChild(el('button',{class:'btn sm',style:'margin:3px',onclick:async()=>{
      const r=await H.linuxInstall(pkg);info.textContent=r.ok?('installed '+pkg):(r.error||'cancelled');
    }},'Install '+pkg)));
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{html:'Heavy Download Manager'}),
        el('div',{class:'warn',style:'font-size:11px;line-height:1.6;margin:5px 0'},
          'Streams large files to disk where supported (File System Access API) and stores resumable progress in IndexedDB — not localStorage. Servers must allow your origin (CORS). Downloading a file never installs or runs it.'),
        el('div',{class:'row'},url,name,start),
        el('div',{class:'row',style:'margin-top:6px'},el('label',{},'Stream to disk'),disk),bar,info),
      linuxBox,list));
    refresh();
  }
  NX.apps.heavydownloads={name:'Heavy Download Manager',icon:'download',cat:'System',desc:'resumable streaming downloads + apk package path',mount};
})();
