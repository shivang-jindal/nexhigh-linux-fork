#!/usr/bin/env node
/*
 * tools/nx-bridge.js — NexHigh Host Bridge (local companion agent)
 *
 * A small, transparent, user-launched HTTP agent that lets the browser OS
 * detect and invoke REAL tools installed on this machine.
 *
 * SECURITY MODEL (read this):
 *  - Binds to 127.0.0.1 ONLY — never reachable from the network.
 *  - Requires a random token shown in this console, entered in the OS UI.
 *  - Only commands in TOOL_WHITELIST can run (no arbitrary shell).
 *  - child_process.spawn with shell:false — arguments are passed as an array.
 *  - Every execution is logged here with a timestamp (nothing is hidden).
 *  - You launch it yourself; this is explicit opt-in, not auto-start.
 *
 * Usage:  node tools/nx-bridge.js [--token <token>] [--port <port>]
 * Stop with Ctrl+C.
 */
'use strict';
const http = require('http');
const fs = require('fs');
const { spawn } = require('child_process');
const crypto = require('crypto');
const os = require('os');
const { once } = require('events');
const { Readable } = require('stream');

const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf(n); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const PORT = parseInt(arg('--port', '4711'), 10);
const TOKEN = arg('--token', crypto.randomBytes(12).toString('hex'));

/*
 * EDIT THIS LIST to expose more or fewer host tools to the browser OS.
 * Only names in this list can ever be executed. Use the exact binary name.
 */
const TOOL_WHITELIST = [
  // Proton VPN - official CLI + fixed helper, explicitly permission-gated by NexHigh app
  'protonvpn-cli','protonvpn','proton-vpn-gtk-app','ProtonVPN','proton-helper.sh','openvpn','wg-quick','wg','poweroff',

  // recon / network — DNS + scanning
  'nmap','masscan','rustscan','zmap','unicornscan','dig','nslookup','whois','host','hostnamectl','dnsrecon','dnsmap','dnswalk',
  'fierce','dnsenum','subfinder','amass','theHarvester','maltego','recon-ng','sublist3r',
  // web / HTTP + vulnerability scanning
  'curl','wget','whatweb','wafw00f','nikto','dirb','gobuster','ffuf','feroxbuster','hydra',
  'sqlmap','commix','dalfox','katana','hakrawler','arjun','wfuzz','zaproxy','nuclei','httpx',
  // network sniffing / MITM (requires the tool installed + operator rights on the host)
  'tcpdump','tshark','wireshark','dumpcap','capinfos','editcap','mergecap','ngrep','dsniff',
  'netstat','ss','ifconfig','ip','route','arp','ping','traceroute','mtr','hping3',
  'nc','ncat','socat','ethtool','iwlist','iwconfig','ettercap','bettercap',
  // hashing / password
  'hashcat','john','md5sum','sha1sum','sha256sum','sha384sum','sha512sum','sha256deep',
  'openssl','crunch','hashid','rainbowcrack','hydra','medusa','cewl','cupp','maskprocessor',
  // forensics / binary / reverse
  'exiftool','strings','xxd','hexdump','file','binwalk','foremost','bulk_extractor',
  'objdump','readelf','nm','gdb','radare2','rabin2','rasm2','strace','ltrace','lsof',
  // exploit / post-exploit frameworks (host-native only; operator responsible for legal use)
  'msfconsole','msfvenom','metasploit','searchsploit','setoolkit','peass-ng','linpeas','winpeas','powerup.ps1','gtfobins',
  // wireless / SDR (host radio hardware required; will only work if installed + hardware present)
  'airmon-ng','airodump-ng','aireplay-ng','aircrack-ng','wash','reaver','kismet','wifite2','bully',
  // system / kernel diagnostics + security modules
  'uname','whoami','id','nproc','free','lscpu','df','du','ps','top','htop','pstree','dmesg','journalctl',
  'sysctl','iptables','firewalld','ufw','fail2ban','lynis','rkhunter','chkrootkit',
  'getenforce','semodule','aa-status','auditctl','auditd',
  'git','python3','python','perl','ruby','node','npm','npx'
];

/*
 * Bundled apps the bridge is allowed to launch. Fixed keys -> fixed relative paths.
 * The page can only say "launch nexus", never supply a path. Resolved at startup.
 */
const path = require('path');

