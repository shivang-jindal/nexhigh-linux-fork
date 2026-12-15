/* ============================================================
 * NexHigh OS basics — Notepad, Paint, Screen Capture, Character Map.
 * All real, local, offline. No simulation.
 * ============================================================ */
(() => {
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

  /* ---------- Notepad ---------- */
  function mountNotepad(body){
    const ta=el('textarea',{class:'np-area',spellcheck:'false',placeholder:'Type here…'});
    const file=el('input',{type:'text',value:'/home/nexhigh/notes.txt',style:'flex:1'});
    const stat=el('div',{class:'dim',style:'font-size:11px'});
    const wrapWord=el('input',{type:'checkbox'});wrapWord.checked=true;
    const bar=el('div',{class:'np-bar'});
    const btn=(l,f)=>el('button',{class:'btn sm',onclick:f},l);
    function stats(){
      const v=ta.value;
      stat.textContent=v.length+' chars · '+v.split(/\s+/).filter(Boolean).length+' words · '+v.split('\n').length+' lines';
    }
    ta.addEventListener('input',stats);
    const open=el('input',{type:'file',accept:'.txt,.md,.log,.json,.js,.css,.html'});
    open.addEventListener('change',()=>{const f=open.files[0];if(!f)return;
      const r=new FileReader();r.onload=()=>{ta.value=String(r.result);stats();};r.readAsText(f);});
    bar.append(
      btn('New',()=>{ta.value='';stats();}),
      btn('Open VFS',()=>{const n=NX.FS.resolve(file.value);if(n&&n.t==='f'){ta.value=String(n.c);stats();}else NX.toast('Notepad','no file at '+file.value,'warn');}),
      open,
      btn('Save VFS',()=>{const r=NX.FS.writeFile(file.value,ta.value);NX.toast('Notepad',r.err?r.err:('saved '+file.value),r.err?'bad':'ok');}),
      btn('Download',async()=>{await NX.downloads.request(file.value.split('/').pop(),ta.value,'text');}),
      el('label',{},'Wrap'),wrapWord);
    wrapWord.addEventListener('change',()=>ta.style.whiteSpace=wrapWord.checked?'pre-wrap':'pre');
    ta.style.whiteSpace='pre-wrap';
    body.appendChild(el('div',{class:'app np-app'},el('div',{class:'card'},el('h3',{html:'Notepad'}),
      el('div',{class:'row'},file),el('div',{style:'height:6px'}),bar),ta,stat));
    stats();
  }
  NX.apps.notepad={name:'Notepad',icon:'edit',cat:'Utilities',desc:'real plain-text editor with VFS save/open',mount:mountNotepad};

  /* ---------- Paint ---------- */
  function mountPaint(body){
    const cv=el('canvas',{class:'pt-canvas',width:900,height:560});
    const ctx=cv.getContext('2d');
    ctx.fillStyle='#000';ctx.fillRect(0,0,cv.width,cv.height);
    const colors=['#00ff66','#22d3ee','#60a5fa','#a855f7','#ef4444','#c8ffdc','#000000','#ffffff'];
    const tool={mode:'brush',color:'#00ff66',size:4};
    const bar=el('div',{class:'pt-bar'});
    const palette=el('div',{class:'pt-palette'});
    colors.forEach(c=>{const b=el('button',{class:'pt-color',style:'background:'+c,title:c,
      onclick:()=>{tool.color=c;palette.querySelectorAll('.pt-color').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');}});palette.appendChild(b);});
    palette.querySelector('.pt-color').classList.add('sel');
    const sizeI=el('input',{type:'range',min:'1',max:'32',value:'4',style:'width:110px'});
    sizeI.addEventListener('input',()=>{tool.size=+sizeI.value;});
    const toolBtn=(label,mode)=>el('button',{class:'btn sm'+(tool.mode===mode?' primary':''),onclick:e=>{
      tool.mode=mode;bar.querySelectorAll('.btn').forEach(x=>x.classList.remove('primary'));e.target.classList.add('primary');},children:label});
    const undo=[];
    let drawing=false;
    function snap(){undo.push(cv.toDataURL());if(undo.length>20)undo.shift();}
    cv.addEventListener('pointerdown',e=>{snap();drawing=true;const r=cv.getBoundingClientRect();
      const x=(e.clientX-r.left)*(cv.width/r.width),y=(e.clientY-r.top)*(cv.height/r.height);
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineWidth=tool.size;ctx.strokeStyle=tool.color;ctx.lineCap='round';
      if(tool.mode==='eraser')ctx.strokeStyle='#000';
    });
    cv.addEventListener('pointermove',e=>{if(!drawing)return;const r=cv.getBoundingClientRect();
      const x=(e.clientX-r.left)*(cv.width/r.width),y=(e.clientY-r.top)*(cv.height/r.height);
      ctx.lineTo(x,y);ctx.stroke();});
    addEventListener('pointerup',()=>drawing=false);
    bar.append(
      el('button',{class:'btn sm primary',onclick:()=>{tool.mode='brush';},},'Brush'),
      el('button',{class:'btn sm',onclick:()=>{tool.mode='eraser';}},'Eraser'),
      el('button',{class:'btn sm',onclick:()=>{snap();ctx.fillStyle=tool.color;ctx.fillRect(0,0,cv.width,cv.height);}},'Fill BG'),
      el('button',{class:'btn sm',onclick:()=>{if(undo.length){const img=new Image();img.onload=()=>ctx.drawImage(img,0,0);img.src=undo.pop();}}},'Undo'),
      el('button',{class:'btn sm',onclick:()=>{snap();ctx.fillStyle='#000';ctx.fillRect(0,0,cv.width,cv.height);}},'Clear'),
      el('label',{},'Size'),sizeI,
      el('button',{class:'btn sm primary',onclick:()=>{cv.toBlob(b=>{if(!b)return;
        const url=URL.createObjectURL(b),a=el('a',{href:url,download:'nexhigh-art.png'});document.body.appendChild(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),5000);NX.toast('Paint','image saved','ok');});}},'Save PNG'));
    body.appendChild(el('div',{class:'app pt-app'},el('div',{class:'card'},el('h3',{html:'Paint'}),palette,bar),cv));
  }
  NX.apps.paint={name:'Paint',icon:'palette',cat:'Utilities',desc:'real canvas drawing app with palette, undo and PNG save',mount:mountPaint};

  /* ---------- Screen Capture ---------- */
  function mountCapture(body){
    const out=el('div',{class:'dim',style:'font-size:11px'});
    const preview=el('img',{style:'max-width:100%;max-height:300px;border:1px solid #0f6a38;display:none'});
    const cap=el('button',{class:'btn primary'},'Capture screen');
    let stream=null;
    cap.addEventListener('click',async()=>{
      if(!navigator.mediaDevices||!navigator.mediaDevices.getDisplayMedia){
        out.textContent='Screen Capture API not exposed by this browser.';return;
      }
      const ok=await NX.runRequest('Capture your screen?','You will choose a screen/window. The image is processed locally and never uploaded.');
      if(!ok.ok)return;
      try{
        stream=await navigator.mediaDevices.getDisplayMedia({video:true});
        const v=document.createElement('video');v.srcObject=stream;await v.play();
        const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;
        c.getContext('2d').drawImage(v,0,0);
        stream.getTracks().forEach(t=>t.stop());
        preview.src=c.toDataURL('image/png');preview.style.display='block';
        out.textContent='Captured '+c.width+'×'+c.height+'. Save below.';
        const save=el('button',{class:'btn sm primary',onclick:()=>{
          const a=el('a',{href:preview.src,download:'nexhigh-capture.png'});document.body.appendChild(a);a.click();a.remove();
        }},'Save PNG');
        if(!body.querySelector('.cap-save')){save.classList.add('cap-save');body.appendChild(el('div',{class:'row cap-save'},save));}
      }catch(e){out.textContent=e.message;}
    });
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Screen Capture'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0;line-height:1.6'},
        'Real screen capture through the browser Screen Capture API. You choose what to share; frames are processed locally and never transmitted. Recording video is not included.'),
      cap,el('div',{style:'height:7px'}),out,preview)));
  }
  NX.apps.capture={name:'Screen Capture',icon:'camera',cat:'Utilities',desc:'real local screen capture with explicit permission',mount:mountCapture};

  /* ---------- Character Map ---------- */
  function mountChars(body){
    const q=el('input',{type:'text',placeholder:'search by name or codepoint, e.g. heart or 2665'});
    const grid=el('div',{class:'ch-grid'});
    const sel=el('input',{type:'text',placeholder:'selected character',style:'flex:1'});
    const copy=el('button',{class:'btn sm'},'Copy');
    const known={'heart':'♥','star':'★','check':'✓','arrow':'→','infinity':'∞','pi':'π','delta':'Δ','omega':'Ω','copyright':'©','registered':'®','degree':'°','plus':'±','times':'×','divide':'÷','euro':'€','pound':'£','yen':'¥','cent':'¢'};
    function render(){
      const term=q.value.toLowerCase().trim();grid.innerHTML='';
      const items=[];
      Object.keys(known).forEach(k=>items.push([k,known[k]]));
      for(let cp=0x20;cp<=0x2ff;cp++)items.push(['U+'+cp.toString(16).toUpperCase(),String.fromCharCode(cp)]);
      const found=items.filter(([n,c])=>!term||n.toLowerCase().includes(term)||c.codePointAt(0).toString(16).includes(term)).slice(0,180);
      found.forEach(([n,c])=>{
        const b=el('button',{class:'ch-cell',title:n+' · U+'+c.codePointAt(0).toString(16).toUpperCase().padStart(4,'0')},c);
        b.addEventListener('click',()=>sel.value=c);grid.appendChild(b);
      });
      if(!found.length)grid.appendChild(el('div',{class:'dim'},'No characters found.'));
    }
    q.addEventListener('input',render);
    copy.addEventListener('click',()=>{if(sel.value)navigator.clipboard?.writeText(sel.value).then(()=>NX.toast('Character Map','copied','ok'));});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Character Map'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Browse Unicode characters locally. Click one and copy it.'),
      q,el('div',{style:'height:7px'}),el('div',{class:'row'},sel,copy)),grid));
    render();
  }
  NX.apps.charmap={name:'Character Map',icon:'star',cat:'Utilities',desc:'real Unicode character browser with search and copy',mount:mountChars};
})();
