/* ============================================================
 * NexHigh virtual desks + split-screen tiling.
 * Windows belong to a desk; switching desks hides other windows.
 * Snap supports left/right/top/bottom/full and a two-window split.
 * ============================================================ */
(() => {
  const COUNT=4;
  let current=1,desks={};
  for(let i=1;i<=COUNT;i++)desks[i]={};
  function wm(){return NX.WM;}
  function apply(){
    const all=wm()?wm().list():[];
    all.forEach(o=>o.el.classList.toggle('offdesk',!!o.desk&&o.desk!==current));
    all.forEach(o=>{
      const d=document.querySelector('#dock .dock-item[data-id="'+o.id+'"]');
      if(d)d.classList.toggle('offdesk',!!o.desk&&o.desk!==current);
    });
    const b=document.getElementById('deskBtn');
    if(b){ b.innerHTML=NX.iconHTML('grid','sm')+' D'+current;
      b.setAttribute('aria-label','Desks — desk '+current+' of '+COUNT+' (Alt+1-4, Alt+` cycles, Alt+T split)'); }
  }
  function switchTo(n){
    n=Math.max(1,Math.min(COUNT,Number(n)||1));
    if(n===current)return;
    const all=wm()?wm().list():[];
    all.forEach(o=>{if(o.desk===current)desks[current][o.id]=true;});
    current=n;apply();
    const vis=all.filter(o=>o.desk===current&&!o.min&&!o.el.classList.contains('hidden'));
    if(vis.length)wm().focus(vis[vis.length-1]);
    NX.toast('Desk','Desk '+current,'ok');
  }
  function move(o,n){
    if(!o)return;
    n=Math.max(1,Math.min(COUNT,Number(n)||current));
    o.desk=n;apply();
  }
  function snap(o,side){
    if(!o)return;
    const el2=o.el,st=el2.style;
    if(!o.snapSaved&&!o.maximized)
      o.snapSaved={left:st.left,top:st.top,width:st.width,height:st.height};
    if(o.maximized&&wm().toggleMax)wm().toggleMax(o);
    const H='calc(100% - 30px)';
    if(side==='left')Object.assign(st,{left:'0px',top:'30px',width:'50%',height:H});
    else if(side==='right')Object.assign(st,{left:'50%',top:'30px',width:'50%',height:H});
    else if(side==='top')Object.assign(st,{left:'0px',top:'30px',width:'100%',height:'50%'});
    else if(side==='bottom')Object.assign(st,{left:'0px',top:'calc(30px + 50%)',width:'100%',height:'50%'});
    else if(side==='full')Object.assign(st,{left:'0px',top:'30px',width:'100%',height:H});
    else if(side==='restore'&&o.snapSaved){Object.assign(st,o.snapSaved);o.snapSaved=null;}
    el2.classList.add('snapped');
    if(wm().focus)wm().focus(o);
  }
  function split(){
    const all=(wm()?wm().list():[]).filter(o=>o.desk===current&&!o.min&&!o.el.classList.contains('hidden'));
    if(all.length<2){NX.toast('Split screen','open at least two windows on this desk','warn');return;}
    snap(all[all.length-2],'left');snap(all[all.length-1],'right');
    NX.toast('Split screen','two windows tiled left / right','ok');
  }
  function wire(){
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wire);
    const b=document.getElementById('deskBtn');
    if(b&&!b.dataset.wired){b.dataset.wired='1';b.addEventListener('click',()=>switchTo(current===COUNT?1:current+1));}
    apply();
  }
  addEventListener('keydown',e=>{
    if(e.altKey&&/^[1-4]$/.test(e.key)){e.preventDefault();switchTo(+e.key);}
    if(e.altKey&&(e.key==='`'||e.key==='~')){e.preventDefault();switchTo(current===COUNT?1:current+1);}
    if(e.altKey&&e.key.toLowerCase()==='t'){e.preventDefault();split();}
  });
  NX.desks={COUNT,current:()=>current,switchTo,move,apply,snap,split};
  wire();
})();
