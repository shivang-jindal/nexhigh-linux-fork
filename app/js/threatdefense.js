/* ============================================================
 * NexHigh Threat Defense — REAL local analysis (no simulations)
 *  - IOC scanner: signature/heuristic matching over VFS + artifacts
 *  - Beacon detector: periodic-interval math over event timestamps
 *  - Incident report: structured, reviewable, hash-anchored export
 * HONEST: heuristics produce leads, not proof. Nothing is sent anywhere.
 * ============================================================ */
(() => {
  const enc=new TextEncoder();
  const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');

  /* ---------- local IOC signature set (heuristic, honest) ---------- */
  const IOCs=[
    {id:'IOC-DOM-001',type:'domain',re:/(?:^|\.)(?:onion|ru|cn|tk|ml|ga)\b/ig,label:'high-risk TLD',sev:'medium'},
    {id:'IOC-IP-001',type:'ip',re:/\b(?:127\.|0\.0\.0\.0|192\.168\.|10\.|172\.(?:1[6-9]|2\d|3[01])\.)/g,label:'private/loopback address in payload',sev:'low'},
    {id:'IOC-FILE-001',type:'path',re:/(?:\/etc\/passwd|\/etc\/shadow|\\windows\\system32\\)/ig,label:'sensitive system path reference',sev:'high'},
    {id:'IOC-CRED-001',type:'pattern',re:/(?:password|passwd|pwd|secret|api[_-]?key)\s*[:=]\s*\S{4,}/ig,label:'possible embedded credential',sev:'high'},
    {id:'IOC-ENC-001',type:'pattern',re:/\b[A-Za-z0-9+/]{80,}={0,2}\b/g,label:'long base64 blob (possible payload)',sev:'medium'},
    {id:'IOC-EXE-001',type:'path',re:/\.(?:exe|dll|scr|bat|vbs|ps1|sh)\b/ig,label:'executable/script filename',sev:'low'},
    {id:'IOC-CVE-001',type:'cve',re:/CVE-\d{4}-\d{4,7}/gi,label:'CVE reference',sev:'info'}
  ];

  function collectTargets(){
    const out=[];
    // VFS files
    try{
      const fs=NX.FS&&NX.FS.root;
      if(fs){
        (function walk(n,p){
          if(!n||n.t!=='d'||!n.c)return;
          Object.keys(n.c).forEach(k=>{
            const c=n.c[k], path=p+'/'+k;
            if(c&&c.t==='f') out.push({source:'vfs:'+path,text:String(c.c||'').slice(0,20000)});
            if(c&&c.t==='d') walk(c,path);
          });
        })(fs,'');
      }
    }catch(e){}
    // artifacts
    (NX.storeGet('artifacts')||[]).forEach((a,i)=>out.push({source:'artifact#'+(i+1)+' '+a.type,text:JSON.stringify(a.data||{})}));
    // ledger
    if(NX.invest&&NX.invest.ledger)
      NX.invest.ledger().forEach(e=>out.push({source:'ledger#'+e.seq,text:e.summary+' '+e.dataHash}));
    return out;
  }
  function scanIOCs(targets){
    const hits=[];
    targets.forEach(t=>{
      IOCs.forEach(sig=>{
        sig.re.lastIndex=0; let m,count=0,sample='';
        while((m=sig.re.exec(t.text))!==null){
          count++; if(!sample) sample=m[0].slice(0,80);
          if(count>50) break;
        }
        if(count) hits.push({id:sig.id,type:sig.type,label:sig.label,sev:sig.sev,source:t.source,count,sample});
      });
    });
    const order={high:0,medium:1,low:2,info:3};
    return hits.sort((a,b)=>order[a.sev]-order[b.sev]||b.count-a.count);
  }

  /* ---------- beacon detection: real interval analysis ---------- */
  function detectBeacons(){
    const ev=(NX.invest&&NX.invest.collectEvents?NX.invest.collectEvents():[]);
    const net=ev.filter(e=>e.type==='artifact'||e.source==='artifact');
    const ts=net.map(e=>e.ts).filter(x=>x>0).sort((a,b)=>a-b);
    const gaps=[]; for(let i=1;i<ts.length;i++) gaps.push(ts[i]-ts[i-1]);
    // cluster gaps into buckets of 1s and find recurring near-equal intervals (>=3 occurrences)
    const buckets={};
    gaps.forEach(g=>{ if(g<100||g>86400000)return; const b=Math.round(g/1000)*1000;
      buckets[b]=(buckets[b]||0)+1; });
    const patterns=Object.keys(buckets).map(Number).filter(b=>buckets[b]>=3)
      .sort((a,b)=>buckets[b]-buckets[a])
      .map(b=>({intervalMs:b,intervalSec:b/1000,occurrences:buckets[b],
        confidence:Math.min(99,Math.round(buckets[b]/gaps.length*100))}));
    return {events:net.length,gaps:gaps.length,patterns,
      note:'Recurring near-equal intervals are leads only — legitimate tools also poll on schedules.'};
  }

  /* ---------- incident report: reviewable, hash-anchored ---------- */
  async function buildReport(){
    const hits=scanIOCs(collectTargets());
    const beacon=detectBeacons();
    const chain=(NX.invest&&NX.invest.verify)?await NX.invest.verify():{total:0,broken:[]};
    const report={
      format:'NEXHIGH-IR-1', generated:new Date().toISOString(),
      operator:(NX.users&&NX.users.currentInfo?NX.users.currentInfo().display:'unknown'),
      summary:{iocHits:hits.length,highSeverity:hits.filter(h=>h.sev==='high').length,
        ledgerEntries:chain.total,chainIntact:chain.broken.length===0,
        beaconPatterns:beacon.patterns.length},
      iocHits:hits.slice(0,100), beacon:beacon,
      chain:{total:chain.total,broken:chain.broken.map(b=>b.seq)},
      handoff:'This report is for operator review. Send through authorized channels only. Agency contact on file: tips@fbi.gov (verify before use - the FBIs published public tip line is the website tips.fbi.gov / 1-800-CALL-FBI). No automatic transmission is performed by this system.'
    };
    report.hash=await (async()=>{
      const base=await crypto.subtle.digest('SHA-256',enc.encode(JSON.stringify(report)));
      return hex(base);
    })();
    return report;
  }
  function reportMarkdown(r){
    const L=[];
    L.push('# NexHigh Incident Report');
    L.push('Generated: '+r.generated+'  ');
    L.push('Operator: '+r.operator+'  ');
    L.push('Report SHA-256: `'+r.hash+'`');
    L.push('');
    L.push('## Summary');
    L.push('- IOC hits: '+r.summary.iocHits+' (high severity: '+r.summary.highSeverity+')');
    L.push('- Evidence ledger: '+r.summary.ledgerEntries+' entries, chain intact: '+r.summary.chainIntact);
    L.push('- Beacon patterns: '+r.summary.beaconPatterns);
    L.push('');
    L.push('## IOC hits');
    r.iocHits.forEach(h=>L.push('- **'+h.id+'** ['+h.sev+'] '+h.label+' — '+h.source+' ×'+h.count+' — `'+h.sample+'`'));
    if(!r.iocHits.length) L.push('- none');
    L.push('');
    L.push('## Beacon analysis');
    r.beacon.patterns.forEach(p=>L.push('- ~'+p.intervalSec+'s interval ×'+p.occurrences+' (confidence '+p.confidence+'%)'));
    if(!r.beacon.patterns.length) L.push('- no recurring intervals detected');
    L.push('');
    L.push('## Handoff');
    L.push(r.handoff);
    return L.join('\n');
  }

  NX.defense={scanIOCs,detectBeacons,buildReport,reportMarkdown,collectTargets,IOCs};
  NX.cmds.iocscan={name:'iocscan',desc:'scan VFS + artifacts for indicators',usage:'',r:(io)=>{
    const h=scanIOCs(collectTargets());
    io.print('IOC scan: '+h.length+' hits ('+h.filter(x=>x.sev==='high').length+' high)');
    h.slice(0,15).forEach(x=>io.print('  ['+x.sev+'] '+x.id+' '+x.label+' — '+x.source));
  }};
  NX.cmds.beacon={name:'beacon',desc:'detect periodic timing patterns',usage:'',r:(io)=>{
    const b=detectBeacons();
    io.print('beacon analysis: '+b.gaps+' gaps, '+b.patterns.length+' recurring patterns');
    b.patterns.slice(0,8).forEach(p=>io.print('  ~'+p.intervalSec+'s ×'+p.occurrences+' ('+p.confidence+'%)'));
  }};
  NX.cmds.irreport={name:'irreport',desc:'build reviewable incident report',usage:'',r:async(io)=>{
    const r=await buildReport();
    io.print('report '+r.hash.slice(0,16)+'… — '+r.summary.iocHits+' IOC hits, chain intact: '+r.summary.chainIntact);
    io.dim('Use the Incident Report app to review/export. Nothing is transmitted.');
  }};
})();