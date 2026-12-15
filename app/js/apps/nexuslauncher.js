/* ============================================================
 * APP: Nexus Browser launcher — launches the BUNDLED real Chromium
 * browser (browser/nexus/Nexus.exe) via the Host Bridge. No extra
 * download needed. Honest about what it can and cannot do.
 * ============================================================ */
(() => {
  function mountNexusLauncher(body){
    const status=el('span',{class:'tag'},'checking…');
    const info=el('div',{});
    const launch=el('button',{class:'btn primary'},'🚀 Launch Nexus Browser');
    const err=el('div',{class:'err'});
    const detail=el('div',{});

    async function refresh(){
      info.innerHTML=''; err.textContent='';
      if(!NX.bridge.connected){
        status.textContent='bridge offline'; status.className='tag warn';
        info.appendChild(el('div',{class:'dim',style:'font-size:12px;line-height:1.6'},
          'The browser is bundled with this OS, but launching a native application requires the Host Bridge to be running.',
          el('div',{class:'mono',style:'color:var(--accent);margin-top:8px'},'node scripts/nx-bridge.js'),
          el('div',{},'Then open Arsenal → Host Bridge → Connect with the token it prints.')));
        launch.disabled=true;
        return;
      }
      const r=await NX.bridge.apps();
      if(!r.ok){ err.textContent='could not query bundled apps: '+r.error; launch.disabled=true; return; }
      const a=r.apps && r.apps.nexus;
      if(!a || !a.present){
        status.textContent='not found'; status.className='tag bad';
        err.textContent='Bundled Nexus.exe not found at expected path. Was the browser folder copied?';
        launch.disabled=true;
        return;
      }
      status.textContent='bundled & ready'; status.className='tag ok';
      launch.disabled=false;
      info.appendChild(el('div',{class:'kv'},
        el('div',{class:'k'},'app'),el('div',{class:'v'},a.name),
        el('div',{class:'k'},'path'),el('div',{class:'v mono',style:'word-break:break-all'},a.exe),
        el('div',{class:'k'},'source'),el('div',{class:'v'},'bundled with NexHigh — no download needed')));
    }
    launch.addEventListener('click', async ()=>{
      err.textContent='';
      const r=await NX.bridge.launch('nexus');
      if(!r.ok){ err.textContent='launch failed: '+r.error; return; }
      NX.toast('Nexus Browser','launched — PID '+r.pid,'ok');
      detail.innerHTML='';
      detail.appendChild(el('div',{class:'card'},
        el('div',{class:'row'},el('b',{},'✅ Launched'),el('div',{class:'spacer'}),el('span',{class:'tag ok'},'PID '+r.pid)),
        el('div',{class:'dim',style:'font-size:12px;margin-top:6px'},
          'Nexus is a separate native window on your desktop. The bridge logged the launch with a timestamp. Close it from its own window.')));
    });

    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('div',{class:'row'},el('h3',{html:'🌐 Nexus Browser (bundled)'}),el('div',{class:'spacer'}),status),
        el('div',{class:'dim',style:'font-size:11px;line-height:1.6;margin:6px 0'},
          'The real Nexus Chromium browser ships inside this OS — nothing to download. It launches as a genuine native app through the Host Bridge so it has full browser capabilities (tabs, extensions, profiles, VPN routing UI, devtools, addons).'),
        info, el('div',{class:'row',style:'margin-top:10px'},launch), err),
      el('div',{class:'card'},el('h3',{html:'Honest limitations — read this'}),
        el('div',{class:'dim',style:'font-size:12px;line-height:1.7'},
          el('div',{},'• It runs as a separate desktop window, NOT embedded inside this tab — a web page cannot host a native browser process.'),
          el('div',{},'• The bundled build is Windows x86-64 (Nexus.exe). Linux/macOS need their own builds.'),
          el('div',{},'• VPN tunnels still need a real client + kernel driver — Nexus routes through a SOCKS proxy and enforces a kill switch, but cannot raise WireGuard/OpenVPN itself (see its VPN.md).'),
          el('div',{},'• Requires you to start the Host Bridge agent; it is never auto-started.'),
          el('div',{},'• Only launches because YOU connected the bridge with a token — no silent execution.'))),
      detail));
    refresh();
  }
  NX.apps.nexuslauncher = { name:'Nexus Browser', icon:'🧭', cat:'Ops',
    desc:'launch the bundled real Chromium browser', mount:mountNexusLauncher };
})();
