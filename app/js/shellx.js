/* ============================================================
 * NexHigh ShellX — full Settings, Run dialog, notification centre,
 * desktop actions, window snapping and shim executables.
 * HONEST: .exe / Roblox cannot run here. Only browser-native
 * executables (shim apps, sandboxed .html/.js) are supported.
 * ============================================================ */
(() => {
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

  /* ---------------- notification centre ---------------- */
  if(!NX.notifications){
    const hist=[];
    const origSay=NX.mascot?NX.mascot.say.bind(NX.mascot):null;
    NX.notifications={
      list:()=>hist.slice(),
      clear:()=>{hist.length=0;},
      trim:n=>{while(hist.length>n)hist.pop();},
      add:(t,m,kind)=>{hist.unshift({title:t,msg:m,kind,at:Date.now()});if(hist.length>60)hist.pop();}
    };
    if(origSay)NX.mascot.say=function(t,m,o){NX.notifications.add(t,m,o&&o.kind);return origSay(t,m,o);};
  }

  /* ---------------- shim executables ---------------- */
  const EXE_LIMIT='Native Windows .exe files cannot run in a browser shim — they need a Windows kernel, GPU drivers and their own runtime. Roblox and Steam games are in that category. Only shim executables (.nxapp manifests, sandboxed .html/.js) can run here, and only when you launch them yourself.';
  function ensureBin(){
    if(NX.FS.resolve('/usr/bin'))return;
    NX.FS.mkdir('/usr');
    NX.FS.mkdir('/usr/bin');
  }
  function seedBin(){
    ensureBin();
    const d=NX.FS.resolve('/usr/bin');
    const apps=[['nxmap','nmap'],['hashlab','hashlab'],['arcade','arcade'],['devstudio','devstudio'],
      ['files','files'],['stats','statslab'],['units','units'],['taskmgr','taskmgr']];
    apps.forEach(([name,id])=>{
      if(d.c[name+'.nxapp'])return;
      d.c[name+'.nxapp']=NX.FS.file(JSON.stringify({type:'nxapp',app:id,name},null,2));
    });
    d.c['README.txt']=NX.FS.file(EXE_LIMIT+'\n\nA .nxapp file is a small JSON manifest that names a shim app. Double-click or use the Run dialog to launch it.\n');
    NX.FS.save();
  }
  NX.executables={seedBin,limit:EXE_LIMIT};

  /* ---------------- Run dialog ---------------- */
  function runDialog(){
    const prevFocus = document.activeElement;
    const ov=el('div',{class:'modal-ov'});
    const inp=el('input',{type:'text',placeholder:'type an app name, command or .nxapp file…',
      'aria-label':'Run a command or application', role:'combobox', 'aria-expanded':'true',
      'aria-controls':'runResults', 'aria-autocomplete':'list', autocomplete:'off'});
    const results=el('div',{class:'run-results', id:'runResults', role:'listbox', 'aria-label':'Matching applications'});
    const choices=Object.keys(NX.apps).map(id=>({id,name:NX.apps[id].name,icon:id}));
    let selected=0,filtered=choices;
    function render(){
      const q=inp.value.trim().toLowerCase();
      filtered=choices.filter(c=>!q||(c.name+' '+c.id).toLowerCase().includes(q)).slice(0,12);
      if(selected>=filtered.length)selected=0;
      results.innerHTML='';
      filtered.forEach((c,i)=>results.appendChild(el('div',{class:'run-item'+(i===selected?' sel':''),
        id:'run-opt-'+i, role:'option', 'aria-selected':String(i===selected),
        onclick:()=>launch(c.id)},NX.iconEl(c.icon,'sm'),c.name,el('small',{},c.id))));
      inp.setAttribute('aria-activedescendant', filtered.length ? 'run-opt-'+selected : '');
      if(!filtered.length)results.appendChild(el('div',{class:'dim',style:'padding:8px'},'No matching app. Try a different name.'));
    }
    function cleanup(){
      ov.remove();
      if(prevFocus && document.contains(prevFocus)){ try{ prevFocus.focus(); }catch(e){} }
    }
    function launch(id){
      cleanup();NX.open(id);
    }
    async function execute(){
      const raw=inp.value.trim();if(!raw)return;
      // .nxapp manifest in VFS
      const n=NX.FS.resolve('/usr/bin/'+raw);
      if(n&&n.t==='f'&&/\.nxapp$/.test(raw)){
        try{const m=JSON.parse(String(n.c));if(m.app&&NX.apps[m.app]){cleanup();NX.open(m.app);return;}}
        catch(e){}
      }
      // sandboxed HTML/JS in VFS
      const f=NX.FS.resolve(raw.startsWith('/')?raw:'/home/nexhigh/games/'+raw);
      if(f&&f.t==='f'&&/\.(html?|js)$/i.test(f.name||raw)){
        const ok=await NX.runRequest('Run '+raw+'?','Runs in a sandboxed frame. No network, no desktop access.');
        if(ok.ok){cleanup();openSandbox(raw,String(f.c));}
        return;
      }
      const hit=filtered[selected]||choices.find(c=>c.name.toLowerCase()===raw.toLowerCase());
      if(hit){launch(hit.id);return;}
      NX.toast('Run','no shim executable named "'+raw+'"','warn');
    }
    inp.addEventListener('input',()=>{selected=0;render();});
    inp.addEventListener('keydown',e=>{
      if(e.key==='ArrowDown'){selected=Math.min(filtered.length-1,selected+1);render();e.preventDefault();}
      else if(e.key==='ArrowUp'){selected=Math.max(0,selected-1);render();e.preventDefault();}
      else if(e.key==='Enter'){execute();e.preventDefault();}
      else if(e.key==='Escape'){e.preventDefault();cleanup();}
    });
    const box=el('div',{class:'modal run-modal', role:'dialog', 'aria-modal':'true', 'aria-label':'Run an application'},
      el('div',{class:'modal-h'},NX.iconHTML('bolt','sm'),'Run'),
      el('div',{class:'modal-b',style:'padding:10px'},inp,results,
        el('div',{class:'dim',style:'font-size:10px;margin-top:8px'},EXE_LIMIT)),
      el('div',{class:'modal-f'},
        el('button',{class:'btn',type:'button',onclick:cleanup},'Cancel'),
        el('button',{class:'btn primary',type:'button',onclick:execute},'Run')));
    ov.appendChild(box);document.body.appendChild(ov);inp.focus();render();
  }
  function openSandbox(name,html){
    const prevFocus = document.activeElement;
    const ov=el('div',{class:'modal-ov'});
    const fr=document.createElement('iframe');fr.setAttribute('sandbox','allow-scripts');
    fr.setAttribute('title','Sandboxed preview of '+name);
    fr.style.cssText='width:min(900px,94vw);height:min(640px,86vh);background:#04120b;border:1px solid var(--accent)';
    fr.srcdoc=html;
    const close=()=>{ov.remove(); if(prevFocus&&document.contains(prevFocus))prevFocus.focus();};
    ov.appendChild(el('div',{class:'modal',style:'width:min(940px,96vw);height:min(700px,92vh)',
      role:'dialog','aria-modal':'true','aria-label':'Sandboxed app: '+name},
      el('div',{class:'modal-h'},NX.iconHTML('code','sm'),name,
        el('button',{class:'qs-close',type:'button','aria-label':'Close sandboxed app',onclick:close},'X')),
      el('div',{class:'modal-b',style:'flex:1;min-height:0;padding:8px'},fr)));
    document.body.appendChild(ov);
    ov.addEventListener('keydown',e=>{ if(e.key==='Escape'){e.preventDefault();close();} });
    ov.querySelector('button')?.focus();
  }
  NX.runDialog=runDialog;

  /* ---------------- notification centre panel ---------------- */
  function notificationCenter(){
    const prevFocus=document.activeElement;
    const ov=el('div',{class:'modal-ov'});
    const body=el('div',{class:'modal-b',style:'max-height:60vh;overflow:auto'});
    function render(){
      body.innerHTML='';
      const list=NX.notifications.list();
      if(!list.length){body.appendChild(el('div',{class:'dim'},'No notifications yet.'));return;}
      list.forEach(n=>body.appendChild(el('div',{class:'card',style:'margin-bottom:6px'},
        el('b',{},n.title+'  '),el('span',{class:'dim',style:'font-size:10px'},new Date(n.at).toLocaleTimeString()),
        el('div',{style:'font-size:11px;margin-top:3px'},esc(n.msg||'')))));
    }
    render();
    const close=()=>{ov.remove();document.removeEventListener('keydown',onKey);
      if(prevFocus&&document.contains(prevFocus))prevFocus.focus();};
    const closeBtn=el('button',{class:'qs-close',type:'button','aria-label':'Close notification centre',onclick:close},'X');
    const box=el('div',{class:'modal',role:'dialog','aria-modal':'true','aria-label':'Notification centre'},
      el('div',{class:'modal-h'},NX.iconHTML('bell','sm'),'Notification centre',closeBtn),
      body,
      el('div',{class:'modal-f'},
        el('button',{class:'btn',type:'button',onclick:()=>{NX.notifications.clear();render();}},'Clear'),
        el('button',{class:'btn primary',type:'button',onclick:close},'Close')));
    function onKey(e){ if(e.key==='Escape'){e.preventDefault();close();} }
    document.addEventListener('keydown',onKey);
    ov.appendChild(box);document.body.appendChild(ov);closeBtn.focus();
  }
  NX.notificationCenter=notificationCenter;

  /* ---------------- full Settings app ---------------- */
  function mountSettings(body, win){
    const cats=[
      ['system','System'],['personalization','Personalization'],['apps','Apps'],['accounts','Accounts'],
      ['privacy','Privacy & security'],['sound','Sound'],['storage','Storage & ejection'],['about','About']
    ];
    const nav=el('div',{class:'set-nav', role:'tablist', 'aria-label':'Settings sections', 'aria-orientation':'vertical'});
    const content=el('div',{class:'set-content'});
    const panes={};
    cats.forEach(([id,label],i)=>{
      const tabId='set-tab-'+id, paneId='set-pane-'+id;
      const b=el('button',{type:'button', class:'set-nav-item'+(i?'':' active'), role:'tab',
        id:tabId, 'aria-controls':paneId, 'aria-selected':String(!i), tabindex:i?'-1':'0'},
        NX.iconEl(id==='personalization'?'palette':id==='apps'?'grid':id==='sound'?'audio':id==='about'?'info':'settings','sm'),label);
      b.addEventListener('click',()=>{
        nav.querySelectorAll('.set-nav-item').forEach(x=>{
          const on=x===b;
          x.classList.toggle('active',on);
          x.setAttribute('aria-selected',String(on));
          x.setAttribute('tabindex',on?'0':'-1');
        });
        Object.keys(panes).forEach(k=>{panes[k].style.display='none';panes[k].setAttribute('aria-hidden','true');});
        panes[id].style.display='flex';panes[id].setAttribute('aria-hidden','false');
      });
      nav.appendChild(b);
      const pane=el('div',{class:'set-pane', id:paneId, role:'tabpanel', 'aria-labelledby':tabId,
        tabindex:'0', 'aria-hidden':String(!!i), style:i?'display:none':'display:flex'});
      panes[id]=pane;content.appendChild(pane);
    });
    nav.addEventListener('keydown',e=>{
      const tabs=[...nav.querySelectorAll('.set-nav-item')];
      const i=tabs.indexOf(document.activeElement);
      let next=null;
      if(e.key==='ArrowDown'||e.key==='ArrowRight')next=tabs[(i+1)%tabs.length];
      else if(e.key==='ArrowUp'||e.key==='ArrowLeft')next=tabs[(i-1+tabs.length)%tabs.length];
      else if(e.key==='Home')next=tabs[0];
      else if(e.key==='End')next=tabs[tabs.length-1];
      if(next){e.preventDefault();next.focus();next.click();}
    });
    const card=(title,icon,nodes)=>el('div',{class:'card'},el('h3',{},NX.iconEl(icon,'sm'),title),...nodes);
    const btn=(label,fn)=>el('button',{class:'btn sm',onclick:fn},label);
    const toggle=(label,key,detail)=>{
      const b=el('button',{class:'btn sm'+(NX.policy.get()[key]?' primary':'')},NX.policy.get()[key]?'ON':'OFF');
      b.addEventListener('click',()=>{const v=!NX.policy.get()[key];NX.policy.set(key,v);
        b.textContent=v?'ON':'OFF';b.classList.toggle('primary',v);});
      return el('div',{class:'row',style:'border-bottom:1px solid var(--stroke);padding:7px 0'},
        el('div',{style:'flex:1'},el('b',{},label),el('div',{class:'dim',style:'font-size:11px'},detail)),b);
    };

    /* System */
    panes.system.append(
      card('System','monitor',[
        el('div',{class:'dim',style:'font-size:11px'},'NexHigh Linux 2.0 — browser workstation. Real browser-observable system data only.'),
        el('div',{class:'row',style:'margin-top:8px'},btn('Task Manager',()=>NX.open('taskmgr')),
          btn('Dev Studio',()=>NX.open('devstudio')),btn('Run…',runDialog),
          btn('Notification centre',notificationCenter),btn('Memory Guard',()=>NX.open('memoryguard')))
      ]),
      card('Multitasking','grid',[
        el('div',{class:'dim',style:'font-size:11px'},'Split screen: use the L / R / ⧉ buttons on any window title bar. Alt+T tiles two windows. Alt+Left/Right/Up/Down snaps the focused window. Alt+1-4 switches desks, Alt+` cycles them. Double-click a title bar to maximise.'),
        toggle('Snap windows','snapWindows','Enable keyboard window snapping.')
      ])
    );

    /* Personalization */
    const gallery=el('div',{class:'wall-grid'});
    NX.wallpapers.list.forEach(w=>{
      const c=el('div',{class:'wall-item'+(NX.wallpapers.current()===w.id?' sel':''),'data-id':w.id,
        onclick:()=>{NX.wallpapers.apply(w.id);
          gallery.querySelectorAll('.wall-item').forEach(x=>x.classList.toggle('sel',x.dataset.id===w.id));
          NX.toast('Personalization','wallpaper → '+w.name,'ok');}},
        el('div',{class:'wall-thumb',style:'background-image:url("'+w.thumb+'")'}),
        el('b',{style:'font-size:11px'},w.name),el('div',{class:'dim',style:'font-size:10px'},w.desc));
      gallery.appendChild(c);
    });
    const themes=el('div',{class:'row',style:'flex-wrap:wrap;gap:8px'});
    [['dark','Obsidian'],['light','Snow Fox'],['undercover','Undercover']].forEach(([k,n])=>{
      themes.appendChild(btn(n,()=>{
        document.documentElement.dataset.theme=k;
        try{localStorage.setItem('nxh.theme',k);}catch(e){}
        NX.toast('Personalization','theme → '+n,'ok');
      }));
    });
    panes.personalization.append(
      card('Wallpaper','image',[el('div',{class:'dim',style:'font-size:11px'},'Choose a built-in offline wallpaper. It is saved to your profile.'),gallery]),
      card('Theme','palette',[themes]),
      card('Desktop','monitor',[
        el('div',{class:'dim',style:'font-size:11px'},'Right-click the desktop for Refresh, Personalize, Run, Task Manager and more. Cyber 3D includes a bass-reactive base rod.'),
        el('div',{style:'height:7px'}),
        el('div',{class:'row'},btn('Refresh desktop',()=>{NX.wallpapers.apply(NX.wallpapers.current());NX.toast('Desktop','refreshed','ok');}),
          btn('Enable mic reactivity',async()=>{const r=await NX.visual.enableMic();NX.toast('Cyber 3D',r.ok?'microphone reactive':(r.error||'cancelled'),r.ok?'ok':'warn');}))
      ])
    );

    /* Apps */
    const appSearch=el('input',{type:'text',placeholder:'Search installed shim apps…'});
    const appList=el('div',{class:'set-apps'});
    function renderApps(){
      const q=appSearch.value.toLowerCase();
      appList.innerHTML='';
      Object.keys(NX.apps).filter(id=>id.indexOf('hub_')!==0).forEach(id=>{
        const a=NX.apps[id];
        if(q&&!(a.name+' '+a.desc+' '+id).toLowerCase().includes(q))return;
        appList.appendChild(el('div',{class:'row',style:'border-bottom:1px solid var(--stroke);padding:5px 0'},
          NX.iconEl(id,'sm'),el('div',{style:'flex:1'},el('b',{style:'font-size:12px'},a.name),
            el('div',{class:'dim',style:'font-size:10px'},a.desc)),btn('Launch',()=>NX.open(id))));
      });
    }
    appSearch.addEventListener('input',renderApps);renderApps();
    panes.apps.append(card('Installed apps','grid',[
      el('div',{class:'dim',style:'font-size:11px'},'Every tool bundled in this build. All are real and local.'),
      el('div',{style:'height:7px'}),appSearch,el('div',{style:'height:7px'}),appList
    ]));

    /* Accounts */
    panes.accounts.append(card('Your account','users',[
      el('div',{class:'dim',style:'font-size:11px'},'Signed in as '+NX.users.currentInfo().display+' ('+NX.users.currentInfo().name+'). Accounts are stored in this browser profile.'),
      el('div',{class:'row',style:'margin-top:8px'},btn('User Manager',()=>NX.open('usermgr')),
        btn('Switch user',()=>NX.switchUser()),btn('Log out…',()=>NX.logoutFlow()))
    ]));

    /* Privacy */
    panes.privacy.append(card('Consent & control','shield',[
      toggle('Ask before every download','askBeforeDownload','Review the limits before any file is saved.'),
      toggle('Ask before running code','askBeforeRun','Nothing executes until you choose Proceed.'),
      toggle('Ask before sync or reset','askBeforeSync','Profile export/import/reset need confirmation.'),
      toggle('Allow sandboxed JS','allowDevRun','Dev Studio runs code in an isolated frame.'),
      toggle('Allow Host Bridge','allowHostBridge','OFF by default. Whitelisted host binaries only, per-launch approval.')
    ]));

    /* Sound */
    const vol=el('input',{type:'range',min:'0',max:'100',value:NX.sfx.getVolume()*100});
    vol.addEventListener('input',()=>{NX.sfx.setVolume(+vol.value/100);NX.sfx.click();});
    const sndOn=(()=>{try{return localStorage.getItem('nxh.sound')!=='off';}catch(e){return true;}})();
    const sndBtn=el('button',{class:'btn sm'+(sndOn?' primary':'')},sndOn?'ON':'OFF');
    sndBtn.addEventListener('click',()=>{const v=sndBtn.textContent==='OFF';
      try{localStorage.setItem('nxh.sound',v?'on':'off');}catch(e){}
      sndBtn.textContent=v?'ON':'OFF';sndBtn.classList.toggle('primary',v);});
    panes.sound.append(card('Sound','audio',[
      el('div',{class:'row'},el('label',{},'Shim volume'),vol),
      el('div',{style:'height:8px'}),
      el('div',{class:'row'},el('div',{style:'flex:1'},el('b',{},'Interface sounds'),
        el('div',{class:'dim',style:'font-size:11px'},'WebAudio-generated clicks and chimes. No OS audio is changed.')),sndBtn)
    ]));

    /* Storage */
    panes.storage.append(card('Storage & ejection','database',[
      el('div',{class:'dim',style:'font-size:11px'},'Export your profile to a pen drive while it is mounted, then eject normally. A browser cannot detect USB removal or wipe a disk.'),
      el('div',{class:'row',style:'margin-top:8px'},btn('Open Storage & Export',()=>NX.open('persistence')),
        btn('Export profile',()=>NX.open('persistence')))
    ]));

    /* About */
    panes.about.append(card('About this build','info',[
      el('div',{html:NX.brandHTML(),style:'font-size:30px'}),
      el('b',{},'NexHigh Linux 2.0 "Obsidian Serpent"'),
      el('div',{class:'dim',style:'font-size:11px;margin-top:6px'},
        Object.keys(NX.apps).length+' shim apps · '+NX.wallpapers.list.length+' wallpapers · offline-first.'),
      el('div',{class:'dim',style:'font-size:11px;margin-top:6px'},EXE_LIMIT)
    ]));

    body.appendChild(el('div',{class:'app settings-app'},
      el('div',{class:'card',style:'flex-shrink:0'},
        el('div',{class:'row'},el('h3',{},NX.iconEl('settings','sm'),'Settings'),
          el('div',{class:'spacer'}),el('span',{class:'tag'},'System control panel'),
          win ? el('button',{class:'btn sm', type:'button', 'aria-label':'Close settings window', onclick:()=>win.close()},'Close') : null)),
      el('div',{class:'settings-wrap'},nav,content)));
  }

  NX.apps.settings={name:'Settings',icon:'settings',cat:'System',desc:'full Windows-style system settings',mount:mountSettings};
  NX.apps.settings2=Object.assign({},NX.apps.settings);

  /* ---------------- desktop right-click ---------------- */
  const oldMenu=NX.desktopMenu;
  NX.desktopMenu=function(x,y){
    NX.menu(x,y,[
      ['Refresh',()=>{NX.wallpapers.apply(NX.wallpapers.current());NX.toast('Desktop','refreshed','ok');}],
      ['Personalize…',()=>{NX.open('settings');setTimeout(()=>{
        const nav=[...document.querySelectorAll('.set-nav-item')].find(b=>b.textContent.includes('Personalization'));nav&&nav.click();},120);}],
      ['Run…',runDialog],
      ['Notification centre',notificationCenter],
      '-',
      ['Open terminal',()=>NX.openTerminal()],
      ['Task Manager',()=>NX.open('taskmgr')],
      ['Files',()=>NX.open('files')],
      ['Dev Studio',()=>NX.open('devstudio')],
      '-',
      ['Switch user…',()=>NX.switchUser()],
      ['Log out…',()=>NX.logoutFlow()]
    ]);
  };

  /* ---------------- keyboard shortcuts ---------------- */
  addEventListener('keydown',e=>{
    if(e.altKey&&e.key.toLowerCase()==='r'){e.preventDefault();runDialog();}
    if(e.altKey&&e.key==='ArrowLeft')snap('left');
    if(e.altKey&&e.key==='ArrowRight')snap('right');
  });
  function snap(side){
    if(!NX.policy.get().snapWindows)return;
    const w=document.querySelector('.win.focused:not(.hidden)');if(!w)return;
    w.classList.remove('maximized');
    const half=Math.floor(innerWidth/2);
    w.style.left=side==='left'?'0px':half+'px';
    w.style.top='30px';w.style.width=half+'px';w.style.height=(innerHeight-110)+'px';
    NX.toast('Snap',side+' half','ok');
  }
  NX.snapWindow=snap;

  /* seed executables after FS is ready */
  if(NX.FS&&NX.FS.root){try{seedBin();}catch(e){}}
  else addEventListener('DOMContentLoaded',()=>{try{seedBin();}catch(e){}});
})();
