/* ============================================================
 * Package Downloader UI — .deb / .exe
 * Real HTTPS download + WebCrypto SHA256 verification + explicit
 * approval. No auto-install, no auto-execution.
 * ============================================================ */
(() => {
  'use strict';

  function field(label, node, hint) {
    return el('div', { style: 'margin-bottom:10px' },
      el('label', {}, label), node,
      hint ? el('div', { class: 'dim', style: 'font-size:10px;margin-top:2px' }, hint) : null);
  }
  function input(type, placeholder, value) {
    return el('input', { type: type || 'text', placeholder: placeholder || '' , value: value || '' });
  }
  function select(options, value) {
    const s = el('select', {});
    options.forEach(([v, label]) => {
      const o = el('option', { value: v }, label);
      if (v === value) o.selected = true;
      s.appendChild(o);
    });
    return s;
  }
  function check(label) {
    const c = el('input', { type: 'checkbox' });
    return { node: el('label', { style: 'display:flex;gap:8px;align-items:center;font-size:12px' }, c, label), box: c };
  }

  function mount(body) {
    const root = el('div', { class: 'app' });
    const kind = select([['deb', '.deb (Debian / Ubuntu)'], ['exe', '.exe (Windows)']], 'deb');
    const url = input('https://…');
    const name = input('package-name.deb');
    const sha = input('64 hexadecimal characters');
    const arch = select([['amd64', 'amd64 (Debian/Ubuntu)'], ['x64', 'x64 (Windows)'], ['ia32', 'ia32 (Windows 32-bit)']], 'amd64');
    const version = input('1.0.0');
    const license = input('vendor license / source');
    const target = select([['debian/ubuntu', 'Debian / Ubuntu'], ['windows', 'Windows']], 'debian/ubuntu');
    const trusted = check('I verified the source and license are trusted and lawful');
    const runtime = check('I verified matching runtime, dependencies, disk space and permissions');

    const checksBox = el('div', { style: 'font-size:11px;margin:8px 0' }, 'Fill the fields, then run validation.');
    const progress = el('div', {
      style: 'height:8px;background:var(--bg-tertiary);border-radius:4px;overflow:hidden;margin:8px 0;display:none'
    });
    const bar = el('div', { style: 'height:100%;width:0%;background:var(--primary-color)' });
    progress.appendChild(bar);
    const result = el('div', { style: 'font-size:12px;white-space:pre-wrap' });

    function values() {
      return {
        kind: kind.value, url: url.value, name: name.value, sha256: sha.value,
        architecture: arch.value, version: version.value, license: license.value,
        target: target.value, sourceTrusted: trusted.box.checked, runtimeVerified: runtime.box.checked
      };
    }
    function syncArch() {
      arch.value = kind.value === 'deb' ? 'amd64' : 'x64';
      target.value = kind.value === 'deb' ? 'debian/ubuntu' : 'windows';
      if (!/\.(deb|exe)$/i.test(name.value.trim())) name.value = 'package-name.' + kind.value;
    }
    kind.addEventListener('change', syncArch);

    const validateBtn = el('button', { class: 'btn sm' }, 'Validate');
    validateBtn.addEventListener('click', async () => {
      const v = NX.pkgDownload.validate(values());
      checksBox.innerHTML = '';
      v.checks.forEach(c => checksBox.appendChild(el('div', {
        style: 'color:' + (c.ok ? 'var(--success-color)' : 'var(--warning-color)')
      }, (c.ok ? '✓ ' : '✗ ') + c.name + ' — ' + c.detail)));
      if (!v.ok) NX.toast('Package Downloader', 'Validation found problems', 'warn');
    });

    const probeBtn = el('button', { class: 'btn sm' }, 'Check source');
    probeBtn.addEventListener('click', async () => {
      const v = NX.pkgDownload.validate(values());
      if (!v.ok) { NX.toast('Package Downloader', 'Fix validation errors first', 'warn'); return; }
      const p = await NX.pkgDownload.probe(values().url);
      checksBox.appendChild(el('div', { style: 'color:var(--info-color)' },
        p.ok ? ('Source reachable · declared size ' + Math.round((p.size || 0) / 1048576) + ' MB')
             : ('Source probe failed: ' + (p.error || 'HTTP ' + p.status))));
    });

    const dlBtn = el('button', { class: 'btn primary sm' }, 'Download and verify');
    dlBtn.addEventListener('click', async () => {
      result.textContent = 'Starting…';
      progress.style.display = 'block';
      const r = await NX.pkgDownload.download(values(), (got, total) => {
        bar.style.width = (total ? Math.min(100, got / total * 100) : 0).toFixed(0) + '%';
        result.textContent = 'Downloaded ' + (got / 1048576).toFixed(1) + ' MB' + (total ? ' / ' + (total / 1048576).toFixed(1) + ' MB' : '');
      });
      progress.style.display = 'none';
      bar.style.width = '0%';
      if (r.ok) {
        result.textContent = 'Saved ' + r.name + '\n' + r.size + ' bytes\nSHA256 verified: ' + r.sha256 +
          '\nExecuted: no · Installed: no\n\n' + NX.pkgDownload.installHint(r.kind);
        NX.toast('Package Downloader', r.name + ' verified and saved', 'ok');
      } else {
        result.textContent = 'FAILED: ' + r.error + (r.checks ? '\n' + r.checks.map(c => c.name).join(', ') : '');
        NX.toast('Package Downloader', 'Download failed — see details', 'bad');
      }
      renderHistory();
    });

    const historyBox = el('div', { style: 'font-size:11px;max-height:140px;overflow:auto' });
    function renderHistory() {
      historyBox.innerHTML = '';
      const h = NX.pkgDownload.history();
      if (!h.length) { historyBox.appendChild(el('div', { class: 'dim' }, 'No downloads recorded')); return; }
      h.slice(0, 15).forEach(x => historyBox.appendChild(el('div', {},
        new Date(x.at).toLocaleString() + '  ' + x.name + '  ' + x.kind + '  ' + Math.round(x.size / 1048576) + ' MB  ✓')));
    }
    renderHistory();

    root.appendChild(el('div', { class: 'card' },
      el('h3', {}, 'Package Downloader — .deb / .exe'),
      el('div', { class: 'dim', style: 'font-size:11px' },
        'Real HTTPS download, caller-supplied SHA256 verification with WebCrypto, explicit approval, then save. Nothing is installed or executed.'),
      el('div', { style: 'height:10px' }),
      field('File type', kind),
      field('HTTPS source URL', url),
      field('Safe filename', name, 'Letters/digits/. _ + - only, ending in .deb or .exe'),
      field('Expected SHA256', sha, 'Get this from the vendor. Verified against the actual bytes.'),
      field('Architecture', arch),
      field('Version', version),
      field('License / source', license),
      field('Target platform', target),
      el('div', { style: 'margin-bottom:8px' }, trusted.node, runtime.node),
      el('div', { class: 'row' }, validateBtn, probeBtn, dlBtn),
      checksBox, progress, result));
    root.appendChild(el('div', { class: 'card' },
      el('h3', {}, 'Download history'),
      el('div', { class: 'dim', style: 'font-size:11px' }, NX.pkgDownload.installHint('deb')),
      el('div', { style: 'height:8px' }), historyBox));
    body.appendChild(root);
  }

  NX.apps.pkgdownloader = {
    name: 'Package Downloader',
    icon: 'download',
    cat: 'Apps',
    desc: 'download and SHA256-verify .deb or .exe packages',
    w: 780, h: 680,
    mount
  };
})();
