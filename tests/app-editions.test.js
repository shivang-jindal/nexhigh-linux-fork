'use strict';
/* Registry and edition-matrix checks over the real app sources.
 * These are static (no DOM) so they run in CI and on any host. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const APP = path.join(ROOT, 'app');
const JS = path.join(APP, 'js');

function jsFiles(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === 'assets') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) jsFiles(p, out);
    else if (e.name.endsWith('.js')) out.push(p);
  }
  return out;
}
function rel(p) { return path.relative(ROOT, p).replace(/\\/g, '/'); }

/* Every NX.apps.<id> = registration, with the source file and the lines that
 * follow (so metadata and mount can be checked). */
function registrations() {
  const regs = [];
  for (const f of jsFiles(JS)) {
    const src = fs.readFileSync(f, 'utf8');
    const lines = src.split('\n');
    lines.forEach((ln, i) => {
      const m = ln.match(/NX\.apps\.([A-Za-z0-9_]+)\s*=/);
      if (!m) return;
      const guarded = /if\s*\(\s*!\s*NX\.apps\./.test(lines.slice(Math.max(0, i - 2), i + 1).join('\n'));
      if (guarded) return;
      regs.push({ id: m[1], file: rel(f), line: i + 1, kind: 'direct', window: lines.slice(i, i + 8).join('\n') });
    });
    // NX.subtoolApp('id', name, cat, desc, glyph, defs) registers an app whose
    // metadata/mount come from the helper (app/js/subtools.js).
    for (const m of src.matchAll(/NX\.subtoolApp\(\s*'([^']+)'/g)) {
      const line = src.slice(0, m.index).split('\n').length;
      regs.push({ id: m[1], file: rel(f), line, kind: 'subtool', window: src.slice(m.index, m.index + 400) });
    }
  }
  return regs;
}
function loadEditionConfigs() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(JS, 'edition-configs.js'), 'utf8'), ctx, { filename: 'edition-configs.js' });
  return ctx.window.NX_EDITION_CONFIGS;
}

test('app registry', async t => {
  const regs = registrations();
  await t.test('there are app registrations to check', () => assert.ok(regs.length > 80, 'found ' + regs.length));

  await t.test('every registration has metadata and a mount', () => {
    const problems = [];
    for (const r of regs) {
      if (r.kind === 'subtool') continue; // helper supplies metadata + mount
      if (/Object\.assign/.test(r.window)) continue; // alias of an existing app
      if (!/name\s*:/.test(r.window)) problems.push(r.id + ' (' + r.file + ') missing name');
      if (!/mount\b/.test(r.window)) problems.push(r.id + ' (' + r.file + ') missing mount');
    }
    assert.deepStrictEqual(problems, []);
  });

  await t.test('app ids are unique except the known shadowed trio', () => {
    const seen = new Map(), dupes = new Set();
    for (const r of regs) {
      if (seen.has(r.id)) dupes.add(r.id);
      else seen.set(r.id, r.file);
    }
    // files/settings/settings2 are registered by two modules; load order
    // decides the winner (see scripts/nxh-cli.js audit). Keep this list
    // explicit so a new duplicate fails the test.
    assert.deepStrictEqual([...dupes].sort(), ['files', 'settings', 'settings2']);
  });

  await t.test('app ids are valid slugs', () => {
    const bad = regs.map(r => r.id).filter(id => !/^[a-z][a-z0-9_]*$/i.test(id));
    assert.deepStrictEqual(bad, []);
  });

  await t.test('every app module is loaded or explicitly retired', () => {
    const html = fs.readFileSync(path.join(APP, 'index.html'), 'utf8');
    const loaded = new Set([...html.matchAll(/<script[^>]+src="(js\/[^"?]+)/g)].map(m => 'app/' + m[1]));
    // Retired on purpose: offensive modules removed by edition.js
    // (OFFENSIVE_REMOVED) and consolidated into Simulation Lab.
    const retired = new Set(['app/js/apps/attack.js', 'app/js/apps/xploit.js']);
    const orphans = jsFiles(path.join(JS, 'apps')).map(rel).filter(f => !loaded.has(f) && !retired.has(f));
    assert.deepStrictEqual(orphans, []);
  });
});

test('edition matrix', async t => {
  const configs = loadEditionConfigs();
  const ids = ['student', 'teacher', 'developer', 'education'];

  await t.test('all editions are declared', () => {
    assert.deepStrictEqual(Object.keys(configs).sort(), [...ids].sort());
    for (const id of ids) assert.strictEqual(configs[id].id, id);
  });

  await t.test('every edition has a complete, coherent shape', () => {
    for (const id of ids) {
      const c = configs[id];
      assert.ok(c.name && c.description, id + ' needs name/description');
      assert.ok(c.mode, id + ' needs a mode');
      assert.ok(Array.isArray(c.categories) && c.categories.length, id + ' needs categories');
      assert.ok(Array.isArray(c.allow), id + ' needs allow');
      assert.ok(Array.isArray(c.deny || []), id + ' deny must be an array');
      assert.ok(c.theme && c.layout && c.wallpaper, id + ' needs theme/layout/wallpaper');
      const overlap = [...(c.allow || [])].filter(x => (c.deny || []).includes(x));
      assert.deepStrictEqual(overlap, [], id + ' allows and denies the same app: ' + overlap.join(','));
      const dupes = [...(c.allow || [])].filter((x, i, a) => a.indexOf(x) !== i);
      assert.deepStrictEqual(dupes, [], id + ' has duplicate allow entries');
    }
  });

  await t.test('classroom editions are curated; developer keeps the workstation', () => {
    for (const id of ['student', 'teacher', 'education']) {
      assert.ok(configs[id].allow.length > 10, id + ' should curate an allow list');
      assert.ok(configs[id].categories.length <= 4, id + ' should not expose every category');
    }
    assert.ok(configs.developer.categories.includes('Security'));
    assert.ok(configs.developer.categories.includes('System'));
    assert.ok(configs.developer.deny.includes('settings2'));
  });

  await t.test('allow/deny ids resolve to registered apps or documented removals', () => {
    const registered = new Set(registrations().map(r => r.id));
    // edition.js deletes these aliases/offensive modules at apply time.
    const removed = new Set(['settings2', 'payload', 'shellforge', 'wordlist', 'xploit', 'nxsploit']);
    const unknown = [];
    for (const id of ids) {
      for (const appId of [...configs[id].allow, ...(configs[id].deny || [])]) {
        if (!registered.has(appId) && !removed.has(appId)) unknown.push(id + ':' + appId);
      }
    }
    assert.deepStrictEqual(unknown, []);
  });

  await t.test('offensive and VPN tools stay out of classroom editions', () => {
    const banned = ['nmap', 'payload', 'shellforge', 'wordlist', 'xploit', 'protonvpn'];
    for (const id of ['student', 'teacher', 'education']) {
      for (const appId of banned) {
        assert.ok(!configs[id].allow.includes(appId), id + ' must not allow ' + appId);
        assert.ok((configs[id].deny || []).includes(appId), id + ' must explicitly deny ' + appId);
      }
    }
  });
});
