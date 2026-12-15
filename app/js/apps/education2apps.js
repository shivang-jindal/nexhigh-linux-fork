/* ============================================================
 * Education tools 2 UI — Question Bank, Class Report, Error Log
 * ============================================================ */
(() => {
  const D=NX.education2;
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

  function mountBank(body){
    const list=el('div',{});
    function render(){
      const bank=D.loadBank();list.innerHTML='';
      if(!bank.length){list.appendChild(el('div',{class:'dim'},'No questions yet.'));return;}
      bank.forEach((q,i)=>list.appendChild(el('div',{class:'card',style:'margin-bottom:6px'},
        el('div',{class:'row'},el('span',{class:'tag'},'#'+q.id),el('b',{style:'font-size:12px'},esc(q.prompt.slice(0,90))),
          el('div',{class:'spacer'}),el('span',{class:'tag'},q.points+' pts'),
          el('button',{class:'btn sm',onclick:()=>{const b=D.loadBank();b.splice(i,1);D.saveBank(b);render();}},'Remove')))));
    }
    const prompt=el('textarea',{rows:2,placeholder:'question text'}),answer=el('input',{type:'text',placeholder:'expected answer'}),
      points=el('input',{type:'number',value:'1',min:'1',style:'width:60px'});
    const add=el('button',{class:'btn primary'},'Add question');
    add.addEventListener('click',()=>{try{D.addQuestion({prompt:prompt.value,answer:answer.value,points:points.value});
      prompt.value='';answer.value='';render();NX.toast('Question Bank','question added','ok');}
      catch(e){NX.toast('Question Bank',e.message,'bad');}});
    const fileI=el('input',{type:'file',accept:'.csv,.json'});
    fileI.addEventListener('change',()=>{
      const f=fileI.files[0];if(!f)return;const r=new FileReader();
      r.onload=()=>{try{
        let items;
        if(/\.json$/i.test(f.name)){const p=JSON.parse(r.result);items=Array.isArray(p)?p:[p];}
        else items=D.parseCSV(r.result);
        const bank=D.loadBank();items.forEach(q=>bank.push({id:bank.length+1,prompt:q.prompt||q.question||'',
          type:q.type||'text',options:q.options||[],answer:q.answer||'',points:+q.points||1}));
        D.saveBank(bank.filter(x=>x.prompt));render();NX.toast('Question Bank','imported '+items.length+' questions','ok');
      }catch(e){NX.toast('Question Bank',e.message,'bad');}};r.readAsText(f);
    });
    const exportBtn=el('button',{class:'btn sm'},'Export bank');
    exportBtn.addEventListener('click',async()=>{await NX.downloads.request('nexhigh-questions.json',
      JSON.stringify(D.loadBank(),null,2),'json');});
    const pick=el('input',{type:'number',value:'5',min:'1',style:'width:60px'});
    const rand=el('button',{class:'btn sm'},'Pick random set');
    const out=el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;max-height:160px;overflow:auto'});
    rand.addEventListener('click',()=>{const q=D.randomQuestions(+pick.value);
      out.textContent=q.map((x,i)=>(i+1)+'. '+x.prompt).join('\n')||'(no questions)';});
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{html:'Question Bank'}),
        el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Real VFS-backed question storage. Import CSV (prompt,type,options,answer,points) or JSON. Stored locally; nothing uploaded.'),
        prompt,el('div',{style:'height:6px'}),el('div',{class:'row'},answer,points,add),
        el('div',{style:'height:7px'}),el('div',{class:'row'},fileI,exportBtn,pick,rand),out),list));
    render();
  }

  function mountReport(body){
    const url=el('input',{type:'text',value:'http://127.0.0.1:4321',placeholder:'teacher console URL'});
    const code=el('input',{type:'text',value:'CLASS01',placeholder:'class code'});
    const load=el('button',{class:'btn primary'},'Fetch roster');
    const out=el('textarea',{rows:12});
    out.value='(report appears here)';
    load.addEventListener('click',async()=>{
      try{
        const r=await fetch(url.value.replace(/\/$/,'')+'/roster?code='+encodeURIComponent(code.value));
        const roster=await r.json();if(!roster.ok)throw new Error(roster.error||'failed');
        const st=NX.edu.state();
        out.value=D.classReport(roster,[{name:st.studentName||'this student',events:st.events,errors:st.errors}]);
      }catch(e){out.value='error: '+e.message;}
    });
    const dl=el('button',{class:'btn sm'},'Export report');
    dl.addEventListener('click',async()=>{await NX.downloads.request('nexhigh-class-report.md',out.value,'text');});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Class Report Generator'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Builds a reviewable markdown report from the consenting roster and local session log. Export is manual — no email or automatic sending.'),
      el('div',{class:'row'},url,code,load,dl)),out));
  }

  function mountErrors(body){
    const filter=el('input',{type:'text',placeholder:'filter by text'});
    const list=el('div',{});
    function render(){
      const q=filter.value.toLowerCase(),errs=NX.edu.errors().filter(e=>!q||e.msg.toLowerCase().includes(q));
      list.innerHTML='';
      if(!errs.length){list.appendChild(el('div',{class:'dim'},'No runtime errors recorded.'));return;}
      errs.forEach(e=>list.appendChild(el('div',{class:'card',style:'margin-bottom:5px'},
        el('div',{class:'row'},el('span',{class:'tag'},new Date(e.at).toLocaleTimeString()),
          el('div',{style:'font-size:11px;word-break:break-all'},esc(e.msg))))));
    }
    filter.addEventListener('input',render);
    const exp=el('button',{class:'btn sm'},'Export errors');
    exp.addEventListener('click',async()=>{await NX.downloads.request('nexhigh-session-errors.json',
      JSON.stringify(NX.edu.errors(),null,2),'json');});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Session Error Log'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Real uncaught errors and promise rejections from this session, recorded locally. These are the errors a teacher can see as counts/status — not screen captures.'),
      el('div',{class:'row'},filter,exp)),list));
    render();
  }

  NX.apps.questionbank={name:'Question Bank',icon:'clipboard',cat:'Education',desc:'VFS question storage + CSV/JSON import',mount:mountBank};
  NX.apps.classreport={name:'Class Report',icon:'file',cat:'Education',desc:'reviewable markdown session report',mount:mountReport};
  NX.apps.sessionerrors={name:'Session Error Log',icon:'activity',cat:'Education',desc:'real local runtime error log',mount:mountErrors};
})();
