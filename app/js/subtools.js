/* ============================================================
 * NexHigh sub-tool engine + real algorithms
 *  - A tool can contain several sub-tools (side rail + lazy panes)
 *  - Codec Lab: Base32, Base58, Base64url, ROT-N
 *  - Binary Workshop: XOR brute, XOR key, Hex/ASCII, Bit flip
 *  - Forensic Carving: Strings, Signatures, Entropy map
 * All local, real, verifiable algorithms. No simulation.
 * ============================================================ */
(() => {
  const enc=new TextEncoder(),dec=new TextDecoder();
  const hexToBytes=h=>{const s=String(h).replace(/[^0-9a-fA-F]/g,'');if(s.length%2)throw new Error('odd hex length');
    return Uint8Array.from(s.match(/../g)||[],x=>parseInt(x,16));};
  const toHex=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join('');

  /* ---------- sub-tool UI engine ---------- */
  function subtoolBar(host, defs){
    const rail=el('div',{class:'subrail'}), panesBox=el('div',{class:'subpanes'});
    const panes={}, mounted={};
    defs.forEach((d,i)=>{
      const btn=el('button',{class:'subtab'+(i?'':' active')},NX.iconEl(d.id||d.name,'sm'),d.name);
      const pane=el('div',{class:'subpane',style:i?'display:none':'display:flex'});
      panes[d.id]=pane;
      btn.addEventListener('click',()=>activate(d.id));
      rail.appendChild(btn);panesBox.appendChild(pane);
    });
    function activate(id){
      rail.querySelectorAll('.subtab').forEach((b,i)=>b.classList.toggle('active',defs[i].id===id));
      Object.keys(panes).forEach(k=>panes[k].style.display='none');
      panes[id].style.display='flex';
      if(!mounted[id]){
        const d=defs.find(x=>x.id===id);
        try{d.mount(panes[id]);mounted[id]=true;}
        catch(e){panes[id].appendChild(el('div',{class:'err'},d.name+' failed: '+e.message));mounted[id]=true;}
      }
    }
    host.appendChild(el('div',{class:'subtools'},rail,panesBox));
    if(defs.length)activate(defs[0].id);
    return {activate};
  }
  function subtoolApp(id,name,cat,desc,glyph,defs){
    NX.apps[id]={
      name:name, icon:glyph||'layers', cat:cat, desc:desc,
      subtools:defs.map(d=>({id:d.id,name:d.name})),
      mount(body){
        body.appendChild(el('div',{class:'app',style:'height:100%'},
          el('div',{class:'card',style:'flex-shrink:0'},
            el('div',{class:'row'},el('h3',{},NX.iconEl(id,'sm'),name),
              el('div',{class:'spacer'}),el('span',{class:'tag'},defs.length+' sub-tools')),
            el('div',{class:'dim',style:'font-size:11px;margin:4px 0'},desc)),
          el('div',{class:'subhost',style:'flex:1;min-height:0;display:flex;flex-direction:column'})));
        subtoolBar(body.querySelector('.subhost'),defs);
      }
    };
  }

  /* ---------- Codec Lab algorithms ---------- */
  const B32='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  function b32enc(bytes){
    let bits=0,val=0,out='';
    for(const b of bytes){val=(val<<8)|b;bits+=8;
      while(bits>=5){out+=B32[(val>>>(bits-5))&31];bits-=5;}}
    if(bits>0)out+=B32[(val<<(5-bits))&31];
    return out;
  }
  function b32dec(s){
    s=String(s).toUpperCase().replace(/=+$/,'').replace(/\s/g,'');
    let bits=0,val=0;const out=[];
    for(const ch of s){const i=B32.indexOf(ch);if(i<0)throw new Error('bad Base32 char: '+ch);
      val=(val<<5)|i;bits+=5;if(bits>=8){out.push((val>>>(bits-8))&255);bits-=8;}}
    return Uint8Array.from(out);
  }
  const B58='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  function b58enc(bytes){
    let zeros=0;while(zeros<bytes.length&&bytes[zeros]===0)zeros++;
    let x=BigInt('0x'+(toHex(bytes)||'0'));let s='';
    while(x>0n){s=B58[Number(x%58n)]+s;x/=58n;}
    return '1'.repeat(zeros)+s;
  }
  function b58dec(str){
    let n=0n;
    for(const ch of str){const i=B58.indexOf(ch);if(i<0)throw new Error('bad Base58 char: '+ch);n=n*58n+BigInt(i);}
    let hex=n.toString(16);if(hex.length%2)hex='0'+hex;
    const body=hex==='0'?[]:hex.match(/../g).map(x=>parseInt(x,16));
    let zeros=0;while(zeros<str.length&&str[zeros]==='1')zeros++;
    return Uint8Array.from([...Array(zeros).fill(0),...body]);
  }
  function b64urlenc(s){return btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
  function b64urldec(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return decodeURIComponent(escape(atob(s)));}
  function rotN(s,n){const k=((n%26)+26)%26;return s.replace(/[a-z]/gi,c=>{const b=c<='Z'?65:97;return String.fromCharCode((c.charCodeAt(0)-b+k)%26+b);});}

  /* ---------- Binary Workshop algorithms ---------- */
  const xorBytes=(data,key)=>Uint8Array.from(data,(b,i)=>b^key[i%key.length]);
  const LETTER_FREQ={a:8.2,b:1.5,c:2.8,d:4.3,e:12.7,f:2.2,g:2.0,h:6.1,i:7.0,j:0.15,
    k:0.77,l:4.0,m:2.4,n:6.7,o:7.5,p:1.9,q:0.095,r:6.0,s:6.3,t:9.1,u:2.8,v:0.98,
    w:2.4,x:0.15,y:2.0,z:0.074};
  function xorBrute(hex){
    const data=hexToBytes(hex),out=[];
    for(let k=0;k<256;k++){
      const s=String.fromCharCode(...xorBytes(data,[k]));
      // English unigram log-likelihood: real letter frequencies, strong penalty for junk
      let score=0;for(const c of s){const l=c.toLowerCase();
        if(Object.prototype.hasOwnProperty.call(LETTER_FREQ,l))score+=Math.log(LETTER_FREQ[l]+0.01);
        else if(c===' ')score+=Math.log(15);
        else if(c==='\n'||c==='\r'||c==='\t')score+=Math.log(5);
        else score-=6;}
      out.push({key:k,hex:k.toString(16).padStart(2,'0'),text:s,score:score/(s.length||1)});
    }
    return out.sort((a,b)=>b.score-a.score).slice(0,10);
  }
  const hexToText=h=>dec.decode(hexToBytes(h));
  const textToHex=s=>toHex(enc.encode(s));
  function bitFlip(hex,offset,bit){
    const b=hexToBytes(hex);
    if(offset<0||offset>=b.length)throw new Error('offset out of range (0..'+(b.length-1)+')');
    if(bit<0||bit>7)throw new Error('bit must be 0..7');
    b[offset]^=(1<<bit);return toHex(b);
  }

  /* ---------- Forensic Carving algorithms ---------- */
  function strings(data,min){
    min=Math.max(2,min||4);const out=[];let start=-1;
    for(let i=0;i<=data.length;i++){
      const c=i<data.length?data[i]:0;
      const ok=c>=32&&c<=126;
      if(ok&&start<0)start=i;
      if(!ok&&start>=0){if(i-start>=min)out.push({offset:start,len:i-start,text:dec.decode(data.subarray(start,i))});start=-1;}
    }
    return out;
  }
  const SIGS=[
    ['PNG',[0x89,0x50,0x4E,0x47,0x0D,0x0A,0x1A,0x0A]],
    ['JPEG',[0xFF,0xD8,0xFF]],['GIF89a',[0x47,0x49,0x46,0x38,0x39,0x61]],
    ['ZIP',[0x50,0x4B,0x03,0x04]],['PDF',[0x25,0x50,0x44,0x46]],
    ['ELF',[0x7F,0x45,0x4C,0x46]],['PE (MZ)',[0x4D,0x5A]],
    ['7-Zip',[0x37,0x7A,0xBC,0xAF,0x27,0x1C]],['RAR',[0x52,0x61,0x72,0x21]],
    ['GZIP',[0x1F,0x8B]],['BMP',[0x42,0x4D]]
  ];
  function scanSignatures(data){
    const out=[];
    for(const [name,sig] of SIGS){
      for(let i=0;i<=data.length-sig.length;i++){
        let ok=true;for(let j=0;j<sig.length;j++)if(data[i+j]!==sig[j]){ok=false;break;}
        if(ok){out.push({name,offset:i,bytes:sig.map(x=>x.toString(16).padStart(2,'0')).join(' ')});break;}
      }
    }
    return out;
  }
  function entropy(data){
    if(!data.length)return 0;
    const c=new Array(256).fill(0);for(const b of data)c[b]++;
    let h=0;for(const n of c){if(n){const p=n/data.length;h-=p*Math.log2(p);}}return h;
  }
  function entropyMap(data,block){
    block=Math.max(16,block||256);const out=[];
    for(let i=0;i<data.length;i+=block)out.push({offset:i,entropy:entropy(data.subarray(i,i+block))});
    return out;
  }

  NX.subtools={subtoolBar,subtoolApp,hexToBytes,toHex,b32enc,b32dec,b58enc,b58dec,b64urlenc,b64urldec,
    rotN,xorBytes,xorBrute,hexToText,textToHex,bitFlip,strings,scanSignatures,entropy,entropyMap,SIGS};
  NX.subtoolApp=subtoolApp;
  NX.subtoolBar=subtoolBar;

  /* shell commands for the headline algorithms */
  NX.cmds.b32={name:'b32',desc:'RFC4648 base32 encode/decode',usage:'<text|encoded>',r:(io,a)=>{
    const s=a.join(' ');try{io.print(/^[A-Z2-7=]+$/.test(s.toUpperCase())?dec.decode(NX.subtools.b32dec(s)):NX.subtools.b32enc(enc.encode(s)));}
    catch(e){io.err('b32: '+e.message);}}};
  NX.cmds.xorbrute={name:'xorbrute',desc:'single-byte XOR brute force',usage:'<hex>',r:(io,a)=>{
    try{NX.subtools.xorBrute(a.join(' ')).slice(0,5).forEach(x=>io.print('key 0x'+x.hex+'  '+JSON.stringify(x.text)));}
    catch(e){io.err('xorbrute: '+e.message);}}};
})();
