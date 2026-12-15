/* ============================================================
 * Sub-tool containers — 3 tools, 11 real sub-tools
 * Codec Lab · Binary Workshop · Forensic Carving Kit
 * ============================================================ */
(() => {
  const S=NX.subtools;
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const outBox=()=>el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;word-break:break-all;max-height:230px;overflow:auto;background:var(--bg-1);padding:8px;border:1px solid var(--stroke);border-radius:6px'});
  const kv=(host,pairs)=>pairs.forEach(p=>{host.appendChild(el('div',{class:'k'},p[0]));host.appendChild(el('div',{class:'v mono',style:'word-break:break-all'},String(p[1])));});
  function shell(pane,title,desc,input,controls,out){
    pane.appendChild(el('div',{class:'card'},el('h3',{html:title}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},desc),input,
      el('div',{class:'row',style:'margin-top:7px'},...controls),out));
  }

  /* ===== Codec Lab sub-tools ===== */
  function codec(pane,label,encFn,decFn,hint){
    const inp=el('textarea',{rows:4,placeholder:hint});
    const mode=el('select',{},el('option',{value:'enc'},'Encode'),el('option',{value:'dec'},'Decode'));
    const btn=el('button',{class:'btn primary'},'▶ Run');const out=outBox();
    btn.addEventListener('click',()=>{try{out.textContent=mode.value==='enc'?encFn(inp.value):decFn(inp.value);}
      catch(e){out.textContent='error: '+e.message;}});
    shell(pane,label,'Real '+label+' codec — runs locally in this browser.',inp,[mode,btn],out);
  }
  const codecDefs=[
    {id:'base32',name:'Base32',mount:p=>codec(p,'Base32',s=>S.b32enc(new TextEncoder().encode(s)),s=>new TextDecoder().decode(S.b32dec(s)),'text or Base32 string')},
    {id:'base58',name:'Base58',mount:p=>codec(p,'Base58 (Bitcoin alphabet)',s=>S.b58enc(new TextEncoder().encode(s)),s=>new TextDecoder().decode(S.b58dec(s)),'text or Base58 string')},
    {id:'b64url',name:'Base64url',mount:p=>codec(p,'Base64url',S.b64urlenc,S.b64urldec,'text or base64url string')},
    {id:'rotn',name:'ROT-N',mount:p=>{
      const inp=el('textarea',{rows:4,placeholder:'text to rotate'});inp.value='Hello NexHigh';
      const n=el('input',{type:'number',value:'13',min:'0',max:'25',style:'width:70px'});
      const btn=el('button',{class:'btn primary'},'▶ Rotate');const out=outBox();
      btn.addEventListener('click',()=>out.textContent=S.rotN(inp.value,parseInt(n.value,10)||0));
      shell(p,'ROT-N cipher','Real Caesar rotation by N letters (A–Z, a–z only).',inp,[el('label',{},'N'),n,btn],out);
    }}
  ];

  /* ===== Binary Workshop sub-tools ===== */
  const binDefs=[
    {id:'xorbrute',name:'XOR Brute',mount:p=>{
      const inp=el('input',{type:'text',placeholder:'ciphertext hex (e.g. 1a081c1c)'});inp.value='1a081c1c1c13';
      const btn=el('button',{class:'btn primary'},'🔍 Brute 256 keys');const out=outBox();
      btn.addEventListener('click',()=>{try{
        out.textContent=S.xorBrute(inp.value).map(x=>'key 0x'+x.hex+'  score '+x.score.toFixed(2)+'  '+JSON.stringify(x.text)).join('\n');
      }catch(e){out.textContent=e.message;}});
      shell(p,'Single-byte XOR brute force','Tries all 256 keys and scores by English-likeness. Real cryptanalysis output — no guaranteed plaintext.',inp,[btn],out);
    }},
    {id:'xorkey',name:'XOR Key',mount:p=>{
      const inp=el('textarea',{rows:3,placeholder:'plaintext'});inp.value='NexHigh';
      const key=el('input',{type:'text',value:'secret',placeholder:'key'});
      const btn=el('button',{class:'btn primary'},'▶ XOR');const out=outBox();
      btn.addEventListener('click',()=>{const r=S.xorBytes(new TextEncoder().encode(inp.value),new TextEncoder().encode(key.value||' '));
        out.textContent='hex: '+S.toHex(r)+'\nback: '+new TextDecoder().decode(S.xorBytes(r,new TextEncoder().encode(key.value||' ')));});
      shell(p,'Repeating-key XOR','Real XOR with a repeating key. Running twice restores the original.',el('div',{},inp,el('div',{style:'height:6px'}),key),[btn],out);
    }},
    {id:'hexascii',name:'Hex ↔ ASCII',mount:p=>{
      const inp=el('textarea',{rows:4,placeholder:'hex or text'});inp.value='48656c6c6f';
      const mode=el('select',{},el('option',{value:'h2t'},'hex → text'),el('option',{value:'t2h'},'text → hex'));
      const btn=el('button',{class:'btn primary'},'▶ Convert');const out=outBox();
      btn.addEventListener('click',()=>{try{out.textContent=mode.value==='h2t'?S.hexToText(inp.value):S.textToHex(inp.value);}catch(e){out.textContent=e.message;}});
      shell(p,'Hex ↔ ASCII','Real UTF-8 hex conversion.',inp,[mode,btn],out);
    }},
    {id:'bitflip',name:'Bit Flip',mount:p=>{
      const inp=el('input',{type:'text',value:'48656c6c6f',placeholder:'hex bytes'});
      const off=el('input',{type:'number',value:'0',min:'0',style:'width:70px'});
      const bit=el('input',{type:'number',value:'0',min:'0',max:'7',style:'width:60px'});
      const btn=el('button',{class:'btn primary'},'▶ Flip');const out=outBox();
      btn.addEventListener('click',()=>{try{out.textContent=S.bitFlip(inp.value,parseInt(off.value,10),parseInt(bit.value,10));}catch(e){out.textContent=e.message;}});
      shell(p,'Bit flip','Flip one bit at a zero-based byte offset — classic fault-inspection primitive.',inp,[el('label',{},'offset'),off,el('label',{},'bit'),bit,btn],out);
    }}
  ];

  /* ===== Forensic Carving Kit sub-tools ===== */
  function fileBytes(pane,label,fn,extra){
    const fileI=el('input',{type:'file'});const out=outBox();const status=el('div',{class:'dim',style:'font-size:11px'});
    fileI.addEventListener('change',()=>{const f=fileI.files[0];if(!f)return;const r=new FileReader();
      r.onload=()=>{try{status.textContent=f.name+' — '+r.result.byteLength+' bytes';out.textContent=fn(new Uint8Array(r.result));}
      catch(e){out.textContent=e.message;}};r.readAsArrayBuffer(f);});
    shell(pane,label,'Runs locally on the file you choose — nothing is uploaded.',fileI,extra||[],out);
    pane.insertBefore(status,pane.lastChild);
  }
  const carvingDefs=[
    {id:'strings',name:'Strings',mount:p=>{
      const min=el('input',{type:'number',value:'5',min:'2',style:'width:70px'});
      const fileI=el('input',{type:'file'});const out=outBox();
      fileI.addEventListener('change',()=>{const f=fileI.files[0];if(!f)return;const r=new FileReader();
        r.onload=()=>{const ss=S.strings(new Uint8Array(r.result),parseInt(min.value,10)||5);
          out.textContent=ss.length?ss.slice(0,300).map(x=>'0x'+x.offset.toString(16).padStart(6,'0')+'  '+x.text).join('\n'):'(no strings found)';};r.readAsArrayBuffer(f);});
      shell(p,'Strings extractor','Extract printable ASCII runs with byte offsets — classic first-pass carving.',
        el('div',{},fileI,el('div',{style:'height:6px'}),el('label',{},'min length'),min),[],out);
    }},
    {id:'signatures',name:'Signatures',mount:p=>fileBytes(p,'File signature scanner',
      d=>{const hits=S.scanSignatures(d);return hits.length?hits.map(h=>h.name+' @ 0x'+h.offset.toString(16)+'  ['+h.bytes+']').join('\n'):'(no known signatures found)';})},
    {id:'entropy',name:'Entropy map',mount:p=>fileBytes(p,'Shannon entropy map',
      d=>{const m=S.entropyMap(d,256);return 'block size: 256 bytes · overall H = '+S.entropy(d).toFixed(3)+' bits/byte\n\n'+
        m.slice(0,200).map(x=>'0x'+x.offset.toString(16).padStart(6,'0')+'  '+x.entropy.toFixed(3)+'  '+'█'.repeat(Math.round(x.entropy))).join('\n');})}
  ];

  NX.subtoolApp('codelab','Codec Lab','Crypto','Four real codecs in one tool — Base32, Base58, Base64url and ROT-N. Pick a sub-tool on the left.','layers',codecDefs);
  NX.subtoolApp('binworkshop','Binary Workshop','Forensics','Real byte-level operations: XOR brute force, keyed XOR, hex conversion and bit flips.','cpu',binDefs);
  NX.subtoolApp('carvingkit','Carving Kit','Forensics','Real first-pass carving: printable strings, file-signature scan and Shannon entropy map.','scan',carvingDefs);
})();
