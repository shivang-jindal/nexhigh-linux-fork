/* ============================================================
 * NexHigh System Panel — Task Manager, Settings, Persistence,
 * user switching and the logout decision.
 * HONEST LIMITS:
 *  - A browser tab cannot see the host kernel process table, detect
 *    physical USB eject, or wipe a pen drive. It is never faked here.
 *  - Persistence is a manual, reviewable profile export/import.
 *  - Reset clears ONLY NexHigh localStorage keys, never a host disk.
 * ============================================================ */
(() => {
  const KEYP='nxh.profile.v1';

  /* ---------------- Task Manager ---------------- */
  function taskRows(){
    const wins=[...document.querySelectorAll('#windowLayer .win')];
    return wins.map(w=>({
      title:(w.querySelector('.win-title')?.textContent||'window').replace(/ — NexHigh.*/,''),
      type:'window', state:w.classList.contains('hidden')?'minimised':'running',
      close:()=>w.querySelector('.win-btn.close')?.click()
    }));
  }
  function mountTask(body){
    const table=el('table',{class:'tm-table'});
    const head=el('thead',{},el('tr',{},
      el('th',{},'Task'),el('th',{},'Type'),el('th',{},'State'),el('th',{},'Action')));
    const tb=el('tbody',{});
    table.append(head,tb);
    const stats=el('div',{class:'kv'});
    function render(){
      tb.innerHTML='';const rows=taskRows();
      if(!rows.length)tb.appendChild(el('tr',{},el('td',{colspan:'4',class:'dim'},'No open windows.')));
      rows.forEach(r=>tb.appendChild(el('tr',{},
        el('td',{},r.title),el('td',{},r.type),el('td',{},r.state),
        el('td',{},el('button',{class:'btn sm',onclick:()=>{r.close();render();}},'End task')))));
      const nav=navigator;
      stats.innerHTML='';
      const pairs=[
        ['open windows',rows.length],
        ['logical CPU threads',nav.hardwareConcurrency||'not exposed'],
        ['device memory',nav.deviceMemory?nav.deviceGB||nav.deviceMemory+' GB':'not exposed'],
        ['JS heap',performance.memory?(performance.memory.usedJSHeapSize/1048576).toFixed(1)+' MB':'not exposed'],
        ['network',nav.onLine?'online':'offline'],
        ['session uptime',Math.round(performance.now()/1000)+' s'],
        ['observed fps',(window.__nxFps||0)+' fps']
      ];
      pairs.forEach(p=>{stats.appendChild(el('div',{class:'k'},p[0]));stats.appendChild(el('div',{class:'v'},String(p[1])));});
    }
    render();const timer=setInterval(()=>{if(document.body.contains(table))render();else clearInterval(timer);},2000);
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{},NX.iconEl('activity','sm'),'Task Manager'),
        el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},
          'REAL browser-observable data only. This shim cannot read the host kernel process table — no fake PIDs are shown. "End task" closes a NexHigh window.'),
        stats),
      el('div',{class:'card'},el('h3',{html:'Tasks'}),table)));
  }

  /* ---------------- Settings ---------------- */
  function toggle(label,key,detail){
    const p=NX.policy.get();
    const b=el('button',{class:'btn sm'+(p[key]?' primary':'')},p[key]?'ON':'OFF');
    b.addEventListener('click',()=>{const v=!NX.policy.get()[key];NX.policy.set(key,v);
      b.textContent=v?'ON':'OFF';b.classList.toggle('primary',v);});
    return el('div',{class:'row',style:'border-bottom:1px solid var(--stroke);padding:7px 0;gap:10px'},
      el('div',{style:'flex:1'},el('b',{},label),el('div',{class:'dim',style:'font-size:11px'},detail)),b);
  }
  function mountSettings(body){
    const p=NX.policy.get();
    const sec=(title,icon,nodes)=>el('div',{class:'card'},el('h3',{},NX.iconEl(icon,'sm'),title),...nodes);
    const theme=el('select',{},
      el('option',{value:'dark'},'Dark (phosphor)'),el('option',{value:'light'},'Light'),el('option',{value:'undercover'},'Undercover'));
    theme.value=document.documentElement.dataset.theme||'dark';
    theme.addEventListener('change',()=>{document.documentElement.dataset.theme=theme.value;
      try{localStorage.setItem('nxh.theme',theme.value);}catch(e){}});
    const app=el('div',{class:'app'},
      sec('Appearance','palette',[
        el('div',{class:'row'},el('label',{},'Theme'),theme),
        el('div',{class:'dim',style:'font-size:11px;margin-top:6px'},
          'All panels use square corners and one phosphor-green / cyan palette. Logo: one common square "N" brand mark shared across the OS.')
      ]),
      sec('Consent & control','shield',[
        toggle('Ask before every download','askBeforeDownload','You review what can run and what data can sync before a file is saved.'),
        toggle('Ask before running code / tools','askBeforeRun','No script or host command runs without an explicit Proceed.'),
        toggle('Ask before sync or reset','askBeforeSync','Profile export, import and reset always require confirmation.'),
        toggle('Allow sandboxed JS in Dev Studio','allowDevRun','Runs in a frame with no network and no access to this page.'),
        toggle('Allow Host Bridge (host binaries)','allowHostBridge','OFF by default. Only whitelisted host binaries, launched by the operator, one approval at a time.')
      ]),
      sec('System','settings',[
        el('div',{class:'row'},
          el('button',{class:'btn sm',onclick:()=>NX.open('taskmgr')},'Open Task Manager'),
          el('button',{class:'btn sm',onclick:()=>NX.open('persistence')},'Storage & Ejection'),
          el('button',{class:'btn sm',onclick:()=>NX.open('usermgr')},'User Manager'),
          el('button',{class:'btn sm',onclick:()=>NX.open('devstudio')},'Dev Studio'),
          el('button',{class:'btn sm',onclick:NX.logoutFlow},'Log out'))
      ]),
      sec('Honest limitations','info',[
        el('div',{class:'dim',style:'font-size:11px;line-height:1.7'},
          '• This is a browser shim, not a native kernel. It cannot execute Windows .exe files.\n'+
          '• It cannot detect physical USB eject or wipe a pen drive. Storage options are manual and scoped to the NexHigh profile.\n'+
          '• No automatic upload, email or telemetry exists. You decide every action.\n'+
          '• Live USB boots x86-64 only; ARM / Secure-Boot-locked machines are not supported.')
      ]));
    body.appendChild(app);
  }

  /* ---------------- Persistence & ejection ---------------- */
  function profileData(){
    const out={};
    Object.keys(localStorage).filter(k=>k.indexOf('nxh.')===0).forEach(k=>out[k]=localStorage.getItem(k));
    return out;
  }
  function mountPersistence(body){
    const info=el('div',{class:'dim',style:'font-size:11px;line-height:1.7'});
    function refresh(){
      const n=Object.keys(profileData()).length;
      const bytes=JSON.stringify(profileData()).length;
      info.textContent='Profile keys: '+n+' · approx '+(bytes/1024).toFixed(1)+' KB · all stored in this browser profile.';
    }
    const exportBtn=el('button',{class:'btn sm primary'},'Export profile');
    const importI=el('input',{type:'file',accept:'.nxhprofile,.json'});
    const resetBtn=el('button',{class:'btn sm'},'Reset workspace to defaults');
    exportBtn.addEventListener('click',async()=>{
      const ok=await NX.decide({title:'Export profile',icon:'download',
        body:'This saves a copy of your NexHigh profile (settings, VFS files, reports, accounts) to a file you choose where to store.',
        lines:[
          {text:'Nothing is transmitted anywhere. The file stays on this device until you save it.'},
          {text:'To make it survive a pen-drive ejection, save the exported file onto that drive yourself while it is still mounted.',cls:'warn'}
        ],
        choices:[{id:'cancel',label:'Cancel'},{id:'go',label:'Export file',primary:true}]});
      if(ok.id!=='go')return;
      await NX.downloads.request('nexhigh-profile.nxhprofile',JSON.stringify(profileData(),null,2),'json');
    });
    importI.addEventListener('change',async()=>{
      const f=importI.files[0];if(!f)return;
      const r=new FileReader();
      r.onload=async()=>{
        let data;try{data=JSON.parse(r.result);}catch(e){NX.toast('Profile','not a valid profile file','bad');return;}
        const d=await NX.decide({title:'Import profile?',icon:'download',
          body:'This replaces matching NexHigh profile keys with the contents of '+f.name+'. Existing keys not in the file are kept.',
          lines:[{text:'Review the source before proceeding — profiles can contain files and settings.',cls:'warn'}],
          choices:[{id:'cancel',label:'Cancel'},{id:'import',label:'Import',primary:true}]});
        if(d.id!=='import')return;
        Object.keys(data).filter(k=>k.indexOf('nxh.')===0).forEach(k=>{try{localStorage.setItem(k,data[k]);}catch(e){}});
        NX.toast('Profile','imported — reloading','ok');setTimeout(()=>location.reload(),700);
      };
      r.readAsText(f);
    });
    resetBtn.addEventListener('click',async()=>{
      const d=await NX.decide({title:'Reset workspace to defaults',icon:'shielderr',
        body:'This deletes every NexHigh localStorage key in THIS BROWSER and restores default settings, VFS and accounts.',
        lines:[
          {text:'It does NOT touch your host operating system, other browser profiles, or any pen drive.',cls:'good'},
          {text:'This cannot be undone unless you exported a profile first. Export before resetting if you want to keep data.',cls:'danger'},
          {text:'Type RESET to confirm.'}
        ],input:true,placeholder:'RESET',
        choices:[{id:'cancel',label:'Cancel'},{id:'reset',label:'Delete my NexHigh data',primary:true,requireTyped:'RESET'}]});
      if(d.id!=='reset')return;
      Object.keys(localStorage).filter(k=>k.indexOf('nxh.')===0).forEach(k=>localStorage.removeItem(k));
      NX.toast('Reset','NexHigh profile cleared — reloading','ok');setTimeout(()=>location.reload(),800);
    });
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{},NX.iconEl('database','sm'),'Storage, Export & Reset'),
        el('div',{class:'dim',style:'font-size:11px;line-height:1.7'},
          'A browser page CANNOT detect that a pen drive was removed, and CANNOT wipe a disk. Anyone claiming otherwise in a browser is wrong.\n\n'+
          'What actually works: export your profile to a file while the drive is mounted, store it yourself, then eject normally. On the next boot, import that file.\n\n'+
          'For host-side automation, an operator can run scripts/nx-persist.js with explicit flags. It only copies the chosen profile folder; it never wipes a whole drive and never runs automatically.'),
        info),
      el('div',{class:'card'},el('h3',{html:'Profile actions'}),
        el('div',{class:'row'},exportBtn,importI,resetBtn))));
    refresh();
  }

  /* ---------------- user switch + logout ---------------- */
  async function switchUser(){
    const users=NX.users.list();
    const sel=el('select',{});
    users.forEach(u=>sel.appendChild(el('option',{value:u.id},u.display+' ('+u.name+')'+(u.admin?' [admin]':''))));
    sel.value=NX.users.current();
    const pw=el('input',{type:'password',placeholder:'password (root: toor unless changed)'});
    // dedicated modal: account picker + password field
    const ov=el('div',{class:'modal-ov'});
    const box=el('div',{class:'modal'},
      el('div',{class:'modal-h'},el('span',{html:NX.iconHTML('users','sm')}),'Switch user'),
      el('div',{class:'modal-b'},'Account',sel,el('div',{style:'height:8px'}),'Password',pw),
      el('div',{class:'modal-f'},
        el('button',{class:'btn',onclick:()=>ov.remove()},'Stay here'),
        el('button',{class:'btn primary',onclick:async()=>{
          const id=sel.value,name=NX.users.get(id)?.name;
          const r=await NX.users.verify(name,pw.value);
          if(!r.ok){NX.toast('Switch user',r.reason||'failed','bad');return;}
          ov.remove();NX.users.login(r.user||id);location.reload();
        }},'Switch')));
    ov.appendChild(box);document.body.appendChild(ov);pw.focus();
  }
  async function logoutFlow(){
    NX.mascot?.say('Logout decision','Choose Stop, Proceed, Export first or Reset.');
    const d=await NX.decide({title:'Log out — decide what happens',icon:'power',
      body:'Your session is about to end. Choose what should happen to the NexHigh profile data in this browser.',
      lines:[
        {text:'STOP — cancels logout; you stay exactly where you are.'},
        {text:'PROCEED — saves your session and shows the login screen. Data stays in this browser.'},
        {text:'EXPORT FIRST — downloads a profile file you can store yourself, then logs out.'},
        {text:'RESET — deliberately clears NexHigh data to defaults before logout (separate confirmation).',cls:'warn'},
        {text:'A browser cannot auto-sync to a pen drive on eject. Export manually while the drive is mounted.',cls:'warn'}
      ],
      choices:[
        {id:'stop',label:'Stop'},
        {id:'reset',label:'Reset…'},
        {id:'export',label:'Export first'},
        {id:'proceed',label:'Proceed',primary:true}
      ]});
    if(d.id==='stop')return;
    if(d.id==='proceed'){NX.users.logout();return;}
    if(d.id==='export'){
      await NX.downloads.request('nexhigh-profile.nxhprofile',JSON.stringify(profileData(),null,2),'json');
      NX.users.logout();return;
    }
    if(d.id==='reset'){
      const r=await NX.decide({title:'Confirm reset before logout',icon:'shielderr',
        body:'Type RESET to clear all NexHigh localStorage data in this browser. This does not touch the host disk or any pen drive.',
        input:true,placeholder:'RESET',
        choices:[{id:'cancel',label:'Cancel'},{id:'reset',label:'Clear data',primary:true,requireTyped:'RESET'}]});
      if(r.id!=='reset'){NX.users.logout();return;}
      Object.keys(localStorage).filter(k=>k.indexOf('nxh.')===0).forEach(k=>localStorage.removeItem(k));
      NX.users.logout();
    }
  }

  NX.apps.taskmgr={name:'Task Manager',icon:'activity',cat:'System',desc:'real browser-observable tasks and stats',mount:mountTask};
  NX.apps.settings2={name:'Settings',icon:'settings',cat:'System',desc:'full OS settings, consent policy and limits',mount:mountSettings};
  NX.apps.persistence={name:'Storage, Export & Reset',icon:'database',cat:'System',desc:'honest profile export/import/reset controls',mount:mountPersistence};
  NX.switchUser=switchUser;
  NX.logoutFlow=logoutFlow;

  /* top-right user button */
  function wireTop(){
    const b=document.getElementById('userBtn');
    if(!b)return;
    const u=NX.users.currentInfo();
    b.innerHTML=NX.iconHTML('user','sm')+' '+u.name;
    b.addEventListener('click',switchUser);
    const mb=document.getElementById('menuBtn');
    if(mb&&!mb.querySelector('.nx-brand'))mb.insertAdjacentHTML('afterbegin',NX.brandHTML());
    const h=document.getElementById('smHeader');
    if(h)h.innerHTML=NX.brandHTML()+' NexHigh Linux — Arsenal';
  }
  if(document.getElementById('userBtn'))wireTop();
  else addEventListener('DOMContentLoaded',wireTop);
})();
