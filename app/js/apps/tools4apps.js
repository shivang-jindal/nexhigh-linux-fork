/* ============================================================
 * Tools4 apps — Checksum Lab, IPv6 Toolkit, Binary Diff
 * ============================================================ */
(() => {
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  function kv(host,pairs){pairs.forEach(p=>{host.appendChild(el('div',{class:'k'},p[0]));host.appendChild(el('div',{class:'v mono',style:'word-break:break-all'},String(p[1])));});}

  function mountChecks(body){
    const txt=el('textarea',{rows:3,placeholder:'text to checksum…'});txt.value='abc';
    const out=el('div',{});
    function run(){out.innerHTML='';const c=NX.tools4.checksums(txt.value);const box=el('div',{class:'kv'});
      kv(box,[['input',c.input],['bytes',c.length],['Adler-32',c.adler32],['FNV-1a (32-bit)',c.fnv1a32],
        ['FNV-1a (64-bit)',c.fnv1a64],['djb2',c.djb2],['CRC-16/CCITT-FALSE',c.crc16ccitt]]);
      out.appendChild(el('div',{class:'card'},el('h3',{html:'Checksum results'}),box));
      out.appendChild(el('div',{class:'dim',style:'font-size:11px'},'Real algorithms. Verified test vectors: Adler-32("abc")=0x024d0127, CRC16-CCITT-FALSE("123456789")=0x29b1. These are non-cryptographic integrity checks — not secure hashes.'));}
    txt.addEventListener('input',run);run();
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'🧮 Checksum Lab'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real Adler-32, FNV-1a (32/64-bit), djb2 and CRC-16/CCITT-FALSE. Non-cryptographic integrity checks with documented test vectors.'),txt),out));
  }

  function mountIPv6(body){
    const inp=el('input',{type:'text',placeholder:'2001:0db8:0000:0000:0000:ff00:0042:8329'});
    inp.value='2001:0db8:0000:0000:0000:ff00:0042:8329';
    const out=el('div',{}),err=el('div',{class:'err'});
    function run(){err.textContent='';out.innerHTML='';try{const r=NX.tools4.ip6parse(inp.value);
      const box=el('div',{class:'kv'});kv(box,[['expanded',r.expanded],['compressed (RFC5952)',r.compressed],
        ['groups',r.groups.join(' ')],['loopback',String(r.isLoopback)]]);
      out.appendChild(el('div',{class:'card'},el('h3',{html:'IPv6 result'}),box));
      out.appendChild(el('div',{class:'dim',style:'font-size:11px'},r.note));
    }catch(e){err.textContent=e.message;}}
    inp.addEventListener('input',run);run();
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'🌐 IPv6 Toolkit'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real IPv6 expansion and RFC5952 compression (longest zero-run). Handles IPv4-mapped addresses.'),inp,err),out));
  }

  function mountBinDiff(body){
    const a=el('textarea',{rows:3,placeholder:'hex A'});a.value='48656c6c6f';
    const b=el('textarea',{rows:3,placeholder:'hex B'});b.value='48656c706f';
    const out=el('div',{});
    function run(){out.innerHTML='';try{const d=NX.tools4.bindiff(a.value,b.value);
      const box=el('div',{class:'kv'});kv(box,[['A length',d.aLen+' bytes'],['B length',d.bLen+' bytes'],['differences',d.diffCount]]);
      out.appendChild(el('div',{class:'card'},el('h3',{html:'Binary diff'}),box));
      const t=el('div',{class:'card'},el('h3',{html:'Changed bytes'}));
      if(!d.diffs.length)t.appendChild(el('div',{class:'ok'},'Identical.'));
      d.diffs.forEach(x=>t.appendChild(el('div',{class:'mono',style:'font-size:11px'},
        'offset '+x.offset+': 0x'+(x.a!==null?x.a.toString(16).padStart(2,'0'):'--')+' → 0x'+(x.b!==null?x.b.toString(16).padStart(2,'0'):'--'))));
      out.appendChild(t);
    }catch(e){out.textContent=e.message;}}
    a.addEventListener('input',run);b.addEventListener('input',run);run();
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'🔬 Binary Diff'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real byte-by-byte comparison of two hex blobs with zero-based offsets. Paste hex from a hexdump or Packet Forge.'),a,b),out));
  }

  NX.apps.checklab={name:'Checksum Lab',icon:'🧮',cat:'Crypto',desc:'Adler32/FNV/djb2/CRC16',mount:mountChecks};
  NX.apps.ipv6tk={name:'IPv6 Toolkit',icon:'🌐',cat:'Recon',desc:'real IPv6 expand/compress',mount:mountIPv6};
  NX.apps.bindiff={name:'Binary Diff',icon:'🔬',cat:'Forensics',desc:'real byte-level diff',mount:mountBinDiff};
})();