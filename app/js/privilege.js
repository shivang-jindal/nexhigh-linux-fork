/* ============================================================
 * NexHigh Linux — Privilege protection (Windows UAC-style gate)
 * HONESTY-FIRST: this is a browser simulation. Approving only
 * flips an in-page flag; it grants no real OS privileges.
 * ============================================================ */
(() => {
  var KEY = 'nxh.priv';
  var state = { protect: true, active: false };
  try {
    var s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && typeof s === 'object') {
      state.protect = s.protect !== false;
      state.active = !!s.active;
    }
  } catch (e) {}

  function save(){
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function push(){
    save();
    updateBadge();
    if (window.NX && NX.Term && NX.Term.refreshPrompts) NX.Term.refreshPrompts();
  }

  /* ---------- top-bar privilege badge ---------- */
  function ensureBadge(){
    if (document.getElementById('privBadge')) return document.getElementById('privBadge');
    var bar = document.querySelector('.topbar-right');
    if (!bar) return null;
    var b = el('span', { id:'privBadge', class:'priv-badge', title:'Privilege protection — click to toggle',
      role:'button', tabindex:'0', 'aria-label':'Privilege protection mode' });
    bar.insertBefore(b, bar.firstChild);
    var toggle = function(){
      NX.cmds.protect.r(mkIO(), state.protect ? ['off'] : ['on'], '', {cwd:'/'});
    };
    b.addEventListener('click', toggle);
    b.addEventListener('keydown', function(e){
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
    return b;
  }
  function mkIO(){
    return { print:function(){}, err:function(){}, warn:function(){}, ok:function(){}, dim:function(){}, clear:function(){} };
  }
  function updateBadge(){
    var b = ensureBadge(); if (!b) return;
    if (state.active) { b.textContent = 'ROOT'; b.className = 'priv-badge root'; }
    else if (state.protect) { b.textContent = 'PROTECTED'; b.className = 'priv-badge protected'; }
    else { b.textContent = 'UNPROTECTED'; b.className = 'priv-badge unprotected'; }
  }
  document.addEventListener('DOMContentLoaded', updateBadge);
  setTimeout(updateBadge, 50);

  /* ---------- UAC-style confirmation dialog ---------- */
  function requestUAC(label, onYes){
    var prevFocus = document.activeElement;
    var overlay = el('div', { class:'uac-overlay' });
    var titleId = 'uac-title', msgId = 'uac-msg';
    var noBtn = el('button', { class:'btn danger', type:'button', onclick:function(){ done(false); } }, 'No');
    var yesBtn = el('button', { class:'btn primary', type:'button', onclick:function(){ done(true); } }, 'Yes');
    var box = el('div', { class:'uac-dialog', role:'alertdialog', 'aria-modal':'true',
        'aria-labelledby':titleId, 'aria-describedby':msgId },
      el('div', { class:'uac-shield', 'aria-hidden':'true' }, el('span',{html:NX.brandHTML()})),
      el('div', { class:'uac-title', id:titleId }, 'User Account Control'),
      el('div', { class:'uac-msg', id:msgId },
        el('b', {}, 'Do you want to allow this action to make changes to your device?'),
        el('div', { class:'uac-app' }, 'App: ' + label + '  ·  Publisher: NexHigh Systems')),
      el('div', { class:'uac-note' }, 'Simulation — approval only changes an in-browser flag; no real OS privileges are granted.'),
      el('div', { class:'uac-buttons' }, noBtn, yesBtn));
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    noBtn.focus();
    function done(v){
      overlay.remove(); document.removeEventListener('keydown', onKey);
      if (prevFocus && document.contains(prevFocus)) { try { prevFocus.focus(); } catch (e) {} }
      if (v) onYes();
    }
    function onKey(e){
      if (e.key === 'Escape') { e.preventDefault(); done(false); }
      else if (e.key === 'Tab') {
        // Two actions only: keep Tab inside the consent dialog.
        e.preventDefault();
        (document.activeElement === noBtn ? yesBtn : noBtn).focus();
      }
    }
    document.addEventListener('keydown', onKey);
    overlay.addEventListener('click', function(e){ if (e.target === overlay) done(false); });
  }

  /* ---------- public API ---------- */
  NX.priv = {
    get active(){ return state.active; },
    get protect(){ return state.protect; },
    enter: function(io, force){
      if (state.active) { io.ok('already in root mode'); return; }
      function grant(){
        state.active = true; push();
        io.ok('root mode ACTIVE — prompt switched to # (privileged).');
        io.dim('honest: browser-only privilege flag; nothing on the host OS changed.');
        try { NX.ach.unlock('first_boot'); } catch (e) {}
      }
      if (!state.protect || force) { grant(); return; }
      io.warn('privilege protection is ON — requesting approval…');
      requestUAC('nxsh — root mode', grant);
    },
    leave: function(io){ state.active = false; push(); io.ok('root mode OFF — back to operator shell.'); }
  };

  /* ---------- commands ---------- */
  NX.cmds = NX.cmds || {};
  NX.cmds.root = { name:'root', desc:'enter privileged root mode (UAC-gated)', usage:'[-f]',
    r:function(io, a){
      if (a && a.indexOf('-f') >= 0) { // force still logs honestly
        io.warn('-f: bypass requested (protection flag respected unless disabled).');
      }
      NX.priv.enter(io, false);
    } };
  NX.cmds.unroot = { name:'unroot', desc:'leave root mode', usage:'',
    r:function(io){ NX.priv.leave(io); } };
  NX.cmds.protect = { name:'protect', desc:'enable/disable privilege protection', usage:'on|off|status',
    r:function(io, a){
      var v = (a && a[0] || 'status').toLowerCase();
      if (v === 'on') { state.protect = true; push(); io.ok('privilege protection ENABLED — UAC prompt required to enter root.'); }
      else if (v === 'off') { state.protect = false; push(); io.warn('privilege protection DISABLED — root mode now enters without prompt.'); }
      else {
        io.print('privilege protection: ' + (state.protect ? 'ON' : 'OFF'));
        io.print('root mode: ' + (state.active ? 'ACTIVE' : 'inactive'));
        io.dim('usage: protect on | protect off | protect status  ·  root  ·  unroot');
      }
    } };
})();
