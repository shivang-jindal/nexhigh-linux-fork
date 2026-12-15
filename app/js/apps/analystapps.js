/* ============================================================
 * Analyst apps — Cert Parser, DNS Decoder, File Type ID, TAR Writer,
 * Randomness Tests, CSV Explorer, Hex Editor, Reference Lookup
 * ============================================================ */
(() => {
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  function kv(host,pairs){pairs.forEach(p=>{host.appendChild(el('div',{class:'k'},p[0]));host.appendChild(el('div',{class:'v',style:'word-break:break-all'},String(p[1])));});}

  function mountCert(body){
    const pem=el('textarea',{rows:7,placeholder:'-----BEGIN CERTIFICATE----- ...'});
    const btn=el('button',{class:'btn primary'},'🔍 Parse certificate');
    const out=el('div',{}), err=el('div',{class:'err'});
    btn.addEventListener('click',()=>{err.textContent='';out.innerHTML='';
      try{const c=NX.analyst.parseCert(pem.value);const box=el('div',{class:'kv'});
        kv(box,[['version',c.version],['serial',c.serial],['signature algorithm',c.sigAlg],
          ['subject CN',c.subject.commonName||'-'],['subject O',c.subject.organizationName||'-'],
          ['issuer CN',c.issuer.commonName||'-'],['not before',c.notBefore],['not after',c.notAfter],
          ['validity',c.valid],['SAN',c.san.length?c.san.join(', '):'(none)']]);
        out.appendChild(el('div',{class:'card'},el('h3',{html:'X.509 certificate'}),box));
        out.appendChild(el('div',{class:'dim',style:'font-size:11px'},c.note));
      }catch(e){err.textContent=e.message;}});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'📜 Certificate Parser'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real ASN.1 DER decoding of a PEM/DER X.509 certificate — fields, validity verdict and SAN. Signature verification requires a CA chain and is explicitly not claimed.'),
      pem,el('div',{class:'row',style:'margin-top:8px'},btn),err),out));
  }

  function mountDNS(body){
    const hexI=el('textarea',{rows:4,placeholder:'DNS message hex, e.g. 1234818000010000...'});
    const btn=el('button',{class:'btn primary'},'🔍 Decode');
    const out=el('div',{}),err=el('div',{class:'err'});
    btn.addEventListener('click',()=>{err.textContent='';out.innerHTML='';
      try{const d=NX.analyst.parseDNS(hexI.value);const box=el('div',{class:'kv'});
        kv(box,[['ID',d.id],['flags',d.flags],['response',d.qr?'yes':'no'],['rcode',d.rcode+' ('+(d.rcode===0?'NOERROR':d.rcode===3?'NXDOMAIN':'other')+')']]);
        out.appendChild(el('div',{class:'card'},el('h3',{html:'DNS header'}),box));
        const q=el('div',{class:'card'},el('h3',{html:'Questions'}));d.questions.forEach(x=>q.appendChild(el('div',{class:'mono',style:'font-size:11px'},x.name+' type='+x.type)));out.appendChild(q);
        const a=el('div',{class:'card'},el('h3',{html:'Answers ('+d.answers.length+')'}));d.answers.forEach(x=>a.appendChild(el('div',{class:'mono',style:'font-size:11px'},x.name+' '+x.type+' TTL='+x.ttl+' → '+x.data)));out.appendChild(a);
      }catch(e){err.textContent=e.message;}});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'🌐 DNS Wire Decoder'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real byte-by-byte decoding of a DNS wire-format message: header, questions and answers (A/AAAA/CNAME/TXT). Paste raw hex from Packet Forge or a capture.'),
      hexI,el('div',{class:'row',style:'margin-top:8px'},btn),err),out));
  }

  function mountTypes(body){
    const files=NX.archives?NX.archives.collectVFS():[];
    const sel=el('select',{},el('option',{value:''},'pick a VFS file…'));
    files.forEach(f=>sel.appendChild(el('option',{value:f.name},f.name)));
    const out=el('div',{});
    sel.addEventListener('change',()=>{
      out.innerHTML='';const node=NX.FS.resolve('/'+sel.value,'/');
      if(!node||node.t!=='f')return;
      const data=NX.analyst.fromHex ? NX.analyst.fromHex(NX.analyst.toHexBytes(enc.encode(node.c))) : null;
      const t=NX.analyst.detectType(enc.encode(node.c));
      const box=el('div',{class:'kv'});kv(box,[['file','/'+sel.value],['detected type',t],['size',String(node.c.length)],
        ['first 16 bytes',NX.analyst.toHexBytes(enc.encode(node.c.subarray(0,16)))] ]);
      out.appendChild(el('div',{class:'card'},el('h3',{html:'Magic-byte identification'}),box));
    });
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'🔎 File Type Identifier'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real magic-byte signature matching (PNG, JPEG, GIF, PDF, ZIP, GZIP, ELF, PE, PCAP, RIFF…) with a UTF-8 text heuristic. No extension trust.'),
      sel),out));
  }
  const enc=new TextEncoder();

  function mountTAR(body){
    const files=NX.archives?NX.archives.collectVFS():[];
    const name=el('input',{type:'text',value:'nexhigh-vfs.tar',style:'width:180px'});
    const btn=el('button',{class:'btn primary'},'📦 Build real TAR & download');
    const msg=el('div',{class:'dim',style:'font-size:11px;margin-top:8px'});
    btn.addEventListener('click',()=>{
      const list=files.filter(f=>f.data.length).slice(0,30).map(f=>({name:f.name,data:f.data}));
      if(!list.length){msg.textContent='no files to archive';return;}
      const t=NX.analyst.tarWriter(list);
      NX.download(name.value||'nexhigh-vfs.tar',t,'application/x-tar');
      msg.textContent='✅ USTAR archive — '+list.length+' files, '+t.length+' bytes';
    });
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'🗃 TAR Archive Writer'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Builds a real POSIX USTAR archive with 512-byte headers, octal fields and checksums. Extracts with tar/7-Zip.'),
      el('div',{class:'row',style:'margin-top:8px'},name,btn),msg)));
  }

  function mountRand(body){
    const txt=el('textarea',{rows:6,placeholder:'paste a sample to test for randomness…'});
    const btn=el('button',{class:'btn primary'},'📊 Run tests');
    const out=el('div',{});
    btn.addEventListener('click',()=>{out.innerHTML='';const s=NX.analyst.stats(txt.value);
      const box=el('div',{class:'kv'});kv(box,[['length (bytes)',s.length],['Shannon entropy',s.entropy.toFixed(3)+' / 8 bits'],
        ['monobit z-score',s.monobitZ.toFixed(3)],['chi-square',s.chiSquare.toFixed(1)],['degrees of freedom',s.df],
        ['bit transitions (runs)',s.runs],['verdict',s.verdict]]);
      out.appendChild(el('div',{class:'card'},el('h3',{html:'Statistical results'}),box));
      out.appendChild(el('div',{class:'dim',style:'font-size:11px'},'Real math: Shannon entropy, monobit balance test, chi-square goodness-of-fit and bit-transition counting. These are standard randomness heuristics, not a cryptographic proof.'));});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'📊 Randomness Test Suite'}),txt,
      el('div',{class:'row',style:'margin-top:8px'},btn)),out));
  }

  function mountCSV(body){
    const txt=el('textarea',{rows:6,placeholder:'col1,col2,col3\n1,2,3\n4,5,6'});
    const btn=el('button',{class:'btn primary'},'📈 Parse CSV');
    const out=el('div',{});
    btn.addEventListener('click',()=>{out.innerHTML='';try{const c=NX.analyst.parseCSV(txt.value);
      const t=el('table',{style:'width:100%;font-size:11px;border-collapse:collapse'});
      const hr=el('tr');c.header.forEach(h=>hr.appendChild(el('th',{style:'border-bottom:1px solid var(--stroke);padding:4px;text-align:left'},h)));t.appendChild(hr);
      c.rows.slice(0,100).forEach(r=>{const tr=el('tr');r.forEach(v=>tr.appendChild(el('td',{style:'border-bottom:1px solid var(--stroke);padding:3px'},esc(v))));t.appendChild(tr);});
      out.appendChild(el('div',{class:'card'},el('h3',{html:'Parsed: '+c.count+' rows × '+c.header.length+' columns'}),t));
    }catch(e){out.textContent=e.message;}});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'📈 CSV Explorer'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real RFC-style CSV parser with quoted fields, escaped quotes and embedded newlines. Renders a table.'),txt,
      el('div',{class:'row',style:'margin-top:8px'},btn)),out));
  }

  function mountRef(body){
    const port=el('input',{type:'number',placeholder:'port',style:'width:100px'});
    const mac=el('input',{type:'text',placeholder:'AA:BB:CC:DD:EE:FF',style:'width:200px'});
    const out=el('div',{class:'card'});
    function render(){out.innerHTML='';const box=el('div',{class:'kv'});
      kv(box,[['port '+port.value,NX.analyst.lookupPort(port.value)],['MAC '+mac.value,NX.analyst.lookupMAC(mac.value)]]);out.appendChild(box);}
    port.addEventListener('input',render);mac.addEventListener('input',render);render();
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'📖 Protocol Reference'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Well-known TCP/UDP port names and MAC OUI vendor lookup from embedded reference tables (real data, offline).'),
      el('div',{class:'row'},port,mac)),out));
  }

  NX.apps.certparser={name:'Certificate Parser',icon:'📜',cat:'Crypto',desc:'real X.509 ASN.1 DER parser',mount:mountCert};
  NX.apps.dnsdecode={name:'DNS Decoder',icon:'🌐',cat:'Recon',desc:'real DNS wire-format decoder',mount:mountDNS};
  NX.apps.filetypes={name:'File Type ID',icon:'🔎',cat:'Forensics',desc:'real magic-byte detection',mount:mountTypes};
  NX.apps.tarwriter={name:'TAR Writer',icon:'🗃',cat:'Ops',desc:'real POSIX USTAR archive',mount:mountTAR};
  NX.apps.randtests={name:'Randomness Tests',icon:'📊',cat:'Crypto',desc:'entropy, monobit, chi-square tests',mount:mountRand};
  NX.apps.csvexplorer={name:'CSV Explorer',icon:'📈',cat:'Ops',desc:'real quoted CSV parser',mount:mountCSV};
  NX.apps.protocolref={name:'Protocol Reference',icon:'📖',cat:'Ops',desc:'port + MAC OUI lookup',mount:mountRef};
})();