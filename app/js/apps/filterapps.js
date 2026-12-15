/* ============================================================
 * Web Filter app — Blocksi-style policy and attempt log.
 * ============================================================ */
(() => {
  const F=NX.filter;
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  function mount(body){
    const pol=F.policy();
    const enable=el('input',{type:'checkbox'});enable.checked=pol.enabled;
    const mins=el('input',{type:'number',value:pol.dailyMinutes,min:'1',style:'width:70px'});
    const schOn=el('input',{type:'checkbox'});schOn.checked=pol.schedule.enabled;
    const s1=el('input',{type:'time',value:pol.schedule.start}),s2=el('input',{type:'time',value:pol.schedule.end});
    const cats=el('div',{style:'display:flex;flex-wrap:wrap;gap:8px'});
    Object.keys(F.CATS).forEach(cat=>{
      const cb=el('input',{type:'checkbox'});cb.checked=pol.blockedCategories.includes(cat);cb.dataset.cat=cat;
      cats.appendChild(el('label',{style:'display:inline-flex;gap:4px;align-items:center;font-size:11px'},cb,cat));
    });
    const allow=el('textarea',{rows:2,placeholder:'allowed domains, one per line'});allow.value=pol.allowlist.join('\n');
    const block=el('textarea',{rows:2,placeholder:'blocked domains, one per line'});block.value=pol.blocklist.join('\n');
    const save=el('button',{class:'btn primary'},'Save policy');
    const msg=el('div',{class:'dim',style:'font-size:11px;min-height:16px'});
    save.addEventListener('click',()=>{
      F.setPolicy({enabled:enable.checked,dailyMinutes:+mins.value||120,
        schedule:{enabled:schOn.checked,start:s1.value,end:s2.value},
        allowlist:allow.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean),
        blocklist:block.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean),
        blockedCategories:[...cats.querySelectorAll('input:checked')].map(x=>x.dataset.cat)});
      msg.textContent='policy saved locally';
    });
    const url=el('input',{type:'text',placeholder:'https://example.com'});
    const check=el('button',{class:'btn sm'},'Check URL');
    const result=el('div',{class:'tag'},'—');
    check.addEventListener('click',()=>{
      const r=F.check(url.value);
      result.textContent=r.allowed?('ALLOWED · '+r.category):('BLOCKED · '+r.reason);
      result.className='tag '+(r.allowed?'ok':'bad');
    });
    const req=el('button',{class:'btn sm'},'Request access');
    req.addEventListener('click',()=>{
      const r=F.check(url.value);
      F.request(url.value,r.reason,(NX.users&&NX.users.currentInfo().name)||'student');
      msg.textContent='access request sent to teacher log (local/console)';
    });
    const logs=el('div',{});
    function renderLogs(){
      logs.innerHTML='';
      const a=F.attempts().slice(0,20);
      if(!a.length){logs.appendChild(el('div',{class:'dim'},'No blocked attempts yet.'));return;}
      a.forEach(x=>logs.appendChild(el('div',{style:'border-bottom:1px solid var(--stroke);padding:4px 0;font-size:11px'},
        new Date(x.at).toLocaleTimeString()+'  '+esc(x.url.slice(0,70))+'  →  '+esc(x.reason))));
    }
    renderLogs();
    const reqs=el('div',{});
    function renderReqs(){
      reqs.innerHTML='';const l=F.requests().slice(0,10);
      if(!l.length){reqs.appendChild(el('div',{class:'dim'},'No requests.'));return;}
      l.forEach((r,i)=>reqs.appendChild(el('div',{class:'card',style:'margin-bottom:4px'},
        el('div',{style:'font-size:11px'},esc(r.student)+' · '+esc(r.url.slice(0,70))+' · '+r.status),
        el('div',{class:'row'},el('button',{class:'btn sm',onclick:()=>{F.decideRequest(i,true);renderReqs();msg.textContent='approved';}},'Approve'),
          el('button',{class:'btn sm',onclick:()=>{F.decideRequest(i,false);renderReqs();msg.textContent='denied';}},'Deny')))));
    }
    renderReqs();
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{html:'Web Filter / Classroom Controls'}),
        el('div',{class:'dim',style:'font-size:11px;margin:5px 0;line-height:1.6'},
          'Transparent filtering: categories, lists, daily minutes and allowed hours are stored locally in this browser. Blocked attempts and student access requests are logged for the teacher. Nothing is hidden or covert.'),
        el('div',{class:'row'},el('label',{},'Enabled'),enable,el('label',{},'Daily minutes'),mins,
          el('label',{},'Schedule'),schOn,s1,s2),cats,
        el('div',{style:'height:7px'}),allow,block,el('div',{style:'height:7px'}),save,msg),
      el('div',{class:'card'},el('h3',{html:'URL checker'}),
        el('div',{class:'row'},url,check,req),el('div',{style:'height:7px'}),result),
      el('div',{class:'card'},el('h3',{html:'Blocked attempts'}),logs),
      el('div',{class:'card'},el('h3',{html:'Access requests'}),reqs)));
  }
  NX.apps.webfilter={name:'Web Filter',icon:'shield',cat:'Education',desc:'Blocksi-style local web policy and logs',mount};
})();
