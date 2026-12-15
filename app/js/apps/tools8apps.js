/* ============================================================
 * Tools8 apps — ELF Parser, Bencode Reader, Permissions Calculator
 * ============================================================ */
(() => {
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const kv=(host,pairs)=>pairs.forEach(p=>{host.appendChild(el('div',{class:'k'},p[0]));host.appendChild(el('div',{class:'v mono',style:'word-break:break-all'},String(p[1])));});

  function mountELF(body){
    const fileI=el('input',{type:'file',accept:'.elf,.so,.bin,*'});const out=el('div',{}),err=el('div',{class:'err'});
    fileI.addEventListener('change',()=>{const f=fileI.files[0];if(!f)return;err.textContent='';out.innerHTML='<div class="dim">parsing…</div>';
      const r=new FileReader();r.onload=()=>{
        try{const p=NX.tools8.parseELF(new Uint8Array(r.result));out.innerHTML='';
          const box=el('div',{class:'kv'});kv(box,[['class',p.class],['endianness',p.endian],['type',p.type],
            ['machine',p.machine],['entry point',p.entry],['ELF header size',p.headerSize+' bytes'],
            ['sections',p.sections],['program headers',p.segments]]);
          out.appendChild(el('div',{class:'card'},el('h3',{html:'ELF header'}),box));
          if(p.sectionList.length){const s=el('div',{class:'card'},el('h3',{html:'Sections'}));
            p.sectionList.slice(0,60).forEach(x=>s.appendChild(el('div',{class:'mono',style:'font-size:10.5px'},
              (x.name||'').padEnd(18)+' '+x.type+'  addr '+x.addr+'  off 0x'+x.offset.toString(16)+'  size '+x.size)));
            out.appendChild(s);}
          if(p.segmentList.length){const s=el('div',{class:'card'},el('h3',{html:'Program headers'}));
            p.segmentList.slice(0,40).forEach(x=>s.appendChild(el('div',{class:'mono',style:'font-size:10.5px'},
              x.type.padEnd(14)+' flags '+x.flags+'  vaddr '+x.vaddr+'  filesz '+x.filesz+'  memsz '+x.memsz)));
            out.appendChild(s);}
          out.appendChild(el('div',{class:'dim',style:'font-size:11px'},p.note));
        }catch(e){out.innerHTML='';err.textContent=e.message;}
      };r.readAsArrayBuffer(f);});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'ELF Parser'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real ELF32/ELF64 parsing: header, endianness, machine, section table (with names) and program headers. Static analysis only.'),fileI,err),out));
  }

  function mountBencode(body){
    const inp=el('textarea',{rows:3,placeholder:'d8:announce...e or {"name":"test"}'});
    inp.value='d4:infod6:lengthi123e4:name8:test.binee';
    const mode=el('select',{},el('option',{value:'dec'},'Decode bencode'),el('option',{value:'enc'},'Encode JSON'));
    const btn=el('button',{class:'btn primary'},'▶ Run');const out=el('div',{}),err=el('div',{class:'err'});
    btn.addEventListener('click',()=>{err.textContent='';out.innerHTML='';
      try{
        if(mode.value==='dec'){
          const v=NX.tools8.decodeBencode(enc.encode(inp.value));
          const pre=el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;word-break:break-all;max-height:200px;overflow:auto'},
            esc(JSON.stringify(v,null,2)));
          out.appendChild(el('div',{class:'card'},el('h3',{html:'Decoded value'}),pre));
          const sum=NX.tools8.torrentSummary(v);
          if(sum.torrent){const box=el('div',{class:'kv'});kv(box,[['name',sum.name],['piece length',sum.pieceLength],
            ['pieces (bytes)',sum.pieces],['files',sum.files.length],['total size',sum.total],
            ['announce',sum.announce||'(none)']]);out.appendChild(el('div',{class:'card'},el('h3',{html:'Torrent metainfo summary'}),box));}
        }else{
          const r=NX.tools8.bencode(JSON.parse(inp.value));
          out.appendChild(el('div',{class:'card'},el('h3',{html:'Bencoded output'}),
            el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;word-break:break-all'},esc(r))));
        }
      }catch(e){err.textContent=e.message;}});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Bencode Reader'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real bencode decode/encode (integers, byte strings, lists, dictionaries) with BitTorrent metainfo summary.'),
      inp,el('div',{class:'row',style:'margin-top:7px'},mode,btn),err),out));
  }

  function mountPerm(body){
    const inp=el('input',{type:'text',value:'755',placeholder:'755 or rwxr-xr-x'});
    const out=el('div',{});
    function run(){out.innerHTML='';try{
      const s=inp.value.trim();
      const r=/^[0-7]{3,4}$/.test(s)?NX.tools8.fromOctal(s):NX.tools8.toOctal(s);
      const box=el('div',{class:'kv'});kv(box,[['octal',r.octal],['symbolic',r.symbolic],
        ['owner',r.owner],['group',r.group],['other',r.other],['binary',r.decimal]]);
      if(r.special)kv(box,[['setuid',String(r.special.setuid)],['setgid',String(r.special.setgid)],['sticky',String(r.special.sticky)]]);
      out.appendChild(el('div',{class:'card'},el('h3',{html:'Permission bits'}),box));
    }catch(e){out.textContent=e.message;}}
    inp.addEventListener('input',run);
    const presets=el('div',{class:'row',style:'margin-top:8px'});
    ['644','755','700','600','4755','1777'].forEach(p=>presets.appendChild(el('button',{class:'btn sm',onclick:()=>{inp.value=p;run();}},p)));
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Permissions Calculator'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real octal ↔ rwx conversion including setuid/setgid/sticky special bits. `nxsh: chmod <value>`'),
      inp,presets),out));
    run();
  }

  NX.apps.elfparser={name:'ELF Parser',icon:'cpu',cat:'Forensics',desc:'real ELF32/64 header parser',mount:mountELF};
  NX.apps.bencodereader={name:'Bencode Reader',icon:'braces',cat:'Forensics',desc:'real bencode + torrent metainfo',mount:mountBencode};
  NX.apps.permcalc={name:'Permissions Calculator',icon:'key',cat:'Utilities',desc:'real octal ↔ rwx conversion',mount:mountPerm};
})();
