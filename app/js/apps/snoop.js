/* ============================================================
 * APP: Network Snoop — REAL network intelligence
 *  - DNS records via DNS-over-HTTPS (real public resolver)
 *  - GeoIP / ASN lookup via ipwho.is (real)
 *  - Certificate-transparency subdomains via crt.sh (real)
 *  - Live browser network info (navigator.connection + Resource Timing)
 *  - Host-bridge execution of tcpdump/tshark/nmap WHEN installed on the host
 * HONEST: each result is labeled REAL (browser), REAL (host via bridge),
 * or NOT POSSIBLE (why). No fake packet captures, no invented scans.
 * ============================================================ */
(() => {
  function mountSnoop(body){
    const target=el('input',{type:'text',value:'example.com',placeholder:'domain or IP'});
    const err=el('div',{class:'err'});
    const results=el('div',{});
    const tabsBox=el('div',{class:'row',style:'flex-wrap:wrap;gap:6px'});
    const actions={
      'dig (DoH A/AAAA/MX/TXT)':dns,
      'GeoIP + ASN':geo,
      'cert-transparency subs':ct,
      'live browser net info':browserInfo,
      'host tcpdump/tshark/nmap':hostTools
    };
    Object.keys(actions).forEach(function(k){
      tabsBox.appendChild(el('button',{class:'btn sm',onclick:()=>actions[k]()},k));
    });

    function section(title, real, build){
      const c=el('div',{class:'card',style:'margin-bottom:8px'});
      c.appendChild(el('div',{class:'row'},el('h3',{html:title}),el('div',{class:'spacer'}),
        el('span',{class:'tag '+real.cls},real.label)));
      build(c); results.appendChild(c);
    }
    function kv(host,k,v){
      host.appendChild(el('div',{class:'row',style:'justify-content:space-between;border-bottom:1px solid var(--stroke);padding:3px 0'},
        el('span',{class:'dim',style:'font-size:11px'},k),el('span',{class:'mono',style:'font-size:11px;word-break:break-all'},String(v))));
    }
    async function dns(){
      results.innerHTML=''; err.textContent=''; const t=target.value.trim();
      const card=el('div',{class:'card'});
      card.appendChild(el('div',{class:'row'},el('h3',{html:'🔎 DNS lookup — '+esc(t)}),el('div',{class:'spacer'}),
        el('span',{class:'tag ok'},'REAL · DNS-over-HTTPS')));
      card.appendChild(el('div',{class:'dim',style:'font-size:11px;margin-bottom:8px'},
        'Queries dns.google over HTTPS — a genuine DNS resolution from the browser (not a simulated scan).'));
      results.appendChild(card);
      try{
        for(const type of ['A','AAAA','MX','TXT']){
          const j=await NX.netJSONAny('https://dns.google/resolve?name='+encodeURIComponent(t)+'&type='+type);
          const rows=(j.Answer||[]).map(r=>r.data).slice(0,10);
          kv(card,type, rows.length?rows.join(' | '):'(none)');
        }
        kv(card,'status', j.Status===0?'NOERROR':'rcode '+j.Status);
      }catch(e){ err.textContent='DNS lookup failed (offline?): '+e.message; }
    }
    async function geo(){
      results.innerHTML=''; err.textContent=''; const t=target.value.trim();
      try{
        const j=await NX.netJSON('https://ipwho.is/'+encodeURIComponent(t));
        section('📍 GeoIP + ASN — '+esc(t),{label:'REAL · ipwho.is',cls:'ok'},function(c){
          [['IP',j.ip],['city',j.city],['region',j.region],['country',j.country],['ISP/org',j.connection&&j.connection.isp],
           ['ASN',j.connection&&j.connection.asn],['timezone',j.timezone&&j.timezone.id],
           ['lat/lon',j.latitude+', '+j.longitude]].forEach(function(p){kv(c,p[0],p[1]||'—');});
        });
      }catch(e){ err.textContent='GeoIP failed: '+e.message; }
    }
    async function ct(){
      results.innerHTML=''; err.textContent=''; const t=target.value.trim();
      try{
        const j=await NX.netJSON('https://crt.sh/?q=%25.'+encodeURIComponent(t)+'&output=json');
        const subs=[...new Set((j||[]).map(x=>x.name_value).filter(Boolean))].slice(0,40);
        section('🔏 Certificate-transparency subdomains — '+esc(t),{label:'REAL · crt.sh',cls:'ok'},function(c){
          kv(c,'subdomains found',subs.length);
          subs.forEach(function(s){kv(c,'•',s);});
          if(!subs.length)c.appendChild(el('div',{class:'dim'},'no certificates found'));
        });
      }catch(e){ err.textContent='CT lookup failed: '+e.message; }
    }
    function browserInfo(){
      results.innerHTML=''; err.textContent='';
      section('💻 Live browser network info',{label:'REAL · browser APIs',cls:'ok'},function(c){
        const n=navigator, cn=n.connection||n.mozConnection;
        [['onLine',n.onLine],['effectiveType',cn&&cn.effectiveType],['downlink',cn&&cn.downlink+' Mb/s'],
         ['rtt',cn&&cn.rtt+' ms'],['saveData',cn&&cn.saveData],['language',n.language],
         ['cookies enabled',n.cookieEnabled]].forEach(function(p){kv(c,p[0],p[1]);});
        const res=performance.getEntriesByType('resource').slice(-8);
        c.appendChild(el('div',{class:'dim',style:'font-size:11px;margin-top:8px'},'Recent resource timings (real):'));
        res.forEach(function(r){kv(c,r.name.split('/').pop().slice(0,28),Math.round(r.duration)+' ms');});
      });
    }
    async function hostTools(){
      results.innerHTML=''; err.textContent='';
      section('🔌 Host network tools (via Host Bridge)',{label:'REAL · host binaries',cls:'info'},function(c){
        const t=target.value.trim();
        c.appendChild(el('div',{class:'dim',style:'font-size:11px;margin-bottom:8px'},
          'These run as REAL native binaries on your computer through the user-launched bridge agent. Requires scripts/nx-bridge.js running AND the tool installed on the host. The agent logs every execution.'));
        const cmds=[['tcpdump -c 5 -n','live packet capture (5 packets)'],['tshark -c 5','packet capture via tshark'],
          ['nmap -F '+t,'fast port scan (host network)'],['ping -c 4 '+t,'ICMP reachability'],
          ['traceroute '+t,'path trace']];
        cmds.forEach(function(pair){
          c.appendChild(el('div',{class:'card',style:'margin:6px 0;padding:8px'},
            el('div',{class:'row'},el('b',{class:'mono',style:'font-size:11px'},pair[0]),el('div',{class:'spacer'}),
              el('span',{class:'dim',style:'font-size:10px'},pair[1]),
              el('button',{class:'btn sm',onclick:async function(){
                const out=el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap'});
                const holder=el('div',{style:'margin-top:6px'},out); this.parentNode.parentNode.appendChild(holder);
                const r=await NX.bridge.exec(pair[0].split(' ')[0],pair[0].split(' ').slice(1),20000);
                out.textContent = r.ok ? (r.stdout||'(no stdout)')+'\n'+(r.stderr?('STDERR: '+r.stderr):'')
                  : ('ERROR: '+(r.error||'failed')+' — bridge not connected or tool not installed');
              }},'▶ run'))));
        });
      });
    }

    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('div',{class:'row'},el('h3',{html:'📡 Network Snoop'}),el('div',{class:'spacer'}),
        el('span',{class:'tag warn'},'honest tiers')),
        el('div',{class:'dim',style:'font-size:11px;line-height:1.6;margin:6px 0'},
          'Real network intelligence only: DNS-over-HTTPS, GeoIP/ASN, certificate transparency, live browser connection stats, and genuine host binaries through the optional Host Bridge. Every result states how it was obtained. Raw-socket SYN scans, ARP poisoning and radio capture are NOT possible from a browser — the catalog explains why.'),
        el('div',{class:'row',style:'margin-top:8px'},target), tabsBox, err),
      results));
    browserInfo();
  }
  NX.apps.snoop = { name:'Network Snoop', icon:'🛰️', cat:'Recon',
    desc:'real DNS/GeoIP/CT + host packet tools via bridge', mount:mountSnoop };
})();
