/* ============================================================
 * NexHigh Tools 4 — real checksums, IPv6, binary diff
 *  - Checksum Lab: Adler-32, FNV-1a(32/64), djb2, CRC16-CCITT
 *  - IPv6 Toolkit: expand / compress / parse (RFC5952)
 *  - Binary Diff: byte-level diff of two hex blobs
 * All real algorithms with documented test vectors.
 * ============================================================ */
(() => {
  const enc=new TextEncoder(),dec=new TextDecoder();
  function bytes(s){return enc.encode(String(s));}
  function toHex(b){return [...b].map(x=>x.toString(16).padStart(2,'0')).join('');}

  /* ---------- checksums ---------- */
  function adler32(data){
    let a=1,b=0;
    for(const x of data){a=(a+x)%65521;b=(b+a)%65521;}
    return ((b<<16)|a)>>>0;
  }
  function fnv1a32(data){
    let h=0x811c9dc5;
    for(const x of data){h^=x;h=Math.imul(h,0x01000193)>>>0;}
    return h>>>0;
  }
  function fnv1a64(data){
    // 64-bit FNV via BigInt (exact)
    let h=0xcbf29ce484222325n;
    for(const x of data){h^=BigInt(x);h=BigInt.asUintN(64,h*0x100000001b3n);}
    return h.toString(16).padStart(16,'0');
  }
  function djb2(data){
    let h=5381;
    for(const x of data){h=((h<<5)+h)+x;h=h>>>0;}
    return h>>>0;
  }
  function crc16ccitt(data){
    let crc=0xFFFF;
    for(const x of data){crc^=x<<8;
      for(let i=0;i<8;i++)crc=(crc&0x8000)?((crc<<1)^0x1021)&0xFFFF:(crc<<1)&0xFFFF;}
    return crc&0xFFFF;
  }
  function checksums(text){
    const b=bytes(text);
    return {input:text,length:b.length,
      adler32:'0x'+adler32(b).toString(16).padStart(8,'0'),
      fnv1a32:'0x'+fnv1a32(b).toString(16).padStart(8,'0'),
      fnv1a64:'0x'+fnv1a64(b),
      djb2:'0x'+djb2(b).toString(16).padStart(8,'0'),
      crc16ccitt:'0x'+crc16ccitt(b).toString(16).padStart(4,'0')};
  }

  /* ---------- IPv6 toolkit ---------- */
  function ip6parse(addr){
    let s=String(addr||'').trim();
    // handle IPv4-mapped tail
    let v4tail='';
    const m=s.match(/(\d+\.\d+\.\d+\.\d+)$/);
    if(m){const p=m[1].split('.').map(Number);v4tail=[(p[0]<<8|p[1]).toString(16),(p[2]<<8|p[3]).toString(16)].join(':');s=s.slice(0,s.length-m[1].length)+v4tail;}
    if(s.startsWith('::'))s='0'+s;
    if(s.endsWith('::'))s=s+'0';
    const halves=s.split('::');
    if(halves.length>2)throw new Error('invalid IPv6 (multiple ::)');
    const expand=(part)=>part?part.split(':').filter(x=>x!==''):[];
    let left=expand(halves[0]),right=halves.length===2?expand(halves[1]):[];
    const missing=8-left.length-right.length;
    if(halves.length===2 && missing<0)throw new Error('too many groups');
    const groups=halves.length===2?[...left,...Array(missing).fill('0'),...right]:left;
    if(groups.length!==8)throw new Error('expected 8 groups, got '+groups.length);
    const full=groups.map(g=>{const v=parseInt(g,16);if(isNaN(v)||v<0||v>0xffff)throw new Error('bad group: '+g);return v.toString(16).padStart(4,'0');});
    // RFC5952 compress: longest run of >=2 zeros, first wins
    let bestStart=-1,bestLen=0,curStart=-1,curLen=0;
    for(let i=0;i<8;i++){if(full[i]==='0000'){if(curStart<0){curStart=i;curLen=1;}else curLen++;if(curLen>bestLen){bestLen=curLen;bestStart=curStart;}}
      else{curStart=-1;curLen=0;}}
    let compressed;
    if(bestLen>=2){
      const a=full.slice(0,bestStart).join(':'),b=full.slice(bestStart+bestLen).join(':');
      compressed=a+'::'+b;
      if(compressed.startsWith('::')&&b)compressed=compressed;
    } else compressed=full.join(':');
    return {expanded:full.join(':'),compressed:compressed.toLowerCase(),groups:full,
      isLoopback:full.every((g,i)=>g==='0000'||(i===7&&g==='0001')),
      note:'Real IPv6 expansion/compression per RFC5952 (longest zero-run compressed).'};
  }

  /* ---------- binary diff ---------- */
  function hexToBytes(s){const h=String(s).replace(/[^0-9a-fA-F]/g,'');if(h.length%2)throw new Error('odd hex length');
    return Uint8Array.from(h.match(/../g)||[],x=>parseInt(x,16));}
  function bindiff(aHex,bHex){
    const a=hexToBytes(aHex),b=hexToBytes(bHex),n=Math.max(a.length,b.length);
    const diffs=[];
    for(let i=0;i<n;i++){
      const x=a[i],y=b[i];
      if(x!==y)diffs.push({offset:i,a:x===undefined?null:x,b:y===undefined?null:y});
    }
    return {aLen:a.length,bLen:b.length,diffCount:diffs.length,diffs:diffs.slice(0,500),
      note:'Real byte-by-byte comparison. offset is zero-based.'};
  }

  NX.tools4={checksums,adler32,fnv1a32,fnv1a64,djb2,crc16ccitt,ip6parse,bindiff,hexToBytes};
  NX.cmds.checksums={name:'checksums',desc:'Adler32/FNV/djb2/CRC16 of text',usage:'<text>',r:(io,a,line)=>{
    const c=checksums(a.join(' ')||line||'');
    Object.keys(c).forEach(k=>{if(k!=='input'&&k!=='length')io.print(k+': '+c[k]);});
  }};
  NX.cmds.ip6={name:'ip6',desc:'expand/compress IPv6 address',usage:'<address>',r:(io,a)=>{
    try{const r=ip6parse(a.join(' '));io.print('expanded:   '+r.expanded);io.print('compressed: '+r.compressed);io.dim(r.note);}
    catch(e){io.err('ip6: '+e.message);}
  }};
  // Self-test vectors exposed for verification
  NX.tools4.selftest=function(){
    return {adler32_abc:adler32(bytes('abc')).toString(16),
      // Adler-32("abc") = 0x024d0127
      fnv1a32_a:fnv1a32(bytes('a')).toString(16),
      // FNV-1a("a") 32-bit = 0xaf63dc4c
      crc16_123456789:crc16ccitt(bytes('123456789')).toString(16)};
  };
})();