/* ============================================================
 * NexHigh operating modes — four explicit editions.
 *  normal    : everyday tools; developer tools require root policy
 *  developer : all tools including developer suite
 *  student   : kiosk-focused, only student-safe tools
 *  teacher   : teacher console + reports, no student restrictions
 *
 * HONEST: a browser kiosk is not a bypass-proof OS lock. Removing the
 * USB / rebooting always returns the machine to its normal OS.
 * ============================================================ */
(() => {
  const KEY='nxh.mode.v1';
  const MODES={
    normal:{name:'Normal',desc:'everyday tools · developer tools need root policy upgrade',
      groups:['Security','Network','Forensics','Investigation','Utilities','Games','System']},
    developer:{name:'Developer',desc:'all tools plus developer suite and host bridges',
      groups:['Security','Network','Forensics','Investigation','Utilities','Games','System','Developer']},
    student:{name:'Student',desc:'kiosk focus · only student-safe tools',
      groups:['Education','Utilities'],kiosk:true},
    teacher:{name:'Teacher',desc:'teacher console and class reports',
      groups:['Education','System','Utilities']},
    education:{name:'Education',desc:'classroom learning lab with student and teacher tools',
      groups:['Education','System','Utilities','Forensics','Investigation']}
  };
  let mode='normal';
  try{const v=localStorage.getItem(KEY);if(MODES[v])mode=v;}catch(e){}
  const recipe=window.NX_RECIPE||{};
  if(recipe.mode&&MODES[recipe.mode]){mode=recipe.mode;try{localStorage.setItem(KEY,mode);}catch(e){}}

  function current(){return mode;}
  function forceSet(next){if(!MODES[next])return;mode=next;try{localStorage.setItem(KEY,mode);}catch(e){}apply();}
  function info(){return Object.assign({id:mode},MODES[mode]);}
  async function set(next,rootApproved){
    if(!MODES[next])throw new Error('unknown mode: '+next);
    if(NX.editionPolicy&&NX.editionPolicy.modeBlocked){
      const gate=NX.editionPolicy.modeBlocked(next);
      if(gate){ NX.toast('Mode',gate.reason,'warn'); return {ok:false,blocked:gate}; }
    }
    if(next==='developer'&&mode==='normal'&&!rootApproved){
      const r=await NX.runRequest('Upgrade policy to Developer mode?',
        'Developer mode exposes host bridges, package installers and code execution tools. This requires a root-level policy decision.');
      if(!r.ok)return {ok:false};
    }
    const d=await NX.decide({title:'Switch operating mode?',icon:'shield',
      body:'Current: '+MODES[mode].name+' → '+MODES[next].name,
      lines:[{text:MODES[next].desc}],
      choices:[{id:'cancel',label:'Stay'},{id:'go',label:'Switch mode',primary:true}]});
    if(d.id!=='go')return {ok:false};
    mode=next;try{localStorage.setItem(KEY,mode);}catch(e){}
    NX.toast('Mode',MODES[mode].name+' active','ok');apply();return {ok:true};
  }
  function visible(app){
    const m=MODES[mode];
    if(!m.groups)return true;
    if(m.groups.indexOf(app.cat)>=0)return true;
    if(app.cat==='System'&&mode==='student')return false;
    return false;
  }
  function apply(){
    document.documentElement.dataset.mode=mode;
    // hide non-allowed dock icons and desktop shortcuts
    document.querySelectorAll('#dock .dock-item,#iconGrid .dicon').forEach(e=>{
      const id=e.dataset.app||e.dataset.id||'';
      const app=NX.apps[id];
      if(app&&!visible(app))e.style.display='none';
    });
    const banner=document.getElementById('nxModeBanner');
    if(banner){
      if(mode==='student'){
        banner.className='';
        banner.textContent='STUDENT KIOSK — only classroom tools are available. Remove the USB or reboot to exit.';
      } else if(mode==='teacher'){
        banner.className='';banner.textContent='TEACHER MODE — class tools enabled.';
      } else banner.className='hidden';
    }
  }
  function ensureBanner(){
    if(document.getElementById('nxModeBanner'))return;
    const b=el('div',{id:'nxModeBanner',class:'hidden'});
    document.body.appendChild(b);apply();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{ensureBanner();apply();});
  else {ensureBanner();apply();}

  NX.modes={MODES,current,info,set,forceSet,visible,apply};
  NX.cmds.mode={name:'mode',desc:'show or switch operating mode',usage:'[normal|developer|student|teacher]',r:async(io,a)=>{
    if(!a.length){const x=info();io.print('mode: '+x.name+' — '+x.desc);return;}
    const r=await set(a[0]);io.print(r.ok?('mode → '+current()):'cancelled');
  }};
})();
