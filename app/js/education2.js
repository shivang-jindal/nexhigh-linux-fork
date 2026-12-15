/* ============================================================
 * Education tools 2 — real question bank, class reports, error log
 * All data stays in the VFS/local profile. Manual export only.
 * ============================================================ */
(() => {
  const BANK='/home/nexhigh/questions.json';
  function loadBank(){
    try{const n=NX.FS.resolve(BANK);return n&&n.t==='f'?JSON.parse(String(n.c)):[];}catch(e){return [];}
  }
  function saveBank(list){
    if(!Array.isArray(list))throw new Error('question bank must be an array');
    NX.FS.writeFile(BANK,JSON.stringify(list,null,2));
  }
  function addQuestion(q){
    const list=loadBank();
    const item={id:list.length+1,prompt:String(q.prompt||'').trim(),type:q.type||'text',
      options:q.options||[],answer:String(q.answer||''),points:Math.max(1,+q.points||1)};
    if(!item.prompt)throw new Error('question prompt required');
    list.push(item);saveBank(list);return item;
  }
  function randomQuestions(count){
    const list=loadBank(),out=[],n=Math.min(count||5,list.length);
    const used=new Set();
    while(out.length<n){const i=(Math.random()*list.length)|0;if(used.has(i))continue;used.add(i);out.push(list[i]);}
    return out;
  }
  function parseCSV(text){
    const lines=String(text||'').split(/\r?\n/).filter(Boolean);
    if(!lines.length)return [];
    const head=lines[0].split(',').map(x=>x.trim().toLowerCase());
    return lines.slice(1).map(line=>{
      const cells=line.split(',').map(x=>x.trim().replace(/^"|"$/g,''));
      const o={};head.forEach((h,i)=>o[h]=cells[i]||'');return o;
    }).map(r=>({prompt:r.prompt||r.question||'',type:r.type||'text',
      options:(r.options||'').split('|').filter(Boolean),answer:r.answer||'',points:+r.points||1}))
      .filter(q=>q.prompt);
  }

  /* markdown report — reviewable, never auto-sent */
  function classReport(roster,students){
    const lines=[
      '# NexHigh Classroom Session Report',
      '',
      '**Generated:** '+new Date().toLocaleString(),
      '**Class code:** '+(roster&&roster.code||'(none)'),
      '',
      '## Connected students',
      ''
    ];
    const sessions=(roster&&roster.sessions)||[];
    if(!sessions.length)lines.push('_(no students connected)_');
    sessions.forEach(s=>{
      lines.push('### '+(s.student||'student')+' — '+(s.mode||'unknown'));
      lines.push('Joined: '+new Date(s.joinedAt||Date.now()).toLocaleString());
      (s.events||[]).slice(0,40).forEach(e=>lines.push('- '+new Date(e.at||Date.now()).toLocaleTimeString()+
        ' · '+e.type+(e.data?' — '+String(e.data).slice(0,120):'')));
      lines.push('');
    });
    lines.push('## Student log excerpts');
    (students||[]).forEach((st,i)=>{
      lines.push('### '+(st.name||'student '+(i+1)));
      (st.events||[]).slice(0,25).forEach(e=>lines.push('- '+new Date(e.at||Date.now()).toLocaleTimeString()+
        ' · '+e.type+' '+String(e.data||'').slice(0,120)));
      if(st.errors)lines.push('- reported errors: '+st.errors.length);
      lines.push('');
    });
    lines.push('> Generated locally from consent-based status events. No keystrokes, screen content or clipboard data is included.');
    return lines.join('\n');
  }
  NX.education2={loadBank,saveBank,addQuestion,randomQuestions,parseCSV,classReport};
  NX.cmds.qbank={name:'qbank',desc:'show question bank size',usage:'',r:(io)=>{
    const b=NX.education2.loadBank();io.print('questions: '+b.length);io.dim('manage in Education → Question Bank');
  }};
})();
