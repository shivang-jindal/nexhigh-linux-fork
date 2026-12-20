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
/* Load the real edition-policy module with just enough browser surface to
 * exercise its enforcement decisions (no DOM is touched at load time). */
function loadEditionPolicy(edition) {
  const store = new Map();
  const ctx = {
    console,
    btoa, atob, TextEncoder, TextDecoder,
    localStorage: {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: k => store.delete(k)
    },
    document: { documentElement: { dataset: { edition } } },
    NX: { apps: {}, cmds: {}, toast() {}, decide: async () => ({ id: 'cancel' }) }
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(JS, 'edition-policy.js'), 'utf8'), ctx, { filename: 'edition-policy.js' });
  return ctx;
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

test('edition policy', async t => {
  const configs = loadEditionConfigs();

  await t.test('matrix covers every edition and keeps developer/admin open', () => {
    for (const id of Object.keys(configs)) {
      const p = loadEditionPolicy(id).NXEditionPolicyCore;
      assert.ok(p.MATRIX[id], id + ' missing from the policy matrix');
    }
    const dev = loadEditionPolicy('developer').NXEditionPolicyCore;
    assert.strictEqual(dev.appBlocked('nmap'), null);
    assert.strictEqual(dev.commandBlocked('nmap'), null);
    assert.strictEqual(dev.bridgeBlocked('host'), null);
    assert.strictEqual(dev.modeBlocked('developer'), null);
    assert.strictEqual(dev.roleName('developer', true), 'Admin');
    assert.strictEqual(dev.roleName('developer', false), 'Developer');
    // an admin account does not silently turn a Student kiosk into a workstation
    assert.strictEqual(dev.roleName('student', true), 'Student');
  });

  await t.test('student and teacher refuse apps, commands, bridge and mode', () => {
    for (const id of ['student', 'teacher', 'education']) {
      const ctx = loadEditionPolicy(id);
      ctx.NX.appRegistrySnapshot = { nmap: { name: 'nxmap', cat: 'Network' }, codeeditor: { name: 'Code Editor', cat: 'Developer' } };
      ctx.NX.kaliTools = { nmap: { c: 'Info Gathering' } };
      const p = ctx.NXEditionPolicyCore;
      assert.ok(p.appBlocked('nmap'), id + ' must block a curated-out app');
      assert.ok(p.commandBlocked('nmap'), id + ' must block the matching command');
      assert.ok(p.commandBlocked('mode'), id + ' must block mode switching');
      assert.ok(p.commandBlocked('bridge'), id + ' must block the bridge command');
      assert.strictEqual(p.commandBlocked('ls'), null, id + ' must keep basic shell commands');
      assert.ok(p.bridgeBlocked('host'), id + ' must refuse the host bridge');
      assert.ok(p.modeBlocked('developer'), id + ' must refuse developer mode');
      assert.strictEqual(p.modeBlocked(id), null, id + ' can keep its own mode');
    }
  });

  await t.test('restrictions are enforced in NX.open, nxsh, mode and the bridge code', () => {
    const terminal = fs.readFileSync(path.join(JS, 'terminal.js'), 'utf8');
    const hostbridge = fs.readFileSync(path.join(JS, 'hostbridge.js'), 'utf8');
    const modes = fs.readFileSync(path.join(JS, 'modes.js'), 'utf8');
    const policy = fs.readFileSync(path.join(JS, 'edition-policy.js'), 'utf8');
    assert.match(terminal, /NX\.editionPolicy[\s\S]{0,160}commandBlocked/);
    assert.match(hostbridge, /bridgeBlocked/);
    assert.match(modes, /modeBlocked/);
    assert.match(policy, /NX\.open\s*=\s*async/);
  });

  await t.test('bounded access codes: round trip, expiry, tamper rejection', () => {
    const p = loadEditionPolicy('student').NXEditionPolicyCore;
    const now = 1_700_000_000_000;
    const made = p.encodeGrant({ items: ['app:nmap', 'cmd:nmap', 'bridge:host'], minutes: 30, label: 'Networking lab', by: 'Teacher', now });
    assert.ok(made.ok);
    const decoded = p.decodeGrant(made.code, now + 60_000);
    assert.ok(decoded.ok);
    assert.deepStrictEqual([...decoded.grant.items], ['app:nmap', 'cmd:nmap', 'bridge:host']);
    assert.strictEqual(p.decodeGrant(made.code, now + 31 * 60_000).error, 'expired');
    const tampered = made.code.slice(0, -1) + (made.code.endsWith('0') ? '1' : '0');
    assert.strictEqual(p.decodeGrant(tampered, now).error, 'checksum');
    assert.strictEqual(p.encodeGrant({ items: [], minutes: 30 }).error, 'empty');
    assert.strictEqual(p.decodeGrant('not-a-code', now).error, 'malformed');
  });

  await t.test('a grant unlocks exactly what it names; revoking restores the restriction', () => {
    const ctx = loadEditionPolicy('student');
    ctx.NX.appRegistrySnapshot = { nmap: { name: 'nxmap' } };
    ctx.NX.kaliTools = { nmap: {} };
    const p = ctx.NXEditionPolicyCore;
    assert.ok(p.commandBlocked('nmap'));
    const made = p.encodeGrant({ items: ['cmd:nmap'], minutes: 20, label: 'one lesson' });
    assert.ok(p.applyCode(made.code).ok);
    assert.strictEqual(p.commandBlocked('nmap'), null);
    assert.ok(p.commandBlocked('mode')); // unrelated restriction stays
    p.revokeAll();
    assert.ok(p.commandBlocked('nmap'));
  });

  await t.test('classroom configs ship the focused apps and the dock resolves', () => {
    for (const id of ['student', 'teacher']) {
      const p = loadEditionPolicy(id).NXEditionPolicyCore;
      const dock = p.MATRIX[id].dock;
      assert.ok(dock.includes('classroom'), id + ' dock should lead with Classroom Connection');
      for (const appId of dock) assert.ok(configs[id].allow.includes(appId), id + ' dock app not allowed: ' + appId);
      for (const appId of ['hostbridge', 'devstudio', 'nmap']) {
        assert.ok((configs[id].deny || []).includes(appId), id + ' must deny ' + appId);
      }
    }
    assert.ok((configs.developer.deny || []).includes('classroom'), 'developer stays unchanged: no classroom app');
  });

  await t.test('a baked classroom ISO is locked to its edition', () => {
    const load = (recipe, query) => {
      const ctx = { console, location: { search: query }, URLSearchParams, document: { documentElement: { dataset: {} } }, NX: {} };
      ctx.window = ctx;
      ctx.window.NX_RECIPE = recipe;
      ctx.window.NX_EDITION_CONFIGS = loadEditionConfigs();
      vm.createContext(ctx);
      vm.runInContext(fs.readFileSync(path.join(JS, 'edition.js'), 'utf8'), ctx, { filename: 'edition.js' });
      return ctx.document.documentElement.dataset.edition;
    };
    assert.strictEqual(load({ name: 'student', edition: 'student' }, '?edition=developer'), 'student');
    assert.strictEqual(load({ name: 'teacher', edition: 'teacher' }, '?edition=developer'), 'teacher');
    // a developer image stays free to preview a classroom edition
    assert.strictEqual(load({ name: 'developer', edition: 'developer' }, '?edition=student'), 'student');
    // no baked recipe (browser build): the query string selects
    assert.strictEqual(load(null, '?edition=teacher'), 'teacher');
    assert.strictEqual(load(null, ''), 'developer');
  });
});
