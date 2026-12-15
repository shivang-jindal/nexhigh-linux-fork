/* ============================================================
 * APP: nxmap (port scanner + DNS recon) & WebRecon
 * ============================================================ */
(() => {

/* ============ nxmap — host & service recon ============ */
const PORTS = [
  {p:21,s:'ftp'},{p:22,s:'ssh'},{p:23,s:'telnet'},{p:25,s:'smtp'},{p:53,s:'dns'},
  {p:80,s:'http'},{p:110,s:'pop3'},{p:143,s:'imap'},{p:443,s:'https'},{p:445,s:'smb'},
  {p:3306,s:'mysql'},{p:3389,s:'rdp'},{p:5432,s:'postgres'},{p:5900,s:'vnc'},
  {p:6379,s:'redis'},{p:8000,s:'http-alt'},{p:8080,s:'http-proxy'},{p:8443,s:'https-alt'},
  {p:27017,s:'mongodb'},{p:9200,s:'elasticsearch'}
];

function mountNmap(body){
  body.appendChild(el('div',{class:'app'},
    el('div',{class:'card'},
      el('div',{class:'toolbar'},
        el('div',{style:'flex:1'}, el('label',{},'Target (domain or IP)'),
          el('input',{type:'text', id:'nmTarget', placeholder:'example.com', value:''})),
        el('div',{style:'width:140px'}, el('label',{},'Mode'),
          el('select',{id:'nmMode'},
            el('option',{value:'ports'},'Real nmap TCP scan (approved)'),
            el('option',{value:'dnsfingerprint'},'DNS recon'),
            el('option',{value:'subdomains'},'Subdomain sweep'))),
        el('div',{style:'width:120px'}, el('label',{},'Speed'),
          el('select',{id:'nmSpeed'},
            el('option',{value:'6'},'Aggressive (6x)'),
            el('option',{value:'10'},'Normal (10x)'),
            el('option',{value:'3'},'Stealth (3x)')))),
      el('div',{class:'row', style:'margin-top:10px'},
        el('button',{class:'btn primary', onclick:runScan},'▶ START SCAN'),
        el('button',{class:'btn', onclick:()=>{ tResult.c.innerHTML=''; }},'Clear'),
        NX.btnCopy(()=>lastJson,'Copy JSON'),
        NX.btnDl(()=>lastJson,'nxmap-'+Date.now()+'.json'))),
    el('div',{class:'card full'},
      el('div',{id:'nmOut'}))));

  let lastJson = null;
  const o = body.querySelector('#nmOut');
  function renderOut(node){ o.innerHTML=''; o.appendChild(node); }

  async function lookupDNS(name, type='A'){
    const j = await NX.netJSONAny(`https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`);
    return j;
  }

  async function runScan(){
    const host = body.querySelector('#nmTarget').value.trim();
    if(!host){ NX.toast('nxmap','Enter a target hostname or IP','warn'); return; }
    const mode = body.querySelector('#nmMode').value;
    const speed = +body.querySelector('#nmSpeed').value;
    if(mode==='ports'){ await scanPorts(host, speed); NX.ach.unlock('ran_nmap'); }
    if(mode==='dnsfingerprint'){ await dnsRecon(host); }
    if(mode==='subdomains'){ await subdomainSweep(host); NX.ach.unlock('ran_subdomain'); }
  }

  async function scanPorts(host, speed){
    // Browser pages cannot inspect arbitrary TCP ports. Run real nmap only on the
    // booted Alpine Linux (or approved Host Bridge) after explicit permission.
    const live=!!(NX.devplatform&&NX.devplatform.live&&NX.devplatform.live.available);
    const policy=NX.policy&&NX.policy.get ? NX.policy.get() : {};
    if(!live){
      renderOut(el('div',{class:'card'},
        el('h3',{html:'TCP port scan unavailable in browser'}),
        el('p',{class:'warn'},'A browser cannot test arbitrary TCP ports or infer closed/filtered service state. No results were fabricated.'),
        el('p',{class:'dim'},'On booted Alpine, install nmap if needed and use an approved live bridge after confirming you own or are authorized to assess the target.')));
      return;
    }
    if(!policy.allowHostBridge){
      renderOut(el('div',{class:'card'},el('h3',{html:'Approved host/live execution is OFF'}),
        el('p',{},'Enable approved host/live execution, install nmap on the booted Linux, then retry. No scan was run.')));return;
    }
    const top=speed<=3?'10':'100';
    const approved=await NX.runRequest('Run real nmap scan?',
      'Target: '+host+'\n\nOnly scan systems you own or have explicit written permission to assess. nmap must be installed. No exploitation.\nTop ports: '+top);
    if(!approved.ok){renderOut(el('div',{class:'dim'},'cancelled — no scan run'));return;}
    renderOut(el('div',{class:'card'},el('span',{class:'spin'}),' running real nmap…'));
    let r;try{ r=await NX.devplatform.live.exec('nmap',['-sT','-Pn','-n','--top-ports',top,String(host)]); }
    catch(err){renderOut(el('div',{class:'card'},el('h3',{html:'nmap failed'}),el('pre',{},err.message)));return;}
    const text=String((r&&r.stdout)||'')+'\n'+String((r&&r.stderr)||'');
    renderOut(el('div',{class:'card'},
      el('h3',{html:r&&r.ok?'nmap output':'nmap error / unavailable'}),
      el('div',{class:'dim',style:'font-size:11px'},r&&r.ok?'Real nmap output; interpret only against authorized targets.':'No scan results are claimed.'),
      el('pre',{style:'white-space:pre-wrap;max-height:360px;overflow:auto;background:#000;color:#00ff66'},text.slice(0,12000)||'(no output)')));
  }

  async function dnsRecon(host){
    renderOut(el('div',{class:'card'}, el('span',{class:'spin'}), '  working…'));
    const types = [['A',1],['AAAA',28],['MX',15],['NS',2],['TXT',16],['SOA',6],['CNAME',5],['CAA',257]];
    const grid = el('div',{class:'grid2'});
    renderOut(grid);
    for(const [t] of types.slice(0,7)){
      try{
        const j = await NX.netJSONAny(`https://dns.google/resolve?name=${encodeURIComponent(host)}&type=${t}`);
        const rs = (j.Answer||[]).map(r=>r.data).join('\n') || '—';
        grid.appendChild(el('div',{class:'card'}, el('h3',{html:t}),
          el('div',{class:'v', style:'font-family:var(--mono);font-size:11.5px;white-space:pre-wrap;user-select:text'}, esc(rs))));
      }catch(e){}
    }
    NX.addArtifact('dnsrecon', {host});
  }

  async function subdomainSweep(host){
    const subs = NX_SUB_LIST;
    const prog = el('div',{class:'progress'}, el('div',{class:'fill'}), el('div',{class:'p-label'}));
    renderOut(el('div',{},prog, el('table',{class:'rt', id:'subT'},
      el('tr',{}, el('th',{},'SUBDOMAIN'), el('th',{},'IP'), el('th',{},'TTL')))));
    const fill = prog.querySelector('.fill'), lab = prog.querySelector('.p-label');
    fill.style.width='2%'; lab.textContent='building candidate list…';
    const found = [];
    const lim = pLimit(8);
    let done = 0;
    await Promise.all(subs.map(sub => lim(async () => {
      const fq = `${sub}.${host}`;
      try{
        const j = await NX.netJSONAny(`https://dns.google/resolve?name=${fq}&type=A`, {timeout:6000});
        if(j.Answer?.length){
          const ipAddr = j.Answer.find(x=>x.type===1)?.data;
          if(ipAddr){
            found.push([fq, ipAddr, j.Answer[0].TTL]);
            const tbody = o.querySelector('#subT');
            tbody && tbody.appendChild(el('tr',{},
              el('td',{style:'color:var(--accent)'},fq),
              el('td',{},ipAddr),
              el('td',{},String(j.Answer[0].TTL))));
          }
        }
      }catch(e){}
      done++;
      fill.style.width = (done/subs.length*100)+'%';
      lab.textContent = `${fq} — ${found.length} live`;
    })));
    fill.style.width='100%'; lab.textContent=`sweep complete — ${found.length}/${subs.length} live subdomains`;
    NX.storeSet('subdomains', found.map(f=>f[0]));
    NX.addArtifact('subdomains',{host, found});
    NX.toast('nxmap',`Subdomain sweep: ${found.length} live endpoints`,'ok');
    o && o.appendChild(el('div',{class:'row',style:'margin-top:10px'},
      el('button',{class:'btn sm',onclick:()=>NX.download('subdomains-'+host+'.txt',found.map(f=>f[0]).join('\n'))},'⬇ export live list')));
  }
}

/* ============ WebRecon — HTTP surface analysis ============ */
function mountWebRecon(body){
  let lastData = null;
  body.appendChild(el('div',{class:'app'},
    el('div',{class:'card'}, el('h3',{html:'🌐 Web Reconnaissance'}),
      el('div',{class:'row'}, el('input',{type:'text', id:'wrUrl', style:'flex:1',
        placeholder:'https://example.com (direct, then CORS-proxied)' }),
        el('button',{class:'btn primary', onclick:run},'▶ RECON'),
        el('button',{class:'btn', onclick:probePaths},'🎯 Path probe'),
        el('button',{class:'btn', onclick:()=>{ sample(); }},'Sample')),
      el('div',{class:'dim', style:'margin-top:6px;font-size:11px'},
        'fetches the page (direct → corsproxy → allorigins), fingerprints tech, extracts links/forms/inputs, grades headers.')),
    el('div',{id:'wrOut', class:'app full'})));

  const o = body.querySelector('#wrOut');
  function sample(){
    body.querySelector('#wrUrl').value = 'https://example.com';
  }

  async function probePaths(){
    const raw = body.querySelector('#wrUrl').value.trim();
    if(!raw) return NX.toast('WebRecon','Enter a URL first','warn');
    const base = (/^https?:\/\//.test(raw) ? raw : 'https://'+raw).replace(/\/+$/,'');
    o.innerHTML = '';
    o.appendChild(el('div',{class:'card'}, el('h3',{html:'🎯 Live path probe — '+esc(base)}),
      el('div',{class:'dim'},'checking common sensitive/interesting paths in parallel (dirb-lite)…'),
      el('table',{class:'rt', id:'ppT'},
        el('tr',{},el('th',{},'PATH'),el('th',{},'STATUS'),el('th',{},'SNIPPET')))));
    const hits = [];
    const paths = ['/robots.txt','/sitemap.xml','/.env','/.git/config','/admin','/wp-login.php','/backup','/.well-known/security.txt'];
    await Promise.all(paths.map(async p => {
      let st = '—', snip = '';
      try{
        const r = await fetch(base+p, {cache:'no-store'});
        st = String(r.status);
        try{ snip = (await r.text()).slice(0,100).replace(/\s+/g,' '); }catch(e){}
      }catch(e){
        try{
          const t = await NX.netText(base+p, {proxy:true, timeout:6000});
          st = '200*'; snip = t.slice(0,100).replace(/\s+/g,' ');
        }catch(e2){ st = 'ERR'; }
      }
      const interesting = /^\d/.test(st) && st !== '400' && st !== '404';
      if(interesting) hits.push({p, st, snip});
      o.querySelector('#ppT')?.appendChild(el('tr',{},
        el('td',{style:interesting?'color:var(--ok)':'var(--dim)'},p),
        el('td',{},esc(st)+(st==='200*'?' (proxy)':'')),
        el('td',{class:'dim',style:'max-width:320px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'},esc(snip||'—'))));
    }));
    if(hits.length){
      NX.toast('WebRecon', hits.length+' interesting path(s): '+hits.map(h=>h.p).join(', '),'ok',6000);
      NX.addArtifact('pathprobe',{base, found:hits.map(h=>({path:h.p,status:h.st}))});
    } else {
      o.querySelector('#ppT')?.appendChild(el('tr',{}, el('td',{class:'dim',style:'text-align:center'},'— all paths quiet —')));
    }
  }

  async function run(){
    const raw = body.querySelector('#wrUrl').value.trim();
    if(!raw) return NX.toast('WebRecon','Enter a URL','warn');
    const url = /^https?:\/\//.test(raw) ? raw : 'https://'+raw;
    o.innerHTML = '';
    o.appendChild(el('div',{class:'card'}, el('span',{class:'spin'}),'  fetching '+esc(url)+' …'));
    let html='', via='direct';
    try{ const r = await NX.netFetch(url); html = await r.text(); }
    catch(e){
      try{ html = await NX.netText(url,{proxy:true}); via='CORS proxy'; }
      catch(e2){ o.innerHTML=''; o.appendChild(el('div',{class:'card'},'❌ fetch failed: '+esc(e2.message))); return; }
    }
    const doc = new DOMParser().parseFromString(html,'text/html');
    const findings = [];
    const mark = (sev, t)=>findings.push({sev,t});
    // tech fingerprints
    const fps = [
      ['WordPress', /wp-content|wp-json/i, 'WordPress CMS'],
      ['React', /__NEXT_DATA__|data-reactroot/, 'React (SPA)'],
      ['Vue', /data-v-|vue\.runtime/, 'Vue (SPA)'],
      ['Angular', /ng-version/, 'Angular'],
      ['jQuery', /jquery[\W_]([\d.]+)/i, 'jQuery $1 — old versions have XSS vectors'],
      ['Bootstrap', /bootstrap(\.min)?\.css/, 'Bootstrap CSS framework'],
      ['Cloudflare', /cdn-cgi\/|cloudflare/i, 'Cloudflare WAF/CDN'],
      ['Laravel', /\/storage\/framework/, 'Laravel'],
      ['Shopify', /shopify/i, 'Shopify'],
      ['generator', /<meta[^>]+generator[^>]+content="([^"]+)"/i, 'Generator banner — reveals stack version']
    ];
    const hits = [];
    for(const [nm, re, note] of fps){
      const m = html.match(re);
      if(m){ hits.push({name:nm, note:note.replace('$1', m[1]||'')}); }
    }
    const title = doc.querySelector('title')?.textContent || '(no title)';
    const links = [...new Set([...doc.querySelectorAll('a')].map(a=>a.getAttribute('href')).filter(Boolean))].slice(0,40);
    const forms = [...doc.querySelectorAll('form')].map(f=>{
      const inputs = [...f.querySelectorAll('input,textarea,select')].map(i=>i.name||i.type);
      return {action: f.action||'(self)', method: (f.method||'get').toUpperCase(), inputs};
    });
    // heuristics
    if(/password|passwd/i.test(html)) mark('info','Password field present — consider HydraX lab for credential stuffing (testing only)');
    if(/<input[^>]+type=["']?file/i.test(html)) mark('high','File upload form found — test extension bypass, content-type confusion');
    if(/wp-json\/users/i.test(html)) mark('high','WP user enumeration endpoint exposed');
    if(/\.git\b/.test(html)) mark('crit','.git directory reference — source disclosure risk');
    if(!html.includes('x-frame-options') && html.length>100) mark('med','No confirmation of clickjacking protection (verify live headers)');
    if(/status[^>]*api/i.test(html)||/_status/i.test(html)) mark('info','Status/health endpoint reference found');
    mark('info', `DOM size: ${doc.querySelectorAll('*').length} nodes · links: ${links.length} · forms: ${forms.length}`);

    o.innerHTML='';
    const fpCard = el('div',{class:'card'}, el('h3',{html:'Fingerprint'}),
      el('div',{class:'kv'},
        el('div',{class:'k'},'Title'), el('div',{class:'v'},esc(title)),
        el('div',{class:'k'},'Fetched'), el('div',{class:'v'},via+' · '+fmtBytes(html.length)),
        el('div',{class:'k'},'Tech hits'), el('div',{class:'v'},esc(hits.length?hits.map(h=>h.name).join(', '):'none'))));
    if(hits.length){
      fpCard.appendChild(el('div',{class:'mini-list', style:'margin-top:10px'},
        hits.map(h=>el('div',{class:'mini-item'}, el('span',{class:'m-ic'},'🧬'),
          el('div',{},el('b',{},h.name), el('div',{class:'dim'},h.note))))));
    }
    const findCard = el('div',{class:'card'}, el('h3',{html:'Findings'}),
      findings.length
        ? findings.map(f=>el('div',{style:'margin-bottom:7px'}, el('span',{class:'sev '+f.sev},f.sev.toUpperCase()),' ',esc(f.t)))
        : el('div',{class:'dim'},'none'));
    o.appendChild(el('div',{class:'grid2'}, fpCard, findCard));

    const linkCard = el('div',{class:'card'}, el('h3',{html:'Links'}),
      links.length
        ? el('div',{class:'mini-list'}, links.slice(0,25).map(l=>el('div',{class:'mini-item'},el('span',{class:'m-ic'},'🔗'),el('span',{class:'dim',style:'word-break:break-all'},esc(l)))))
        : el('div',{class:'dim'},'no links'));
    const formCard = el('div',{class:'card'}, el('h3',{html:'Forms / input surface'}),
      forms.length
        ? forms.map((f,i)=>el('div',{class:'finding'},
            el('div',{class:'f-head'},el('span',{class:'f-title'},`Form #${i+1} ${f.method} → ${esc(f.action)}`)),
            el('div',{class:'dim mono'},esc(f.inputs.join(', ')||'(no fields)'))))
        : el('div',{class:'dim'},'no forms'));
    o.appendChild(el('div',{class:'grid2'}, linkCard, formCard));
    lastData = {url, title, tech:hits.map(h=>h.name), findings, links, forms};
    NX.addArtifact('webrecon', {url, title, tech:hits.map(h=>h.name)});
    o.appendChild(el('div',{class:'row'},
      el('button',{class:'btn', onclick:()=>NX.open('payload')},'⚗️ forge payloads for this target'),
      el('button',{class:'btn', onclick:()=>NX.open('wordlist')},'📜 build a wordlist'),
      el('button',{class:'btn', onclick:()=>NX.open('report')},'📄 log to report')));
  }
}

NX.apps.nmap = { name:'nxmap', icon:'shield', cat:'Recon', desc:'Real nmap scan (approved) + subdomain scanner', mount: mountNmap };
NX.apps.webrecon = { name:'WebRecon', icon:'🕸️', cat:'Recon', desc:'HTTP tech fingerprint', mount: mountWebRecon };
})();
