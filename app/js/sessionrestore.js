/* ============================================================
 * Session autosave / continue-where-you-left-off.
 * Local only. Stores mode, wallpaper, theme and open app ids.
 * No data leaves this browser profile.
 * ============================================================ */
(() => {
  const KEY='nxh.session.autosave.v1';
  const DEF={enabled:true,data:null};
  let cfg;try{cfg=Object.assign({},DEF,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){cfg=Object.assign({},DEF);}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(cfg));}catch(e){}}
  function snapshot(){
    const wins=[...document.querySelectorAll('#windowLayer .win')]
      .filter(w=>!w.classList.contains('hidden')&&w.dataset.app)
      .map(w=>w.dataset.app);
    return {at:Date.now(),mode:NX.modes?NX.modes.current():null,
      wallpaper:NX.wallpapers?NX.wallpapers.current():null,
      theme:document.documentElement.dataset.theme||'dark',
      apps:[...new Set(wins)].slice(0,16)};
  }
  function autosave(){
    if(!cfg.enabled)return;
    cfg.data=snapshot();save();
  }
  function restore(){
    if(!cfg.enabled||!cfg.data)return 0;
    const d=cfg.data,days=(Date.now()-d.at)/86400000;
    if(days>30)return 0; // don't restore very old sessions
    if(d.theme){document.documentElement.dataset.theme=d.theme;}
    if(d.wallpaper&&NX.wallpapers)NX.wallpapers.apply(d.wallpaper);
    let n=0;
    (d.apps||[]).forEach(id=>{
      if(NX.apps[id]&&NX.modes&&!NX.modes.visible(NX.apps[id]))return;
      if(NX.apps[id]){setTimeout(()=>NX.open(id),n*220);n++;}
    });
    return n;
  }
  function setEnabled(v){cfg.enabled=!!v;save();}
  function clear(){cfg.data=null;save();}
  setInterval(autosave,20000);
  addEventListener('beforeunload',autosave);
  let restored=false;
  addEventListener('DOMContentLoaded',()=>{
    if(restored)return;restored=true;
    const n=restore();
    if(n)NX.toast('Session','restored '+n+' window(s) from last session','ok');
  });
  NX.session={snapshot,autosave,restore,setEnabled,clear,state:()=>({enabled:cfg.enabled,last:cfg.data})};
  NX.cmds.session={name:'session',desc:'session autosave status',usage:'on|off|clear|status',r:(io,a)=>{
    const s=(a[0]||'status');
    if(s==='on'){setEnabled(true);io.ok('session autosave on');return;}
    if(s==='off'){setEnabled(false);io.ok('session autosave off');return;}
    if(s==='clear'){clear();io.ok('saved session cleared');return;}
    const x=state();io.print('autosave: '+(x.enabled?'ON':'OFF')+' · last save: '+(x.last?new Date(x.last.at).toLocaleString():'none'));
  }};
  function state(){return {enabled:cfg.enabled,last:cfg.data};}
})();
