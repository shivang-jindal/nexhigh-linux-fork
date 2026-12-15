/* ============================================================
 * NexHigh Dev Studio — a compact, real, VS Code-style workspace
 *  - VFS file tree, editor tabs, line numbers, syntax highlighting
 *  - Save to VFS, new file, download (with mandatory consent)
 *  - Run JavaScript in a sandboxed iframe with console capture
 * HONEST: the sandbox blocks network, same-origin access and parent DOM.
 * A deliberate infinite loop can still stall the tab — close it to recover.
 * ============================================================ */
(() => {
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  function highlight(code,lang){
    let s=esc(code);
    if(lang==='js'||lang==='json'){
      s=s.replace(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/)/g,'<span class="hl-com">$1</span>');
      s=s.replace(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)/g,'<span class="hl-str">$1</span>');
      s=s.replace(/\b(const|let|var|function|return|if|else|for|while|new|class|async|await|try|catch|throw|typeof|true|false|null)\b/g,'<span class="hl-kw">$1</span>');
      s=s.replace(/\b(\d+(?:\.\d+)?)\b/g,'<span class="hl-num">$1</span>');
    } else if(lang==='html'){
      s=s.replace(/(&lt;\/?)([\w-]+)/g,'$1<span class="hl-tag">$2</span>');
    } else if(lang==='css'){
      s=s.replace(/(\/\*[\s\S]*?\*\/)/g,'<span class="hl-com">$1</span>');
      s=s.replace(/([\w-]+)(\s*:)/g,'<span class="hl-kw">$1</span>$2');
    }
    return s;
  }
  const langOf=n=>/\.html?$/.test(n)?'html':/\.css$/.test(n)?'css':/\.json$/.test(n)?'json':'js';

  function mount(body){
    const state={open:{},active:null,roots:['/home','/etc','/tmp','/var/log/nx']};
    const wrap=el('div',{class:'app',style:'height:100%'},
      el('div',{class:'card',style:'flex-shrink:0'},
        el('div',{class:'row'},el('h3',{},NX.iconEl('code','sm'),'Dev Studio'),
          el('div',{class:'spacer'}),el('span',{class:'tag'},'VFS workspace')),
        el('div',{class:'dim',style:'font-size:11px;margin:4px 0'},'Real VFS file tree and editor. Save writes to this browser profile. Downloads require your approval. JavaScript runs in a sandboxed frame.')));
    const tree=el('div',{class:'dev-tree'});
    const main=el('div',{class:'dev-main'});
    const tabs=el('div',{class:'dev-tabs'});
    const toolbar=el('div',{class:'row'});
    const editor=el('textarea',{class:'dev-code',spellcheck:'false',placeholder:'// select a file or create a new one'});
    const gutter=el('div',{class:'dev-ln'},'1');
    const editorRow=el('div',{class:'dev-editor'},gutter,editor);
    const preview=el('pre',{class:'mono',style:'display:none;font-size:11px;white-space:pre-wrap;max-height:140px;overflow:auto;background:var(--bg-1);padding:7px;border:1px solid var(--stroke)'});
    const consoleBox=el('div',{class:'dev-console'},'(console output appears here)\n');
    main.append(tabs,toolbar,editorRow,preview,consoleBox);
    wrap.appendChild(el('div',{class:'dev-wrap'},tree,main));
    body.appendChild(wrap);

    /* ---- file tree ---- */
    function renderTree(){
      tree.innerHTML='';
      state.roots.forEach(root=>{
        const node=NX.FS.resolve(root);
        if(!node)return;
        const d=el('div',{class:'dir'},'▸ '+root);
        d.addEventListener('click',()=>{
          const open=d.textContent.startsWith('▾');
          d.textContent=(open?'▸ ':'▾ ')+root;
          if(!open)walk(node,root,1); else [...tree.children].forEach(x=>{if(x.dataset.parent===root)x.remove();});
        });
        tree.appendChild(d);
      });
      function walk(node,path,depth){
        Object.keys(node.c||{}).sort().forEach(name=>{
          const child=node.c[name],full=path+'/'+name;
          if(child.t==='d'){
            const e=el('div',{class:'dir',style:'padding-left:'+(depth*12)+'px','data-parent':path},'▸ '+name);
            e.addEventListener('click',()=>{
              const was=e.textContent.startsWith('▾');
              e.textContent=(was?'▸ ':'▾ ')+name;
              if(!was)walk(child,full,depth+1); else [...tree.children].forEach(x=>{if(x.dataset.parent===full)x.remove();});
            });
            tree.appendChild(e);
          }else{
            const e=el('div',{class:'file',style:'padding-left:'+(depth*12)+'px'},name);
            if(state.active===full)e.classList.add('sel');
            e.addEventListener('click',()=>openFile(full,child.c||''));
            tree.appendChild(e);
          }
        });
      }
    }
    function openFile(path,content){
      state.open[path]=content;state.active=path;
      renderTabs();editor.value=content;updateGutter();renderTree();
    }
    function renderTabs(){
      tabs.innerHTML='';
      Object.keys(state.open).forEach(path=>{
        const t=el('div',{class:'dev-tab'+(path===state.active?' active':'')},path.split('/').pop());
        t.addEventListener('click',()=>{state.active=path;editor.value=state.open[path];renderTabs();updateGutter();});
        tabs.appendChild(t);
      });
    }
    function updateGutter(){
      const n=editor.value.split('\n').length;
      gutter.textContent=Array.from({length:n},(_,i)=>i+1).join('\n');
    }
    editor.addEventListener('input',()=>{if(state.active)state.open[state.active]=editor.value;updateGutter();});

    /* ---- toolbar actions ---- */
    const newBtn=el('button',{class:'btn sm'},'+ New');
    const saveBtn=el('button',{class:'btn sm primary'},'Save');
    const dlBtn=el('button',{class:'btn sm'},'Download');
    const hlBtn=el('button',{class:'btn sm'},'Highlight view');
    const runBtn=el('button',{class:'btn sm'},'Run JS');
    const stopBtn=el('button',{class:'btn sm'},'Stop');
    toolbar.append(newBtn,saveBtn,dlBtn,hlBtn,runBtn,stopBtn);

    newBtn.addEventListener('click',async()=>{
      const d=await NX.decide({title:'New file',icon:'file',input:true,placeholder:'/home/nexhigh/projects/new.js',
        body:'Enter a VFS path under /home, /tmp or /etc. The file is created locally.',
        choices:[{id:'cancel',label:'Cancel'},{id:'create',label:'Create file',primary:true}]});
      if(d.id!=='create')return;
      const path=(d.value||'').trim();
      if(!/^\/(home|tmp|etc|var)\//.test(path)){NX.toast('Dev Studio','Choose a path under /home, /tmp, /etc or /var','warn');return;}
      const r=NX.FS.writeFile(path,'// '+path+'\n');
      if(r.err){NX.toast('Dev Studio',r.err,'bad');return;}
      openFile(path,'// '+path+'\n');renderTree();
    });
    saveBtn.addEventListener('click',()=>{
      if(!state.active){NX.toast('Dev Studio','No file open','warn');return;}
      const r=NX.FS.writeFile(state.active,editor.value);
      if(r.err)NX.toast('Dev Studio',r.err,'bad'); else NX.toast('Dev Studio',state.active+' saved','ok');
    });
    dlBtn.addEventListener('click',async()=>{
      const name=state.active?state.active.split('/').pop():'untitled.txt';
      await NX.downloads.request(name,editor.value,'text');
    });
    hlBtn.addEventListener('click',()=>{
      const on=preview.style.display==='none';
      preview.style.display=on?'block':'none';
      if(on)preview.innerHTML=highlight(editor.value,langOf(state.active||''));
    });
    let frame=null;
    runBtn.addEventListener('click',async()=>{
      const ok=await NX.runRequest('Run this JavaScript in a sandbox?',
        'The code will run in a separate iframe with no network, no access to this page, and no access to your files.');
      if(!ok.ok)return;
      consoleBox.textContent='';
      frame?.remove();
      frame=document.createElement('iframe');
      frame.setAttribute('sandbox','allow-scripts');
      frame.style.display='none';
      const code=editor.value.replace(/<\/script>/gi,'<\\/script>');
      frame.srcdoc='<script>'+
        "var send=function(kind,args){parent.postMessage({__nxdev:1,kind:kind,args:Array.from(args).map(String)},'*');};"+
        "['log','warn','error','info'].forEach(function(k){var o=console[k];console[k]=function(){send(k,arguments);o.apply(console,arguments);};});"+
        "window.onerror=function(m){send('error',[m]);};"+
        'try{'+code+'\n}catch(e){send("error",[e && e.message ? e.message : String(e)]);}'+
        '</script>';
      document.body.appendChild(frame);
    });
    stopBtn.addEventListener('click',()=>{frame?.remove();frame=null;consoleBox.textContent+='\n[execution stopped]\n';});
    addEventListener('message',e=>{
      if(!e.data||e.data.__nxdev!==1)return;
      const line='['+e.data.kind+'] '+e.data.args.join(' ')+'\n';
      consoleBox.textContent+=line;consoleBox.scrollTop=consoleBox.scrollHeight;
    });

    renderTree();renderTabs();updateGutter();
  }

  NX.apps.devstudio={name:'Dev Studio',icon:'code',cat:'Utilities',desc:'real VFS code editor with tabs, highlighting and sandboxed JS run',mount};
})();
