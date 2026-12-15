/* ============================================================
 * Tools5 apps — PE Parser, Header Analyzer, Image Converter
 * ============================================================ */
(() => {
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  function kv(host,pairs){pairs.forEach(p=>{host.appendChild(el('div',{class:'k'},p[0]));host.appendChild(el('div',{class:'v',style:'word-break:break-all'},String(p[1])));});}

  function mountPE(body){
    const fileI=el('input',{type:'file',accept:'.exe,.dll,.bin'});const out=el('div',{}),err=el('div',{class:'err'});
    fileI.addEventListener('change',()=>{const f=fileI.files[0];if(!f)return;err.textContent='';out.innerHTML='<div class="dim">parsing…</div>';
      const r=new FileReader();r.onload=()=>{
        try{const p=NX.tools5.parsePE(new Uint8Array(r.result));out.innerHTML='';
          const box=el('div',{class:'kv'});kv(box,[['machine',p.machine],['format',p.magic],['subsystem',p.subsystem],
            ['compile time',p.timestamp],['sections',p.sections],['entry point',p.entry],['image base',p.imageBase],
            ['characteristics',p.characteristics]]);
          out.appendChild(el('div',{class:'card'},el('h3',{html:'PE/COFF headers'}),box));
          const s=el('div',{class:'card'},el('h3',{html:'Sections ('+p.sectionList.length+')'}));
          p.sectionList.forEach(x=>s.appendChild(el('div',{class:'mono',style:'font-size:11px'},
            x.name.padEnd(9)+' VS='+x.vsize+' VA='+x.vaddr+' RS='+x.rawsize)));
          out.appendChild(s);
          if(p.directories.length){const d=el('div',{class:'card'},el('h3',{html:'Data directories'}));
            p.directories.forEach(x=>d.appendChild(el('div',{class:'mono',style:'font-size:11px'},x.name+': '+x.rva+' ('+x.size+' B)')));out.appendChild(d);}
          out.appendChild(el('div',{class:'dim',style:'font-size:11px'},p.note));
        }catch(e){out.innerHTML='';err.textContent=e.message;}
      };r.readAsArrayBuffer(f);});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'📦 PE Parser'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real PE/COFF header parsing: DOS/PE signatures, machine, sections, entry point, image base and data directories. Static structure only — no code execution.'),fileI,err),out));
  }

  function mountHeaders(body){
    const txt=el('textarea',{rows:8,placeholder:'HTTP/1.1 200 OK\nStrict-Transport-Security: max-age=31536000\nContent-Security-Policy: default-src \'self\'\n...'});
    const btn=el('button',{class:'btn primary'},'🛡 Analyse headers');const out=el('div',{});
    btn.addEventListener('click',()=>{const r=NX.tools5.analyzeHeaders(txt.value);out.innerHTML='';
      out.appendChild(el('div',{class:'card'},el('div',{class:'row'},el('h3',{html:'Security header score'}),el('div',{class:'spacer'}),
        el('span',{class:'tag '+(r.score>=70?'ok':r.score>=40?'warn':'bad')},r.score+'/100')),
        el('div',{class:'dim',style:'font-size:11px'},r.headerCount+' headers parsed')));
      const f=el('div',{class:'card'},el('h3',{html:'Findings'}));
      r.findings.forEach(x=>f.appendChild(el('div',{class:'row',style:'font-size:12px;border-bottom:1px solid var(--stroke);padding:3px 0'},
        el('span',{class:'tag '+(x.status==='good'?'ok':x.status==='bad'?'bad':'info'),style:'width:80px'},x.status),
        el('span',{style:'width:150px'},x.name),el('span',{class:'dim',style:'flex:1'},esc(x.detail)))));
      out.appendChild(f);
      out.appendChild(el('div',{class:'dim',style:'font-size:11px'},r.note));
    });
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'🛡 HTTP Header Analyzer'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real header scoring: HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, X-XSS-Protection plus leaked server banners. Paste real response headers (from HTTPForge).'),txt,
      el('div',{class:'row',style:'margin-top:8px'},btn)),out));
  }

  function mountImgConv(body){
    const fileI=el('input',{type:'file',accept:'image/*'});
    const fmt=el('select',{},el('option',{value:'image/png'},'PNG'),el('option',{value:'image/jpeg'},'JPEG'),el('option',{value:'image/webp'},'WebP'));
    const quality=el('input',{type:'range',min:'0.1',max:'1',step:'0.1',value:'0.9'});
    const btn=el('button',{class:'btn primary'},'🔄 Convert & download');
    const out=el('div',{class:'dim',style:'font-size:11px'});let current=null;
    fileI.addEventListener('change',()=>{const f=fileI.files[0];if(!f)return;const r=new FileReader();
      r.onload=()=>{const img=new Image();img.onload=()=>{current=img;out.textContent=f.name+' — '+img.width+'×'+img.height+' loaded';};img.src=r.result;};r.readAsDataURL(f);});
    btn.addEventListener('click',()=>{if(!current){out.textContent='load an image first';return;}
      try{const c=document.createElement('canvas');c.width=current.width;c.height=current.height;
        const ctx=c.getContext('2d');ctx.drawImage(current,0,0);
        const mime=fmt.value,ext=mime.split('/')[1]==='jpeg'?'jpg':mime.split('/')[1];
        c.toBlob(blob=>{if(!blob){out.textContent='conversion failed';return;}
          const url=URL.createObjectURL(blob);const a=el('a',{href:url,download:'nexhigh-converted.'+ext});document.body.appendChild(a);a.click();a.remove();
          setTimeout(()=>URL.revokeObjectURL(url),3000);
          out.textContent='✅ converted to '+mime.toUpperCase()+' ('+blob.size+' bytes, quality '+quality.value+')';
        },mime,parseFloat(quality.value));
      }catch(e){out.textContent=e.message;}});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'🔄 Image Format Converter'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real canvas-based format conversion: PNG ↔ JPEG ↔ WebP with adjustable quality. Runs entirely locally — your image is never uploaded.'),
      fileI,el('div',{class:'row',style:'margin-top:8px'},fmt,el('label',{},'quality'),quality,btn),out)));
  }

  NX.apps.peparser={name:'PE Parser',icon:'📦',cat:'Forensics',desc:'real PE/COFF header parser',mount:mountPE};
  NX.apps.hdranalyzer={name:'Header Analyzer',icon:'🛡',cat:'Recon',desc:'real HTTP security header scoring',mount:mountHeaders};
  NX.apps.imgconvert={name:'Image Converter',icon:'🔄',cat:'Forensics',desc:'real canvas PNG/JPEG/WebP conversion',mount:mountImgConv};
})();