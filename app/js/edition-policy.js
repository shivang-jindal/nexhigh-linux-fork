/* ============================================================
 * NexHigh edition policy
 * ------------------------------------------------------------
 * One matrix for the classroom editions (Student, Teacher, legacy
 * Education). Developer/Admin sessions are not restricted.
 *
 * It is enforced at the same chokepoints the OS already uses:
 *   - NX.open      (every app launch goes through it)
 *   - nxsh         (terminal.js runCmd, before a command runs)
 *   - Host Bridge  (hostbridge.js exec/token, plus host/bridge cmds)
 *   - mode         (modes.js refuses a less-restricted mode)
 *
 * Restrictions are strict but reversible:
 *   - a teacher can issue a bounded access code (tools + expiry)
 *   - the student can see exactly why something is restricted
 *   - removing the USB / rebooting always ends the session (honest
 *     kiosk boundary; this is not a bypass-proof OS lock)
 *
 * HONEST: access codes carry an integrity checksum, not a secret
 * signature. They are a classroom management aid, not a security
 * boundary - the same honest limit as the rest of the kiosk.
 * ============================================================ */
(() => {
  'use strict';
  const root = typeof window !== 'undefined' ? window : globalThis;

  const CLASSROOM = ['student', 'teacher', 'education'];
  const GRANT_KEY = 'nxh.edition.grants.v1';
  const REQ_KEY = 'nxh.edition.requests.v1';
  const SCHOOL_KEY = 'nxh.school.v1';

  const MATRIX = {
    student: {
      role: 'Student',
      dock: ['classroom', 'notepad', 'calculator', 'learninglab', 'questionbank', 'files', 'terminal', 'controlcenter'],
      desktop: ['classroom', 'learninglab', 'questionbank', 'files'],
      hubs: ['education', 'utilities'],
      bridge: false,
      modeSwitch: false,
      grantable: true,
      blockedCommands: ['mode', 'root', 'unroot', 'protect', 'host', 'bridge', 'users', 'usermgr', 'install', 'pkgget', 'proton', 'saas', 'cloud', 'kernel_info'],
      summary: 'Student edition keeps the learning, notes and calculation tools, and restricts tools that can change the system, reach the host or run security tooling.'
    },
    teacher: {
      role: 'Teacher',
      dock: ['classroom', 'teacherconsole', 'classreport', 'questionbank', 'learninglab', 'files', 'settings', 'terminal'],
      desktop: ['classroom', 'teacherconsole', 'classreport', 'questionbank'],
      hubs: ['education', 'utilities', 'system'],
      bridge: false,
      modeSwitch: false,
      grantable: true,
      blockedCommands: ['mode', 'root', 'unroot', 'protect', 'host', 'bridge', 'users', 'usermgr', 'install', 'pkgget', 'proton', 'saas', 'cloud', 'kernel_info'],
      summary: 'Teacher edition keeps classroom administration, reports, assessment and everyday tools, and restricts host access and security tooling.'
    },
    education: {
      role: 'Education',
      dock: ['classroom', 'teacherconsole', 'questionbank', 'learninglab', 'files', 'terminal', 'controlcenter'],
      desktop: ['classroom', 'learninglab', 'questionbank'],
      hubs: ['education', 'utilities', 'system'],
      bridge: false,
      modeSwitch: false,
      grantable: true,
      blockedCommands: ['mode', 'root', 'unroot', 'protect', 'host', 'bridge', 'users', 'usermgr', 'install', 'pkgget', 'proton', 'saas', 'cloud', 'kernel_info'],
      summary: 'Education edition is the legacy combined classroom profile; it keeps consent-based classroom tools and restricts host access and security tooling.'
    },
    developer: {
      role: 'Developer',
      dock: null,
      desktop: null,
      hubs: null,
      bridge: true,
      modeSwitch: true,
      grantable: false,
      blockedCommands: [],
      summary: 'Developer edition is the full workstation: no classroom restrictions are applied.'
    }
  };

  /* Names that stay usable in a classroom shell even when a Kali tool
   * shares the name. They are ordinary file/text utilities. */
  const SAFE_COMMANDS = new Set(['file', 'strings', 'base64', 'base32', 'md5sum', 'sha1sum',
    'sha256sum', 'sha512sum', 'xxd', 'hexdump', 'od', 'stat', 'find', 'grep', 'sed', 'awk',
    'sort', 'uniq', 'cut', 'tr', 'wc', 'head', 'tail', 'tar', 'gzip', 'gunzip', 'zcat', 'date']);

  /* ---------------------------------------------------------- storage */
  function read(key, def) {
    try {
      const raw = root.localStorage && root.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : def;
    } catch (e) { return def; }
  }
  function write(key, value) {
    try { root.localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }

  /* ---------------------------------------------------------- grants */
  const GRANT_PREFIX = 'NXG1';
  const GRANT_SALT = 'NEXHIGH-CLASSROOM-GRANT-V1';

  function fnv1a(text) {
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h >>> 0;
  }
  function b64urlEncode(text) {
    const bytes = new TextEncoder().encode(text);
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64urlDecode(text) {
    let s = String(text).replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    const bin = atob(s);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function checksum(payload) { return fnv1a(GRANT_PREFIX + '.' + payload + '.' + GRANT_SALT).toString(16).padStart(8, '0'); }

  /* item ids are namespaced: app:<id>, cmd:<name>, bridge:<action>, mode:<name> */
  function normalizeItems(items) {
    const out = [];
    for (const raw of Array.isArray(items) ? items : []) {
      const item = String(raw || '').trim().toLowerCase();
      if (!/^(app|cmd|bridge|mode):[a-z0-9_-]{1,48}$/.test(item)) continue;
      if (!out.includes(item)) out.push(item);
      if (out.length >= 12) break;
    }
    return out;
  }

  function encodeGrant(opts) {
    opts = opts || {};
    const now = Number(opts.now) || Date.now();
    const items = normalizeItems(opts.items);
    if (!items.length) return { ok: false, error: 'empty', message: 'Choose at least one tool to grant.' };
    const minutes = Math.max(5, Math.min(480, Number(opts.minutes) || 60));
    const payload = {
      v: 1,
      items,
      label: String(opts.label || 'Classroom access').slice(0, 80),
      by: String(opts.by || 'Teacher').slice(0, 40),
      iat: now,
      exp: now + minutes * 60000
    };
    const b64 = b64urlEncode(JSON.stringify(payload));
    const sum = checksum(b64);
    return { ok: true, code: GRANT_PREFIX + '.' + b64 + '.' + sum, grant: Object.assign({ id: sum + '-' + payload.exp }, payload) };
  }

  function decodeGrant(code, now) {
    now = Number(now) || Date.now();
    const parts = String(code || '').trim().split('.');
    if (parts.length !== 3 || parts[0] !== GRANT_PREFIX) return { ok: false, error: 'malformed', message: 'That is not a NexHigh classroom access code.' };
    if (parts[2] !== checksum(parts[1])) return { ok: false, error: 'checksum', message: 'The access code is damaged or was mistyped - check every character.' };
    let payload;
    try { payload = JSON.parse(b64urlDecode(parts[1])); }
    catch (e) { return { ok: false, error: 'malformed', message: 'The access code payload could not be read.' }; }
    if (!payload || payload.v !== 1) return { ok: false, error: 'version', message: 'Unsupported access code version.' };
    const items = normalizeItems(payload.items);
    if (!items.length) return { ok: false, error: 'empty', message: 'The access code grants no valid tools.' };
    if (!(Number(payload.exp) > now)) return { ok: false, error: 'expired', message: 'The access code has expired.' };
    return { ok: true, grant: { id: parts[2] + '-' + payload.exp, v: 1, items, label: String(payload.label || 'Classroom access').slice(0, 80), by: String(payload.by || 'Teacher').slice(0, 40), iat: Number(payload.iat) || 0, exp: Number(payload.exp) } };
  }

  function activeGrants(now) {
    now = Number(now) || Date.now();
    const list = read(GRANT_KEY, []);
    const live = (Array.isArray(list) ? list : []).filter(g => g && Number(g.exp) > now && Array.isArray(g.items));
    if (live.length !== (Array.isArray(list) ? list.length : 0)) write(GRANT_KEY, live);
    return live;
  }
  function granted(kind, name, now) {
    const key = String(kind) + ':' + String(name).toLowerCase();
    return activeGrants(now).some(g => g.items.includes(key) || g.items.includes(kind + ':*'));
  }
  function applyCode(code, now) {
    const res = decodeGrant(code, now);
    if (!res.ok) return res;
    const list = activeGrants(now).filter(g => g.id !== res.grant.id);
    list.push(res.grant);
    if (!write(GRANT_KEY, list)) return { ok: false, error: 'storage', message: 'Could not save the grant in this browser profile.' };
    return { ok: true, grant: res.grant, needsReload: res.grant.items.some(i => i.startsWith('app:')) };
  }
  function revokeAll() { write(GRANT_KEY, []); return { ok: true }; }

  /* ---------------------------------------------------------- requests */
  function requestAccess(item, note) {
    const list = read(REQ_KEY, []);
    list.unshift({ item: String(item || '').slice(0, 80), note: String(note || '').slice(0, 300), at: Date.now() });
    write(REQ_KEY, list.slice(0, 50));
    return { ok: true, pending: list.length };
  }
  function requests() { const v = read(REQ_KEY, []); return Array.isArray(v) ? v : []; }
  function clearRequests() { write(REQ_KEY, []); }

  /* ---------------------------------------------------------- school */
  function school() {
    const v = read(SCHOOL_KEY, null);
    return v && typeof v === 'object' ? Object.assign({ school: '', code: '', url: '', className: '', joinedAt: 0 }, v) : { school: '', code: '', url: '', className: '', joinedAt: 0 };
  }
  function setSchool(patch) { const next = Object.assign(school(), patch || {}); write(SCHOOL_KEY, next); return next; }
  function clearSchool() { write(SCHOOL_KEY, { school: '', code: '', url: '', className: '', joinedAt: 0 }); }

  /* ---------------------------------------------------------- matrix */
  function edition() {
    try { if (root.document && root.document.documentElement.dataset.edition) return root.document.documentElement.dataset.edition; } catch (e) {}
    return (root.NX_EDITION && root.NX_EDITION.id) || 'developer';
  }
  function matrix(id) { return MATRIX[id] || MATRIX.developer; }
  function isClassroom(id) { return CLASSROOM.includes(id || edition()); }
  function roleName(id, admin) {
    id = id || edition();
    if (id === 'developer' && admin) return 'Admin';
    return matrix(id).role;
  }
  function currentUserAdmin() {
    try { return !!(root.NX && root.NX.users && root.NX.users.currentInfo && root.NX.users.currentInfo().admin); }
    catch (e) { return false; }
  }

  function appBlocked(id) {
    const ed = edition();
    if (!isClassroom(ed)) return null;
    const NX = root.NX || {};
    if (granted('app', id)) return null;
    if (NX.apps && NX.apps[id]) {
      /* existing hub whose suite is not part of this edition */
      if (String(id).indexOf('hub_') === 0) {
        const hub = id.slice(4), allowed = matrix(ed).hubs;
        if (allowed && !allowed.includes(hub)) return blockFor(ed, id, (NX.apps[id] && NX.apps[id].name) || id, 'This suite is not part of the ' + matrix(ed).role + ' edition.');
      }
      return null;
    }
    const snap = (NX.appRegistrySnapshot || {})[id];
    if (!snap) return null;
    return blockFor(ed, id, snap.name || id, 'It is not one of the tools approved for the ' + matrix(ed).role + ' edition.');
  }

  function blockFor(ed, id, name, reason) {
    return {
      kind: 'app', id, name, edition: ed, role: matrix(ed).role,
      reason,
      why: matrix(ed).summary,
      hint: 'Restrictions are reversible: a teacher can issue a bounded access code, or you can leave the classroom edition.',
      grantable: matrix(ed).grantable
    };
  }

  function commandBlocked(name) {
    const ed = edition();
    if (!isClassroom(ed)) return null;
    const cmd = String(name || '').toLowerCase();
    if (!cmd || SAFE_COMMANDS.has(cmd)) return null;
    if (granted('cmd', cmd)) return null;
    const NX = root.NX || {};
    const m = matrix(ed);
    let reason = '';
    if (m.blockedCommands.includes(cmd)) reason = 'This command can change the edition, privileges or host connection.';
    else {
      const snap = (NX.appRegistrySnapshot || {})[cmd];
      if (snap && !(NX.apps && NX.apps[cmd])) reason = 'The "' + (snap.name || cmd) + '" tool is not part of the ' + m.role + ' edition.';
      else if (NX.kaliTools && NX.kaliTools[cmd]) reason = 'Security tooling is not part of the ' + m.role + ' edition.';
    }
    if (!reason) return null;
    return {
      kind: 'cmd', id: cmd, edition: ed, role: m.role, reason,
      why: m.summary,
      hint: 'Ask your teacher for a bounded access code if a lesson needs it.',
      grantable: m.grantable
    };
  }

  function bridgeBlocked(action) {
    const ed = edition();
    if (!isClassroom(ed)) return null;
    if (granted('bridge', action || 'host') || granted('bridge', '*')) return null;
    const m = matrix(ed);
    if (m.bridge) return null;
    return {
      kind: 'bridge', id: 'bridge:' + (action || 'host'), edition: ed, role: m.role,
      reason: 'The Host Bridge can run real programs on this machine, so it is disabled in the ' + m.role + ' edition.',
      why: m.summary,
      hint: 'A teacher can grant bridge access for a bounded lesson if the hardware setup allows it.',
      grantable: m.grantable
    };
  }

  function modeBlocked(next) {
    const ed = edition();
    if (!isClassroom(ed)) return null;
    if (granted('mode', next)) return null;
    const m = matrix(ed);
    if (m.modeSwitch) return null;
    if (next === ed) return null;
    if (next === 'student' && ed === 'teacher') return null; // always allowed to tighten
    return {
      kind: 'mode', id: 'mode:' + next, edition: ed, role: m.role,
      reason: 'The operating mode is fixed by the ' + m.role + ' edition. Switching modes would remove its restrictions.',
      why: m.summary,
      hint: 'Use the Developer or Admin edition for a full workstation, or ask for a bounded grant.',
      grantable: m.grantable
    };
  }

  /* Short human-readable list for the Classroom Connection app. */
  function restrictionSummary() {
    const ed = edition(), m = matrix(ed), NX = root.NX || {};
    if (!isClassroom(ed)) return [];
    const snap = NX.appRegistrySnapshot || {};
    const blockedApps = Object.keys(snap).filter(id => !(NX.apps && NX.apps[id])).sort();
    const blockedCmds = m.blockedCommands.slice();
    return [
      { id: 'apps', title: 'Applications', why: 'The ' + m.role + ' edition only registers the approved learning and administration tools.', items: blockedApps, grantable: true },
      { id: 'commands', title: 'Terminal commands', why: 'Commands that change the edition, privileges, host connection or run security tooling are refused by nxsh itself.', items: blockedCmds, grantable: true },
      { id: 'bridge', title: 'Host Bridge', why: 'It executes real programs on the physical machine, so classroom editions switch it off.', items: ['bridge:host'], grantable: true },
      { id: 'mode', title: 'Operating mode', why: 'The mode is set by the edition; changing it would silently lift every restriction above.', items: ['mode:developer', 'mode:normal'], grantable: true }
    ];
  }

  function grantableItems() {
    const out = [];
    const seen = new Set();
    const add = (id, label) => { if (!seen.has(id)) { seen.add(id); out.push({ id, label }); } };
    add('bridge:host', 'Host Bridge (real host tools)');
    add('mode:developer', 'Switch to Developer mode');
    for (const r of restrictionSummary()) {
      if (r.id === 'apps') {
        const NX = root.NX || {};
        r.items.slice(0, 80).forEach(id => add('app:' + id, (NX.appRegistrySnapshot && NX.appRegistrySnapshot[id] && NX.appRegistrySnapshot[id].name) || id));
      } else if (r.id === 'commands') {
        r.items.forEach(c => add('cmd:' + c, 'nxsh: ' + c));
      }
    }
    return out;
  }

  /* ---------------------------------------------------------- browser wiring */
  const core = {
    MATRIX, CLASSROOM, SAFE_COMMANDS,
    encodeGrant, decodeGrant, normalizeItems, checksum,
    activeGrants, granted, applyCode, revokeAll,
    requestAccess, requests, clearRequests,
    school, setSchool, clearSchool,
    edition, matrix, isClassroom, roleName, currentUserAdmin,
    appBlocked, commandBlocked, bridgeBlocked, modeBlocked,
    restrictionSummary, grantableItems
  };
  root.NXEditionPolicyCore = core;

  if (typeof document === 'undefined') return; // pure mode (tests)
  const NX = root.NX;
  if (!NX) return;

  async function promptCode() {
    const d = await NX.decide({
      title: 'Enter an access code', icon: 'key', input: true,
      placeholder: 'NXG1.…', body: 'A teacher can issue a bounded access code for specific tools.',
      choices: [{ id: 'cancel', label: 'Cancel' }, { id: 'apply', label: 'Apply code', primary: true }]
    });
    if (d.id !== 'apply' || !d.value) return null;
    const res = applyCode(d.value);
    if (!res.ok) { NX.toast('Access code', res.message, 'bad'); return null; }
    NX.toast('Access granted', res.grant.label + ' · ' + res.grant.items.length + ' tool(s) until ' + new Date(res.grant.exp).toLocaleTimeString(), 'ok');
    if (res.needsReload) {
      const r = await NX.decide({ title: 'Reload to apply?', icon: 'power',
        body: 'Application grants take effect after the desktop reloads. Command and bridge grants are already active.',
        choices: [{ id: 'later', label: 'Later' }, { id: 'now', label: 'Reload now', primary: true }] });
      if (r.id === 'now') location.reload();
    }
    return res;
  }

  async function explainBlock(block) {
    const NXl = root.NX;
    if (!NXl.decide) { NXl.toast && NXl.toast('Restricted', block.reason, 'warn'); return; }
    const d = await NXl.decide({
      title: 'Restricted: ' + (block.name || block.id),
      icon: 'shield',
      body: block.reason,
      lines: [
        { text: block.why },
        { text: block.hint, cls: 'warn' }
      ],
      choices: [
        { id: 'cancel', label: 'OK' },
        { id: 'request', label: 'Request access' },
        { id: 'code', label: 'Enter access code', primary: true }
      ]
    });
    if (d.id === 'request') {
      requestAccess(block.id);
      NXl.toast && NXl.toast('Access requested', 'Stored on this device. Show it to your teacher in Classroom Connection.', 'ok');
    } else if (d.id === 'code') await promptCode();
  }

  const open = NX.open;
  if (typeof open === 'function') {
    NX.open = async function (id) {
      const block = appBlocked(id);
      if (block) { await explainBlock(block); return; }
      return open.apply(this, arguments);
    };
  }

  NX.cmds = NX.cmds || {};
  if (!NX.cmds.classroom) {
    NX.cmds.classroom = { name: 'classroom', desc: 'classroom connection and restriction status', usage: 'status',
      r: (io) => {
        const ed = edition(), s = school(), edu = NX.edu && NX.edu.state ? NX.edu.state() : {};
        io.print('edition: ' + matrix(ed).role + ' (' + ed + ')');
        io.print('school: ' + (s.school || 'not set') + ' · class: ' + (s.code || '-') + ' · server: ' + (s.url || '-'));
        io.print('sharing: ' + (edu.sharing ? 'ON' : 'OFF') + ' · mode: ' + (edu.mode || 'off'));
        io.print('bridge: ' + (bridgeBlocked('host') ? 'restricted' : 'available') + ' · grants: ' + activeGrants().length + ' active');
        io.dim('Open Classroom Connection for join, restriction explanations and access codes.');
      } };
  }

  NX.editionPolicy = Object.assign({}, core, {
    role() { return { edition: edition(), name: roleName(edition(), currentUserAdmin()), admin: currentUserAdmin() }; },
    dock() { const d = matrix(edition()).dock; return d ? d.slice() : null; },
    desktop() { const d = matrix(edition()).desktop; return d ? d.slice() : null; },
    explainBlock, promptCode
  });
})();
