/* ============================================================
 * NexHigh App Installer — real Linux app installs on the booted
 * Alpine system, honest Windows-installer inspection, and sandboxed
 * web-app installs. No fake installer animations, no silent installs.
 * ============================================================ */
(() => {
  const dec=new TextDecoder();
  const SAFE=/^[A-Za-z0-9][A-Za-z0-9._+-]{0,63}$/;
  const MSI_MAGIC=[0xD0,0xCF,0x11,0xE0,0xA1,0xB1,0x1A,0xE1];

  function safePkg(s){
    const v=String(s||'').trim();
    if(!SAFE.test(v))throw new Error('unsafe package name — use letters, digits, . _ + - (max 64)');
    return v;
  }
  const LIVE=()=>NX.devplatform&&NX.devplatform.live;
  async function apk(args){
    const L=LIVE();if(!L)throw new Error('developer platform unavailable');
    if(!NX.policy.get().allowHostBridge)throw new Error('host/live execution is OFF — enable it in Settings → Privacy');
    const ok=await NX.runRequest('Approve real Linux package command?',
      'apk '+args.join(' ')+' runs on the booted Alpine system as root via the live bridge. This is a real install; nothing happens until you approve.');
    if(!ok.ok)return {ok:false,error:'cancelled by user'};
    return L.exec('apk',args);
  }
  async function install(name){return apk(['add','--no-cache',safePkg(name)]);}
  async function remove(name){return apk(['del',safePkg(name)]);}
  async function search(term){return apk(['search',safePkg(term)]);}
  async function installed(){return apk(['info']);}

  /* real installer file inspection (not execution) */
  async function inspectInstaller(bytes){
    const b=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
    if(b.length<8)throw new Error('file too small');
    let msi=true;
    for(let i=0;i<8;i++)if(b[i]!==MSI_MAGIC[i]){msi=false;break;}
    if(msi)return {kind:'msi',name:'Windows Installer (MSI)',
      detail:'OLE compound document detected (D0 CF 11 E0 A1 B1 1A E1). This is a genuine MSI container signature.',
      canRun:false,reason:'Windows Installer requires the Windows Installer service and a Windows kernel. This OS cannot execute it.'};
    if(b[0]===0x4d&&b[1]===0x5a){
      let machine='unknown',pe='unknown';
      try{const dv=new DataView(b.buffer,b.byteOffset,b.byteLength);
        const off=dv.getUint32(0x3c,true);
        if(off+24<=b.length&&b[off]===0x50&&b[off+1]===0x45){
          machine=dv.getUint16(off+4,true)===0x8664?'x86-64':'x86';
          pe=dv.getUint16(off+20,true)===0x20b?'PE32+':'PE32';
        }
      }catch(e){}
      return {kind:'exe',name:'Windows PE executable / installer',
        detail:'MZ + PE signature found · '+machine+' · '+pe,
        canRun:false,reason:'PE binaries need Windows. They are inert data here; the PE Parser can inspect them, but nothing executes.'};
    }
    if(b[0]===0x7f&&b[1]===0x45&&b[2]===0x4c&&b[3]===0x46)
      return {kind:'elf',name:'Linux ELF binary',
        detail:'ELF magic found. Architecture class: '+(b[4]===2?'64-bit':b[4]===1?'32-bit':'unknown'),
        canRun:false,reason:'Even on the booted Linux, running an arbitrary downloaded ELF is unsafe and is not automatic. Use apk from a trusted repository instead.'};
    return {kind:'unknown',name:'Unrecognised installer format',detail:'No MSI/PE/ELF signature matched.',
      canRun:false,reason:'Cannot determine a safe execution path.'};
  }

  const WEB_LIMIT='Sandboxed HTML/JS apps are the only "installers" that run inside the browser shim itself. They are launched in an isolated frame with no network and no access to this desktop, and only after you approve.';

  NX.installer={safePkg,apk,install,remove,search,installed,inspectInstaller,WEB_LIMIT};
  NX.cmds.install={name:'install',desc:'install a real Linux package via live bridge',usage:'<apk package>',r:async(io,a)=>{
    try{const r=await install(a[0]);
      if(!r.ok){io.err('install: '+(r.error||'failed'));return;}
      io.print(String(r.stdout||'(no output)').slice(0,1000));io.dim('exit '+r.code+' · REAL live Linux install');
    }catch(e){io.err('install: '+e.message);}
  }};
})();
