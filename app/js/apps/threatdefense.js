/* ============================================================
 * Threat Defense apps — IOC Scanner, Beacon Detector, Incident Report
 * ============================================================ */
(() => {
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const sevClass=s=>s==='high'?'bad':s==='medium'?'warn':s==='low'?'info':'';

  function mountIOC(body){
    const stats=el('span',{class:'tag'},'—');
    const out=el('div',{style:'max-height:100%;overflow:auto'});
    const sevFilter=el('select',{},el('option',{value:''},'all severities'),
      el('option',{value:'high'},'high'),el('option',{value:'medium'},'medium'),
      el('option',{value:'low'},'low'),el('option',{value:'info'},'info'));
    function render(){
      const hits=NX.defense.scanIOCs(NX.defense.collectTargets());
      const f=sevFilter.value;
      const shown=f?hits.filter(h=>h.sev===f):hits;
      stats.textContent=hits.length+' hits · '+hits.filter(h=>h.sev==='high').length+' high';
      stats.className='tag '+(hits.some(h=>h.sev==='high')?'bad':'ok');
      out.innerHTML='';
      shown.slice(0,150).forEach(h=>out.appendChild(el('div',{class:'card',style:'margin-bottom:6px'},
        el('div',{class:'row'},el('b',{class:'mono'},h.id),el('span',{class:'tag '+sevClass(h.sev)},h.sev),
          el('div',{class:'spacer'}),el('span',{class:'dim',style:'font-size:10px'},h.type)),
        el('div',{style:'font-size:12px;margin-top:4px'},esc(h.label)),
        el('div',{class:'mono dim',style:'font-size:10px;margin-top:4px;word-break:break-all'},
          h.source+' ×'+h.count+' — '+esc(h.sample)))));
      if(!shown.length) out.appendChild(el('div',{class:'dim'},'No indicators matched.'));
    }
    sevFilter.addEventListener('change',render);
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('div',{class:'row'},el('h3',{html:'🔎 IOC Scanner'}),el('div',{class:'spacer'}),stats),
        el('div',{class:'dim',style:'font-size:11px;line-height:1.6;margin:6px 0'},
          'Real signature/heuristic matching over your virtual files, artifacts and evidence ledger. HONEST: these are leads, not proof — a human must validate every hit. Nothing is sent anywhere.'),
        el('div',{class:'row',style:'margin-top:8px'},sevFilter)),out));
    render();
  }

  function mountBeacon(body){
    const out=el('div',{});
    const stats=el('span',{class:'tag'},'—');
    function render(){
      const b=NX.defense.detectBeacons();
      stats.textContent=b.gaps+' gaps · '+b.patterns.length+' patterns';
      stats.className='tag '+(b.patterns.length?'warn':'ok');
      out.innerHTML='';
      out.appendChild(el('div',{class:'card'},el('div',{class:'dim',style:'font-size:11px'},b.note)));
      b.patterns.forEach(p=>out.appendChild(el('div',{class:'card',style:'margin-bottom:6px'},
        el('div',{class:'row'},el('b',{},'~'+p.intervalSec+' seconds'),el('div',{class:'spacer'}),
          el('span',{class:'tag warn'},p.confidence+'% confidence')),
        el('div',{class:'dim',style:'font-size:11px;margin-top:4px'},p.occurrences+' near-equal intervals detected'))));
      if(!b.patterns.length) out.appendChild(el('div',{class:'dim'},'No recurring intervals found in current data.'));
    }
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('div',{class:'row'},el('h3',{html:'📶 Beacon Detector'}),el('div',{class:'spacer'}),stats),
        el('div',{class:'dim',style:'font-size:11px;line-height:1.6;margin:6px 0'},
          'Real interval math over event timestamps: buckets gaps to the nearest second and flags recurring near-equal intervals (a classic beaconing indicator). Legitimate scheduled tasks also produce patterns — this is a lead, not a verdict.')),out));
    render();
  }

  function mountReport(body){
    const out=el('div',{});
    const buildBtn=el('button',{class:'btn primary'},'📄 Build incident report');
    const dlMd=el('button',{class:'btn sm',onclick:()=>{
      if(window.__nxReport) NX.download('nexhigh-incident-report.md',NX.defense.reportMarkdown(window.__nxReport));
      else NX.toast('Report','build a report first','warn');
    }},'⬇ Download Markdown');
    const dlJson=el('button',{class:'btn sm',onclick:()=>{
      if(window.__nxReport) NX.download('nexhigh-incident-report.json',JSON.stringify(window.__nxReport,null,2));
    }},'⬇ Download JSON');
    buildBtn.addEventListener('click',async()=>{
      out.innerHTML='<div class="dim">building…</div>';
      const r=await NX.defense.buildReport(); window.__nxReport=r;
      out.innerHTML='';
      out.appendChild(el('div',{class:'card'},
        el('div',{class:'row'},el('h3',{html:'✅ Report ready'}),el('div',{class:'spacer'}),
          el('span',{class:'tag ok'},'SHA-256 anchored')),
        el('div',{class:'kv'},
          el('div',{class:'k'},'report hash'),el('div',{class:'v mono',style:'word-break:break-all'},r.hash),
          el('div',{class:'k'},'IOC hits'),el('div',{class:'v'},String(r.summary.iocHits)),
          el('div',{class:'k'},'high severity'),el('div',{class:'v'},String(r.summary.highSeverity)),
          el('div',{class:'k'},'ledger entries'),el('div',{class:'v'},String(r.summary.ledgerEntries)),
          el('div',{class:'k'},'chain intact'),el('div',{class:'v'},String(r.summary.chainIntact)),
          el('div',{class:'k'},'beacon patterns'),el('div',{class:'v'},String(r.summary.beaconPatterns)))));
      const md=el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;max-height:260px;overflow:auto'},
        NX.defense.reportMarkdown(r));
      out.appendChild(el('div',{class:'card'},el('b',{},'Preview'),md));
      out.appendChild(el('div',{class:'card'},el('b',{},'Handoff — read this'),
        el('div',{class:'dim',style:'font-size:12px;line-height:1.6;margin-top:6px'},esc(r.handoff))));
    });
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('div',{class:'row'},el('h3',{html:'📄 Incident Report'}),el('div',{class:'spacer'}),buildBtn),
        el('div',{class:'dim',style:'font-size:11px;line-height:1.6;margin:6px 0'},
          'Builds a structured, reviewable report anchored to the Evidence Ledger hash. You review and send it through authorized channels. This system NEVER transmits data automatically — no email, no network, no hidden recipients.'),
        el('div',{class:'row',style:'margin-top:8px'},dlMd,dlJson)),out));
  }

  NX.apps.iocscan={name:'IOC Scanner',icon:'🔎',cat:'Forensics',desc:'real indicator scanning over VFS + artifacts',mount:mountIOC};
  NX.apps.beacon={name:'Beacon Detector',icon:'📶',cat:'Forensics',desc:'periodic interval analysis',mount:mountBeacon};
  NX.apps.irreport={name:'Incident Report',icon:'📄',cat:'Ops',desc:'reviewable hash-anchored report',mount:mountReport};
})();
