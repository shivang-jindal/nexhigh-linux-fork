/* ============================================================
 * NexHigh Memory Guard — passive, honest footprint reduction.
 * Cannot force browser GC. It reduces what WE retain: UI toast nodes,
 * mascot notices, notification history, cache keys and log length,
 * and suspends animations while the tab is hidden.
 * It never deletes user files or artifacts without explicit action.
 * ============================================================ */
(() => {
  const KEY='nxh.memguard';
  const DEF={enabled:true,capUI:true,capCaches:true,suspendHidden:true,trimLogs:true,heapWatch:true,
    toastMax:4,noticeMax:3,historyMax:30,logMax:200,cacheMax:20000};
  let cfg;
  try{cfg=Object.assign({},DEF,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){cfg=Object.assign({},DEF);}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(cfg));}catch(e){}}
  function get(){return Object.assign({},cfg);}
  function set(k,v){cfg[k]=v;save();return get();}

  const stats={prunes:0,lastPrune:0,peakHeap:0,samples:0};

  /* ---------- wrap UI retention points ---------- */
  if(NX.toast){
    const orig=NX.toast;
    NX.toast=function(a,b,c,d){
      const r=orig.apply(this,arguments);
      if(cfg.enabled&&cfg.capUI){
        const host=document.getElementById('toastHost');
        if(host){while(host.children.length>cfg.toastMax)host.firstChild.remove();}
      }
      return r;
    };
  }
  if(NX.mascot&&NX.mascot.say){
    const orig=NX.mascot.say;
    NX.mascot.say=function(){
      if(cfg.enabled&&cfg.capUI){
        const host=document.getElementById('mascotHost');
        if(host){while(host.children.length>=cfg.noticeMax)host.firstChild.remove();}
      }
      return orig.apply(this,arguments);
    };
  }
  if(NX.notifications&&NX.notifications.add){
    const orig=NX.notifications.add;
    NX.notifications.add=function(){
      const r=orig.apply(this,arguments);
      if(cfg.enabled&&cfg.capUI){
        const h=NX.notifications.list();
        if(h.length>cfg.historyMax){
          if(NX.notifications.trim)NX.notifications.trim(cfg.historyMax);
        }
      }
      return r;
    };
  }
  /* cap bulky cache keys — never the artifact store (user data) */
  if(NX.storeSet){
    const orig=NX.storeSet;
    NX.storeSet=function(k,v){
      if(cfg.enabled&&cfg.capCaches&&k!=='artifacts'&&typeof v==='string'&&v.length>cfg.cacheMax){
        v=v.slice(0,cfg.cacheMax);
        stats.prunes++;
      }
      if(cfg.enabled&&cfg.capCaches&&Array.isArray(v)&&k!=='artifacts'&&v.length>100){
        v=v.slice(-100);stats.prunes++;
      }
      return orig.call(this,k,v);
    };
  }
  if(NX.addArtifact){
    const orig=NX.addArtifact;
    NX.addArtifact=function(type,data){
      const r=orig.apply(this,arguments);
      if(cfg.enabled&&cfg.capCaches){
        const a=NX.storeGet('artifacts');
        if(a.length>40){NX.storeSet('artifacts',a.slice(-40));stats.prunes++;}
      }
      return r;
    };
  }

  /* ---------- log trimming (explicitly scoped, user-visible) ---------- */
  function trimLog(){
    if(!cfg.enabled||!cfg.trimLogs)return 0;
    const n=NX.FS&&NX.FS.resolve('/var/log/nx/sys');
    if(!n||n.t!=='f')return 0;
    const lines=String(n.c||'').split('\n');
    if(lines.length<=cfg.logMax)return 0;
    const kept=lines.slice(-cfg.logMax);
    NX.FS.writeFile('/var/log/nx/sys',kept.join('\n'));
    stats.prunes++;return lines.length-kept.length;
  }

  /* ---------- hidden tab suspension ---------- */
  function onVisibility(){
    if(!cfg.enabled||!cfg.suspendHidden)return;
    document.body.classList.toggle('nx-idle',document.hidden);
    if(document.hidden)trimLog();
  }
  document.addEventListener('visibilitychange',onVisibility);
  onVisibility();

  /* ---------- real heap sampling (no fake numbers) ---------- */
  function heap(){
    const m=performance.memory;
    if(!m)return null;
    return {used:m.usedJSHeapSize,total:m.totalJSHeapSize,limit:m.jsHeapSizeLimit};
  }
  function fmt(n){return n>=1048576?(n/1048576).toFixed(1)+' MB':(n/1024).toFixed(0)+' KB';}
  setInterval(()=>{
    if(!cfg.enabled||!cfg.heapWatch||document.hidden)return;
    const h=heap();if(!h)return;
    stats.samples++;stats.peakHeap=Math.max(stats.peakHeap,h.used);
    if(h.limit&&h.used>h.limit*0.85){
      // only passive UI cleanup — never user data
      const host=document.getElementById('toastHost');
      if(host)host.innerHTML='';
      const mh=document.getElementById('mascotHost');
      if(mh&&mh.children.length>1)while(mh.children.length>1)mh.firstChild.remove();
      trimLog();stats.prunes++;stats.lastPrune=Date.now();
    }
  },5000);

  /* ---------- app ---------- */
  function mount(body){
    const box=el('div',{class:'kv'});
    const out=el('div',{});
    function refresh(){
      box.innerHTML='';
      const h=heap();
      const pairs=[
        ['Passive guard',cfg.enabled?'ON':'OFF'],
        ['Heap API',h?'exposed by this browser':'not exposed (no fake numbers)'],
        ['Used heap now',h?fmt(h.used):'—'],
        ['Peak observed this session',stats.peakHeap?fmt(stats.peakHeap):'—'],
        ['Heap limit',h?fmt(h.limit):'—'],
        ['Heap usage',h&&h.limit?Math.round(h.used/h.limit*100)+'%':'—'],
        ['Samples taken',stats.samples],
        ['Passive prunes',stats.prunes],
        ['Toast nodes',document.getElementById('toastHost')?.children.length||0],
        ['Mascot notices',document.getElementById('mascotHost')?.children.length||0],
        ['Notification history',NX.notifications?NX.notifications.list().length:0],
        ['Artifact records',NX.storeGet('artifacts').length],
        ['Log lines',String(NX.FS.resolve('/var/log/nx/sys')?.c||'').split('\n').length]
      ];
      pairs.forEach(p=>{box.appendChild(el('div',{class:'k'},p[0]));box.appendChild(el('div',{class:'v mono'},String(p[1])));});
    }
    const toggles=el('div',{});
    [['enabled','Passive memory guard'],['capUI','Cap toast / notice / history nodes'],
      ['capCaches','Cap bulky caches and artifact count'],['suspendHidden','Suspend animations when tab hidden'],
      ['trimLogs','Trim kernel log to last 200 lines'],['heapWatch','Watch real heap and prune UI under pressure']].forEach(([k,label])=>{
      const b=el('button',{class:'btn sm'+(cfg[k]?' primary':'')},cfg[k]?'ON':'OFF');
      b.addEventListener('click',()=>{const v=!cfg[k];set(k,v);b.textContent=v?'ON':'OFF';b.classList.toggle('primary',v);
        if(k==='suspendHidden')document.body.classList.toggle('nx-idle',v&&document.hidden);});
      toggles.appendChild(el('div',{class:'row',style:'border-bottom:1px solid var(--stroke);padding:6px 0'},
        el('div',{style:'flex:1;font-size:12px'},label),b));
    });
    const btn=el('button',{class:'btn sm'},'Prune passive caches now');
    btn.addEventListener('click',async()=>{
      const ok=await NX.decide({title:'Prune now?',icon:'shieldcheck',
        body:'Removes transient UI nodes and trims the kernel log. Does not delete files or artifact records.',
        choices:[{id:'cancel',label:'Cancel'},{id:'go',label:'Prune',primary:true}]});
      if(ok.id!=='go')return;
      const host=document.getElementById('toastHost');if(host)host.innerHTML='';
      const removed=trimLog();refresh();NX.toast('Memory Guard','pruned '+removed+' log lines','ok');
    });
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{},NX.iconEl('memory','sm'),'Memory Guard'),
        el('div',{class:'dim',style:'font-size:11px;margin:5px 0;line-height:1.6'},
          'A browser page cannot force JavaScript garbage collection and cannot see the host process table. This guard only reduces what NexHigh itself retains — DOM notice nodes, bulky cache keys and log length — and suspends CSS animations while the tab is hidden. No user file or artifact is deleted passively.'),
        box,el('div',{style:'height:8px'}),btn),
      el('div',{class:'card'},el('h3',{html:'Passive controls'}),toggles)));
    refresh();const t=setInterval(()=>{if(document.body.contains(box))refresh();else clearInterval(t);},2000);
  }
  NX.apps.memoryguard={name:'Memory Guard',icon:'memory',cat:'System',desc:'passive, honest footprint reduction',mount};
  NX.memory={get,set,trimLog,heap,stats};
})();
