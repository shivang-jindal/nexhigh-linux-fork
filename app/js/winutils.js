/* ============================================================
 * NexHigh Windows-style utilities — real local implementations.
 * Disk cleanup, magnifier, backup helpers.
 * ============================================================ */
(() => {
  function walkSize(n){return n.t==='f'?String(n.c||'').length:Object.values(n.c||{}).reduce((s,x)=>s+walkSize(x),0);}
  function scan(){
    const targets=['/tmp','/var/log/nx','/home/nexhigh/.trash'];
    const rows=[];
    targets.forEach(p=>{
      const n=NX.FS.resolve(p);if(!n||n.t!=='d')return;
      Object.keys(n.c).forEach(k=>{
        const child=n.c[k],path=p+'/'+k,size=walkSize(child);
        rows.push({path,size,type:child.t});
      });
    });
    const logs=NX.FS.resolve('/var/log/nx/sys');
    if(logs&&logs.t==='f'){
      const lines=String(logs.c||'').split('\n').length;
      rows.push({path:'/var/log/nx/sys (lines)',size:Math.max(0,(lines-200)*40),type:'trim',lines});
    }
    return {rows,total:rows.reduce((s,r)=>s+r.size,0)};
  }
  function clean(){
    const s=scan();let removed=0;
    s.rows.forEach(r=>{
      if(r.type==='trim'){
        const n=NX.FS.resolve('/var/log/nx/sys');
        if(n&&n.t==='f'){const lines=String(n.c||'').split('\n').slice(-200);NX.FS.writeFile('/var/log/nx/sys',lines.join('\n'));removed+=r.size;}
        return;
      }
      const r2=NX.FS.rm(r.path,undefined,true);if(!r2.err)removed+=r.size;
    });
    return removed;
  }
  let zoomLevel=100;
  function zoom(v){
    zoomLevel=Math.max(50,Math.min(200,Number(v)||100));
    document.documentElement.style.zoom=(zoomLevel/100);
    try{localStorage.setItem('nxh.zoom',String(zoomLevel));}catch(e){}
    return zoomLevel;
  }
  try{zoomLevel=parseInt(localStorage.getItem('nxh.zoom')||'100',10)||100;}catch(e){}
  zoom(zoomLevel);
  addEventListener('keydown',e=>{
    if(e.ctrlKey&&(e.key==='+'||e.key==='=')){e.preventDefault();zoom(zoomLevel+10);}
    if(e.ctrlKey&&e.key==='-'){e.preventDefault();zoom(zoomLevel-10);}
    if(e.ctrlKey&&e.key==='0'){e.preventDefault();zoom(100);}
  });
  function backup(){
    const out={};
    Object.keys(localStorage).filter(k=>k.indexOf('nxh.')===0).forEach(k=>out[k]=localStorage.getItem(k));
    return JSON.stringify(out,null,2);
  }
  NX.winutils={scan,clean,zoom,backup,level:()=>zoomLevel};
})();