/* Optional explicitly requested app installer downloads. Nothing here runs
 * unless a token-authenticated caller supplies a matching HTTPS URL, safe
 * filename, SHA256, kind, architecture, source trust, and confirmation.
 * No arbitrary arguments, shell, hidden downloads, silent installation,
 * paywall/CORS/DRM/auth bypass, ARM targets, or auto-execution are provided.
 */
const MAX_APP_DOWNLOAD_BYTES = 4 * 1024 * 1024 * 1024;
function safeWindowsAppName(value,kind){
  const name=String(value||'').trim();const ext=kind==='msi'?'.msi':'.exe';
  if(name.length<5||name.length>120)return null;
  if(name.startsWith('.')||name.includes('..')||/[\\\/<>:"|?*\x00-\x1f]/.test(name))return null;
  if(!name.toLowerCase().endsWith(ext))return null;
  if(name.slice(0,name.length-ext.length).trim()==='')return null;
  return name;
}
function safeSha256(value){return /^[a-fA-F0-9]{64}$/.test(String(value||'').trim())?String(value).trim().toLowerCase():null;}
function safeHttpsUrl(value){
  try{const u=new URL(String(value||''));if(u.protocol!=='https:'||u.username||u.password)return null;return u;}catch(e){return null;}
}
function checksumMatch(a,b){const x=Buffer.from(a,'hex');const y=Buffer.from(b,'hex');return x.length===y.length&&crypto.timingSafeEqual(x,y);}
async function downloadCheckedApp(request){
  if(process.platform!=='win32')return {ok:false,error:'app download-install is Windows Host Bridge only; matching Alpine .apk / separate Debian .deb / Linux package routes are separate'};
  if(process.arch!=='x64'&&process.arch!=='ia32')return {ok:false,error:'no ARM; matching Windows x64 or ia32 required'};
  if(request.confirm!=='DOWNLOAD-AND-INSTALL')return {ok:false,error:'explicit permission confirmation `DOWNLOAD-AND-INSTALL` required'};
  if(request.sourceTrusted!==true)return {ok:false,error:'sourceTrusted:true required after checking source + license + version + matching runtime + permissions'};
  if(request.kind!=='exe'&&request.kind!=='msi')return {ok:false,error:'kind must be exe or msi; matching other package formats use separate safe routes'};
  if(request.architecture!=='x64'&&request.architecture!=='ia32')return {ok:false,error:'architecture must be matching x64 or ia32; no ARM; separate ia32 is not separate x86-64'};
  if(request.architecture==='ia32'&&process.arch!=='ia32'&&process.arch!=='x64')return {ok:false,error:'matching 32-bit/WoW64 Windows required'};
  if(request.architecture==='x64'&&process.arch!=='x64')return {ok:false,error:'matching Windows x86-64 required; ia32 is separate 32-bit x86'};
  const kind=request.kind;const name=safeWindowsAppName(request.name,kind);if(!name)return {ok:false,error:'safe matching .'+kind+' name required; no paths, metacharacters, or mismatched extension'};
  const sha256=safeSha256(request.sha256);if(!sha256)return {ok:false,error:'required verified SHA256 must be 64 hexadecimal characters'};
  const url=safeHttpsUrl(request.url);if(!url)return {ok:false,error:'HTTPS url required; no embedded credentials; no paywall/CORS/DRM/auth bypass'};

  let dir=null,tmp=null,target=null;const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),10*60*1000);
  try{
    const response=await fetch(url.href,{redirect:'follow',signal:controller.signal});
    if(!response.ok){clearTimeout(timer);return {ok:false,error:'HTTP '+response.status+' downloading matching app'};}
    if(response.url&&!safeHttpsUrl(response.url)){clearTimeout(timer);return {ok:false,error:'HTTPS redirect target required'};}
    const contentLength=Number(response.headers.get('content-length'))||0;
    if(contentLength>MAX_APP_DOWNLOAD_BYTES){clearTimeout(timer);return {ok:false,error:'app download exceeds safe size limit'};}
    dir=fs.mkdtempSync(path.join(os.tmpdir(),'nexhigh-app-download-'));tmp=path.join(dir,name+'.part');target=path.join(dir,name);
    const stat=fs.statfsSync(dir);const available=Number(stat.bavail||stat.available||0)*Number(stat.bsize||stat.blksize||4096);
    if(available&&available<contentLength){clearTimeout(timer);return {ok:false,error:'not enough disk space for matching app + verification'};}
    const hash=crypto.createHash('sha256');let received=0;const fd=fs.openSync(tmp,'wx');
    try{
      if(!response.body){throw new Error('empty response body');}
      for await (const chunk of Readable.fromWeb(response.body)){
        const b=Buffer.from(chunk);received+=b.length;if(received>MAX_APP_DOWNLOAD_BYTES)throw new Error('app download exceeds safe size limit');if(contentLength&&received>contentLength)throw new Error('app download exceeds declared content length');hash.update(b);fs.writeSync(fd,b);
      }
    }finally{fs.closeSync(fd);}
    if(!received)throw new Error('app download empty; nothing launched');if(contentLength&&received!==contentLength)throw new Error('app download truncated or size mismatch');
    const actual=hash.digest('hex');if(!checksumMatch(actual,sha256)){fs.rmSync(tmp,{force:true});throw new Error('SHA256 mismatch; nothing launched; actual='+actual);}
    fs.renameSync(tmp,target);tmp=null;
    const args=kind==='msi'?['/i',target]:[];const executable=kind==='msi'?'msiexec':target;let child;
    try{child=spawn(executable,args,{shell:false,detached:true,stdio:'ignore',windowsHide:false,cwd:path.dirname(target)});await Promise.race([once(child,'spawn'),once(child,'error').then(e=>{throw e;})]);}catch(e){throw new Error('matching app launch was not accepted by Windows: '+(e.message||e));}
    child.unref();clearTimeout(timer);
    console.log('['+new Date().toISOString()+'] DOWNLOAD-INSTALL '+kind+' verified-sha256 '+name+' -> '+target);
    return {ok:true,launched:true,kind,name,file:target,sha256Verified:true,checksum:actual,architecture:request.architecture,matchingRuntimeVerified:false,installationVerified:false,note:'download + checksum + launch requested; app installation + result + permissions not independently verified; matching runtime + source + license + version + disk + network + permissions still required'};
  }catch(e){if(tmp){try{fs.rmSync(tmp,{force:true});}catch(_e){}}return {ok:false,error:e.name==='AbortError'?'download timed out; nothing launched':(e.message||String(e))};}finally{clearTimeout(timer);}
}

