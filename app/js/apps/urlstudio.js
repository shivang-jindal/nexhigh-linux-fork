/* ============================================================
 * APP: URL Studio — REAL WHATWG URL parsing + security heuristics
 * ============================================================ */
(() => {
  function isIPv4(s){ return /^\d{1,3}(\.\d{1,3}){3}$/.test(s); }
  function isIPv6(s){ return s.startsWith('[') && s.endsWith(']'); }
  function analyze(raw){
    const u=new URL(raw);
    const q=[...u.searchParams.entries()];
    const flags=[];
    if(isIPv4(u.hostname)||isIPv6(u.hostname)) flags.push({t:'IP literal host',d:'the host is an IP address, not a domain name'});
    if(u.username||u.password) flags.push({t:'credentials in URL',d:'user:pass@ form can hide the real host — phishing technique'});
    const suspicious=[/\u0430/i,/\u0435/i,/\u043e/i,/\u0440/i,/\u0441/i,/\u0445/i];
    if(suspicious.some(r=>r.test(u.hostname))) flags.push({t:'possible homograph',d:'non-Latin characters in hostname may look like Latin letters'});
    if(u.port && !['80','443'].includes(u.port)) flags.push({t:'unusual port',d:'non-standard port '+u.port});
    if(u.protocol==='http:') flags.push({t:'plain HTTP',d:'traffic is not encrypted'});
    if(u.pathname.split('/').some(function(seg){ try{ decodeURIComponent(seg); return false; }catch(e){ return true; } }))
      flags.push({t:'malformed percent-encoding',d:'path contains invalid % sequences'});
    return {
      href:u.href, protocol:u.protocol, host:u.host, hostname:u.hostname, port:u.port||'(default)',
      pathname:u.pathname, search:u.search, hash:u.hash, username:u.username||'(none)', password:u.password||'(none)',
      origin:u.origin, q, flags,
      isIPv4:isIPv4(u.hostname), isIPv6:isIPv6(u.hostname)
    };
  }

  function mountUrl(body){
    const input=el('input',{type:'text',value:'https://user:pass@sub.example.com:8443/a/b?x=1&y=hello%20world#frag'});
    const run=el('button',{class:'btn primary'},'Analyze');
    const err=el('div',{class:'err'});
    const out=el('div',{});
    input.addEventListener('keydown',e=>{if(e.key==='Enter')run.click();});
    function render(){
      out.innerHTML=''; err.textContent='';
      let a;
      try{ a=analyze(input.value); }catch(e){ err.textContent='invalid URL: '+e.message; return; }
      const kv=el('div',{class:'kv'});
      [['normalized URL',a.href],['protocol',a.protocol],['host',a.host],['hostname',a.hostname],
       ['port',a.port],['origin',a.origin],['path',a.pathname],['query',a.search||'(none)'],
       ['fragment',a.hash||'(none)'],['username',a.username],['password',a.password]].forEach(function(p){
        kv.appendChild(el('div',{class:'k'},p[0])); kv.appendChild(el('div',{class:'v mono',style:'word-break:break-all'},p[1]));
      });
      const card=el('div',{class:'card'},el('h3',{html:'🔗 Parsed components'}),kv);
      out.appendChild(card);

      const qcard=el('div',{class:'card'},el('h3',{html:'Query parameters ('+a.q.length+')'}));
      if(!a.q.length) qcard.appendChild(el('div',{class:'dim'},'(none)'));
      a.q.forEach(function(pair){
        qcard.appendChild(el('div',{class:'row',style:'justify-content:space-between;border-bottom:1px solid var(--stroke);padding:4px 0'},
          el('span',{class:'mono'},esc(pair[0])),el('span',{class:'mono',style:'color:var(--accent)'},esc(pair[1]))));
      });
      out.appendChild(qcard);

      const fcard=el('div',{class:'card'},el('h3',{html:'🛡 Security heuristics'}));
      if(!a.flags.length) fcard.appendChild(el('div',{class:'dim'},'No flagged indicators.'));
      a.flags.forEach(function(f){
        fcard.appendChild(el('div',{style:'margin-bottom:6px'},
          el('b',{style:'color:var(--warn)'},'• '+f.t), el('div',{class:'dim',style:'font-size:11px'},f.d)));
      });
      out.appendChild(fcard);

      const snippets=el('div',{class:'card'},el('h3',{html:'Ready-to-use snippets'}),
        el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap'},esc("curl -i '"+a.href+"'\nawait fetch("+JSON.stringify(a.href)+")")));
      out.appendChild(snippets);
    }
    run.addEventListener('click',render);
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{html:'🌐 URL Studio'}),
        el('div',{class:'dim',style:'font-size:11px;line-height:1.6;margin:6px 0'},
          'Real WHATWG URL parsing — components, punycode/IDN handling, decoded query parameters, and phishing-oriented heuristics (IP-literal hosts, embedded credentials, homographs, unusual ports). All computed locally.'),
        el('div',{class:'row'},input,run),err),out));
    render();
  }
  NX.apps.urlstudio = { name:'URL Studio', icon:'🌐', cat:'Recon',
    desc:'real URL parsing + phishing heuristics', mount:mountUrl };
})();
