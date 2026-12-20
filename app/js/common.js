/* ============================================================
 * NexHigh Linux — shared kernel utilities
 * ============================================================ */

/* ---------- DOM helper ---------- */
function el(tag, attrs, ...children){
  const e = document.createElement(tag);
  if(attrs) for(const [k,v] of Object.entries(attrs)){
    if(k==='html') e.innerHTML = v;
    else if(k.startsWith('on')) e.addEventListener(k.slice(2).toLowerCase(), v);
    else if(k==='style') e.style.cssText += v;
    else e.setAttribute(k, v);
  }
  for(const c of children.flat(Infinity)){
    if(c==null || c===false) continue;
    e.appendChild(typeof c==='string' ? document.createTextNode(c)
      : (typeof c==='number' || typeof c==='boolean') ? document.createTextNode(String(c))
      : c);
  }
  return e;
}
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

/* ---------- toasts ---------- */
NX.toast = function(title, msg, kind, timeout=4000){
  const host = $('#toastHost'); if(!host) return;
  const t = el('div',{class:'toast '+(kind||'')},
    el('div',{class:'t-title'},title), el('div',{class:'t-msg'},msg));
  host.appendChild(t);
  NX.sfx?.notify();
  setTimeout(()=>{ t.classList.add('out'); setTimeout(()=>t.remove(),320); }, timeout);
};

/* ---------- achievements ---------- */
NX.ach = (()=>{
  const KEY='nxh.ach.v1';
  const defs = {
    first_boot:['🐉','Nexus Awakened','First boot of NexHigh complete'],
    first_terminal:['🖥️','Shell Access','Opened your first terminal'],
    ten_cmds:['⌨️','Hands on Keys','Executed 25 commands'],
    ran_nmap:['📡','Port Sweeper','Completed a port scan'],
    ran_subdomain:['🌐','Perimeter Mapper','Ran a subdomain sweep'],
    hash_cracked:['🔓','Hash Killer','Cracked a hash in HashLab'],
    vault_enc:['🔐','Cryptographer','Encrypted a .nxvault file'],
    stego:['🖼️','Ghost in Pixels','Embedded data with StegoStudio'],
    pcap:['📦','Traffic Weaver','Exported a real PCAP file'],
    payload:['⚗️','Payload Smith','Generated a payload arsenal'],
    report:['📄','The Scribe','Generated a pentest report'],
    forensics:['🔬','Breadcrumb Hunter','Analyzed a file in ForensicsLab'],
    wordlist:['📜','List Master','Exported a custom wordlist'],
    'msf':['💥','Session Holder','Obtained a (simulated) session'],
    all_tools:['🏆','Arsenal Complete','Launched every single tool'],
    osintel:['🕵️','Intelligence Tick','Harvested OSINT from live public sources'],
    cracker:['🧨','Rule Breaker','Cracked a hash with the real CPU engine'],
    carver:['🪄','Data Carver','Carved a file out of raw disk-image bytes'],
    pcapmaster:['📡','Real Capture Reader','Imported and dissected a real .pcap'],
    diskdetective:['🧲','Disk Detective','Parsed a real disk image in DiskLab'],
    copilot:['🧠','Mind Reader','Mapped natural language to commands with the offline Copilot'],
    katana:['🕸️','Spider Sense','Crawled a target with the katana engine'],
    dalfox:['🦊','Reflector','Scanned parameters with the dalfox engine'],
    jwt:['🎫','Token Wizard','Decoded a JWT with the real protocol toolkit'],
    certparse:['📜','Chain Reader','Parsed a real X.509 certificate with the ASN.1 engine'],
    sysinfo:['📊','Vitals Monitor','Pulled the full real system statistics panel'],
    olevba:['📄','Macro Hunter','Decompressed and analyzed VBA macros from a real document'],
    readpe:['🧬','Binary Anatomist','Parsed a real PE binary — headers, sections, imports'],
    maskgen:['🎭','Mask Maker','Derived hashcat masks from a real password corpus'],
    nuclei:['☢️','Template Strike','Found a live template match with the nuclei nx-edition'],
    gitxray:['🐙','Repo X-Ray','OSINT profile x-ray through the GitHub REST API'],
    wordlists:['📚','Librarian','Fetched a real SecLists corpus into nxfs'],
    httpforge:['🚀','Request Sniper','Fired a custom-crafted HTTP request'],
    deepshell:['🧠','Power User','Chained a pipe with redirection in one line'],
    gzipped:['🗜️','Compressor','Gzipped data natively in nxsh'],
    bootlab:['🥾','Ring Zero Tourist','Booted a real OS image in the Boot Lab'],
    snapshooter:['💾','Time Agent','Took and rolled back a filesystem snapshot'],
    undercover:['🥼','Wallflower','Blended in with Undercover mode']
  };
  let got = {};
  try{ got = JSON.parse(localStorage.getItem(KEY)) || {}; }catch(e){}
  function unlock(id){
    if(got[id] || !defs[id]) return;
    got[id] = Date.now();
    try{ localStorage.setItem(KEY, JSON.stringify(got)); }catch(e){}
    const [icon,name,desc] = defs[id];
    NX.sfx?.chime();
    const t = $('#achToast');
    if(t){
      t.innerHTML='';
      t.appendChild(el('div',{class:'big'},icon));
      t.appendChild(el('div',{class:'a-txt'},
        el('div',{class:'a-head'},'🏆 ACHIEVEMENT UNLOCKED'),
        el('div',{class:'a-name'},name),
        el('div',{class:'a-des'},desc)));
      t.classList.add('show');
      setTimeout(()=>t.classList.remove('show'), 4500);
    }
  }
  function list(){ return Object.entries(defs).map(([id,[icon,name,desc]])=>
    ({id,icon,name,desc,got:!!got[id],at:got[id]})); }
  return { unlock, list, count: ()=>Object.keys(got).length, total: ()=>Object.keys(defs).length };
})();

