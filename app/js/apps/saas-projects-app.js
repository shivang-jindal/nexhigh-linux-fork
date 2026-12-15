/* ============================================================
 * SaaS Projects — Developer edition integration hub
 * Currently stages and opens the SysPilot web build that ships in
 * the OS app directory. Honest about native/browser differences.
 * ============================================================ */
(() => {
  'use strict';

  const SOURCE_PATH = 'E:/Downloads/SaaS projects/More/syspilot';
  const PROJECTS = [
    {
      id: 'syspilot', name: 'SysPilot',
      desc: 'Local-first cross-platform OS management suite (Tauri / React).',
      url: '/saas/syspilot/index.html',
      note: 'This is the static web build. Native Tauri IPC (database, OS APIs, elevated actions) is not available inside a browser tab; those actions will report errors. No Firebase account, credentials or cloud provider is preconfigured.'
    }
  ];

  function mount(body) {
    const root = el('div', { class: 'app nx-saas' });
    const status = el('div', { class: 'dim', style: 'font-size:11px;line-height:1.6' },
      'Staged web builds are served from this OS. External source paths are host-only and are not readable from the browser.');
    const out = el('div', { style: 'font-size:11px;white-space:pre-wrap', class: 'dim' });

    PROJECTS.forEach(p => {
      const cardEl = el('div', { class: 'card', style: 'margin-bottom:10px' },
        el('h3', {}, p.name),
        el('div', { class: 'dim', style: 'font-size:11px' }, p.desc),
        el('div', { style: 'height:8px' }),
        el('div', { class: 'dim', style: 'font-size:11px' }, p.note),
        el('div', { style: 'height:8px' }),
        el('div', { class: 'row' },
          el('button', { class: 'btn primary sm', onclick: () => {
            try { localStorage.setItem('nxh.embedded.starturl', new URL(p.url, location.origin).href); }
            catch (e) {}
            NX.toast('SaaS Projects', 'Opening SysPilot in the embedded browser', 'ok');
            NX.open('embedded');
          } }, 'Open in embedded browser'),
          el('button', { class: 'btn sm', onclick: () => {
            out.textContent = 'Source path (host): ' + SOURCE_PATH +
              '\nBuild: npm ci && npm run build' +
              '\nNative: npm run tauri build (requires Tauri toolchain)' +
              '\nStaged web build: app' + p.url;
          } }, 'Build details')));
      root.appendChild(cardEl);
    });

    root.appendChild(el('div', { class: 'card' },
      el('h3', {}, 'Integration notes'),
      el('div', { class: 'dim', style: 'font-size:11px;line-height:1.7' },
        'The staged SysPilot index.html is copied from the verified web build. Its hashed assets live in app/assets so the absolute /assets/... references resolve.'),
      el('div', { style: 'height:8px' }), out));
    body.appendChild(root);
  }

  NX.apps.saasprojects = {
    name: 'SaaS Projects', icon: 'grid', cat: 'Developer',
    desc: 'staged SaaS web builds (SysPilot) for developer workflows',
    w: 760, h: 560, mount
  };
  NX.cmds = NX.cmds || {};
  NX.cmds.saas = {
    name: 'saas', desc: 'list staged SaaS projects',
    usage: 'saas',
    r: io => { PROJECTS.forEach(p => io.print(p.id + ' — ' + p.name + ' — ' + p.url)); }
  };
})();