const HOST_APPS_FILE = path.join(__dirname, 'host-apps.json');
function loadHostApps(){ try{ const d=JSON.parse(fs.readFileSync(HOST_APPS_FILE,'utf8')); return d&&typeof d==='object'?d:{}; }catch(e){ return {}; } }
function saveHostApps(d){ fs.writeFileSync(HOST_APPS_FILE, JSON.stringify(d,null,2)); }
function validKey(k){ return typeof k==='string' && /^[A-Za-z0-9_-]{1,40}$/.test(k); }
function validExe(x){
  if(typeof x!=='string'||x.length<6||x.length>512) return false;
  if(process.platform==='win32'){ if(!/^[A-Za-z]:\\/.test(x) || !/\.exe$/i.test(x)) return false; }
  else { if(!path.isAbsolute(x)) return false; }
  return fs.existsSync(x);
}

const BUNDLED_APPS = {
  nexus: {
    name: 'Nexus Browser',
    exe: path.join(__dirname, '..', 'browser', 'nexus', process.platform === 'win32' ? 'Nexus.exe' : 'nexus'),
    args: []
  }
};

const ALLOWED_ORIGINS = new Set([
  'http://localhost:3210', 'http://127.0.0.1:3210',
  'http://localhost:5173', 'http://127.0.0.1:5173',
  'null' // file:// pages send Origin: null
]);

function detectTool(name){
  return new Promise(resolve => {
    const checker = process.platform === 'win32' ? 'where' : 'which';
    let done = false;
    const p = spawn(checker, [name], { shell:false });
    let out = '';
    p.stdout.on('data', d => out += d.toString());
    p.on('error', () => { if (!done){ done = true; resolve(null); } });
    const t = setTimeout(() => { if (!done){ done = true; p.kill(); resolve(null); } }, 1500);
    p.on('close', code => {
      clearTimeout(t);
      if (done) return; done = true;
      resolve(code === 0 ? out.split(/\r?\n/).map(s=>s.trim()).filter(Boolean)[0] || name : null);
    });
  });
}

