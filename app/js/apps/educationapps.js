/* ============================================================
 * Education apps — Student Mode and Teacher Console
 * ============================================================ */
(() => {
  const E=NX.edu;
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

  function mountStudent(body){
    const name=el('input',{type:'text',value:'Student',placeholder:'display name'});
    const code=el('input',{type:'text',placeholder:'teacher session code'});
    const url=el('input',{type:'text',value:'http://192.168.1.10:4321',placeholder:'teacher console URL (LAN)'});
    const allow=el('textarea',{rows:2,placeholder:'comma-separated allowed app ids (blank = all)'});
    allow.value='';
    const status=el('div',{class:'dim',style:'font-size:11px;min-height:18px'});
    const allApps=el('div',{class:'dim',style:'font-size:10px;max-height:90px;overflow:auto'});
    allApps.textContent=Object.keys(NX.apps).filter(x=>x.indexOf('hub_')!==0).join(', ');
    const log=el('div',{});
    function refresh(){
      const x=E.state();status.textContent='mode: '+x.mode+' · sharing: '+x.sharing+' · events: '+x.eventCount+' · errors: '+x.errors.length;
      log.innerHTML='';
      x.events.slice(0,20).forEach(e=>log.appendChild(el('div',{style:'border-bottom:1px solid var(--stroke);padding:3px 0;font-size:11px'},
        new Date(e.at).toLocaleTimeString()+'  '+e.type+'  '+esc(String(e.data).slice(0,80)))));
    }
    const start=el('button',{class:'btn sm'},'Start student session');
    start.addEventListener('click',()=>{E.startStudent(name.value,allow.value.split(',').map(x=>x.trim()).filter(Boolean));refresh();});
    const join=el('button',{class:'btn primary'},'Join teacher (consent)');
    join.addEventListener('click',async()=>{
      const r=await E.joinTeacher(code.value,url.value,name.value);
      status.textContent=r.ok?'joined — visible banner is on':'not joined';refresh();
    });
    const leave=el('button',{class:'btn sm'},'Leave / stop sharing');
    leave.addEventListener('click',()=>{E.leaveTeacher();refresh();});
    const examBtn=el('button',{class:'btn sm'},'Start exam (20 min)');
    examBtn.addEventListener('click',()=>{E.startExam(20,['Question 1 — answer in your notes','Question 2 — answer in your notes']);refresh();});
    const exportBtn=el('button',{class:'btn sm'},'Export my session log');
    exportBtn.addEventListener('click',async()=>{
      const x=E.state();
      await NX.downloads.request('nexhigh-student-session.json',JSON.stringify(x,null,2),'json');
    });
    body.appendChild(el('div',{class:'app'},
      el('img',{class:'edu-preview',src:'assets/previews/student.svg',alt:'Student edition preview'}),
      el('div',{class:'card'},el('h3',{html:'Student Mode'}),
        el('div',{class:'warn',style:'font-size:11px;line-height:1.6;margin:5px 0'},
          'Monitoring is transparent: a banner stays visible, only session status is shared, and you can leave at any time. No keystrokes, screenshots or clipboard are collected. This module is not a covert surveillance or bypass-proof lockdown tool.'),
        el('div',{class:'row'},name,start,leave),el('div',{style:'height:7px'}),
        el('div',{class:'row'},code,url,join),el('div',{style:'height:7px'}),
        el('label',{},'Allowed app ids (optional)'),allow,allApps,
        el('div',{style:'height:7px'}),el('div',{class:'row'},examBtn,exportBtn),status),
      el('div',{class:'card'},el('h3',{html:'Session events (local)'}),log)));
    refresh();
  }

  function mountTeacher(body){
    const info=el('div',{class:'dim',style:'font-size:11px;line-height:1.7'});
    info.textContent=
      'On the teacher Windows laptop, start the classroom server:\n'+
      '  node scripts/nx-classroom.js --code CLASS01 --port 4321\n\n'+
      'Students join by entering that code and your LAN address (e.g. http://192.168.1.10:4321). '+
      'They must explicitly consent; a visible banner stays on their screen. You receive only session '+
      'status events, exam state and error counts — never keystrokes, screen contents or clipboard.';
    const url=el('input',{type:'text',value:'http://127.0.0.1:4321',placeholder:'teacher console URL'});
    const code=el('input',{type:'text',value:'CLASS01',placeholder:'class code'});
    const load=el('button',{class:'btn primary'},'Refresh roster');
    const out=el('div',{});
    async function refresh(){
      out.innerHTML='<div class="dim">connecting…</div>';
      try{
        const r=await fetch(url.value.replace(/\/$/,'')+'/roster?code='+encodeURIComponent(code.value));
        const d=await r.json();out.innerHTML='';
        if(!d.ok){out.textContent=JSON.stringify(d);return;}
        if(!d.sessions.length){out.appendChild(el('div',{class:'dim'},'No students joined yet.'));return;}
        d.sessions.forEach(st=>{
          const box=el('div',{class:'card',style:'margin-bottom:6px'},
            el('div',{class:'row'},el('b',{},esc(st.student||'student')),el('div',{class:'spacer'}),
              el('span',{class:'tag'},st.mode||'-')),
            el('div',{class:'dim',style:'font-size:10px'},'joined '+new Date(st.joinedAt||Date.now()).toLocaleTimeString()));
          (st.events||[]).slice(0,8).forEach(e=>box.appendChild(el('div',{style:'font-size:11px;border-bottom:1px solid var(--stroke);padding:2px 0'},
            new Date(e.at||Date.now()).toLocaleTimeString()+'  '+esc(e.type)+' '+esc(String(e.data||'').slice(0,60)))));
          out.appendChild(box);
        });
      }catch(e){out.textContent='cannot reach teacher console: '+e.message;}
    }
    load.addEventListener('click',refresh);
    body.appendChild(el('div',{class:'app'},el('img',{class:'edu-preview',src:'assets/previews/teacher.svg',alt:'Teacher edition preview'}),
      el('div',{class:'card'},el('h3',{html:'Teacher Console'}),
      info,el('div',{style:'height:8px'}),el('div',{class:'row'},url,code,load)),out));
  }

  NX.apps.studentmode={name:'Student Mode',icon:'shield',cat:'Education',desc:'transparent consent-based student session',mount:mountStudent};
  NX.apps.teacherconsole={name:'Teacher Console',icon:'users',cat:'Education',desc:'LAN roster of consenting students',mount:mountTeacher};
})();
