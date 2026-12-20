/* ============================================================
 * APP: Classroom Connection
 * ------------------------------------------------------------
 * One app, four honest faces:
 *   Student  - join a school/class by code, see exactly what is
 *              restricted and why, request access, apply a
 *              bounded teacher access code.
 *   Teacher  - real roster from the local classroom server (or
 *              the last cached answer), lesson launcher,
 *              assignment notes, and policy controls that mint
 *              bounded access codes.
 *   Education- both panels (legacy combined edition).
 *   Developer- the full-workstation view (Admin included).
 *
 * Everything here reads real local state. When the class server
 * is not running the roster says so instead of inventing data.
 * ============================================================ */
(() => {
  const ROSTER_KEY = 'nxh.classroom.roster.v1';
  const ASSIGN_DIR = '/home/nexhigh/assignments';

  function card(title, ...children) { return el('div', { class: 'card', style: 'margin-bottom:8px' }, el('h3', { html: title }), ...children); }
  function note(text) { return el('div', { class: 'dim', style: 'font-size:11px;line-height:1.6;margin:4px 0' }, text); }
  function statusLine() { return el('div', { class: 'dim', style: 'font-size:11px;min-height:18px;white-space:pre-wrap' }); }
  function field(label, control) { return el('label', { style: 'display:block;font-size:11px;margin:4px 0' }, label, control); }
  function input(placeholder, value) { return el('input', { type: 'text', placeholder, value: value || '' }); }
  function button(label, cls) { return el('button', { class: 'btn ' + (cls || '') }, label); }

  function policy() { return NX.editionPolicy || null; }
  function school() { return policy() ? policy().school() : {}; }

  function readJSON(key, def) { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function writeJSON(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; } }

  async function probeServer(url) {
    const base = String(url || '').trim().replace(/\/+$/, '');
    if (!base) throw new Error('server URL required');
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 4000);
    try {
      const r = await fetch(base + '/ping', { signal: ctl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const d = await r.json();
      if (!d.ok) throw new Error(d.error || 'service refused');
      return { ok: true, service: d.service || 'classroom service' };
    } finally { clearTimeout(timer); }
  }

  function ensureDir(path) {
    if (NX.FS.resolve(path)) return true;
    const parent = NX.FS.dirname(path);
    if (!NX.FS.resolve(parent) && !ensureDir(parent)) return false;
    const r = NX.FS.mkdir(path);
    return !!(r && r.ok);
  }

  /* ---------------------------------------------------------- student */
  function joinCard(rerender) {
    const s = school();
    const schoolName = input('school name (e.g. Springfield High)', s.school);
    const className = input('class name (optional)', s.className);
    const studentName = input('your display name', 'Student');
    const code = input('class code from your teacher', s.code);
    const url = input('class server URL (LAN)', s.url || 'http://127.0.0.1:4321');
    const status = statusLine();
    const check = button('Check server', 'sm');
    const join = button('Join class', 'primary');
    const leave = button('Leave class', 'sm');

    check.addEventListener('click', async () => {
      status.textContent = 'checking ' + url.value.trim() + ' …';
      try { const p = await probeServer(url.value); status.textContent = 'server answered: ' + p.service + ' · class code required'; }
      catch (e) { status.textContent = 'no answer from the class server: ' + e.message + ' (the URL must be reachable from this device)'; }
    });
    join.addEventListener('click', async () => {
      if (!code.value.trim() || !url.value.trim()) { status.textContent = 'Class code and server URL are required.'; return; }
      let ping = null;
      try { ping = await probeServer(url.value); } catch (e) { /* honest below */ }
      const r = await NX.edu.joinTeacher(code.value.trim(), url.value.trim(), studentName.value.trim() || 'Student');
      if (!r || !r.ok) { status.textContent = 'Join cancelled - nothing was shared.'; return; }
      policy().setSchool({ school: schoolName.value.trim(), className: className.value.trim(), code: code.value.trim(), url: url.value.trim(), joinedAt: Date.now() });
      status.textContent = 'Joined class ' + code.value.trim() +
        (ping ? ' · server answered' : ' · the server did not answer yet; events stay local until it does');
      rerender();
    });
    leave.addEventListener('click', () => {
      NX.edu.leaveTeacher();
      policy().clearSchool();
      status.textContent = 'Left the class. Sharing stopped; the visible banner is gone.';
      rerender();
    });
    const st = NX.edu.state();
    if (st.sharing) status.textContent = 'Connected to class ' + (s.code || '-') + ' · sharing is ON · server ' + (s.url || '-');
    else if (s.code) status.textContent = 'Last class: ' + s.code + ' · not sharing right now';

    return card('Join your school',
      note('Enter the class code and the address of your teacher\'s classroom server. Joining asks for your consent first and keeps a visible banner on screen. Only session status is shared - no keystrokes, screen or clipboard.'),
      el('div', { class: 'row' }, schoolName, className),
      el('div', { class: 'row' }, studentName, code),
      el('div', { class: 'row' }, url, check),
      el('div', { class: 'row' }, join, leave),
      status,
      note('Offline? The learning tools still work. Joining needs the classroom server on your network, run by your teacher.'));
  }

  function restrictionsCard() {
    const groups = policy().restrictionSummary();
    const box = el('div', {});
    groups.forEach(g => {
      const details = el('details', {},
        el('summary', { style: 'cursor:pointer;font-size:11px' }, g.items.length + ' item(s)'),
        el('div', { class: 'dim', style: 'font-size:10px;word-break:break-word' }, g.items.join(', ') || '(none)'));
      const want = input('exact tool or command you need (optional)', '');
      const why = button('Why?', 'sm');
      why.addEventListener('click', () => NX.decide({
        title: g.title + ' - why restricted', icon: 'shield',
        body: g.why,
        lines: [
          { text: 'Enforced by the OS code path (NX.open, nxsh, Host Bridge), not only by this screen.' },
          { text: 'Reversible: a teacher access code can grant a tool for a bounded time.' }
        ],
        choices: [{ id: 'ok', label: 'OK', primary: true }]
      }));
      const req = button('Request access', 'sm');
      req.addEventListener('click', () => {
        const item = want.value.trim() || (g.id === 'bridge' ? 'bridge:host' : '');
        if (!item) { NX.toast('Request', 'Type the tool or command you need first.', 'warn'); return; }
        const namespaced = /^(app|cmd|bridge|mode):/.test(item) ? item : (g.id === 'apps' ? 'app:' : g.id === 'commands' ? 'cmd:' : g.id + ':') + item;
        policy().requestAccess(namespaced, 'Requested from Classroom Connection');
        want.value = '';
        NX.toast('Request saved', namespaced + ' - stored on this device. Show it to your teacher.', 'ok');
      });
      box.appendChild(el('div', { style: 'border-bottom:1px solid var(--stroke);padding:6px 0' },
        el('div', { class: 'row' }, el('b', { style: 'font-size:12px' }, g.title), el('div', { class: 'spacer' }), why, req),
        note(g.why), details, el('div', { class: 'row' }, want)));
    });
    return card('What is restricted, and why', ...box.children);
  }

  function grantsCard(rerender) {
    const code = input('access code (NXG1.…)', '');
    const st = statusLine();
    const apply = button('Apply code', 'primary');
    apply.addEventListener('click', async () => {
      const res = policy().applyCode(code.value.trim());
      if (!res.ok) { st.textContent = res.message; return; }
      st.textContent = 'Granted "' + res.grant.label + '" · ' + res.grant.items.length + ' tool(s) until ' + new Date(res.grant.exp).toLocaleString();
      code.value = '';
      if (res.needsReload) {
        const d = await NX.decide({ title: 'Reload to apply?', icon: 'power',
          body: 'Application grants take effect after the desktop reloads; command and bridge grants are active now.',
          choices: [{ id: 'later', label: 'Later' }, { id: 'now', label: 'Reload now', primary: true }] });
        if (d.id === 'now') location.reload();
      }
      rerender();
    });
    const list = el('div', {});
    const grants = policy().activeGrants();
    if (!grants.length) list.appendChild(note('No active grants.'));
    grants.forEach(g => list.appendChild(el('div', { style: 'border-bottom:1px solid var(--stroke);padding:4px 0;font-size:11px' },
      el('b', {}, g.label), ' · by ' + g.by + ' · until ' + new Date(g.exp).toLocaleString(),
      el('div', { class: 'dim', style: 'font-size:10px' }, g.items.join(', ')))));
    const revoke = button('Revoke all grants', 'sm danger');
    revoke.addEventListener('click', () => { policy().revokeAll(); NX.toast('Grants', 'all access codes revoked on this device', 'ok'); rerender(); });

    const reqList = el('div', {});
    const reqs = policy().requests();
    if (!reqs.length) reqList.appendChild(note('No access requests stored.'));
    reqs.slice(0, 10).forEach(r => reqList.appendChild(el('div', { style: 'font-size:11px;border-bottom:1px solid var(--stroke);padding:3px 0' },
      new Date(r.at).toLocaleString() + ' · ' + r.item)));
    const clear = button('Clear requests', 'sm');
    clear.addEventListener('click', () => { policy().clearRequests(); rerender(); });

    return card('Access codes and requests',
      note('A teacher can grant specific tools for a limited time. The code is checked for integrity and expiry; it is a classroom aid, not a cryptographic lock.'),
      el('div', { class: 'row' }, code, apply), st,
      el('div', { style: 'margin-top:6px' }, el('b', { style: 'font-size:11px' }, 'Active grants'), list, revoke),
      el('div', { style: 'margin-top:6px' }, el('b', { style: 'font-size:11px' }, 'Your requests'), reqList, clear));
  }

  /* ---------------------------------------------------------- teacher */
  function rosterCard() {
    const s = school();
    const url = input('class server URL', s.url || 'http://127.0.0.1:4321');
    const code = input('class code', s.code || 'CLASS01');
    const refresh = button('Refresh roster', 'primary');
    const out = el('div', {});
    const src = statusLine();
    function render(sessions, source, at) {
      out.innerHTML = '';
      src.textContent = source + (at ? ' · ' + new Date(at).toLocaleString() : '');
      if (!sessions.length) { out.appendChild(note('No students in the roster.')); return; }
      sessions.forEach(st => {
        const events = el('div', {});
        (st.events || []).slice(0, 8).forEach(e => events.appendChild(el('div', { style: 'font-size:10px;border-bottom:1px solid var(--stroke);padding:2px 0' },
          new Date(e.at || Date.now()).toLocaleTimeString() + ' · ' + e.type + ' ' + String(e.data || '').slice(0, 60))));
        out.appendChild(el('div', { class: 'card', style: 'margin:4px 0;padding:6px' },
          el('div', { class: 'row' }, el('b', {}, st.student || 'student'), el('div', { class: 'spacer' }), el('span', { class: 'tag' }, st.mode || '-')),
          el('div', { class: 'dim', style: 'font-size:10px' }, 'joined ' + new Date(st.joinedAt || Date.now()).toLocaleTimeString()),
          events));
      });
    }
    refresh.addEventListener('click', async () => {
      const base = url.value.trim().replace(/\/+$/, '');
      const c = code.value.trim();
      if (!base || !c) { src.textContent = 'Server URL and class code are required.'; return; }
      src.textContent = 'fetching roster from ' + base + ' …';
      try {
        const r = await fetch(base + '/roster?code=' + encodeURIComponent(c));
        const d = await r.json();
        if (!d.ok) throw new Error(d.error || 'roster refused');
        writeJSON(ROSTER_KEY, { at: Date.now(), url: base, code: c, sessions: d.sessions || [] });
        render(d.sessions || [], 'live roster');
      } catch (e) {
        const cached = readJSON(ROSTER_KEY, null);
        if (cached && cached.sessions) render(cached.sessions, 'server unreachable (' + e.message + ') - showing the last local roster', cached.at);
        else { out.innerHTML = ''; src.textContent = 'server unreachable: ' + e.message + ' - no roster data is invented.'; }
      }
    });
    return card('Class roster',
      note('Reads the roster of consenting students from the classroom server on your network (node scripts/nx-classroom.js --code ' + (s.code || 'CLASS01') + ' --port 4321). If it is not running, the last saved roster is shown and labelled - nothing is faked.'),
      el('div', { class: 'row' }, url, code, refresh), src, out);
  }

  const LESSONS = [
    { id: 'math', title: 'Mathematics warm-up', apps: ['learninglab', 'calculator', 'questionbank'],
      note: 'Learning Lab → Mathematics, then solve three questions from the bank.' },
    { id: 'science', title: 'Science notes', apps: ['learninglab', 'notepad'],
      note: 'Read the lesson in Learning Lab, then write a five-line summary in Notes.' },
    { id: 'reading', title: 'Reading and vocabulary', apps: ['learninglab', 'textlab'],
      note: 'Work through a passage, then use Text Lab for word counts and text analysis.' },
    { id: 'exam', title: '20-minute quiz', apps: ['questionbank'], exam: 20,
      note: 'Starts an exam session from random questions in the local bank.' }
  ];

  function lessonCard() {
    const out = el('div', {});
    LESSONS.forEach(lesson => {
      const open = button('Launch lesson', 'sm primary');
      open.addEventListener('click', () => {
        let opened = 0;
        lesson.apps.forEach(id => { if (NX.apps[id]) { NX.open(id); opened++; } });
        if (lesson.exam) {
          const qs = NX.education2 ? NX.education2.randomQuestions(10).map(q => q.prompt) : [];
          NX.edu.startExam(lesson.exam, qs);
          NX.toast('Lesson', 'Exam started (' + lesson.exam + ' min, ' + qs.length + ' questions)', 'ok');
        } else NX.toast('Lesson', opened + ' app(s) opened · ' + lesson.title, 'ok');
      });
      out.appendChild(el('div', { class: 'row', style: 'border-bottom:1px solid var(--stroke);padding:4px 0' },
        el('div', {}, el('b', { style: 'font-size:12px' }, lesson.title),
          el('div', { class: 'dim', style: 'font-size:10px' }, lesson.note + ' · apps: ' + lesson.apps.join(', '))),
        el('div', { class: 'spacer' }), open));
    });
    const exam = button('Start exam from question bank', 'sm');
    exam.addEventListener('click', () => {
      const qs = NX.education2 ? NX.education2.randomQuestions(10).map(q => q.prompt) : [];
      NX.edu.startExam(20, qs);
      NX.toast('Exam', '20 minutes · ' + qs.length + ' question(s)', 'ok');
    });
    return card('Lesson launcher', ...out.children, el('div', { class: 'row', style: 'margin-top:6px' }, exam));
  }

  function assignmentCard(rerender) {
    const title = input('assignment title', '');
    const due = el('input', { type: 'date' });
    const body = el('textarea', { rows: 4, placeholder: 'instructions for the class…' });
    const save = button('Save assignment', 'primary');
    const list = el('div', {});
    function renderList() {
      list.innerHTML = '';
      if (!NX.FS.resolve(ASSIGN_DIR)) { list.appendChild(note('No assignments saved yet.')); return; }
      const dir = NX.FS.resolve(ASSIGN_DIR);
      Object.keys(dir.c).sort().reverse().forEach(name => {
        const node = dir.c[name];
        const view = button('View', 'sm');
        view.addEventListener('click', () => {
          NX.decide({ title: name, icon: 'file', body: String(node.c).slice(0, 1800), choices: [{ id: 'ok', label: 'Close', primary: true }] });
        });
        const copy = button('Copy', 'sm');
        copy.addEventListener('click', async () => { await NX.copy(String(node.c)); NX.toast('Assignment', 'copied to clipboard', 'ok'); });
        list.appendChild(el('div', { class: 'row', style: 'border-bottom:1px solid var(--stroke);padding:3px 0;font-size:11px' },
          el('span', {}, name), el('div', { class: 'spacer' }), view, copy));
      });
    }
    save.addEventListener('click', () => {
      if (!title.value.trim()) { NX.toast('Assignment', 'title required', 'warn'); return; }
      if (!ensureDir(ASSIGN_DIR)) { NX.toast('Assignment', 'could not create ' + ASSIGN_DIR, 'bad'); return; }
      const slug = title.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'assignment';
      const name = new Date().toISOString().slice(0, 10) + '-' + slug + '.md';
      const text = '# ' + title.value.trim() + '\n\n' +
        (due.value ? '**Due:** ' + due.value + '\n\n' : '') + body.value.trim() + '\n';
      const r = NX.FS.writeFile(ASSIGN_DIR + '/' + name, text);
      if (r.err) { NX.toast('Assignment', r.err, 'bad'); return; }
      title.value = ''; body.value = ''; due.value = '';
      NX.toast('Assignment', 'saved to ' + r.ok, 'ok');
      renderList(); if (rerender) rerender();
    });
    renderList();
    return card('Assignments and distribution notes',
      note('Written to the local VFS (' + ASSIGN_DIR + '). Distribution is manual: copy or export the note and share it in class. The classroom server reports session status only - there is no push channel, and this app does not pretend there is one.'),
      el('div', { class: 'row' }, title, due), body, el('div', { class: 'row' }, save), list);
  }

  function policyCard(rerender) {
    const items = input('app:codeeditor, cmd:nmap, bridge:host', '');
    const label = input('label for students', 'Lesson access');
    const minutes = el('select', {});
    [['15', '15 minutes'], ['30', '30 minutes'], ['45', '45 minutes'], ['60', '1 hour'], ['120', '2 hours']].forEach(([v, l]) => {
      const o = el('option', { value: v }, l); if (v === '60') o.selected = true; minutes.appendChild(o);
    });
    const pick = el('select', {});
    pick.appendChild(el('option', { value: '' }, '＋ add a common tool…'));
    (policy() ? policy().grantableItems() : []).slice(0, 120).forEach(it => {
      pick.appendChild(el('option', { value: it.id }, it.id + ' - ' + it.label));
    });
    pick.addEventListener('change', () => {
      if (!pick.value) return;
      const have = items.value.split(',').map(x => x.trim()).filter(Boolean);
      if (!have.includes(pick.value)) have.push(pick.value);
      items.value = have.join(', ');
      pick.value = '';
    });
    const out = el('textarea', { rows: 3, readonly: 'readonly', placeholder: 'the access code appears here' });
    const gen = button('Generate access code', 'primary');
    gen.addEventListener('click', () => {
      const r = policy().encodeGrant({
        items: items.value.split(',').map(x => x.trim()).filter(Boolean),
        minutes: parseInt(minutes.value, 10), label: label.value, by: roleName(), now: Date.now()
      });
      if (!r.ok) { NX.toast('Access code', r.message, 'warn'); return; }
      out.value = r.code;
      NX.toast('Access code', r.grant.items.length + ' tool(s) · until ' + new Date(r.grant.exp).toLocaleTimeString(), 'ok');
      if (rerender) rerender();
    });
    const copy = button('Copy code', 'sm');
    copy.addEventListener('click', async () => { if (!out.value) return; await NX.copy(out.value); NX.toast('Access code', 'copied', 'ok'); });
    const here = button('Apply on this device', 'sm');
    here.addEventListener('click', () => {
      const r = policy().applyCode(out.value);
      if (!r.ok) { NX.toast('Access code', r.message, 'bad'); return; }
      NX.toast('Access code', 'granted on this device', 'ok');
      if (rerender) rerender();
    });

    const list = el('div', {});
    const grants = policy().activeGrants();
    if (!grants.length) list.appendChild(note('No active grants on this device.'));
    grants.forEach(g => list.appendChild(el('div', { style: 'font-size:11px;border-bottom:1px solid var(--stroke);padding:3px 0' },
      el('b', {}, g.label), ' · ' + g.items.join(', ') + ' · until ' + new Date(g.exp).toLocaleTimeString())));
    const revoke = button('Revoke all grants', 'sm danger');
    revoke.addEventListener('click', () => { policy().revokeAll(); NX.toast('Grants', 'revoked', 'ok'); if (rerender) rerender(); });

    return card('Policy controls — bounded access',
      note('Grant only what a lesson needs, for a limited time. The student applies the code in Classroom Connection. It expires automatically and can be revoked.'),
      el('div', { class: 'row' }, label, minutes),
      el('div', { class: 'row' }, items, pick),
      el('div', { class: 'row' }, gen, copy, here), out,
      el('div', { style: 'margin-top:6px' }, el('b', { style: 'font-size:11px' }, 'Active on this device'), list, revoke));
  }

  function roleName() {
    try { return NX.editionPolicy.role().name; } catch (e) { return 'Teacher'; }
  }

  /* ---------------------------------------------------------- developer */
  function developerCard() {
    const rows = [
      ['Student', 'student', 'Curated learning, notes and calculation tools; restrictions enforced in NX.open, nxsh and the Host Bridge; reversible with a teacher access code.'],
      ['Teacher', 'teacher', 'Classroom administration, reports, assessment and policy controls; host access and security tooling restricted.'],
      ['Education', 'education', 'Legacy combined classroom profile (student + teacher panels).'],
      ['Developer', 'developer', 'Full workstation: security, network, forensics, developer suite and Host Bridge - no classroom restrictions.'],
      ['Admin', 'developer (root account)', 'The root/admin account inside the Developer edition: full access, user management and edition switching. Not a separate download.']
    ];
    const table = el('table', { class: 'nx-cc-table' },
      el('thead', {}, el('tr', {}, el('th', {}, 'Edition'), el('th', {}, 'Id'), el('th', {}, 'Scope'))),
      el('tbody', {}, ...rows.map(r => el('tr', {}, el('td', {}, el('b', {}, r[0])), el('td', { class: 'mono' }, r[1]), el('td', {}, r[2])))));
    const current = policy() ? policy().role() : { name: 'Developer', edition: 'developer' };
    return card('Editions',
      note('This session: ' + current.name + ' · edition ' + current.edition + (current.admin ? ' · admin account' : '')),
      table,
      note('Developer and Admin sessions are unrestricted. Classroom restrictions only apply to Student, Teacher and Education.'));
  }

  /* ---------------------------------------------------------- mount */
  function mount(body) {
    const ed = document.documentElement.dataset.edition || 'developer';
    const pol = policy();
    const root = el('div', { class: 'app' });
    const role = pol ? pol.role() : { name: 'Developer', edition: ed, admin: false };
    root.appendChild(el('div', { class: 'card' },
      el('div', { class: 'row' },
        el('h3', {}, 'Classroom Connection'),
        el('div', { class: 'spacer' }),
        el('span', { class: 'tag ok' }, role.name + ' edition')),
      note('Join a class, see what is restricted and why, and manage bounded access. Restrictions are enforced by the OS code path, not by this screen alone.')));

    const realRerender = () => { body.innerHTML = ''; mount(body); };

    if (ed === 'student') {
      root.appendChild(joinCard(realRerender));
      root.appendChild(restrictionsCard());
      root.appendChild(grantsCard(realRerender));
    } else if (ed === 'teacher') {
      root.appendChild(rosterCard());
      root.appendChild(lessonCard());
      root.appendChild(assignmentCard(realRerender));
      root.appendChild(policyCard(realRerender));
      root.appendChild(grantsCard(realRerender));
    } else if (ed === 'education') {
      root.appendChild(joinCard(realRerender));
      root.appendChild(rosterCard());
      root.appendChild(lessonCard());
      root.appendChild(assignmentCard(realRerender));
      root.appendChild(policyCard(realRerender));
      root.appendChild(grantsCard(realRerender));
    } else {
      root.appendChild(developerCard());
    }
    body.appendChild(root);
  }

  NX.apps.classroom = { name: 'Classroom Connection', icon: 'users', cat: 'Education', desc: 'join a class · restrictions explained · bounded access codes', w: 860, h: 640, mount };
})();
