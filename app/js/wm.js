/* ============================================================
 * NexHigh Linux — Window Manager
 * ============================================================ */
const WM = (() => {
  const layer = () => $('#windowLayer');
  let z = 100, wins = [], cascade = 0;

  function focus(win){
    z++;
    win.el.style.zIndex = z;
    for(const w of wins) w.el.classList.toggle('focused', w === win);
    for(const d of $('#dock').children)
      d.classList.toggle('running', wins.some(w=>w.id===d.dataset.id));
  }

  function create({id, title, icon, width=680, height=460, mount, noDock}){
    if(id){
      const ex = wins.find(w => w.id === id);
      if(ex){ ex.el.classList.remove('hidden'); focus(ex); return ex; }
    }
    const winId = id || 'win' + (++cascade);
    const dEl = el('div',{class:'win','data-app':id||'', style:`width:${Math.min(width, innerWidth-20)}px;height:${Math.min(height, innerHeight-100)}px;left:${40 + (cascade%7)*34 + 60}px;top:${38 + (cascade%5)*26}px;z-index:${++z}`});
    const titlebar = el('div',{class:'win-titlebar'},
      el('span',{class:'win-ic'}, NX.iconEl ? NX.iconEl(id||'info','sm') : icon),
      el('span',{class:'win-title'},title),
      el('div',{class:'win-btns'},
        el('button',{class:'win-btn',title:'Snap left',onclick:()=>NX.desks&&NX.desks.snap(o,'left')}, 'L'),
        el('button',{class:'win-btn',title:'Snap right',onclick:()=>NX.desks&&NX.desks.snap(o,'right')}, 'R'),
        el('button',{class:'win-btn',title:'Split screen',onclick:()=>NX.desks&&NX.desks.split()}, 'S'),
        el('button',{class:'win-btn',title:'Minimize',onclick:()=>minimize(o)}, '–'),
        el('button',{class:'win-btn',title:'Maximize',onclick:()=>toggleMax(o)}, '□'),
        el('button',{class:'win-btn close',title:'Close',onclick:()=>close(o)}, '✕')));
    const body = el('div',{class:'win-body'});
    const rzE = el('div',{class:'rz'}), rzS = el('div',{class:'rz s'}), rzSE = el('div',{class:'rz se'});
    dEl.append(titlebar, body, rzE, rzS, rzSE);
    if(id)dEl.dataset.app=id;
    layer().appendChild(dEl);

    const o = { id: winId, el: dEl, body, title, icon, min: false, desk:(NX.desks?NX.desks.current():1),
      close(){ close(o); } };

    // drag
    titlebar.addEventListener('pointerdown', ev => {
      if(ev.target.closest('.win-btn')) return;
      focus(o);
      const r = dEl.getBoundingClientRect();
      if(o.maximized) toggleMax(o);
      const sx = ev.clientX, sy = ev.clientY;
      const sl = r.left, st = r.top;
      const mv = e => { dEl.style.left = clamp(sl+e.clientX-sx, 0, innerWidth-80)+'px';
                        dEl.style.top = clamp(st+e.clientY-sy, 30, innerHeight-40)+'px'; };
      const up = () => { removeEventListener('pointermove',mv); removeEventListener('pointerup',up); };
      addEventListener('pointermove',mv); addEventListener('pointerup',up);
    });
    titlebar.addEventListener('dblclick', () => toggleMax(o));
    dEl.addEventListener('pointerdown', () => focus(o));

    // resize
    const mkRz = (h, dirX, dirY) => h.addEventListener('pointerdown', ev => {
      ev.stopPropagation(); focus(o);
      const r = dEl.getBoundingClientRect(), sx=ev.clientX, sy=ev.clientY, sw=r.width, sh=r.height;
      const mv = e => {
        dEl.style.width = clamp(sw + (e.clientX-sx)*dirX, 340, innerWidth)+'px';
        dEl.style.height = clamp(sh + (e.clientY-sy)*dirY, 220, innerHeight)+'px';
      };
      const up = () => { removeEventListener('pointermove',mv); removeEventListener('pointerup',up); };
      addEventListener('pointermove',mv); addEventListener('pointerup',up);
    });
    mkRz(rzE,1,0); mkRz(rzS,0,1); mkRz(rzSE,1,1);

    // dock
    if(!noDock){
      $('#dock').appendChild(el('button',{class:'dock-item', 'data-id':winId, 'data-tip':title,
        onclick: ()=> o.min ? restore(o) : o.el.classList.contains('hidden') ? (o.el.classList.remove('hidden'),focus(o)) : minimize(o)},
        (NX.iconEl ? NX.iconEl(id||'info','tile sm') : icon), el('span',{class:'dot'})));
    }

    wins.push(o);
    focus(o);
    NX.sfx?.open();
    if(mount) mount(body, o);
    return o;
  }

  function minimize(o){
    o.el.classList.add('minimizing');
    setTimeout(()=>{ o.el.classList.add('hidden'); o.el.classList.remove('minimizing'); }, 150);
    o.min = true;
  }
  function restore(o){
    o.el.classList.remove('hidden'); o.min = false; focus(o);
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
  }
  function close(o){
    if(o.onclose) try{ o.onclose(); }catch(e){}
    const b = o.body; try{ b.innerHTML=''; }catch(e){}
    o.el.remove();
    wins = wins.filter(w => w !== o);
    for(const d of [...$('#dock').children])
      if(d.dataset.id === o.id) d.remove();
  }
  function minimizeApp(id){
    const o = wins.find(w => w.id === id);
    if(o) o.el.classList.add('hidden');
  }
  function focusApp(id){
    const o = wins.find(w => w.id === id);
    if(o){ o.el.classList.remove('hidden'); o.min=false; focus(o); }
  }

  return { create, focus, close, focusApp, minimizeApp, list: ()=>wins };
})();
NX.WM = WM;
