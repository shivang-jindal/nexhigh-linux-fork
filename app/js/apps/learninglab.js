/* ============================================================
 * Educational Lab — safe, offline, isolated learning environment.
 *
 *  - Guided computing lessons (real explanations, no fabricated results)
 *  - Defensive-security concepts only; NO offensive tooling
 *  - Synthetic investigation datasets (clearly labelled, isolated,
 *    never real user data, never real targets)
 *  - Offline exercises graded locally against synthetic data
 *  - Explanations of results
 *  - Progress tracking (localStorage, no covert reporting)
 *  - Teacher-controlled lesson configurations (local + export/import)
 *
 * Nothing leaves the machine. No telemetry. No network. No harm.
 * ============================================================ */
(() => {
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const KEY='nxh.learninglab.v1',TKEY='nxh.learninglab.teacher.v1';

  /* ---------------- curriculum ---------------- */
  const LESSONS=[
    {id:'bits',title:'Bits, bytes and binary',track:'Computing',minutes:8,
      objectives:['Convert between binary, decimal and hex','Explain what a bit and a byte are'],
      body:`A bit is a single 0 or 1. A byte is 8 bits. Computers store everything as numbers, then encode text, images and programs on top.\n\nBinary (base 2): each place is a power of two. 00000010₂ = 2. 11111111₂ = 255. Hex (base 16) groups 4 bits: 0xFF = 255.\n\nNothing here runs code — it is a way of representing information.`,
      check:{q:'What decimal value is binary 10000000?',a:'128',hint:'2^7 = 128.'}},
    {id:'fs',title:'File systems and paths',track:'Computing',minutes:8,
      objectives:['Distinguish a file from a folder','Read an absolute vs relative path'],
      body:`A file is a named stream of bytes. A folder (directory) holds files and other folders. A path locates a file; absolute paths start at the root (/ or C:\\), relative paths start at the current folder.\n\nIn NexHigh the in-app file system is a real local store inside your browser profile; it is not your host disk unless you use the approved export.`,
      check:{q:'Is /home/me/notes.txt absolute or relative?',a:'absolute',hint:'It starts at root.'}},
    {id:'process',title:'Processes, programs and safe execution',track:'Computing',minutes:7,
      objectives:['Distinguish a program from a running process','Explain why running untrusted code is dangerous'],
      body:`A program is inert data. A process is a running instance with its own memory. Running code you do not trust can read/write files, use the network and harm your system. The safe habit: only run code you understand or that is sandboxed. NexHigh runs exercises only against synthetic data in an isolated environment.`,
      check:{q:'Is an un-run file on disk a process?',a:'no',hint:'A process exists only while running.'}},
    {id:'network',title:'Networking basics',track:'Network',minutes:9,
      objectives:['Name client/server','Explain IP address vs port vs protocol'],
      body:`A network connects devices. A client asks; a server answers. An IP address identifies a host; a port identifies a service; a protocol (TCP, UDP, HTTP…) defines the rules. TCP is reliable and ordered; UDP is lightweight with no delivery guarantee.`,
      check:{q:'What does a port number identify?',a:'service',hint:'A service/application on a host.'}},
    {id:'crypto',title:'What encryption does — and does not do',track:'Defensive security',minutes:10,
      objectives:['Distinguish confidentiality from integrity from authentication','Avoid inventing your own crypto'],
      body:`Encryption hides content (confidentiality). Integrity detects tampering. Authentication proves who sent something. A strong algorithm with a bad key or implementation is still unsafe. Never roll your own crypto. Defensive security means protecting data, not breaking others'.`,
      check:{q:'Does encryption prove the sender identity?',a:'no',hint:'That is authentication.'}},
    {id:'phishing',title:'Recognising phishing and social engineering',track:'Defensive security',minutes:8,
      objectives:['Spot urgency, spoofed senders and bad links','Respond safely'],
      body:`Phishing tricks you into revealing secrets or running something. Watch for: urgency/pressure, spoofed sender addresses, mismatched link domains, unexpected attachments, and requests to bypass policy. Safe response: do not click; verify out-of-band; report. The exercises below use synthetic messages only.`,
      check:{q:'A message says "verify now or lose access" and links to login-example.com vs login.example.com. Safe action?',a:'report',hint:'Mismatched domain + urgency.'}},
    {id:'evidence',title:'Digital evidence handling',track:'Defensive security',minutes:10,
      objectives:['Preserve originals','Keep an audit trail','Work on copies'],
      body:`Good investigation preserves originals. Work on copies, record who/what/when, and keep a chain-of-custody log. Never modify the original evidence. The synthetic datasets here are practice copies. This is defensive/learning work, not attacking anyone.`,
      check:{q:'Should you edit the original evidence file?',a:'no',hint:'Work on a verified copy.'}},
    {id:'leastpriv',title:'Least privilege and hardening',track:'Defensive security',minutes:8,
      objectives:['Apply least privilege','Keep software updated','Use strong unique passwords'],
      body:`Give each account/process only the access it needs. Keep software patched. Use strong, unique passwords (and a password manager). Turn off unused services. These reduce, not eliminate, risk.`,
      check:{q:'What does least privilege minimise?',a:'access',hint:'Only the access required.'}}
  ];

  /* ---------------- synthetic datasets (isolated, clearly labelled) ---------------- */
  const DATASETS={
    'synthetic-web.log':`# SYNTHETIC TRAINING DATA — not real traffic, not a real target
192.0.2.10 - - [01/Jan/2024:09:15:00 +0000] "GET /index.html HTTP/1.1" 200 1234
192.0.2.11 - - [01/Jan/2024:09:15:01 +0000] "GET /login HTTP/1.1" 200 800
192.0.2.66 - - [01/Jan/2024:09:15:02 +0000] "GET /login HTTP/1.1" 401 120
192.0.2.66 - - [01/Jan/2024:09:15:03 +0000] "GET /login HTTP/1.1" 401 120
192.0.2.66 - - [01/Jan/2024:09:15:04 +0000] "GET /login HTTP/1.1" 401 120
192.0.2.66 - - [01/Jan/2024:09:15:05 +0000] "GET /admin HTTP/1.1" 403 0
192.0.2.20 - - [01/Jan/2024:09:16:00 +0000] "GET /about HTTP/1.1" 200 600`,
    'synthetic-phishing.eml':`# SYNTHETIC TRAINING MESSAGE — not a real email, not a real link
From: "IT Support" <it-support@login-example.com>
To: student@school.example
Subject: URGENT: verify your account now or it will be suspended
Reply-To: harvest@login.example.co
Body: Click http://login.example.co/verify?u=student and enter your password.
Note: real domain is school.example; no action is required.`,
    'synthetic-incident.csv':`# SYNTHETIC TRAINING DATA — fictional incident
timestamp,host,user,event,detail
2024-01-01T09:00:00Z,WS01,alice,login,ok
2024-01-01T09:01:00Z,WS01,alice,file_read,C:\\\\docs\\\\project.txt
2024-01-01T09:02:00Z,WS01,alice,file_copy,C:\\\\docs\\\\project.txt -> C:\\\\Temp\\\\x
2024-01-01T09:03:00Z,WS01,alice,network_out,203.0.113.9:4444
2024-01-01T09:04:00Z,WS01,alice,process_start,powershell.exe -enc ZQ...`,
    'synthetic-pcap.txt':`# SYNTHETIC TRAINING DATA — text rendering of a tiny capture, not real traffic
1 192.0.2.10 -> 198.51.100.20 TCP 443 SYN
2 198.51.100.20 -> 192.0.2.10 TCP 443 SYN,ACK
3 192.0.2.10 -> 198.51.100.20 TCP 443 ACK
4 192.0.2.10 -> 198.51.100.20 TCP 443 GET / HTTP/1.1
5 198.51.100.20 -> 192.0.2.10 TCP 443 200 OK`
  };

  /* ---------------- offline exercises (graded locally, synthetic only) ---------------- */
  const EXERCISES=[
    {id:'ex-binary',lesson:'bits',prompt:'Convert binary 1101 to decimal.',answer:'13',
      explain:'1101₂ = 1·8 + 1·4 + 0·2 + 1·1 = 13.',dataset:null},
    {id:'ex-hex',lesson:'bits',prompt:'Convert hex 0x1A to decimal.',answer:'26',
      explain:'0x1A = 1·16 + 10·1 = 26.',dataset:null},
    {id:'ex-port',lesson:'network',prompt:'In synthetic-pcap.txt, which destination port is used for HTTPS?',answer:'443',
      explain:'Line 1 shows TCP 443. HTTPS uses port 443.',dataset:'synthetic-pcap.txt'},
    {id:'ex-401',lesson:'evidence',prompt:'In synthetic-web.log, which IP has repeated 401 responses?',answer:'192.0.2.66',
      explain:'192.0.2.66 has three 401s then a 403 — consistent with repeated failed logins. This is a synthetic pattern, not proof of an attack.',dataset:'synthetic-web.log'},
    {id:'ex-phish',lesson:'phishing',prompt:'In synthetic-phishing.eml, what safe action is recommended?',answer:'report',
      explain:'Spoofed/mismatched domain + urgency + credential request = phishing. Do not click; verify out-of-band; report.',dataset:'synthetic-phishing.eml'},
    {id:'ex-ioc',lesson:'evidence',prompt:'In synthetic-incident.csv, name one suspicious external destination IP.',answer:'203.0.113.9',
      explain:'203.0.113.9 is an outbound connection to a non-local address after file copy. Synthetic example.',dataset:'synthetic-incident.csv'},
    {id:'ex-leastpriv',lesson:'leastpriv',prompt:'Best practice: give accounts only what they need. One word?',answer:'leastprivilege',
      explain:'Least privilege reduces blast radius.',dataset:null}
  ];
  function norm(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');}

  /* ---------------- progress ---------------- */
  function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}');}catch(e){return {};}}
  function save(s){try{localStorage.setItem(KEY,JSON.stringify(s));}catch(e){}}
  function markLesson(id,score){const s=load();s.lessons=s.lessons||{};s.lessons[id]=Object.assign({},s.lessons[id],{done:true,score,at:Date.now()});save(s);}
  function markExercise(id,correct){const s=load();s.exercises=s.exercises||{};s.exercises[id]=Object.assign({},s.exercises[id],{correct,at:Date.now()});save(s);}
  function progress(){
    const s=load(),lt=loadTeacher();
    const lessons=LAB.lessons.filter(l=>lt.enabled[l.id]!==false);
    const done=lessons.filter(l=>s.lessons&&s.lessons[l.id]&&s.lessons[l.id].done).length;
    const exs=EXERCISES.filter(e=>{const l=LAB.lessons.find(x=>x.id===e.lesson);return !l||lt.enabled[e.lesson]!==false;});
    const exDone=exs.filter(e=>s.exercises&&s.exercises[e.id]).length;
    const exCorrect=exs.filter(e=>s.exercises&&s.exercises[e.id]&&s.exercises[e.id].correct).length;
    return {lessonsDone:done,lessonsTotal:lessons.length,exercisesDone:exDone,exercisesTotal:exs.length,exercisesCorrect:exCorrect,
      percent:Math.round(100*(done+exDone)/Math.max(1,lessons.length+exs.length)),state:s};
  }
  /* ---------------- teacher controls (local, no covert reporting) ---------------- */
  function loadTeacher(){try{return Object.assign({className:'',enabled:{}},JSON.parse(localStorage.getItem(TKEY)||'{}'));}catch(e){return {className:'',enabled:{}};}}
  function saveTeacher(t){try{localStorage.setItem(TKEY,JSON.stringify(t));}catch(e){}}

  /* ---------------- UI ---------------- */
  function banner(pane){
    pane.appendChild(el('div',{class:'warn',style:'font-size:11px;line-height:1.6;margin:5px 0'},
      'ISOLATED EDUCATIONAL ENVIRONMENT. All exercises use clearly-labelled SYNTHETIC data. No real targets, no offensive tools, no network, no hidden monitoring. Progress is stored only in your browser profile and is never sent anywhere.'));
  }
  function lessonsPane(pane){
    banner(pane);
    const lt=loadTeacher();
    const list=el('div',{});
    LAB.lessons.forEach(l=>{
      if(lt.enabled[l.id]===false)return;
      const s=load().lessons&&load().lessons[l.id];
      const card=el('div',{class:'card',style:'margin-bottom:6px'});
      card.innerHTML='<div style="display:flex;justify-content:space-between"><b>'+esc(l.title)+'</b><span class="dim" style="font-size:11px">'+esc(l.track)+' · '+l.minutes+' min'+(s&&s.done?' · done':'')+'</span></div>';
      const det=el('details',{},el('summary',{},'Read lesson'),el('pre',{style:'white-space:pre-wrap;font-size:11px;background:#000;color:#00ff66;padding:8px;border:1px solid #0f6a38'},l.body));
      const obj=el('ul',{style:'font-size:11px'},...l.objectives.map(o=>el('li',{},o)));
      const q=el('div',{style:'margin-top:6px'});
      const inp=el('input',{type:'text',placeholder:l.check.hint||'your answer',style:'width:60%'});
      const btn=el('button',{class:'btn sm'},'Check');
      const res=el('div',{class:'dim',style:'font-size:11px;margin-top:4px'});
      q.append(el('div',{style:'font-size:12px;margin:4px 0'},l.check.q),inp,btn,res);
      btn.addEventListener('click',()=>{
        const ok=norm(inp.value)===norm(l.check.a);
        res.textContent=ok?'Correct. '+ (l.check.hint||''):'Not quite. '+(l.check.hint||'');
        if(ok){markLesson(l.id,100);res.style.color='#00ff66';}else res.style.color='#ff5577';
      });
      card.append(obj,det,q);list.appendChild(card);
    });
    pane.appendChild(el('div',{class:'card'},el('h3',{html:'Guided computing lessons'}),list));
  }
  function exercisesPane(pane){
    banner(pane);
    const lt=loadTeacher();const list=el('div',{});
    EXERCISES.forEach(e=>{
      const l=LAB.lessons.find(x=>x.id===e.lesson);if(l&&lt.enabled[e.lesson]===false)return;
      const card=el('div',{class:'card',style:'margin-bottom:6px'});
      card.appendChild(el('div',{style:'font-size:12px;margin-bottom:4px'},e.prompt));
      if(e.dataset){
        const ds=el('pre',{style:'font-size:10px;max-height:120px;overflow:auto;background:#000;color:#00ff66;padding:6px;border:1px solid #0f6a38;white-space:pre-wrap'},DATASETS[e.dataset]);
        card.appendChild(el('div',{class:'dim',style:'font-size:10px'},'synthetic dataset: '+e.dataset));card.appendChild(ds);
      }
      const inp=el('input',{type:'text',style:'width:60%'});
      const btn=el('button',{class:'btn sm'},'Submit');
      const res=el('div',{style:'font-size:11px;margin-top:4px'});
      const st=load().exercises&&load().exercises[e.id];
      btn.addEventListener('click',()=>{
        const ok=norm(inp.value)===norm(e.answer);
        markExercise(e.id,ok);
        res.style.color=ok?'#00ff66':'#ff5577';
        res.innerHTML=(ok?'Correct. ':'Not quite. ')+'<i>Explanation:</i> '+esc(e.explain);
      });
      if(st){res.style.color=st.correct?'#00ff66':'#ff5577';res.textContent=st.correct?'previously correct':'previously incorrect';}
      card.append(inp,btn,res);list.appendChild(card);
    });
    pane.appendChild(el('div',{class:'card'},el('h3',{html:'Offline exercises (synthetic data)'}),list));
  }
  function datasetsPane(pane){
    banner(pane);
    Object.keys(DATASETS).forEach(name=>{
      const card=el('div',{class:'card',style:'margin-bottom:6px'});
      card.appendChild(el('b',{},name));
      card.appendChild(el('pre',{style:'font-size:10px;max-height:160px;overflow:auto;background:#000;color:#00ff66;padding:6px;border:1px solid #0f6a38;white-space:pre-wrap'},DATASETS[name]));
      const dl=el('button',{class:'btn sm'},'Download copy');
      dl.addEventListener('click',async()=>{await NX.downloads.request(name,DATASETS[name],'text');});
      card.appendChild(dl);pane.appendChild(card);
    });
    pane.appendChild(el('div',{class:'dim',style:'font-size:11px'},'All datasets are synthetic and labelled. No real user data. No real targets.'));
  }
  function progressPane(pane){
    banner(pane);
    const p=progress();
    pane.appendChild(el('div',{class:'card'},
      el('h3',{html:'Progress'}),
      el('div',{style:'font-size:24px;color:#00ff66'},p.percent+'%'),
      el('div',{class:'dim',style:'font-size:11px'},p.lessonsDone+'/'+p.lessonsTotal+' lessons · '+p.exercisesCorrect+'/'+p.exercisesTotal+' exercises correct'),
      el('div',{class:'dim',style:'font-size:11px;margin-top:4px'},'Stored locally only. No covert reporting to anyone.')));
    const reset=el('button',{class:'btn sm',style:'margin-top:6px'},'Reset my progress');
    reset.addEventListener('click',async()=>{const ok=await NX.confirm('Reset local progress?','This clears only your local learning progress.');if(ok){save({});NX.toast('Progress','cleared','ok');}});
    pane.appendChild(reset);
    // manual export only
    const exp=el('button',{class:'btn sm',style:'margin-top:6px'},'Export my progress (manual)');
    exp.addEventListener('click',async()=>{await NX.downloads.request('learning-progress.json',JSON.stringify(p.state,null,2),'json');});
    pane.appendChild(exp);
  }
  function teacherPane(pane){
    banner(pane);
    const t=loadTeacher();
    const cls=el('input',{type:'text',value:t.className||'',placeholder:'class name'});
    const list=el('div',{});
    LAB.lessons.forEach(l=>{
      const cb=el('input',{type:'checkbox',checked:t.enabled[l.id]!==false});
      cb.addEventListener('change',()=>{const t=loadTeacher();t.enabled[l.id]=cb.checked;saveTeacher(t);});
      list.appendChild(el('label',{style:'display:block;font-size:12px;margin:3px 0'},cb,' '+l.title));
    });
    cls.addEventListener('input',()=>{const t=loadTeacher();t.className=cls.value;saveTeacher(t);});
    const exp=el('button',{class:'btn sm'},'Export lesson config');
    exp.addEventListener('click',async()=>{await NX.downloads.request('lesson-config.json',JSON.stringify(loadTeacher(),null,2),'json');});
    const imp=el('button',{class:'btn sm'},'Import lesson config');
    const file=el('input',{type:'file',accept:'.json',style:'font-size:11px'});
    file.addEventListener('change',async()=>{const f=file.files[0];if(!f)return;try{const cfg=JSON.parse(await f.text());saveTeacher(Object.assign(loadTeacher(),cfg));NX.toast('Config','imported','ok');}catch(e){NX.toast('Config','invalid JSON','err');}});
    pane.appendChild(el('div',{class:'card'},el('h3',{html:'Teacher-controlled lesson configuration'}),
      el('div',{class:'dim',style:'font-size:11px;margin:4px 0'},'Enable/disable lessons for students. Configuration is stored locally and can be exported/imported. No hidden student tracking.'),
      el('div',{class:'row'},el('label',{},'Class'),cls),list,el('div',{class:'row'},exp,imp,file)));
  }

  const LAB={lessons:LESSONS,exercises:EXERCISES,datasets:DATASETS,progress,markLesson,markExercise,loadTeacher,saveTeacher};
  window.NX.learninglab=LAB;

  NX.subtoolApp('learninglab','Educational Lab','Education',
    'Safe offline learning: guided computing lessons, defensive-security concepts, synthetic investigation datasets, graded offline exercises, explanations, local progress, teacher-controlled configs.','shield',[
    {id:'lessons',name:'Lessons',mount:lessonsPane},
    {id:'exercises',name:'Exercises',mount:exercisesPane},
    {id:'datasets',name:'Synthetic data',mount:datasetsPane},
    {id:'progress',name:'Progress',mount:progressPane},
    {id:'teacher',name:'Teacher',mount:teacherPane}
  ]);
})();
