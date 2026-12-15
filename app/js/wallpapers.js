/* ============================================================
 * NexHigh wallpaper manager — 6 real offline SVG wallpapers.
 * Users pick one in Settings → Personalization or the desktop menu.
 * ============================================================ */
(() => {
  const KEY='nxh.wallpaper';
  const LIST=[
    {id:'aurora',name:'Aurora',desc:'colourful angular aurora',path:'../assets/wallpapers/aurora.svg',thumb:'assets/wallpapers/aurora.svg'},
    {id:'grid',name:'Grid',desc:'technical cyan grid',path:'../assets/wallpapers/grid.svg',thumb:'assets/wallpapers/grid.svg'},
    {id:'sunset',name:'Sunset',desc:'warm mountain horizon',path:'../assets/wallpapers/sunset.svg',thumb:'assets/wallpapers/sunset.svg'},
    {id:'nebula',name:'Nebula',desc:'deep space starfield',path:'../assets/wallpapers/nebula.svg',thumb:'assets/wallpapers/nebula.svg'},
    {id:'forest',name:'Forest',desc:'layered green canopy',path:'../assets/wallpapers/forest.svg',thumb:'assets/wallpapers/forest.svg'},
    {id:'mono',name:'Mono',desc:'minimal light bands',path:'../assets/wallpapers/mono.svg',thumb:'assets/wallpapers/mono.svg'},
    {id:'circuit',name:'Circuit',desc:'blue circuit traces',path:'../assets/wallpapers/circuit.svg',thumb:'assets/wallpapers/circuit.svg'},
    {id:'matrix',name:'Matrix',desc:'green code columns',path:'../assets/wallpapers/matrix.svg',thumb:'assets/wallpapers/matrix.svg'},
    {id:'violet',name:'Violet',desc:'purple-blue waves',path:'../assets/wallpapers/violet.svg',thumb:'assets/wallpapers/violet.svg'},
    {id:'crimson',name:'Crimson',desc:'red angular shards',path:'../assets/wallpapers/crimson.svg',thumb:'assets/wallpapers/crimson.svg'},
    {id:'cyber3d',name:'Cyber 3D',desc:'animated reactive grid + jumping base rod + clock',path:'',thumb:'assets/previews/teacher.svg'},
    {id:'nexhigh3d',name:'Obsidian 3D',desc:'3D obsidian shards · hacker edition',path:'../assets/wallpapers/nexhigh-3d.svg',thumb:'assets/wallpapers/nexhigh-3d.svg'},
    {id:'nexhighpro3d',name:'Clarity 3D',desc:'3D glass panels · professional edition',path:'../assets/wallpapers/nexhigh-pro-3d.svg',thumb:'assets/wallpapers/nexhigh-pro-3d.svg'},
    {id:'nexhighmono3d',name:'Monolith 3D',desc:'monochrome 3D planes · works with light or dark UI',path:'../assets/wallpapers/nexhigh-mono-3d.svg',thumb:'assets/wallpapers/nexhigh-mono-3d.svg'}
  ];
  function current(){
    try{const v=localStorage.getItem(KEY);return LIST.some(w=>w.id===v)?v:'nexhigh3d';}catch(e){return 'nexhigh3d';}
  }
  function apply(id){
    const w=LIST.find(x=>x.id===id)||LIST[0];
    if(NX.visual){ if(w.id==='cyber3d')NX.visual.start(); else NX.visual.stop(); }
    document.documentElement.style.setProperty('--nx-wallpaper',w.path?'url("'+w.path+'")':'none');
    try{localStorage.setItem(KEY,w.id);}catch(e){}
    return w;
  }
  // apply before boot screen finishes
  apply(current());
  NX.wallpapers={list:LIST,current,apply,get:()=>LIST.find(x=>x.id===current())};
})();