/* ---------- persistent artifact store (shared between tools) ---------- */
NX.storeGet = k => { try{ return JSON.parse(localStorage.getItem('nxh.store.'+k)) ?? []; }catch(e){ return []; } };
NX.storeSet = (k,v) => { try{ localStorage.setItem('nxh.store.'+k, JSON.stringify(v)); }catch(e){} };
NX.addArtifact = (type, data) => {
  const items = NX.storeGet('artifacts');
  items.push({ type, data, at: Date.now() });
  while(items.length > 80) items.shift();
  NX.storeSet('artifacts', items);
};

/* ---------- embeddable data ---------- */
const NX_ASCII_LOGO =
` ███╗   ██╗███████╗██╗  ██╗██╗  ██╗██╗ ███████╗██╗  ██╗
 ████╗  ██║██╔════╝╚██╗██╔╝██║  ██║██║ ██╔════╝██║  ██║
 ██╔██╗ ██║█████╗   ╚███╔╝ ███████║██║ █████╗  ███████║
 ██║╚██╗██║██╔══╝   ██╔██╗ ██╔══██║██║ ██╔══╝  ██╔══██║
 ██║ ╚████║███████╗██╔╝ ██╗██║  ██║██║ ███████╗██║  ██║
 ╚═╝  ╚═══╝╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝ ╚══════╝╚═╝  ╚═╝
        P E N E T R A T I O N   P L A T F O R M   v2.0`;

const NX_TOP_PASSWORDS = ('123456,password,12345678,123456789,1234,1234567,12345,'+
'qwerty,000000,111111,abc123,password1,iloveyou,dragon,sunshine,princess,'+
'football,letmein,monkey,shadow,master,666666,qwertyuiop,superman,ashley,'+
'bailey,passw0rd,696969,michael,hello,freedom,whatever,qazwsx,trustno1,'+
'sexy,soccer,jordan,nikki,hunter,buster,tiger,batman,robert,access,love,'+
'admin,administrator,admin123,root,toor,kali,rootpass,pentest,nexhigh,'+
'hacker,breaking,alice,bob,charlie,oscar,foxtrot,delta,alpha,bravo,golf,'+
'hotel,india,juliett,kilo,lima,mike,november,papa,P@ssw0rd,P@ssword1,'+
'Abc@123,qwerty123,pass123,pass1234,test123,test,temp,1qaz2wsx,1q2w3e4r,'+
'1q2w3e,123qwe,qwerty12,zaq12wsx,bitcoin,ethereum,monero,eagle1,blackcat,'+
'redrum,ferrari,supernova,dragonfly,seasalt,welcome,welcome1,winter,summer,'+
'changeme,secret,linux,ubuntu,debian,kalilinux,metasploit,nmap').split(',');

