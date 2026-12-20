/* ============================================================
 * NexHigh quick settings — a Windows-style tray flyout on the top bar.
 * HONEST: a browser page cannot toggle OS radios, brightness or system
 * volume. Real controls here affect only this shim; real read-only
 * states come from real browser APIs and are labelled as such.
 * ============================================================ */
(() => {
  let panel=null, trayBtn=null;
  function store(k,v){try{localStorage.setItem(k,String(v));}catch(e){}}
  function read(k,d){try{const v=localStorage.getItem(k);return v===null?d:v;}catch(e){return d;}}

  function tile(icon,id,title,sub,onclick,active){
    const b=el('button',{type:'button',class:'qs-tile'+(active?' on':''),'data-id':id,
      'aria-pressed':active===undefined?null:String(!!active),
      'aria-label':title+(sub?' — '+sub:''),onclick},
      el('span',{html:NX.iconHTML(icon,'sm'),'aria-hidden':'true'}),
      el('span',{class:'qs-tile-txt'},el('b',{},title),el('small',{},sub)));
    if(active===undefined) b.removeAttribute('aria-pressed');
    return b;
  }
  function build(){
    panel=el('div',{id:'quickPanel',class:'hidden',role:'dialog','aria-modal':'false','aria-label':'Quick settings'});
    const head=el('div',{class:'qs-head'},'Quick settings',
      el('button',{type:'button',class:'qs-close','aria-label':'Close quick settings',onclick:()=>close(true)},'X'));
    const grid=el('div',{class:'qs-grid'});

    /* real read-only states */
    const net=el('div',{class:'qs-status'},
      el('span',{html:NX.iconHTML('wifi','sm')}),
      el('div',{},el('b',{},'Network'),el('small',{id:'qsNet'},navigator.onLine?'Connected':'Offline')));
    const bt=el('div',{class:'qs-status'},
      el('span',{html:NX.iconHTML('antenna','sm')}),
      el('div',{},el('b',{},'Bluetooth'),el('small',{id:'qsBt'},'checking…')));
    const bat=el('div',{class:'qs-status'},
      el('span',{html:NX.iconHTML('battery','sm')}),
      el('div',{},el('b',{},'Battery'),el('small',{id:'qsBat'},'checking…')));

    /* real shim-local controls */
    const bright=el('input',{type:'range',min:'60',max:'100',value:read('nxh.brightness','100'),'aria-label':'Brightness (this workstation only)'});
    const volume=el('input',{type:'range',min:'0',max:'100',value:read('nxh.volume','1')*100,'aria-label':'Interface sound volume'});
    bright.addEventListener('input',()=>{
      const v=+bright.value;store('nxh.brightness',v);
      document.getElementById('desktop').style.filter='brightness('+(v/100)+')';
    });
    volume.addEventListener('input',()=>{
      const v=+volume.value/100;NX.sfx.setVolume(v);
      NX.toast('Sound','Shim volume '+(v*100).toFixed(0)+'%','ok');
    });

    grid.append(
      tile('wifi','net','Network',navigator.onLine?'Connected':'Offline',()=>{
        NX.mascot.say('Network','The browser reports '+(navigator.onLine?'online':'offline')+'. This shim cannot toggle the system adapter.');
      }),
      tile('antenna','bt','Bluetooth','Web Bluetooth',async()=>{
        if(!navigator.bluetooth){
          NX.mascot.say('Bluetooth','Web Bluetooth is not exposed by this browser. No radio was changed.','warn');return;
        }
        try{
          const d=await navigator.bluetooth.requestDevice({acceptAllDevices:true});
          NX.mascot.say('Bluetooth','Selected: '+(d.name||d.id));
        }catch(e){NX.mascot.say('Bluetooth',e.message||'device selection cancelled');}
      }, !!navigator.bluetooth),
      tile('sliders','bright','Brightness','Shim only',()=>{
        NX.mascot.say('Brightness','This slider changes this shim window only — it cannot change your physical display.');
      }),
      tile('audio','sound','Sound','Shim only',()=>{
        const off=read('nxh.sound','on')==='off';
        store('nxh.sound',off?'on':'off');
        NX.mascot.say('Sound',off?'Shim sounds on.':'Shim sounds muted.');
      }),
      tile('settings','settings','Settings','Full app',()=>{close();NX.open('settings2');}),
      tile('activity','task','Task Manager','System tasks',()=>{close();NX.open('taskmgr');}),
      tile('user','user','Switch user','Accounts',()=>{close();NX.switchUser();}),
      tile('power','lock','Lock / Log out','Decide',()=>{close();NX.logoutFlow();})
    );

    const sliders=el('div',{class:'qs-sliders'},
      el('div',{class:'row'},el('span',{html:NX.iconHTML('sun','sm')}),el('label',{},'Brightness'),bright),
      el('div',{class:'row'},el('span',{html:NX.iconHTML('audio','sm')}),el('label',{},'Volume'),volume));

    const note=el('div',{class:'qs-note'},
      'Real browser states are shown above. Radios, physical brightness and OS volume cannot be controlled from a web page; sliders affect this shim only.');

    panel.append(head,el('div',{class:'qs-statuses'},net,bt,bat),grid,sliders,note);
    panel.addEventListener('keydown', e => {
      if(e.key === 'Escape'){ e.preventDefault(); close(true); }
    });
    document.body.appendChild(panel);
    refresh();
  }
  async function refresh(){
    if(!panel)return;
    const s=panel.querySelector('#qsNet');if(s)s.textContent=navigator.onLine?'Connected':'Offline';
    const b=panel.querySelector('#qsBt');
    if(b)b.textContent=navigator.bluetooth?'Available (Web Bluetooth)':'Not exposed by this browser';
    const bt=panel.querySelector('[data-id="bt"]');if(bt)bt.classList.toggle('on',!!navigator.bluetooth);
    const el2=panel.querySelector('#qsBat');
    if(el2){
      if(navigator.getBattery){
        try{const bat=await navigator.getBattery();
          el2.textContent=Math.round(bat.level*100)+'%'+(bat.charging?' · charging':'');
        }catch(e){el2.textContent='not exposed';}
      }else el2.textContent='not exposed by this browser';
    }
  }
  function open(){
    if(!panel)build();
    const r=trayBtn.getBoundingClientRect();
    panel.style.right=Math.max(6,innerWidth-r.right)+'px';
    panel.style.top='32px';
    panel.classList.remove('hidden');
    trayBtn.setAttribute('aria-expanded','true');
    refresh();
    panel.querySelector('.qs-tile')?.focus();
  }
  function close(restoreFocus){ if(panel)panel.classList.add('hidden'); trayBtn?.setAttribute('aria-expanded','false'); if(restoreFocus)trayBtn?.focus(); }
  function toggle(){ panel&&!panel.classList.contains('hidden')?close():open(); }

  function wire(){
    trayBtn=document.getElementById('trayBtn');
    if(!trayBtn)return;
    trayBtn.innerHTML=NX.iconHTML('wifi','sm')+NX.iconHTML('audio','sm')+'<span class="tray-caret" aria-hidden="true">▾</span>';
    trayBtn.setAttribute('aria-haspopup','dialog');
    trayBtn.setAttribute('aria-expanded','false');
    trayBtn.setAttribute('aria-controls','quickPanel');
    trayBtn.addEventListener('click',e=>{e.stopPropagation();toggle();});
    document.addEventListener('click',e=>{
      if(panel && !panel.classList.contains('hidden') && !panel.contains(e.target) && e.target!==trayBtn)close();
    });
    addEventListener('online',refresh);addEventListener('offline',refresh);
  }
  NX.quick={open,close,toggle,refresh};
  if(document.getElementById('trayBtn'))wire();
  else addEventListener('DOMContentLoaded',wire);
})();
