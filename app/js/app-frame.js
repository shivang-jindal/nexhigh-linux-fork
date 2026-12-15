/* ============================================================
 * NexHigh App Frame — fallback close + drag for standalone mounts
 * ------------------------------------------------------------
 * Normal apps opened through NX.open already get a WM titlebar with
 * close and drag. Apps mounted directly (tests, kiosk panels, or a
 * host embedding) had no way out. This wraps those mounts with a
 * small draggable header and a working close button.
 * ============================================================ */
(() => {
  'use strict';
  const FRAPPS = [
    'controlcenter','academictools','devcheck','troubleshooter','pkgdownloader',
    'aiplugins','protonvpn','nexusconsole','embeddedbrowser','nexusbrowser',
    'academicdashboard','devplatform','saasprojects'
  ];

  function frame(body, title) {
    const computed = getComputedStyle(body);
    const pos = computed.position === 'static' ? 'fixed' : computed.position;
    body.style.position = pos;
    if (pos === 'fixed' || pos === 'absolute') {
      if (!body.style.left && !body.style.top) {
        const r = body.getBoundingClientRect();
        body.style.left = Math.max(0, r.left) + 'px';
        body.style.top = Math.max(0, r.top) + 'px';
      }
    }
    const head = el('div', { class: 'nx-app-frame' },
      el('div', { class: 'nx-app-frame-title' }, title || 'Application'),
      el('div', { class: 'nx-app-frame-spacer' }),
      el('button', { class: 'nx-app-frame-close', title: 'Close application' }, '✕'));
    body.insertBefore(head, body.firstChild);
    head.querySelector('.nx-app-frame-close').addEventListener('click', () => {
      if (typeof body.onclose === 'function') body.onclose();
      body.remove();
    });
    let dragging = false, ox = 0, oy = 0;
    head.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      dragging = true;
      const r = body.getBoundingClientRect();
      ox = e.clientX - r.left; oy = e.clientY - r.top;
      try { head.setPointerCapture(e.pointerId); } catch (err) {}
    });
    head.addEventListener('pointermove', e => {
      if (!dragging) return;
      const w = body.offsetWidth, h = body.offsetHeight;
      body.style.left = Math.max(0, Math.min(innerWidth - w, e.clientX - ox)) + 'px';
      body.style.top = Math.max(0, Math.min(innerHeight - h, e.clientY - oy)) + 'px';
    });
    const up = () => { dragging = false; };
    head.addEventListener('pointerup', up);
    head.addEventListener('pointercancel', up);
    return head;
  }

  FRAPPS.forEach(id => {
    const app = NX.apps && NX.apps[id];
    if (!app || typeof app.mount !== 'function' || app.__framed) return;
    const original = app.mount;
    app.mount = function (body, win) {
      const result = original.apply(this, arguments);
      // WM-created windows already have close/drag; only frame bare mounts.
      if (!win && body && body.insertBefore && !body.querySelector(':scope > .nx-app-frame')) {
        frame(body, app.name);
      }
      return result;
    };
    app.__framed = true;
  });

  NX.appFrame = { frame, ids: FRAPPS };
})();