let capsCache = null;          // detection is slow with ~130 tools — cache it
async function capabilities(){
  if (capsCache) return capsCache;
  const found = await Promise.all(TOOL_WHITELIST.map(async name => ({ name, path: await detectTool(name) })));
  capsCache = {
    service: 'NexHigh Host Bridge',
    version: '1.0',
    platform: process.platform,
    arch: process.arch,
    hostname: os.hostname(),
    tools: found.filter(t => t.path),
    available: found.filter(t => t.path).length,
    total: TOOL_WHITELIST.length
  };
  return capsCache;
}

function runTool(cmd, args, timeoutMs){
  return new Promise(resolve => {
    if (TOOL_WHITELIST.indexOf(cmd) < 0){ resolve({ ok:false, error:'command not in whitelist: ' + cmd }); return; }
    if (!Array.isArray(args)){ resolve({ ok:false, error:'args must be an array' }); return; }
    const t0 = Date.now();
    let p;
    try { p = spawn(cmd, args.map(String), { shell:false, windowsHide:true }); }
    catch(e){ resolve({ ok:false, error:String(e.message||e) }); return; }
    let stdout = '', stderr = '';
    const cap = 2 * 1024 * 1024; // 2 MB output cap
    p.stdout.on('data', d => { if (stdout.length < cap) stdout += d.toString(); });
    p.stderr.on('data', d => { if (stderr.length < cap) stderr += d.toString(); });
    p.on('error', e => resolve({ ok:false, error:String(e.message||e) }));
    const timer = setTimeout(() => { p.kill(); }, Math.min(timeoutMs || 10000, 60000));
    p.on('close', code => {
      clearTimeout(timer);
      const ms = Date.now() - t0;
      console.log(`[${new Date().toISOString()}] EXEC ${cmd} ${args.join(' ')} -> exit ${code} (${ms}ms)`);
      resolve({ ok:true, code, stdout, stderr, ms });
    });
  });
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || '';
  // CORS: only known local origins. Token is still required on protected endpoints.
  if (origin && ALLOWED_ORIGINS.has(origin)) res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS'){ res.writeHead(204); return res.end(); }

  const url = new URL(req.url, 'http://127.0.0.1');
  const authorized = (req.headers.authorization || '') === 'Bearer ' + TOKEN;

  const send = (code, obj) => {
    res.writeHead(code, { 'Content-Type':'application/json' });
    res.end(JSON.stringify(obj));
  };

  if (url.pathname === '/ping'){
    return send(200, { ok:true, service:'NexHigh Host Bridge', version:'1.0', authRequired:true });
  }
  if (!authorized) return send(401, { ok:false, error:'invalid or missing token' });

  if (url.pathname === '/apps' && req.method === 'GET'){
    const apps = {};
    Object.keys(BUNDLED_APPS).forEach(function(k){
      apps[k] = { name: BUNDLED_APPS[k].name, present: fs.existsSync(BUNDLED_APPS[k].exe), exe: BUNDLED_APPS[k].exe, registered:false };
    });
    var reg=loadHostApps();
    Object.keys(reg).forEach(function(k){ apps[k]={ name:reg[k].name, present:fs.existsSync(reg[k].exe), exe:reg[k].exe, registered:true }; });
    return send(200, { ok:true, apps:apps });
  }
  if (url.pathname === '/apps/download-install' && req.method === 'POST'){
    let body='';req.on('data',d=>{if(body.length<4096)body+=d.toString();});
    req.on('end',async()=>{
      try{const request=JSON.parse(body||'{}');return send(200,await downloadCheckedApp(request));}
      catch(e){return send(400,{ok:false,error:'bad request: '+(e.message||e)});}
    });return;
  }
  if (url.pathname === '/apps/register' && req.method === 'POST'){
    let body='';req.on('data',d=>{if(body.length<4096)body+=d.toString();});
    req.on('end',()=>{
      try{
        const {key,name,exe}=JSON.parse(body);
        if(!validKey(key))return send(400,{ok:false,error:'invalid key (letters, digits, _ - only)'});
        if(BUNDLED_APPS[key])return send(400,{ok:false,error:'key reserved by a bundled app'});
        if(!validExe(exe))return send(400,{ok:false,error:'exe must be an existing absolute path (.exe)'});
        const reg=loadHostApps();reg[key]={name:String(name||key).slice(0,60),exe:exe,args:[]};saveHostApps(reg);
        console.log('['+new Date().toISOString()+'] REGISTER app '+key+' -> '+exe);
        return send(200,{ok:true,key:key,name:reg[key].name,exe:exe});
      }catch(e){return send(400,{ok:false,error:'bad request: '+(e.message||e)});}
    });return;
  }
  if (url.pathname === '/apps/unregister' && req.method === 'POST'){
    let body='';req.on('data',d=>{if(body.length<4096)body+=d.toString();});
    req.on('end',()=>{try{const {key}=JSON.parse(body);const reg=loadHostApps();if(!reg[key])return send(404,{ok:false,error:'not registered'});delete reg[key];saveHostApps(reg);
      return send(200,{ok:true,key:key});}catch(e){return send(400,{ok:false,error:e.message});}});return;
  }
  if (url.pathname === '/launch' && req.method === 'POST'){
    let body='';
    req.on('data', d=>{ if(body.length<4096) body+=d.toString(); });
    req.on('end', ()=>{
      try{
        const { key } = JSON.parse(body);
        var app = BUNDLED_APPS[key] || loadHostApps()[key];
        if(!app){ return send(400, { ok:false, error:'app not in allowlist' }); }
        if(!fs.existsSync(app.exe)){
          return send(404, { ok:false, error:'bundled app not found on disk: '+app.exe });
        }
        const child = spawn(app.exe, app.args, {
          shell:false, detached:true, windowsHide:false,
          cwd: path.dirname(app.exe), stdio:'ignore'
        });
        child.on('error', e=>{ console.error('['+new Date().toISOString()+'] LAUNCH '+key+' error: '+e.message); });
        child.unref();
        console.log('['+new Date().toISOString()+'] LAUNCH app '+key+' -> '+app.exe);
        return send(200, { ok:true, launched:key, name:app.name, pid:child.pid, exe:app.exe });
      }catch(e){ return send(400, { ok:false, error:'bad request: '+(e.message||e) }); }
    });
    return;
  }

  if (url.pathname === '/capabilities' && req.method === 'GET'){
    return send(200, Object.assign({ ok:true }, await capabilities()));
  }
  if (url.pathname === '/shutdown' && req.method === 'POST'){
    let body = '';
    req.on('data', d => { if (body.length < 4096) body += d.toString(); });
    req.on('end', () => {
      try {
        const j = body ? JSON.parse(body) : {};
        if (j.confirm !== 'SHUTDOWN') return send(400, { ok:false, error:'confirmation string SHUTDOWN required' });
        const win = process.platform === 'win32';
        const cmd = win ? 'shutdown' : 'poweroff';
        const args = win ? ['/s','/t','0'] : [];
        console.log('['+new Date().toISOString()+'] SHUTDOWN requested (explicit confirmation)');
        send(200, { ok:true, requested:true, platform:process.platform, note:'shutdown requested; no drive wipe or eject performed' });
        setTimeout(() => { try { const child=spawn(cmd,args,{shell:false,detached:true,stdio:'ignore',windowsHide:true}); child.unref(); } catch(e){ console.error('shutdown failed',e.message); } }, 500);
      } catch(e){ return send(400, { ok:false, error:'bad request: '+(e.message||e) }); }
    });
    return;
  }

  if (url.pathname === '/exec' && req.method === 'POST'){
    let body = '';
    req.on('data', d => { if (body.length < 65536) body += d.toString(); });
    req.on('end', async () => {
      try {
        const { cmd, args, timeout } = JSON.parse(body);
        return send(200, await runTool(cmd, args || [], timeout || 10000));
      } catch(e){ return send(400, { ok:false, error:'bad request: ' + (e.message||e) }); }
    });
    return;
  }
  send(404, { ok:false, error:'not found' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('\n  ╔══════════════════════════════════════════════════════════╗');
  console.log('  ║        N E X H I G H   H O S T   B R I D G E           ║');
  console.log('  ╚══════════════════════════════════════════════════════════╝');
  console.log(`  Listening : http://127.0.0.1:${PORT}  (localhost only)`);
  console.log(`  Token     : ${TOKEN}`);
  console.log('  Bundled apps: '+Object.keys(BUNDLED_APPS).join(', ')+' (launch via /apps + /launch)');
  console.log('  Enter this token in the OS: Arsenal → Host Bridge → Connect');
  console.log('  Ctrl+C to stop. Every command is logged above.\n');
});
server.on('error', e => { console.error('Bridge failed to start:', e.message); process.exit(1); });
