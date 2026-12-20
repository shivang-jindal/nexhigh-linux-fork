#!/usr/bin/env node
/* NexHigh CLI — local development and verification tool.
 * Requires the dependencies declared in package.json (installed on E:).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const APP = path.join(ROOT, 'app');

function jsFiles(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === 'assets') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) jsFiles(p, out);
    else if (e.name.endsWith('.js')) out.push(p);
  }
  return out;
}

function check() {
  let failures = 0;
  const files = [...jsFiles(APP), ...jsFiles(path.join(ROOT, 'scripts'))];
  for (const f of files) {
    try { new vm.Script(fs.readFileSync(f, 'utf8'), { filename: f }); }
    catch (e) { console.error('SYNTAX FAIL', path.relative(ROOT, f), e.name + ': ' + e.message); failures++; }
  }
  for (const f of fs.readdirSync(path.join(APP, 'css')).filter(x => x.endsWith('.css'))) {
    const s = fs.readFileSync(path.join(APP, 'css', f), 'utf8');
    const open = (s.match(/\{/g) || []).length, close = (s.match(/\}/g) || []).length;
    if (open !== close) { console.error('CSS BRACE MISMATCH', f, open, close); failures++; }
  }
  const html = fs.readFileSync(path.join(APP, 'index.html'), 'utf8');
  const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1])
    .filter(r => !/^(https?:|#|data:)/.test(r));
  for (const ref of refs) {
    const file = ref.split('?')[0];
    if (!fs.existsSync(path.join(APP, file))) {
      console.error('MISSING REFERENCE', ref); failures++;
    }
  }
  // node:test suites (per-app registry, edition matrix, packaging helpers…)
  const testsDir = path.join(ROOT, 'tests');
  if (fs.existsSync(testsDir)) {
    const r = require('child_process').spawnSync(process.execPath, ['--test', 'tests/*.test.js'], { encoding: 'utf8', cwd: ROOT });
    const out = (r.stdout || '') + (r.stderr || '');
    if (r.status !== 0) {
      console.error('TEST FAILURES');
      console.error(out.trim());
      failures++;
    } else {
      const pass = (out.match(/ℹ pass (\d+)/) || out.match(/# pass (\d+)/) || [])[1];
      const fail = (out.match(/ℹ fail (\d+)/) || out.match(/# fail (\d+)/) || [])[1];
      console.log('tests: ' + (pass !== undefined ? pass + ' passed, ' + (fail || 0) + ' failed' : 'node --test passed'));
    }
  }
  console.log(`check: ${files.length} JS files, ${refs.length} references, ${failures} failure(s)`);
  return failures ? 1 : 0;
}

function audit() {
  const files = [...jsFiles(path.join(APP, 'js'))];
  const apps = new Map(), cmds = new Map(), duplicates = [], missingMount = [];
  for (const f of files) {
    const rel = path.relative(ROOT, f);
    const src = fs.readFileSync(f, 'utf8');
    // Scan line by line: a regex window over the whole file used to swallow
    // the registrations that follow on adjacent lines, hiding real duplicates.
    src.split('\n').forEach((ln, i, lines) => {
      const m = ln.match(/NX\.apps\.([A-Za-z0-9_]+)\s*=/);
      if (!m) return;
      const id = m[1];
      const guarded = /if\s*\(\s*!\s*NX\.apps\./.test(lines.slice(Math.max(0, i - 2), i + 1).join('\n'));
      if (guarded) return;
      if (apps.has(id)) duplicates.push({ id, first: apps.get(id), second: rel });
      else apps.set(id, rel);
      const window = lines.slice(i, i + 8).join('\n');
      if (!/\bmount\b/.test(window) && !/Object\.assign/.test(window)) missingMount.push(id);
    });
    for (const m of src.matchAll(/NX\.cmds\.([A-Za-z0-9_]+)\s*=/g)) {
      const id = m[1];
      cmds.set(id, (cmds.get(id) || 0) + 1);
    }
  }
  console.log('apps:', apps.size, 'commands:', cmds.size);
  console.log('app id re-registrations (last loaded wins):', duplicates.length);
  duplicates.forEach(d => console.log('  ', d.id, d.first, '<-', d.second));
  console.log('apps without mount:', missingMount.length ? missingMount.join(', ') : 'none');
  const multiCmd = [...cmds].filter(([, n]) => n > 1);
  console.log('commands registered more than once:', multiCmd.length ? multiCmd.map(x => x[0]).join(', ') : 'none');
  return 0;
}

function serve() {
  const http = require('http');
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
    '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };
  const port = parseInt(process.env.PORT || '8088', 10);
  const rootAbs = path.resolve(APP);
  http.createServer((req, res) => {
    let p;
    try { p = decodeURIComponent(req.url.split('?')[0]); }
    catch { res.writeHead(400, { 'Cache-Control': 'no-store' }); res.end('bad request'); return; }
    if (p === '/') p = '/index.html';
    // Confine every request to app/: '/../package.json' (or its encoded form)
    // must never escape the served tree.
    const f = path.resolve(rootAbs, p.replace(/^\/+/, ''));
    const within = f === rootAbs || f.startsWith(rootAbs + path.sep);
    if (!within) { res.writeHead(403, { 'Cache-Control': 'no-store' }); res.end('forbidden'); return; }
    fs.readFile(f, (err, data) => {
      if (err) { res.writeHead(404, { 'Cache-Control': 'no-store' }); res.end('not found'); return; }
      res.writeHead(200, {
        'Content-Type': types[path.extname(f)] || 'application/octet-stream',
        'Cache-Control': 'no-store, must-revalidate'
      });
      res.end(data);
    });
  }).listen(port, '127.0.0.1', () => console.log(`NexHigh UI: http://127.0.0.1:${port}`));
}

function ai() {
  require(path.join(ROOT, 'scripts', 'nx-ai-assistant.js'));
}

function test() {
  const r = require('child_process').spawnSync(process.execPath, ['--test', 'tests/*.test.js'], { stdio: 'inherit', cwd: ROOT });
  return r.status || 0;
}

const cmd = process.argv[2] || 'check';
const cmds = { check, audit, serve, ai, test };
if (!cmds[cmd]) {
  console.log('Usage: nxh-cli.js <check|audit|serve|ai|test>');
  process.exit(1);
}
process.exitCode = cmds[cmd]() || 0;
