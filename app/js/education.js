/* ============================================================
 * NexHigh Education Module — transparent student / teacher mode.
 *
 * SAFETY RULES (deliberate):
 *  - Monitoring is ALWAYS visible: a fixed banner says it is on.
 *  - The student explicitly chooses to join a teacher session.
 *  - Only session/status events are shared (app opens, exam state,
 *    error counts). NO keystrokes, NO screenshots, NO clipboard.
 *  - The student can leave at any time; exam mode has an always-available
 *    "End exam" control. No bypass-proof lockdown is implemented.
 *  - Nothing is transmitted unless sharing is explicitly enabled.
 * ============================================================ */
(() => {
  const KEY='nxh.edu.v1';
  const DEF={mode:'off',teacherCode:'',teacherURL:'',studentName:'',sharing:false,
    allowlist:[],exam:null,events:[],joinedAt:0};
  let s;
  try{s=Object.assign({},DEF,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){s=Object.assign({},DEF);}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(s));}catch(e){}}
  const errors=[];
  // collect real runtime errors (in addition to the boot screen's own log)
  addEventListener('error',e=>{errors.push({at:Date.now(),msg:String(e.message||'error')});if(errors.length>100)errors.shift();});
  addEventListener('unhandledrejection',e=>{errors.push({at:Date.now(),msg:'promise: '+String(e.reason&&e.reason.message||e.reason)});if(errors.length>100)errors.shift();});

  function state(){return Object.assign({},s,{errors:errors.slice(),eventCount:s.events.length});}
  function log(type,data){
    s.events.unshift({at:Date.now(),type,data:data||''});
    if(s.events.length>100)s.events.pop();
    save();push(type,data);
  }
  async function push(type,data){
    if(!s.sharing||!s.teacherURL||!s.teacherCode)return;
    try{
      await fetch(s.teacherURL.replace(/\/$/,'')+'/event',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({code:s.teacherCode,student:s.studentName,type,data:data||'',at:Date.now()})
      });
    }catch(e){/* offline: keep local log only — never retry automatically */}
  }
  function banner(){
    let b=document.getElementById('nxEduBanner');
    if(!b){
      b=el('div',{id:'nxEduBanner'});
      document.body.appendChild(b);
    }
    return b;
  }
  function renderBanner(){
    const b=banner();
    if(s.mode==='off'){b.className='hidden';b.innerHTML='';return;}
    b.className='';
    const label=s.mode==='exam'?'EXAM MODE':(s.sharing?'MONITORED SESSION':'STUDENT SESSION');
    b.innerHTML='';
    b.appendChild(el('span',{class:'nx-ic sm',html:NX.iconHTML(s.mode==='exam'?'clock':'shield','sm')}));
    b.appendChild(el('b',{},'  '+label+'  '));
    b.appendChild(el('span',{style:'opacity:.8'},s.studentName||'student'));
    b.appendChild(el('span',{class:'spacer'}));
    if(s.mode==='exam')b.appendChild(el('button',{class:'btn sm',onclick:endExam},'End exam'));
    if(s.sharing)b.appendChild(el('button',{class:'btn sm',onclick:leaveTeacher},'Leave session'));
  }
  function startStudent(name,allowlist){
    s.mode='student';s.studentName=String(name||'Student').slice(0,40);
    s.allowlist=Array.isArray(allowlist)?allowlist.slice():[];
    s.joinedAt=Date.now();save();renderBanner();log('session_start',s.studentName);
  }
  async function joinTeacher(code,url,name){
    if(!code||!url)throw new Error('teacher code and URL are required');
    const d=await NX.decide({title:'Join teacher session?',icon:'users',
      body:'Your session status (opened tools, exam state, error counts) will be shared with the teacher at '+url+'. No keystrokes, screen or clipboard are ever sent.',
      lines:[{text:'A visible banner will stay on screen. You can leave at any time.',cls:'warn'}],
      choices:[{id:'cancel',label:'Do not join'},{id:'join',label:'Join and share',primary:true}]});
    if(d.id!=='join')return {ok:false};
    s.teacherCode=String(code).trim();s.teacherURL=String(url).trim();
    s.studentName=String(name||s.studentName||'Student').slice(0,40);
    s.sharing=true;if(s.mode==='off')s.mode='student';
    save();renderBanner();log('teacher_joined',s.teacherCode);
    try{
      await fetch(s.teacherURL.replace(/\/$/,'')+'/join',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({code:s.teacherCode,student:s.studentName,at:Date.now()})
      });
    }catch(e){log('teacher_unreachable',e.message);}
    return {ok:true};
  }
  function leaveTeacher(){
    s.sharing=false;s.teacherCode='';save();renderBanner();log('teacher_left','');
    NX.toast('Education','teacher session left — sharing stopped','ok');
  }
  function startExam(minutes,questions){
    s.mode='exam';s.exam={started:Date.now(),minutes:Math.max(1,Math.min(180,+minutes||20)),
      ends:Date.now()+Math.max(1,Math.min(180,+minutes||20))*60000,
      questions:questions||[],answers:{},submitted:false};
    save();renderBanner();log('exam_start',s.exam.minutes+' min');
  }
  function answer(i,v){if(!s.exam||s.exam.submitted)return;s.exam.answers[i]=v;save();}
  function submitExam(){
    if(!s.exam||s.exam.submitted)return null;
    s.exam.submitted=true;s.exam.submittedAt=Date.now();save();renderBanner();
    log('exam_submit',Object.keys(s.exam.answers).length+' answers');
    return {answers:s.exam.answers,questions:s.exam.questions,started:s.exam.started,submittedAt:s.exam.submittedAt};
  }
  function endExam(){
    s.mode='student';if(s.exam)s.exam.submitted=true;save();renderBanner();log('exam_end','');
  }
  function exitStudent(){
    s.mode='off';s.sharing=false;s.teacherCode='';s.exam=null;save();renderBanner();
  }
  function allowed(appId){
    if(s.mode==='off'||!s.allowlist.length)return true;
    return s.allowlist.indexOf(appId)>=0;
  }

  // recipe may start student mode automatically on an education build
  const R=window.NX_RECIPE||{};
  if(R.studentMode&&s.mode==='off'){
    s.mode='student';s.studentName=String(R.studentName||'Student');
    s.allowlist=Array.isArray(R.allowlist)?R.allowlist:[];save();
    addEventListener('DOMContentLoaded',renderBanner);
  }
  if(s.mode!=='off')addEventListener('DOMContentLoaded',renderBanner);

  NX.edu={state,startStudent,joinTeacher,leaveTeacher,startExam,answer,submitExam,endExam,exitStudent,
    allowed,log,errors:()=>errors.slice(),renderBanner};
  NX.cmds.edu={name:'edu',desc:'education session status',usage:'status|start|stop',r:(io,a)=>{
    const sub=(a[0]||'status');
    if(sub==='start'){const n=(a[1]||'Student');startStudent(n);io.ok('student session started');return;}
    if(sub==='stop'){exitStudent();io.ok('student session ended');return;}
    const x=state();io.print('mode: '+x.mode+' · student: '+(x.studentName||'-')+' · sharing: '+x.sharing);
    io.print('events: '+x.eventCount+' · errors: '+x.errors.length);io.dim('all monitoring is visible and consent-based');
  }};
})();
