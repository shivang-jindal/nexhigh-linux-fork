/* ============================================================
 * Tools6 apps — Epoch Converter, MAC Toolkit, Stream Compressor, UUID Studio
 * ============================================================ */
(() => {
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  function kv(host,pairs){pairs.forEach(p=>{host.appendChild(el('div',{class:'k'},p[0]));host.appendChild(el('div',{class:'v mono',style:'word-break:break-all'},String(p[1])));});}

  function mountEpoch(body){
    const inp=el('input',{type:'text',placeholder:'1735689600  or  2025-01-01'});inp.value='1735689600';
    const out=el('div',{}),err=el('div',{class:'err'});
    function run(){err.textContent='';out.innerHTML='';try{const e=NX.tools6.epochInfo(inp.value);
      const box=el('div',{class:'kv'});kv(box,[['UTC',e.utc],['ISO 8601',e.iso],['local',e.local],
        ['unix (seconds)',e.unix_s],['unix (milliseconds)',e.unix_ms],
        ['year / month / day',e.year+' / '+e.month+' / '+e.day],['weekday (UTC)',e.weekday]]);
      out.appendChild(el('div',{class:'card'},el('h3',{html:'🕰 Conversion'}),box));
    }catch(e){err.textContent=e.message;}}
    inp.addEventListener('input',run);
    // buttons for now / common anchors
    const nowBtn=el('button',{class:'btn sm'},'Now');
    nowBtn.addEventListener('click',()=>{inp.value=String(Math.floor(Date.now()/1000));run();});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'🕰 Epoch Converter'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real Date math: Unix timestamp (seconds or milliseconds) ↔ UTC / ISO 8601 / local time. Try 0, 1735689600 or a date string.'),
      el('div',{class:'row'},inp,nowBtn),err),out));
    run();
  }

  function mountMAC(body){
    const inp=el('input',{type:'text',placeholder:'00:1A:2B:3C:4D:5E'});inp.value='B8:27:EB:00:11:22';
    const out=el('div',{}),err=el('div',{class:'err'});
    function run(){err.textContent='';out.innerHTML='';try{const m=NX.tools6.macInfo(inp.value);
      const box=el('div',{class:'kv'});kv(box,[['normalised',m.mac],['OUI prefix',m.prefix],['vendor',m.vendor],
        ['I/G bit',m.ig],['U/L bit',m.ul],['broadcast',String(m.isBroadcast)]]);
      out.appendChild(el('div',{class:'card'},el('h3',{html:'🔎 MAC decode'}),box));
      out.appendChild(el('div',{class:'dim',style:'font-size:11px'},m.note));
      const t=el('div',{class:'card'},el('h3',{html:'Built-in OUI sample ('+Object.keys(NX.tools6.OUI).length+')'}));
      Object.keys(NX.tools6.OUI).forEach(k=>t.appendChild(el('div',{class:'mono',style:'font-size:11px'},k+'  '+NX.tools6.OUI[k])));
      out.appendChild(t);
    }catch(e){err.textContent=e.message;}}
    inp.addEventListener('input',run);
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'🔎 MAC Address Toolkit'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real MAC parsing: OUI vendor lookup (built-in offline table) and I/G + U/L flag decoding from the first octet.'),inp,err),out));
    run();
  }

  function mountCompress(body){
    const txt=el('textarea',{rows:4,placeholder:'text to compress…'});
    txt.value='The quick brown fox jumps over the lazy dog. '.repeat(8);
    const fmt=el('select',{},el('option',{value:'gzip'},'gzip'),el('option',{value:'deflate'},'deflate'),el('option',{value:'deflate-raw'},'deflate-raw'));
    const btn=el('button',{class:'btn primary'},'🗜 Compress');const out=el('div',{}),err=el('div',{class:'err'});
    btn.addEventListener('click',async()=>{err.textContent='';out.innerHTML='<div class="dim">compressing…</div>';
      try{const r=await NX.tools6.compressText(txt.value,fmt.value);out.innerHTML='';
        const box=el('div',{class:'kv'});kv(box,[['format',r.format],['original',r.originalBytes+' bytes'],
          ['compressed',r.compressedBytes+' bytes'],['ratio',r.ratio],['round-trip verified',String(r.roundTripOK)]]);
        out.appendChild(el('div',{class:'card'},el('h3',{html:'🗜 Result'}),box));
        const pre=el('pre',{class:'mono',style:'font-size:10px;white-space:pre-wrap;word-break:break-all;max-height:100px;overflow:auto'},esc(r.base64));
        out.appendChild(el('div',{class:'card'},el('h3',{html:'Base64 (copyable)'}),
          el('button',{class:'btn sm',onclick:()=>navigator.clipboard?.writeText(r.base64).then(()=>NX.toast('Compressor','base64 copied','ok'))},'⧉ Copy'),pre));
      }catch(e){out.innerHTML='';err.textContent=e.message;}});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'🗜 Stream Compressor'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real gzip / deflate via the browser CompressionStream API. Round-trip decompression verifies the output — no fake sizes.'),
      el('div',{class:'row'},fmt,btn),err),txt,out));
  }

  function mountUUID(body){
    const gen=el('button',{class:'btn primary'},'🎲 Generate v4');
    const many=el('button',{class:'btn sm'},'×10');
    const inp=el('input',{type:'text',placeholder:'paste a UUID to inspect'});
    const out=el('div',{}),list=el('div',{class:'mono',style:'font-size:11px;max-height:120px;overflow:auto'});
    gen.addEventListener('click',()=>{list.innerHTML='';for(let i=0;i<1;i++)list.appendChild(el('div',{},NX.tools6.uuidv4()));});
    many.addEventListener('click',()=>{list.innerHTML='';for(let i=0;i<10;i++)list.appendChild(el('div',{},NX.tools6.uuidv4()));});
    function run(){out.innerHTML='';try{const u=NX.tools6.uuidInfo(inp.value);
      if(!u.valid){out.appendChild(el('div',{class:'err'},u.reason));return;}
      const box=el('div',{class:'kv'});kv(box,[['canonical',u.canonical],['version',u.version],
        ['variant bits',u.variantBits],['variant',u.variant]]);
      out.appendChild(el('div',{class:'card'},el('h3',{html:'UUID info'}),box));
    }catch(e){out.textContent=e.message;}}
    inp.addEventListener('input',run);
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'🆔 UUID Studio'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real RFC 4122 v4 generation from crypto.getRandomValues and version/variant parsing for any UUID.'),
      el('div',{class:'row'},gen,many),list,inp),out));
    gen.click();
  }

  NX.apps.epochconv={name:'Epoch Converter',icon:'🕰',cat:'Utilities',desc:'real timestamp ↔ date conversion',mount:mountEpoch};
  NX.apps.mactool={name:'MAC Toolkit',icon:'🔎',cat:'Recon',desc:'real OUI lookup + flag decode',mount:mountMAC};
  NX.apps.streamzip={name:'Stream Compressor',icon:'🗜',cat:'Forensics',desc:'real gzip/deflate round-trip',mount:mountCompress};
  NX.apps.uuidstudio={name:'UUID Studio',icon:'🆔',cat:'Crypto',desc:'real v4 gen + version parse',mount:mountUUID};
})();