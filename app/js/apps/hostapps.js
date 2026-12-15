/* ============================================================
 * Installed App Launcher — real Windows GUI apps via the host bridge.
 * HONEST: apps run on the Windows host, NOT inside the Linux boot.
 * Each launch needs approval; the page never supplies an arbitrary path
 * at launch time — only a registered fixed key.
 * ============================================================ */
(() => {
  function mount(body){
    const list=el('div',{});
    const msg=el('div',{class:'dim',style:'font-size:11px;min-height:16px'});
    async function refresh(){
      const r=await NX.bridge.listApps();list.innerHTML='';
      if(!r.ok){list.appendChild(el('div',{class:'err'},r.error));return;}
      const apps=r.apps||{},keys=Object.keys(apps);
      if(!keys.length){list.appendChild(el('div',{class:'dim'},'No apps registered.'));return;}
      keys.forEach(k=>{
        const a=apps[k];
        list.appendChild(el('div',{class:'card',style:'margin-bottom:6px'},
          el('div',{class:'row'},el('b',{},a.name||k),el('div',{class:'spacer'}),
            el('span',{class:'tag '+(a.present?'ok':'bad')},a.present?'present':'missing'),
            el('button',{class:'btn sm primary',onclick:async()=>{
              const ok=await NX.runRequest('Launch '+(a.name||k)+'?',
                'Starts the real Windows application on your host machine. This is not running inside the Linux boot.');
              if(!ok.ok)return;
              msg.textContent='launching…';
              const res=await NX.bridge.launch(k);
              msg.textContent=res.ok?('launched — PID '+(res.pid||'?')):('failed: '+(res.error||'unknown'));
            }},'Launch'),
            a.registered?el('button',{class:'btn sm',onclick:async()=>{
              const d=await NX.decide({title:'Unregister app?',icon:'trash',body:'Remove '+k+' from the bridge allowlist? The file itself is not deleted.',
                choices:[{id:'cancel',label:'Cancel'},{id:'yes',label:'Unregister',primary:true}]});
              if(d.id==='yes'){await NX.bridge.unregisterApp(k);refresh();}
            }},'Unregister'):null),
          el('div',{class:'mono',style:'font-size:10px;word-break:break-all'},a.exe||'')));
      });
    }
    const key=el('input',{type:'text',placeholder:'short key (e.g. vscode)',style:'width:130px'});
    const name=el('input',{type:'text',placeholder:'display name',style:'width:140px'});
    const exe=el('input',{type:'text',placeholder:'C:\\Path\\To\\App.exe',style:'flex:1'});
    const add=el('button',{class:'btn primary'},'Register app');
    add.addEventListener('click',async()=>{
      const ok=await NX.runRequest('Register an installed app?',
        'Stores the absolute path in the bridge allowlist on your Windows machine. No file is copied or changed.');
      if(!ok.ok)return;
      msg.textContent='registering…';
      const r=await NX.bridge.registerApp(key.value,name.value,exe.value);
      msg.textContent=r.ok?('registered '+r.key):('failed: '+(r.error||'unknown'));
      if(r.ok){key.value='';name.value='';exe.value='';refresh();}
    });
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{html:'Installed App Launcher'}),
        el('div',{class:'warn',style:'font-size:11px;line-height:1.6;margin:5px 0'},
          'This launches REAL Windows applications on the host machine through the Host Bridge. It does NOT make .exe files run inside the Linux boot. Requires START-HERE.cmd on Windows and an approved bridge connection. You approve every launch.'),
        el('div',{class:'row'},key,name,exe,add),el('div',{style:'height:7px'}),msg),
      list));
    refresh();
  }
  NX.apps.hostapps={name:'Installed App Launcher',icon:'grid',cat:'System',
    desc:'launch real registered Windows apps via host bridge',mount};
})();
