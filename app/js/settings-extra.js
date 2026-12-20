/* ============================================================
 * NexHigh Settings extensions — Display & Layout, Notifications,
 * Microphone, Live Wallpapers. Appends panes to the existing
 * Settings app without rewriting its established architecture.
 * ============================================================ */
(() => {
  'use strict';

  function card(title, ...nodes) {
    return el('div', { class: 'card' }, el('h3', {}, title), ...nodes);
  }
  function hint(text) {
    return el('div', { class: 'dim', style: 'font-size:11px;line-height:1.6' }, text);
  }

  function buildPanes(body) {
    const nav = body.querySelector('.set-nav');
    const content = body.querySelector('.set-content');
    if (!nav || !content || body.dataset.nxhExtra) return;
    body.dataset.nxhExtra = '1';

    const ownPanes = [];
    function addNav(id, label, icon) {
      const tabId = 'set-tab-' + id, paneId = 'set-pane-' + id;
      const b = el('button', { class: 'set-nav-item', 'data-nxh-pane': id, type: 'button',
        role: 'tab', id: tabId, 'aria-controls': paneId, 'aria-selected': 'false', tabindex: '-1' },
        NX.iconEl(icon, 'sm'), label);
      nav.appendChild(b);
      const pane = el('div', {
        class: 'set-pane', 'data-pane': id, id: paneId, role: 'tabpanel',
        'aria-labelledby': tabId, 'aria-hidden': 'true', tabindex: '0',
        style: 'display:none;flex-direction:column;gap:12px'
      });
      ownPanes.push(pane);
      content.appendChild(pane);
      return pane;
    }

    /* One delegated handler: selecting an extension pane hides every pane
       first, while selecting an original pane only hides the extension ones
       (the original buttons still show their own panes). */
    nav.addEventListener('click', e => {
      const b = e.target.closest('.set-nav-item');
      if (!b) return;
      if (!b.dataset.nxhPane) { ownPanes.forEach(p => { p.style.display = 'none'; p.setAttribute('aria-hidden','true'); }); return; }
      nav.querySelectorAll('.set-nav-item').forEach(x => {
        const on = x === b;
        x.classList.toggle('active', on);
        x.setAttribute('aria-selected', String(on));
        x.setAttribute('tabindex', on ? '0' : '-1');
      });
      content.querySelectorAll('.set-pane').forEach(p => {
        const on = p === ownPanes.find(o => o.dataset.pane === b.dataset.nxhPane);
        p.style.display = on ? 'flex' : 'none';
        p.setAttribute('aria-hidden', String(!on));
      });
    });

    /* Controls are pure views over NX.uiPrefs. syncAll() is called after every
       local change so labels, pressed states and the reset button cannot drift. */
    const syncers = [];
    const syncAll = () => syncers.forEach(fn => fn());
    const setPref = (key, value) => { NX.uiPrefs.set(key, value); syncAll(); };
    const setLayout = id => { NX.uiPrefs.applyLayout(id); syncAll(); };

    /* ---------- Display & Layout ---------- */
    const display = addNav('display', 'Display & layout', 'monitor');
    const layoutButtons = el('div', { class: 'row', style: 'margin-top:8px' });
    [['hacker', 'Hacker layout'], ['professional', 'Professional layout']].forEach(([id, label]) => {
      layoutButtons.appendChild(el('button', {
        class: 'btn sm', 'data-layout': id, onclick: () => setLayout(id)
      }, label));
    });

    const fontLabel = el('span');
    const slider = el('input', {
      type: 'range', min: '0.85', max: '1.35', step: '0.05',
      'aria-label': 'Font scale', oninput: () => setPref('fontScale', parseFloat(slider.value))
    });
    const animBtn = el('button', { class: 'btn sm', onclick: () => setPref('animations', NX.uiPrefs.get('animations') === 'on' ? 'off' : 'on') });
    const densityBtn = el('button', { class: 'btn sm', onclick: () => setPref('density', NX.uiPrefs.get('density') === 'compact' ? 'normal' : 'compact') });

    syncers.push(() => {
      const p = NX.uiPrefs.get();
      layoutButtons.querySelectorAll('button').forEach(b => {
        const on = b.dataset.layout === p.layout;
        b.classList.toggle('primary', on);
        b.setAttribute('aria-pressed', String(on));
      });
      fontLabel.textContent = 'Font size: ' + p.fontScale;
      slider.value = String(p.fontScale);
      animBtn.textContent = 'Animations: ' + (p.animations === 'on' ? 'ON' : 'OFF');
      animBtn.classList.toggle('primary', p.animations === 'on');
      animBtn.setAttribute('aria-pressed', String(p.animations === 'on'));
      densityBtn.textContent = 'Density: ' + (p.density === 'compact' ? 'Compact' : 'Comfortable');
      densityBtn.classList.toggle('primary', p.density === 'compact');
      densityBtn.setAttribute('aria-pressed', String(p.density === 'compact'));
    });

    display.append(
      card('Interface layout', hint('Both layouts run the same tools. The choice is saved to your profile.'), layoutButtons),
      card('Typography & density',
        el('div', { class: 'row' }, fontLabel, slider),
        el('div', { class: 'row', style: 'margin-top:8px;flex-wrap:wrap;gap:8px' }, animBtn, densityBtn)),
      card('Control Center', hint('Open the full professional settings workspace: editions, classroom, connections, privacy, data and audit.'),
        el('button', { class: 'btn sm primary', onclick: () => NX.open('controlcenter') }, 'Open Control Center')),
      card('Reset', hint('Restore the default layout, notification mode, font scale, density and animation setting.'),
        el('button', {
          class: 'btn sm',
          onclick: () => { NX.uiPrefs.reset(); syncAll(); NX.toast('Display', 'defaults restored', 'ok'); }
        }, 'Restore defaults'))
    );

    /* ---------- Notifications ---------- */
    const notifications = addNav('notify', 'Notifications', 'bell');
    const notifyRow = el('div');
    [['both', 'Both', 'Status toasts bottom-right, achievements top-right (default).'],
     ['bottom', 'Bottom-right only', 'Everything appears in one stack at the bottom-right.'],
     ['top', 'Top-right only', 'Everything appears in one stack at the top-right.']]
      .forEach(([id, name, desc]) => {
        const b = el('button', { class: 'btn sm', 'data-notify': id, onclick: () => setPref('notify', id) }, 'Use ' + name);
        notifyRow.appendChild(el('div', { class: 'row', style: 'border-bottom:1px solid var(--stroke);padding:8px 0;gap:8px;align-items:center' },
          el('div', { style: 'flex:1;min-width:180px' }, el('b', {}, name), el('div', { class: 'dim', style: 'font-size:11px' }, desc)), b));
      });
    syncers.push(() => {
      const p = NX.uiPrefs.get();
      notifyRow.querySelectorAll('button[data-notify]').forEach(b => {
        const on = b.dataset.notify === p.notify;
        b.classList.toggle('primary', on);
        b.setAttribute('aria-pressed', String(on));
      });
    });

    const mascotRow = el('div', { class: 'row', style: 'flex-wrap:wrap;gap:8px' });
    [['off', 'Off (recommended)'], ['toast', 'As notification'], ['bubble', 'Own bubble']].forEach(([id, label]) => {
      mascotRow.appendChild(el('button', {
        class: 'btn sm', 'data-mascot': id, onclick: () => setPref('mascot', id)
      }, label));
    });
    syncers.push(() => {
      const p = NX.uiPrefs.get();
      mascotRow.querySelectorAll('button[data-mascot]').forEach(b => {
        const on = b.dataset.mascot === p.mascot;
        b.classList.toggle('primary', on);
        b.setAttribute('aria-pressed', String(on));
      });
    });

    notifications.append(
      card('Notification position',
        hint('Choose which popup is used. Achievements are automatically mirrored into the selected popup so nothing is missed.'),
        notifyRow),
      card('Mascot tips',
        hint('The mascot used to create a second popup at the top of the screen. Keep it off for a single notification stack, or send its tips into the chosen notification.'),
        mascotRow),
      card('Test', el('button', { class: 'btn sm', onclick: () => NX.toast('Test notification', 'This is how alerts appear.', 'ok') }, 'Show test notification'))
    );

    /* ---------- Microphone & live wallpapers ---------- */
    const mic = addNav('mic', 'Microphone & wallpapers', 'audio');
    const micState = el('div', { class: 'dim', style: 'font-size:12px' }, 'Permission: checking…');
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'microphone' })
        .then(s => { micState.textContent = 'Microphone permission: ' + s.state; })
        .catch(() => { micState.textContent = 'Microphone permission: unavailable'; });
    } else micState.textContent = 'Microphone permission: API unavailable';
    const liveRow = el('div', { class: 'row', style: 'flex-wrap:wrap;gap:8px' });
    (NX.liveWall ? NX.liveWall.list : []).forEach(w => {
      liveRow.appendChild(el('button', {
        class: 'btn sm',
        onclick: () => { NX.wallpapers.apply(w.id); NX.toast('Wallpaper', w.name + ' (live)', 'ok'); }
      }, w.name));
    });
    mic.append(
      card('Microphone management', micState,
        hint('Microphone access is requested only when you enable audio reactivity. No audio is recorded or transmitted.'),
        el('div', { style: 'height:8px' }),
        el('div', { class: 'row' },
          el('button', { class: 'btn primary sm', onclick: async () => {
            const r = NX.visual ? await NX.visual.enableMic() : { error: 'module unavailable' };
            NX.toast('Microphone', r.ok ? 'audio reactivity enabled' : (r.error || 'cancelled'), r.ok ? 'ok' : 'warn');
          } }, 'Enable audio reactivity'),
          el('button', { class: 'btn sm', onclick: () => { NX.visual?.stopAudio?.(); NX.toast('Microphone', 'audio stopped', 'ok'); } }, 'Stop audio'))),
      card('Live wallpapers',
        hint('Canvas-rendered animated backgrounds. They respect the animation setting and are saved to your profile.'),
        el('div', { style: 'height:8px' }), liveRow,
        el('div', { style: 'height:8px' }),
        el('button', { class: 'btn sm', onclick: () => { NX.liveWall?.stop(); NX.wallpapers.apply('aurora'); } }, 'Use static wallpaper'))
    );

    /* ---------- AI & Ollama ---------- */
    const oll = addNav('ollama', 'AI & Ollama', 'dragon');
    const ollamaStatus = el('div', { class: 'dim', style: 'font-size:12px;white-space:pre-wrap', role: 'status', 'aria-live': 'polite' });
    const ollamaUrl = el('input', { type: 'text', value: 'http://127.0.0.1:11434',
      placeholder: 'http://127.0.0.1:11434', 'aria-label': 'Ollama server URL' });
    const ollamaModel = el('input', { type: 'text', value: 'llama3.2',
      placeholder: 'model name, e.g. llama3.2', 'aria-label': 'Ollama model name' });
    const A = NX.assistant;
    if (A) {
      try {
        const st = A.status();
        if (st.ollamaUrl) ollamaUrl.value = st.ollamaUrl;
        if (st.ollamaModel) ollamaModel.value = st.ollamaModel;
        ollamaStatus.textContent = 'Local LLM: ' + (st.ollama ? 'connected via Ollama (' + st.ollamaModel + ')' : 'not connected') +
          '\nProvider: ' + st.provider + (st.webgpu ? ' · WebGPU available' : '');
      } catch (e) { ollamaStatus.textContent = 'Status unavailable: ' + e.message; }
    }
    const ollamaBtn = (label, fn) => el('button', { class: 'btn sm', onclick: fn }, label);
    oll.append(
      card('Local AI (Ollama)',
        hint('The same verified Ollama engine as Live Assistant. Nothing is contacted until you press a button; no model is downloaded automatically. Requires Ollama running and a pulled model. CORS: set OLLAMA_ORIGINS to this origin.'),
        el('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px' }, ollamaUrl, ollamaModel),
        el('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px;margin-top:8px' },
          ollamaBtn('Connect', async () => {
            if (!A) return;
            try { A.setOllamaUrl(ollamaUrl.value); } catch (e) { ollamaStatus.textContent = e.message; return; }
            ollamaStatus.textContent = 'checking real local Ollama…';
            const r = await A.enableOllama(ollamaModel.value);
            ollamaStatus.textContent = r.ok ? 'Ollama ready: ' + A.status().ollamaModel : (r.error || 'cancelled');
          }),
          ollamaBtn('Refresh models', async () => {
            if (!A) return;
            const s = await A.ollamaStatus();
            ollamaStatus.textContent = 'Reachable: ' + s.reachable + ' · version ' + (s.version || '?') +
              '\nModels: ' + (s.models.join(', ') || 'none') + '\n' + (s.error || s.corsHint);
          }),
          ollamaBtn('Pull model…', async () => {
            if (!A) return;
            ollamaStatus.textContent = 'requesting model pull approval…';
            try {
              const r = await A.pullOllamaModel(ollamaModel.value, p => {
                if (p.status) ollamaStatus.textContent = 'pull: ' + p.status +
                  (p.completed && p.total ? ' ' + Math.round(p.completed / p.total * 100) + '%' : '');
              });
              ollamaStatus.textContent = r.ok ? 'pulled ' + r.model : 'cancelled';
            } catch (e) { ollamaStatus.textContent = 'pull failed: ' + e.message; }
          }),
          ollamaBtn('Disconnect', async () => { if (A) { await A.unloadOllama(); ollamaStatus.textContent = 'Ollama disabled'; } }),
          ollamaBtn('Clear chat memory', () => { if (A) { A.clearOllamaHistory(); ollamaStatus.textContent = 'conversation memory cleared'; } }),
          ollamaBtn('Open Live Assistant', () => NX.open('liveassistant'))),
        ollamaStatus)
    );

    syncAll();
  }

  function wrap(mount) {
    if (typeof mount !== 'function') return mount;
    return function () {
      const body = arguments[0];
      const r = mount.apply(this, arguments);
      if (body) buildPanes(body);
      return r;
    };
  }
  ['settings', 'settings2'].forEach(k => {
    if (NX.apps[k]) NX.apps[k].mount = wrap(NX.apps[k].mount);
  });
})();
