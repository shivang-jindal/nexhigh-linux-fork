/* Apply the selected edition: shared core, separate config, no duplicate apps. */
(() => {
  const all=window.NX_EDITION_CONFIGS||{};
  const CLASSROOM=['student','teacher','education'];
  function selected(){
    const r=window.NX_RECIPE||{};
    const q=new URLSearchParams(location.search).get('edition');
    // A classroom ISO is locked to the edition it was built for: a query
    // string must not silently turn a Student kiosk into a Developer
    // workstation. In the browser build (no baked recipe) previewing any
    // edition with ?edition= stays available.
    const baked=r.edition||r.name;
    if(q&&baked&&all[baked]&&CLASSROOM.includes(baked)&&q!==baked)return baked;
    const want=q||baked||'developer';
    return all[want]?want:'developer';
  }
  const id=selected(),cfg=all[id]||all.developer;
  window.NX_EDITION=cfg;
  document.documentElement.dataset.edition=id;
  // Edition-specific default layout. A saved user preference in ui-settings.js
  // (loaded later) still takes precedence for that session.
  if(cfg.layout)document.documentElement.dataset.layout=cfg.layout;

  function applyEdition(){
    // Keep the full registry so a restricted app can be explained (and a
    // bounded grant can restore it) after it has been removed from NX.apps.
    if(!NX.appRegistrySnapshot)NX.appRegistrySnapshot=Object.assign({},NX.apps);
    NX.restrictedReasons=NX.restrictedReasons||{};
    const classroom=CLASSROOM.includes(id);
    const granted=k=>classroom&&NX.editionPolicy&&NX.editionPolicy.granted&&NX.editionPolicy.granted('app',k);
    function restrict(k,why){
      NX.restrictedReasons[k]=why;
      delete NX.apps[k];
    }
    // remove known duplicate/alias registrations
    ['settings2','payload','shellforge','wordlist','xploit','nxsploit'].forEach(k=>{delete NX.apps[k];});
    // OFFENSIVE_REMOVED: no offensive payload, reverse-shell, wordlist, or exploit modules in this fork.
    // Known duplicates and offensive modules are removed above. Developer retains
    // every other registered application; per-category/per-edition filtering applies
    // only to the restricted Student and Education editions.
    // Denied tools are removed in EVERY edition, including Developer — e.g.
    // Developer must not inherit Teacher/Student-only classroom apps.
    const deny=new Set(cfg.deny||[]);
    Object.keys(NX.apps).forEach(k=>{if(deny.has(k)&&!granted(k))restrict(k,'not approved for the '+id+' edition');});
    if(id!=='developer'){
      const cats=new Set(cfg.categories||[]),allow=new Set(cfg.allow||[]);
      Object.keys(NX.apps).forEach(k=>{
        if(k.indexOf('hub_')===0)return; // suites are always kept; empty hubs render honestly
        const a=NX.apps[k];if(!a)return;
        const okByCat=cats.has(a.cat),okById=allow.has(k);
        if(!okByCat&&!okById&&!granted(k))restrict(k,'outside the '+id+' edition tool set');
      });
    }
    Object.keys(NX.hubs||{}).forEach(h=>{
      const hub=NX.hubs[h];if(!hub.members)hub.members=[];
      if(!hub._allMembers)hub._allMembers=hub.members.slice();
      hub.members=hub._allMembers.filter(m=>!!NX.apps[m]);
    });
    // Rebuild the restricted index from the untouched snapshot.
    NX.restrictedApps={};
    Object.keys(NX.appRegistrySnapshot).forEach(k=>{if(!NX.apps[k])NX.restrictedApps[k]=NX.appRegistrySnapshot[k];});
    // persist edition for docs/reporting
    try{localStorage.setItem('nxh.edition',id);}catch(e){}
    // Apply the edition's matching 3D wallpaper only when the user has not
    // chosen one explicitly. Keeps edition identity without overriding choice.
    if(cfg.wallpaper&&NX.wallpapers&&NX.wallpapers.list.some(w=>w.id===cfg.wallpaper)){
      try{
        // wallpapers.js writes its default before this module runs, so check
        // the active id rather than mere key existence. Edition identity wins
        // on edition launch; the user can change wallpaper afterwards.
        if(NX.wallpapers.current()!==cfg.wallpaper){NX.wallpapers.apply(cfg.wallpaper);}
      }catch(e){}
    }
    if(window.NX&&NX.modes&&NX.modes.forceSet&&cfg.mode)NX.modes.forceSet(cfg.mode);
  }

  NX.applyEdition=applyEdition;
})();
