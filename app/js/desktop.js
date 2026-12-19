/* ============================================================
 * NexHigh Linux — desktop shell (icons, menus, dock wiring)
 * ============================================================ */
(() => {

/* ---------- app launcher ---------- */
const launched = new Set();
try{ (JSON.parse(localStorage.getItem('nxh.launched')||'[]')).forEach(x=>launched.add(x)); }catch(e){}

NX.open = function(appId){
  const app = NX.apps[appId];
  if(!app){ NX.toast('Launcher','no app registered: '+appId,'bad'); return; }
  WM.create({
    id: appId, title: app.name + ' — NexHigh ' + app.cat,
    icon: app.icon, width: app.w || 780, height: app.h || 560,
    mount: app.mount
  });
  launched.add(appId);
  try{ localStorage.setItem('nxh.launched', JSON.stringify([...launched])); }catch(e){}
  if(launched.size >= Object.keys(NX.apps).length)
    NX.ach.unlock('all_tools');
};

/* ---------- context menu builder ---------- */
let menuEl = null;
NX.menu = function(x, y, items){
  closeMenus();
  menuEl = el('div',{id:'ctxMenu'});
  for(const it of items){
    if(it === '-'){ menuEl.appendChild(el('div',{class:'ctx-sep'})); continue; }
    const [label, fn, cls] = it;
    menuEl.appendChild(el('div',{class:'ctx-item '+(cls||''), onclick:()=>{ closeMenus(); fn?.(); }}, label));
  }
  document.body.appendChild(menuEl);
  const r = menuEl.getBoundingClientRect();
  menuEl.style.left = Math.min(x, innerWidth - r.width - 8)+'px';
  menuEl.style.top  = Math.min(y, innerHeight - r.height - 8)+'px';
};
NX.desktopMenu = function(x, y){
  const theme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  const under = document.documentElement.dataset.theme === 'undercover';
  NX.menu(x, y, [
    ['Open terminal', () => NX.openTerminal()],
    ['Nexus Browser', () => NX.open('browser')],
    ['Files', () => NX.open('files')],
    ['nxmap (recon)', () => NX.open('nmap')],
    ['HashLab', () => NX.open('hashlab')],
    '-',
    ['Undercover ' + (under ? 'OFF' : 'ON'), () => {
      document.documentElement.dataset.theme = under ? 'dark' : 'undercover';
      try{ localStorage.setItem('nxh.theme', document.documentElement.dataset.theme); }catch(e){}
      if(!under){ try{ NX.ach.unlock('undercover'); }catch(e){} }
    }],
    ['Switch theme → '+theme, () => {
      document.documentElement.dataset.theme = theme;
      try{ localStorage.setItem('nxh.theme', theme); }catch(e){}
    }],
    ['Session report', () => NX.open('report')],
    ['Settings', () => NX.open('settings')],
  ]);
};

/* ---------- start menu ---------- */
function buildStartMenu(){
  const sm = $('#startMenu'), catsBox = $('#smCategories');
  const search = $('#smSearch');
  const catList = {};
  for(const [id, app] of Object.entries(NX.apps))
    (catList[app.cat] ||= []).push([id, app]);
  catsBox.innerHTML='';
  for(const [cat, items] of Object.entries(catList)){
    const box = el('div',{class:'sm-cat'});
    box.appendChild(el('div',{class:'sm-cat-title'}, cat));
    for(const [id, app] of items){
      const item = el('div',{class:'sm-item', onclick:()=>{ closeMenus(); NX.open(id); }},
        NX.iconEl(id,'tile sm'),
        el('span',{},app.name),
        el('small',{},app.desc));
      item.dataset.search = (app.name+' '+app.desc+' '+cat).toLowerCase();
      box.appendChild(item);
    }
    catsBox.appendChild(box);
  }
  search.addEventListener('input', () => {
    const q = search.value.toLowerCase();
    catsBox.querySelectorAll('.sm-item').forEach(it =>
      it.style.display = !q || it.dataset.search.includes(q) ? '' : 'none');
  });
}

/* ---------- desktop icons + dock ---------- */
function buildDesktop(){
  const iconGrid = $('#iconGrid');
  const dock = $('#dock');
  const pinned = ['terminal','embedded','hub_security','hub_network','hub_forensics','hub_investigation','hub_utilities','hub_developer','hub_education','hub_games','devstudio','files','settings'];
  for(const id of pinned){
    const app = NX.apps[id];
    if(!app) continue;
    // desktop icon (subset)
    if(['terminal','embedded','hub_security','hub_network','hub_forensics','hub_investigation','hub_utilities','hub_developer','hub_education','hub_games','devstudio'].includes(id)){
      const ic = el('div',{class:'dicon','data-app':id, ondblclick:()=>NX.open(id)},
        NX.iconEl(id,'tile lg'), el('div',{class:'lbl'},app.name));
      ic.addEventListener('click', e => {
        document.querySelectorAll('.dicon').forEach(d=>d.classList.remove('sel'));
        ic.classList.add('sel');
      });
      iconGrid.appendChild(ic);
    }
    // dock item
    dock.appendChild(el('button',{class:'dock-item','data-app':id, 'data-tip':app.name,
      onclick:()=>NX.open(id)}, NX.iconEl(id,'tile'), el('span',{class:'dot'})));
  }
  dock.appendChild(el('button',{class:'dock-item', 'data-tip':'Show applications',
    onclick:()=>toggleStart()}, clinging('⋯'), el('span',{class:'dot'})));
}
function clinging(ch){ return el('span',{style:'font-weight:700'},ch); }

/* ---------- terminal shortcut ---------- */
NX.openTerminal = () => NX.Term.open();

/* ---------- menu management ---------- */
function toggleStart(){
  const sm = $('#startMenu');
  sm.classList.toggle('hidden');
  if(!sm.classList.contains('hidden')) $('#smSearch').focus();
}
function closeMenus(){
  $('#startMenu')?.classList.add('hidden');
  menuEl?.remove(); menuEl = null;
}

/* ---------- global wiring ---------- */
NX.desktopReady = () => {
  if(NX.applyEdition)NX.applyEdition();
  if(NX.kaliValidateTargets)NX.kaliValidateTargets();
  buildStartMenu();
  buildDesktop();
  setTimeout(()=>NX.mascot?.say("System ready","Quick settings is on the top bar. Drag me anywhere, or press PIN to keep me here.",{duration:10000}),900);
  // clocks
  const upd = () => {
    const d = new Date();
    const clk = $('#clock');
    if(clk) clk.textContent = d.toTimeString().slice(0,5) + '  ' +
      d.toLocaleDateString(undefined,{day:'2-digit', month:'short'});
  };
  upd(); setInterval(upd, 4000);

  // net badge
  const setNet = () => {
    $('#netState').textContent = navigator.onLine ? 'online' : 'offline — local tools only';
    $('#netState').style.color = navigator.onLine ? 'var(--txt-dim)' : 'var(--warn)';
  };
  setNet();
  addEventListener('online', setNet); addEventListener('offline', setNet);

  // live system-stats widget — battery / RAM / CPU threads, REAL browser APIs only
  const sbar = $('#statsBar');
  const updStats = async () => {
    if(!sbar) return;
    let st = null;
    try{ st = await NX.sysStats(); }catch(e){ return; }
    const bits = [];
    if(st.battery){
      const pct = Math.round(st.battery.level*100);
      const col = (st.battery.level < 0.2 && !st.battery.charging) ? 'var(--warn)' : 'var(--txt)';
      bits.push(`<span class="s-stat" title="battery — real Battery Status API" style="color:${col}">${NX.iconHTML('battery','sm')} ${pct}%${st.battery.charging?' +':''}</span>`);
    } else bits.push(`<span class="s-stat" title="Battery Status API not exposed by this browser (Chrome/Edge expose it) — no fake numbers, honestly" style="color:var(--txt-dim)">${NX.iconHTML('battery','sm')} —</span>`);
    if(st.heap) bits.push(`<span class="s-stat" title="JS heap — real performance.memory">${NX.iconHTML('memory','sm')} ${(st.heap.used/1048576).toFixed(0)}MB</span>`);
    else if(st.deviceGB) bits.push(`<span class="s-stat" title="device RAM — real navigator.deviceMemory">${NX.iconHTML('memory','sm')} ${st.deviceGB}GB</span>`);
    else bits.push(`<span class="s-stat" title="memory APIs hidden by this browser" style="color:var(--txt-dim)">${NX.iconHTML('memory','sm')} —</span>`);
    if(st.threads) bits.push(`<span class="s-stat" title="logical CPU threads — real navigator.hardwareConcurrency">${NX.iconHTML('cpu','sm')} ${st.threads}t</span>`);
    sbar.innerHTML = bits.join('');
  };
  if(sbar){
    updStats(); setInterval(updStats, 5000);
    sbar.addEventListener('click', () => { closeMenus(); NX.open('settings'); });
  }

  // menu button
  $('#menuBtn').addEventListener('click', e => { e.stopPropagation(); toggleStart(); });

  // desktop events
  const desk = $('#desktop');
  desk.addEventListener('click', e => {
    if(e.target.id === 'desktop' || e.target.id === 'windowLayer' || e.target.closest('#iconGrid')){
      closeMenus();
      document.querySelectorAll('.dicon').forEach(d=>d.classList.remove('sel'));
    }
  });
  desk.addEventListener('contextmenu', e => {
    if(e.target.closest('.win') || e.target.closest('#dock') || e.target.closest('#topbar')) return;
    e.preventDefault();
    NX.desktopMenu(e.clientX, e.clientY);
  });

  // keyboard
  addEventListener('keydown', e => {
    if(e.altKey && e.key.toLowerCase() === 'a'){ e.preventDefault(); toggleStart(); }
    if(e.ctrlKey && e.altKey && e.key.toLowerCase() === 't'){ e.preventDefault(); NX.openTerminal(); }
    if(e.key === 'Escape') closeMenus();
    // Window controls for the focused window (Alt+W close, Alt+M minimize,
    // Alt+Enter maximize/restore) — the mouse-free path for the shell.
    if(e.altKey && !e.ctrlKey){
      const k = e.key.toLowerCase();
      const w = NX.WM && NX.WM.focused ? NX.WM.focused() : null;
      if(w && k === 'w'){ e.preventDefault(); w.close(); }
      else if(w && k === 'm'){ e.preventDefault(); NX.WM.minimize(w); }
      else if(w && e.key === 'Enter'){ e.preventDefault(); w.toggleMax(); }
    }
  });

  // measured frame rate — REAL requestAnimationFrame timing (was a fake % before)
  {
    const fpsEl = $('#cpuBadge');
    let frames = 0, t0 = performance.now();
    const tick = () => {
      if(document.hidden){ frames=0; t0=performance.now(); requestAnimationFrame(tick); return; }
      frames++;
      const el = performance.now() - t0;
      if(el >= 1000){
        if(fpsEl) fpsEl.innerHTML = NX.iconHTML('bolt','sm') + ' ' + Math.round(frames*1000/el) + ' fps';
        frames = 0; t0 = performance.now();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
};
})();
