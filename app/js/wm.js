/* ============================================================
 * NexHigh Linux — Window Manager
 * ============================================================ */
const WM = (() => {
  const layer = () => $('#windowLayer');
  let z = 100, wins = [], cascade = 0, winSeq = 0;
  const TOPBAR = 30;

  const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  function focusables(root){
    return [...root.querySelectorAll(FOCUSABLE)].filter(x => x.offsetParent !== null || x === document.activeElement);
  }
  /* Move focus into a window: an input is the most useful target, then the
     first control, then the window itself (tabindex=-1) so it is never lost. */
  function focusInto(o){
    if(!o || o.el.classList.contains('hidden')) return;
    const list = focusables(o.body);
    const target = o.body.querySelector('input:not([type=hidden]):not([disabled]),textarea:not([disabled])') || list[0] || o.el;
    try{ target.focus(); }catch(e){}
  }

  function focus(win){
    z++;
    win.el.style.zIndex = z;
    for(const w of wins) w.el.classList.toggle('focused', w === win);
    for(const d of $('#dock').children)
      d.classList.toggle('running', wins.some(w=>w.id===d.dataset.id));
  }

  /* Keep a window reachable: the title bar (and its close button) can never
     be dragged outside the viewport. */
  function place(o, left, top){
    const w = o.el.offsetWidth || 340;
    const tb = o.el.querySelector('.win-titlebar');
    const th = tb ? tb.offsetHeight : 32;
    const minL = Math.min(0, innerWidth - w), maxL = Math.max(0, innerWidth - w);
    const maxT = Math.max(TOPBAR, innerHeight - th - 6);
    o.el.style.left = clamp(left, minL, maxL) + 'px';
    o.el.style.top  = clamp(top,  TOPBAR, maxT) + 'px';
  }

  /* One pointer gesture for drag and resize. Pointer capture keeps the events
     coming even when the cursor leaves the handle; the root class suppresses
     text selection for the duration. */
  function gesture(handle, ev, onMove){
    if(ev.button > 0) return;
    try{ handle.setPointerCapture(ev.pointerId); }catch(e){}
    document.documentElement.classList.add('nx-dragging');
    const move = e => { if(e.pointerId === ev.pointerId) onMove(e); };
    const end = e => {
      if(e && e.pointerId !== undefined && e.pointerId !== ev.pointerId) return;
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', end);
      handle.removeEventListener('pointercancel', end);
      handle.removeEventListener('lostpointercapture', end);
      try{ handle.releasePointerCapture(ev.pointerId); }catch(err){}
      document.documentElement.classList.remove('nx-dragging');
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
    handle.addEventListener('lostpointercapture', end);
  }

  function create({id, title, icon, width=680, height=460, mount, noDock}){
    if(id){
      const ex = wins.find(w => w.id === id);
      if(ex){ ex.el.classList.remove('hidden'); ex.min = false; focus(ex); focusInto(ex); return ex; }
    }
    const opener = document.activeElement;
    const winId = id || 'win' + (++cascade);
    const titleId = 'nx-win-title-' + (++winSeq);
    const dEl = el('div',{class:'win','data-app':id||'', role:'dialog', 'aria-modal':'false',
      'aria-labelledby':titleId, tabindex:'-1',
      style:`width:${Math.min(width, innerWidth-20)}px;height:${Math.min(height, innerHeight-100)}px;z-index:${++z}`});
    const wbtn = (label, glyph, fn, cls) => el('button',
      {class:'win-btn'+(cls?' '+cls:''), type:'button', title:label, 'aria-label':label, onclick:fn}, glyph);
    const maxBtn = wbtn('Maximize','□', ()=>toggleMax(o));
    const titlebar = el('div',{class:'win-titlebar'},
      el('span',{class:'win-ic'}, NX.iconEl ? NX.iconEl(id||'info','sm') : icon),
      el('span',{class:'win-title', id:titleId},title),
      el('div',{class:'win-btns'},
        wbtn('Snap left','L', ()=>NX.desks&&NX.desks.snap(o,'left')),
        wbtn('Snap right','R', ()=>NX.desks&&NX.desks.snap(o,'right')),
        wbtn('Split screen','S', ()=>NX.desks&&NX.desks.split()),
        wbtn('Minimize','–', ()=>minimize(o)),
        maxBtn,
        wbtn('Close window','✕', ()=>close(o),'close')));
    const body = el('div',{class:'win-body'});
    const rzE = el('div',{class:'rz'}), rzS = el('div',{class:'rz s'}), rzSE = el('div',{class:'rz se'});
    dEl.append(titlebar, body, rzE, rzS, rzSE);
    if(id)dEl.dataset.app=id;
    layer().appendChild(dEl);

    const o = { id: winId, el: dEl, body, title, icon, min: false, opener, maxBtn,
      desk:(NX.desks?NX.desks.current():1),
      close(){ close(o); }, toggleMax(){ toggleMax(o); } };
    place(o, 40 + (cascade%7)*34 + 60, 38 + (cascade%5)*26);

    // drag by the title bar — buttons keep their own click handlers.
    // A maximized window is restored on the first real move, not on press,
    // so double-click to maximize/restore keeps working.
    titlebar.addEventListener('pointerdown', ev => {
      if(ev.target.closest('.win-btn')) return;
      focus(o);
      let sx = ev.clientX, sy = ev.clientY, sl = dEl.offsetLeft, st = dEl.offsetTop, wasMax = o.maximized;
      gesture(titlebar, ev, e => {
        if(wasMax){
          toggleMax(o); wasMax = false;
          sl = dEl.offsetLeft; st = dEl.offsetTop; sx = e.clientX; sy = e.clientY;
        }
        place(o, sl + e.clientX - sx, st + e.clientY - sy);
      });
    });
    titlebar.addEventListener('dblclick', () => toggleMax(o));
    dEl.addEventListener('pointerdown', () => focus(o));

    // resize
    const mkRz = (h, dirX, dirY) => h.addEventListener('pointerdown', ev => {
      ev.stopPropagation(); focus(o);
      const sx=ev.clientX, sy=ev.clientY, sw=dEl.offsetWidth, sh=dEl.offsetHeight;
      gesture(h, ev, e => {
        dEl.style.width = clamp(sw + (e.clientX-sx)*dirX, 340, innerWidth)+'px';
        dEl.style.height = clamp(sh + (e.clientY-sy)*dirY, 220, innerHeight)+'px';
      });
    });
    mkRz(rzE,1,0); mkRz(rzS,0,1); mkRz(rzSE,1,1);

    // dock
    if(!noDock){
      $('#dock').appendChild(el('button',{type:'button', class:'dock-item', 'data-id':winId, 'data-tip':title,
        'aria-label':title,
        onclick: ()=> o.min ? restore(o) : o.el.classList.contains('hidden') ? (o.el.classList.remove('hidden'),focus(o)) : minimize(o)},
        (NX.iconEl ? NX.iconEl(id||'info','tile sm') : icon), el('span',{class:'dot','aria-hidden':'true'})));
    }

    wins.push(o);
    focus(o);
    NX.sfx?.open();
    if(mount) mount(body, o);
    focusInto(o);
    return o;
  }

  function minimize(o){
    o.el.classList.add('minimizing');
    setTimeout(()=>{
      // The user may have restored the window during the 150 ms animation.
      if(!o.min) return;
      o.el.classList.add('hidden');
      o.el.classList.remove('minimizing');
    }, 150);
    o.min = true;
    if(o.el.contains(document.activeElement)){
      const next = topmostVisible();
      if(next) focusInto(next); else document.activeElement?.blur?.();
    }
  }
  function restore(o){
    o.el.classList.remove('hidden','minimizing'); o.min = false; focus(o); focusInto(o);
  }
  function toggleMax(o){
    if(o.maximized){
      Object.assign(o.el.style, o.savedStyle);
      o.el.classList.remove('maximized'); o.maximized = false;
    } else {
      o.savedStyle = {left:o.el.style.left, top:o.el.style.top, width:o.el.style.width, height:o.el.style.height};
      Object.assign(o.el.style, {left:'0px', top:'30px', width:'100%', height:'calc(100% - 30px)'});
      o.el.classList.add('maximized'); o.maximized = true;
    }
    if(o.maxBtn){
      o.maxBtn.textContent = o.maximized ? '❐' : '□';
      o.maxBtn.setAttribute('aria-label', o.maximized ? 'Restore window' : 'Maximize');
      o.maxBtn.setAttribute('title', o.maximized ? 'Restore window' : 'Maximize');
      o.maxBtn.setAttribute('aria-pressed', String(!!o.maximized));
    }
  }
  function close(o){
    const hadFocus = o.el.contains(document.activeElement);
    if(o.onclose) try{ o.onclose(); }catch(e){}
    const b = o.body; try{ b.innerHTML=''; }catch(e){}
    o.el.remove();
    wins = wins.filter(w => w !== o);
    for(const d of [...$('#dock').children])
      if(d.dataset.id === o.id) d.remove();
    // Hand focus back instead of leaving it on a removed element.
    if(hadFocus){
      const next = topmostVisible();
      if(o.opener && document.contains(o.opener)){ try{ o.opener.focus(); }catch(e){} }
      else if(next) focusInto(next);
      else document.activeElement?.blur?.();
    }
    const top = topmostVisible();
    if(top) focus(top);
  }
  function topmostVisible(){
    return wins
      .filter(w => !w.el.classList.contains('hidden'))
      .sort((a,b) => (Number(b.el.style.zIndex)||0) - (Number(a.el.style.zIndex)||0))[0] || null;
  }
  function minimizeApp(id){
    const o = wins.find(w => w.id === id);
    if(o) o.el.classList.add('hidden');
  }
  function focusApp(id){
    const o = wins.find(w => w.id === id);
    if(o){ o.el.classList.remove('hidden'); o.min=false; focus(o); }
  }

  return { create, focus, close, focusApp, minimizeApp, minimize, restore, toggleMax,
    focused: ()=> wins.find(w => w.el.classList.contains('focused') && !w.el.classList.contains('hidden')) || topmostVisible(),
    list: ()=>wins };
})();
NX.WM = WM;