const NX_USER_LIST = ('root,admin,administrator,test,guest,info,testuser,sa,'+
'oracle,postgres,mysql,ubuntu,debian,kali,nexhigh,service,backup,support,'+
'webadmin,sys,sysadmin,ftp,nginx,apache,tomcat,jenkins,git,dev,deploy,mail,'+
'email,helpdesk,office,hr,finance,manager,director,ceo,cfo,cto,student,'+
'operator,docker,sudo,developer,qa,cloud').split(',');

const NX_SUB_LIST = ('www,mail,ftp,smtp,pop,imap,ns1,ns2,dns,cpanel,webmail,blog,'+
'shop,store,dev,test,staging,stage,uat,qa,demo,gitlab,svn,build,jenkins,ci,'+
'vpn,portal,remote,api,rest,graphql,ws,wss,chat,ldap,radius,proxy,cloud,'+
's3,console,admin,pma,phpmyadmin,mysql,db,database,mongo,redis,cache,'+
'elastic,kibana,grafana,prometheus,monitor,stats,analytics,cdn,assets,img,'+
'images,static,media,download,downloads,backup,backups,bak,old,legacy,'+
'archive,internal,intranet,support,help,docs,doc,wiki,status,jira,sentry,'+
'hidden,secret,relay,mx,edge,gateway,lb,app,app1,app2,web,web1,web2,prod').split(',');

const NX_DIR_LIST = ('admin,administrator,backup,backups,beta,bin,cgi-bin,cms,'+
'config,console,dashboard,data,db,demo,dev,docs,drop,file,files,flag,home,'+
'include,jenkins,old,panel,phpmyadmin,pma,portal,private,public,redmine,'+
'repo,rest,robots.txt,secret,server,status,svn,test,tmp,uploads,upload,'+
'users,v1,v2,vault,webdav,webadmin,wp-admin,wp-content,wp-login.php,'+
'.git,.env,.svn,.htaccess,security,composer.json,server-status').split(',');

/* ---------- concurrency limiter ---------- */
function pLimit(n){
  const q=[]; let active=0;
  const next=()=>{ active--; if(q.length) q.shift()(); };
  return fn => new Promise((res,rej)=>{
    const go=()=>{ active++; fn().then(res,rej).finally(next); };
    active<n ? go() : q.push(go);
  });
}

/* ---------- network (CORS-proxied fetch with fallback) ---------- */
const NX_PROXIES = [
  u => u,
  u => 'https://corsproxy.io/?url=' + encodeURIComponent(u),
  u => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u),
  u => 'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(u)
];
NX.netFetch = async function(url, opts={}, {proxy=false, timeout=8000}={}){
  const urls = proxy ? NX_PROXIES.map(f=>f(url)) : [url];
  let lastErr;
  for(const u of urls){
    const ctl = new AbortController();
    const tid = setTimeout(()=>ctl.abort(), timeout);
    try{
      const r = await fetch(u, Object.assign({}, opts, {signal: ctl.signal}));
      clearTimeout(tid);
      if(!r.ok && !opts.okStatuses) throw new Error('HTTP '+r.status);
      return r;
    }catch(e){ clearTimeout(tid); lastErr = e; }
  }
  throw lastErr || new Error('network error');
};
NX.netText  = async (url, o={}) => (await NX.netFetch(url, o)).text();
NX.netJSON  = async (url, o={}) => (await NX.netFetch(url, o)).json();
NX.netJSONAny = async (url, o={}) => {   // tries direct then proxies
  const errs=[];
  for(const f of NX_PROXIES){
    try{
      const ctl=new AbortController();
      const t=setTimeout(()=>ctl.abort(), o.timeout||8000);
      const r = await fetch(f(url), Object.assign({}, o, {signal: ctl.signal}));
      clearTimeout(t);
      if(!r.ok) throw new Error('HTTP '+r.status);
      const j = await r.clone().json().catch(()=>null);
      if(j==null) throw new Error('not JSON');
      return f===NX_PROXIES[0] ? j : (j.content!=null ? JSON.parse(j.content) : j);
    }catch(e){ errs.push(e.message); }
  }
  throw new Error(errs.join(' ; '));
};

