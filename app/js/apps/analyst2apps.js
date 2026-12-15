/* ============================================================
 * Analyst 2 apps — Image Lab, Multi-Encoder, Cron Next, Encoding Detector
 * ============================================================ */
(() => {
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  function kv(host,pairs){pairs.forEach(p=>{host.appendChild(el('div',{class:'k'},p[0]));host.appendChild(el('div',{class:'v',style:'word-break:break-all'},String(p[1])));});}

  function mountImageLab(body){
    const fileI=el('input',{type:'file',accept:'image/*'});
    const out=el('div',{}),err=el('div',{class:'err'});
    fileI.addEventListener('change',()=>{
      const f=fileI.files[0];if(!f)return;err.textContent='';out.innerHTML='<div class="dim">analysing…</div>';
      const r=new FileReader();
      r.onload=async()=>{
        try{
          const a=await NX.analyst2.imageAnalysis(r.result);
          out.innerHTML='';const box=el('div',{class:'kv'});
          kv(box,[['dimensions',a.width+'×'+a.height],['pixels',a.pixels.toLocaleString()],
            ['R channel levels used',a.channels.r.used+' / 256 (max '+a.channels.r.max+')'],
            ['G channel levels used',a.channels.g.used+' / 256'],['B channel levels used',a.channels.b.used+' / 256'],
            ['LSB balance R/G/B',a.lsbBalance.r+'% / '+a.lsbBalance.g+'% / '+a.lsbBalance.b+'%']]);
          out.appendChild(el('div',{class:'card'},el('h3',{html:'🖼 Image histogram'}),box));
          out.appendChild(el('img',{src:r.result,style:'max-width:100%;max-height:240px;margin-top:8px;border:1px solid var(--stroke)'}));
          out.appendChild(el('div',{class:'dim',style:'font-size:11px;margin-top:8px'},a.note));
        }catch(e){out.innerHTML='';err.textContent=e.message;}
      };
      r.readAsDataURL(f);
    });
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'🖼 Image Lab'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real pixel analysis: per-channel histogram (levels used) and LSB-plane balance. LSB balance far from 50% can hint at steganography, but it is a lead only.'),
      fileI,err),out));
  }

  function mountEncoder(body){
    const txt=el('textarea',{rows:4,placeholder:'text to encode…'});txt.value='Hello NexHigh';
    const out=el('div',{});
    function render(){out.innerHTML='';const e=NX.analyst2.encodeAll(txt.value);
      ['hex','binary','base64','url','rot13','morse'].forEach(k=>{
        out.appendChild(el('div',{class:'card',style:'margin-bottom:6px'},
          el('div',{class:'row'},el('b',{},k),el('div',{class:'spacer'}),
            el('button',{class:'btn sm',onclick:()=>navigator.clipboard?.writeText(e[k]).then(()=>NX.toast('Encoder',k+' copied','ok'))},'⧉ Copy')),
          el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;word-break:break-all'},esc(e[k]))));});}
    txt.addEventListener('input',render);render();
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'🔄 Multi-Encoder'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real textbook encodings in one pass: hex, binary, base64, percent-URL, ROT13 and Morse.'),txt),out));
  }

  function mountCronNext(body){
    const expr=el('input',{type:'text',value:'*/15 * * * *',placeholder:'min hour dom month dow'});
    const btn=el('button',{class:'btn primary'},'⏭ Next runs');
    const out=el('div',{}),err=el('div',{class:'err'});
    btn.addEventListener('click',()=>{err.textContent='';out.innerHTML='';
      try{const runs=NX.analyst2.cronNext(expr.value,8);
        runs.forEach((r,i)=>out.appendChild(el('div',{class:'mono',style:'font-size:12px;border-bottom:1px solid var(--stroke);padding:4px'},(i+1)+'. '+r)));
      }catch(e){err.textContent=e.message;}});
    expr.addEventListener('keydown',e=>{if(e.key==='Enter')btn.click();});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'⏭ Cron Next-Run Calculator'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real field parser (steps/ranges/lists) + minute-by-minute clock iteration to compute the next run times.'),
      el('div',{class:'row'},expr,btn),err),out));
    btn.click();
  }

  function mountEncDetect(body){
    const fileI=el('input',{type:'file'});
    const out=el('div',{});
    fileI.addEventListener('change',()=>{const f=fileI.files[0];if(!f)return;
      const r=new FileReader();r.onload=()=>{
        const d=NX.analyst2.detectEncoding(new Uint8Array(r.result));
        out.innerHTML='';const box=el('div',{class:'kv'});
        kv(box,[['detected encoding',d.enc],['BOM',d.bom],['confidence',d.confidence]]);
        if(d.lineEndings)kv(box,[['line endings',d.lineEndings],['CRLF / LF / CR',d.crlf+' / '+d.lf+' / '+d.cr]]);
        out.appendChild(el('div',{class:'card'},el('h3',{html:'🔤 Encoding detection'}),box));
      };r.readAsArrayBuffer(f);});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'🔤 Encoding / BOM Detector'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real BOM signature detection (UTF-8/16/32) plus UTF-8 validity check and line-ending counting (CRLF/LF/CR).'),fileI),out));
  }

  NX.apps.imagelab={name:'Image Lab',icon:'🖼',cat:'Forensics',desc:'real histogram + LSB plane analysis',mount:mountImageLab};
  NX.apps.multicoder={name:'Multi-Encoder',icon:'🔄',cat:'Crypto',desc:'hex/binary/base64/url/rot13/morse',mount:mountEncoder};
  NX.apps.cronnext={name:'Cron Next-Run',icon:'⏭',cat:'Ops',desc:'real cron next-run calculator',mount:mountCronNext};
  NX.apps.encdetect={name:'Encoding Detector',icon:'🔤',cat:'Forensics',desc:'real BOM + encoding detection',mount:mountEncDetect};
})();