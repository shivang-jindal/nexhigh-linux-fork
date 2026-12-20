#!/usr/bin/env node
'use strict';
/* Headless browser smoke + accessibility check for the NexHigh shell.
 *
 * Boots app/index.html in headless Chrome/Edge/Chromium, logs in as root,
 * and drives the real shell (start menu, context menu, window manager,
 * quick settings, consent dialog, settings tabs). Exits 0 only when every
 * check passes and the page logged no errors.
 *
 * No dependencies: uses Node's built-in WebSocket for the DevTools protocol.
 * If no browser is installed the check is skipped honestly (exit 0).
 *
 * usage: node scripts/browser-check.js [--url http://127.0.0.1:8088] [--headed]
 */
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/usr/bin/microsoft-edge', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);
const findBrowser = () => CANDIDATES.find(p => { try { return fs.existsSync(p); } catch (e) { return false; } }) || null;

function parseArgs(argv) {
  const o = { url: null, headed: false, port: 9333, serverPort: 8123, edition: null };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--url') o.url = argv[++i];
    else if (argv[i] === '--headed') o.headed = true;
    else if (argv[i] === '--port') o.port = parseInt(argv[++i], 10);
    else if (argv[i] === '--server-port') o.serverPort = parseInt(argv[++i], 10);
    else if (argv[i] === '--edition') o.edition = argv[++i];
    else throw new Error('unknown argument: ' + argv[i]);
  }
  return o;
}

async function waitFor(fn, timeoutMs = 20000, stepMs = 150) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try { const v = await fn(); if (v) return v; } catch (e) { /* not ready */ }
    await new Promise(r => setTimeout(r, stepMs));
  }
  return null;
}

async function launchBrowser(exe, port, headed) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-browser-check-'));
  const proc = spawn(exe, [
    headed ? '' : '--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + profile,
    '--no-first-run', '--no-default-browser-check', '--disable-gpu',
    '--window-size=1366,900', 'about:blank',
  ].filter(Boolean), { stdio: 'ignore' });
  const info = await waitFor(async () => {
    const r = await fetch(`http://127.0.0.1:${port}/json/list`);
    const list = await r.json();
    return list.find(x => x.type === 'page') || list[0] || null;
  }, 15000);
  if (!info) { proc.kill(); throw new Error('DevTools endpoint did not start'); }
  const ws = new WebSocket(info.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let seq = 0;
  const pending = new Map(), listeners = [];
  ws.onmessage = ev => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { res, rej } = pending.get(msg.id); pending.delete(msg.id);
      msg.error ? rej(new Error(msg.error.message)) : res(msg.result);
    } else if (msg.method) for (const fn of listeners) fn(msg);
  };
  const send = (method, params = {}) => new Promise((res, rej) => {
    const id = ++seq; pending.set(id, { res, rej });
    ws.send(JSON.stringify({ id, method, params }));
  });
  return {
    send, on: fn => listeners.push(fn),
    async close() {
      try { await send('Browser.close'); } catch (e) {}
      try { ws.close(); } catch (e) {}
      await new Promise(r => setTimeout(r, 500));
      try { proc.kill(); } catch (e) {}
      try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {}
    },
  };
}

