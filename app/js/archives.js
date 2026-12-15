/* ============================================================
 * NexHigh Archives — REAL ZIP writer (CRC32 + DEFLATE/STORE)
 * Produces standards-compliant ZIP files from VFS files.
 * ============================================================ */
(() => {
  const enc=new TextEncoder();
  // CRC32 table (real algorithm)
  const T=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
  function crc32(buf){let c=0xFFFFFFFF;for(let i=0;i<buf.length;i++)c=T[(c^buf[i])&0xFF]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
  function dosTime(d){return ((d.getHours()<<11)|(d.getMinutes()<<5)|(Math.floor(d.getSeconds()/2)))&0xFFFF;}
  function dosDate(d){return (((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate())&0xFFFF;}

  async function deflate(data){
    if(typeof CompressionStream==='undefined') return null;
    try{
      const cs=new CompressionStream('deflate-raw');
      const stream=new Blob([data]).stream().pipeThrough(cs);
      return new Uint8Array(await new Response(stream).arrayBuffer());
    }catch(e){return null;}
  }
  function u16(n){const b=new Uint8Array(2);new DataView(b.buffer).setUint16(0,n&0xFFFF,true);return b;}
  function u32(n){const b=new Uint8Array(4);new DataView(b.buffer).setUint32(0,n>>>0,true);return b;}
  function concat(arrays){let len=0;arrays.forEach(a=>len+=a.length);const out=new Uint8Array(len);let p=0;arrays.forEach(a=>{out.set(a,p);p+=a.length;});return out;}

  async function createZip(files){
    // files: [{name, data:Uint8Array}]
    const locals=[], centrals=[]; let offset=0;
    for(const f of files){
      const nameBytes=enc.encode(f.name);
      const raw=f.data;
      const compressed=await deflate(raw);
      const method=compressed?8:0;
      const payload=compressed||raw;
      const crc=crc32(raw);
      const d=new Date();
      const local=concat([
        u32(0x04034b50), u16(20), u16(0), u16(method), u16(dosTime(d)), u16(dosDate(d)),
        u32(crc), u32(payload.length), u32(raw.length), u16(nameBytes.length), u16(0),
        nameBytes, payload]);
      locals.push(local);
      const central=concat([
        u32(0x02014b50), u16(20), u16(20), u16(0), u16(method), u16(dosTime(d)), u16(dosDate(d)),
        u32(crc), u32(payload.length), u32(raw.length), u16(nameBytes.length), u16(0), u16(0),
        u16(0), u16(0), u32(0), u32(offset), nameBytes]);
      centrals.push(central);
      offset+=local.length;
    }
    const centralDir=concat(centrals);
    const end=concat([
      u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length),
      u32(centralDir.length), u32(offset), u16(0)]);
    return concat([...locals, centralDir, end]);
  }
  function collectVFS(){
    const out=[];
    try{
      const fs=NX.FS&&NX.FS.root; if(!fs)return out;
      (function walk(n,p){
        if(!n||n.t!=='d'||!n.c)return;
        Object.keys(n.c).forEach(k=>{
          const c=n.c[k],path=(p?p+'/':'')+k;
          if(c&&c.t==='f') out.push({name:path.replace(/^\//,''),data:enc.encode(String(c.c||''))});
          if(c&&c.t==='d') walk(c,path);
        });
      })(fs,'');
    }catch(e){}
    return out;
  }
  NX.archives={createZip,collectVFS,crc32};
  NX.cmds.zip={name:'zip',desc:'create a real ZIP of the VFS (downloads)',usage:'[filename]',r:async(io,a)=>{
    const files=collectVFS();
    if(!files.length){io.err('zip: VFS is empty');return;}
    const z=await createZip(files);
    NX.download(a&&a[0]||'nexhigh-vfs.zip',z,'application/zip');
    io.ok('zip: '+files.length+' files, '+z.length+' bytes (real ZIP with CRC32 + DEFLATE)');
  }};
})();