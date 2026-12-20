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
let menuEl = null, menuReturnFocus = null;
NX.menu = function(x, y, items){
  closeMenus();
  menuReturnFocus = document.activeElement;
  // Reuse the markup container from index.html: two elements with id
  // "ctxMenu" would be an invalid document and break every lookup.
  menuEl = $('#ctxMenu') || el('div',{id:'ctxMenu'});
  if(!menuEl.isConnected) document.body.appendChild(menuEl);
  menuEl.className = '';
  menuEl.innerHTML = '';
  menuEl.setAttribute('role','menu');
  menuEl.setAttribute('aria-label','Context menu');
  menuEl.setAttribute('tabindex','-1');
  for(const it of items){
    if(it === '-'){ menuEl.appendChild(el('div',{class:'ctx-sep', role:'separator'})); continue; }
    const [label, fn, cls] = it;
    menuEl.appendChild(el('button',{type:'button', class:'ctx-item '+(cls||''),
      role:'menuitem', tabindex:'-1',
      onclick:()=>{ closeMenus(); fn?.(); }}, label));
  }
  menuEl.onkeydown = e => {
    const entries = [...menuEl.querySelectorAll('.ctx-item')];
    const i = entries.indexOf(document.activeElement);
    if(e.key === 'ArrowDown'){ e.preventDefault(); entries[(i+1) % entries.length]?.focus(); }
    else if(e.key === 'ArrowUp'){ e.preventDefault(); entries[(i-1+entries.length) % entries.length]?.focus(); }
    else if(e.key === 'Home'){ e.preventDefault(); entries[0]?.focus(); }
    else if(e.key === 'End'){ e.preventDefault(); entries[entries.length-1]?.focus(); }
    else if(e.key === 'Escape'){ e.preventDefault(); closeMenus(true); }
    else if(e.key === 'Tab'){ closeMenus(false); }
  };
  const r = menuEl.getBoundingClientRect();
  menuEl.style.left = Math.min(x, innerWidth - r.width - 8)+'px';
  menuEl.style.top  = Math.min(y, innerHeight - r.height - 8)+'px';
  menuEl.querySelector('.ctx-item')?.focus();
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
  if(!sm || !catsBox || !search) return;
  const catList = {};
  for(const [id, app] of Object.entries(NX.apps))
    (catList[app.cat] ||= []).push([id, app]);
  catsBox.innerHTML='';
  let catIndex = 0;
  for(const [cat, items] of Object.entries(catList)){
    const titleId = 'sm-cat-' + (++catIndex);
    const box = el('div',{class:'sm-cat', role:'group', 'aria-labelledby':titleId});
    box.appendChild(el('div',{class:'sm-cat-title', id:titleId, role:'heading', 'aria-level':'2'}, cat));
    for(const [id, app] of items){
      const item = el('button',{type:'button', class:'sm-item', 'data-app':id,
        onclick:()=>{ closeMenus(); NX.open(id); }},
        NX.iconEl(id,'tile sm'),
        el('span',{},app.name),
        el('small',{},app.desc));
      item.dataset.search = (app.name+' '+app.desc+' '+cat).toLowerCase();
      box.appendChild(item);
    }
    catsBox.appendChild(box);
  }
  const visibleItems = () => [...catsBox.querySelectorAll('.sm-item')]
    .filter(it => it.offsetParent !== null);
  search.addEventListener('input', () => {
    const q = search.value.toLowerCase();
    catsBox.querySelectorAll('.sm-item').forEach(it =>
      it.style.display = !q || it.dataset.search.includes(q) ? '' : 'none');
    const n = visibleItems().length;
    const count = $('#smCount');
    if(count) count.textContent = q ? n + (n === 1 ? ' application matches' : ' applications match') : '';
  });
  search.addEventListener('keydown', e => {
    if(e.key === 'ArrowDown'){ e.preventDefault(); visibleItems()[0]?.focus(); }
    else if(e.key === 'Escape'){ e.preventDefault(); closeMenus(true); }
  });
  sm.addEventListener('keydown', e => {
    const items = visibleItems();
    const i = items.indexOf(document.activeElement);
    if(e.key === 'ArrowDown'){ e.preventDefault(); (items[i+1] || items[0])?.focus(); }
    else if(e.key === 'ArrowUp'){ e.preventDefault(); i <= 0 ? search.focus() : items[i-1].focus(); }
    else if(e.key === 'Home' && document.activeElement !== search){ e.preventDefault(); items[0]?.focus(); }
    else if(e.key === 'End'){ e.preventDefault(); items[items.length-1]?.focus(); }
    else if(e.key === 'Escape'){ e.preventDefault(); closeMenus(true); }
  });
}

