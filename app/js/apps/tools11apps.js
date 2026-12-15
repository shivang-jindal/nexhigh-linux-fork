/* ============================================================
 * Tools11 apps — Hex Viewer, File Splitter, Markdown Preview, Tree Export
 * ============================================================ */
(() => {
  const T=NX.tools11;
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

  function mountHex(body){
    const fileI=el('input',{type:'file'});
    const off=el('input',{type:'text',value:'0',placeholder:'hex offset',style:'width:90px'});
    const len=el('input',{type:'number',value:'512',min:'16',style:'width:80px'});
    const out=el('pre',{class:'mono',style:'font-size:11px;white-space:pre;overflow:auto;max-height:340px;background:var(--bg-1);padding:8px;border:1px solid var(--stroke)'});
    let bytes=new Uint8Array(0);
    function render(){
      try{
        const start=parseInt(off.value,16)||0;
        const d=T.hexdump(bytes,start,parseInt(len.value,10)||512);
        out.textContent=d.lines.map(l=>l.offset+'  '+l.hex+'  |'+l.ascii+'|').join('\n')+
          '\n\n'+(d.total?d.total+' bytes total · showing '+d.from+'–'+d.to:'no file loaded');
      }catch(e){out.textContent=e.message;}
    }
    fileI.addEventListener('change',()=>{
      const f=fileI.files[0];if(!f)return;
      const r=new FileReader();r.onload=()=>{bytes=new Uint8Array(r.result);render();};r.readAsArrayBuffer(f);
    });
    off.addEventListener('input',render);len.addEventListener('input',render);
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Hex Viewer'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Real hexdump with byte offsets and ASCII column. Reads a file you choose — nothing is uploaded.'),
      fileI,el('div',{class:'row',style:'margin-top:7px'},el('label',{},'offset (hex)'),off,el('label',{},'length'),len)),out));
    render();
  }

  function mountSplit(body){
    const txt=el('textarea',{rows:4,placeholder:'text or content to split'});
    txt.value='NexHigh offline workstation — split and join demo payload. '.repeat(6);
    const size=el('input',{type:'number',value:'64',min:'16',style:'width:80px'});
    const out=el('div',{});
    const btn=el('button',{class:'btn primary'},'Split → store in VFS');
    btn.addEventListener('click',async()=>{
      const r=T.splitText(txt.value,parseInt(size.value,10)||64);
      const dir='/home/nexhigh/split';
      if(!NX.FS.resolve(dir))NX.FS.mkdir(dir);
      r.parts.forEach((p,i)=>NX.FS.writeFile(dir+'/demo.part'+(i+1),p));
      NX.FS.writeFile(dir+'/demo.parts.json',JSON.stringify({count:r.parts.length,bytes:r.size,hash:T.sha256(txt.value)}));
      const joined=T.joinParts(r.parts);
      out.innerHTML='';
      const box=el('div',{class:'kv'});
      [['original bytes',r.size],['chunk size',r.chunkBytes+' bytes'],['chunks',r.parts.length],
        ['round-trip identical',String(joined===txt.value)],['SHA-256',T.sha256(txt.value)||'engine unavailable']].forEach(x=>{
        box.appendChild(el('div',{class:'k'},x[0]));box.appendChild(el('div',{class:'v mono'},String(x[1])));});
      out.appendChild(el('div',{class:'card'},el('h3',{html:'Split result'}),box));
      const list=el('div',{class:'card'},el('h3',{html:'Stored chunks'}));
      r.parts.forEach((p,i)=>list.appendChild(el('div',{class:'mono',style:'font-size:10px'},'demo.part'+(i+1)+'  '+p.length+' chars')));
      out.appendChild(list);
    });
    const joinBtn=el('button',{class:'btn sm'},'Join from VFS');
    joinBtn.addEventListener('click',async()=>{
      const d=NX.FS.resolve('/home/nexhigh/split');if(!d||!d.c)return;
      const names=Object.keys(d.c).filter(x=>/^demo\.part\d+$/.test(x)).sort((a,b)=>Number(a.split('part')[1])-Number(b.split('part')[1]));
      if(!names.length){NX.toast('Splitter','no chunks stored','warn');return;}
      try{
        const txt2=T.joinParts(names.map(n=>String(d.c[n].c)));
        out.innerHTML='';out.appendChild(el('div',{class:'card'},el('h3',{html:'Joined content'}),
          el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;max-height:180px;overflow:auto'},esc(txt2))));
      }catch(e){out.textContent=e.message;}
    });
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'File Splitter / Joiner'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Real base64-safe splitting into VFS chunks with SHA-256 and verified round-trip.'),
      txt,el('div',{class:'row',style:'margin-top:7px'},el('label',{},'chunk size'),size,btn,joinBtn)),out));
  }

  function mountMarkdown(body){
    const inp=el('textarea',{rows:8,placeholder:'# Heading\n\n**bold** and *italic*\n\n- item'});
    inp.value='# Field notes\n\nReal **offline** rendering. Nothing leaves this tab.\n\n## Findings\n\n- first item\n- second item\n\n> Review before sharing.\n\n```\nraw code <not html>\n```\n';
    const out=el('div',{class:'card',style:'font-size:12px;line-height:1.6'});
    function render(){out.innerHTML=T.markdown(inp.value);}
    inp.addEventListener('input',render);
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Markdown Preview'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Real minimal Markdown renderer: HTML is escaped first, so embedded scripts cannot execute. Supports headings, emphasis, lists, quotes, fenced code and http(s) links — a useful subset, not full CommonMark.'),inp),out));
    render();
  }

  function mountTree(body){
    const path=el('input',{type:'text',value:'/',placeholder:'/ or /home/nexhigh'});
    const out=el('pre',{class:'mono',style:'font-size:11px;white-space:pre;overflow:auto;max-height:340px;background:var(--bg-1);padding:8px;border:1px solid var(--stroke)'});
    const btn=el('button',{class:'btn primary'},'Export tree');
    btn.addEventListener('click',()=>{try{const r=T.tree(path.value);
      out.textContent=r.text+'\n\n'+r.lines+' lines · '+r.total+' bytes';
    }catch(e){out.textContent=e.message;}});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Tree Export'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Real recursive VFS tree with actual byte sizes — useful for documenting an engagement workspace.'),
      el('div',{class:'row'},path,btn)),out));
    btn.click();
  }

  NX.apps.hexviewer={name:'Hex Viewer',icon:'binary',cat:'Forensics',desc:'real hexdump with offsets + ASCII',mount:mountHex};
  NX.apps.filesplit={name:'File Splitter',icon:'scissors',cat:'Utilities',desc:'real base64 split/join with SHA-256',mount:mountSplit};
  NX.apps.markdown={name:'Markdown Preview',icon:'book',cat:'Utilities',desc:'real escaped minimal Markdown renderer',mount:mountMarkdown};
  NX.apps.treeexport={name:'Tree Export',icon:'list',cat:'Utilities',desc:'real VFS tree with byte sizes',mount:mountTree};
})();
