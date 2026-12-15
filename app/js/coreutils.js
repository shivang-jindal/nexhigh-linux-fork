/* ============================================================
 * NexHigh core utilities — real VFS Explorer + system viewers.
 * Loaded last so it replaces the basic Files app.
 * ============================================================ */
(() => {
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const iconFor=(name,dir)=>dir?'folder':(/\.(png|jpg|jpeg|gif|webp|svg)$/i.test(name)?'image':
    /\.(zip|tar|gz|xz|deb|iso)$/i.test(name)?'archive':/\.(js|ts|json|html|css|py|sh)$/i.test(name)?'code':'file');
  function sizeOf(n){return n.t==='f'?String(n.c||'').length:Object.values(n.c||{}).reduce((s,x)=>s+(x.t==='f'?String(x.c||'').length:0),0);}
  function fmt(n){return n>=1048576?(n/1048576).toFixed(1)+' MB':n>=1024?(n/1024).toFixed(1)+' KB':n+' B';}

  function mountExplorer(body){
    const hist=['/home/nexhigh'],hi=0;let idx=0;
    const sel=new Set();let clip=null,clipCut=false,sort='name',asc=true,view='list';
    const wrap=el('div',{class:'nx-explorer'});
    const nav=el('div',{class:'nx-exp-nav'},el('div',{class:'nx-exp-title'},'FOLDERS'));
    const tree=el('div',{class:'nx-exp-tree'});
    nav.appendChild(tree);
    const main=el('div',{class:'nx-exp-main'});
    const toolbar=el('div',{class:'nx-exp-toolbar'});
    const crumb=el('div',{class:'nx-exp-crumb'});
    const list=el('div',{class:'nx-exp-list'});
    const status=el('div',{class:'nx-exp-status'});
    main.append(toolbar,crumb,list,status);
    wrap.append(nav,main);body.appendChild(wrap);

    function treeRender(){
      tree.innerHTML='';
      ['/home','/etc','/var','/usr','/tmp'].forEach(p=>{
        const n=NX.FS.resolve(p);if(!n||n.t!=='d')return;
        const row=el('div',{class:'nx-exp-folder',html:NX.iconHTML('folder','sm')+' '+p});
        row.addEventListener('click',()=>go(p));
        tree.appendChild(row);
      });
    }
    function go(p){hist.push(p);idx=hist.length-1;render();}
    function back(){if(idx>0){idx--;render();}}
    function fwd(){if(idx<hist.length-1){idx++;render();}}
    function up(){const p=hist[idx];const parts=p.split('/').filter(Boolean);parts.pop();go('/'+parts.join('/'));}
    function current(){return hist[idx]||'/';}
    function render(){
      const p=current(),node=NX.FS.resolve(p);
      crumb.innerHTML='';p.split('/').filter(Boolean).forEach((seg,i,arr)=>{
        const target='/'+arr.slice(0,i+1).join('/');
        crumb.appendChild(el('button',{class:'nx-exp-crumb-btn',onclick:()=>go(target)},seg));
        crumb.appendChild(el('span',{},' / '));
      });
      if(!crumb.children.length)crumb.appendChild(el('span',{},'/'));
      list.innerHTML='';sel.clear();
      if(!node||node.t!=='d'){list.appendChild(el('div',{class:'dim'},'Not a folder.'));return;}
      let items=Object.keys(node.c).map(k=>({name:k,node:node.c[k],dir:node.c[k].t==='d'}));
      if(sort==='name')items.sort((a,b)=>a.name.localeCompare(b.name));
      else if(sort==='size')items.sort((a,b)=>sizeOf(b.node)-sizeOf(a.node));
      else items.sort((a,b)=>a.dir===b.dir?0:(a.dir?-1:1));
      if(!asc)items.reverse();
      if(view==='list'){
        list.appendChild(el('div',{class:'nx-exp-head'},el('span',{},'Name'),el('span',{},'Type'),el('span',{},'Size')));
      }
      items.forEach(it=>{
        const row=el('div',{class:'nx-exp-item'+(view==='grid'?' grid':'')},
          el('span',{class:'nx-exp-ic',html:NX.iconHTML(iconFor(it.name,it.dir),'sm')}),
          el('span',{class:'nx-exp-name'},esc(it.name)),
          el('span',{class:'nx-exp-type'},it.dir?'Folder':(it.name.split('.').pop().toUpperCase()||'File')),
          el('span',{class:'nx-exp-size'},it.dir?'—':fmt(sizeOf(it.node))));
        row.addEventListener('click',e=>{
          if(e.ctrlKey){sel.has(it.name)?sel.delete(it.name):sel.add(it.name);}
          else{sel.clear();sel.add(it.name);}
          list.querySelectorAll('.nx-exp-item').forEach(r=>r.classList.toggle('sel',sel.has(r.dataset.name)));
          row.dataset.name=it.name;
        });
        row.dataset.name=it.name;
        row.addEventListener('dblclick',()=>{if(it.dir)go(p+'/'+it.name);else NX.Editor.openItem(p+'/'+it.name);});
        row.addEventListener('contextmenu',e=>{e.preventDefault();sel.clear();sel.add(it.name);menu(e,it,p);});
        list.appendChild(row);
      });
      status.textContent=items.length+' item(s) · '+fmt(items.reduce((s,x)=>s+sizeOf(x.node),0))+' · '+p;
      treeRender();
    }
    function menu(e,it,p){
      NX.menu(e.clientX,e.clientY,[
        ['Open',()=>it.dir?go(p+'/'+it.name):NX.Editor.openItem(p+'/'+it.name)],
        ['Rename…',()=>rename(it.name,p)],
        ['Copy',()=>{clip={p,name:it.name};clipCut=false;}],
        ['Cut',()=>{clip={p,name:it.name};clipCut=true;}],
        ['Delete',()=>{NX.FS.rm(it.name,p,true);NX.mascot?.say('Explorer','Moved to recycle bin.');go(p);}],
        ['Properties',()=>properties(it,p)],'-',['Refresh',render]
      ]);
    }
    function rename(name,p){
      const d=NNXdecide('Rename',name);
      if(d&&d!==name){NX.FS.mv(p+'/'+name,p+'/'+d);render();}
    }
    function NNXdecide(title,def){
      // simple synchronous prompt is avoided; use modal-like input via NX.decide is async.
      // For simplicity use a prompt-free inline approach through NX.promptPath if available.
      return (window.prompt?window.prompt(title,def):null);
    }
    function properties(it,p){
      const full=p+'/'+it.name;
      NX.decide({title:'Properties',icon:'info',
        body:'Name: '+it.name+'\nPath: '+full+'\nType: '+(it.dir?'Folder':'File')+'\nSize: '+fmt(sizeOf(it.node))+
          '\nCreated/modified: '+new Date(it.node.m||Date.now()).toLocaleString(),
        choices:[{id:'ok',label:'Close',primary:true}]});
    }
    const btn=(label,fn)=>el('button',{class:'btn sm',onclick:fn},label);
    toolbar.append(
      btn('←',back),btn('→',fwd),btn('↑',up),btn('Refresh',render),
      btn('New folder',()=>{const n=NNXdecide('Folder name','New folder');if(n){NX.FS.mkdir(current()+'/'+n);render();}}),
      btn('New file',()=>{const n=NNXdecide('File name','new.txt');if(n){NX.FS.writeFile(current()+'/'+n,'');render();}}),
      btn('Copy',()=>{if(sel.size){clip={p:current(),name:[...sel][0]};clipCut=false;}}),
      btn('Cut',()=>{if(sel.size){clip={p:current(),name:[...sel][0]};clipCut=true;}}),
      btn('Paste',()=>{if(!clip)return;const src=clip.p+'/'+clip.name,dst=current()+'/'+clip.name;
        if(clipCut)NX.FS.mv(src,dst);else NX.FS.cp(src,dst);clip=null;render();}),
      btn('Delete',()=>{sel.forEach(n=>NX.FS.rm(current()+'/'+n,undefined,true));render();}),
      btn('Rename',()=>{if(sel.size)rename([...sel][0],current());}),
      btn('Properties',()=>{if(sel.size){const n=[...sel][0];properties({name:n,node:NX.FS.resolve(current()+'/'+n),dir:NX.FS.resolve(current()+'/'+n).t==='d'},current());}}),
      btn(view==='list'?'Grid':'List',()=>{view=view==='list'?'grid':'list';render();}));
    render();
  }
  NX.apps.files={name:'File Explorer',icon:'folder',cat:'System',desc:'real VFS explorer with tree, breadcrumbs, sort, copy/paste, rename, properties',mount:mountExplorer};

  function mountEvent(body){
    const box=el('div',{});
    const rows=[];
    (window.__nxBootErrors||[]).forEach(x=>rows.push({kind:'boot',msg:x,at:Date.now()}));
    (NX.memory&&NX.memory.stats&&NX.memory.stats.prunes)?rows.push({kind:'system',msg:'memory prunes: '+NX.memory.stats.prunes,at:Date.now()}):null;
    if(NX.notifications)NX.notifications.list().slice(0,30).forEach(n=>rows.push({kind:n.kind||'notice',msg:n.title+': '+n.msg,at:n.at}));
    if(NX.FS.resolve('/var/log/nx/sys'))String(NX.FS.resolve('/var/log/nx/sys').c||'').split('\n').filter(Boolean).slice(-40).forEach(l=>rows.push({kind:'syslog',msg:l,at:Date.now()}));
    rows.sort((a,b)=>b.at-a.at);
    if(!rows.length)box.appendChild(el('div',{class:'dim'},'No events recorded.'));
    rows.slice(0,120).forEach(r=>box.appendChild(el('div',{class:'row',style:'border-bottom:1px solid var(--stroke);padding:4px 0;font-size:11px'},
      el('span',{class:'tag'},r.kind),el('span',{class:'dim'},new Date(r.at).toLocaleTimeString()),
      el('span',{style:'flex:1;word-break:break-all'},esc(r.msg)))));
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Event Viewer'}),
      el('div',{class:'dim',style:'font-size:11px'},'Real boot errors, session notices and VFS system log — no invented events.')),box));
  }
  NX.apps.eventviewer={name:'Event Viewer',icon:'list',cat:'System',desc:'real boot/session/system event log',mount:mountEvent};

  function mountDevice(body){
    const kv=el('div',{class:'kv'});
    const add=(k,v)=>{kv.appendChild(el('div',{class:'k'},k));kv.appendChild(el('div',{class:'v'},String(v)));};
    add('Logical CPU threads',navigator.hardwareConcurrency||'not exposed');
    add('Device memory',navigator.deviceMemory?navigator.deviceMemory+' GB':'not exposed');
    add('Online',navigator.onLine);
    add('WebGPU',!!navigator.gpu);
    add('Web Bluetooth',!!navigator.bluetooth);
    add('Speech synthesis','speechSynthesis' in window);
    add('WebAuthn','PublicKeyCredential' in window);
    add('File System Access',!!window.showSaveFilePicker);
    add('Clipboard API',!!(navigator.clipboard&&navigator.clipboard.writeText));
    add('Screen',innerWidth+'×'+innerHeight);
    add('Pixel ratio',devicePixelRatio);
    add('Timezone',Intl.DateTimeFormat().resolvedOptions().timeZone);
    add('Language',navigator.language);
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Device Manager'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Real browser/hardware information exposed by this browser. Nothing is guessed.'),kv)));
  }
  NX.apps.devicemgr={name:'Device Manager',icon:'cpu',cat:'System',desc:'real hardware/browser capability inspector',mount:mountDevice};

  function mountSys(body){
    const kv=el('div',{class:'kv'});
    const add=(k,v)=>{kv.appendChild(el('div',{class:'k'},k));kv.appendChild(el('div',{class:'v'},String(v)));};
    add('OS','NexHigh Linux 2.0 "Obsidian Serpent"');
    add('Build','3.22.7 x86-64');
    add('Mode',NX.modes?NX.modes.info().name:'normal');
    add('Apps registered',Object.keys(NX.apps).length);
    add('Suites',Object.keys(NX.hubs||{}).length);
    add('User',NX.users?NX.users.currentInfo().display:'root');
    add('Kernel (live boot)',NX.distro?'via uname on live bridge':'not available off-USB');
    add('Renderer','browser shim');
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'System Properties'}),kv)));
  }
  NX.apps.sysprops={name:'System Properties',icon:'monitor',cat:'System',desc:'real build and environment information',mount:mountSys};
})();