/* ---------- desktop icons + dock ---------- */
function buildDesktop(){
  const iconGrid = $('#iconGrid');
  const dock = $('#dock');
  if(iconGrid){ iconGrid.setAttribute('role','group'); iconGrid.setAttribute('aria-label','Desktop icons'); }
  if(dock){ dock.setAttribute('role','navigation'); dock.setAttribute('aria-label','Dock'); }
  const defaults = ['terminal','embedded','hub_security','hub_network','hub_forensics','hub_investigation','hub_utilities','hub_developer','hub_education','hub_games','devstudio','files','settings'];
  const defaultDesktop = ['terminal','embedded','hub_security','hub_network','hub_forensics','hub_investigation','hub_utilities','hub_developer','hub_education','hub_games','devstudio'];
  // Classroom editions get a focused dock (study / teaching apps first);
  // Developer and Admin keep the full workstation dock.
  const pinned = (NX.editionPolicy && NX.editionPolicy.dock()) || defaults;
  const onDesktop = (NX.editionPolicy && NX.editionPolicy.desktop()) || defaultDesktop;
  for(const id of pinned){
    const app = NX.apps[id];
    if(!app) continue;
    // desktop icon (subset)
    if(iconGrid && onDesktop.includes(id)){
      const select = () => {
        iconGrid.querySelectorAll('.dicon').forEach(d => {
          d.classList.remove('sel'); d.setAttribute('aria-pressed','false');
        });
        ic.classList.add('sel'); ic.setAttribute('aria-pressed','true');
      };
      const ic = el('button',{type:'button', class:'dicon', 'data-app':id,
        'aria-label':app.name, 'aria-pressed':'false',
        ondblclick:()=>NX.open(id)}, NX.iconEl(id,'tile lg'), el('div',{class:'lbl'},app.name));
      ic.addEventListener('click', select);
      ic.addEventListener('keydown', e => {
        if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); select(); NX.open(id); }
        else if(e.key === 'ArrowDown' || e.key === 'ArrowRight'){
          e.preventDefault(); const all=[...iconGrid.querySelectorAll('.dicon')];
          all[(all.indexOf(ic)+1) % all.length]?.focus();
        } else if(e.key === 'ArrowUp' || e.key === 'ArrowLeft'){
          e.preventDefault(); const all=[...iconGrid.querySelectorAll('.dicon')];
          all[(all.indexOf(ic)-1+all.length) % all.length]?.focus();
        } else if(e.key === 'Home'){ e.preventDefault(); iconGrid.querySelector('.dicon')?.focus(); }
        else if(e.key === 'End'){ e.preventDefault(); [...iconGrid.querySelectorAll('.dicon')].pop()?.focus(); }
      });
      iconGrid.appendChild(ic);
    }
    // dock item
    if(dock) dock.appendChild(el('button',{type:'button', class:'dock-item', 'data-app':id,
      'data-tip':app.name, 'aria-label':app.name, title:app.name,
      onclick:()=>NX.open(id)}, NX.iconEl(id,'tile'), el('span',{class:'dot','aria-hidden':'true'})));
  }
  if(dock) dock.appendChild(el('button',{type:'button', class:'dock-item', 'data-tip':'Show applications',
    'aria-label':'Show applications', 'aria-haspopup':'dialog', 'aria-expanded':'false',
    onclick:()=>toggleStart()}, clinging('⋯'), el('span',{class:'dot','aria-hidden':'true'})));
}
function clinging(ch){ return el('span',{style:'font-weight:700'},ch); }

/* ---------- terminal shortcut ---------- */
NX.openTerminal = () => NX.Term.open();

/* ---------- menu management ---------- */
function syncStartState(){
  const open = !$('#startMenu')?.classList.contains('hidden');
  $('#menuBtn')?.setAttribute('aria-expanded', String(open));
  $('#dock button[aria-haspopup]')?.setAttribute('aria-expanded', String(open));
}
function toggleStart(){
  const sm = $('#startMenu');
  if(!sm) return;
  sm.classList.toggle('hidden');
  syncStartState();
  if(!sm.classList.contains('hidden')) $('#smSearch').focus();
}
function closeMenus(restoreFocus){
  const sm = $('#startMenu');
  const startWasOpen = sm && !sm.classList.contains('hidden');
  sm?.classList.add('hidden');
  syncStartState();
  const ret = menuReturnFocus;
  if(menuEl){ menuEl.classList.add('hidden'); menuEl.innerHTML = ''; menuEl = null; menuReturnFocus = null; }
  if(restoreFocus){
    if(ret && document.contains(ret) && !ret.closest('.hidden')) ret.focus();
    else if(startWasOpen) $('#menuBtn')?.focus();
  }
}

/* ---------- global wiring ---------- */
NX.desktopReady = () => {
  NX.desktopReadyAt = performance.now();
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
    sbar.setAttribute('role','button');
    sbar.setAttribute('tabindex','0');
    sbar.setAttribute('aria-label','System statistics — open Settings');
    const openSettings = () => { closeMenus(); NX.open('settings'); };
    sbar.addEventListener('click', openSettings);
    sbar.addEventListener('keydown', e => {
      if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openSettings(); }
    });
  }

  // menu button
  $('#menuBtn').addEventListener('click', e => { e.stopPropagation(); toggleStart(); });

  // desktop events
  const desk = $('#desktop');
  desk.addEventListener('click', e => {
    if(e.target.id === 'desktop' || e.target.id === 'windowLayer' || e.target.closest('#iconGrid')){
      closeMenus();
      document.querySelectorAll('.dicon').forEach(d => {
        d.classList.remove('sel'); d.setAttribute('aria-pressed','false');
      });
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
    if(e.key === 'Escape') closeMenus(true);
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
