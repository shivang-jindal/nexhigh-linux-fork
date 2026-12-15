/* ============================================================
 * Nexus Browser integration (replaces the old canvas browser UI).
 * The real bundled Nexus build lives in browser/nexus/Nexus.exe.
 * On Windows it is launched by the Host Bridge from a fixed key.
 * On the live Linux USB a Windows PE cannot run — stated honestly.
 * ============================================================ */
(() => {
  const BUNDLE='browser/nexus/Nexus.exe';
  function mount(body){
    const status=el('span',{class:'tag'},'checking bridge…');
    const info=el('div',{class:'kv'});
    const out=el('div',{class:'dim',style:'font-size:11px;min-height:18px'});
    function kv(pairs){info.innerHTML='';pairs.forEach(p=>{
      info.appendChild(el('div',{class:'k'},p[0]));info.appendChild(el('div',{class:'v mono'},String(p[1])));});}

    async function refresh(){
      const live=NX.bridge&&NX.bridge.live;
      kv([['Bundled build',BUNDLE],
        ['Live Linux boot',live?'YES — Windows PE cannot run here':'no'],
        ['Host bridge',NX.bridge&&NX.bridge.connected?'connected':'not connected']]);
      if(live){
        status.textContent='NOT AVAILABLE ON LINUX BOOT';status.className='tag bad';
        out.textContent='The bundled Nexus.exe is a Windows PE binary. On the booted Alpine system use the Game Store → chromium package for a real browser, or connect this shim to the Windows Host Bridge.';
        return;
      }
      if(!NX.bridge||!NX.bridge.connected){
        status.textContent='bridge offline';status.className='tag warn';
        out.textContent='Start START-HERE.cmd on Windows, then connect Arsenal → Host Bridge with the token. The launcher then opens the real Nexus browser.';
        return;
      }
      try{
        const r=await NX.bridge.apps();
        const a=(r.apps||{}).nexus;
        if(a&&a.present){status.textContent='READY';status.className='tag ok';
          out.textContent='Nexus is installed on this machine. Launching opens the real browser window on the Windows desktop.';}
        else{status.textContent='missing';status.className='tag bad';
          out.textContent='Nexus.exe was not found at the bundled path.';}
      }catch(e){status.textContent='error';out.textContent=e.message;}
    }
    const launch=el('button',{class:'btn primary'},'Launch Nexus Browser');
    launch.addEventListener('click',async()=>{
      const ok=await NX.runRequest('Launch Nexus Browser?',
        'Starts the real bundled Nexus.exe on the Windows host. It is not embedded inside this tab.');
      if(!ok.ok){out.textContent='cancelled';return;}
      out.textContent='launching…';
      const r=await NX.bridge.launch('nexus');
      out.textContent=r.ok?('launched — PID '+(r.pid||'?')):('failed: '+(r.error||'unknown'));
    });
    const doc=el('button',{class:'btn sm'},'About the bundle');
    doc.addEventListener('click',()=>{
      out.textContent='Bundled from E:/Downloads/SaaS projects/nexus-browser. The build in browser/nexus is a real Chromium/Electron runtime (~285 MB). Direct UI embedding into this page is not possible without a patched, signed build — the host-bridge launch is the genuine path.';
    });
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('div',{class:'row'},el('h3',{},NX.iconEl('globe','sm'),'Nexus Browser'),
        el('div',{class:'spacer'}),status),
        el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},
          'REAL browser: the bundled Nexus build is launched on the Windows host through the approved Host Bridge. The old canvas streamed-browser UI has been removed.'),
        info,el('div',{style:'height:7px'}),el('div',{class:'row'},launch,doc)),out));
    refresh();
  }
  // Preserve the real in-page Chromium app when it is loaded; Nexus itself
  // remains available separately as Nexus Browser (nexuslauncher).
  if(!NX.apps.embedded)NX.apps.embedded={name:'Nexus Browser',icon:'globe',cat:'Ops',desc:'real bundled Nexus browser via host bridge',mount};
  if(NX.apps.nexuslauncher)NX.apps.nexuslauncher.mount=mount;
})();
