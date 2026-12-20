/* ============================================================
 * NexHigh Linux — nxsh Terminal (multi-tab shell)
 * ============================================================ */
const Term = (() => {

  let stats = { cmds: 0 };
  try{ stats.cmds = JSON.parse(localStorage.getItem('nxh.stats')||'{"cmds":0}').cmds; }catch(e){}

  const sistOpen = () => ({});
  const allSessions = new Set(); // every live shell session, for privilege-prompt refresh

  /* ---------- IO object per tab ---------- */
  function makeIO(sess){
    return {
      print(text, cls){
        if(text == null) return;
        for(const ln of String(text).split('\n'))
          sess.out.appendChild(el('span', {class: cls||'', html: ln + '\n'}));
      },
      html(node){ sess.out.appendChild(node); },
      err(text){ this.print(text, 'err'); },
      warn(t){ this.print(t,'warn'); },
      ok(t){ this.print(t,'ok'); },
      dim(t){ this.print(t,'dim'); },
      clear(){ sess.out.innerHTML=''; },
      cwd(){ return sess.cwd; }
    };
  }
  /* silent IO for non-terminal pipeline stages — output goes to __cap.text,
     but stderr stays visible (like a real pipe) */
  function captureIO(sess){
    const cap = { text: '' };
    const io = makeIO(sess);
    io.print = (t) => { if(t == null) return; cap.text += String(t)+'\n'; };
    io.ok    = (t) => { if(t == null) return; cap.text += String(t)+'\n'; };
    io.dim   = (t) => { if(t == null) return; cap.text += String(t)+'\n'; };
    io.err   = (t) => { if(t == null) return; cap.text += String(t)+'\n'; makeIO(sess).print(t, 'err'); };
    io.warn  = (t) => { if(t == null) return; cap.text += String(t)+'\n'; makeIO(sess).print(t, 'warn'); };
    io.clear = ()=>{};
    io.__cap = cap;
    return io;
  }
  const scrollOut = s => { s.term.scrollTop = s.term.scrollHeight; };

  /* ---------- prompt rendering ---------- */
  function renderPrompt(s){
    const short = s.cwd.replace(/^\/home\/nexhigh/,'~');
    const root = !!(window.NX && NX.priv && NX.priv.active);
    const user = root ? 'root💀nexhigh' : 'operator@nexhigh';
    const sym  = root ? '#' : '$';
    const uc = root ? 'p-root' : 'p-user';
    s.promptHTML = `<span class="${uc}">┌──(${user})</span>-[<span class="p-path">${esc(short)}</span>]\n<span class="${uc}">└─${sym}</span> `;
  }
  /* redraw prompts across all open shells after a privilege change */
  function refreshPrompts(){
    allSessions.forEach(s=>{ try{ renderPrompt(s); drawInputLine(s); }catch(e){} });
  }
  function drawInputLine(s){
    s.line.innerHTML = s.promptHTML + `<input style="width:1px;opacity:0" aria-hidden="true"><span id="typed"></span><span class="blink" style="color:var(--accent)">█</span>`;
    s.typedEl = s.line.querySelector('#typed');
    s.typedEl.textContent = s.buf;
  }

  /* ---------- create one tab ---------- */
  function newTab(win, switchTo){
    const s = {
      id: 't'+Math.random().toString(36).slice(2,7),
      cwd: '/home/nexhigh',
      hist: [], hi: -1, buf: '',
      busy: false
    };
    s.term = el('div',{class:'term-view', onclick:(e)=>{
      if(!getSelection().toString()) s.focusInput(); }});
    s.out = el('div',{});
    s.line = el('div',{class:'term-input-line'});
    s.term.append(s.out, s.line);
    renderPrompt(s); drawInputLine(s);
    s.focusInput = () => { s.hidden && s.hidden.remove();
      s.hidden = el('textarea',{style:'position:absolute;opacity:0;height:1px;width:1px;'});
      s.term.appendChild(s.hidden); s.hidden.focus();
      s.hidden.oninput = () => {
        s.buf = s.hidden.value;
        if(s.rev){ s.rev.q = s.buf; s.rev.step = 0; delete s.rev.matches; revSearch(s, false); }
        else s.typedEl.textContent = s.buf;
        scrollOut(s);
      };
      s.hidden.onkeydown = e => keyHandler(s, e);
      s.hidden.onblur = () => setTimeout(()=>{ if(s.busy) return;
        s.hidden && s.hidden.remove(); }, 120);
    };

    const tt = el('div',{class:'tt active'},
      el('span',{class:'ti'},'⬢'), el('span',{class:'tl'},'nxsh'),
      el('span',{class:'x', onclick:(e)=>{ e.stopPropagation(); closeTab(win, s); }},'✕'),
      el('span',{onclick:(e)=>{ e.stopPropagation(); newTab(win, true); }},'＋'));
    s.tt = tt;

    win.termArea.querySelectorAll('.term-view').forEach(v=>v.classList.add('hidden'));
    win.tabBar.querySelectorAll('.tt').forEach(t=>t.classList.remove('active'));
    win.termArea.appendChild(s.term);
    win.tabBar.appendChild(tt);
    tt.addEventListener('click', ()=> switchTab(win, s));
    win.sessions.push(s);
    allSessions.add(s);
    if(switchTo) switchTab(win, s);
    s.focusInput();
    if(win.sessions.length===1) NX.ach.unlock('first_terminal');
    return s;
  }

  function switchTab(win, s){
    win.sessions.forEach(x=>{ x.term.classList.add('hidden'); x.tt.classList.remove('active'); });
    s.term.classList.remove('hidden'); s.tt.classList.add('active');
    s.focusInput();
  }
  function closeTab(win, s){
    const i = win.sessions.indexOf(s);
    s.term.remove(); s.tt.remove();
    win.sessions.splice(i,1);
    allSessions.delete(s);
    if(win.sessions.length === 0){ win.close(); return; }
    switchTab(win, win.sessions[Math.max(0,i-1)]);
  }

  function keyHandler(s, e){
    if(e.key === 'Enter'){
      e.preventDefault();
      if(s.rev){ // accept the reverse-i-search match and execute it
        s.buf = s.rev.match || s.rev.q || '';
        s.rev = null;
        s.hidden.value = '';
      }
      const line = s.buf.trim();
      s.hist.push(line); s.hi = s.hist.length;
      s.out.appendChild(el('div',{html: s.promptHTML + '<b>'+esc(line)+'</b>'}));
      s.buf=''; s.hidden.value=''; s.rev=null;
      drawInputLine(s);
      execLine(s, line);
    } else if(e.key === 'ArrowUp'){
      e.preventDefault(); if(s.rev){ revCancel(s); return; }
      if(s.hi>0){ s.hi--; s.buf = s.hist[s.hi]||''; }
      s.hidden.value = s.buf; s.typedEl.textContent = s.buf;
    } else if(e.key === 'ArrowDown'){
      e.preventDefault(); if(s.rev){ revCancel(s); return; }
      if(s.hi < s.hist.length){ s.hi++; s.buf = s.hi===s.hist.length ? '' : (s.hist[s.hi]||''); }
      s.hidden.value = s.buf; s.typedEl.textContent = s.buf;
      scrollOut(s);
    } else if(e.key === 'Tab'){
      e.preventDefault(); if(s.rev) revCancel(s); autoComplete(s);
    } else if(e.key === 'r' && e.ctrlKey && !e.shiftKey){
      e.preventDefault();
      if(s.busy) return;
      if(!s.hist.length && !s.buf){ makeIO(s).print('no history yet', 'dim'); return; }
      if(!s.rev){ s.rev = { q: s.buf, orig: s.buf, step: 0, match:'' }; }
      revSearch(s, true);
      s.focusInput();
    } else if(e.key === 'Escape'){
      if(s.rev){ e.preventDefault(); revCancel(s); }
    } else if(e.key === 'l' && e.ctrlKey){
      e.preventDefault(); s.out.innerHTML='';
    } else if(e.key === 'c' && e.ctrlKey && !e.shiftKey){
      e.preventDefault(); if(s.rev){ revCancel(s); return; }
      s.out.appendChild(el('div',{html: s.promptHTML + '<b>'+esc(s.buf)+'</b><span class="dim">^C</span>'}));
      s.buf=''; s.hidden.value=''; drawInputLine(s);
    }
  }

  /* ---------- reverse-i-search (bash emulation, real history grep) ---------- */
  function revMatches(s){
    const q = (s.rev.q||'').trim().toLowerCase();
    const out = [];
    for(let i=0;i<s.hist.length;i++){
      const h = s.hist[i];
      if(!q ? h.trim() : h.toLowerCase().includes(q)) out.push(i);
    }
    return out;
  }
  function revSearch(s, advance){
    s.rev.matches ||= revMatches(s);
    const m = s.rev.matches;
    if(!m.length){ s.rev.match = ''; revShow(s, null); return; }
    if(advance) s.rev.step = (s.rev.step + 1) % m.length;
    const idx = m[m.length - 1 - s.rev.step];
    s.rev.match = s.hist[idx] || '';
    revShow(s, s.rev.match);
  }
  function revShow(s, match){
    const fail = match === null;
    s.line.innerHTML =
      `<span class="${fail?'revsearch-fail':'revsearch'}">(reverse-i-search)\`${esc(s.rev.q)}\`:</span> ` +
      (fail ? '<span class="dim">no match</span>' : `<span class="revmatch">${esc(match)}</span>`) +
      '<span class="blink" style="color:var(--accent)">█</span>';
    scrollOut(s);
  }
  function revCancel(s){
    s.buf = s.rev.orig || '';
    s.rev = null;
    s.hidden.value = s.buf;
    drawInputLine(s);
    scrollOut(s);
  }

  /* ---------- tab completion ---------- */
  function autoComplete(s){
    const [cmd, ...rest] = s.buf.split(/\s+/);
    let frag = rest.join(' ');
    if(!frag){
      const m = Object.keys(NX.cmds).filter(c => c.startsWith(cmd) && cmd);
      if(m.length===1){ s.buf = m[0]+' '; tinyInput(s); }
      else if(m.length>1) makeIO(s).print(m.join('  '), 'dim');
      return;
    }
    const slash = frag.includes('/');
    const dirPart = slash ? frag.slice(0, frag.lastIndexOf('/')+1) : '';
    const base = slash ? frag.slice(frag.lastIndexOf('/')+1) : frag;
    const names = Object.keys((NX.FS.resolve(dirPart, s.cwd)||{c:{}}).c)
      .filter(n => n.startsWith(base));
    if(names.length===1){
      const full = dirPart + names[0] + (NX.FS.resolve(dirPart+names[0], s.cwd)?.t==='d' ? '/' : '');
      s.buf = (cmd? cmd+' ' : '') + full; tinyInput(s);
    } else if(names.length>1) makeIO(s).print(names.join('  '), 'dim');
  }
  function tinyInput(s){ s.hidden.value = s.buf; s.typedEl.textContent = s.buf; }

  /* ---------- exec ---------- */
  function splitStatements(body){
    // split on ';' that are outside quotes
    const out = [];
    let cur = '', q = null;
    for(const ch of body){
      if(q){ cur += ch; if(ch===q) q=null; continue; }
      if(ch==='"'||ch==="'"){ q=ch; cur+=ch; continue; }
      if(ch===';'){ if(cur.trim()) out.push(cur.trim()); cur=''; continue; }
      cur += ch;
    }
    if(cur.trim()) out.push(cur.trim());
    return out.length ? out : [''];
  }

  async function execLine(s, line){
    const io = makeIO(s);
    if(!line){ drawInputLine(s); scrollOut(s); s.focusInput(); return; }
    if(!s.busyLook) renderPrompt(s);
    drawInputLine(s); scrollOut(s);
    s.busy = true;
    try{
      if(line.includes('|') && /\s(>>|>)\s*([^\s>]+)\s*$/.test(line)) NX.ach.unlock('deepshell');
      const body = expandVars(s, line);
      const stmts = splitStatements(body);
      let outAll = '';
      for(let si=0; si<stmts.length; si++){
        const stmt = stmts[si];
        // bash redirects may appear on any statement
        let target2 = null, append2 = false, sBody = stmt;
        const redir = findRedirect(stmt);
        if(redir){ append2 = redir.append; target2 = redir.target; sBody = redir.body; }
        const stages = splitTop(sBody, '|');
        let stdin = '';
        for(let i=0; i<stages.length; i++){
          const stage = stages[i];
          const isLastStage = i === stages.length-1;
          const silent = !isLastStage || !!target2;
          const stageIo = silent ? captureIO(s) : io;
          stageIo.in = stdin;
          const parsed = parse(stage);
          const res = runCmd(s, parsed.cmd, parsed.args, stageIo, stage);
          outAll = res && res.out !== undefined ? String(res.out)
                 : (stageIo.__cap && stageIo.__cap.text) || '';
          stdin = outAll;
        }
        if(target2 !== null){
          const act = append2 ? p=>FS.appendFile(p, outAll, s.cwd) : p=>FS.writeFile(p, outAll, s.cwd);
          const r = act(target2);
          r.err ? io.err('nxsh: ' + r.err) : io.dim('→ written to '+r.ok);
        }
      }
      stats.cmds++;
      try{ localStorage.setItem('nxh.stats', JSON.stringify(stats)); }catch(e){}
      if(stats.cmds === 25) NX.ach.unlock('ten_cmds');
    } catch(e){
      io.err('nxsh: internal error → ' + (e && e.message ? e.message : e));
    }
    s.busy = false;
    drawInputLine(s); scrollOut(s); s.focusInput();
  }

  function parse(stage){
    const parts = [];
    let cur = '', q = null;
    for(const ch of stage){
      if(q){ if(ch===q){ q=null; } else cur+=ch; }
      else if(ch==='"'||ch==="'"){ q=ch; }
      else if(/\s/.test(ch)){ if(cur){ parts.push(cur); cur=''; } }
      else cur += ch;
    }
    if(cur) parts.push(cur);
    return { cmd: parts[0]||'', args: parts.slice(1) };
  }
  /* split `body` on a separator (e.g. '|') only when it sits outside quotes */
  function splitTop(body, sep){
    const out = [];
    let cur = '', q = null;
    for(let i = 0; i < body.length; i++){
      const ch = body[i];
      if(q){ cur += ch; if(ch === q) q = null; continue; }
      if(ch === '"' || ch === "'"){ q = ch; cur += ch; continue; }
      if(body.startsWith(sep, i) && !(sep === '|' && body[i+1] === '|')){
        if(cur.trim()) out.push(cur.trim());
        cur = ''; i += sep.length - 1; continue;
      }
      cur += ch;
    }
    if(cur.trim()) out.push(cur.trim());
    return out;
  }
  /* find a trailing `>` / `>>` redirect outside quotes → {body, target, append} */
  function findRedirect(stmt){
    let q = null;
    for(let i = 0; i < stmt.length; i++){
      const ch = stmt[i];
      if(q){ if(ch === q) q = null; continue; }
      if(ch === '"' || ch === "'"){ q = ch; continue; }
      if(ch !== '>') continue;
      const append = i > 0 && stmt[i-1] === '>';
      const rest = stmt.slice(i + 1);
      const m = rest.match(/^\s*("[^"]*"|'[^']*'|[^\s>]+)\s*$/);
      if(m){
        let target = m[1];
        if((target[0] === '"' && target.endsWith('"')) || (target[0] === "'" && target.endsWith("'"))) target = target.slice(1, -1);
        return { body: stmt.slice(0, append ? i - 1 : i).trim(), target, append };
      }
    }
    return null;
  }

  /* ---------- environment + glob expansion ---------- */
  function expandVars(s, line){
    s.env ||= gracefulEnv();
    /* bash rules: $VAR expands unquoted and inside double quotes,
       but is literal inside single quotes (protects awk/sed programs) */
    let out = '', q = null;
    for(let i = 0; i < line.length; i++){
      const ch = line[i];
      if(q === "'"){ out += ch; if(ch === "'") q = null; continue; }
      if(q === '"'){
        if(ch === '"'){ q = null; out += ch; continue; }
        if(ch === '$'){
          const m = line.slice(i).match(/^\$\{(\w+)\}|\$(\w+)/);
          if(m){ out += expandOne(s, m[1] || m[2]); i += m[0].length - 1; continue; }
        }
        out += ch; continue;
      }
      if(ch === '"' || ch === "'"){ q = ch; out += ch; continue; }
      if(ch === '$'){
        const m = line.slice(i).match(/^\$\{(\w+)\}|\$(\w+)/);
        if(m){ out += expandOne(s, m[1] || m[2]); i += m[0].length - 1; continue; }
      }
      out += ch;
    }
    return out;
  }
  function expandOne(s, k){
    if(k === 'RANDOM') return String(1 + Math.floor(Math.random()*32768));
    if(k === 'PWD')     return s.cwd;
    if(k === 'HOSTNAME')return 'nexhigh';
    return s.env[k] ?? ENV_DEFAULTS[k] ?? '';
  }
  const ENV_DEFAULTS = { USER:'root', HOME:'/root', SHELL:'/bin/nxsh', TERM:'nx-web',
    PATH:'/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin', LANG:(navigator.language||'en-US') };
  function gracefulEnv(){ return {}; }
  function globToRe(p){
    return new RegExp('^' + p.replace(/[.+^{}()|[\]\\]/g,'\\$&')
      .replace(/\*/g,'[^/]*').replace(/\?/g,'[^/]').replace(/\.\//g,'') + '$');
  }
  function expandGlobs(s, args){
    const out = [];
    for(const a of args){
      if(!/[*?]/.test(a)){ out.push(a); continue; }
      const abs = NX.FS.abs(a, s.cwd);
      const dir = NX.FS.resolve(a.includes('/') ? (abs.slice(0, abs.lastIndexOf('/')) || '/') : s.cwd);
      const namePart = a.includes('/') ? abs.slice(abs.lastIndexOf('/')+1) : a;
      if(dir && dir.t === 'd'){
        const re = globToRe(namePart);
        const hits = Object.keys(dir.c).filter(n =>
          (n.startsWith('.') ? namePart.startsWith('.') && re.test(n) : re.test(n)));
        hits.length ? out.push(...hits.map(h =>
          (a.includes('/') ? abs.slice(0, abs.lastIndexOf('/')+1) : '') + h)) : out.push(a);
      } else out.push(a);
    }
    return out;
  }

  function runCmd(s, name, args, io, rawline, depth){
    /* alias expansion — real shells resolve aliases at invocation */
    if(!(depth > 0) && s.aliases && s.aliases[name] && name !== 'unalias' && name !== 'alias'){
      const expansion = s.aliases[name] + (args.length ? ' ' + args.join(' ') : '');
      const p2 = parse(expansion.trim());
      if(p2.cmd && p2.cmd !== name) return runCmd(s, p2.cmd, p2.args, io, rawline, 1);
    }
    const c = NX.cmds[name];
    if(!c){ NX.sfx && NX.sfx.error(); io.err(`nxsh: command not found: ${name} — type <b>help</b>`);
      try{ const hint = NX.kaliHint && NX.kaliHint(name); if(hint) io.dim(hint); }catch(_){}
      return; }
    // Edition policy is enforced here, not only in the UI: a tool hidden from
    // the desktop must also be refused when typed into the shell.
    const gate = NX.editionPolicy && NX.editionPolicy.commandBlocked(name);
    if(gate){
      NX.sfx && NX.sfx.error();
      io.err(`nxsh: ${name} is restricted in the ${gate.role} edition.`);
      io.dim(gate.reason + ' ' + gate.hint);
      return;
    }
    try{ return c.r(io, expandGlobs(s, args), rawline, s); }
    catch(e){ io.err('nxsh: ' + name + ' → ' + (e.message||e)); }
  }

  /* ---------- window ---------- */
  function open(){
    const win = WM.create({
      id: 'nexsh', title: 'nxsh — NexHigh Shell', icon: '🖥️',
      width: 790, height: 500,
      mount(body, w){
        const wrap = el('div',{class:'term-wrap'},
          el('div',{class:'term-tabbar', id:'ni_ub'}));
        w.tabBar = el('div',{class:'rows', style:'display:flex;gap:2px'});
        w.tabBar.style.display='flex'; w.tabBar.style.gap='2px';
        w.termArea = el('div',{style:'flex:1;min-height:0;position:relative;display:flex;flex-direction:column'});
        w.termArea.style.flex = '1';
        wrap.appendChild(w.tabBar);
        wrap.appendChild(w.termArea);
        w.sessions = [];
        body.appendChild(wrap);
        w.termArea.style.minHeight='0';
        newTab(w, true);
        w.onclose = ()=>{};
      }
    });
    return win;
  }

  return { open, execLine, newTab, stats, refreshPrompts };
})();
NX.Term = Term;
