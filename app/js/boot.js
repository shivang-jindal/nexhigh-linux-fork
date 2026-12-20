/* ============================================================
 * NexHigh Linux — boot sequence with REAL pre-flight checks.
 * Stages: Windows-style pop -> Kali emblem fade -> live check log.
 * Every line is an actual check; failures print RED and are counted.
 * ============================================================ */
NX.bootTime = Date.now();
NX.bootStartedAt = performance.now();

(() => {
  const bootLog=[];
  const logEl=()=>$('#bootLog'), bar=()=>$('#bootBar'), msg=()=>$('#bootMsg');

  /* ---------- REAL pre-flight checks (each returns {ok, detail}) ---------- */
  function checks(){
    const out=[];
    const push=(name,ok,detail)=>out.push({name,ok:!!ok,detail:detail||''});

    // 1. Crypto engine (WebCrypto) — needed by vault, JWT, keygen, passwords
    let cryptoOK=false, cryptoDetail='';
    try{ cryptoOK=!!(window.crypto&&crypto.subtle&&crypto.getRandomValues); cryptoDetail=cryptoOK?'WebCrypto AES/SHA/RNG available':'WebCrypto unavailable'; }
    catch(e){ cryptoDetail=e.message; }
    push('cryptod — AES-256-GCM engine',cryptoOK,cryptoDetail);

    // 2. Persistent storage
    let storeOK=false;
    try{ localStorage.setItem('__nxboot','1'); storeOK=localStorage.getItem('__nxboot')==='1'; localStorage.removeItem('__nxboot'); }catch(e){}
    push('nxfs — localStorage persistence',storeOK,storeOK?'read/write OK':'storage blocked');

    // 3. Virtual filesystem loaded + seeded
    let fsOK=false, fsDetail='';
    try{ if(NX.FS){ NX.FS.load(); fsOK=!!(NX.FS.root&&NX.FS.root.t==='d');
      fsDetail=fsOK?((NX.FS.root.entries||0)+' top-level entries'):'FS root missing'; } else fsDetail='FS module missing'; }
    catch(e){ fsDetail=e.message; }
    push('nxfs0 — virtual filesystem mount',fsOK,fsDetail);

    // 4. Core modules
    const core=['apps','cmds','kaliTools','users','bridge','priv'];
    const missingCore=core.filter(k=>!NX[k]);
    push('core modules',missingCore.length===0,missingCore.length?('missing: '+missingCore.join(', ')):(Object.keys(NX.apps||{}).length+' apps / '+Object.keys(NX.cmds||{}).length+' cmds'));

    // 5. Kali registry coverage
    let kaliN=Object.keys(NX.kaliTools||{}).length;
    push('kali registry',kaliN>=480,kaliN+' tool names registered');

    // 6. Multi-user accounts
    let users=0; try{ users=(NX.users&&NX.users.list()||[]).length; }catch(e){}
    push('account manager',users>=1,users+' account(s)');

    // 7. Renderer / DOM
    push('display manager (DOM)',!!(document.getElementById('desktop')&&document.getElementById('loginScreen')),'desktop + login present');

    // 8. Network probe (honest — offline is not an error, just noted)
    const online=navigator.onLine;
    push('network interface nx0',true,online?'online — DoH/OSINT available':'offline — local tools only');

    // 9. Captured script errors from window.onerror
    const errs=window.__nxBootErrors||[];
    push('script integrity',errs.length===0,errs.length?(errs.length+' error(s): '+errs[0]):'no script errors');

    return out;
  }

  /* ---------- run the three stages ---------- */
  const winStage=$('#winBootStage'), kaliStage=$('#kaliBootStage'), logStage=$('#logStage');
  let failed=0, results=[];

  function showLogStage(){
    winStage.classList.add('hidden');
    kaliStage.classList.remove('hidden');
    // run checks silently behind the Kali emblem fade
    results=checks();
    setTimeout(function(){
      kaliStage.classList.add('hidden');
      logStage.classList.remove('hidden');
      runLog();
    },1900);
  }

  function line(text,cls){
    const n=document.createElement('div'); n.textContent=text;
    if(cls) n.className='ln-'+cls;
    logEl().appendChild(n);
    NX.dmesg=NX.dmesg||[]; NX.dmesg.push(text);
    logEl().scrollTop=logEl().scrollHeight;
  }

  function runLog(){
    let i=0;
    const timer=setInterval(function(){
      if(i>=results.length){ clearInterval(timer); finish(); return; }
      const r=results[i++];
      const pct=i/results.length*100;
      bar().style.width=pct+'%';
      bar().parentElement.setAttribute('aria-valuenow', String(Math.round(pct)));
      msg().textContent=r.ok?'checking: '+r.name:'ISSUE: '+r.name;
      if(r.ok) line('[  OK  ] '+r.name+'  —  '+r.detail,'ok');
      else { failed++; line('[ FAIL ] '+r.name+'  —  '+r.detail,'fail'); }
      // if a late script error arrived, surface it
      const nowErrs=window.__nxBootErrors||[];
      if(nowErrs.length && !results.some(x=>x.name==='late error')){
        line('[ FAIL ] late runtime error  —  '+nowErrs[nowErrs.length-1],'fail'); failed++;
        results.push({name:'late error'});
      }
    },110);
  }

  function finish(){
    bar().style.width='100%';
    bar().parentElement.setAttribute('aria-valuenow','100');
    const s=$('#bootSummary');
    if(failed>0){
      msg().textContent='boot completed with '+failed+' issue(s)';
      s.className='err';
      s.innerHTML=NX.iconHTML('shielderr','sm')+' '+failed+' check(s) failed — see the error lines above. Dependent tools may be unavailable.';
      line('[ WARN ] boot continued in degraded mode ('+failed+' issue(s))','warn');
    } else {
      msg().textContent='boot complete — handing off to display manager';
      s.innerHTML=NX.iconHTML('shieldcheck','sm')+' all pre-flight checks passed';
      line('[  OK  ] all checks passed — starting display manager','ok');
    }
    // App modules load in parallel with this animation; do not show the
    // login screen until every one is registered (same state as before).
    const arsenal = NX.arsenalReady || Promise.resolve(null);
    Promise.resolve(arsenal).then(info => {
      if(info && info.total){
        if(info.failed.length){
          failed += info.failed.length;
          line('[ WARN ] arsenal — '+info.failed.length+' app module(s) failed to load','warn');
        } else {
          line('[  OK  ] arsenal — '+info.loaded+' app modules ready in '+info.ms+' ms','ok');
        }
      }
      setTimeout(bootDone,700);
    });
  }

  function bootDone(){
    $('#bootScreen').classList.add('hidden');
    $('#bootScreen').setAttribute('aria-busy','false');
    $('#loginScreen').classList.remove('hidden');
    NX.sfx?.boot();
    startClock();
    renderUserPicker();
    setTimeout(()=>$('#loginPass')?.focus(),100);
  }

  /* ---------- login clock ---------- */
  function startClock(){
    const upd=()=>{
      const d=new Date(), c=$('#loginClock'), ld=$('#loginDate');
      if(c) c.textContent=d.toTimeString().slice(0,5);
      if(ld) ld.textContent=d.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
    };
    upd(); setInterval(upd,5000);
  }

  /* ---------- login ---------- */
  let selectedUser=null;
  function renderUserPicker(){
    const picker=$('#userPicker'); if(!picker||!NX.users) return;
    const hadFocus = picker.contains(document.activeElement);
    picker.innerHTML='';
    const users=NX.users.list();
    const last=localStorage.getItem('nxh.lastUser')||NX.users.current()||'root';
    selectedUser=users.some(u=>u.id===last)?last:(users[0]&&users[0].id);
    users.forEach(function(u){
      const btn=el('button',{type:'button',class:'user-chip'+(u.id===selectedUser?' selected':''),
        'aria-pressed':String(u.id===selectedUser),onclick:function(){
        selectedUser=u.id; localStorage.setItem('nxh.lastUser',u.id); renderUserPicker();
      }},NX.iconEl(u.icon==='??'?'user':u.icon,'sm'),el('span',{},u.display));
      picker.appendChild(btn);
    });
    if(hadFocus) picker.querySelector('.selected')?.focus();
    updateLoginIdentity();
  }
  function updateLoginIdentity(){
    const u=selectedUser&&NX.users.get(selectedUser);
    if(u){ const a=$('#loginAvatar'),n=$('#loginName'); if(a){a.innerHTML='';a.appendChild(NX.iconEl(u.icon==='??'?'user':u.icon,'lg'));} if(n)n.textContent=u.display; }
  }
  async function tryLogin(){
    let res;
    if(selectedUser&&NX.users){
      const p=$('#loginPass').value;
      try{ res=await NX.users.verify(NX.users.get(selectedUser).name,p); }
      catch(e){ res={ok:false,reason:e.message}; }
      if(res.ok){ finishLogin(selectedUser); return; }
    } else if($('#loginPass').value==='toor'){ finishLogin('root'); return; }
    else res={ok:false,reason:'wrong password'};
    const err=$('#loginError');
    if(err){ err.textContent='Authentication failed — '+res.reason; err.classList.add('shake');
      setTimeout(()=>err.classList.remove('shake'),400); }
    $('#loginPass').value='';
  }
  let loginFinished=false;
  function finishLogin(userId){
    if(loginFinished)return;
    loginFinished=true;
    NX.loginAt = performance.now();
    if(NX.users) NX.users.login(userId);
    $('#loginScreen').classList.add('hidden');
    $('#desktop').classList.remove('hidden');
    NX.desktopReady?.();
    $('#desktop')?.focus();
    NX.ach.unlock('first_boot');
    const info=NX.users?NX.users.currentInfo():{display:'root'};
    NX.FS.appendFile('/var/log/nx/sys','['+new Date().toISOString()+'] session opened by '+info.display+' (tty1)\n','/');
    setTimeout(()=>NX.toast('Welcome '+info.display,'Right-click the desktop · Alt+A for the arsenal','ok',6500),800);
  }

  $('#loginBtn')?.addEventListener('click',tryLogin);
  $('#loginPass')?.addEventListener('keydown',e=>{if(e.key==='Enter')tryLogin();});

  // Start: Windows-style pop first, then Kali emblem, then real log
  setTimeout(showLogStage,1400);
})();