/* ---------- GeoIP with provider fallback (real live data) ---------- */
const _flagEmoji = cc => cc ? String.fromCodePoint(...[...cc.toUpperCase()].map(c=>127397+c.charCodeAt(0))) : '🌍';
NX.geoLookup = async function(ip){
  const errs = [];
  try{
    const j = await NX.netJSONAny(`https://ipwho.is/${ip}`, {timeout:9000});
    if(j && j.success !== false && (j.country || j.city)){
      return { ip: j.ip || ip, country: j.country, country_code: j.country_code||j.flag?.iso_code,
        city: j.city, region: j.region, org: j.connection?.org || j.connection?.isp,
        asn: j.connection?.asn, tz: j.timezone?.id, utc: j.timezone?.utc,
        lat: j.latitude, lon: j.longitude, flag: j.flag?.emoji, via: 'ipwho.is' };
    }
    errs.push('ipwho.is: '+(j?.message||'empty'));
  }catch(e){ errs.push('ipwho.is: '+e.message); }
  try{
    const r = await fetch(`https://get.geojs.io/v1/ip/geo/${encodeURIComponent(ip)}.json`);
    if(r.ok){
      const j = await r.json();
      if(j && j.ip && !j.error){
        return { ip: j.ip||ip, country: j.country||'—', country_code: j.country_code||'',
          city: j.city||'—', region: j.region||'—', org: j.organization_name||j.organization||'—',
          asn: j.asn, tz: j.timezone, utc: j.timezone,
          lat: j.latitude, lon: j.longitude, flag: _flagEmoji(j.country_code), via: 'geojs.io' };
      }
      errs.push('geojs.io: empty');
    } else errs.push('geojs.io: HTTP '+r.status);
  }catch(e){ errs.push('geojs.io: '+e.message); }
  throw new Error(errs.join(' · ') || 'no geo provider reachable');
};

/* ---------- files / clipboard ---------- */
NX.download = (name, content, mime='text/plain') => {
  const blob = content instanceof Blob ? content : new Blob([content], {type:mime});
  const a = el('a',{href:URL.createObjectURL(blob),download:name});
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href), 3000);
};
NX.copy = async text => {
  try{ await navigator.clipboard.writeText(text); }
  catch(e){
    const ta = el('textarea',{style:'position:fixed;opacity:0'});
    ta.value=text; document.body.appendChild(ta); ta.select();
    document.execCommand('copy'); ta.remove();
  }
};

/* ---------- formatting ---------- */
const fmtBytes = n => n<1024 ? n+' B' : n<1048576 ? (n/1024).toFixed(1)+' KB' : (n/1048576).toFixed(2)+' MB';
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
const randPick = a => a[Math.floor(Math.random()*a.length)];
const sleep = ms => new Promise(r=>setTimeout(r,ms));

/* ============================================================
 * CRYPTO PRIMITIVES — all real implementations
 * ============================================================ */

