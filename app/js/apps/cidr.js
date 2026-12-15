/* ============================================================
 * APP: Subnet Calculator — REAL IPv4 subnet math
 * Pure computation on 32-bit addresses. No network calls, no fakes.
 * ============================================================ */
(() => {
  function ipToInt(ip){
    const p = String(ip).trim().split('.');
    if(p.length !== 4) return null;
    let n = 0;
    for(const o of p){
      if(!/^\d+$/.test(o)) return null;
      const v = parseInt(o, 10);
      if(v < 0 || v > 255) return null;
      n = n * 256 + v;
    }
    return n;             // 0 .. 4294967295 (safe as a JS number)
  }
  function intToIp(n){
    n = n >>> 0;
    return [ (n>>>24)&255, (n>>>16)&255, (n>>>8)&255, n&255 ].join('.');
  }
  function maskFor(prefix){
    const p = parseInt(prefix, 10);
    if(isNaN(p) || p < 0 || p > 32) return null;
    if(p === 0) return 0;
    return ((Math.pow(2,32) - Math.pow(2, 32 - p)) >>> 0);
  }
  function parseInput(raw){
    let s = String(raw||'').trim();
    // forms: 192.168.1.5/24  |  192.168.1.5 255.255.255.0  |  192.168.1.5
    let prefix = null;
    if(s.indexOf('/') >= 0){
      const parts = s.split('/'); s = parts[0]; prefix = parts[1];
    } else if(/\d+\.\d+\.\d+\.\d+/.test(s) && s.indexOf(' ') >= 0){
      const parts = s.split(/\s+/);
      const m = ipToInt(parts[1]);
      if(m != null){ s = parts[0]; prefix = String(32 - Math.clz32((~m) >>> 0) + 0); }
    }
    const ip = ipToInt(s);
    if(ip == null) return { error:'invalid IPv4 address (need four octets 0-255)' };
    if(prefix == null) prefix = 24;
    prefix = parseInt(prefix, 10);
    const mask = maskFor(prefix);
    if(mask == null) return { error:'prefix must be 0-32' };
    return { ip, prefix, mask };
  }
  function ipClass(first){
    if(first === 127) return 'loopback';
    if(first >= 1 && first <= 126) return 'A';
    if(first >= 128 && first <= 191) return 'B';
    if(first >= 192 && first <= 223) return 'C';
    if(first >= 224 && first <= 239) return 'D (multicast)';
    return 'E (reserved)';
  }
  function scope(ip){
    const a = (ip>>>24)&255, b = (ip>>>16)&255;
    if(a === 10) return 'private (RFC1918)';
    if(a === 127) return 'loopback';
    if(a === 169 && b === 254) return 'link-local (RFC3927)';
    if(a === 172 && b >= 16 && b <= 31) return 'private (RFC1918)';
    if(a === 192 && b === 168) return 'private (RFC1918)';
    if(a === 100 && b >= 64 && b <= 127) return 'shared (CGNAT, RFC6598)';
    if(a >= 224) return 'multicast/reserved';
    return 'public / global';
  }
  function calculate(parsed){
    const { ip, prefix, mask } = parsed;
    const network = (ip & mask) >>> 0;
    const inv = (~mask) >>> 0;
    const broadcast = (network | inv) >>> 0;
    const total = Math.pow(2, 32 - prefix);
    let usable = Math.max(0, total - 2);
    if(prefix === 31) usable = 2;      // RFC3021 point-to-point
    if(prefix === 32) usable = 1;      // single host
    const firstHost = prefix >= 31 ? network : ((network + 1) >>> 0);
    const lastHost  = prefix >= 31 ? broadcast : ((broadcast - 1) >>> 0);
    return {
      ip: intToIp(ip), prefix, mask: intToIp(mask), wildcard: intToIp(inv),
      network: intToIp(network), broadcast: intToIp(broadcast),
      firstHost: intToIp(firstHost), lastHost: intToIp(lastHost),
      total, usable, class: ipClass((ip>>>24)&255), scope: scope(ip),
      binary: [ (ip>>>24)&255, (ip>>>16)&255, (ip>>>8)&255, ip&255 ]
        .map(o=>o.toString(2).padStart(8,'0')).join('.'),
      netBinary: [ (network>>>24)&255, (network>>>16)&255, (network>>>8)&255, network&255 ]
        .map(o=>o.toString(2).padStart(8,'0')).join('.')
    };
  }
  // VLSM: given needed host count, smallest prefix that fits
  function vlsm(hosts){
    hosts = parseInt(hosts, 10);
    if(isNaN(hosts) || hosts < 1) return null;
    let prefix = 32;
    while(prefix > 0 && Math.pow(2, 32 - prefix) - 2 < hosts) prefix--;
    if(hosts <= 2) prefix = 31;
    if(hosts === 1) prefix = 32;
    return { prefix, hosts: Math.pow(2, 32 - prefix) - (prefix >= 31 ? 0 : 2), mask: intToIp(maskFor(prefix)) };
  }

  function mountCidr(body){
    const input = el('input',{type:'text', value:'192.168.1.42/24', placeholder:'192.168.1.42/24'});
    const go = el('button',{class:'btn primary'},'Calculate');
    const rows = el('div',{class:'kv'});
    const err = el('div',{class:'err'});
    const subBox = el('div',{class:'card'});

    function pair(k,v,cls){ rows.appendChild(el('div',{class:'k'},k)); rows.appendChild(el('div',{class:'v'+(cls?' '+cls:'')},v)); }

    function render(){
      rows.innerHTML=''; err.textContent='';
      const parsed = parseInput(input.value);
      if(parsed.error){ err.textContent = parsed.error; return; }
      const r = calculate(parsed);
      pair('input IP', r.ip);
      pair('prefix', '/'+r.prefix);
      pair('subnet mask', r.mask);
      pair('wildcard mask', r.wildcard);
      pair('network address', r.network);
      pair('broadcast address', r.broadcast);
      pair('first usable host', r.firstHost);
      pair('last usable host', r.lastHost);
      pair('total addresses', r.total.toLocaleString());
      pair('usable hosts', r.usable.toLocaleString());
      pair('IP class', r.class);
      pair('scope', r.scope);
      pair('binary (IP)', r.binary);
      pair('binary (network)', r.netBinary);
    }
    go.addEventListener('click', render);
    input.addEventListener('keydown', e=>{ if(e.key==='Enter') render(); });

    // VLSM planner sub-panel
    const hostsInput = el('input',{type:'number', value:'50', min:'1', style:'width:140px'});
    const vlsmBtn = el('button',{class:'btn sm'},'Find subnet');
    const vlsmOut = el('div',{class:'dim'});
    vlsmBtn.addEventListener('click', ()=>{
      const v = vlsm(hostsInput.value);
      if(!v){ vlsmOut.textContent='enter a host count ≥ 1'; return; }
      vlsmOut.innerHTML = 'Smallest block for <b>'+esc(hostsInput.value)+'</b> hosts: <b style="color:var(--accent)">/'+v.prefix+'</b> '
        + '· mask '+v.mask+' · '+v.hosts.toLocaleString()+' usable addresses';
    });
    subBox.appendChild(el('div',{class:'row'},el('b',{},'VLSM planner — '),hostsInput,vlsmBtn));
    subBox.appendChild(vlsmOut);

    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'}, el('h3',{html:'🌐 IPv4 Subnet Calculator'}),
        el('div',{class:'dim',style:'font-size:11px;margin-bottom:8px'},
          'Real 32-bit IPv4 math — network/broadcast, usable host range, masks, binary and public/private scope. All computed locally.'),
        el('div',{class:'row'},input,go), err, el('div',{style:'margin-top:12px'},rows)),
      subBox));
    render();
  }

  NX.apps.cidr = { name:'Subnet Calculator', icon:'🔢', cat:'Recon',
    desc:'real IPv4 CIDR math + VLSM planner', mount:mountCidr };
})();
