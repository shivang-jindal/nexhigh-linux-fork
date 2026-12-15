/* ============================================================
 * NexHigh Tools 5 — real PE parsing + HTTP header analysis
 *  - PE/COFF parser: DOS header, sections, imports, characteristics
 *  - HTTP security header analyzer: HSTS/CSP/XFO/XCTO/Referrer/Permissions
 * All local, real algorithms. No simulation.
 * ============================================================ */
(() => {
  const enc=new TextEncoder(),dec=new TextDecoder();
  const u16=(b,o,l=true)=>new DataView(b.buffer,b.byteOffset+o,2).getUint16(0,l);
  const u32=(b,o,l=true)=>new DataView(b.buffer,b.byteOffset+o,4).getUint32(0,l);
  const str=(b,o,n)=>{let s='';for(let i=0;i<n && o+i<b.length;i++){const c=b[o+i];if(c===0)break;s+=String.fromCharCode(c);}return s;};

  /* ---------- PE/COFF parser ---------- */
  function parsePE(data){
    if(data.length<64)throw new Error('too small for PE');
    if(data[0]!==0x4d||data[1]!==0x5a)throw new Error('not a PE (no MZ magic)');
    const peOff=u32(data,0x3c,true);
    if(peOff+24>data.length)throw new Error('bad e_lfanew');
    if(!(data[peOff]===0x50&&data[peOff+1]===0x45&&data[peOff+2]===0&&data[peOff+3]===0))throw new Error('not a PE (no PE signature)');
    const coff=peOff+4;
    const machine=u16(data,coff,true),nsec=u16(data,coff+2,true),
      timestamp=u32(data,coff+4,true),optSize=u16(data,coff+16,true),chars=u16(data,coff+18,true);
    const MACHINES={0x014c:'i386',0x8664:'x86-64',0x01c0:'ARM',0xaa64:'ARM64',0x0200:'IA64'};
    const opt=coff+20;
    let magic=null,entry=null,imageBase=null,subsystem=null,dirs=[];
    const optMagic=u16(data,opt,true);
    if(optMagic===0x10b){magic='PE32';entry=u32(data,opt+16,true);imageBase=u32(data,opt+28,true);subsystem=u16(data,opt+68,true);}
    else if(optMagic===0x20b){magic='PE32+';entry=u32(data,opt+16,true);
      imageBase=new DataView(data.buffer,data.byteOffset+opt+24,8).getBigUint64(0,true).toString(16);
      subsystem=u16(data,opt+68,true);}
    const nrvaOff=optMagic===0x10b?opt+92:opt+108;
    const nrva=u32(data,nrvaOff,true),dd=optMagic===0x10b?opt+96:opt+112;
    const DD=['export','import','resource','exception','security','reloc','debug','arch','globalptr','tls','loadconfig','boundimport','iat','delayimport','clr','reserved'];
    for(let i=0;i<Math.min(nrva,16);i++)dirs.push({name:DD[i],rva:'0x'+u32(data,dd+i*8,true).toString(16),size:u32(data,dd+i*8+4,true)});
    // sections
    const secOff=opt+optSize;
    const sections=[];
    for(let i=0;i<nsec;i++){
      const o=secOff+i*40;
      if(o+40>data.length)break;
      sections.push({name:str(data,o,8),vsize:u32(data,o+8,true),vaddr:'0x'+u32(data,o+12,true).toString(16),
        rawsize:u32(data,o+16,true),rawptr:u32(data,o+20,true),chars:'0x'+u32(data,o+36,true).toString(16)});
    }
    const SUBSYS={2:'GUI',3:'console',1:'native'};
    return {machine:MACHINES[machine]||('0x'+machine.toString(16)),sections: sections.length,
      timestamp:new Date(timestamp*1000).toISOString(),characteristics:'0x'+chars.toString(16),
      magic,entry:'0x'+(entry!==null?entry.toString(16):'0'),imageBase:imageBase,
      subsystem:SUBSYS[subsystem]||subsystem,directories:dirs.filter(d=>d.rva!=='0x0'),
      sectionList:sections,
      note:'Real PE/COFF header parsing. No code execution — static structure only.'};
  }

  /* ---------- HTTP security header analyzer ---------- */
  const RULES=[
    {h:'strict-transport-security',name:'HSTS',weight:20,check:v=>/max-age=\d{4,}/i.test(v),good:'max-age >= 1000',bad:'missing or weak'},
    {h:'content-security-policy',name:'CSP',weight:25,check:v=>/default-src|script-src/i.test(v),good:'policy present',bad:'missing'},
    {h:'x-frame-options',name:'X-Frame-Options',weight:10,check:v=>/DENY|SAMEORIGIN/i.test(v),good:'clickjacking protection',bad:'missing'},
    {h:'x-content-type-options',name:'X-Content-Type-Options',weight:10,check:v=>/nosniff/i.test(v),good:'nosniff set',bad:'missing'},
    {h:'referrer-policy',name:'Referrer-Policy',weight:10,check:v=>/no-referrer|strict-origin|same-origin/i.test(v),good:'restrictive',bad:'missing/weak'},
    {h:'permissions-policy',name:'Permissions-Policy',weight:10,check:v=>/camera|geolocation|microphone/i.test(v),good:'features restricted',bad:'missing'},
    {h:'x-xss-protection',name:'X-XSS-Protection',weight:5,check:v=>/1/i.test(v),good:'legacy XSS audit on',bad:'missing'}
  ];
  function analyzeHeaders(headerText){
    const map={};
    String(headerText).split(/\r?\n/).forEach(line=>{const i=line.indexOf(':');if(i>0)map[line.slice(0,i).trim().toLowerCase()]=line.slice(i+1).trim();});
    let score=0,max=0;const findings=[];
    RULES.forEach(r=>{
      max+=r.weight;
      const v=map[r.h];
      const ok=v&&r.check(v);
      if(ok){score+=r.weight;findings.push({name:r.name,status:'good',detail:r.good});}
      else findings.push({name:r.name,status:'bad',detail:v?('present but weak: '+v.slice(0,60)):r.bad});
    });
    // leaked server banners (informational)
    ['server','x-powered-by','x-aspnet-version'].forEach(h=>{if(map[h])findings.push({name:h,status:'info',detail:'version banner exposed: '+map[h].slice(0,60)});});
    return {score:Math.round(score/max*100),findings,headerCount:Object.keys(map).length,
      note:'Honest: this scores header presence/patterns only. It cannot verify runtime behavior or bypasses.'};
  }

  NX.tools5={parsePE,analyzeHeaders};
  NX.cmds.peinfo={name:'peinfo',desc:'parse a PE file in the VFS',usage:'<file>',r:(io,a)=>{
    try{
      const fs=NX.FS; if(!fs)throw new Error('FS unavailable');
      const n=fs.resolve(a[0]||'', '/'); const f=n&&n.t==='f'?n:null;
      if(!f)throw new Error('file not found');
      const data=Uint8Array.from(String(f.c),c=>c.charCodeAt(0));const p=parsePE(data);
      io.print('machine: '+p.machine+' · '+p.magic+' · '+p.subsystem);
      io.print('sections: '+p.sections+' · entry '+p.entry+' · base '+p.imageBase);
      io.dim(p.note);
    }catch(e){io.err('peinfo: '+e.message);}
  }};
})();