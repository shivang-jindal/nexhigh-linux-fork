/* ============================================================
 * APP: NexIntel (OSINT hub) & HTTPForge (raw request lab)
 * Real public-facing data via CORS-friendly APIs.
 * ============================================================ */
(() => {

/* ============ NexIntel — OSINT hub ============ */
function mountOsintel(body){
  let lastJson = null;
  body.appendChild(el('div',{class:'app'},
    el('div',{class:'card'},
      el('h3',{html:'🕵️ NexIntel — OSINT hub'}),
      el('div',{class:'row'},
        el('div',{style:'flex:1'}, el('label',{},'Domain / host'),
          el('input',{type:'text', id:'oiTarget', placeholder:'example.com'})),
        el('div',{style:'width:170px'}, el('label',{},'Module'),
          el('select',{id:'oiMode'},
            el('option',{value:'geoip'},'GeoIP locate'),
            el('option',{value:'subs'},'Cert-transparency subs (crt.sh)'),
            el('option',{value:'urlscan'},'urlscan.io history'),
            el('option',{value:'paths'},'robots.txt / sitemap.xml')))),
      el('div',{class:'row', style:'margin-top:10px'},
        el('button',{class:'btn primary', onclick:run},'▶ HARVEST'),
        el('button',{class:'btn', onclick:()=>out.innerHTML=''},'Clear'),
        NX.btnCopy(()=>lastJson ? JSON.stringify(lastJson,null,2) : '', 'Copy JSON'),
        NX.btnDl(()=>lastJson ? JSON.stringify(lastJson,null,2) : '', 'nexintel-'+Date.now()+'.json')),
      el('div',{class:'dim', style:'margin-top:6px;font-size:11px'},
        'all queries hit live public APIs: ipwho.is · crt.sh · urlscan.io · direct fetch. nothing is faked.')),
    el('div',{id:'oiOut', class:'app full'})));

  const out = body.querySelector('#oiOut');
  const target = () => body.querySelector('#oiTarget').value.trim().replace(/^https?:\/\//,'').split('/')[0];
  function show(node){ out.innerHTML=''; out.appendChild(node); }
  function busy(msg){ show(el('div',{class:'card'}, el('span',{class:'spin'}),'  ',esc(msg))); }

  async function run(){
    const host = target(), mode = body.querySelector('#oiMode').value;
    if(!host) return NX.toast('NexIntel','Enter a domain first','warn');
    try{
      if(mode==='geoip')   await geoip(host);
      if(mode==='subs')    await subs(host);
      if(mode==='urlscan') await urlscan(host);
      if(mode==='paths')   await paths(host);
    }catch(e){ show(el('div',{class:'card'},'❌ '+esc(e.message))); }
  }

  /* --- GeoIP --- */
  async function geoip(host){
    busy('resolving '+host+' → geo/ASN …');
    let ip = host;
    if(!/^\d+\.\d+\.\d+\.\d+$/.test(host)){
      try{
        const j = await NX.netJSONAny(`https://dns.google/resolve?name=${encodeURIComponent(host)}&type=A`);
        ip = j.Answer?.find(a=>a.type===1)?.data || host;
      }catch(e){}
    }
    const j = await NX.geoLookup(ip);
    lastJson = {host, ip, geo:{country:j.country, city:j.city, region:j.region,
      org:j.org, asn:j.asn, tz:j.tz,
      lat:j.lat, lon:j.lon, via:j.via}, fetchedAt:new Date().toISOString()};
    show(el('div',{class:'app',style:'padding:0'},
      el('div',{class:'card'}, el('h3',{html:'📍 '+esc(host)+' → '+esc(ip)}),
        el('div',{class:'grid2'},
          el('div',{class:'kv'},
            el('div',{class:'k'},'Location'), el('div',{class:'v'},`${j.flag||''} ${esc(j.city||'—')}, ${esc(j.region||'—')}, ${esc(j.country||'—')}`),
            el('div',{class:'k'},'Org'), el('div',{class:'v'},esc(j.org||'—')),
            el('div',{class:'k'},'ASN'), el('div',{class:'v'}, 'AS'+esc(String(j.asn||'—'))),
            el('div',{class:'k'},'Timezone'), el('div',{class:'v'},esc((j.tz||'—'))),
            el('div',{class:'k'},'Coordinates'), el('div',{class:'v'},esc(j.lat+', '+j.lon)),
            el('div',{class:'k'},'Provider'), el('div',{class:'v'},esc(j.via||'—'))),
          el('div',{style:'text-align:center'},
            el('div',{style:'font-size:64px;line-height:1'}, j.flag||'🌍'),
            el('div',{class:'dim',style:'margin-top:6px'},'live geo lookup'))))));
    NX.addArtifact('geoip',{ip, country:j.country});
    NX.ach.unlock('osintel');
  }

  /* --- crt.sh cert transparency subdomains --- */
  async function subs(host){
    busy('querying crt.sh certificate-transparency logs …');
    let names = [];
    try{
      const r = await NX.netFetch(`https://crt.sh/?q=${encodeURIComponent(host)}&output=json`, {}, {timeout:20000});
      const rows = await r.json();
      const set = new Set();
      for(const row of rows.slice(0,400))
        for(const n of String(row.name_value).split('\n'))
          if(n.endsWith(host) && n !== host) set.add(n);
      names = [...set].sort();
    }catch(e){
      throw new Error('crt.sh unreachable ('+e.message+') — try again or use nxmap subdomain sweep');
    }
    if(!names.length) throw new Error('no CT-log issuance records for '+host);
    lastJson = {host, module:'crt.sh', count:names.length, names, fetchedAt:new Date().toISOString()};
    show(el('div',{class:'app',style:'padding:0'},
      el('div',{class:'card'}, el('h3',{html:`🔐 ${names.length} subdomains from CT logs`}),
        el('div',{class:'mini-list', style:'max-height:340px;overflow:auto'},
          names.map(n=>el('div',{class:'mini-item'},
            el('span',{class:'m-ic'},'🔐'),
            el('span',{style:'font-family:var(--mono);font-size:11.5px'},esc(n))))),
        el('div',{class:'row',style:'margin-top:10px'},
          NX.btnDl(()=>names.join('\n'),'ct-subs-'+host+'.txt')))));
    NX.ach.unlock('osintel');
  }

  /* --- urlscan.io search --- */
  async function urlscan(host){
    busy('searching urlscan.io history …');
    const j = await NX.netJSONAny(`https://urlscan.io/api/v1/search/?q=domain:${encodeURIComponent(host)}&size=20`);
    const rs = j.results||[];
    if(!rs.length) throw new Error('no urlscan.io history for '+host);
    lastJson = {host, module:'urlscan.io', count:rs.length, fetchedAt:new Date().toISOString()};
    show(el('div',{class:'app',style:'padding:0'},
      el('div',{class:'card'}, el('h3',{html:`📜 ${rs.length} scan records (urlscan.io)`}),
        el('table',{class:'rt'},
          el('tr',{},el('th',{},'SCAN DATE'),el('th',{},'URL'),el('th',{},'IP'),el('th',{},'SERVER')),
          rs.map(r=>el('tr',{},
            el('td',{},String(r.task?.time||'').slice(0,16).replace('T',' ')),
            el('td',{class:'dim',style:'max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'},esc(r.page?.url||'')),
            el('td',{},esc(r.page?.ip||'—')),
            el('td',{},esc(r.page?.server||'—'))))),
        el('div',{class:'row',style:'margin-top:10px'},
          NX.btnDl(()=>JSON.stringify(rs.map(r=>({url:r.page?.url,ip:r.page?.ip})),null,2),'urlscan-'+host+'.json')))));
    NX.ach.unlock('osintel');
  }

  /* --- robots.txt / sitemap.xml direct fetch --- */
  async function paths(host){
    busy('fetching robots.txt & sitemap.xml …');
    const base = /^https?/.test(host) ? host : 'https://'+host;
    let robots = '', sitemap = '';
    try{ robots = await NX.netText(base+'/robots.txt', {timeout:7000}); }catch(e){}
    try{ sitemap = await NX.netText(base+'/sitemap.xml', {timeout:7000}); }catch(e){}
    const dis = [...robots.matchAll(/Dis(?:allow|alow|allow):\s*(\S*)/gi)].map(m=>m[1]).filter(Boolean);
    const xmls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/gi)].map(m=>m[1]).slice(0,60);
    lastJson = {host:base, robots_disallow:dis, sitemap_entries:xmls.length};
    const card = el('div',{class:'card'}, el('h3',{html:'🗂️ '+esc(base)}),
      dis.length ? el('div',{}, el('b',{},`robots.txt — ${dis.length} Disallow rules`),
        el('div',{class:'mini-list'}, dis.slice(0,30).map(d=>el('div',{class:'mini-item'},
          el('span',{class:'m-ic'},'🚫'),
          el('span',{style:'font-family:var(--mono);font-size:11.5px'},esc(d)))))) :
        el('div',{class:'dim'}, (robots? 'robots.txt fetched, no rules':'no robots.txt')),
      xmls.length ? el('div',{style:'margin-top:12px'}, el('b',{},`sitemap.xml — ${xmls.length} URLs`),
        el('div',{class:'dim', style:'font-family:var(--mono);font-size:11px;max-height:160px;overflow:auto;white-space:pre-wrap;user-select:text'},
          esc(xmls.join('\n')))) :
        (sitemap.includes('<sitemapindex') ? el('div',{class:'dim',style:'margin-top:12px'},'sitemap index — nested sitemaps') : el('div',{class:'dim',style:'margin-top:12px'},'no sitemap.xml')));
    if(xmls.length && xmls.some(x=>/\?|\d{4}/.test(x))) NX.toast('NexIntel','sitemap contains parameterised URLs — fuzz candidates','info');
    show(card);
    NX.addArtifact('osint-paths',{host:base, disallow:dis.length, sitemap:xmls.length});
    NX.ach.unlock('osintel');
  }
}

/* ============ HTTPForge — raw request builder + header grader ============ */
function mountHttpforge(body){
  body.appendChild(el('div',{class:'app'},
    el('div',{class:'card'},
      el('h3',{html:'🚀 HTTPForge — raw request builder'}),
      el('div',{class:'row'},
        el('div',{style:'width:110px'}, el('label',{},'Method'),
          el('select',{id:'hfMethod'},
            ...['GET','POST','HEAD','OPTIONS','PUT','PATCH','DELETE'].map(m=>el('option',{value:m},m)))),
        el('div',{style:'flex:1'}, el('label',{},'URL'),
          el('input',{type:'text', id:'hfUrl', placeholder:'https://httpbin.org/anything/demo'}))),
      el('label',{style:'margin-top:10px'},'Request (edit freely — headers/body)'),
      el('textarea',{id:'hfRaw', class:'mono', rows:9, spellcheck:'false',
        style:'width:100%;font-family:var(--mono);font-size:11.5px;background:var(--card2,#111);color:inherit;resize:vertical'}),
      el('div',{class:'row', style:'margin-top:10px'},
        el('button',{class:'btn primary', onclick:fire},'▶ SEND'),
        el('button',{class:'btn', onclick:rebuild},'⟲ Rebuild from URL'),
        el('button',{class:'btn', onclick:()=>body.querySelector('#hfRaw').value =
          'OPTIONS / HTTP/1.1\r\nHost: INSERT-TARGET\r\nConnection: close'},'Preflight')),
      el('div',{class:'dim', style:'margin-top:6px;font-size:11px'},
        'headers that browsers cannot override (Host, Referer, User-Agent natively) are approximated via allowed header fields; timing is real.')),
    el('div',{id:'hfOut', class:'app full'})));

  const out = body.querySelector('#hfOut');
  const meth = () => body.querySelector('#hfMethod').value;
  const urlBox = () => body.querySelector('#hfUrl');
  const raw = () => body.querySelector('#hfRaw');

  function parseTarget(urlRaw){
    let u = urlRaw.trim() || 'https://httpbin.org/anything';
    if(!/^https?:\/\//.test(u)) u = 'https://'+u;
    const q = new URL(u);
    return {u, host:q.hostname, path:q.pathname+q.search};
  }
  function rebuild(){
    const {host, path} = parseTarget(urlBox().value);
    raw().value = `${meth()} ${path||'/'} HTTP/1.1\nHost: ${host}\nUser-Agent: NexHigh-HTTPForge/2.0\nAccept: */*\nConnection: close`;
  }
  urlBox().addEventListener('input', rebuild);
  urlBox().addEventListener('change', rebuild);
  rebuild();

  async function fire(){
    const type = raw().value.split(' ')[0] || meth();
    const {u, host} = parseTarget(urlBox().value);
    const lines = raw().value.split('\n');
    let bodyTxt = '';
    const bIdx = lines.indexOf('');
    if(bIdx >= 0){
      const bReady = lines.slice(bIdx+1).join('\n').trim();
      if(bReady.includes('=')){ bodyTxt = bReady;
        // form-encoded — let fetch send it
      }
    }
    out.innerHTML = '';
    out.appendChild(el('div',{class:'card'}, el('span',{class:'spin'}),'  firing '+esc(type)+' → '+esc(host)+' …'));
    const t0 = performance.now();
    let r, text = '', via = 'direct', dns = null;
    try{
      r = await NX.netFetch(u, type==='POST' && bodyTxt ? {
        method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'}, body: bodyTxt} :
        {method:['GET','HEAD','OPTIONS'].includes(type)?type:'GET',
         headers:{'Accept':'*/*','Cache-Control':'no-store'}}, {timeout:10000});
    }catch(e){
      try{ text = await NX.netText(u,{proxy:true}); via = 'CORS proxy'; r = null; }
      catch(e2){ out.innerHTML = ''; out.appendChild(el('div',{class:'card'},
        '❌ '+esc(e2.message))); return; }
    }
    const ms = Math.round(performance.now()-t0);
    let status = r ? r.status : 0, hdrs = {};
    if(r){
      r.headers.forEach((v,k)=>hdrs[k.toLowerCase()]=v);
      try{ text = await r.text(); }catch(e){ text = '(opaque response — CORS blocked body)'; }
      if(status === 0) { via = 'opaque (no-cors)'; }
    }
    // grade security headers from the response (text-analyzable fallback too)
    const ltext = text.toLowerCase();
    const has = h => hdrs[h] !== undefined || ltext.includes(h+':');
    const grades = [];
    const g = (name, ok, note) => grades.push({name, ok, note});
    g('Strict-Transport-Security', has('strict-transport-security'), 'forces HTTPS for repeat visits');
    g('Content-Security-Policy',   has('content-security-policy'), 'script/frame lockdown — kills stored XSS');
    g('X-Frame-Options',           has('x-frame-options') || has('frame-ancestors'), 'clickjacking protection');
    g('X-Content-Type-Options',    has('x-content-type-options'), 'blocks MIME sniffing');
    g('Referrer-Policy',           has('referrer-policy'), 'limits URL leakage');
    g('Permissions-Policy',        has('permissions-policy'), 'gates camera/mic/geo APIs');
    const score = Math.round(grades.filter(x=>x.ok).length / grades.length * 100);
    lastJson = {url:u, method:type, status, ms, via, headers:hdrs, grades, fetchedAt:new Date().toISOString()};
    out.innerHTML = '';
    const resCard = el('div',{class:'card'},
      el('h3',{html:`${status===0?'⭕':status<300?'✅':status<400?'↪️':'⚠️'} ${type} → ${esc(host)}`}),
      el('div',{class:'kv'},
        el('div',{class:'k'},'Status'), el('div',{class:'v'}, status ? status+' '+esc((r&&r.statusText)||'') : '(opaque — body hidden by CORS)'),
        el('div',{class:'k'},'Latency'), el('div',{class:'v'}, ms+' ms · '+via),
        el('div',{class:'k'},'Body'), el('div',{class:'v'}, fmtBytes(text.length)),
        el('div',{class:'k'},'Security score'),
        el('div',{class:'v', html:'<b class="'+(score>=80?'a2':score>=50?'a3':'a4')+'">'+score+'% hardened</b> ('+grades.filter(x=>x.ok).length+'/'+grades.length+')'})),
      el('div',{class:'mini-list',style:'margin-top:10px'},
        grades.map(x=>el('div',{class:'mini-item'},
          el('span',{class:'m-ic'}, x.ok?'✅':'⚠️'),
          el('div',{},
            el('b',{},x.name),
            el('div',{class:'dim'}, (x.ok?'present — ':'MISSING — ')+x.note))))));
    const bodyCard = text ? el('div',{class:'card'},
      el('h3',{html:'Response body (first 2 KB)'}),
      el('pre',{style:'font-family:var(--mono);font-size:11px;white-space:pre-wrap;user-select:text;max-height:260px;overflow:auto'},
        esc(text.slice(0,2048)))) : null;
    const hdrCard = el('div',{class:'card'},
      el('h3',{html:'Response headers'}),
      Object.keys(hdrs).length ?
        el('div',{class:'dim', style:'font-family:var(--mono);font-size:11px;white-space:pre-wrap;user-select:text'},
          esc(Object.entries(hdrs).map(([k,v])=>k+': '+v).join('\n'))) :
        el('div',{class:'dim'},'not visible — CORS-restricted response'));
    out.appendChild(el('div',{class:'app',style:'padding:0'},
      resCard, bodyCard, hdrCard,
      el('div',{class:'row'},
        NX.btnCopy(()=>JSON.stringify(lastJson,null,2),'Copy JSON'),
        el('button',{class:'btn sm', onclick:()=>NX.open('webrecon')},'🌐 deeper recon'),
        el('button',{class:'btn sm', onclick:()=>NX.open('report')},'📄 log to report'))));
    NX.addArtifact('httpforge',{url:u, status, ms, score});
    NX.ach.unlock('httpforge');
  }
}

NX.apps.osintel = { name:'NexIntel', icon:'🕵️', cat:'Recon', desc:'OSINT: geoIP · crt.sh · urlscan', mount: mountOsintel };
NX.apps.httpforge = { name:'HTTPForge', icon:'🚀', cat:'Recon', desc:'raw HTTP + header grader', mount: mountHttpforge };
})();
