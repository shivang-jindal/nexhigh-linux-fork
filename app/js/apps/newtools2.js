/* ============================================================
 * Apps: Archive Builder, Packet Forge, File Integrity Monitor
 * ============================================================ */
(() => {
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

  function mountArchives(body){
    const list=el('div',{style:'max-height:140px;overflow:auto'});
    const name=el('input',{type:'text',value:'nexhigh-vfs.zip',style:'width:180px'});
    const btn=el('button',{class:'btn primary'},'📦 Build real ZIP & download');
    const msg=el('div',{class:'dim',style:'font-size:11px;margin-top:8px'});
    const files=NX.archives.collectVFS();
    files.slice(0,100).forEach(f=>list.appendChild(el('div',{class:'mono',style:'font-size:11px'},'• '+esc(f.name)+' ('+f.data.length+' B)')));
    if(!files.length)list.appendChild(el('div',{class:'dim'},'VFS is empty — add files first.'));
    btn.addEventListener('click',async()=>{
      msg.textContent='building ZIP…';
      try{
        const z=await NX.archives.createZip(files);
        NX.download(name.value||'nexhigh-vfs.zip',z,'application/zip');
        msg.textContent='✅ real ZIP created — '+files.length+' files, '+z.length+' bytes (CRC32 + '+(typeof CompressionStream!=='undefined'?'DEFLATE':'STORE')+')';
        NX.toast('Archives','ZIP downloaded','ok');
      }catch(e){msg.textContent='❌ '+e.message;}
    });
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{html:'📦 Archive Builder'}),
        el('div',{class:'dim',style:'font-size:11px;line-height:1.6;margin:6px 0'},
          'Builds a real, standards-compliant ZIP from your virtual files with genuine CRC32 checksums and DEFLATE compression (via CompressionStream). The downloaded file opens in Windows Explorer, 7-Zip or unzip.'),
        el('div',{class:'row',style:'margin-top:8px'},name,btn),msg),
      el('div',{class:'card'},el('b',{},'Files to include ('+files.length+')'),list)));
  }

  function mountPacket(body){
    const src=el('input',{type:'text',value:'192.168.1.10'}),dst=el('input',{type:'text',value:'192.168.1.1'});
    const proto=el('select',{},el('option',{value:'tcp'},'TCP'),el('option',{value:'udp'},'UDP'),el('option',{value:'icmp'},'ICMP'));
    const sport=el('input',{type:'number',value:'12345',style:'width:90px'}),dport=el('input',{type:'number',value:'80',style:'width:90px'});
    const payload=el('input',{type:'text',value:'GET / HTTP/1.0'});
    const smac=el('input',{type:'text',value:'aa:bb:cc:dd:ee:ff',style:'width:150px'});
    const dmac=el('input',{type:'text',value:'00:11:22:33:44:55',style:'width:150px'});
    const buildBtn=el('button',{class:'btn primary'},'⚙ Build frame');
    const dlBtn=el('button',{class:'btn sm'},'⬇ Export .pcap');
    const err=el('div',{class:'err'});
    const out=el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;max-height:180px;overflow:auto'});
    let current=null;
    function build(){
      err.textContent='';
      try{
        current=NX.packetforge.build({src:src.value,dst:dst.value,proto:proto.value,
          sport:sport.value,dport:dport.value,payload:payload.value,
          srcmac:smac.value,dstmac:dmac.value});
        out.textContent=NX.packetforge.hex(current)+'\n\nframe: '+current.length+' bytes · Ethernet + IPv4 + '+proto.value.toUpperCase()+' with real checksums';
      }catch(e){err.textContent=e.message;}
    }
    buildBtn.addEventListener('click',build);
    dlBtn.addEventListener('click',()=>{
      if(!current){err.textContent='build a frame first';return;}
      NX.download('nexhigh-packet.pcap',NX.packetforge.pcap([current]),'application/vnd.tcpdump.pcap');
      NX.toast('Packet Forge','pcap downloaded — open in Wireshark','ok');
    });
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{html:'⚙ Packet Forge'}),
        el('div',{class:'dim',style:'font-size:11px;line-height:1.6;margin:6px 0'},
          'Constructs genuine Ethernet/IPv4/TCP/UDP/ICMP frames byte-by-byte with correct IP, TCP, UDP and ICMP checksums (one\'s-complement math). Export a classic pcap that Wireshark reads. Real packet construction, not a drawing.'),
        el('div',{class:'row',style:'margin-top:8px'},el('div',{style:'width:120px'},el('label',{},'source IP'),src),
          el('div',{style:'width:120px'},el('label',{},'dest IP'),dst),el('div',{style:'width:80px'},el('label',{},'proto'),proto)),
        el('div',{class:'row',style:'margin-top:8px'},el('label',{},'sport'),sport,el('label',{},'dport'),dport,el('label',{},'payload'),payload),
        el('div',{class:'row',style:'margin-top:8px'},el('label',{},'src MAC'),smac,el('label',{},'dst MAC'),dmac),
        el('div',{class:'row',style:'margin-top:8px'},buildBtn,dlBtn),err),
      el('div',{class:'card'},el('b',{},'Frame bytes'),out)));
    build();
  }

  function mountFIM(body){
    const stats=el('span',{class:'tag'},'—');
    const out=el('div',{style:'max-height:100%;overflow:auto'});
    const snapBtn=el('button',{class:'btn primary'},'📸 Take baseline');
    const checkBtn=el('button',{class:'btn'},'✔ Check integrity');
    const msg=el('div',{class:'dim',style:'font-size:11px'});
    function render(){
      const b=NX.fim.baseline();
      stats.textContent=b?b.checked+' files in baseline':'no baseline';
      stats.className='tag '+(b?'ok':'');
    }
    snapBtn.addEventListener('click',async()=>{
      const s=await NX.fim.snapshot();msg.textContent='baseline saved: '+s.count+' files SHA-256 hashed';render();
      NX.toast('FIM','baseline created','ok');
    });
    checkBtn.addEventListener('click',async()=>{
      out.innerHTML=''; const r=await NX.fim.check();
      if(r.error){msg.textContent=r.error;return;}
      msg.textContent='checked '+r.checked+' files — '+(r.clean?'CLEAN':'CHANGES DETECTED');
      r.added.forEach(p=>out.appendChild(el('div',{class:'warn'},'ADDED    '+esc(p))));
      r.modified.forEach(p=>out.appendChild(el('div',{class:'err'},'MODIFIED '+esc(p))));
      r.deleted.forEach(p=>out.appendChild(el('div',{class:'err'},'DELETED  '+esc(p))));
      if(r.clean)out.appendChild(el('div',{class:'ok'},'No changes since baseline.'));
    });
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('div',{class:'row'},el('h3',{html:'📋 File Integrity Monitor'}),el('div',{class:'spacer'}),stats),
        el('div',{class:'dim',style:'font-size:11px;line-height:1.6;margin:6px 0'},
          'Takes a SHA-256 baseline of every VFS file, then detects added, modified and deleted files. Real hashing and real comparison — a standard host-integrity control. Commands: fim snap / fim check.'),
        el('div',{class:'row',style:'margin-top:8px'},snapBtn,checkBtn),msg),out));
    render();
  }

  NX.apps.archives={name:'Archive Builder',icon:'📦',cat:'Ops',desc:'real ZIP writer with CRC32 + DEFLATE',mount:mountArchives};
  NX.apps.packetforge={name:'Packet Forge',icon:'⚙',cat:'Recon',desc:'real packet builder + pcap export',mount:mountPacket};
  NX.apps.fim={name:'File Integrity Monitor',icon:'📋',cat:'Forensics',desc:'SHA-256 baselines + change detection',mount:mountFIM};
})();