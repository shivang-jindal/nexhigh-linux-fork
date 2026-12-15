/* ============================================================
 * NexHigh Troubleshooter — real, browser-observable diagnostics
 * Detects actual faults and gives concrete advice. No simulated checks.
 * ============================================================ */
(() => {
  'use strict';

  function ok(name, detail) { return { name, status: 'ok', detail, advice: '' }; }
  function warn(name, detail, advice) { return { name, status: 'warn', detail, advice }; }
  function fail(name, detail, advice) { return { name, status: 'fail', detail, advice }; }

  async function scan() {
    const r = [];
    const root = document.documentElement;

    // Persistence
    try {
      localStorage.setItem('__nx_diag', '1');
      const v = localStorage.getItem('__nx_diag');
      localStorage.removeItem('__nx_diag');
      r.push(v === '1' ? ok('Local storage', 'Read/write OK')
        : fail('Local storage', 'Value not returned', 'Check browser site-data settings.'));
    } catch (e) { r.push(fail('Local storage', e.message, 'Enable site data / allow storage for this origin.')); }

    // Crypto
    r.push(window.crypto && crypto.subtle && crypto.getRandomValues
      ? ok('Cryptography', 'WebCrypto AES/SHA/RNG available')
      : fail('Cryptography', 'WebCrypto unavailable', 'Use a modern browser over HTTPS or localhost.'));

    // Network
    r.push(navigator.onLine
      ? ok('Network', 'Browser reports online')
      : warn('Network', 'Offline', 'Local tools still work. Cloud sign-in and downloads need connectivity.'));

    // Boot errors
    const boot = window.__nxBootErrors || [];
    r.push(boot.length === 0
      ? ok('Startup integrity', 'No captured script errors')
      : fail('Startup integrity', boot.length + ' error(s): ' + boot[0].slice(0, 80),
        'Open DevTools (F12) → Console; a module failed to load.'));

    // Stylesheets
    let loaded = 0;
    for (const s of document.styleSheets) { try { loaded += s.cssRules.length; } catch (e) {} }
    r.push(loaded > 50
      ? ok('Stylesheets', loaded + ' rules applied')
      : warn('Stylesheets', 'Only ' + loaded + ' rules readable',
        'Some CSS files may have failed to load — refresh the page.'));

    // Notification hosts
    const tHost = !!document.getElementById('toastHost');
    const aHost = !!document.getElementById('achToast');
    r.push(tHost && aHost
      ? ok('Notifications', 'Both popup hosts present')
      : fail('Notifications', 'Missing host(s): ' + [!tHost && 'toastHost', !aHost && 'achToast'].filter(Boolean).join(', '),
        'Reload the desktop to rebuild the notification layer.'));

    // Notification mode
    const notify = root.dataset.notify || 'both';
    r.push(['both', 'bottom', 'top'].includes(notify)
      ? ok('Notification preference', 'Mode: ' + notify)
      : warn('Notification preference', 'Invalid mode: ' + notify, 'Reset in Settings → Notifications.'));

    // Layout
    const layout = root.dataset.layout || 'hacker';
    r.push(['hacker', 'professional'].includes(layout)
      ? ok('Interface layout', 'Layout: ' + layout)
      : fail('Interface layout', 'Unknown layout: ' + layout, 'Choose Hacker or Professional in Settings → Display & Layout.'));

    // Font scale
    const scale = parseFloat(getComputedStyle(root).getPropertyValue('--nx-font-scale')) || 1;
    r.push(scale >= 0.85 && scale <= 1.35
      ? ok('Display scaling', 'Font scale ' + scale)
      : warn('Display scaling', 'Out-of-range scale ' + scale, 'Set 0.85–1.35 in Settings → Display & Layout.'));

    // Wallpaper
    const wall = getComputedStyle(root).getPropertyValue('--nx-wallpaper').trim();
    const live = NX.liveWall && NX.liveWall.isActive();
    r.push(wall || live
      ? ok('Wallpaper', live ? 'Live wallpaper active' : 'Static wallpaper set')
      : warn('Wallpaper', 'No wallpaper applied', 'Choose one in Settings → Personalization.'));

    // Microphone permission (state only — never captures audio)
    try {
      if (navigator.permissions && navigator.permissions.query) {
        const s = await navigator.permissions.query({ name: 'microphone' });
        r.push(ok('Microphone permission', 'State: ' + s.state +
          (s.state === 'prompt' ? ' (will ask when enabled)' : '')));
      } else {
        r.push(warn('Microphone permission', 'Permission API unavailable', 'Microphone reactivity may not be offered.'));
      }
    } catch (e) {
      r.push(warn('Microphone permission', e.message, 'Check browser privacy settings.'));
    }

    // Cloud / Firebase (report actual state, never fake)
    try {
      if (NX.cloud && NX.cloud.state) {
        const st = NX.cloud.state();
        const d = NX.cloud.diagnostics ? NX.cloud.diagnostics() : {};
        r.push(st.user ? ok('Cloud identity', 'Signed in')
          : warn('Cloud identity', d.lastError || 'Not signed in',
            'Google sign-in is required to launch tools. Check Authorized domains and enable providers.'));
      } else {
        r.push(warn('Cloud identity', 'Module unavailable', 'Reload the desktop.'));
      }
    } catch (e) { r.push(warn('Cloud identity', e.message, 'Check Firebase configuration.')); }

    // Registry sizes
    const apps = Object.keys(NX.apps || {}).length;
    const cmds = Object.keys(NX.cmds || {}).length;
    r.push(apps > 40 && cmds > 100
      ? ok('Tool registry', apps + ' apps, ' + cmds + ' commands')
      : warn('Tool registry', apps + ' apps, ' + cmds + ' commands', 'Some modules may not have loaded.'));

    // Memory pressure (where exposed)
    if (performance.memory) {
      const used = Math.round(performance.memory.usedJSHeapSize / 1048576);
      const lim = Math.round(performance.memory.jsHeapSizeLimit / 1048576);
      const pct = Math.round(used / lim * 100);
      r.push(pct > 85
        ? warn('Memory', used + 'MB / ' + lim + 'MB (' + pct + '%)', 'Close unused windows or restart the session.')
        : ok('Memory', used + 'MB / ' + lim + 'MB (' + pct + '%)'));
    }

    return r;
  }

  function mountTroubleshooter(body) {
    const list = el('div', { style: 'display:flex;flex-direction:column;gap:8px' });
    const summary = el('div', { class: 'dim', style: 'font-size:12px' }, 'Not yet scanned.');
    const runBtn = el('button', { class: 'btn primary sm' }, 'Run diagnostics');
    const exportBtn = el('button', { class: 'btn sm' }, 'Export report');
    let last = [];

    runBtn.addEventListener('click', async () => {
      runBtn.disabled = true;
      summary.textContent = 'Scanning…';
      last = await scan();
      list.innerHTML = '';
      const counts = { ok: 0, warn: 0, fail: 0 };
      last.forEach(x => {
        counts[x.status]++;
        const color = x.status === 'ok' ? 'var(--success-color)'
          : x.status === 'warn' ? 'var(--warning-color)' : 'var(--error-color)';
        const node = el('div', { style: 'border-left:3px solid ' + color + ';padding:8px 10px;background:var(--bg-secondary);border-radius:6px' },
          el('div', { style: 'font-weight:600;color:' + color }, x.status.toUpperCase() + '  ' + x.name),
          el('div', { style: 'font-size:12px' }, x.detail),
          x.advice ? el('div', { style: 'font-size:11px;color:var(--text-secondary);margin-top:3px' }, 'Advice: ' + x.advice) : null);
        list.appendChild(node);
      });
      summary.textContent = counts.ok + ' OK · ' + counts.warn + ' warnings · ' + counts.fail + ' failures';
      runBtn.disabled = false;
    });

    exportBtn.addEventListener('click', async () => {
      const report = { generatedAt: new Date().toISOString(), results: last };
      if (NX.downloads && NX.downloads.request)
        await NX.downloads.request('nexhigh-troubleshooter.json', JSON.stringify(report, null, 2), 'json');
      else NX.toast('Troubleshooter', 'Run diagnostics before exporting', 'warn');
    });

    body.appendChild(el('div', { class: 'app' },
      el('div', { class: 'card' },
        el('h3', {}, 'System Troubleshooter'),
        el('div', { class: 'dim', style: 'font-size:11px' },
          'Checks real browser and system state. No simulated results, no automatic fixes.'),
        el('div', { style: 'height:8px' }),
        el('div', { class: 'row' }, runBtn, exportBtn),
        el('div', { style: 'height:8px' }), summary),
      el('div', { class: 'card' }, list)));
  }

  NX.apps.troubleshooter = {
    name: 'Troubleshooter',
    icon: 'monitor',
    cat: 'System',
    desc: 'detect real faults and get practical repair advice',
    w: 760, h: 600,
    mount: mountTroubleshooter
  };
})();
