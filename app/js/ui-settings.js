/* ============================================================
 * NexHigh UI Preferences — layouts, notifications, display
 * ------------------------------------------------------------
 * Persists user choices and applies them to <html> data attributes so
 * the CSS in base.css / layouts.css controls every surface.
 * ============================================================ */
(() => {
  'use strict';
  const KEY = 'nxh.uiPrefs.v1';
  const EDITION_LAYOUT = (window.NX_EDITION && NX_EDITION.layout) || 'hacker';
  const DEFAULTS = {
    layout: EDITION_LAYOUT,  // hacker | professional — edition-specific on first run
    notify: 'bottom',        // both | bottom | top  — one stack by default
    fontScale: 1,            // 0.85 - 1.35
    animations: 'on',        // on | off
    density: 'normal',       // normal | compact
    mascot: 'off'            // off | toast | bubble — mascot tips used to create
                             // a second popup at the top; off by default now
  };

  let prefs;
  try { prefs = Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(KEY) || '{}')); }
  catch (e) { prefs = Object.assign({}, DEFAULTS); }

  function save() { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {} }

  function apply() {
    const root = document.documentElement;
    root.dataset.layout = prefs.layout;
    root.dataset.notify = prefs.notify;
    root.dataset.animations = prefs.animations;
    root.dataset.density = prefs.density;
    root.dataset.mascot = prefs.mascot;
    root.style.setProperty('--nx-font-scale', String(prefs.fontScale));
    root.style.setProperty('--nx-density', prefs.density === 'compact' ? '0.8' : '1');
    save();
    document.dispatchEvent(new CustomEvent('nxh:prefs', { detail: Object.assign({}, prefs) }));
  }

  function get(key) { return key ? prefs[key] : Object.assign({}, prefs); }
  function set(key, value) {
    if (!(key in DEFAULTS)) return false;
    prefs[key] = value;
    apply();
    return true;
  }
  function reset() {
    prefs = Object.assign({}, DEFAULTS);
    apply();
    if (NX.wallpapers && WALL_FOR_LAYOUT[prefs.layout]) NX.wallpapers.apply(WALL_FOR_LAYOUT[prefs.layout]);
  }

  /* ---- route notifications so only the chosen popup is used ---- */
  const originalToast = NX.toast;
  NX.toast = function (title, msg, kind, timeout) {
    return originalToast.call(this, title, msg, kind, timeout);
  };

  // Achievements use a separate top-right host. When the user chooses a single
  // popup location, mirror achievement unlocks into the chosen toast host.
  const achHost = document.getElementById('achToast');
  if (achHost) {
    let mirroring = false;
    new MutationObserver(() => {
      if (prefs.notify === 'both') return;
      if (!achHost.classList.contains('show') || mirroring) return;
      const text = achHost.textContent || '';
      mirroring = true;
      const nameEl = achHost.querySelector('.a-name');
      const desEl = achHost.querySelector('.a-des');
      NX.toast('Achievement', (nameEl ? nameEl.textContent : 'Unlocked') +
        (desEl ? ' — ' + desEl.textContent : ''), 'ok', 5000);
      achHost.classList.remove('show');
      setTimeout(() => { mirroring = false; }, 100);
    }).observe(achHost, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---- mascot tips: no second popup by default ---- */
  if (NX.mascot && typeof NX.mascot.say === 'function') {
    const originalSay = NX.mascot.say;
    NX.mascot.say = function (title, text, opts) {
      if (prefs.mascot === 'off') {
        return { id: -1, dismiss() {}, pin() {}, element: null };
      }
      if (prefs.mascot === 'toast') {
        return NX.toast(title || 'Notice', text || '',
          (opts && opts.kind) || 'ok', (opts && opts.duration) || 5000);
      }
      return originalSay.call(this, title, text, opts);
    };
  }

  /* ---- layout changes also select a matching custom 3D wallpaper ---- */
  const WALL_FOR_LAYOUT = { hacker: 'nexhigh3d', professional: 'nexhighpro3d' };
  function applyLayout(id) {
    set('layout', id);
    if (NX.wallpapers && WALL_FOR_LAYOUT[id]) {
      NX.wallpapers.apply(WALL_FOR_LAYOUT[id]);
      NX.toast('Layout', id + ' · ' + (id === 'hacker' ? 'Obsidian 3D' : 'Clarity 3D'), 'ok');
    }
  }

  /* ---- command-line access ---- */
  NX.cmds = NX.cmds || {};
  NX.cmds.uiprefs = {
    name: 'uiprefs',
    desc: 'view or change interface layout, notifications and display',
    usage: 'uiprefs [layout hacker|professional] [notify both|bottom|top] [font 0.85-1.35]',
    r: (io, a) => {
      if (!a[0]) {
        io.print('Interface preferences:');
        io.print(JSON.stringify(get(), null, 2));
        io.dim('Change with: uiprefs layout professional | uiprefs notify top | uiprefs font 1.1');
        return;
      }
      if (a[0] === 'layout' && ['hacker', 'professional'].includes(a[1])) {
        applyLayout(a[1]); io.ok('layout → ' + a[1]); return;
      }
      if (a[0] === 'notify' && ['both', 'bottom', 'top'].includes(a[1])) {
        set('notify', a[1]); io.ok('notifications → ' + a[1]); return;
      }
      if (a[0] === 'mascot' && ['off', 'toast', 'bubble'].includes(a[1])) {
        set('mascot', a[1]); io.ok('mascot tips → ' + a[1]); return;
      }
      if (a[0] === 'font') {
        const v = parseFloat(a[1]);
        if (v >= 0.85 && v <= 1.35) { set('fontScale', v); io.ok('font scale → ' + v); }
        else io.error('font scale must be between 0.85 and 1.35');
        return;
      }
      io.error('unknown preference');
    }
  };

  apply();
  NX.uiPrefs = { get, set, reset, apply, applyLayout, DEFAULTS };
})();
