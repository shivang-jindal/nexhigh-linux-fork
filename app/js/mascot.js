/* ============================================================
 * NexHigh mascot notices — a small vector dino that animates in,
 * delivers a notice, then leaves. It can be pinned or dragged
 * anywhere on screen. Rectangular, branded, no emoji.
 * ============================================================ */
(() => {
  const DINO = '<svg viewBox="0 0 32 32" aria-hidden="true">'+
    '<defs><linearGradient id="nxDino" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#00ff66"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs>'+
    '<g fill="url(#nxDino)">'+
    '<rect x="3" y="12" width="5" height="7"/>'+          // tail
    '<rect x="7" y="11" width="13" height="11"/>'+        // body
    '<rect x="16" y="5" width="11" height="10"/>'+        // head
    '<rect x="18" y="3" width="3" height="3"/>'+          // spikes
    '<rect x="22" y="2" width="3" height="4"/>'+
    '<rect x="26" y="4" width="3" height="4"/>'+
    '<rect x="9" y="22" width="4" height="7"/>'+          // legs
    '<rect x="16" y="22" width="4" height="7"/>'+
    '<rect x="18" y="15" width="6" height="3"/>'+         // arm
    '</g>'+
    '<rect x="23" y="8" width="2" height="2" fill="#050a18"/>'+ // eye
    '<rect x="27" y="12" width="2" height="2" fill="#050a18"/>'+ // snout
    '</svg>';

  let host=null, seq=0;
  function ensureHost(){
    if(host&&document.body.contains(host))return host;
    host=document.getElementById('mascotHost');
    if(!host){host=el('div',{id:'mascotHost'});document.body.appendChild(host);}
    return host;
  }
  function say(title,text,opts){
    opts=opts||{};
    const h=ensureHost();
    // cap the number of visible notices
    while(h.children.length>=4)h.firstChild.remove();
    const id=++seq;
    const pinBtn=el('button',{type:'button',class:'m-act','data-act':'pin','aria-pressed':'false'},'PIN');
    const closeBtn=el('button',{type:'button',class:'m-act','data-act':'close','aria-label':'Dismiss notice'},'X');
    const bubble=el('div',{class:'mascot-note'+(opts.kind?' '+opts.kind:''),
      role: opts.kind==='bad' ? 'alert' : 'status',
      'aria-live': opts.kind==='bad' ? 'assertive' : 'polite'},
      el('div',{class:'dino',html:DINO}),
      el('div',{class:'m-body'},
        el('div',{class:'m-title'},title||'Notice'),
        el('div',{class:'m-text'},text||'')),
      el('div',{class:'m-acts'},pinBtn,closeBtn));
    const idx=h.children.length;
    bubble.style.top=(14+idx*104)+'px';
    h.appendChild(bubble);
    let pinned=!!opts.pin, timer=null;
    function dismiss(){ bubble.classList.add('leaving'); setTimeout(()=>bubble.remove(),420); }
    function schedule(){ clearTimeout(timer); if(!pinned)timer=setTimeout(dismiss,opts.duration||6000); }
    schedule();
    closeBtn.addEventListener('click',e=>{e.stopPropagation();dismiss();});
    pinBtn.addEventListener('click',e=>{
      e.stopPropagation();pinned=!pinned;
      bubble.classList.toggle('pinned',pinned);
      pinBtn.textContent=pinned?'UNPIN':'PIN';
      pinBtn.setAttribute('aria-pressed',String(pinned));
      schedule();
    });
    // drag anywhere, clamped to viewport
    let dragging=false,ox=0,oy=0;
    bubble.addEventListener('pointerdown',e=>{
      if(e.target.closest('.m-act'))return;
      dragging=true;
      const r=bubble.getBoundingClientRect();
      ox=e.clientX-r.left;oy=e.clientY-r.top;
      try{ bubble.setPointerCapture(e.pointerId); }catch(err){}
      bubble.classList.add('dragging');
    });
    bubble.addEventListener('pointermove',e=>{
      if(!dragging)return;
      const w=bubble.offsetWidth,hh=bubble.offsetHeight;
      bubble.style.left=Math.max(4,Math.min(innerWidth-w-4,e.clientX-ox))+'px';
      bubble.style.top=Math.max(34,Math.min(innerHeight-hh-4,e.clientY-oy))+'px';
    });
    const up=()=>{dragging=false;bubble.classList.remove('dragging');};
    bubble.addEventListener('pointerup',up);
    bubble.addEventListener('pointercancel',up);
    NX.sfx?.notify();
    return {id,dismiss,pin:()=>pinBtn.click(),element:bubble};
  }
  NX.mascot={say,DINO};
})();