async function startServer(port) {
  const proc = spawn(process.execPath, [path.join(ROOT, 'scripts', 'nxh-cli.js'), 'serve'], {
    env: Object.assign({}, process.env, { PORT: String(port) }), stdio: 'ignore',
  });
  const up = await waitFor(async () => (await fetch(`http://127.0.0.1:${port}/`)).ok, 10000);
  if (!up) { proc.kill(); throw new Error('local NexHigh server did not start on port ' + port); }
  return proc;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const exe = findBrowser();
  if (!exe) {
    console.log('browser-check: SKIP — no Chrome/Edge/Chromium found (set CHROME_PATH to run it).');
    return 0;
  }
  const server = opts.url ? null : await startServer(opts.serverPort);
  const base = opts.url || `http://127.0.0.1:${opts.serverPort}/`;
  const url = opts.edition ? base + (base.includes('?') ? '&' : '?') + 'edition=' + encodeURIComponent(opts.edition) : base;
  const browser = await launchBrowser(exe, opts.port, opts.headed);
  let pass = 0, fail = 0;
  const check = (name, ok, detail) => {
    if (ok) { pass++; console.log('  ok   ' + name); }
    else { fail++; console.log('  FAIL ' + name + (detail !== undefined ? '  (' + detail + ')' : '')); }
  };
  const errors = [];
  try {
    await browser.send('Page.enable');
    await browser.send('Runtime.enable');
    browser.on(m => {
      if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
      if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a => a.value ?? a.description).join(' '));
    });
    const evalv = async expression => {
      const r = await browser.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error('page eval failed: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
      return r.result.value;
    };
    console.log('browser-check: ' + path.basename(exe) + ' → ' + url);
    await browser.send('Page.navigate', { url });
    const loginVisible = await waitFor(() => evalv(`(()=>{const s=document.querySelector('#loginScreen');return !!(s&&!s.classList.contains('hidden'));})()`), 30000);
    check('boot reaches the login screen', !!loginVisible);
    await evalv(`document.querySelector('#loginPass').value='toor';document.querySelector('#loginBtn').click();true`);
    await waitFor(() => evalv(`!document.querySelector('#desktop').classList.contains('hidden')`), 15000);
    check('login shows the desktop', await evalv(`!document.querySelector('#desktop').classList.contains('hidden')`));
    check('arsenal registered every module', await evalv(`(()=>{const a=NX.arsenal;return !a||a.failed.length===0;})()`));
    check('apps are registered', await evalv(`Object.keys(NX.apps).length > ${opts.edition ? 20 : 100}`), await evalv(`Object.keys(NX.apps).length`));
    check('desktop receives focus after login', await evalv(`document.activeElement.id === 'desktop'`), await evalv(`document.activeElement.id || document.activeElement.tagName`));

    /* ---- start menu ---- */
    await evalv(`document.querySelector('#menuBtn').click();true`);
    check('start menu opens with aria-expanded', await evalv(`document.querySelector('#menuBtn').getAttribute('aria-expanded')==='true' && !document.querySelector('#startMenu').classList.contains('hidden')`));
    check('start menu items are buttons', await evalv(`[...document.querySelectorAll('.sm-item')].every(x=>x.tagName==='BUTTON') && document.querySelectorAll('.sm-item').length>0`));
    await evalv(`document.querySelector('#smSearch').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));true`);
    check('ArrowDown moves into the app list', await evalv(`document.activeElement.classList.contains('sm-item')`), await evalv(`document.activeElement.className`));
    await evalv(`document.querySelector('#startMenu').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));true`);
    check('Escape closes the start menu and restores focus', await evalv(`document.querySelector('#startMenu').classList.contains('hidden') && document.activeElement.id==='menuBtn'`), await evalv(`document.activeElement.id`));

    /* ---- context menu ---- */
    await evalv(`NX.menu(80,80,[['One',()=>{}],'-',['Two',()=>{}]]);true`);
    check('context menu has menu semantics', await evalv(`document.querySelector('#ctxMenu').getAttribute('role')==='menu' && document.querySelectorAll('#ctxMenu [role=menuitem]').length===2 && document.querySelectorAll('#ctxMenu [role=separator]').length===1`));
    check('context menu focuses its first item', await evalv(`document.activeElement.getAttribute('role')==='menuitem' && document.activeElement.textContent==='One'`));
    await evalv(`document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));true`);
    check('ArrowDown moves between menu items', await evalv(`document.activeElement.textContent==='Two'`), await evalv(`document.activeElement.textContent`));
    await evalv(`document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));true`);
    check('Escape closes the context menu', await evalv(`document.querySelector('#ctxMenu').classList.contains('hidden')`));

    /* ---- window manager ---- */
    await evalv(`(()=>{const b=document.createElement('button');b.id='opener';b.textContent='open';document.body.appendChild(b);b.focus();window.__w=WM.create({title:'A11y probe',mount(body){const i=document.createElement('input');i.id='probeInput';body.appendChild(i);}});})();true`);
    check('windows are labelled dialogs', await evalv(`(()=>{const w=window.__w.el;return w.getAttribute('role')==='dialog' && w.getAttribute('aria-modal')==='false' && !!document.getElementById(w.getAttribute('aria-labelledby'));})()`));
    check('focus moves into a new window', await evalv(`document.activeElement.id==='probeInput'`), await evalv(`document.activeElement.id || document.activeElement.tagName`));
    await evalv(`window.__w.close()`, true);
    check('closing a window returns focus to the opener', await evalv(`document.activeElement.id==='opener'`), await evalv(`document.activeElement.id || document.activeElement.tagName`));
    await evalv(`document.getElementById('opener').remove()`);

    /* ---- quick settings ---- */
    await evalv(`NX.quick.open();true`);
    check('quick settings is a labelled dialog', await evalv(`(()=>{const p=document.querySelector('#quickPanel');return p.getAttribute('role')==='dialog' && p.getAttribute('aria-label')==='Quick settings' && document.querySelector('#trayBtn').getAttribute('aria-expanded')==='true';})()`));
    check('quick settings takes focus', await evalv(`document.querySelector('#quickPanel').contains(document.activeElement)`));
    await evalv(`document.querySelector('#quickPanel').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));true`);
    check('Escape closes quick settings and returns focus', await evalv(`document.querySelector('#quickPanel').classList.contains('hidden') && document.activeElement.id==='trayBtn'`), await evalv(`document.activeElement.id`));

    /* ---- consent dialog ---- */
    const decision = await evalv(`(async()=>{
      const p=NX.decide({title:'Consent probe',body:'body',choices:[{id:'cancel',label:'Cancel'},{id:'go',label:'Go',primary:true}]});
      await new Promise(r=>setTimeout(r,80));
      const box=document.querySelector('.modal[role=dialog]');
      const out={role:box&&box.getAttribute('role'),modal:box&&box.getAttribute('aria-modal'),labelled:box&&!!box.getAttribute('aria-labelledby'),focused:document.activeElement.textContent};
      document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
      out.result=(await p).id;
      out.removed=!document.querySelector('.modal[role=dialog]');
      return out;
    })()`);
    check('consent dialog is an accessible modal', decision.role === 'dialog' && decision.modal === 'true' && decision.labelled, JSON.stringify(decision));
    check('Escape resolves the consent dialog as cancel', decision.result === 'cancel' && decision.removed, JSON.stringify(decision));

    /* ---- edition enforcement (--edition) ---- */
    if (opts.edition) {
      const ed = opts.edition;
      const classroom = ['student', 'teacher', 'education'].includes(ed);
      console.log('edition: ' + ed);
      check('edition is applied', await evalv(`document.documentElement.dataset.edition===${JSON.stringify(ed)}`), await evalv(`document.documentElement.dataset.edition`));
      check('edition policy module is loaded', await evalv(`!!(NX.editionPolicy && NX.editionPolicy.commandBlocked && NX.editionPolicy.bridgeBlocked)`));
      if (classroom) {
        check('restricted apps stay out of the registry', await evalv(`NX.apps.hostbridge===undefined && NX.apps.nmap===undefined`));
        check('nxsh refuses restricted commands', await evalv(`!!NX.editionPolicy.commandBlocked('mode') && !!NX.editionPolicy.commandBlocked('bridge')`));
        check('bridge API refuses host execution', await evalv(`(async()=>{const r=await NX.bridge.exec('uname',[]);return !!(r&&r.error&&!r.ok);})()`));
        check('NX.open refuses a restricted app with an explanation', await evalv(`(async()=>{
          NX.open('nmap'); await new Promise(r=>setTimeout(r,150));
          const m=document.querySelector('.modal[role=dialog]');
          const seen=!!m;
          if(m) document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
          await new Promise(r=>setTimeout(r,80));
          return seen;
        })()`));
        check('dock is the focused edition dock', await evalv(ed === 'student'
          ? `!!document.querySelector('#dock .dock-item[data-app="classroom"]') && !document.querySelector('#dock .dock-item[data-app="hub_security"]')`
          : `!!document.querySelector('#dock .dock-item[data-app="classroom"]') && !!document.querySelector('#dock .dock-item[data-app="teacherconsole"]')`));
        await evalv(`NX.open('classroom');true`);
        await waitFor(() => evalv(`!!document.querySelector('.win .app')`), 10000);
        check('Classroom Connection mounts', await evalv(`/Classroom Connection/.test(document.querySelector('.win')?.textContent||'')`));
        if (ed === 'student') check('student join panel is present', await evalv(`[...document.querySelectorAll('input')].some(i=>/class code/i.test(i.placeholder||''))`));
        if (ed === 'teacher') check('teacher roster panel is present', await evalv(`/Class roster/.test(document.body.textContent)`));
      } else {
        check('developer edition keeps the Host Bridge app registered', await evalv(`!!NX.apps.hostbridge`));
        check('developer edition is not restricted', await evalv(`NX.editionPolicy.appBlocked('nmap')===null && NX.editionPolicy.commandBlocked('nmap')===null && NX.editionPolicy.bridgeBlocked('host')===null`));
      }
    }

    /* ---- settings tabs + Ollama pane ---- */
    if (await evalv(`!!(NX.apps.settings && NX.apps.settings.mount)`)) {
      await evalv(`WM.create({id:'settings-probe',title:'Settings',width:900,height:640,mount:NX.apps.settings.mount});true`);
      check('settings uses a tablist', await evalv(`document.querySelector('.set-nav').getAttribute('role')==='tablist' && document.querySelectorAll('.set-nav [role=tab]').length>=8`));
      await evalv(`(()=>{const nav=document.querySelector('.set-nav');const first=nav.querySelector('[role=tab]');first.focus();nav.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));})();true`);
      check('ArrowDown switches settings tabs', await evalv(`document.querySelector('.set-nav [aria-selected=true]').textContent.includes('Personalization')`), await evalv(`document.querySelector('.set-nav [aria-selected=true]')?.textContent`));
      check('AI & Ollama pane is installed', await evalv(`[...document.querySelectorAll('.set-nav-item')].some(x=>x.textContent.includes('AI & Ollama'))`));
    } else {
      console.log('  skip settings tab probe (settings app not part of this edition)');
    }
    check('no page errors or uncaught exceptions', errors.length === 0, errors.slice(0, 3).join(' | '));
  } finally {
    await browser.close();
    if (server) server.kill();
  }
  console.log(`browser-check: ${pass} passed, ${fail} failed`);
  return fail ? 1 : 0;
}

if (require.main === module) {
  main().then(code => { process.exitCode = code; }).catch(e => { console.error('browser-check: ' + e.message); process.exitCode = 1; });
}
