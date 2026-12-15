/* Missing OS pieces UI. */
(() => {
  const O=NX.osmissing;
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

  function mountSearch(body){
    const q=el('input',{type:'text',placeholder:'search files and contents…'});
    const cb=el('input',{type:'checkbox'});const list=el('div',{});const stat=el('div',{class:'dim',style:'font-size:11px'});
    function run(){
      const r=O.searchVFS(q.value,cb.checked);list.innerHTML='';
      stat.textContent=r.length+' result(s)';
      r.forEach(x=>list.appendChild(el('div',{class:'card',style:'margin-bottom:5px'},
        el('div',{class:'row'},el('b',{class:'mono',style:'font-size:11px'},esc(x.path)),el('div',{class:'spacer'}),
          el('span',{class:'tag'},x.type||'')),
        x.snippet?el('div',{class:'dim mono',style:'font-size:10px;word-break:break-all'},'…'+esc(x.snippet)+'…'):null)));
    }
    q.addEventListener('input',run);cb.addEventListener('change',run);
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Search Files'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Real recursive VFS search by name, and optionally by file contents.'),
      q,el('div',{style:'height:6px'}),el('label',{},'Search inside file contents'),cb),stat,list));
  }
  NX.apps.searchfiles={name:'Search Files',icon:'search',cat:'System',desc:'real recursive VFS name/content search',mount:mountSearch};

  function mountStickies(body){
    const inp=el('input',{type:'text',placeholder:'new sticky note…'});
    const add=el('button',{class:'btn primary'},'Add note');
    const list=el('div',{});
    function render(){
      list.innerHTML='';const all=O.notes();
      if(!all.length)list.appendChild(el('div',{class:'dim'},'No sticky notes yet.'));
      all.forEach(n=>{
        const ta=el('textarea',{rows:3,style:'width:100%;background:#000;color:#00ff66;border:1px solid #0f6a38'},n.text);
        ta.addEventListener('input',()=>O.updateNote(n.id,{text:ta.value}));
        list.appendChild(el('div',{class:'card',style:'margin-bottom:6px'},
          el('div',{class:'row'},el('span',{class:'tag'},new Date(n.id).toLocaleTimeString()),el('div',{class:'spacer'}),
            el('button',{class:'btn sm',onclick:()=>{O.removeNote(n.id);render();}},'Delete')),ta));
      });
    }
    add.addEventListener('click',()=>{if(inp.value.trim()){O.addNote(inp.value);inp.value='';render();}});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Sticky Notes'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Notes persist in your profile and are saved as you type.'),
      el('div',{class:'row'},inp,add)),list));
    render();
  }
  NX.apps.stickies={name:'Sticky Notes',icon:'clipboard',cat:'Utilities',desc:'persistent notes saved as you type',mount:mountStickies};

  function mountSnaps(body){
    const name=el('input',{type:'text',value:'before-change',style:'flex:1'});
    const create=el('button',{class:'btn primary'},'Create snapshot');
    const list=el('div',{});const msg=el('div',{class:'dim',style:'font-size:11px'});
    function render(){
      list.innerHTML='';const all=O.snapList();
      if(!all.length)list.appendChild(el('div',{class:'dim'},'No snapshots yet.'));
      all.forEach(s=>list.appendChild(el('div',{class:'card',style:'margin-bottom:6px'},
        el('div',{class:'row'},el('b',{},esc(s.name)),el('div',{class:'spacer'}),
          el('span',{class:'tag'},(s.bytes/1024).toFixed(1)+' KB'),
          el('button',{class:'btn sm',onclick:async()=>{
            const d=await NX.decide({title:'Restore snapshot?',icon:'history',body:'Restore '+s.name+'? Current profile keys will be replaced. A reload is required.',
              choices:[{id:'cancel',label:'Cancel'},{id:'go',label:'Restore',primary:true}]});
            if(d.id==='go'){try{O.restoreSnap(s.id);msg.textContent='restored — reloading';setTimeout(()=>location.reload(),800);}catch(e){msg.textContent=e.message;}}
          }},'Restore'),
          el('button',{class:'btn sm',onclick:()=>{O.deleteSnap(s.id);render();}},'Delete')),
        el('div',{class:'dim',style:'font-size:10px'},new Date(s.at).toLocaleString()))));
    }
    create.addEventListener('click',()=>{try{O.snapshot(name.value);msg.textContent='snapshot created';render();}catch(e){msg.textContent=e.message;}});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Backup & Restore'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Named local snapshots of your NexHigh profile (settings, files, notes). Max 5 kept. Restore is confirmation-gated and reloads the OS.'),
      el('div',{class:'row'},name,create),msg),list));
    render();
  }
  NX.apps.snapshots={name:'Backup & Restore',icon:'history',cat:'System',desc:'named profile snapshots with restore',mount:mountSnaps};

  function mountNet(body){
    const kv=el('div',{class:'kv'});
    const add=(k,v)=>{kv.appendChild(el('div',{class:'k'},k));kv.appendChild(el('div',{class:'v'},String(v)));};
    const n=O.netInfo();
    [['Online',n.online],['Connection type',n.type],['Downlink',n.downlink],['RTT',n.rtt],
      ['Save-data mode',n.saveData],['WebGPU',n.webgpu],['Web Bluetooth',n.webbt]].forEach(x=>add(x[0],x[1]));
    O.powerInfo().then(p=>{add('Battery API',p.api);add('Battery level',p.level);add('Charging',p.charging);});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Network & Power'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Real values from browser APIs only. Nothing is guessed.'),kv)));
  }
  NX.apps.netpower={name:'Network & Power',icon:'wifi',cat:'System',desc:'real connection and battery information',mount:mountNet};
})();
