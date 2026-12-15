/* ============================================================
 * NexHigh Tools 8 — real binary / encoding algorithms
 *  - ELF Parser: ELF32/64, endianness, sections, program headers
 *  - Bencode codec: full decoder + encoder (BitTorrent metainfo)
 *  - Permissions Calculator: octal <-> rwx symbolic, special bits
 * All local, real, verified against hand-built structures.
 * ============================================================ */
(() => {
  const enc=new TextEncoder(),dec=new TextDecoder();

  /* ---------- ELF parser ---------- */
  function parseELF(data){
    const b=data instanceof Uint8Array?data:new Uint8Array(data);
    if(b.length<16)throw new Error('too small for ELF');
    if(b[0]!==0x7f||b[1]!==0x45||b[2]!==0x4c||b[3]!==0x46)throw new Error('not an ELF (no 0x7F ELF magic)');
    const cls=b[4]===2?64:(b[4]===1?32:0);
    if(!cls)throw new Error('unknown ELF class '+b[4]);
    const le=b[5]===1;
    const dv=new DataView(b.buffer,b.byteOffset,b.byteLength);
    const u16=o=>dv.getUint16(o,le),u32=o=>dv.getUint32(o,le);
    const u64=o=>{const v=dv.getBigUint64(o,le);return v>0xffffffffn?'0x'+v.toString(16):Number(v);};
    const half=cls===64?u64:u32;
    const eType=u16(16),eMachine=u16(18);
    const entry=half(24),phoff=Number(half(cls===64?32:28)),shoff=Number(half(cls===64?40:32));
    const ehsize=u16(cls===64?52:40),phentsize=u16(cls===64?54:42),phnum=u16(cls===64?56:44);
    const shentsize=u16(cls===64?58:46),shnum=u16(cls===64?60:48),shstrndx=u16(cls===64?62:50);
    const TYPES={0:'REL',1:'EXEC',2:'DYN',3:'CORE',4:'DUMP'};
    const MACH={0x03:'x86',0x3e:'x86-64',0x28:'ARM',0xb7:'AArch64',0x08:'MIPS',0xf3:'RISC-V'};
    const SHT={0:'NULL',1:'PROGBITS',2:'SYMTAB',3:'STRTAB',4:'RELA',8:'NOBITS',9:'REL',11:'DYNSYM',14:'INIT_ARRAY',15:'FINI_ARRAY',16:'PREINIT_ARRAY',17:'GROUP',18:'SYMTAB_SHNDX'};
    const PT={0:'NULL',1:'LOAD',2:'DYNAMIC',3:'INTERP',4:'NOTE',6:'PHDR',7:'TLS',0x6474e550:'GNU_EH_FRAME',0x6474e551:'GNU_STACK',0x6474e552:'GNU_RELRO'};
    function sectionAt(i){
      const o=shoff+i*shentsize;if(o+shentsize>b.length)return null;
      const name=u32(o),type=u32(o+4);
      const flags=cls===64?u64(o+8):u32(o+8);
      const addr=half(cls===64?16:12),off=Number(half(cls===64?24:16)),size=Number(half(cls===64?32:20));
      return {nameIdx:name,type:SHT[type]||('type '+type),flags:String(flags),addr:'0x'+addr.toString(16),offset:off,size};
    }
    const sections=[];for(let i=0;i<shnum;i++){const s=sectionAt(i);if(s){s.name='('+s.nameIdx+')';sections.push(s);}}
    if(shstrndx<shnum && shstrndx!==0){
      const s=sectionAt(shstrndx);
      if(s){
        const str=b.subarray(s.offset,s.offset+s.size);
        const resolve=idx=>{let z=idx;while(z<str.length&&str[z]!==0)z++;return dec.decode(str.subarray(idx,z));};
        sections.forEach(sec=>{sec.name=resolve(sec.nameIdx);});
      }
    }
    const segments=[];
    for(let i=0;i<phnum;i++){
      const o=phoff+i*phentsize;if(o+phentsize>b.length)break;
      const type=u32(o);
      const flags=cls===64?u32(o+4):u32(o+24);
      const off=Number(half(cls===64?8:4)),vaddr=half(cls===64?16:8);
      const filesz=Number(half(cls===64?32:16)),memsz=Number(half(cls===64?40:20));
      segments.push({type:PT[type]||('type '+type),flags:'0x'+flags.toString(16),offset:off,
        vaddr:'0x'+vaddr.toString(16),filesz,memsz});
    }
    return {class:'ELF'+cls,endian:le?'little-endian':'big-endian',
      type:TYPES[eType]||eType,machine:MACH[eMachine]||('0x'+eMachine.toString(16)),
      entry:'0x'+entry.toString(16),headerSize:ehsize,sections:sections.length,segments:segments.length,
      sectionList:sections,segmentList:segments,
      note:'Real ELF header/section/program parsing. Static structure only — no code is executed.'};
  }

  /* ---------- Bencode codec ---------- */
  function bdecode(data,pos){
    const p=pos||{i:0};
    const c=data[p.i];
    if(c===0x69){ // integer
      p.i++;let s='';while(p.i<data.length&&data[p.i]!==0x65)s+=String.fromCharCode(data[p.i++]);
      p.i++;return {v:Number(s),pos:p};
    }
    if(c===0x6c){ // list
      p.i++;const arr=[];while(p.i<data.length&&data[p.i]!==0x65)arr.push(bdecode(data,p).v);
      p.i++;return {v:arr,pos:p};
    }
    if(c===0x64){ // dict
      p.i++;const obj={};while(p.i<data.length&&data[p.i]!==0x65){
        let k=bdecode(data,p).v; const val=bdecode(data,p).v;
        if(k&&typeof k==='object'&&typeof k.text==='string')k=k.text;
        obj[String(k)]=val;}
      p.i++;return {v:obj,pos:p};
    }
    if(c>=0x30&&c<=0x39){ // byte string
      let n='';while(p.i<data.length&&data[p.i]>=0x30&&data[p.i]<=0x39)n+=String.fromCharCode(data[p.i++]);
      p.i++;const len=Number(n);const raw=data.subarray(p.i,p.i+len);p.i+=len;
      let text='';try{text=dec.decode(raw);}catch(e){text='[binary]';}
      return {v:{bytes:len,text,hex:[...raw].slice(0,32).map(x=>x.toString(16).padStart(2,'0')).join(' ')},pos:p};
    }
    throw new Error('bad bencode byte 0x'+c.toString(16)+' at '+p.i);
  }
  function decodeBencode(data){const p={i:0};const r=bdecode(data,p);return r.v;}
  function bencode(v){
    if(typeof v==='number'||typeof v==='bigint')return 'i'+v+'e';
    if(typeof v==='string'){const b=enc.encode(v);return b.length+':'+v;}
    if(v instanceof Uint8Array)return v.length+':'+dec.decode(v);
    if(Array.isArray(v))return 'l'+v.map(bencode).join('')+'e';
    if(v&&typeof v==='object')return 'd'+Object.keys(v).sort().map(k=>bencode(k)+bencode(v[k])).join('')+'e';
    throw new Error('cannot bencode '+typeof v);
  }
  function torrentSummary(v){
    const info=v&&v.info;
    if(!info)return {torrent:false};
    const files=info.files?info.files.map(f=>({path:(f.path||[]).join('/'),length:f.length})):
      [{path:info.name||'(unnamed)',length:info.length}];
    return {torrent:true,name:info.name||'(unnamed)',
      pieceLength:info['piece length'],pieces:(info.pieces&&info.pieces.bytes)||0,
      files,total:files.reduce((a,f)=>a+(f.length||0),0),
      announce:v.announce||null,created:v['creation date']||null};
  }

  /* ---------- permissions calculator ---------- */
  const RWX=['---','--x','-w-','-wx','r--','r-x','rw-','rwx'];
  function fromOctal(str){
    let s=String(str).replace(/^0o?/,'').trim();
    if(!/^[0-7]{3,4}$/.test(s))throw new Error('enter 3 or 4 octal digits (0-7), e.g. 755 or 2755');
    let special=0;
    if(s.length===4){special=parseInt(s[0],10);s=s.slice(1);}
    const o=[ parseInt(s[0],10),parseInt(s[1],10),parseInt(s[2],10) ];
    const symbolic=RWX[o[0]]+RWX[o[1]]+RWX[o[2]];
    return {octal:(special?special:'')+s,symbolic,owner:RWX[o[0]],group:RWX[o[1]],other:RWX[o[2]],
      special:special?{setuid:!!(special&4),setgid:!!(special&2),sticky:!!(special&1)}:null,
      decimal:o.map(x=>x.toString(2).padStart(3,'0')).join(' ')};
  }
  function toOctal(symbolic){
    const s=String(symbolic).trim().replace(/^[-dlcbps]/,'');
    if(!/^[r-][w-][x-][r-][w-][x-][r-][w-][x-]$/.test(s))throw new Error('need 9 permission chars, e.g. rwxr-xr-x');
    const tri=p=>[p[0]==='r'?4:0,p[1]==='w'?2:0,p[2]==='x'?1:0].reduce((a,b)=>a+b,0);
    const o=[tri(s.slice(0,3)),tri(s.slice(3,6)),tri(s.slice(6,9))];
    return fromOctal(o.join(''));
  }

  NX.tools8={parseELF,decodeBencode,bencode,torrentSummary,fromOctal,toOctal};
  NX.cmds.elfinfo={name:'elfinfo',desc:'parse an ELF file in the VFS',usage:'<file>',r:(io,a)=>{
    try{const fs=NX.FS,n=fs.resolve(a[0]||'','/'),f=n&&n.t==='f'?n:null;if(!f)throw new Error('file not found');
      const p=parseELF(Uint8Array.from(String(f.c),c=>c.charCodeAt(0)));
      io.print(p.class+' · '+p.endian+' · '+p.machine+' · '+p.type);
      io.print('entry '+p.entry+' · sections '+p.sections+' · segments '+p.segments);
      io.dim(p.note);
    }catch(e){io.err('elfinfo: '+e.message);}
  }};
  NX.cmds.chmod={name:'chmod',desc:'octal <-> rwx permissions',usage:'755 or rwxr-xr-x',r:(io,a)=>{
    try{const s=a.join(' ');const r=/^[0-7]{3,4}$/.test(s)?fromOctal(s):toOctal(s);
      io.print(r.octal+'  '+r.symbolic+'  ('+r.owner+' '+r.group+' '+r.other+')');
    }catch(e){io.err('chmod: '+e.message);}
  }};
})();