/* MD5 — RFC 1321 structure, correct & tested ordering */
function md5(input){
  const bytes=[];
  for(const ch of unescape(encodeURIComponent(String(input)))) bytes.push(ch.charCodeAt(0)&0xff);
  const ml = bytes.length;
  bytes.push(0x80);
  while(bytes.length % 64 !== 56) bytes.push(0);
  const bitLen = ml*8;
  for(let i=0;i<8;i++) bytes.push(Math.floor(bitLen / Math.pow(2,8*i)) % 256);
  let aa=0x67452301, bb=0xefcdab89, cc=0x98badcfe, dd=0x10325476;
  const K=[]; for(let i=0;i<64;i++) K[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296);
  const S=[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21];
  const rotl=(x,c)=>((x<<c)|(x>>>(32-c)))|0;
  const M=new Array(16);
  for(let off=0; off<bytes.length; off+=64){
    for(let j=0;j<16;j++)
      M[j] = bytes[off+j*4] | (bytes[off+j*4+1]<<8) | (bytes[off+j*4+2]<<16) | (bytes[off+j*4+3]<<24);
    let A=aa,B=bb,C=cc,D=dd;
    for(let k=0;k<64;k++){
      let F,g;
      if(k<16){ F=(B&C)|(~B&D); g=k; }
      else if(k<32){ F=(D&B)|(~D&C); g=(5*k+1)&15; }
      else if(k<48){ F=B^C^D; g=(3*k+5)&15; }
      else { F=C^(B|~D); g=(7*k)&15; }
      F=(F+A+M[g]+K[k])|0;
      A=D; D=C; C=B;
      B=(B+rotl(F, S[(k%4)+Math.floor(k/16)*4]))|0;
    }
    aa=(aa+A)|0; bb=(bb+B)|0; cc=(cc+C)|0; dd=(dd+D)|0;
  }
  const hexLE = x => { x>>>=0; let s='';
    for(let i=0;i<4;i++) s+=((x>>>(8*i))&255).toString(16).padStart(2,'0');
    return s; };
  return hexLE(aa)+hexLE(bb)+hexLE(cc)+hexLE(dd);
}

/* SHA-1 — classic correct implementation */
function sha1(str){
  function rl(n,b){ return ((n<<b)|(n>>>(32-b)))|0; }
  const K=[0x5A827999,0x6ED9EBA1,0x8F1BBCDC,0xCA62C1D6];
  let msg = unescape(encodeURIComponent(String(str)));
  const bitLen = msg.length*8;
  msg += String.fromCharCode(0x80);
  while(msg.length % 64 !== 56) msg += String.fromCharCode(0);
  const hi=Math.floor(bitLen/4294967296), lo=bitLen>>>0;
  msg += String.fromCharCode((hi>>24)&255,(hi>>16)&255,(hi>>8)&255,hi&255,
                             (lo>>24)&255,(lo>>16)&255,(lo>>8)&255,lo&255);
  const W=[], res=[0x67452301,0xEFCDAB89,0x98BADCFE,0x10325476,0xC3D2E1F0];
  for(let i=0;i<msg.length;i+=64){
    for(let j=0;j<16;j++)
      W[j]=((msg.charCodeAt(i+j*4)&255)<<24)|((msg.charCodeAt(i+j*4+1)&255)<<16)|
           ((msg.charCodeAt(i+j*4+2)&255)<<8)|(msg.charCodeAt(i+j*4+3)&255);
    for(let j=16;j<80;j++) W[j]=rl(W[j-3]^W[j-8]^W[j-14]^W[j-16],1);
    let [a,b,c,d,e]=res;
    for(let j=0;j<80;j++){
      let f,k;
      if(j<20){ f=(b&c)|(~b&d); k=K[0]; }
      else if(j<40){ f=b^c^d; k=K[1]; }
      else if(j<60){ f=(b&c)|(b&d)|(c&d); k=K[2]; }
      else { f=b^c^d; k=K[3]; }
      const tmp=(rl(a,5)+f+e+k+W[j])|0;
      e=d; d=c; c=rl(b,30); b=a; a=tmp;
    }
    res[0]=(res[0]+a)|0; res[1]=(res[1]+b)|0; res[2]=(res[2]+c)|0;
    res[3]=(res[3]+d)|0; res[4]=(res[4]+e)|0;
  }
  return res.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('');
}
NX.md5=md5; NX.sha1=sha1;

