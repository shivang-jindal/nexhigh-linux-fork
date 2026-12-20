/* ============================================================
 * NexHigh Control Center — Settings & Application Control
 * Inspired by SysPilot's clear card grid, labelled switches,
 * notices, badges and audit table. Uses only local, real state.
 * ============================================================ */
(() => {
  'use strict';

  function card(title, ...nodes) {
    return el('section', { class: 'nx-cc-card' }, el('h3', {}, title), ...nodes);
  }
  function row(label, control, help) {
    return el('div', { class: 'nx-cc-row' },
      el('div', {}, el('span', {}, label), help ? el('div', { class: 'nx-cc-help' }, help) : null),
      control);
  }
  function select(options, value, onChange) {
    const s = el('select', {});
    options.forEach(([v, l]) => {
      const o = el('option', { value: v }, l);
      if (v === value) o.selected = true;
      s.appendChild(o);
    });
    s.addEventListener('change', () => onChange(s.value));
    return s;
  }
  function toggle(value, onChange) {
    const b = el('button', { class: 'nx-cc-switch' + (value ? ' on' : '') }, value ? 'ON' : 'OFF');
    b.addEventListener('click', () => {
      const v = b.textContent.trim() !== 'ON';
      b.textContent = v ? 'ON' : 'OFF';
      b.classList.toggle('on', v);
      onChange(v);
    });
    return b;
  }
  function badge(text, kind) {
    return el('span', { class: 'nx-cc-badge ' + (kind || '') }, text);
  }

  function mount(body, win) {
    const root = el('div', { class: 'nx-cc' });
    const notice = el('div', { class: 'nx-cc-notice hidden' });
    function say(text) { notice.textContent = text; notice.classList.remove('hidden'); }

    root.appendChild(el('div', { class: 'nx-cc-head' },
      el('div', {}, el('h2', {}, 'Settings & Application Control'),
        el('div', { class: 'nx-cc-help' }, 'Preferences, editions, classroom, data and permissions')),
      el('div', { style: 'display:flex;align-items:center;gap:8px;flex-shrink:0' },
        badge('v1.3.0'),
        win ? el('button', { class: 'nx-cc-action', type: 'button',
          'aria-label': 'Close settings window', onclick: () => win.close() }, 'Close') : null)));
    root.appendChild(notice);

    const grid = el('div', { class: 'nx-cc-grid' });

    /* General */
    const p = NX.uiPrefs.get();
    const themeValue = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    grid.appendChild(card('General',
      row('Theme', select([['dark','Dark'],['light','Light']], themeValue, v => {
        document.documentElement.dataset.theme = v;
        try { localStorage.setItem('nxh.theme', v); } catch (e) {}
        say('Theme set to ' + v + '.');
      }), 'Dark mode is the professional default.'),
      row('Interface layout', select([['hacker','Hacker'],['professional','Professional']], p.layout, v => {
        NX.uiPrefs.applyLayout(v); say('Layout set to ' + v + '.');
      }), 'Both layouts run exactly the same tools.'),
      row('Font size', select([['0.9','Small'],['1','Normal'],['1.1','Large'],['1.2','Extra large']], String(p.fontScale), v => {
        NX.uiPrefs.set('fontScale', parseFloat(v)); say('Font size updated.');
      })),
      row('Notifications', toggle(p.notify !== 'off', v => {
        NX.uiPrefs.set('notify', v ? 'bottom' : 'off'); say('Notifications ' + (v ? 'enabled' : 'disabled') + '.');
      }), 'One notification stack by default.'),
      row('High contrast', toggle(document.documentElement.dataset.contrast === 'high', v => {
        document.documentElement.dataset.contrast = v ? 'high' : 'normal'; say('Contrast mode updated.');
      }))
    ));

    /* Appearance / wallpaper */
    const wallpapers = NX.wallpapers ? NX.wallpapers.list : [];
    grid.appendChild(card('Appearance',
      row('Wallpaper', select(wallpapers.map(w => [w.id, w.name]), NX.wallpapers ? NX.wallpapers.current() : '', v => {
        NX.wallpapers.apply(v); say('Wallpaper changed to ' + v + '.');
      }), 'Monolith 3D is monochrome and suits light or dark interfaces.'),
      row('Animations', toggle(p.animations !== 'off', v => {
        NX.uiPrefs.set('animations', v ? 'on' : 'off'); say('Animations updated.');
      })),
      row('Density', select([['normal','Comfortable'],['compact','Compact']], p.density, v => {
        NX.uiPrefs.set('density', v); say('Density updated.');
      }))
    ));

    /* Edition launcher */
    const edition = document.documentElement.dataset.edition || 'developer';
    const launcher = el('div', { class: 'nx-cc-actions' });
    [['student','Student','Blue/cyan classroom'],['teacher','Teacher','Plum/amber classroom'],['developer','Developer','Full workstation']]
      .forEach(([id, name, desc]) => {
        const b = el('button', { class: 'nx-cc-launch' + (edition === id ? ' active' : '') },
          el('b', {}, name), el('small', {}, desc));
        b.addEventListener('click', () => {
          const pol = NX.editionPolicy;
          if (pol && pol.isClassroom() && id !== edition) {
            NX.toast('Edition', 'This ' + pol.role().name + ' edition is managed by school policy. Ask for a bounded access code instead of switching editions.', 'warn', 7000);
            return;
          }
          const base = location.pathname;
          location.href = base + '?edition=' + id;
        });
        launcher.appendChild(b);
      });
    grid.appendChild(card('Edition launcher',
      el('div', { class: 'nx-cc-help' }, 'Each edition has its own layout, colours and curated tools. Same core OS.'),
      launcher));

    /* Classroom connection */
    const eduState = NX.edu ? NX.edu.state() : { mode:'off', sharing:false };
    const eduInfo = el('div', { class: 'nx-cc-info' });
    function renderEdu() {
      const s = NX.edu ? NX.edu.state() : eduState;
      eduInfo.textContent = 'Mode: ' + s.mode + ' · Sharing: ' + (s.sharing ? 'ON' : 'OFF') +
        ' · Events: ' + (s.eventCount || 0);
    }
    renderEdu();
    const code = el('input', { type:'text', placeholder:'class code' });
    const url = el('input', { type:'text', value:'http://127.0.0.1:4321', placeholder:'teacher URL' });
    const join = el('button', { class:'nx-cc-action' }, 'Join teacher');
    const leave = el('button', { class:'nx-cc-action' }, 'Leave');
    if (NX.edu) {
      join.addEventListener('click', async () => {
        try { const r = await NX.edu.joinTeacher(code.value, url.value, 'Student'); say(r.ok ? 'Joined teacher session.' : 'Join cancelled.'); renderEdu(); }
        catch (e) { say('Join failed: ' + e.message); }
      });
      leave.addEventListener('click', () => { NX.edu.leaveTeacher(); renderEdu(); say('Left teacher session.'); });
    }
    grid.appendChild(card('Classroom connection',
      el('div', { class:'nx-cc-help' }, 'Consent-based: a visible banner stays on screen, only session status is shared. No keystrokes, screenshots or clipboard.'),
      eduInfo,
      el('div', { class:'nx-cc-row' }, code, url, join, leave)));

    /* Connections */
    const conn = el('div', { class:'nx-cc-info' }, 'Checking services…');
    async function refreshConnections() {
      const bridge = NX.bridge && NX.bridge.connected ? 'connected' : 'offline';
      const ai = NX.assistant ? 'in-OS engine ready' : 'unavailable';
      // Do not fetch Ollama directly from the page: servers must opt in to
      // CORS and a failed request only adds console noise. The Live Assistant
      // performs the real, user-approved status check.
      const ollama = 'check in Live Assistant (CORS may block direct access)';
      const cloud = NX.cloud && NX.cloud.state && NX.cloud.state().user ? 'signed in' : 'not signed in';
      conn.textContent = 'Host bridge: ' + bridge + ' · Ollama: ' + ollama + ' · AI: ' + ai + ' · Cloud identity: ' + cloud;
    }
    refreshConnections();
    const refreshBtn = el('button', { class:'nx-cc-action' }, 'Refresh');
    refreshBtn.addEventListener('click', refreshConnections);
    grid.appendChild(card('Connections', conn, refreshBtn));

    /* Privacy / permissions */
    const pol = NX.policy ? NX.policy.get() : {};
    const perm = el('div', {});
    [['askBeforeDownload','Ask before downloads'],['askBeforeRun','Ask before running'],['allowHostBridge','Allow host bridge'],['allowDevRun','Allow developer run']]
      .forEach(([k,label]) => perm.appendChild(row(label, toggle(!!pol[k], v => {
        if (NX.policy) NX.policy.set(k, v); say(label + ' set to ' + (v ? 'ON' : 'OFF') + '.');
      }))));
    grid.appendChild(card('Privacy & permissions', perm));

    /* Data */
    const exportBtn = el('button', { class:'nx-cc-action' }, 'Export profile');
    exportBtn.addEventListener('click', async () => {
      try { await NX.downloads.request('nexhigh-settings.json', JSON.stringify({
        prefs: NX.uiPrefs.get(), policy: NX.policy.get(), edition,
        exportedAt: new Date().toISOString()
      }, null, 2), 'json'); say('Settings exported.'); }
      catch (e) { say('Export failed: ' + e.message); }
    });
    const resetBtn = el('button', { class:'nx-cc-action' }, 'Restore defaults');
    resetBtn.addEventListener('click', () => {
      NX.uiPrefs.reset(); say('Interface defaults restored.');
    });
    const diagBtn = el('button', { class:'nx-cc-action' }, 'Run troubleshooter');
    diagBtn.addEventListener('click', () => NX.open('troubleshooter'));
    grid.appendChild(card('Data & recovery',
      el('div', { class:'nx-cc-help' }, 'Local-first: settings stay on this device. Nothing is uploaded automatically.'),
      el('div', { class:'nx-cc-actions' }, exportBtn, resetBtn, diagBtn)));

    root.appendChild(grid);

    /* Audit / status log */
    const table = el('table', { class:'nx-cc-table' });
    const thead = el('thead', {}, el('tr', {}, el('th', {}, 'Time'), el('th', {}, 'Event'), el('th', {}, 'Detail')));
    const tbody = el('tbody', {});
    const events = (NX.edu && NX.edu.state().events || []).slice(0, 10).map(e => [new Date(e.at).toLocaleString(), e.type, e.data]);
    (NX.pkgDownload ? NX.pkgDownload.history().slice(0, 5).map(h => [h.at, 'package-download', h.name + ' ' + h.kind]) : []).forEach(e => events.unshift(e));
    (window.__nxBootErrors || []).forEach(e => events.unshift([new Date().toLocaleString(), 'boot-error', String(e).slice(0, 120)]));
    if (!events.length) tbody.appendChild(el('tr', {}, el('td', { colspan:'3' }, 'No recent events.')));
    events.forEach(e => tbody.appendChild(el('tr', {},
      el('td', { class:'mono' }, String(e[0])), el('td', {}, String(e[1])), el('td', { class:'mono' }, String(e[2] || '').slice(0, 150)))));
    table.appendChild(thead); table.appendChild(tbody);
    root.appendChild(card('Audit log', table));

    body.appendChild(root);
  }

  NX.apps.controlcenter = {
    name: 'Control Center', icon: 'settings', cat: 'System',
    desc: 'professional settings: editions, classroom, connections, privacy, data and audit',
    w: 900, h: 700, mount
  };
})();
