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
  function choice(label, detail, active, onClick) {
    const b = el('button', {
      class: 'btn sm' + (active ? ' primary' : ''),
      onclick: () => { onClick(); }
    }, label);
    return el('div', { class: 'row', style: 'border-bottom:1px solid var(--stroke);padding:8px 0' },
      el('div', { style: 'flex:1' }, el('b', {}, label), el('div', { class: 'dim', style: 'font-size:11px' }, detail)), b);
  }

  function buildPanes(body) {
    const nav = body.querySelector('.set-nav');
    const content = body.querySelector('.set-content');
    if (!nav || !content || body.dataset.nxhExtra) return;
    body.dataset.nxhExtra = '1';

    const ownPanes = [];
    function addNav(id, label) {
      const b = el('button', { class: 'set-nav-item' },
        NX.iconEl(id === 'display' ? 'monitor' : id === 'notify' ? 'bell' : id === 'mic' ? 'audio' : 'image', 'sm'), label);
      b.addEventListener('click', () => {
        nav.querySelectorAll('.set-nav-item').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        content.querySelectorAll('.set-pane').forEach(p => p.style.display = 'none');
        ownPanes.forEach(p => p.style.display = 'none');
        ownPanes.find(p => p.dataset.pane === id).style.display = 'flex';
      });
      nav.appendChild(b);
      // When an original pane is selected, hide our panes too.
      nav.querySelectorAll('.set-nav-item').forEach(other => {
        if (other === b) return;
        other.addEventListener('click', () => {
          ownPanes.forEach(p => p.style.display = 'none');
        });
      });
      const pane = el('div', { class: 'set-pane', 'data-pane': id, style: 'display:none' });
      ownPanes.push(pane); content.appendChild(pane);
      return pane;
    }

    /* ---------- Display & Layout ---------- */
    const display = addNav('display', 'Display & layout');
    const p = NX.uiPrefs.get();
    const layoutButtons = el('div', { class: 'row', style: 'margin-top:8px' });
    [['hacker', 'Hacker layout'], ['professional', 'Professional layout']].forEach(([id, label]) => {
      const b = el('button', { class: 'btn sm' + (p.layout === id ? ' primary' : '') }, label);
      b.addEventListener('click', () => {
        NX.uiPrefs.applyLayout(id);
        layoutButtons.querySelectorAll('button').forEach(x => x.classList.remove('primary'));
        b.classList.add('primary');
      });
      layoutButtons.appendChild(b);
    });
    const fontLabel = el('span', { text: 'Font size: ' + p.fontScale });
    const slider = el('input', { type: 'range', min: '0.85', max: '1.35', step: '0.05', value: String(p.fontScale) });
    slider.addEventListener('input', () => {
      const v = parseFloat(slider.value);
      NX.uiPrefs.set('fontScale', v);
      fontLabel.textContent = 'Font size: ' + v;
    });
    const animBtn = el('button', { class: 'btn sm' + (p.animations === 'on' ? ' primary' : '') },
      p.animations === 'on' ? 'ON' : 'OFF');
    animBtn.addEventListener('click', () => {
      const v = NX.uiPrefs.get('animations') === 'on' ? 'off' : 'on';
      NX.uiPrefs.set('animations', v);
      animBtn.textContent = v === 'on' ? 'ON' : 'OFF';
      animBtn.classList.toggle('primary', v === 'on');
    });
    const densityBtn = el('button', { class: 'btn sm' + (p.density === 'compact' ? ' primary' : '') },
      p.density === 'compact' ? 'Compact' : 'Comfortable');
    densityBtn.addEventListener('click', () => {
      const v = NX.uiPrefs.get('density') === 'compact' ? 'normal' : 'compact';
      NX.uiPrefs.set('density', v);
      densityBtn.textContent = v === 'compact' ? 'Compact' : 'Comfortable';
      densityBtn.classList.toggle('primary', v === 'compact');
    });
    display.append(
      card('Interface layout', hint('Both layouts run the same tools. The choice is saved to your profile.'), layoutButtons),
      card('Typography & density', el('div', { class: 'row' }, fontLabel, slider),
        el('div', { style: 'height:8px' }),
        choice('Panel animations', 'Notification and transition effects.', false, () => animBtn.click()),
        choice('Display density', 'Compact panels show more information per screen.', false, () => densityBtn.click())),
      card('Control Center', hint('Open the full professional settings workspace: editions, classroom, connections, privacy, data and audit.'),
        el('button', { class: 'btn sm primary', onclick: () => NX.open('controlcenter') }, 'Open Control Center')),
      card('Reset', choice('Restore default interface settings', 'Layout Hacker, both notifications, 100% text.', false,
        () => { NX.uiPrefs.reset(); NX.toast('Display', 'defaults restored', 'ok'); }))
    );
    // Keep the small toggle buttons reachable (they are referenced by choice rows).
    display.appendChild(el('div', { style: 'display:none' }, animBtn, densityBtn));

    /* ---------- Notifications ---------- */
    const notifications = addNav('notify', 'Notifications');
    const notifyRow = el('div', { class: 'row' });
    [['both', 'Both', 'Status toasts bottom-right, achievements top-right (default).'],
     ['bottom', 'Bottom-right only', 'Everything appears in one stack at the bottom-right.'],
     ['top', 'Top-right only', 'Everything appears in one stack at the top-right.']]
      .forEach(([id, name, desc]) => {
        const b = el('button', { class: 'btn sm' + (p.notify === id ? ' primary' : '') }, 'Use ' + name);
        b.addEventListener('click', () => {
          NX.uiPrefs.set('notify', id);
          notifyRow.querySelectorAll('button').forEach(x => x.classList.remove('primary'));
          b.classList.add('primary');
          NX.toast('Notifications', 'mode → ' + name, 'ok');
        });
        notifyRow.appendChild(el('div', { style: 'flex:1;min-width:220px;border-bottom:1px solid var(--stroke);padding:8px 0' },
          el('b', {}, name), el('div', { class: 'dim', style: 'font-size:11px' }, desc)));
      });
    const mascotRow = el('div', { class: 'row', style: 'flex-wrap:wrap;gap:8px' });
    [['off', 'Off (recommended)'], ['toast', 'As notification'], ['bubble', 'Own bubble']].forEach(([id, label]) => {
      const b = el('button', { class: 'btn sm' + (p.mascot === id ? ' primary' : '') }, label);
      b.addEventListener('click', () => {
        NX.uiPrefs.set('mascot', id);
        mascotRow.querySelectorAll('button').forEach(x => x.classList.remove('primary'));
        b.classList.add('primary');
      });
      mascotRow.appendChild(b);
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
    const mic = addNav('mic', 'Microphone & wallpapers');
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
