/* ============================================================
 * Investigation Suite apps — real algorithms, real output
 * ============================================================ */
(() => {
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

  /* ---------- 1. Evidence Ledger ---------- */
  function mountLedger(body){
    const status=el('span',{class:'tag'},'—');
    const list=el('div',{style:'max-height:100%;overflow:auto'});
    const note=el('div',{class:'dim',style:'font-size:11px;line-height:1.6;margin:6px 0'},
      'Tamper-evident chain: every entry stores SHA-256 of its content AND the previous entry\'s hash. Changing any past entry breaks the chain — Verify recomputes every hash and pinpoints the broken link. This is real cryptography, not a display.');
    function render(){
      list.innerHTML='';
      const l=NX.invest.ledger();
      status.textContent=l.length+' entries'; status.className='tag '+(l.length?'ok':'');
      if(!l.length){list.appendChild(el('div',{class:'dim'},'No entries yet. Add one below or run tools that record artifacts.'));return;}
      l.slice().reverse().forEach(e=>{
        list.appendChild(el('div',{class:'card',style:'margin-bottom:6px'},
          el('div',{class:'row'},el('b',{},'#'+e.seq+' '+esc(e.type)),el('div',{class:'spacer'}),
            el('span',{class:'dim',style:'font-size:10px'},new Date(e.ts).toLocaleString())),
          el('div',{style:'font-size:12px;margin-top:4px'},esc(e.summary)),
          el('div',{class:'mono dim',style:'font-size:10px;word-break:break-all;margin-top:4px'},
            'data: '+e.dataHash.slice(0,32)+'…  ·  prev: '+e.prev.slice(0,16)+'…\nhash: '+e.hash)));
      });
    }
    const addT=el('input',{type:'text',placeholder:'type',style:'width:140px'});
    const addS=el('input',{type:'text',placeholder:'summary'});
    const addBtn=el('button',{class:'btn sm'},'＋ Seal entry');
    addBtn.addEventListener('click',async()=>{
      await NX.invest.append(addT.value||'manual',addS.value||'operator entry',{note:addS.value});
      addS.value=''; render(); NX.toast('Evidence Ledger','entry sealed & chained','ok');
    });
    const verifyBtn=el('button',{class:'btn primary sm'},'✔ Verify chain');
    const verifyOut=el('div',{});
    verifyBtn.addEventListener('click',async()=>{
      verifyOut.innerHTML=''; const v=await NX.invest.verify();
      if(!v.broken.length) verifyOut.appendChild(el('div',{class:'tag ok'},'✓ chain intact — '+v.total+' entries verified'));
      else v.broken.forEach(b=>verifyOut.appendChild(el('div',{class:'tag bad',style:'margin-top:4px'},
        '✘ #'+b.seq+' broken (hashOK='+b.hashOK+', chainOK='+b.chainOK+')')));
    });
    const expBtn=el('button',{class:'btn sm',onclick:()=>NX.download('nexhigh-ledger.json',NX.invest.exportLedger())},'⬇ Export');
    const impI=el('input',{type:'file',accept:'.json',style:'display:none'});
    impI.addEventListener('change',()=>{ const f=impI.files[0]; if(!f)return; const r=new FileReader();
      r.onload=()=>{try{const n=NX.invest.importLedger(r.result);render();NX.toast('Ledger','imported '+n+' entries','ok');}
        catch(e){NX.toast('Ledger',e.message,'bad');}}; r.readAsText(f); });
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('div',{class:'row'},el('h3',{html:'🔗 Evidence Ledger'}),el('div',{class:'spacer'}),status),note,
        el('div',{class:'row'},verifyBtn,expBtn,el('button',{class:'btn sm',onclick:()=>impI.click()},'⬆ Import'),impI),verifyOut),
      el('div',{class:'card'},el('div',{class:'row'},addT,addS,addBtn)),list));
    render();
  }

  /* ---------- 2. Super-Timeline ---------- */
  function mountTimeline(body){
    const out=el('div',{style:'max-height:100%;overflow:auto'});
    const stats=el('span',{class:'tag'},'—');
    const filter=el('input',{type:'text',placeholder:'filter text…'});
    function render(){
      const ev=NX.invest.collectEvents(), an=NX.invest.analyzeEvents(ev);
      const q=filter.value.toLowerCase();
      stats.textContent=ev.length+' events · '+an.length+' anomalies';
      stats.className='tag '+(an.length?'warn':'ok');
      out.innerHTML='';
      const anMap={}; an.forEach(a=>anMap[a.i]=a.kind);
      ev.filter(e=>!q||e.detail.toLowerCase().indexOf(q)>=0).slice(-250).forEach((e,i)=>{
        const kind=anMap[e];
        out.appendChild(el('div',{class:'row',style:'border-bottom:1px solid var(--stroke);padding:3px 0;font-size:11px'},
          el('span',{class:'mono dim',style:'width:190px'},new Date(e.ts).toLocaleString()),
          el('span',{class:'tag',style:'width:80px'},e.source),
          el('span',{style:'width:80px'},e.type),
          el('span',{style:'flex:1;word-break:break-all'},esc(e.detail)),
          kind?el('span',{class:'tag warn'},kind):null));
      });
    }
    filter.addEventListener('input',render);
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('div',{class:'row'},el('h3',{html:'⏱ Super-Timeline'}),el('div',{class:'spacer'}),stats),
        el('div',{class:'dim',style:'font-size:11px;line-height:1.6;margin:6px 0'},
          'Merges timestamps from artifacts, the evidence ledger, virtual files and the boot log into one chronological stream — then applies real anomaly detection: out-of-order events, future timestamps and sub-50ms bursts. This is standard forensic timeline analysis, computed locally.'),
        el('div',{class:'row',style:'margin-top:8px'},filter)),
      out));
    render();
  }

  /* ---------- 3. Threat Graph ---------- */
  function mountGraph(body){
    const stats=el('span',{class:'tag'},'—');
    const out=el('div',{style:'max-height:100%;overflow:auto'});
    const detail=el('div',{class:'card'});
    function render(){
      const g=NX.invest.buildGraph();
      stats.textContent=Object.keys(g.nodes).length+' nodes · '+g.edges.length+' edges · '+g.components.length+' clusters';
      stats.className='tag ok';
      out.innerHTML='';
      g.ranked.slice(0,60).forEach(n=>{
        const bar=Math.min(100,n.degree*18);
        out.appendChild(el('div',{class:'row',style:'cursor:pointer;border-bottom:1px solid var(--stroke);padding:5px 0',
          onclick:()=>{detail.innerHTML='';detail.appendChild(el('h3',{html:'Entity details'}));
            detail.appendChild(el('div',{class:'kv'},
              el('div',{class:'k'},'id'),el('div',{class:'v mono'},esc(n.id)),
              el('div',{class:'k'},'type'),el('div',{class:'v'},n.node.type),
              el('div',{class:'k'},'degree'),el('div',{class:'v'},String(n.degree))));}},
          el('span',{class:'tag',style:'width:70px'},n.node.type),
          el('span',{class:'mono',style:'flex:1;word-break:break-all;font-size:11px'},esc(n.id)),
          el('div',{style:'width:120px;height:8px;background:var(--bg-4);border-radius:4px'},
            el('div',{style:'width:'+bar+'%;height:100%;background:var(--accent);border-radius:4px'})),
          el('span',{class:'mono',style:'width:30px'},n.degree)));
      });
      if(!g.ranked.length) out.appendChild(el('div',{class:'dim'},'No artifacts yet — run recon/forensics tools first, then reopen.'));
      detail.innerHTML='';
      detail.appendChild(el('h3',{html:'Largest clusters'}));
      g.components.slice(0,5).forEach((c,i)=>detail.appendChild(el('div',{class:'dim',style:'font-size:11px'},
        'Cluster '+(i+1)+': '+c.members+' linked entities')));
    }
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('div',{class:'row'},el('h3',{html:'🕸 Threat Graph'}),el('div',{class:'spacer'}),stats),
        el('div',{class:'dim',style:'font-size:11px;line-height:1.6;margin:6px 0'},
          'Extracts real entities (IPs, domains, emails, URLs, hashes, CVEs) from every artifact and links them with union-find connected components + degree centrality. Click a node for details. Real link analysis — no invented relationships.'),detail),
      out));
    render();
  }

  NX.apps.ledger={name:'Evidence Ledger',icon:'🔗',cat:'Forensics',desc:'SHA-256 tamper-evident chain of custody',mount:mountLedger};
  NX.apps.timeline={name:'Super-Timeline',icon:'⏱',cat:'Forensics',desc:'unified timeline + anomaly detection',mount:mountTimeline};
  NX.apps.threatgraph={name:'Threat Graph',icon:'🕸',cat:'Recon',desc:'real entity link analysis',mount:mountGraph};
})();
