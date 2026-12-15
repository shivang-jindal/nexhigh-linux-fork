/* ============================================================
 * NexHigh Package Download System — .deb and .exe only
 * ------------------------------------------------------------
 * Downloads a user-chosen package over HTTPS, verifies the caller-
 * supplied SHA256 against the actual bytes with WebCrypto, then
 * saves the file. Nothing is executed or installed automatically.
 *
 * HONEST LIMITS:
 *  - A browser cannot install a .deb; it needs Debian/Ubuntu apt.
 *  - A browser cannot execute a Windows .exe; it is inert data here.
 *  - CORS is never bypassed. If the server blocks the fetch, we say so.
 *  - SHA256 verifies byte identity, NOT source trust or app safety.
 * ============================================================ */
(() => {
  'use strict';

  const KEY = 'nxh.pkgDownloads.v1';
  const MAX_BYTES = 1024 * 1024 * 1024; // 1 GiB hard cap (browser memory safety)
  const NAME_RE = /^[A-Za-z0-9][A-Za-z0-9._+-]{0,63}\.(deb|exe)$/;
  const SHA_RE = /^[a-fA-F0-9]{64}$/;

  function history() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; }
  }
  function record(entry) {
    const h = history();
    h.unshift(Object.assign({ at: new Date().toISOString() }, entry));
    try { localStorage.setItem(KEY, JSON.stringify(h.slice(0, 40))); } catch (e) {}
    return entry;
  }

  function validate(o) {
    o = o || {};
    const checks = [];
    const add = (name, ok, detail) => checks.push({ name, ok: !!ok, detail });
    const kind = String(o.kind || '').toLowerCase();
    const name = String(o.name || '').trim();
    const url = String(o.url || '').trim();
    const sha = String(o.sha256 || '').trim().toLowerCase();
    const arch = String(o.architecture || '').trim();

    let parsed = null;
    try { parsed = new URL(url); } catch (e) {}
    add('HTTPS source', !!parsed && parsed.protocol === 'https:' && !parsed.username && !parsed.password,
      parsed ? parsed.origin : 'URL must be absolute HTTPS with no embedded credentials');

    add('Known file type', kind === 'deb' || kind === 'exe',
      'Only .deb and .exe are supported by this downloader');

    add('Safe filename', NAME_RE.test(name) && name.toLowerCase().endsWith('.' + kind),
      'Letters, digits, . _ + - only; must end in .' + (kind || 'deb|exe'));

    add('SHA256 supplied', SHA_RE.test(sha),
      'A 64-character hexadecimal checksum is required and verified against the downloaded bytes');

    add('Source trusted', o.sourceTrusted === true,
      'You must confirm the vendor/source and license before downloading');

    add('Version declared', !!String(o.version || '').trim(),
      'Matching package version must be stated');

    add('License declared', !!String(o.license || '').trim(),
      'A valid software license must be identified');

    if (kind === 'deb') {
      add('Architecture matches', arch === 'amd64',
        'Debian packages must be amd64 for this x86-64 project; arm64/i386 are not supported');
      add('Runtime target', String(o.target || '').toLowerCase() === 'debian/ubuntu',
        'A .deb installs on Debian/Ubuntu with apt, not on Alpine musl or Windows');
    } else if (kind === 'exe') {
      add('Architecture matches', arch === 'x64' || arch === 'ia32',
        'Windows x64 (AMD/Intel) or separate ia32 32-bit only; no ARM');
      add('Runtime target', String(o.target || '').toLowerCase() === 'windows',
        'A .exe needs Windows; this browser cannot execute it');
    }

    add('Runtime/permissions checked', o.runtimeVerified === true,
      'You must confirm matching runtime, dependencies, disk space and permissions');
    add('Online', navigator.onLine !== false, 'Network must be available for a download');

    const ok = checks.every(c => c.ok);
    return { ok, checks };
  }

  async function probe(url) {
    try {
      const r = await fetch(url, { method: 'HEAD' });
      const len = Number(r.headers.get('content-length')) || 0;
      return { ok: r.ok, size: len, type: r.headers.get('content-type') || '', status: r.status };
    } catch (e) {
      // HEAD is often blocked by CORS; report honestly instead of bypassing it.
      return { ok: false, error: 'HEAD probe failed: ' + e.message + ' (CORS may block this source)' };
    }
  }

  function hex(buf) {
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  async function download(o, onProgress) {
    o = o || {};
    const v = validate(o);
    if (!v.ok) {
      return { ok: false, error: 'Validation failed', checks: v.checks.filter(c => !c.ok) };
    }

    const url = String(o.url).trim();
    const name = String(o.name).trim();
    const expected = String(o.sha256).trim().toLowerCase();
    const sizeHint = Number(o.size) || 0;
    if (sizeHint > MAX_BYTES) return { ok: false, error: 'Declared size exceeds the 1 GiB browser safety cap' };

    // Always ask, independent of the generic policy toggle.
    const decision = await NX.decide({
      title: 'Download ' + name + '?',
      icon: 'download',
      body: 'This downloads ' + o.kind.toUpperCase() + ' from ' + new URL(url).host + ' and verifies SHA256 before saving.',
      lines: [
        { text: 'File: ' + name + '  ·  Version: ' + o.version },
        { text: 'Source: ' + url },
        { text: 'Expected SHA256: ' + expected, cls: 'warn' },
        { text: 'Nothing is installed or executed. A browser cannot install .deb or run .exe.', cls: 'warn' },
        { text: 'Checksum proves byte identity only — not that the software is safe.', cls: 'warn' }
      ],
      choices: [{ id: 'cancel', label: 'Cancel' }, { id: 'download', label: 'Download and verify', primary: true }]
    });
    if (decision.id !== 'download') return { ok: false, error: 'cancelled by user' };

    const controller = new AbortController();
    const chunks = [];
    let received = 0;
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) return { ok: false, error: 'HTTP ' + res.status + ' downloading file' };
      const declared = Number(res.headers.get('content-length')) || sizeHint;
      if (declared > MAX_BYTES) return { ok: false, error: 'File exceeds the 1 GiB safety cap' };

      if (!res.body) {
        const buf = await res.arrayBuffer();
        received = buf.byteLength;
        if (received > MAX_BYTES) return { ok: false, error: "Download exceeded the 1 GiB safety cap; nothing saved" };
        chunks.push(buf);
      } else {
        const reader = res.body.getReader();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          received += value.byteLength;
          if (received > MAX_BYTES) {
            controller.abort();
            return { ok: false, error: 'Download exceeded the 1 GiB safety cap; nothing saved' };
          }
          chunks.push(value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength));
          if (onProgress) onProgress(received, declared);
        }
      }
      if (!received) return { ok: false, error: 'Empty download; nothing saved' };
      if (declared && received !== declared) {
        return { ok: false, error: 'Size mismatch: received ' + received + ', expected ' + declared };
      }

      const total = new Uint8Array(received);
      let off = 0;
      for (const c of chunks) { total.set(new Uint8Array(c), off); off += c.byteLength; }

      const digest = await crypto.subtle.digest('SHA-256', total);
      const actual = hex(digest);
      if (actual !== expected) {
        return { ok: false, error: 'SHA256 mismatch — nothing saved. actual=' + actual, actual };
      }

      // Save the verified bytes through the browser's normal download path.
      const blob = new Blob([total], { type: 'application/octet-stream' });
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 8000);

      const result = {
        ok: true, name, kind: o.kind, size: received, sha256: actual,
        version: o.version, license: o.license, architecture: o.architecture,
        url, saved: true, executed: false, installed: false
      };
      record(result);
      return result;
    } catch (e) {
      return { ok: false, error: e.name === 'AbortError' ? 'download aborted' : String(e.message || e) };
    }
  }

  function installHint(kind) {
    return kind === 'deb'
      ? 'On Debian/Ubuntu: sudo apt install ./' + 'package.deb' + ' — after checking source, version, dependencies and permissions. Not installable on Alpine or Windows.'
      : 'On Windows: check the publisher signature, version and architecture before running. This browser does not execute .exe files.';
  }

  NX.pkgDownload = { validate, probe, download, history, record, installHint, MAX_BYTES };

  NX.cmds = NX.cmds || {};
  NX.cmds.pkgget = {
    name: 'pkgget',
    desc: 'download and SHA256-verify a .deb or .exe package',
    usage: 'pkgget help | validate <url> <name.deb|exe> <sha256> | history | hint deb|exe',
    r: async (io, a) => {
      if (!a[0] || a[0] === 'help') {
        io.print('Usage: pkgget validate <url> <name> <sha256> [kind] [arch]');
        io.print('       pkgget history | pkgget hint deb|exe');
        io.dim('Actual downloads use the Package Downloader app (explicit approval required).');
        return;
      }
      if (a[0] === 'hint') { io.print(installHint(a[1])); return; }
      if (a[0] === 'history') {
        const h = history();
        if (!h.length) { io.print('No package downloads recorded'); return; }
        h.slice(0, 10).forEach(x => io.print(x.at, x.name, x.kind, x.size + ' bytes', x.sha256.slice(0, 12)));
        return;
      }
      if (a[0] === 'validate') {
        const name = a[2] || '';
        const v = validate({ url: a[1], name, sha256: a[3],
          kind: a[4] || name.split('.').pop(), architecture: a[5] || 'amd64',
          sourceTrusted: false, version: '1.0', license: 'unspecified', runtimeVerified: false });
        v.checks.forEach(c => io[(c.ok ? 'ok' : 'warn')]((c.ok ? 'PASS ' : 'FAIL ') + c.name + ' — ' + c.detail));
        return;
      }
      io.error('unknown option');
    }
  };
})();
