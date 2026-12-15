/* ============================================================
 * NexHigh Code Editor — a compact, professional VS Code-style editor.
 * No plugins. Local VFS files only. Syntax colours + real JS parse errors.
 * ============================================================ */
(() => {
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  function highlight(code,lang){
    let s=esc(code);
    if(lang==='js'||lang==='json'){
      s=s.replace(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/)/g,'<span class="nx-c-com">$1</span>');
      s=s.replace(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)/g,'<span class="nx-c-str">$1</span>');
      s=s.replace(/\b(const|let|var|function|return|if|else|for|while|new|class|async|await|try|catch|throw|typeof|true|false|null|import|export|from)\b/g,'<span class="nx-c-kw">$1</span>');
      s=s.replace(/\b(\d+(?:\.\d+)?)\b/g,'<span class="nx-c-num">$1</span>');
    } else if(lang==='html'){
      s=s.replace(/(&lt;\/?)([\w-]+)/g,'$1<span class="nx-c-tag">$2</span>');
    } else if(lang==='css'){
      s=s.replace(/(\/\*[\s\S]*?\*\/)/g,'<span class="nx-c-com">$1</span>');
      s=s.replace(/([\w-]+)(\s*:)/g,'<span class="nx-c-kw">$1</span>$2');
    }
    return s;
  }
  const langOf=n=>/\.html?$/.test(n)?'html':/\.css$/.test(n)?'css':/\.json$/.test(n)?'json':'js';
  function errorsFor(code,lang){
    if(lang!=='js')return [];
    try{new Function(code);return [];}
    catch(e){return [{msg:e.message||String(e)}];}
  }

  function mount(body){
    const state={open:{},active:null};
    const wrap=el('div',{class:'nx-code-app'});
    const activity=el('div',{class:'nx-code-activity'},
      el('button',{class:'nx-code-ab active',title:'Explorer',html:NX.iconHTML('files','sm')}),
      el('button',{class:'nx-code-ab',title:'Search',html:NX.iconHTML('search','sm')}),
      el('button',{class:'nx-code-ab',title:'Run',html:NX.iconHTML('bolt','sm')}));
    const explorer=el('div',{class:'nx-code-explorer'},el('div',{class:'nx-code-title'},'EXPLORER'));
    const tree=el('div',{class:'nx-code-tree'});
    explorer.appendChild(tree);
    const main=el('div',{class:'nx-code-main'});
    const tabs=el('div',{class:'nx-code-tabs'});
    const editorWrap=el('div',{class:'nx-code-editor'},
      el('div',{class:'nx-code-gutter'},'1'),
      el('textarea',{class:'nx-code-input',spellcheck:'false',placeholder:'// NexHigh Code Editor'}));
    const problems=el('div',{class:'nx-code-problems'},el('div',{class:'nx-code-ptitle'},'PROBLEMS'),el('div',{class:'nx-code-plist'},'No problems detected.'));
    const status=el('div',{class:'nx-code-status'},'NexHigh Code Editor · UTF-8 · JavaScript');
    main.append(tabs,editorWrap,problems,status);
    wrap.append(activity,explorer,main);
    body.appendChild(wrap);
    const gutter=editorWrap.querySelector('.nx-code-gutter'),input=editorWrap.querySelector('.nx-code-input');
    const plist=problems.querySelector('.nx-code-plist');

    function walk(node,path,depth){
      Object.keys(node.c||{}).sort().forEach(name=>{
        const child=node.c[name],full=path+'/'+name;
        if(child.t==='d'){
          const d=el('div',{class:'nx-code-folder',style:'padding-left:'+(8+depth*12)+'px'},'▾ '+name);
          tree.appendChild(d);walk(child,full,depth+1);
        }else if(/\.(js|json|html|css|txt|md)$/.test(name)){
          const f=el('div',{class:'nx-code-file'+(state.active===full?' sel':''),style:'padding-left:'+(8+depth*12)+'px'},name);
          f.addEventListener('click',()=>openFile(full,String(child.c||'')));
          tree.appendChild(f);
        }
      });
    }
    function renderTree(){
      tree.innerHTML='';
      ['/home/nexhigh','/etc','/usr/bin'].forEach(p=>{
        const n=NX.FS.resolve(p);if(n&&n.t==='d')walk(n,p,0);
      });
    }
    function renderTabs(){
      tabs.innerHTML='';
      Object.keys(state.open).forEach(p=>{
        const t=el('div',{class:'nx-code-tab'+(p===state.active?' active':'')},p.split('/').pop(),
          el('span',{class:'nx-code-close',onclick:e=>{e.stopPropagation();delete state.open[p];
            state.active=Object.keys(state.open)[0]||null;loadActive();}},'×'));
        t.addEventListener('click',()=>{state.active=p;loadActive();});
        tabs.appendChild(t);
      });
    }
    function loadActive(){
      input.value=state.active?state.open[state.active]:'';
      renderTabs();update();
      status.textContent='NexHigh Code Editor · '+(state.active||'untitled')+' · '+
        (langOf(state.active||'').toUpperCase())+' · UTF-8';
    }
    function update(){
      const n=input.value.split('\n').length;
      gutter.textContent=Array.from({length:n},(_,i)=>i+1).join('\n');
      const errs=errorsFor(input.value,langOf(state.active||''));
      plist.innerHTML='';
      if(!errs.length){plist.appendChild(el('div',{class:'nx-code-ok'},'✓ No problems detected.'));return;}
      errs.forEach(e=>plist.appendChild(el('div',{class:'nx-code-err'},'✖ '+esc(e.msg))));
    }
    function openFile(path,content){
      state.open[path]=content;state.active=path;loadActive();renderTree();
    }
    input.addEventListener('input',()=>{
      if(state.active)state.open[state.active]=input.value;
      update();
    });
    input.addEventListener('keydown',e=>{
      if(e.key==='Tab'){e.preventDefault();
        const s=input.selectionStart;input.value=input.value.slice(0,s)+'  '+input.value.slice(input.selectionEnd);
        input.selectionStart=input.selectionEnd=s+2;input.dispatchEvent(new Event('input'));}
    });
    activity.querySelectorAll('.nx-code-ab').forEach(b=>b.addEventListener('click',()=>{
      activity.querySelectorAll('.nx-code-ab').forEach(x=>x.classList.remove('active'));b.classList.add('active');
      if(b.title==='Search'){const q=prompt('Search in current file:');if(q&&input.value.toLowerCase().includes(q.toLowerCase()))NX.toast('Code Editor','found "'+q+'"','ok');else NX.toast('Code Editor','not found','warn');}
      if(b.title==='Run'){
        (async()=>{const ok=await NX.runRequest('Run this JavaScript?','Sandboxed frame, no network or desktop access.');
          if(!ok.ok)return;const ov=el('div',{class:'modal-ov'});const fr=document.createElement('iframe');
          fr.setAttribute('sandbox','allow-scripts');fr.style.cssText='width:min(860px,94vw);height:min(620px,86vh);background:#05070b;border:1px solid #00ff66';
          fr.srcdoc='<script>window.onerror=function(m){parent.postMessage({nxCodeErr:m},"*");};<\/script><script>'+input.value.replace(/<\/script>/gi,'<\\/script>')+'<\/script>';
          ov.appendChild(el('div',{class:'modal',style:'width:min(900px,96vw);height:min(680px,92vh)'},
            el('div',{class:'modal-h'},'Run output',el('span',{class:'qs-close',onclick:()=>ov.remove()},'X')),
            el('div',{class:'modal-b',style:'flex:1;padding:8px'},fr)));
          document.body.appendChild(ov);})();
      }
    }));
    const bar=el('div',{class:'nx-code-toolbar'},
      el('button',{class:'btn sm primary',onclick:async()=>{
        if(!state.active){NX.toast('Code Editor','no file open','warn');return;}
        NX.FS.writeFile(state.active,input.value);NX.toast('Code Editor','saved to VFS','ok');}},'Save'),
      el('button',{class:'btn sm',onclick:async()=>{
        const d=await NX.decide({title:'New file',icon:'file',input:true,placeholder:'/home/nexhigh/new.js',
          choices:[{id:'cancel',label:'Cancel'},{id:'create',label:'Create',primary:true}]});
        if(d.id!=='create')return;const p=d.value;
        if(!/^\/(home|etc|tmp)\//.test(p)){NX.toast('Code Editor','choose /home, /etc or /tmp','warn');return;}
        NX.FS.writeFile(p,'// '+p+'\n');openFile(p,'// '+p+'\n');renderTree();}},'New file'),
      el('button',{class:'btn sm',onclick:async()=>{
        const name=state.active?state.active.split('/').pop():'untitled.js';
        await NX.downloads.request(name,input.value,'text');}},'Download'));
    tabs.appendChild(bar);
    renderTree();openFile('/home/nexhigh/notes',String(NX.FS.resolve('/home/nexhigh/notes')?.c||'// Welcome to NexHigh Code Editor\n'));
  }
  NX.apps.codeeditor={name:'NexHigh Code Editor',icon:'code',cat:'Developer',desc:'professional VS Code-style editor with syntax colours and error panel',mount};
})();