const ab = s => s instanceof ArrayBuffer ? s : new TextEncoder().encode(String(s)).buffer;
const hexbuf = b => [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
NX.sha256 = async s => hexbuf(await crypto.subtle.digest('SHA-256', ab(s)));
NX.sha512 = async s => hexbuf(await crypto.subtle.digest('SHA-512', ab(s)));
NX.sha256Buf = b => crypto.subtle.digest('SHA-256', b);
NX.hexBuf = hexbuf;

/* ---------- encoders / decoders ---------- */
const NX_MORSE = {a:'.-',b:'-...',c:'-.-.',d:'-..',e:'.',f:'..-.',g:'--.',h:'....',i:'..',
  j:'.---',k:'-.-',l:'.-..',m:'--',n:'-.',o:'---',p:'.--.',q:'--.-',r:'.-.',s:'...',t:'-',
  u:'..-',v:'...-',w:'.--',x:'-..-',y:'-.--',z:'--..','0':'-----','1':'.----','2':'..---',
  '3':'...--','4':'....-','5':'.....','6':'-....','7':'--...','8':'---..','9':'----.',
  '.':'.-.-.-',',':'--..--','?':'..--..'};
const NX_MORSE_INV = Object.fromEntries(Object.entries(NX_MORSE).map(([k,v])=>[v,k]));

const NX_ENCODERS = {
  base64: s => btoa(unescape(encodeURIComponent(s))),
  url:    s => encodeURIComponent(s),
  hex:    s => [...new TextEncoder().encode(s)].map(c=>c.toString(16).padStart(2,'0')).join(''),
  bin:    s => [...new TextEncoder().encode(s)].map(c=>c.toString(2).padStart(8,'0')).join(' '),
  unicode:s => s.split('').map(c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0')).join(''),
  html:   s => esc(s),
  morse:  s => s.toLowerCase().split('').map(c => c===' ' ? '/' : (NX_MORSE[c]||'')).join(' '),
  rot13:  s => s.replace(/[a-z]/gi, c => String.fromCharCode(
    ((c<='Z'?90:122) >= (c=c.charCodeAt(0)+13)) ? c : c-26)),
};
const NX_DECODERS = {
  base64: s => decodeURIComponent(escape(atob(s.replace(/\s/g,'')))),
  url:    s => decodeURIComponent(s.replace(/\+/g,' ')),
  du:     s => decodeURIComponent(decodeURIComponent(s.replace(/\+/g,' '))),
  hex:    s => new TextDecoder().decode(new Uint8Array((s.match(/../g)||[]).map(h=>parseInt(h,16)))),
  bin:    s => new TextDecoder().decode(new Uint8Array((s.match(/[01]+/g)||[]).map(h=>parseInt(h,2)))),
  rot13:  s => NX_ENCODERS.rot13(s),
  unicode:s => s.replace(/\\u([0-9a-fA-F]{4})/g,(m,h)=>String.fromCharCode(parseInt(h,16))),
  html:   s => { const d=el('textarea'); d.innerHTML=s; return d.value; },
  morse:  s => s.split(/[\s/]+/).filter(Boolean).map(c=>NX_MORSE_INV[c]||'').join(''),
};
NX.encode = (kind,s) => (NX_ENCODERS[kind]||(()=> 'unknown encoder'))(s);
NX.decode = (kind,s) => (NX_DECODERS[kind]||(()=> 'unknown decoder'))(s);

/* ---------- system sounds (WebAudio synth) ---------- */
NX.sfx = (() => {
  let ctx = null;
  const enabled = () => { try{ return localStorage.getItem('nxh.sound') !== 'off'; }catch(e){ return true; } };
  function vol(){ try{ var v=parseFloat(localStorage.getItem('nxh.volume')||'1'); return isNaN(v)?1:Math.max(0,Math.min(1,v)); }catch(e){ return 1; } }
  function ac(){
    if(!ctx){
      try{ ctx = new (window.AudioContext || window.webkitAudioContext)(); }catch(e){ return null; }
    }
    if(ctx && ctx.state === 'suspended') ctx.resume().catch(()=>{});
    return ctx;
  }
  function tone(f, dur, type='sine', gain=0.05, when=0){
    if(!enabled()) return;
    try{
      const c = ac(); if(!c) return;
      const t = c.currentTime + when;
      const o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(gain*vol(), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + dur + 0.05);
    }catch(e){}
  }
  return {
    ensure: () => { ac(); },
    setVolume: v => { try{ localStorage.setItem('nxh.volume', String(Math.max(0,Math.min(1,v)))); }catch(e){} },
    getVolume: vol,
    click:   () => tone(2400, .035,'square', .018),
    open:    () => { tone(520,.06,'sine',.03); tone(700,.07,'sine',.03,.05); },
    notify:  () => { tone(880,.09,'sine',.045); tone(1320,.13,'sine',.035,.09); },
    chime:   () => { tone(1046,.12,'sine',.05); tone(1318,.14,'sine',.05,.11); tone(1760,.2,'sine',.05,.22); },
    error:   () => tone(190,.28,'sawtooth',.045),
    bell:    () => tone(1046,.1,'sine',.05),
    boot:    () => { tone(880,.16,'sine',.05); tone(660,.24,'sine',.045,.16); },
  };
})();
addEventListener('pointerdown', () => NX.sfx.ensure(), { once:true });
addEventListener('keydown',     () => NX.sfx.ensure(), { once:true });

NX.now = () => new Date().toLocaleTimeString('en-GB',{hour12:false});

/* ---------- app building helpers (used by /apps/*) ---------- */
NX.buildPrompt = () => '#prompt';
let nxTabGroup = 0;
NX.tabsUI = (labels, hosts) => {
  const box = el('div',{class:'tabs', role:'tablist'});
  const panes = [];
  const group = 'nx-tabs-' + (++nxTabGroup);
  const tabs = [];
  function activate(i){
    tabs.forEach((t,j)=>{
      t.classList.toggle('active', j===i);
      t.setAttribute('aria-selected', String(j===i));
      t.setAttribute('tabindex', j===i ? '0' : '-1');
    });
    panes.forEach((p,j)=>{
      p.style.display = j===i ? 'flex' : 'none';
      p.setAttribute('aria-hidden', String(j!==i));
    });
  }
  labels.forEach((l,i)=>{
    const tabId = group + '-tab-' + i, paneId = group + '-pane-' + i;
    const p = el('div',{class:'tabpane', id:paneId, role:'tabpanel', 'aria-labelledby':tabId,
      tabindex:'0', 'aria-hidden':String(!!i),
      style: i? 'display:none':'display:flex;flex-direction:column;gap:12px;height:100%'});
    panes.push(p);
    const t = el('button',{class:'tab'+(i?'':' active'), type:'button', role:'tab',
      id:tabId, 'aria-controls':paneId, 'aria-selected':String(!i), tabindex:i?'-1':'0',
      onclick:()=>activate(i)}, l);
    tabs.push(t);
    box.appendChild(t);
  });
  box.addEventListener('keydown', e=>{
    const i = tabs.indexOf(document.activeElement);
    if(i < 0) return;
    let next = null;
    if(e.key==='ArrowRight') next = (i+1) % tabs.length;
    else if(e.key==='ArrowLeft') next = (i-1+tabs.length) % tabs.length;
    else if(e.key==='Home') next = 0;
    else if(e.key==='End') next = tabs.length-1;
    if(next !== null){ e.preventDefault(); tabs[next].focus(); activate(next); }
  });
  return {box, panes};
};
NX.head = (title, ...right) => el('div',{class:'row'},
  el('h3',{html:title}), el('div',{class:'spacer'}), ...right);
NX.outBox = () => {
  const c = el('div',{class:'console', role:'log', 'aria-live':'polite', 'aria-label':'Output'});
  return { c, print(html, cls){ c.appendChild(el('div',{class:cls, html})); } };
};
NX.btnCopy = (text, label='Copy') => el('button',{class:'btn sm', onclick:async()=>{
  const v = typeof text==='function' ? text() : text;
  await NX.copy(typeof v==='string' ? v : JSON.stringify(v,null,2));
  NX.toast('Clipboard','Copied to clipboard');}},'📋 '+label);
NX.btnDl = (text, name, label='Download') => el('button',{class:'btn sm', onclick:()=>NX.download(name,text)},'⬇ '+label);
