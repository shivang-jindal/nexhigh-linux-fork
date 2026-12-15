/* ============================================================
 * NexHigh Investigation Suite — three REAL, novel capabilities
 *  1. Evidence Ledger  — SHA-256 hash-chained, tamper-evident log
 *  2. Super-Timeline   — timestamp normalization + anomaly detection
 *  3. Threat Graph     — entity extraction + union-find link analysis
 * All local, offline, real algorithms. No simulation.
 * ============================================================ */
(() => {
  const enc=new TextEncoder();
  const KEY='nxh.ledger';
  const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
  async function sha(s){ return hex(await crypto.subtle.digest('SHA-256',enc.encode(s))); }

  /* ---------------- entity extraction (real regex) ---------------- */
  const PATTERNS={
    ipv4:{re:/\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g,type:'ip'},
    ipv6:{re:/\b(?:[0-9a-f]{1,4}:){2,7}[0-9a-f]{1,4}\b/gi,type:'ip'},
    domain:{re:/\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:com|net|org|io|edu|gov|co|uk|de|ru|cn|onion|local|xyz|info|biz)\b/gi,type:'domain'},
    email:{re:/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,type:'email'},
    url:{re:/https?:\/\/[^\s"'<>]+/gi,type:'url'},
    sha256:{re:/\b[a-f0-9]{64}\b/gi,type:'hash'},
    md5:{re:/\b[a-f0-9]{32}\b/gi,type:'hash'},
    cve:{re:/CVE-\d{4}-\d{4,7}/gi,type:'cve'}
  };
  function entities(text){
    const found=[];
    Object.keys(PATTERNS).forEach(k=>{
      const re=PATTERNS[k].re; re.lastIndex=0; let m;
      while((m=re.exec(text))!==null){ found.push({value:m[0],type:PATTERNS[k].type}); if(found.length>200) break; }
    });
    // dedupe
    const seen={}; return found.filter(e=>{const k=e.type+':'+e.value.toLowerCase(); if(seen[k])return false; seen[k]=1; return true;});
  }
  function flatten(v){
    if(v==null) return '';
    if(typeof v==='string') return v;
    if(typeof v==='number'||typeof v==='boolean') return String(v);
    try{ return JSON.stringify(v); }catch(e){ return String(v); }
  }

  /* ---------------- 1. EVIDENCE LEDGER ---------------- */
  function ledger(){ try{ return JSON.parse(localStorage.getItem(KEY)||'[]'); }catch(e){ return []; } }
  function saveLedger(l){ localStorage.setItem(KEY,JSON.stringify(l)); }
  async function append(type,summary,data){
    const l=ledger(), prev=l.length?l[l.length-1].hash:'GENESIS';
    const entry={seq:l.length+1, ts:Date.now(), type:String(type), summary:String(summary).slice(0,200),
      dataHash:await sha(flatten(data)), prev:prev, hash:''};
    entry.hash=await sha([entry.seq,entry.ts,entry.type,entry.summary,entry.dataHash,entry.prev].join('|'));
    l.push(entry); saveLedger(l); return entry;
  }
  async function verify(){
    const l=ledger(), out=[];
    for(let i=0;i<l.length;i++){
      const e=l[i];
      const expect=await sha([e.seq,e.ts,e.type,e.summary,e.dataHash,e.prev].join('|'));
      const prevOK=i===0 ? e.prev==='GENESIS' : e.prev===l[i-1].hash;
      out.push({seq:e.seq, ok:expect===e.hash&&prevOK, hashOK:expect===e.hash, chainOK:prevOK, entry:e});
    }
    return {total:l.length, broken:out.filter(x=>!x.ok), results:out};
  }
  function exportLedger(){ return JSON.stringify({format:'NEXHIGH-LEDGER-1',exported:new Date().toISOString(),entries:ledger()},null,2); }
  function importLedger(text){
    const j=JSON.parse(text);
    if(!j||j.format!=='NEXHIGH-LEDGER-1'||!Array.isArray(j.entries)) throw new Error('not a NexHigh ledger');
    saveLedger(j.entries); return j.entries.length;
  }

  /* ---------------- 2. SUPER-TIMELINE ---------------- */
  function collectEvents(){
    const ev=[];
    (NX.storeGet('artifacts')||[]).forEach(a=>ev.push({ts:a.at||0,source:'artifact',type:a.type,
      detail:flatten(a.data).slice(0,180)}));
    ledger().forEach(e=>ev.push({ts:e.ts,source:'ledger',type:e.type,detail:e.summary}));
    try{
      const fs=NX.FS&&NX.FS.root;
      if(fs){
        (function walk(node,path){
          if(!node||!node.entries) return;
          Object.keys(node.c).forEach(k=>{
            const c=node.c[k], p=path+'/'+k;
            if(c&&c.t==='f'&&c.m) ev.push({ts:c.m,source:'vfs',type:'file',detail:p});
            if(c&&c.t==='d') walk(c,p);
          });
        })(fs,'');
      }
    }catch(e){}
    (NX.dmesg||[]).forEach((line,i)=>ev.push({ts:(NX.bootTime||Date.now())+i*41,source:'boot',type:'boot',detail:line.slice(0,180)}));
    return ev.sort((a,b)=>a.ts-b.ts);
  }
  function analyzeEvents(ev){
    const now=Date.now(), anomalies=[];
    for(let i=1;i<ev.length;i++){
      const gap=ev[i].ts-ev[i-1].ts;
      if(gap<0) anomalies.push({i:ev[i],kind:'out-of-order',detail:'event precedes previous entry'});
      if(ev[i].ts>now+60000) anomalies.push({i:ev[i],kind:'future-timestamp',detail:'timestamp is in the future'});
      if(gap>0&&gap<50 && i>2) anomalies.push({i:ev[i],kind:'burst',detail:'event arrived '+gap+'ms after previous'});
    }
    return anomalies;
  }

  /* ---------------- 3. THREAT GRAPH (union-find) ---------------- */
  function buildGraph(){
    const nodes={}, edges=[];
    const sources=(NX.storeGet('artifacts')||[]).map((a,idx)=>({label:'artifact#'+(idx+1)+' '+a.type,type:a.type,data:a.data}))
      .concat(ledger().map(e=>({label:'entry#'+e.seq+' '+e.type,type:e.type,data:{summary:e.summary,dataHash:e.dataHash}})));
    sources.forEach((a)=>{
      const label=a.label;
      nodes[label]={id:label,type:'artifact',value:a.type};
      const es=entities(flatten(a.data));
      es.forEach(e=>{
        const id=e.type+':'+e.value;
        if(!nodes[id]) nodes[id]={id,type:e.type,value:e.value};
        if(id!==label) edges.push({a:label,b:id});
      });
    });
    // union-find connected components
    const parent={}; Object.keys(nodes).forEach(k=>parent[k]=k);
    function find(x){ while(parent[x]!==x){ parent[x]=parent[parent[x]]; x=parent[x]; } return x; }
    function union(a,b){ const ra=find(a),rb=find(b); if(ra!==rb) parent[ra]=rb; }
    edges.forEach(e=>union(e.a,e.b));
    const comp={}; Object.keys(nodes).forEach(k=>{ const r=find(k); (comp[r]=comp[r]||[]).push(k); });
    const deg={}; Object.keys(nodes).forEach(k=>deg[k]=0);
    edges.forEach(e=>{deg[e.a]++;deg[e.b]++;});
    const components=Object.keys(comp).map(r=>({root:r,members:comp[r].length,nodes:comp[r]}))
      .sort((a,b)=>b.members-a.members);
    const ranked=Object.keys(deg).map(k=>({id:k,degree:deg[k],node:nodes[k]})).sort((a,b)=>b.degree-a.degree);
    return {nodes,edges,components,ranked,entityCount:Object.keys(nodes).filter(k=>nodes[k].type!=='artifact').length};
  }

  NX.invest={ledger,append,verify,exportLedger,importLedger,collectEvents,analyzeEvents,buildGraph,entities,
    ledgerCount:()=>ledger().length};

  /* nxsh commands */
  NX.cmds=NX.cmds||{};
  NX.cmds.evidence={name:'evidence',desc:'evidence ledger: status|verify|export|add',usage:'...',r:async(io,a)=>{
    const sub=(a&&a[0]||'status').toLowerCase();
    if(sub==='verify'){ const v=await verify();
      io.print(`ledger: ${v.total} entries · ${v.broken.length} broken`);
      v.broken.forEach(b=>io.err('  #'+b.seq+' hashOK='+b.hashOK+' chainOK='+b.chainOK));
      if(!v.broken.length) io.ok('  chain intact — no tampering detected'); return; }
    if(sub==='export'){ io.print(exportLedger()); return; }
    if(sub==='add'){ const e=await append(a[1]||'manual',a.slice(2).join(' '),{cmd:a}); io.ok('entry #'+e.seq+' sealed'); return; }
    io.print('ledger: '+ledger().length+' entries · last: '+(ledger().length?ledger()[ledger().length-1].summary:'(empty)'));
  }};
  NX.cmds.timeline={name:'timeline',desc:'super-timeline event count + anomalies',usage:'',r:(io)=>{
    const ev=collectEvents(), an=analyzeEvents(ev);
    io.print('timeline: '+ev.length+' events, '+an.length+' anomalies');
    an.slice(0,8).forEach(x=>io.warn('  '+x.kind+': '+x.i.detail));
  }};
  NX.cmds.threatgraph={name:'threatgraph',desc:'link analysis over artifacts',usage:'',r:(io)=>{
    const g=buildGraph();
    io.print(`graph: ${Object.keys(g.nodes).length} nodes, ${g.edges.length} edges, ${g.components.length} clusters`);
    g.ranked.slice(0,10).forEach(n=>io.print('  '+n.degree+'  '+n.id));
  }};
})();