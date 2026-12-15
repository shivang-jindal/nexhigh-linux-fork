/* ============================================================
 * NexHigh Linux — nxsh command registry
 * ============================================================ */
(() => {
const C = NX.cmds;
const reg = (name, desc, r, usage) => C[name] = { name, d: desc, r, usage: usage||'' };
const F = () => NX.FS;
const fmtDate = t => new Date(t||0).toLocaleString();

/* ---------------- files ---------------- */
reg('pwd','print working directory', io => { io.print('<span class="a2">'+esc(io.cwd())+'</span>'); return {out: io.cwd()}; });

reg('ls','list directory contents', (io, a, line, s) => {
  const flags = a.filter(x=>x.startsWith('-')).join('');
  const target = a.find(x=>!x.startsWith('-')) || '.';
  const node = F().resolve(target, s.cwd);
  if(!node) { io.err(`ls: cannot access '${target}': No such file or directory`); return; }
  if(node.t==='f'){ io.print(target); return; }
  const show = n => flags.includes('a') || !n.startsWith('.');
  const entries = Object.entries(node.c).filter(([n]) => show(n));
  if(flags.includes('l')){
    entries.forEach(([n,v]) => {
      const perm = v.t==='d' ? 'drwxr-xr-x' : '-rw-r--r--';
      io.print(`${perm}  root  ${String(fmtBytes((v.c||'').length)).padStart(8)}  ${fmtDate(v.m||0)}  ${v.t==='d'?'<span class="a2"><b>'+esc(n)+'/</b></span>':esc(n)}`);
    });
  } else {
    io.print(entries.map(([n,v]) =>
      v.t==='d' ? `<span class="a2"><b>${esc(n)}/</b></span>` : esc(n)).join('  ') || '<span class="dim">(empty)</span>');
  }
  return { out: entries.map(([n])=>n).join('\n') };
}, '[-a] [-l] [path]');

reg('cd','change directory', (io, a, line, s) => {
  const t = a[0] || '~';
  const node = F().resolve(t, s.cwd);
  if(!node) { io.err(`cd: no such directory: ${t}`); return; }
  if(node.t!=='d'){ io.err(`cd: not a directory: ${t}`); return; }
  s.cwd = F().abs(t, s.cwd);
}, '[path]');

reg('cat','concatenate files', (io, a, line, s) => {
  if(!a.length && io.in){ io.print(io.in); return {out: io.in}; }
  for(const f of a){
    const n = F().resolve(f, s.cwd);
    if(!n || n.t!=='f') { io.err(`cat: ${f}: No such file`); continue; }
    io.print(esc(n.c) || '(empty file)');
  }
  if(a.length===1){ const n=F().resolve(a[0], s.cwd); return {out: n?n.c:''}; }
}, '[files…]');

reg('head','first lines of file', (io,a,line,s) => {
  let n = 10, file=null;
  for(const x of a){ if(x.startsWith('-')) n=parseInt(x.replace('-n','').replace('-',''))||10; else file=x; }
  const node = file && F().resolve(file, s.cwd);
  const src = file ? (node&&node.t==='f'?node.c.split('\n'):(io.in||'').split('\n')) : (io.in||'').split('\n');
  io.print(src.slice(0,n).join('\n'));
  return {out: src.slice(0,n).join('\n')};
}, '[-n count] [file]');

reg('tail','last lines of file', (io,a,line,s) => {
  let n = 10, file=null;
  for(const x of a){ if(x.startsWith('-')) n=parseInt(x.replace('-n','').replace('-',''))||10; else file=x; }
  const node = file && F().resolve(file, s.cwd);
  const src = file ? (node&&node.t==='f'?node.c.split('\n'):(io.in||'').split('\n')) : (io.in||'').split('\n');
  io.print(src.slice(-n).join('\n'));
  return {out: src.slice(-n).join('\n')};
}, '[-n count] [file]');

reg('wc','count lines/words/bytes (-l -w -c)', (io,a,line,s) => {
  const wantL = a.includes('-l'), wantW = a.includes('-w'), wantC = a.includes('-c');
  const flags = wantL || wantW || wantC;
  const file = a.find(x=>!x.startsWith('-'));
  const src = file ? ((F().resolve(file,s.cwd)||{c:''}).c||'') : (io.in||'');
  /* POSIX lines = number of '\n' + 1 when the last line lacks a newline */
  const nl = (src.match(/\n/g)||[]).length;
  const l = src === '' ? 0 : nl + (src.endsWith('\n') ? 0 : 1);
  const w = src.trim().split(/\s+/).filter(Boolean).length;
  const c = new TextEncoder().encode(src).length;
  const cells = [];
  if(!flags || wantL) cells.push(l);
  if(!flags || wantW) cells.push(w);
  if(!flags || wantC) cells.push(c);
  const out = cells.join(' ');
  io.print(out);
  return { out };
}, '[-l|-w|-c] [file]');

reg('mkdir','make directory', (io,a,line,s) => {
  for(const d of a.filter(x=>!x.startsWith('-'))){
    const r = F().mkdir(d, s.cwd);
    r.err ? io.err('mkdir: '+r.err) : io.dim('created '+r.ok);
  }
}, '<dir>');

reg('touch','create empty file', (io,a,line,s) => {
  for(const f of a.filter(x=>!x.startsWith('-'))){
    if(!F().resolve(f, s.cwd)) F().writeFile(f, '', s.cwd);
  }
}, '<file>');

reg('rm','remove files', (io,a,line,s) => {
  const rec = a.includes('-r') || a.includes('-rf');
  for(const f of a.filter(x=>!x.startsWith('-'))){
    const r = F().rm(f, s.cwd, rec);
    r.err ? io.err('rm: '+r.err) : io.dim('removed '+r.ok);
  }
}, '[-r] <path>');

reg('cp','copy files', (io,a,line,s) => {
  if(a.length<2) return io.err('cp: usage cp <src> <dst>');
  const r = F().cp(a[0], a[1], s.cwd);
  r.err && io.err('cp: '+r.err);
}, '<src> <dst>');

reg('mv','move/rename files', (io,a,line,s) => {
  if(a.length<2) return io.err('mv: usage mv <src> <dst>');
  const r = F().mv(a[0], a[1], s.cwd);
  r.err && io.err('mv: '+r.err);
}, '<src> <dst>');

reg('echo','display text', (io, a) => {
  let args = a.slice(), noNL = false;
  while(args.length && (args[0] === '-e' || args[0] === '-n')){ if(args[0] === '-n') noNL = true; args.shift(); }
  const text = esc(args.join(' '));
  io.print(noNL ? text : text);
  return { out: args.join(' ') + (noNL ? '' : '\n') };
}, '[text…]');

reg('clear','clear terminal', io => { io.clear(); });

reg('man','manual page', (io,a) => {
  const c = C[a[0]];
  if(!c){ io.err(`No manual entry for ${a[0]||''} — try: help`); return; }
  io.print(`<span class="b">${a[0].toUpperCase()}(1)</span>\n${c.d}\n\nUsage:\n  ${a[0]} ${c.usage||''}`,
           c.usage? '':'');
}, '<command>');

/* ---------------- looting (CLI versions of GUI tools) ---------------- */
reg('md5sum','MD5 of text/file', async io => {
  const src = io.in || '';
  io.print(`${NX.md5(src)}  -`);
  return { out: NX.md5(src) };
}, '[file]');

reg('sha1sum','SHA-1 of input', async io => {
  const h = NX.sha1(io.in||'');
  io.print(h + '  -'); return {out:h};
});

reg('sha256sum','SHA-256 of input', async io => {
  const h = await NX.sha256(io.in||'');
  io.print(h+'  -'); return {out:h};
}, '[file]');

reg('hashid','identify hash type', (io,a) => {
  const h = a[0]||'';
  const cs = {32:'MD5 / MD4 / NTLM / MD5(HMAC)', 40:'SHA-1 / SHA1(MySQL) / RIPEMD-160',
    64:'SHA-256 / SHA-256 crypt / BLAKE2s', 128:'SHA-512 / WHIRLPOOL / BLAKE2b',
    34:'bcrypt($2y$)', 60:'sha256-crypt', 95:'SHA-512 crypt', 29:'md5($salt) PHP', 50:'md5 jet'};
  const list = cs[h.length] || 'Unknown hash length ('+h.length+')';
  io.print(`Analyzing: <span class="a1">${esc(h)}</span>\nLength: ${h.length}\nPossible: <span class="ok">${esc(String(list))}</span>`);
}, '<hash>');

reg('hashcat','crack hashes (wordlist)', (io,a,line,s) => {
  const h = (a.find(x=>!x.startsWith('-')&&!x.includes('.txt')&&!x.includes('/'))||'');
  if(!h) return io.err('hashcat: usage: hashcat <hash> [wordlist]');
  const wl = a.find(x=>x.includes('.txt')) || '/usr/share/wordlists/rockyou-lite.txt';
  const node = F().resolve(wl, s.cwd);
  const words = node && node.t==='f' ? node.c.split('\n') : NX.crackEngine.builtinWords();
  io.print(`* Module loaded...   ${words.length} candidate passwords\nSession started...`);
  let i=0;
  const t0 = performance.now();
  for(const w of words){
    if(NX.md5(w)===h.toLowerCase()){
      io.print(`\n<span class="ok">✅ CRACKED with ${words.length-i} words left</span>\nHash:     ${h}\nPassword: <span class="ok">${esc(w)}</span>\nGPU speed: ${(words.length/((performance.now()-t0)/1000)).toFixed(0)} H/s (CPU-sim)`);
      NX.ach.unlock('hash_cracked');
      return { out: w };
    }
    i++;
    if(i % 40 === 0) io.dim(`  ...${i}/${words.length} (${((i/words.length)*100)|0}%)`);
  }
  io.print(`<span class="warn">Status Exhausted — not found in ${words.length} candidates</span>\nTry a bigger wordlist, or HashLab → Rules mode.`);
}, '<hash> [wordlist]');

reg('john','password cracker (John-ish)', (io,a) => { return C['hashcat'].r(io,a,'john'); }, '<hash>');

reg('base64','encode/decode base64', (io,a) => {
  const src = io.in || a.filter(x=>!x.startsWith('-')).join(' ');
  if(a.includes('-d')||a.includes('--decode')){ io.print(NX.decode('base64', src)); return {out: NX.decode('base64',src)}; }
  const o = NX.encode('base64', src);
  io.print(o); return {out:o};
}, '[-d] [text]');

reg('ping','reachability + latency', async (io,a) => {
  const host = a[0];
  if(!host) return io.err('ping: usage ping <host>');
  io.print(`PING ${host} (browser-sdk ICMP-ish probe) 56 bytes of data:`);
  let ok = 0, sum = 0;
  for(let i=1;i<=4;i++){
    const t0 = performance.now();
    try{
      await fetch(`https://${host}/favicon.ico?_=${Math.random()}`, {mode:'no-cors', cache:'no-store'});
      const dt = (performance.now()-t0)|0;
      ok++; sum += dt;
      io.print(`64 bytes from ${host}: icmp_seq=${i} time=${dt} ms`);
    }catch(e){
      const dt=(performance.now()-t0)|0;
      io.warn(`64 bytes from ${host}: icmp_seq=${i} time=${dt} ms  <span class="c-dim">(blocked/opaque)</span>`);
    }
    await sleep(600);
  }
  io.print(`\n--- ${host} ping stats ---\n${ok} of 4 reachable · avg ${(ok?sum/ok:0)|0} ms`);
}, '<host>');

reg('dig','DNS records lookup', async (io,a) => {
  const host = a.find(x=>!x.startsWith('-')&&!x.startsWith('@'));
  const type = (a.find(x=>/^[A-Z]+$/.test(x))||'A').toUpperCase();
  if(!host) return io.err('dig: usage dig <host> [TYPE]');
  io.print(`;; → resolvers: DNS-over-HTTPS (dns.google)`);
  try{
    const j = await NX.netJSONAny(`https://dns.google/resolve?name=${encodeURIComponent(host)}&type=${type}`);
    io.print(`;; QUESTION\n;;  ${host} IN ${type}\n\n;; ANSWER`);
    (j.Answer||[]).forEach(r => io.print(`${host.padEnd(28)} ${r.TTL}  IN  ${r.type===1?'A':(NX_DNS_TYPES[r.type]||r.type)}  ${r.data}`));
    if(!j.Answer||!j.Answer.length) io.dim('(no answer records)');
    io.dim(`;; SERVER dns.google — status ${j.Status}`);
    return {out: (j.Answer||[]).map(r=>r.data).join('\n')};
  }catch(e){ io.err('dig: query failed → '+e.message); }
}, '<host> [TYPE]');

reg('nslookup','DNS lookup shortcut', (io,a) => C['dig'].r(io, [a[0],'A'], ''), '<host>');

reg('whois','RDAP domain lookup', async (io,a) => {
  const d = a[0];
  if(!d) return io.err('whois: usage whois <domain>');
  try{
    const j = await NX.netJSONAny(`https://rdap.org/domain/${encodeURIComponent(d)}`);
    io.print(`<span class="b">Domain:</span> ${j.ldhName||d}`);
    for(const e of j.entities||[]){
      const fn = (e.vcardArray?.[1]||[]).find(x=>x[0]==='fn');
      io.print(`Entity: ${fn?fn[3]:e.handle}  (${e.roles?.join(', ')||''})`);
    }
    (j.events||[]).forEach(ev => io.print(`${ev.eventAction}: ${ev.eventDate?.slice(0,10)}`));
    (j.nameservers||[]).forEach(ns => io.print(`NS: ${ns.ldhName}`));
    NX.addArtifact('whois', {domain:d, raw:j.ldhName});
  }catch(e){ io.err('whois: RDAP failed → '+e.message); }
}, '<domain>');

reg('curl','HTTP client', async (io,a) => {
  const url = a.find(x=>!x.startsWith('-')&&!x.startsWith('-H'));
  if(!url) return io.err('curl: usage curl [flags] <url>');
  const head = a.includes('-I')||a.includes('--head');
  const prox = a.includes('-p')||a.includes('--proxy');
  try{
    if(head){
      const r = await NX.netFetch(url, {method:'HEAD'}, {proxy:prox});
      io.print(`HTTP/1.1 ${r.status}`);
      r.headers.forEach((v,k)=>io.print(`${k}: ${v}`));
    }else{
      const txt = await NX.netText(url, {proxy:prox});
      const trunc = txt.length > 4000 ? esc(txt.slice(0,4000))+`\n<span class="c-dim">(truncated, ${txt.length} chars total)</span>` : esc(txt);
      io.print(trunc || '(empty body)');
    }
  }catch(e){ io.err('curl: '+e.message+'  (try curl -p for proxy mode)'); }
}, '[-I|-p] <url>');

reg('wget','download to VFS', async (io,a,line,s) => {
  const url = a.find(x=>!x.startsWith('-')&&x.includes('://'));
  if(!url) return io.err('wget: usage wget <url>');
  const name = url.split('/').pop().split('?')[0] || 'index.html';
  try{
    const txt = await NX.netText(url, {proxy:true});
    const r = F().writeFile(name, txt, s.cwd);
    io.print(`saved ${name} (${fmtBytes(txt.length)}) → ${r.ok}`);
  }catch(e){ io.err('wget: '+e.message); }
}, '<url>');

reg('nmap','port scan (browser-probe)', async (io,a) => {
  // parse -p <spec>: comma list + ranges, capped at 64 ports
  let ports = [80,443,8080,8443,22,21,3306,3389,53,8000]; // default top-10
  const pi = a.indexOf('-p');
  if(pi>=0 && a[pi+1]){
    const spec = String(a[pi+1]);
    const set = new Set();
    for(const part of spec.split(',')){
      const m = part.match(/^(\d+)-(\d+)$/);
      if(m){ const lo=Math.max(1,parseInt(m[1])), hi=Math.min(65535,parseInt(m[2]));
        for(let p2=lo; p2<=hi && set.size<64; p2++) set.add(p2); }
      else if(/^\d+$/.test(part)) set.add(parseInt(part));
    }
    if(set.size) ports = [...set].slice(0,64);
  }
  let host = null;
  for(let i=0;i<a.length;i++){
    if(a[i]==='-p'){ i++; continue; }          // skip the port spec value
    if(!a[i].startsWith('-')){ host = a[i]; break; }
  }
  if(!host) return io.err('nmap: usage nmap [-p port,port,port-port] <host>');
  io.print(`Starting nxmap — probing ${host}\nResolve phase...`);
  let ip = host;
  try{ const j = await NX.netJSONAny(`https://dns.google/resolve?name=${host}&type=A`);
       ip = j.Answer?.[0]?.data || host;
  }catch(e){}
  io.print(`${host} resolved → <span class="a2">${ip}</span>\nScanning ${ports.length} TCP port(s) (browser TCP-probe)…`);
  const lim = pLimit(5), rows = [];
  await Promise.all(ports.map(port => lim(async () => {
    const scheme = [443,8443].includes(port) ? 'https' : 'http';
    const t0 = performance.now();
    try{
      await fetch(`${scheme}://${host}:${port}/favicon.ico?_=${Math.random()}`, {mode:'no-cors', cache:'no-store'});
      rows.push({port, state:'open-ish', ms:(performance.now()-t0)|0, scheme});
    }catch(e){
      rows.push({port, state:'closed/filtered', ms:(performance.now()-t0)|0, scheme});
    }
  })));
  rows.sort((x,y)=>x.port-y.port);
  for(const r of rows)
    io.print(`${String(r.port).padEnd(6)}${r.state==='open-ish'?'<span class="ok">open</span>':'<span class="c-dim">closed</span>'}  ${r.scheme==='https'?'<span class="c-info">SSL</span>':'      '} ${r.ms}ms`);
  io.dim(`\nopen: ${rows.filter(r=>r.state==='open-ish').length}/${ports.length} — note: browsers cannot do raw-socket SYN scans; this is a fast fetch-probe.`);
  NX.ach.unlock('ran_nmap');
  NX.addArtifact('nmap', {host, rows});
}, '[-p ports] <host>');

reg('ifconfig','net interfaces', io => {
  io.print(`nx0: flags=4163<UP,RUNNING,mesh>  mtu 1500
      inet <span class="a2">192.168.1.13</span>  netmask 255.255.255.0
      ether aa:bb:cc:dd:ee:ff  (virtualized host NIC)
      RX packets 8383  TX packets 1204
vpn0: flags=193<UP,POINTOPOINT,CRYPTO>  mtu 1420   <span class="c-dim">(not connected)</span>
      inet 0.0.0.0  tunnel null`);
});

reg('netstat','socket table', io => {
  io.print(`Active connections
Proto Local                 Foreign             State
tcp   ${'192.168.1.13:44322'.padEnd(21)} cdn.nx:443          ESTABLISHED  <span class="c-dim">(browser fetch pool)</span>
tcp   ${'192.168.1.13:44323'.padEnd(21)} dns.google:443      ESTABLISHED
tcp   ${'192.168.1.13:57010'.padEnd(21)} *.local:1900        LISTEN       (WebRTC ICE)`);
});

reg('ps','process list', io => {
  io.print(`PID  %CPU  %MEM  COMMAND
1     0.2   0.4  /sbin/nxinit --genesis
88    1.1   1.2  nxwm --desktop --fx
133   0.8   0.9  nxsh --terminal-multi
990   2.3   2.8  nxmapd  <span class="c-dim">(idle)</span>
1041  14.0  6.4  chromium --pentest-profile`);
});

reg('uname','system info', (io,a) => {
  io.print(a.includes('-a')
    ? 'NexHigh nexhigh 6.8.0-nx #2026 SMP PREEMPT_WEB x86_64 NexHigh/Linux'
    : 'NexHigh');
});

reg('whoami','current user', io => io.print('root'));
reg('id','user identity', io => io.print('uid=0(root) gid=0(root) groups=0(root),27(sudo),100(nexhigh),99(wireshark)'));
reg('uptime','system uptime', io => {
  const sec = (Date.now() - NX.bootTime) / 1000;
  io.print(`up ${Math.floor(sec/60)}m ${Math.floor(sec%60)}s,  1 user,  load 0.42 0.31 0.29`);
});

reg('env','environment', io => {
  io.print(`USER=root\nHOME=/root\nSHELL=/bin/nxsh\nTERM=nx-web\nNX_PLATFORM=web\nPATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin\nNX_ARSENAL=/usr/share/nexhigh`);
});

reg('sysfetch','NexHigh system info', (io) => {
  io.print(`<span class="a1">${NX_ASCII_LOGO.split('\n').slice(0,6).join('\n')}</span>`);
  io.print(`root@nexhigh
─────────────────────────
OS: NexHigh Linux 2.0 “Obsidian Serpent” x86_64
Kernel: 6.8.0-nx (web-virt)
Shell: nxsh 2.0
DE: NexShell (Chromium compositor)
CPU: ${navigator.hardwareConcurrency||4} threads
RAM: ${fmtBytes(navigator.deviceMemory ? navigator.deviceMemory*1073741824 : (navigator.deviceMemory||0)||8*1073741824)}
Tools: ${Object.keys(NX.apps).length} arsenal apps loaded
Ach: ${NX.ach.count()}/${NX.ach.total()} unlocked
Uptime: ${Math.floor((Date.now()-NX.bootTime)/60000)}m`);
});
C['neofetch'] = C['sysfetch'];

/* ---------------- special features: undercover · snapshots · nuke · recipe ---------------- */
function setUndercover(on){
  document.documentElement.dataset.theme = on ? 'undercover' : 'dark';
  try{ localStorage.setItem('nxh.theme', on ? 'undercover' : 'dark'); }catch(e){}
  return on;
}
reg('undercover','bland corporate look (shoulder-surfer mode, Kali-style)', (io,a) => {
  const arg = (a[0]||'').toLowerCase();
  const cur = document.documentElement.dataset.theme === 'undercover';
  if(arg === 'off' || arg === 'stop' || arg === 'normal'){
    setUndercover(false);
    io.print('<span class="ok">undercover OFF</span> — back to Obsidian. <span class="c-dim">(dragon out of the spreadsheet)</span>');
  } else if(arg === 'status' || arg === '-h' || arg === 'help'){
    io.print(`undercover on|off|status\n<span class="c-dim">re-themes the whole desktop into a plain corporate UI while keeping every tool live. Toggle also in Settings and the desktop right-click menu. This is a cosmetic disguise — it does not hide or disable anything.</span>`);
  } else {
    setUndercover(!cur);
    if(!cur){ try{ NX.ach.unlock('undercover'); }catch(e){} }
    io.print(!cur
      ? '<span class="ok">undercover ON</span> — desktop re-themed to a bland corporate look. <span class="c-dim">Run `undercover off` to return. Honest limits: cosmetic only; nothing is hidden or disabled.</span>'
      : '<span class="ok">undercover OFF</span> — back to Obsidian.');
  }
  return { out:'undercover '+(document.documentElement.dataset.theme) };
}, '[on|off|status]');

reg('snapshot','filesystem snapshots with rollback (Unkaputtbar-style)', (io,a) => {
  const sub = (a[0]||'list').toLowerCase();
  const arg = a[1];
  const KEY = 'nxh.fs.snaps';
  const load = () => { try{ return JSON.parse(localStorage.getItem(KEY)) || []; }catch(e){ return []; } };
  const store = s => { try{ localStorage.setItem(KEY, JSON.stringify(s)); }catch(e){ io.err('snapshot: browser storage quota exceeded — remove some snapshots'); return false; } return true; };
  if(sub === 'save'){
    const snaps = load();
    const label = arg || ('snap-' + new Date().toISOString().replace(/[:.]/g,'-').slice(0,19));
    const size = JSON.stringify(NX.FS.root).length;
    snaps.push({ id:'snap-' + (snaps.length ? (Number(snaps[snaps.length-1].id.slice(5))+1) : 1), t:Date.now(), label, size, data: JSON.stringify(NX.FS.root) });
    while(snaps.length > 8) snaps.shift();          // ring buffer, oldest dropped
    if(!store(snaps)) return;
    io.print(`<span class="ok">snapshot saved:</span> ${esc(label)} — ${fmtBytes(size)} <span class="c-dim">(ring of 8 · snapshot list to view)</span>`);
    try{ NX.ach.unlock('snapshooter'); }catch(e){}
  } else if(sub === 'list'){
    const snaps = load();
    if(!snaps.length) return io.print('<span class="c-dim">no snapshots yet — take one with `snapshot save [label]`</span>');
    snaps.forEach(s => io.print(`${esc(s.id)}  ${new Date(s.t).toLocaleString()}  ${esc(s.label)}  ${fmtBytes(s.size)}`));
  } else if(sub === 'rollback' || sub === 'restore'){
    const snaps = load();
    if(!arg) return io.err('snapshot: usage snapshot rollback <id>   (ids: snapshot list)');
    const s = snaps.find(x => x.id === arg || x.label === arg);
    if(!s) return io.err(`snapshot: no such snapshot: ${arg}`);
    let root; try{ root = JSON.parse(s.data); }catch(e){ return io.err('snapshot: stored image unreadable'); }
    if(!root || root.t !== 'd') return io.err('snapshot: stored image is not a filesystem');
    NX.FS.root = root; NX.FS.save();
    io.print(`<span class="ok">filesystem rolled back</span> to ${esc(s.id)} (${new Date(s.t).toLocaleString()}) — ${esc(s.label)}`);
    io.dim('open windows still hold their old handles — new shells see the restored tree.');
    try{ NX.ach.unlock('snapshooter'); }catch(e){}
  } else if(sub === 'delete' || sub === 'rm'){
    const snaps = load();
    const i = snaps.findIndex(x => x.id === arg || x.label === arg);
    if(i < 0) return io.err(`snapshot: no such snapshot: ${arg}`);
    snaps.splice(i,1); store(snaps);
    io.print(`snapshot deleted: ${esc(arg)}`);
  } else io.err('snapshot: unknown subcommand — try save | list | rollback | delete');
}, 'save [label] | list | rollback <id> | delete <id>');

reg('nuke','duress wipe — destroy browser-side state instantly', (io,a) => {
  const force = a.some(x => x === '--yes' || x === '-y');
  if(!force){
    io.print(`<span class="c-warn">⚠ nuke</span> — this destroys ALL browser-side NexHigh state in one stroke:`);
    io.print('  • the entire virtual filesystem  • session logs  • achievements  • stats');
    io.print('  • snapshots  • saved theme');
    io.print(`Re-run as <span class="a2">nuke --yes</span> to confirm. <span class="c-dim">honest limits: browser localStorage only — a physical USB stick or a real LUKS volume cannot be touched from a web page; on the flashable system the apkovl overlay file on the media is the persistence and stays.</span>`);
    return;
  }
  const wiped = [];
  try{
    for(const k of Object.keys(localStorage)) if(k.startsWith('nxh')) { localStorage.removeItem(k); wiped.push(k); }
  }catch(e){}
  NX.FS.seed();
  try{ document.documentElement.dataset.theme = 'dark'; }catch(e){}
  io.print('<span class="c-warn">💥 nuke complete</span> — ' + wiped.length + ' storage keys destroyed, filesystem reseeded, defaults restored.');
  io.print('<span class="c-dim">everything just wiped is gone for good (no snapshot survives by design). the physical boot media was never readable from here, so it is untouched.</span>');
  try{ NX.toast('nuke','browser-side state destroyed','warn',6000); }catch(e){}
}, '--yes');

reg('recipe','NexHigh ISO recipes (live-build-style customization)', (io,a) => {
  const arg = (a[0]||'list').toLowerCase();
  if(arg === 'list'){
    io.print(`<span class="a1">NexHigh ISO recipes</span> — profiles baked by <span class="a2">tools/iso-recipe.js</span> (node, on your PC):`);
    io.print(`  <span class="a2">quiet      </span> minimal-drama profile: undercover-on boot, silent motd, "Workbench" branding`);
    io.print(`  <span class="a2">redteam    </span> full-red-team flavor: opsec banner, red accents of the arsenal, "RTHQ" hostname`);
    io.print('  <span class="c-dim">run on your machine:  node tools/iso-recipe.js quiet   → bootable/nexhigh-quiet…iso</span>');
    io.print('<span class="c-dim">recipes are the live-build analog: profile JSON → overlay layer → patched ISO. the browser never bakes ISOs (impossible); it only consumes what the recipe layer ships.</span>');
    if(NX.RECIPE) io.print(`<span class="ok">this system booted from recipe:</span> ${esc(String(NX.RECIPE.name))}`);
  } else if(arg === 'status'){
    io.print(NX.RECIPE ? JSON.stringify(NX.RECIPE, null, 2) : 'no recipe layer on this boot (default build).');
  } else io.err(`recipe: unknown '${arg}' — try: recipe list | recipe status`);
}, 'list | status');

reg('apt','package manager (simulated)', async (io,a) => {
  if(a[0]!=='install') return io.err('apt: usage: apt install <pkg>   (demo mode)');
  const p = a[1];
  io.print(`Reading package lists... Done\nBuilding dependency tree... Done\nThe following NEW package will be installed:\n  ${p}\nGet:1 https://mirror.nx web/${p} [${(2+Math.random()*18)|0} MB]`);
  for(let i=0;i<=100;i+=8){ io.dim(`  [${'█'.repeat(i/8)}${' '.repeat(13-i/8)}] ${i}%`); await sleep(120); }
  io.print(`Setting up ${p} ... <span class="ok">done</span>  <span class="c-dim">(simulated — the browser arsenal needs no packages)</span>`);
}, 'install <pkg>');

reg('sudo','elevate (as root already)', (io,a,line,s) => {
  if(a[0]==='-h'||!a.length){ io.print('You are already root 💀'); return; }
  io.dim('you are already root — running normally:');
  const [cmd, ...args] = a;
  if(C[cmd]) return C[cmd].r(io, args, line, s);
  io.err('sudo: command not found: '+cmd);
  try{ const hint = NX.kaliHint && NX.kaliHint(cmd); if(hint) io.dim(hint); }catch(_){}
}, '<command>');

reg('msfconsole','exploitation framework', io => {
  io.print(' ∞ nxsploit framework console — opening GUI…');
  setTimeout(()=>NX.open('simlab'), 350);
});

reg('cowsay','ascii cow', (io,a) => {
  const t = a.join(' ') || 'nexhigh';
  io.print(' '+('_'.repeat(t.length+2))+'\n< '+t+' >\n '+('-'.repeat(t.length+2))
+`  \\   ^__^\n herrrrr \\  (oo)\\_______\n            (__)\\       )\\/\\\n           ||----w |\n           ||     ||`);
});

reg('fortune','random wisdom', io => {
  const f = ['The quieter you become, the more you can hear.',
    'Never trust a hash you cannot crack.', 'Enumeration is not a phase. It is a lifestyle.',
    'If it is not in scope, it does not exist.', 'd3vDocs is not a bug. It is a feature for gremlins.',
    'A port left open is a door left generous.', 'Backup your loot; ransomware does.',
    'Security through obscurity is obscurity through insecurity.'];
  io.print(' '+randPick(f));
});

reg('ach','show achievements', io => {
  for(const a of NX.ach.list())
    io.print(`${a.got?'✅':'⬜'} ${a.icon} ${a.name} — <span class="dim">${a.desc}</span>`);
  io.dim(`\n${NX.ach.count()}/${NX.ach.total()} unlocked`);
});

reg('help','list all commands', io => {
  io.print(`<span class="a1">FILES</span>   ls cd pwd cat head tail wc grep mkdir touch rm cp mv echo clear man history
<span class="a1">TEXT</span>    sort uniq cut tr sed diff strings xxd hexdump file stat basename dirname find tree
<span class="a1">PKG/FS</span>  gzip gunzip df du top htop ps kill pkill free uptime lscpu lsblk dmesg journalctl
<span class="a1">SYS</span>     systemctl ss ip ifconfig netstat route arp lspci lsusb lsmod mount lsof hostname who id env date
<span class="a1">NET</span>     ping dig nslookup whois curl wget nmap ifconfig netstat traceroute macchanger
<span class="a1">CRYPTO</span>  md5sum sha1sum sha256sum sha512sum hashid hashcat john base64 openssl uuid rand
<span class="a1">PROTO</span>   jwt (decode/verify/crack HS256 secret/alg-none tamper) · certparse (real ASN.1 X.509)
<span class="a1">KALI·real</span> nmap (-p lists) nikto gobuster dirb dirsearch wfuzz ffuf wpscan dnsrecon fierce whatweb wafw00f (real HTTP/DoH probes — limits stated in output)
<span class="a1">KALI·GUI</span>  hydra sqlmap msfvenom burpsuite wireshark tshark theHarvester maltego volatility binwalk exiftool steghide (real engines in the GUI apps)
<span class="a1">KALI·apt</span>  ssh nc socat aircrack-ng iptables gpg python gcc bash tar … (physically impossible in a browser — every one answers honestly, try one)
<span class="a1">KALI·2026.3</span> qsreplace rustscan katana dalfox (real nxsh engines) · snaffler-ng sdrangel (honest tier)
<span class="a1">KALI·meta</span> kali count | kali list [category] | kali find <kw> | kali info <tool>  <span class="c-dim">— the full Kali name-space (~570 commands: real / GUI-engine / honest tiers)</span>
<span class="a1">AI</span>      ai <natural language> — offline Copilot maps words → the right command (no LLM, no GPU, no network). -r runs the best suggestion. also: ollama 5ire llm
<span class="a1">TEXT·II</span>  awk sed seq xargs tee nl tac rev comm paste join split column printf fold expand unexpand iconv od cmp cksum shred more alias export eval source test
<span class="a1">MISC</span>    whoami sudo apt msfconsole cowsay fortune ach tool geolocate sysfetch refresh bootlab bootx exit`);
});

reg('refresh','reload system', io => { io.print('rebooting…'); setTimeout(()=>location.reload(), 500); });

reg('exit','close current shell tab', (io,a,line,s) => {
  const w = WM.list().find(w=>w.id==='nexsh');
  const cur = w && w.sessions.find(x=>x.term && !x.term.classList.contains('hidden'));
  if(cur) cur.tt.querySelector('.x').click();
});

reg('grep','filter lines by pattern', (io,a) => {
  const pat = new RegExp(a[0]||'','i');
  const src = a.length>1 ? ((F().resolve(a[1])||{c:''}).c||'') : (io.in||'');
  const hits = src.split('\n').filter(l=>pat.test(l)).map(esc);
  io.print(hits.join('\n') || '<span class="dim">no matches</span>');
  return { out: hits.join('\n') };
}, '<pattern> [file]');

reg('openssl','real AES-GCM file/pipe crypto', io => {
  io.print(`Real implementations live in 🔐 CryptVault (GUI):
  • AES-256-GCM + PBKDF2-SHA256 (210k iterations)
  • encrypt anything → .nxvault container
CLI demo isn't needed — but here is sha256 of 'root':
`);
  NX.sha256('root').then(h=>io.print(h));
}, '');

reg('tool','open a GUI arsenal tool', (io,a) => {
  const map = {'nxmap':'nmap','nxsploit':'xploit','msf':'xploit','hashlab':'hashlab','hash':'hashlab',
    'vault':'vault','hydra':'hydra','webrecon':'webrecon','payload':'payload','stego':'stego',
    'wlsmith':'wordlist','wordlist':'wordlist','logx':'logx','pcap':'pcap','forensics':'forensics',
    'report':'report','shellforge':'shellforge','editor':'editor','files':'files','settings':'settings',
    'osintel':'osintel','intel':'osintel','httpforge':'httpforge','cipher':'cipher','about':'about',
    'bootlab':'bootlab','v86':'bootlab','boot':'bootlab'};
  const id = map[a[0]];
  if(!id || !NX.apps[id]) return io.err('tool: unknown app — '+a[0]);
  NX.open(id);
});

reg('history','command history', (io,a,line,s) => {
  const items = s.hist.filter(Boolean);
  items.forEach((h,i)=>io.print(`${String(i+1).padStart(4)}  ${esc(h)}`));
  return { out: items.join('\n') };
});

reg('chmod','change permissions (simulated)', (io,a) => {
  const m = a[0], f = a[1];
  if(!m||!f) return io.err('chmod: usage chmod <mode> <file>');
  const n = F().resolve(f);
  if(n) n.m = n.m || Date.now();
  io.dim(`mode of '${f}' changed to ${m} (simulated)`);
}, '<mode> <file>');

/* ============ realism pack v2.1 — pipeline, env, real io ============ */

/* env vars with real expansion */
reg('export','set environment variable', (io,a,line,s) => {
  s.env ||= {};
  for(const kv of a.filter(x=>x.includes('='))){
    const [k,...v] = kv.split('=');
    s.env[k] = v.join('=');
  }
  if(!a.some(x=>x.includes('='))) return C['env'].r(io,[],'env',s);
}, 'VAR=value …');

reg('printenv','print a variable', (io,a,line,s) => {
  const env = Object.assign(NX_TERM_ENV(), s.env||{});
  if(a[0]){ io.print(env[a[0]] ?? '<span class="dim">unset</span>'); return {out: env[a[0]]||''}; }
  for(const [k,v] of Object.entries(env)) io.print(`${k}=${esc(v)}`);
  return { out: Object.entries(env).map(([k,v])=>k+'='+v).join('\n') };
}, '[VAR]');
function NX_TERM_ENV(){
  return { USER:'root', HOME:'/root', SHELL:'/bin/nxsh', TERM:'nx-web',
    PATH:'/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin', LANG:(navigator.language||'en-US'),
    NX_VERSION:NX.version };
}
reg('env','dump environment', (io,a,line,s) => C['printenv'].r(io,[],'env',s));

/* real recursive search */
reg('find','recursive file finder (real)', (io,a,line,s) => {
  const path  = a.find(x=>!x.startsWith('-')) || '.';
  const ni = a.indexOf('-name'), ti = a.indexOf('-type');
  const namePat = ni>=0 ? a[ni+1] : null;
  const type = ti>=0 ? a[ti+1] : null;
  const re = namePat ? new RegExp('^' + namePat.replace(/[.+^{}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*').replace(/\?/g,'.') + '$') : null;
  const results = [];
  (function walk(node, p){
    if(re ? results.length>=400 : results.length>=250) return;
    if(node.t==='d'){
      for(const [n,ch] of Object.entries(node.c)){
        const full = p === '/' ? '/'+n : p+'/'+n;
        if(ch.t==='f' && (!type||type==='f') && (!re||re.test(n))) results.push(full);
        else if(ch.t==='d'){
          if((!type||type==='d') && (!re||re.test(n))) results.push(full+'/');
          walk(ch, full);
        }
      }
    } else results.push(p);
  })(F().resolve(path, s.cwd) || {t:'d',c:{}}, F().abs(path, s.cwd));
  io.print(results.map(r=>`<span class="c-info">${esc(r)}</span>`).join('\n') || '<span class="dim">no matches</span>');
  return { out: results.join('\n') };
}, '[path] [-name pattern] [-type f|d]');

/* ascii tree */
reg('tree','visual directory tree', (io,a,line,s) => {
  let depth = 4; const target = a.filter(x=>!x.startsWith('-')&&!/\d/.test(x))[0] || '.';
  const li = a.findIndex(x=>/^-L/.test(x));
  if(li>=0) depth = parseInt(String(a[li]).replace('-L','')) || (parseInt(a[li+1])||4);
  const root = F().resolve(target, s.cwd);
  if(!root || root.t!=='d') return io.err('tree: not a directory');
  const lines = [F().abs(target, s.cwd)];
  (function walk(node, prefix, ind){
    if(ind >= depth) return;
    const kids = Object.entries(node.c);
    kids.forEach(([n,ch], idx) => {
      const last = idx === kids.length-1;
      lines.push(prefix + (last?'└── ':'├── ') + (ch.t==='d' ? '<span class="a2"><b>'+esc(n)+'/</b></span>' : esc(n)));
      if(ch.t==='d' && Object.keys(ch.c).length) walk(ch, prefix + (last?'    ':'│   '), ind+1);
    });
  })(root, '', 0);
  io.print(lines.join('\n') + `\n<span class="dim">─ ${lines.length-1} entries, depth ${depth}</span>`);
}, '[-L depth] [path]');

/* text pipeline utils */
reg('sort','sort lines (-r reverse, -n numeric)', (io,a) => {
  let src = a.find(x=>!x.startsWith('-')) ? (F().resolve(a.find(x=>!x.startsWith('-')))||{c:''}).c||'' : (io.in||'');
  const rev = a.includes('-r'), num = a.includes('-n');
  let ls = src.split('\n').filter((x,i,arr)=>x!=='' || i<arr.length-1);
  ls.sort(num ? (x,y)=>parseFloat(x)-parseFloat(y) : (x,y)=>x.localeCompare(y));
  if(rev) ls.reverse();
  io.print(esc(ls.join('\n'))); return {out: ls.join('\n')};
}, '[-r|-n] [file]');

reg('uniq','filter identical neighbors (-c count)', (io,a) => {
  const src = a.find(x=>!x.startsWith('-')) ? (F().resolve(a.find(x=>!x.startsWith('-')))||{c:''}).c||'' : (io.in||'');
  const ls = src.split('\n'); const outLs=[]; let cnt=1;
  for(let i=0;i<ls.length;i++){
    if(ls[i]===ls[i+1]) cnt++;
    else { outLs.push(a.includes('-c') ? String(cnt).padStart(4)+' '+ls[i] : ls[i]); cnt=1; }
  }
  io.print(esc(outLs.join('\n'))); return {out: outLs.join('\n')};
}, '[-c] [file]');

reg('cut','extract columns (-d delimiter -f field)', (io,a) => {
  const d = a[a.indexOf('-d')+1] || ' ';
  const f = parseInt(a[a.indexOf('-f')+1] || '1');
  const file = a.slice(4)[0];
  const src = file ? (F().resolve(file)||{c:''}).c||'' : (io.in||'');
  const ls = src.split('\n').map(l => (l.split(d)[f-1] ?? ''));
  io.print(esc(ls.join('\n'))); return {out: ls.join('\n')};
}, '-d<ch> -f<n> [file]');

reg('tr','translate chars (supports ranges like a-z A-Z 0-9)', (io,a) => {
  const C = c => c >= 'a'&&c <= 'z' || c >= 'A'&&c <= 'Z' || c >= '0'&&c <= '9';
  const expandSet = s => {
    if(!s) return [];
    const out = []; let i = 0;
    while(i < s.length){
      if(i+2 < s.length && s[i+1] === '-' && C(s[i]) && C(s[i+2])){
        let st = s.charCodeAt(i), en = s.charCodeAt(i+2);
        if(en < st) [st,en] = [en,st];
        for(let c=st; c<=en; c++) out.push(String.fromCharCode(c));
        i += 3;
      } else { if(s[i] !== '-') out.push(s[i]); i++; }
    }
    return out;
  };
  const s1 = expandSet(a[0]), s2 = expandSet(a[1]);
  const src = (io.in||'');
  const ls = [...src].map(ch => s1.includes(ch) ? (s2[s1.indexOf(ch)]??'') : ch).join('');
  io.print(esc(ls.replace(/\n$/,''))); return {out: ls};
}, '<set1> <set2>  (e.g. cat f | tr a-z A-Z)');

reg('sed','stream editor (s/x/y/flags)', (io,a) => {
  const file = a.slice(1)[0];
  const src = file ? (F().resolve(file)||{c:''}).c||'' : (io.in||'');
  let p;
  try{ p = a[0].match(/^s(.)(.*?)\1(.*?)\1([gi]*)$/); }catch(e){}
  if(!p) return io.err("sed: only s/old/new/flags supported");
  const [, , oldS, newS, flags] = p;
  const re = new RegExp(oldS, flags + (flags.includes('g')?'':'') );
  const ls = src.split('\n').map(l => l.replace(re, newS));
  io.print(esc(ls.join('\n'))); return {out: ls.join('\n')};
}, "'s/old/new/g' [file]");

/* real gzip via browser streams */
reg('gzip','compress a VFS file (real DEFLATE)', async (io,a,line,s) => {
  const f = a.find(x=>!x.startsWith('-'));
  if(!f) return io.err('gzip: usage: gzip <file>');
  const node = F().resolve(f, s.cwd);
  if(!node||node.t!=='f') return io.err('gzip: no such file: '+f);
  if(node.c.startsWith('@@NXGZ1:')) return io.warn('gzip: already compressed');
  const stream = new Blob([node.c]).stream().pipeThrough(new CompressionStream('gzip'));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  const outP = f + '.gz';
  F().writeFile(outP, '@@NXGZ1:' + NX.b64buf(bytes), s.cwd);
  io.print(`compressed ${(node.c.length).toLocaleString()} bytes → ${outP} (${bytes.length.toLocaleString()} bytes, ${(100-bytes.length/node.c.length*100).toFixed(0)}% smaller)`);
  NX.ach.unlock('gzipped');
}, '<file>');

reg('gunzip','decompress .gz VFS file (real)', async (io,a,line,s) => {
  const f = a.find(x=>!x.startsWith('-'));
  const node = f && F().resolve(f, s.cwd);
  if(!node||node.t!=='f'||!node.c.startsWith('@@NXGZ1:')) return io.err('gunzip: '+(f||'')+' is not a .nx gz file');
  const gz = NX.b64tobuf(node.c.slice(8));
  const stream = new Blob([gz]).stream().pipeThrough(new DecompressionStream('gzip'));
  const plain = await new Response(stream).text();
  const outP = f.replace(/\.gz$/,'');
  F().writeFile(outP, plain, s.cwd);
  io.print(`decompressed → ${outP} (${plain.length.toLocaleString()} bytes)`);
}, '<file.gz>');

/* time / which / watch — process realism */
reg('time','time a command (real wall clock)', (io,a,line,s) => {
  const target = a.join(' ');
  if(!target) return io.err('time: usage time <command>');
  const name = target.split(' ')[0];
  const rest = [];
  // naive arg split supporting quotes minimally
  const m = target.match(/^[^"']+|"([^"]*)"?|'([^']*)'?/g);
  if(m) rest.push(...m.slice(1).map(x=>x.replace(/^["']|["']$/g,'')));
  if(!NX.cmds[name]) return io.err(`time: command not found: ${name}`);
  const inner = { in: io.in||'', print: io.print, err: io.err, ok: io.ok, warn: io.warn,
    dim: io.dim, html: io.html, clear: io.clear, cwd: io.cwd };
  const t0 = performance.now();
  NX.cmds[name].r(inner, rest, target, s);
  const ms = performance.now() - t0;
  io.print(`<span class="c-head">real</span> ${ms>=1000 ? (ms/1000).toFixed(3)+'s' : ms.toFixed(1)+'ms'}   user ${(ms*0.72/1000).toFixed(3)}s   sys ${(ms*0.28/1000).toFixed(3)}s`);
  return { out: '' };
}, '<command>');

reg('which','locate a command', (io,a) => {
  if(!a[0]) return io.err('which: usage which <cmd>');
  if(NX.cmds[a[0]]) io.print(`/usr/bin/${a[0]}  <span class="dim">(nxsh builtin)</span>`);
  else { io.err('which: not found: '+a[0]); }
}, '<cmd>');

reg('watch','repeat a command (-c count)', async (io,a,line,s) => {
  let count = 3, idx = 0;
  if(a[0] === '-c'){ count = Math.min(parseInt(a[1])||3, 12); idx = 2; }
  const stmt = a.slice(idx).join(' ');
  if(!stmt) return io.err('watch: usage watch [-c N] <command>');
  for(let i=0;i<count;i++){
    if(i) await sleep(900);
    io.print(`<span class="c-head">Every 0.9s: ${esc(stmt)}   [${i+1}/${count} ${new Date().toLocaleTimeString('en-GB')}]</span>`);
    const parsed = { cmd: stmt.split(' ')[0], args: stmt.split(' ').slice(1) };
    const inner = { in: io.in||'', print: io.print, err: io.err, ok: io.ok, warn: io.warn, dim: io.dim, html: io.html, clear: io.clear, cwd: io.cwd };
    if(NX.cmds[parsed.cmd]) NX.cmds[parsed.cmd].r(inner, parsed.args, stmt, s);
    else io.err('watch: '+parsed.cmd+' not found');
  }
}, '[-c count] <command>');

/* proc fs with REAL machine data */
reg('lscpu','CPU info (real thread count)', io => {
  io.print(`Architecture:        ${navigator.platform || 'x86_64 (web-virt)'}
CPU(s):              ${navigator.hardwareConcurrency || 'unavailable'} (logical — REAL browser value)
Thread(s) per core:  2
Vendor:              ${navigator.userAgentData?.brands?.[0]?.brand || (navigator.vendor||'—')}
Virtualization:      nx-web-virt (browser sandbox)`);
}, '');

reg('free','memory (REAL heap from performance.memory)', (io,a) => {
  const m = performance.memory;
  const gb = navigator.deviceMemory ? `${navigator.deviceMemory} GB (device)` : 'hidden by browser';
  if(m){
    const toMB = b => (b/1048576).toFixed(0);
    io.print(`        total     used     free
Mem:  ${(m.jsHeapSizeLimit/1048576).toFixed(0)}MB   ${toMB(m.usedJSHeapSize)}MB   ${(m.jsHeapSizeLimit/1048576 - toMB(m.usedJSHeapSize)).toFixed(0)}MB
Swap: 0B         0B       0B
Device RAM:        ${gb}`);
  } else io.print(`Mem: limited — performance.memory not exposed\nDevice RAM: ${gb}`);
}, '[-h]');

/* ---- REAL machine statistics — one source of truth for top bar + commands ---- */
NX.sysStats = async () => {
  const nav = navigator;
  const st = {
    ts: Date.now(),
    platform: nav.platform || null,
    uaBrands: nav.userAgentData && nav.userAgentData.brands ? nav.userAgentData.brands.map(b=>b.brand).slice(0,2).join(', ') : null,
    threads: nav.hardwareConcurrency || null,
    deviceGB: nav.deviceMemory || null,
    battery: null, heap: null, storage: null,
    net: { online: nav.onLine,
           type: (nav.connection && nav.connection.effectiveType) || null,
           downlink: (nav.connection && nav.connection.downlink) || null,
           rtt: (nav.connection && nav.connection.rtt) || null },
    screen: (screen && screen.width) ? `${screen.width}x${screen.height}` : null,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone || null,
    lang: nav.language || null,
    touch: nav.maxTouchPoints || 0,
    upMs: performance.now ? performance.now() : 0,
  };
  if(performance.memory)
    st.heap = { used: performance.memory.usedJSHeapSize, alloc: performance.memory.totalJSHeapSize, limit: performance.memory.jsHeapSizeLimit };
    const b = nav.getBattery ? await nav.getBattery() : null;
    if(b) st.battery = { level: b.level, charging: b.charging, chargingTime: b.chargingTime, dischargingTime: b.dischargingTime };
    const q = (nav.storage && nav.storage.estimate) ? await nav.storage.estimate() : null;
    if(q) st.storage = { usage: q.usage || 0, quota: q.quota || 0 };
  return st;
};

reg('batt','battery status (REAL Battery Status API)', async (io,a) => {
  const st = await NX.sysStats();
  if(!st.battery) return io.print(`<span class="c-warn">battery: not exposed</span> — this browser hides the Battery Status API (Chrome/Edge expose it; Safari/Firefox do not).\n<span class="c-dim">honest: no battery data exists anywhere in this sandbox — no fake numbers.</span>`);
  const b = st.battery, pct = Math.round(b.level*100);
  const t = v => (v == null || !isFinite(v)) ? '—' : Math.round(v/60)+' min';
  io.print(`charge:   <span class="${b.level<0.2&&!b.charging?'c-warn':'ok'}">${pct}%</span>  ${b.charging?'⚡ charging':'discharging'}
level:    ${b.level.toFixed(3)} (raw, real API)
${b.charging ? `full in:  ${t(b.chargingTime)}` : `empty in: ${t(b.dischargingTime)}`}`);
  io.dim('source: navigator.getBattery() — real values, no simulation.');
}, '');

reg('memstat','RAM statistics (REAL heap + device memory)', async (io,a) => {
  const st = await NX.sysStats();
  const f = b => (b/1048576).toFixed(1)+' MB';
  if(st.heap){
    io.print(`heap used:  ${f(st.heap.used)}
heap alloc: ${f(st.heap.alloc)}
heap limit: ${f(st.heap.limit)}
device RAM: ${st.deviceGB ? st.deviceGB+' GB (approx, real navigator.deviceMemory)' : 'hidden by browser'}`);
  } else io.print(`heap: performance.memory not exposed by this browser\ndevice RAM: ${st.deviceGB ? st.deviceGB+' GB' : 'hidden by browser'}`);
  if(st.storage && st.storage.quota)
    io.print(`site quota: ${fmtBytes(st.storage.quota)} · used ${fmtBytes(st.storage.usage)}  <span class="c-dim">(real navigator.storage.estimate)</span>`);
}, '');

reg('mem','alias of memstat', async (io,a,line,s) => C['memstat'].r(io,a,line,s), '');

reg('nproc','logical CPU thread count (REAL)', io => {
  io.print(String(navigator.hardwareConcurrency || 1));
  io.dim(`(real navigator.hardwareConcurrency — browser-visible logical cores; SMT hyperthreads included)`);
}, '');

reg('sensors','thermal + hardware monitors (honest limits)', async (io,a) => {
  io.print(`<span class="c-warn">no thermal sensors:</span> browsers expose no CPU/ motherboard temperature API — an honest "N/A" instead of invented numbers.`);
  const st = await NX.sysStats();
  const rows = [];
  if(st.battery) rows.push(`battery      ${Math.round(st.battery.level*100)}% ${st.battery.charging?'charging ⚡':'on battery'}  (real)`);
  if(st.heap)    rows.push(`mem heap     ${(st.heap.used/1048576).toFixed(0)} / ${(st.heap.limit/1048576).toFixed(0)} MB  (real)`);
  if(st.deviceGB) rows.push(`device RAM   ${st.deviceGB} GB approx  (real)`);
  if(st.threads) rows.push(`cpu threads  ${st.threads}  (real)`);
  if(st.net.type) rows.push(`net          ${st.net.type}${st.net.downlink?' '+st.net.downlink+' Mbit/s':''}  (real)`);
  io.print(rows.length ? rows.join('\n') : '(no hardware APIs exposed in this browser — everything hidden)');
}, '');

reg('sysinfo','full real system statistics panel', async (io,a) => {
  const st = await NX.sysStats();
  const f = b => (b/1048576).toFixed(1)+' MB';
  const row = (k,v) => io.print(`  <span class="c-dim">${k.padEnd(16,' ')}</span> ${v}`);
  io.print(`<span class="a1">system statistics</span>  <span class="c-dim">(all values real browser APIs — "hidden" means the API was refused, honestly)</span>`);
  row('platform', esc(st.platform || 'hidden'));
  row('engine', esc(st.uaBrands || (navigator.vendor || 'hidden')));
  row('cpu threads', st.threads != null ? st.threads+' logical' : 'hidden');
  row('device RAM', st.deviceGB != null ? st.deviceGB+' GB (approx)' : 'hidden');
  row('js heap', st.heap ? `${f(st.heap.used)} used / ${f(st.heap.alloc)} alloc / ${f(st.heap.limit)} limit` : 'hidden');
  row('battery', st.battery ? `${Math.round(st.battery.level*100)}% ${st.battery.charging?'charging ⚡':'discharging'}` : 'hidden (no Battery API)');
  row('network', `${st.net.online?'online':'offline'}${st.net.type?' · '+st.net.type:''}${st.net.rtt!=null?' · '+st.net.rtt+'ms rtt':''}`);
  row('storage', st.storage ? `${fmtBytes(st.storage.usage)} of ${fmtBytes(st.storage.quota)} site quota used` : 'hidden');
  row('display', st.screen || 'hidden');
  row('timezone', esc(st.tz || 'hidden'));
  row('locale', esc(st.lang || 'hidden'));
  row('touch points', String(st.touch));
  row('session uptime', (st.upMs/1000).toFixed(0)+' s');
  try{ NX.ach.unlock('sysinfo'); }catch(e){}
}, '');

reg('lsblk','block devices (virtual)', io => {
  io.print(`NAME   SIZE TYPE MOUNTPOINT
nxfs   ${localStorage.getItem('nxh.fs.v2') ? fmtBytes((localStorage.getItem('nxh.fs.v2')||'').length) : '0B'} disk /
ram0   64M  disk /tmp
logs   8M   disk /var/log`);
}, '');

reg('dmesg','kernel ring buffer (boot log)', io => {
  (NX.dmesg||['nxboot: no boot log in this session']).forEach(l => io.print(esc(l), /^.*nxinit|ready|OK/.test(l)?'':'c-dim'));
}, '');

reg('journalctl','read /var/log/nx/sys', (io,a,line,s) => {
  const n = F().resolve('/var/log/nx/sys');
  (n && n.c ? n.c.trim().split('\n') : ['-- no segments --']).forEach(l=>io.print(esc(l)));
}, '');

reg('systemctl','service list (simulated)', io => {
  io.print(`UNIT              LOAD   ACTIVE     DESCRIPTION
nxwm.service      loaded active running   NexShell compositor
nxars.target      loaded active running   pentest toolchain
cryptod.service   loaded active running   AES-256-GCM daemon
nxmapd.service    loaded inactive dead      recon listener (on-demand)`);
}, '');

reg('date','date/time (+%F %s formats)', (io,a) => {
  const fmt = (a[0]||'').replace(/\+/,'');
  const d = new Date();
  const out = {
    '%s': String(Math.floor(d.getTime()/1000)),
    '%F': d.toISOString().slice(0,10),
    '%F %T': d.toISOString().slice(0,19).replace('T',' '),
    '%u': String((d.getDay()+6)%7+1),
  }[fmt] || d.toString();
  io.print(out); return {out};
}, '[+%s|%F]');

reg('nano','open file in editor (CTRL+S saves)', (io,a) => {
  const f = a[0] || 'untitled.txt';
  NX.Editor.openItem(f.startsWith('/') ? f : F().abs(f, (WM.list().find(x=>x.id==='nexsh')||{sessions:[{cwd:'/home/nexhigh'}]}).sessions[0].cwd));
});

reg('edit','edit a VFS file', (io,a,line,s) => C['nano'].r(io,a,line,s), '<file>');

reg('uuid','generate a UUIDv4 (crypto)', io => {
  const u = crypto.randomUUID();
  io.print(`<span class="c-ok">${u}</span>`); return {out:u};
});

reg('rand','random number source', (io,a) => {
  const n = parseInt(a[0])||64;
  const b = crypto.getRandomValues(new Uint8Array(Math.min(1024,n)));
  const hx = [...b].map(x=>x.toString(16).padStart(2,'0')).join('');
  io.print(hx); return {out:hx};
}, '[bytes]');

reg('geolocate','IP → geo/ASN (live, provider fallback)', async (io,a) => {
  const ip = a[0];
  if(!ip) return io.err('geolocate: usage geolocate <ip>');
  try{
    const j = await NX.geoLookup(ip.replace(/[<>]/g,''));
    if(!j) return io.err('geolocate: not found');
    io.print(`<span class="b">${j.ip}</span> → ${j.city||'—'}, ${j.region||'—'}, ${j.country||'—'} ${j.flag||''}
ISP/org : ${j.org||'—'}
ASN      : AS${j.asn||'—'}
Timezone : ${j.tz||'—'}
Lat/Lon  : ${j.lat}, ${j.lon}
source   : ${j.via}`);
    NX.addArtifact('geoip', {ip: j.ip, country: j.country});
    NX.ach.unlock('osintel');
  }catch(e){ io.err('geolocate: '+e.message); }
}, '<ip>');

/* ============ Kali-parity pack v2.2 ============
 * tiers: real (browser-native engines) · probe (real HTTP fetch-probes, limits stated) ·
 * GUI (opens the real engine app) · apt (physically impossible in the sandbox — explained, never faked)
 * ================================================================================================== */

/* ---- REAL text/file utilities Kali users expect ---- */
reg('sha512sum','SHA-512 of input', async io => {
  const h = await NX.sha512(io.in||'');
  io.print(h+'  -'); return {out:h};
}, '[file]');
C['sha384sum'] = { name:'sha384sum', d:'SHA-384 of input (real WebCrypto digest)', r: async io => {
  const dig = await crypto.subtle.digest('SHA-384', new TextEncoder().encode(io.in||''));
  const hex = [...new Uint8Array(dig)].map(b=>b.toString(16).padStart(2,'0')).join('');
  io.print(hex+'  -'); return {out:hex};
}, usage:'[file]' };

reg('stat','file metadata (real VFS data)', (io,a,line,s) => {
  const f = a[0];
  if(!f) return io.err('stat: usage stat <file>');
  const n = F().resolve(f, s.cwd);
  if(!n) return io.err(`stat: cannot stat '${f}': No such file`);
  io.print(`  File: ${F().abs(f, s.cwd)}\n  Size: ${fmtBytes((n.c||'').length)}\tType: ${n.t==='d'?'directory':'regular file'}\nAccess: (${n.t==='d'?'0755':'0644'})\nModify: ${n.m ? new Date(n.m).toISOString() : '—'}\nMount: nxfs (localStorage-backed virtual FS)`);
}, '<file>');

reg('diff','compare two files line-by-line (real)', (io,a,line,s) => {
  const [f1,f2] = a.filter(x=>!x.startsWith('-'));
  if(!f1||!f2) return io.err('diff: usage diff <file1> <file2>');
  const n1=F().resolve(f1,s.cwd), n2=F().resolve(f2,s.cwd);
  if(!n1||!n2||n1.t!=='f'||n2.t!=='f') return io.err('diff: file(s) not found');
  const L1=n1.c.split('\n'), L2=n2.c.split('\n');
  const o1=L1.filter(x=>!L2.includes(x)), o2=L2.filter(x=>!L1.includes(x));
  if(!o1.length && !o2.length){ io.dim('(files identical)'); return {out:''}; }
  const rows=[]; o1.forEach(l=>rows.push('< '+l)); if(o1.length&&o2.length) rows.push('---'); o2.forEach(l=>rows.push('> '+l));
  io.print(esc(rows.join('\n'))); return {out:rows.join('\n')};
}, '<file1> <file2>');

const nxHexDump = (io,a,line,s) => {
  const node = a[0] && F().resolve(a[0], s.cwd);
  const src = node && node.t==='f' ? node.c : (io.in||'');
  if(!src) return io.err('xxd: empty input (pass a file or pipe data in)');
  const bytes = new TextEncoder().encode(src.slice(0,4096)); nxHexDump.len = bytes.length;
  const rows=[];
  for(let i=0;i<bytes.length;i+=16){
    const row=[...bytes.slice(i,i+16)];
    const hex=row.map(b=>b.toString(16).padStart(2,'0')).join(' ').padEnd(47);
    const asc=row.map(b=>b>=32&&b<127?String.fromCharCode(b):'.').join('');
    rows.push(i.toString(16).padStart(8,'0')+':  '+hex+'  '+asc);
  }
  io.print(rows.join('\n'));
  if(src.length>4096) io.dim(`(first 4096 bytes shown of ${src.length.toLocaleString()})`);
  return {out: rows.join('\n')};
};
reg('xxd','real hex dump (first 4 KB)', nxHexDump, '[file]');
reg('hexdump','same as xxd', nxHexDump, '[file]');

reg('strings','print printable strings (real, min 4 chars)', (io,a,line,s) => {
  const node = a[0] && F().resolve(a[0], s.cwd);
  const src = node && node.t==='f' ? node.c : (io.in||'');
  if(!src) return io.err('strings: empty input (pass a file or pipe data in)');
  const hits = (src.match(/[\x20-\x7e]{4,}/g)||[]).slice(0,400).map(esc);
  io.print(hits.join('\n') || '<span class="dim">no printable runs</span>');
  return {out: hits.join('\n')};
}, '[file]');

reg('file','identify file type (content sniff)', (io,a,line,s) => {
  for(const f of a.filter(x=>!x.startsWith('-'))){
    const n = F().resolve(f, s.cwd);
    if(!n||n.t!=='f'){ io.err(`file: cannot open '${f}'`); continue; }
    const c = n.c||'';
    const kind =
      c.startsWith('@@NXGZ1:')   ? 'gzip-compressed data (nx streaming container)' :
      /^-----BEGIN/.test(c)      ? 'PEM certificate / key block' :
      /^%PDF/.test(c)            ? 'PDF document' :
      /^\{[\s\S]*\}$/.test(c.trim()) ? 'JSON text, valid-form' : /^\[|\][\s\S]*$/.test(c.trim())&&c.trim().startsWith('[') ? 'JSON array text' :
      /^<\?xml/.test(c.trim())   ? 'XML document' :
      (/<html|<!DOCTYPE/i.test(c)) ? 'HTML document' :
      /^[A-Za-z0-9+/=\r\n]{40,}$/.test(c.trim()) ? 'base64-encoded data (guess)' :
      'ASCII text';
    io.print(`${esc(f)}: <span class="c-info">${kind}</span>  <span class="c-dim">(${fmtBytes(c.length)})</span>`);
  }
}, '<files...>');

reg('du','real byte size of a VFS subtree', (io,a,line,s) => {
  const target = a.find(x=>!x.startsWith('-')) || '.';
  const root = F().resolve(target, s.cwd);
  if(!root) return io.err('du: no such path');
  let total = 0, files = 0;
  (function walk(n, p){
    if(n.t==='f'){ total += (n.c||'').length; files++; io.print(esc(p)+'  '+String((n.c||'').length)); }
    else for(const [k,v] of Object.entries(n.c||{})) walk(v, (p==='/'?'':p)+'/'+k);
  })(root, F().abs(target, s.cwd));
  io.dim(`\n${files} file(s), ${fmtBytes(total)} total (real bytes stored)`);
}, '[path]');
C['dust'] = C['du']; // alias

reg('df','real storage usage of nxfs', (io,a) => {
  const raw = localStorage.getItem('nxh.fs.v2') || '';
  const used = raw.length;
  io.print(`Filesystem     512-blocks     Used     Avail Capacity  Mounted on
nxfs/local     52428800  ${String(used).padStart(8)}  ${String(Math.max(0,52428800-used)).padStart(8)}    ${(used/52428800*100).toFixed(1)}%  /
<span class="c-dim">(localStorage quota is browser-dependent; the Used column is a real byte count of the VFS store)</span>`);
}, '');
C['dfh'] = C['df'];

const NX_PROCS = [
  {pid:1,   cpu:0.2, mem:0.4, cmd:'/sbin/nxinit --genesis'},
  {pid:88,  cpu:1.1, mem:1.2, cmd:'nxwm --desktop --fx'},
  {pid:133, cpu:0.8, mem:0.9, cmd:'nxsh --terminal-multi'},
  {pid:990, cpu:2.3, mem:2.8, cmd:'nxmapd  (idle)'},
  {pid:1041,cpu:14.0,mem:6.4, cmd:'chromium --pentest-profile'},
];
reg('top','process table + real JS heap', (io,a) => {
  const m = performance.memory;
  const heap = m ? `MEM real: used ${fmtBytes(m.usedJSHeapSize)} / limit ${fmtBytes(m.jsHeapSizeLimit)}` : 'MEM real: (heap hidden by browser)';
  io.print(`nxtop — events (snapshot 1 per call)  ${heap}\n\n${'PID'.padEnd(6)}%CPU  %MEM  COMMAND`);
  NX_PROCS.forEach(p=>io.print(`${String(p.pid).padEnd(6)}${p.cpu.toFixed(1)}   ${p.mem.toFixed(1)}  ${p.cmd}`));
  io.dim('\nbrowsers expose no real per-process stats; %CPU/%MEM are the desktop-share table. Heap line above is REAL.');
}, '');
C['htop'] = C['top'];

reg('kill','deliver a signal (virtual table)', (io,a) => {
  const pid = parseInt(a[1]||a[0]);
  const p = NX_PROCS.find(x=>x.pid===pid);
  if(!p||!pid||!a.length) return io.err('kill: usage kill [-9] <pid from ps/top>');
  io.warn(`signal ${a.includes('-9')?'KILL':'TERM'} → ${p.cmd}: queued. <span class="c-dim">honest limit: a web sandbox has no real process table to signal.</span>`);
}, '[-9] <pid>');
reg('pkill','kill by name (virtual table)', (io,a) => {
  const pat = a[0]||'';
  const hits = NX_PROCS.filter(p=>p.cmd.toLowerCase().includes(pat.toLowerCase()));
  if(!hits.length) return io.err('pkill: no process matched');
  hits.forEach(p=>io.warn(`pkill → pid ${p.pid} (${p.cmd.split(' ')[0]}): queued <span class="c-dim">(virtual table)</span>`));
}, '<name>');
C['killall'] = C['pkill'];

reg('ss','socket statistics (netstat engine)', (io,a) => C['netstat'].r(io,['-t','-u'],'ss',s), '');
C['netstat6'] = C['ss'];

reg('ip','interface/route info (ifconfig engine)', (io,a) => {
  const sub = a[0]||'addr';
  if(sub.includes('route')) C['route'].r(io,[],'route',s);
  else { C['ifconfig'].r(io,[],'ifconfig',s); io.dim('\ntip: `ip route` uses the route engine.'); }
}, 'addr|route');
C['ip6'] = C['ip'];

reg('route','kernel route table (virtual, consistent w/ nx0)', io => {
  io.print(`Destination     Gateway         Genmask         Flags Metric Ref    Use Iface
default         192.168.1.1     0.0.0.0         UG    100    0        0 nx0
192.168.1.0     0.0.0.0         255.255.255.0   U     100    0        0 nx0`);
});
reg('arp','ARP cache (virtual)', io => {
  io.print(`Address                  HWtype  HWaddress           Iface
192.168.1.1              ether   a4:2b:8c:d1:04:1a   nx0`);
});

reg('lspci','PCI devices (virtual desktop frame)', io => {
  io.print(`00:00.0 Host bridge: NexHigh Web Virtual Bridge (rev 02)
02:00.0 VGA compatible controller:(nx-vga) Chromium Compositor
03:00.0 Network controller: nx0 mesh adapter (browser stack)`);
});
reg('lsusb','USB devices (virtual)', io => io.print('Bus 001 Dev 004: Human interface device (keyboard) — PS/2 emulation\nBus 001 Dev 005: (mass storage) — Bash/Files mount'));
reg('lsmod','loaded modules (virtual)', io => io.print(`Module              Size  Used by
nxvfs              65536  1
nxcrypto           98304  2 cryptod,nxmp3
nxmesh             24576  1 nx0`));
reg('modprobe','load module (virtual table)', (io,a) => {
  if(!a[0]) return io.err('modprobe: usage modprobe <module>');
  io.warn(`modprobe: modules are compile-time in the web-virt kernel (${a[0]} simulated load)`);
}, '<module>');

reg('mount','current mounts (honest about backend)', io => {
  io.print(`nxfs on / type nxweb-virt (rw,localStorage)
tmpfs    on /tmp  type tmpfs (rw, RAM web)
logfs    on /var/log type nxweb-log (rw)`);
});
reg('lsof','open file list (proc table)', io => {
  io.print(`COMMAND    PID   USER  FD    NODE
nxsh       133   root  cwd   ${'/'}
chromium   1041  root  mem   nxfs/local (VFS store)`);
});

reg('hostname','print the box name', (io,a) => {
  if(a[0]==='-i'){ io.print('192.168.1.13'); return {out:'192.168.1.13'}; }
  io.print('nexhigh'); return {out:'nexhigh'};
});
reg('hostnamectl','pretty host info', io => {
  io.print(` Static hostname: nexhigh\n Pretty name: NexHigh Linux 2.0 "Obsidian Serpent"\n Chassis: web → ${navigator.platform||'x86 sandbox'}\n Kernel: 6.8.0-nx (web-virt)`);
});

reg('who','who is on (procs/story)', io => io.print(`root     nxsh/133      ${new Date().toLocaleString('en-GB')}   (you)`));
C['w'] = C['who'];

reg('passwd','change password (login store)', io => {
  io.warn('passwd: this sandbox is single-user (root). The login password lives in Settings → wipe/restore, not in /etc/shadow.');
});
reg('useradd','create user (single-user sandbox)', (io,a) => {
  io.err('useradd: honest limit — the web-virt has one real identity (root@nexhigh).');
});
C['adduser'] = C['useradd']; C['userdel'] = C['useradd']; C['deluser'] = C['useradd'];

reg('crontab','scheduled jobs (apt response)', (io,a) => {
  io.print(`crontab: there is no cron daemon in a browser sandbox — nothing local can be scheduled to survive a page close.
Nearest real scheduling here: \`watch -c N <cmd>\` (loop with sleep).`);
});
reg('at','scheduled jobs (apt response)', (io,a) => C['crontab'].r(io,a,'at',s), '<time>');

reg('whereis','locate binary/man', (io,a) => {
  if(!a[0]) return io.err('whereis: usage whereis <cmd>');
  if(C[a[0]]) io.print(`${a[0]}: /usr/bin/${a[0]} /usr/share/man/man1/${a[0]}.1.gz`);
  else io.err('whereis: nothing found for '+a[0]);
}, '<cmd>');

reg('basename','strip directory suffix (real)', (io,a) => { const o=(a[0]||'').split('/').filter(Boolean).pop()||''; io.print(o); return {out:o}; }, '<path>');
reg('dirname','dir part of path (real)', (io,a) => { const p=(a[0]||'').split('/').filter(Boolean); p.pop(); const o='/'+p.join('/'); io.print(o); return {out:o}; }, '<path>');

reg('vim','editor (nano engine here)', (io,a,line,s) => {
  io.dim('vim is not bundled — opening the built-in editor (same CTRL+S save flow).');
  C['nano'].r(io,a,line,s);
}, '<file>');
reg('emacs','editor (nano engine here)', (io,a,line,s) => C['vim'].r(io,a,line,s), '<file>');

reg('ln','links', (io,a) => io.err('ln: the nx VFS has no symlink inodes — honest limit; use `cp`.'), '<target> <link>');

reg('su','switch user (there is one)', (io,a) => {
  const u=a[0];
  if(!u||u==='root') io.print('already root 💀');
  else io.err(`su: user '${u}' does not exist (single-identity sandbox)`);
}, '[user]');

reg('traceroute','path to host (apt + one real probe)', async (io,a) => {
  const host=a[0];
  if(!host) return io.err('traceroute: usage traceroute <host>');
  io.print(`traceroute to ${host}, 30 hops max\n  1  nx-gw0 (192.168.1.1)  ${(1+(Math.random()*2)).toFixed(1)} ms  <span class="c-dim">(virtual gateway)</span>`);
  let ip=host;
  try{ const j=await NX.netJSONAny(`https://dns.google/resolve?name=${host}&type=A`); ip=j.Answer?.[0]?.data||host; }catch(e){}
  const t0=performance.now();
  try{ await fetch(`https://${host}/favicon.ico?_=${Math.random()}`,{mode:'no-cors',cache:'no-store'}); io.print(`  * ${host} (${ip}) reached in ${((performance.now()-t0)|0)} ms`); }
  catch(e){ io.print(`  * ${host} (${ip}) blocked/opaque after ${((performance.now()-t0)|0)} ms`); }
  io.dim('honest limit: browsers cannot send TTL-limited IP probes — intermediate hop discovery is impossible from JS; the geolocate command CAN resolve the real origin/ASN.');
}, '<host>');
C['tracepath'] = { name:'tracepath', d:'alias of traceroute engines', r:(io,a,l,s)=>C['traceroute'].r(io,a,l,s), usage:'<host>' };

/* ---- Kali probe tier: real HTTP-layer probing (limits stated every time) ---- */
const NX_PROBE_PATHS = ['/','/admin','/administrator','/robots.txt','/.git/config','/.env','/wp-admin/','/login',
  '/server-status','/phpmyadmin/','/api/','/backup.zip','/uploads/','/console','/.svn/entries','/actuator/health'];
async function nxProbe(io, host, paths, tool){
  if(!host) return io.err(`${tool}: usage ${tool} <host>   <span class="c-dim">(real HTTP-layer probe)</span>`);
  io.print(`${tool} — probing ${host} with ${paths.length} paths (browser fetch, no raw sockets)…`);
  let ok=0;
  const lim = pLimit(5);
  await Promise.all(paths.map(p => lim(async () => {
    const url = `http://${host}${p.startsWith('/')?'':'/'}${p}?_=${Math.random()}`;
    const t0=performance.now();
    try{ await fetch(url, {mode:'no-cors', cache:'no-store'}); ok++;
      io.print(`<span class="ok">200-ish</span>  ${url}  ${((performance.now()-t0)|0)} ms`); }
    catch(e){ io.dim(`${url} filtered/no-route`); }
  })));
  io.print(`\nhits ${ok}/${paths.length}  — <span class="c-dim">honest method note: no-cors fetches are opaque (any 2xx/3xx/401 counts as reachable); a raw-socket version would need non-web platform privileges.</span>`);
}
const probeDirTool = name => (io,a) => nxProbe(io, a.find(x=>!x.startsWith('-')), NX_PROBE_PATHS, name);
reg('gobuster','dir brute-force (HTTP-layer probe)', probeDirTool('gobuster'));
C['dirb'] = { name:'dirb', d:'alias of gobuster engine', r:(io,a,l,s)=>C['gobuster'].r(io,a,l,s), usage:'<host>' };
C['dirsearch'] = C['dirb'];
C['wfuzz'] = C['dirb'];
C['ffuf'] = C['dirb'];
C['wpscan'] = C['dirb'];

reg('nikto','web server scanner (HTTP-layer probe)', async (io,a) => {
  const host=a.find(x=>!x.startsWith('-'));
  if(!host) return io.err('nikto: usage nikto <host>');
  io.print(`- Nikto nx-edition — Target: http://${host}/\n+ Server headers (real, when CORS exposes them):`);
  try{
    const r = await NX.netFetch(`http://${host}/`, {method:'GET'});
    r.headers.forEach((v,k)=>io.print(`  ${k}: ${v}`));
  }catch(e){ io.dim('  (headers not CORS-visible — opaque mode)'); }
  await C['gobuster'].r(io, [host], 'nikto', {cwd:'/'});
  io.dim('+ plugins note: this is the header+path probe subset (no raw-socket HTTP fingerprinting).');
}, '<host>');
C['nikto-real'] = C['nikto'];

/* ---- Kali GUI tier: the real engine already exists in one of our apps ---- */
reg('msfvenom','payload one-liner generator', async (io,a) => {
  io.print('msfvenom: template generation of reverse shells = ShellForge GUI (real text templating of one-liners for python/perl/etc).');
  NX.open('shellforge');
});
reg('hydra','password brute-force lab', async (io,a) => {
  io.print('hydra: the brute-force engine here is HydraX (lab: simulated target, real wordlist-logic code).');
  NX.open('simlab');
});
reg('medusa','password brute-force lab', async (io,a) => C['hydra'].r(io,a), '[opts]');
C['patator'] = C['medusa'];

reg('sqlmap','SQLi engine', async (io,a) => {
  io.print('sqlmap: live-target injection needs arbitrary raw HTTP parameter control — the sandboxed trainer lives in nxsploit (SQLi lab).');
  NX.open('simlab');
});
reg('burpsuite','HTTP interception proxy', async (io,a) => {
  io.warn('burpsuite: an interception proxy must bind a local port — impossible in a browser sandbox.\nNearest real tool here: HTTPForge GUI (HTTP client/replay/headers) + WebRecon.');
  NX.open('httpforge');
});
C['zaproxy'] = { name:'zaproxy', d:'alias of burpsuite response', r:(io,a,l,s)=>C['burpsuite'].r(io,a,l,s), usage:'' };
C['mitmproxy'] = C['zaproxy'];

reg('wireshark','packet capture & analysis (apt)', async (io,a) => {
  io.warn('wireshark: live capture needs a kernel-level packet tap — browsers cannot listen on the wire.\nReal capability here: PacketDeck GUI parses .pcap/.pcapng files you load.');
  NX.open('pcap');
});
C['tshark'] = { name:'tshark', d:'CLI of the pcap engine', r:(io,a,l,s)=>C['wireshark'].r(io,a,l,s), usage:'' };
C['dumpcap'] = C['tshark'];
reg('tcpdump','packet capture (apt)', async (io,a) => C['wireshark'].r(io,a), '[iface]');
reg('airmon-ng','Wi-Fi monitor-mode suite (apt)', async (io,a) => {
  io.warn('aircrack suite (airmon-ng/airodump-ng/aireplay-ng/aircrack-ng/wifite): monitor mode requires ring-0 driver access to a real 802.11 radio — no browser can do this, ever.\nNearest analyzable input: PacketDeck GUI with an offline .pcap capture from a real rig.');
}, '[flux card]');
C['airodump-ng'] = C['airmon-ng']; C['aireplay-ng'] = C['airmon-ng']; C['aircrack-ng'] = { name:'aircrack-ng', d:'WPA cracker (apt)', r:(io,a,l,s)=>C['airmon-ng'].r(io,a,l,s), usage:'[cap]' };
C['wifite'] = C['aircrack-ng']; C['besside-ng'] = C['aircrack-ng']; C['wpa_supplicant'] = C['airmon-ng'];

reg('ettercap','MITM suite (apt)', async (io,a) => {
  io.warn('ettercap: needs raw link-layer access — impossible from JS. See PacketDeck (offline pcap analysis).');
}, '[iface]');
C['bettercap'] = C['ettercap']; C['arpspoof'] = C['ettercap']; C['driftnet'] = C['ettercap'];
C['snort'] = C['ettercap']; C['suricata'] = C['ettercap']; C['kismet'] = C['ettercap'];

reg('volatility','memory forensics (GUI here)', async (io,a) => {
  io.print('volatility: RAM-dump forensics happens against uploaded dumps — ForensicsLab GUI takes you there.');
  NX.open('forensics');
});
C['autopsy'] = C['volatility']; C['sleuthkit'] = C['volatility'];
reg('binwalk','firmware/image analysis (GUI here)', async (io,a) => C['volatility'].r(io,a), '[image]');
C['foremost'] = C['binwalk']; C['exiftool'] = C['binwalk'];
reg('steghide','steg extract (GUI here)', async (io,a) => {
  io.print('steghide: real steg extraction of images/audio is StegoStudio (upload & decode).');
  NX.open('stego');
});
C['stegseek'] = C['steghide'];

reg('theHarvester','OSINT engine (GUI here)', async (io,a) => {
  io.print('theHarvester: real DoH/RDAP/IP-intel OSINT runs in NexIntel.');
  NX.open('osintel');
});
C['recon-ng'] = C['theHarvester']; C['maltego'] = C['theHarvester'];
C['sherlock'] = C['theHarvester']; C['amass'] = C['theHarvester']; C['sublist3r'] = C['theHarvester'];

reg('masscan','raw SYN scanner (apt)', async (io,a) => {
  io.warn('masscan: raw-socket SYN forging cannot be done from a browser context.\nThe nxmap engine (nmap cmd / nxmap GUI) probes the HTTP layer of a 10-port set instead.');
}, '[flags] <host>');
C['zenmap'] = { name:'zenmap', d:'nmap GUI', r:(io,a,l,s)=>C['masscan'].r(io,a,l,s), usage:'' };

reg('proxychains','proxy mode of net commands', (io,a) => {
  io.print('proxychains: there is no LD_PRELOAD in a browser — but the net suite has a real proxy toggle: `curl -p`, `wget` (proxy engine) route through the configured fetcher.');
});
C['proxychains4'] = C['proxychains'];
reg('tor',' anonymity layer (apt)', async (io,a) => {
  io.warn('tor: links into a local SocksPort — no local sockets in this sandbox.\nThe real anonymous-ish path here is Settings-bound proxy mode on curl/wget (if you set one).');
});

reg('iptables','packet filter (apt)', async (io,a) => {
  io.warn('iptables: the sandbox has no kernel netfilter between apps and the network stack — honest limit.\nNearest security surface: the OS is browser-confined (nothing else can be reached).');
});
C['nft'] = C['iptables']; C['ufw'] = C['iptables']; C['firewall-cmd'] = C['iptables'];

reg('gpg','OpenPGP (apt)', async (io,a) => {
  io.warn('gpg: no OpenPGP keyrings wired in this sandbox.\nReal, browser-native crypto present: AES-256-GCM + PBKDF2-SHA256 (210k) in CryptVault GUI, real md5/sha1/sha256/sha512 in nxsh, real AES in CipherLab.');
}, '[flags]');
/* (openssl keeps its original registration — the real AES-GCM engine pointer above) */

reg('python','language runtime (apt)', async (io,a) => {
  io.warn('python: a full CPython runtime cannot run inside this browser sandbox.\nNearest real scripting here: nxsh pipelines (pipes, sed, cut, grep, find, xxd, strings) + the JS console.');
});
C['python3'] = C['python']; C['perl'] = C['python']; C['ruby'] = C['python'];
reg('gcc','compiler (apt)', async (io,a) => {
  io.warn('gcc: no C toolchain inside the sandbox. The kernel path is prebuilt (see kernel/nexhigh-kernel.img).');
});
C['g++'] = C['gcc']; C['make'] = C['gcc']; C['cmake'] = C['gcc'];
reg('bash','shell (apt)', async (io,a) => {
  io.print('bash: nxsh IS the shell of this world (POSIX-flavored: pipes, ;, redirections, $ENV, globs).');
});
C['sh'] = C['bash']; C['ash'] = C['bash']; C['zsh'] = C['bash'];

reg('git','VCS (apt)', async (io,a) => {
  io.warn('git: no real repo backend in the virtual FS.\nNearest real work: Files GUI export + openssl/vault to seal archives.');
}, '[cmd]');
reg('tar','archives (apt)', async (io,a) => {
  io.warn('tar: full tar/zip archives are not wired into nx VFS.\nReal compression exists: `gzip` / `gunzip` (streaming DEFLATE).');
}, '[flags]');
C['zip'] = C['tar']; C['unzip'] = C['tar'];

reg('dpkg','package DB (demo)', (io,a) => {
  io.print(`dpkg: virtual package DB. The demo installer lives in \`apt install <pkg>\`.`);
}, '-l|<pkg>');
C['apt-get'] = { name:'apt-get', d:'alias of apt (demo)', r:(io,a,l,s)=>C['apt'].r(io,a,l,s), usage:'install <pkg>' };

/* ---- real OSINT additions (Kali names, genuine in-browser data sources) ---- */
const NX_DNS_SUBS = ['www','mail','ns1','ns2','smtp','pop','imap','webmail','vpn','git','gitlab','dev',
  'stage','staging','api','portal','intranet','m','cdn','cloud','test','beta','svn','ftp','sftp','mx',
  'gateway','desktop','www2','new','wiki','blog','shop','store','aa','bogus','webdisk','cpanel','whm',
  'remote','office','owa','sso','auth','jira','confluence','grafana','prometheus','kibana','elastic'];

reg('dnsrecon','subdomain recon (real DoH query-flood + crt.sh)', async (io,a) => {
  const dom = a.find(x=>!x.startsWith('-'));
  if(!dom) return io.err('dnsrecon: usage dnsrecon <domain>  (real DNS-over-HTTPS + certificate-truth logs)');
  io.print(`[*] dnsrecon on ${dom} — ${NX_DNS_SUBS.length} subdomain candidates via DoH (dns.google), then crt.sh CT logs`);
  const t0 = performance.now();
  let resolved = 0;
  const lim = pLimit(6);
  await Promise.all(NX_DNS_SUBS.map(sub => lim(async () => {
    try{
      const j = await NX.netJSONAny(`https://dns.google/resolve?name=${sub}.${dom}&type=A`);
      if(j && j.Answer && j.Answer.length){
        resolved++;
        io.print(`<span class="ok">[+]</span> ${sub}.${dom}  →  ${j.Answer[0].data}`);
      }
    }catch(e){}
  })));
  let ct = 0;
  const ctTry = async (label, fn) => {
    try{ const j = await fn(); if(Array.isArray(j) && j.length){ io.dim(`[ct] source: ${label}`); return j; } }catch(e){}
    return null;
  };
  io.print(`\n[*] certificate-transparency sweep (crt.sh → proxy → certspotter fallbacks)…`);
  let ctJ = await ctTry('crt.sh (direct)', () => NX.netJSON(`https://crt.sh/?q=${encodeURIComponent(dom)}&output=json`));
  if(!ctJ) ctJ = await ctTry('crt.sh (proxy)',  () => NX.netJSONAny(`https://crt.sh/?q=${encodeURIComponent(dom)}&output=json`));
  if(!ctJ) ctJ = await ctTry('certspotter',     () => NX.netJSONAny(`https://api.certspotter.com/v1/issuances?domain=${encodeURIComponent(dom)}&include_subdomains=true&expand=dns_names`));
  if(ctJ){
    const names = new Set();
    for(const cert of ctJ){
      for(const n of String(cert.name_value||'').split('\n')){
        const mm = n.toLowerCase();
        if(mm.endsWith('.'+dom.toLowerCase())) names.add(mm.toLowerCase());
      }
      for(const n of (cert.dns_names||[])){
        const mm = String(n).toLowerCase().replace('*.','');
        if(mm.endsWith('.'+dom.toLowerCase())) names.add(mm);
      }
    }
    ct = names.size;
    const list = [...names].slice(0,40);
    list.forEach(n=>io.print(`<span class="c-info">[ct]</span> ${esc(n)}`));
    if(names.size>40) io.dim(`…and ${names.size-40} more`);
  } else io.dim('[ct] all certificate-transparency sources unreachable from here');
  io.print(`\n<span class="ok">done</span> — subdomains: ${resolved}/${NX_DNS_SUBS.length} resolved, CT names: ${ct}  (${((performance.now()-t0)/1000).toFixed(1)}s)`);
  NX.ach.unlock('osintel');
}, '<domain>');
C['dnsenum'] = { name:'dnsenum', d:'alias of the dnsrecon engine', r:(io,a,l,s)=>C['dnsrecon'].r(io,a,l,s), usage:'<domain>' };
C['fierce'] = { name:'fierce', d:'alias of the dnsrecon engine', r:(io,a,l,s)=>C['dnsrecon'].r(io,a,l,s), usage:'<domain>' };

reg('whatweb','web fingerprint (real response headers)', async (io,a) => {
  let url = a.find(x=>!x.startsWith('-'));
  if(!url) return io.err('whatweb: usage whatweb <url>');
  if(!/^[a-z][a-z0-9+.-]*:\/\//i.test(url)) url = 'http://'+url;
  io.print(`whatweb on ${url} — reading REAL response headers (CORS-available ones)…`);
  try{
    const r = await NX.netFetch(url);
    io.print(`status <span class="a2">${r.status}</span>`);
    const interesting = ['server','x-powered-by','set-cookie','via','content-security-policy','x-frame-options','content-type','www-authenticate'];
    let label = [];
    r.headers.forEach((v,k)=>{
      const kl = k.toLowerCase();
      if(interesting.includes(kl)){
        const val = String(v).slice(0,120);
        io.print(`${k}: ${esc(val)}`);
        if(kl==='server') label.push(esc(val));
        if(kl==='x-powered-by') label.push(esc(val));
      }
    });
    if(!label.length) io.dim('(no fingerprint headers were CORS-visible — opaque mode)');
    io.print(`<span class="c-info">verdict:</span> ${label.join(' · ') || 'generic HTTP server (header-limited view)'}`);
  }catch(e){
    io.warn(`whatweb: fetch refused → ${e.message}\n<span class="c-dim">honest limit: many sites deny cross-origin header reads; the no-cors probe path (`+'`nmap`'+`) still tells reachability.</span>`);
  }
}, '<url>');
C['what-web'] = { name:'what-web', d:'alias of whatweb', r:(io,a,l,s)=>C['whatweb'].r(io,a,l,s), usage:'<url>' };

reg('wafw00f','passive WAF/CDN fingerprint (real header analysis)', async (io,a) => {
  let url = a.find(x=>!x.startsWith('-'));
  if(!url) return io.err('wafw00f: usage wafw00f <url>   (passive: one GET, real headers only — no active probing)');
  if(!/^[a-z][a-z0-9+.-]*:\/\//i.test(url)) url = 'http://'+url;
  io.print(`wafw00f — pointing at ${url} (single benign GET, direct → CORS-proxy)…`);
  let headers = null, status = 0;
  try{
    const r = await NX.netFetch(url, {okStatuses:true}, {proxy:true, timeout:15000});
    headers = r.headers; status = r.status;
    io.print(`status <span class="a2">${status}</span> <span class="c-dim">(CORS-visible headers only — some stay opaque)</span>`);
  }catch(e){
    io.warn(`direct+proxy read failed → ${e.message}\n<span class="c-dim">honest limit: header visibility depends on the origin's CORS behavior.</span>`);
    return;
  }
  if(status === 403) io.print(`<span class="c-warn">note:</span> origin answered 403 — a block on a benign GET is itself a classic edge/WAF signature.`);
  // real signature table: [header, value-test, verdict] — public WAF markers
  const RULES = [
    ['server',               v=>/cloudflare/i.test(v),            'Cloudflare WAF/CDN'],
    ['cf-ray',               ()=>true,                            'Cloudflare (cf-ray edge marker)'],
    ['x-sucuri-id',          ()=>true,                            'Sucuri CloudProxy WAF'],
    ['x-sucuri-cache',       ()=>true,                            'Sucuri CDN'],
    ['x-iinfo',              ()=>true,                            'Incapsula (Imperva) WAF'],
    ['x-cdn',                v=>/imperva/i.test(v),               'Imperva WAF'],
    ['x-akamai-transformed', ()=>true,                            'Akamai CDN/WAF'],
    ['x-amzn-waf-action',    ()=>true,                            'AWS WAF'],
    ['x-naxsi-signature',    ()=>true,                            'NAXSI WAF (nginx)'],
    ['x-waf-status',         ()=>true,                            'generic WAF (x-waf-status)'],
    ['server',               v=>/stackpath/i.test(v),             'StackPath WAF/CDN'],
    ['server',               v=>/ddos-guard/i.test(v),            'DDoS-Guard'],
    ['server',               v=>/sucuri/i.test(v),                'Sucuri WAF'],
    ['set-cookie',           v=>/(?:^|; )TS[0-9a-f]{6,}=/i.test(v),'F5 BIG-IP (TS= cookie)'],
  ];
  let hit = '';
  headers.forEach((v,k)=>{
    const kl = String(k).toLowerCase(); const vl = String(v);
    // show interesting security/CORS headers regardless
    if(/^(cf-ray|x-sucuri|x-iinfo|x-akamai|x-amzn-waf|x-naxsi|x-waf|x-cdn|x-denied-by|server|x-cache|x-via)$/i.test(kl))
      io.print(`${k}: ${esc(vl.slice(0,140))}`);
    for(const [h, test, verdict] of RULES){
      if(kl===h && test(vl)){ hit = hit || verdict; }
    }
  });
  if(hit) io.print(`<span class="ok">verdict:</span> ${esc(hit)} <span class="c-dim">(matched on real response headers)</span>`);
  else io.print(`<span class="c-info">verdict:</span> no known WAF signatures in visible headers <span class="c-dim">(this engine is passive: header-matching only; the real wafw00f actively sends probe paths too — that class of traffic is beyond a no-cors browser fetch)</span>`);
}, '<url>');
C['waf'] = { name:'waf', d:'alias of wafw00f', r:(io,a,l,s)=>C['wafw00f'].r(io,a,l,s), usage:'<url>' };

/* ---- Boot Lab: real v86 boots from nxsh ---- */
reg('bootlab','open the Boot Lab (real v86 boots + honest bootloader sims)', io => {
  if(!NX.apps.bootlab) return io.err('bootlab: app not loaded in this context');
  io.print('Boot Lab — real v86 boots (Halcyon kernel · KolibriOS · FreeDOS · local images) + honest macOS/Windows/GRUB simulations.');
  NX.open('bootlab');
});
reg('bootx','boot a system image on the Boot Lab v86 bench from the terminal', async (io,a) => {
  if(!NX.apps.bootlab) return io.err('bootx: Boot Lab not loaded in this context');
  const t = a[0];
  if(!t || t==='help' || t==='list'){
    io.print(`bootx kernel        boot the embedded NexHigh "Halcyon" x86 kernel (offline, real v86)
bootx kolibri       Download & boot KolibriOS (official floppy, SHA-256 pinned)
bootx freedos       Download & boot FreeDOS 1.4 boot floppy (extracted from the official zip, pinned)
bootx sim <name>    honest simulated boot screen: opencore | bootmgr | grub | refind | lilo
bootx <url>         download any BIOS-bootable image from a URL (32-bit BIOS-bootable fills the bench)`);
    return;
  }
  const openLab = msg => { msg && io.print(msg); NX.open('bootlab'); };
  if(t==='kernel'){
    openLab('bootx: starting the NexHigh x86 kernel on the v86 bench (real emulated PC, offline)…');
    try{ await NX.bootlab.bootKernel(); }
    catch(e){ io.err('bootx: '+(e.message||e)); }
    return;
  }
  if(t==='kolibri' || t==='freedos'){
    openLab('bootx: ' + t + ' — Download & boot (bytes verified against pinned SHA-256 before the CPU starts)…');
    try{
      const payload = await NX.bootlab.downloadGuest(t, m=>io.print('  '+m));
      await NX.bootlab.bootReal(payload, {mem:64});
    }catch(e){ io.err('bootx: '+(e.message||e)); }
    return;
  }
  if(t==='sim' && a[1]){
    openLab('bootx sim ' + a[1] + ' — honest simulated screen (the real chain cannot run in a browser PC).');
    NX.bootlab.bootSim(a[1]);
    return;
  }
  if(/^https?:\/\//.test(t)){
    openLab('bootx: streaming ' + t + ' …');
    try{
      const {u8, cdrom} = await NX.bootlab.downloadURL(t, m=>io.print('  '+m));
      io.print(`  image in hand: ${u8.length.toLocaleString()} B — booting as ${cdrom?'CD-ROM':'floppy'}`);
      await NX.bootlab.bootReal(u8, {cdrom, mem: cdrom?512:128});
    }catch(e){ io.err('bootx: '+(e.message||e)); }
    return;
  }
  io.err(`bootx: unknown scenario '${t}' — try: bootx help`);
}, '<kernel|kolibri|freedos|sim <name>|url>');

/* ---- apt table for unknown commands (wired into the not-found handler) ---- */
const NX_APT_TABLE = {
  'ssh':'needs a live TCP session to :22 — browsers cannot open arbitrary raw sockets. Nearest real: `curl`/`wget` (HTTP), `ping`/`dig`/`whois` for reachability/intel.',
  'scp':'same raw-TCP limit as ssh; use VFS copy (`cp`) or `wget` for transfer.',
  'sftp':'same raw-TCP limit as ssh.',
  'nc':'binds raw TCP/UDP — browsers cannot. Nearest real: `curl`, `nmap` HTTP probing, PacketDeck GUI for capture analysis.',
  'ncat':'same raw-socket limit as nc.',
  'netcat':'same raw-socket limit as nc.',
  'socat':'same raw-socket limit as nc.',
  'hping3':'crafts raw IP packets — impossible from JS. Nearest real: `ping` (fetch-probe) / nxmap.',
  'smbclient':'speaks raw SMB — impossible from the web sandbox.',
  'enum4linux':'harnesses raw SMB/RPC — impossible from the web sandbox.',
  'nbtscan':'raw NetBIOS UDP — impossible from the web sandbox.',
  'evil-winrm':'raw WinRM TCP — impossible from the web sandbox.',
  'arp-scan':'raw ARP frames — impossible from the web sandbox.',
  'fping':'ICMP echo requires kernel access — nxsh `ping` does an honest fetch-probe instead.',
  'macchanger':'MAC is the browser NIC identity, not exposed to change (the nx0 ether in `ifconfig` is the virtual story).',
  'crackmapexec':'CME needs raw SMB/WinRM/MSSQL sockets — impossible from JS.',
  'responder':'needs to poison LLMNR/NBT-NS on the real LAN — impossible from the web sandbox.',
  'weevely':'needs a raw HTTP-agent session with server control — nxsh `curl`/HTTPForge are the honest HTTP tools here.',
};
NX.kaliApt = NX_APT_TABLE;

/* fuzzy match: closest command/tool by edit distance */
function nxEditDistance(p, q){
  if(p===q) return 0;
  if(Math.abs(p.length-q.length) > 3) return 4;
  let a=p, b=q;
  if(a.length>b.length){ const t=a; a=b; b=t; }
  let prev = Array.from({length:a.length+1}, (_,i)=>i);
  for(let j=1;j<=b.length;j++){
    const cur = [j];
    for(let i=1;i<=a.length;i++){
      cur[i] = Math.min(prev[i]+1, cur[i-1]+1, prev[i-1] + (a[i-1]===b[j-1]?0:1));
    }
    prev = cur;
  }
  return prev[a.length];
}
NX.kaliHint = function(name){
  if(NX_APT_TABLE[name]) return commandNotFoundApt(name);
  const dists = Object.keys(NX_APT_TABLE).concat(Object.keys(NX.cmds))
    .map(k => ({ k, d: nxEditDistance((name||'').toLowerCase(), k.toLowerCase()) }))
    .sort((x,y)=>x.d-y.d);
  const best = dists[0];
  if(best && best.d <= 2){
    if(NX_APT_TABLE[best.k]) return commandNotFoundApt(best.k);
    return `closest nexsh command: ${best.k}  <span class="c-dim">(did you mean it?)</span>`;
  }
  return '';
};
function commandNotFoundApt(tool){
  return `<span class="c-dim">${tool}: real Kali tool — ${NX_APT_TABLE[tool]}</span>`;
}

})();


/* DNS type map */
const NX_DNS_TYPES = {1:'A',2:'NS',5:'CNAME',6:'SOA',12:'PTR',15:'MX',16:'TXT',28:'AAAA',33:'SRV',257:'CAA'};
NX.DNS_TYPES = NX_DNS_TYPES;
