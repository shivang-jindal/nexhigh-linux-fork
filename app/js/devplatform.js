/* ============================================================
 * NexHigh Developer Platform
 *  - Real .deb metadata inspector (ar + gzip control.tar.gz)
 *  - Real semver parser / comparator
 *  - package.json generator + validator
 *  - Curated Linux/npm command catalog with exact commands
 *  - Live bridge client: real commands on the booted Alpine Linux
 * HONEST: re-typing a password in a web page cannot grant OS root.
 * Real privilege comes from the root shell (Alt+F2) or the operator-
 * approved live bridge running as root on the booted machine.
 * ============================================================ */
(() => {
  const enc=new TextEncoder(),dec=new TextDecoder();

  /* ---------- live bridge (CGI on the kiosk origin) ---------- */
  const isLive=()=>location.port==='8088';
  const live={
    available:isLive(),
    probeURL:'/cgi-bin/bridge.cgi?action=ping',
    async probe(){
      if(!this.available)return {ok:false,error:'not running on the live USB kiosk origin (port 8088)'};
      try{
        const r=await fetch(this.probeURL,{signal:AbortSignal.timeout?AbortSignal.timeout(4000):undefined});
        return await r.json();
      }catch(e){return {ok:false,error:String(e.message||e)};}
    },
    async capabilities(){
      if(!this.available)return {ok:false,error:'not on live origin'};
      try{const r=await fetch('/cgi-bin/bridge.cgi?action=capabilities');return await r.json();}
      catch(e){return {ok:false,error:String(e.message||e)};}
    },
    async exec(cmd,args){
      if(!this.available)return {ok:false,error:'not on live origin'};
      if(!/^[A-Za-z0-9_-]+$/.test(cmd))return {ok:false,error:'invalid command name'};
      if(!Array.isArray(args)||args.some(a=>/[;&|$`><(){}!'"\r\n]/.test(String(a))))
        return {ok:false,error:'unsafe characters in arguments'};
      try{
        const q='/cgi-bin/bridge.cgi?action=exec&cmd='+encodeURIComponent(cmd)+'&args='+encodeURIComponent(args.join(' '));
        const r=await fetch(q);return await r.json();
      }catch(e){return {ok:false,error:String(e.message||e)};}
    }
  };

  /* ---------- .deb inspector (real ar parsing) ---------- */
  async function decompressGzip(bytes){
    if(typeof DecompressionStream==='undefined')throw new Error('DecompressionStream unavailable');
    const ds=new DecompressionStream('gzip');
    return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(ds)).arrayBuffer());
  }
  async function inspectDeb(bytes){
    const b=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
    const sig=dec.decode(b.subarray(0,8));
    if(sig!=='!<arch>\n')throw new Error('not a .deb (no ar magic !<arch>)');
    const members=[];let p=8;
    while(p+60<=b.length){
      const raw=dec.decode(b.subarray(p,p+60));
      const name=raw.slice(0,16).trim().replace(/\/$/,'');
      const size=parseInt(raw.slice(48,58).trim(),10);
      if(!Number.isFinite(size)||size<0)throw new Error('bad ar member size at '+p);
      const start=p+60,end=start+size;
      if(end>b.length)throw new Error('truncated ar member '+name);
      members.push({name,bytes:b.subarray(start,end)});
      p=end+(size%2?1:0);
    }
    const names=members.map(m=>m.name);
    if(!names.includes('debian-binary'))throw new Error('missing debian-binary member');
    const ctrl=members.find(m=>/^control\.tar\./.test(m.name));
    if(!ctrl)throw new Error('missing control.tar.* member');
    let comp=ctrl.name.split('.').pop();
    let data;
    if(comp==='gz')data=await decompressGzip(ctrl.bytes);
    else if(comp==='xz'||comp==='zst')
      throw new Error('control archive uses .'+comp+' — browsers cannot decompress that format; use a .deb built with gzip control (older Debian packages)');
    else throw new Error('unknown control compression: '+comp);
    // tar: walk 512-byte headers, find ./control or control
    const fields={};let off=0,found=false;
    while(off+512<=data.length){
      const h=data.subarray(off,off+512);
      const fname=dec.decode(h.subarray(0,100)).replace(/\0.*$/,'').replace(/^\.\//,'');
      if(!fname)break;
      const sz=parseInt(dec.decode(h.subarray(124,136)).replace(/\0.*$/,'').trim(),8)||0;
      const body=data.subarray(off+512,off+512+sz);
      if(fname==='control'){
        dec.decode(body).split(/\r?\n/).forEach(line=>{
          const i=line.indexOf(':');if(i>0)fields[line.slice(0,i).toLowerCase()]=line.slice(i+1).trim();
        });
        found=true;break;
      }
      off+=512+Math.ceil(sz/512)*512;
    }
    if(!found)throw new Error('no control file found inside '+ctrl.name);
    return {format:dec.decode(members.find(m=>m.name==='debian-binary').bytes).trim(),
      members:names,compression:comp,package:fields.package||'(unknown)',version:fields.version||'(unknown)',
      architecture:fields.architecture||'(unknown)',depends:fields.depends||'(none)',
      description:(fields.description||'').slice(0,200),
      note:'Metadata parsed locally from the real .deb container. Installation is NOT performed here — .deb targets Debian/glibc, while the booted system is Alpine/musl and uses apk.'};
  }

  /* ---------- semver ---------- */
  function parseSemver(s){
    const m=String(s||'').trim().replace(/^v/,'').match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+([0-9A-Za-z.-]+))?$/);
    if(!m)throw new Error('not a valid semver (need major.minor.patch)');
    return {major:+m[1],minor:+m[2],patch:+m[3],prerelease:m[4]||'',build:m[5]||''};
  }
  function compare(a,b){
    const x=parseSemver(a),y=parseSemver(b);
    for(const k of ['major','minor','patch'])if(x[k]!==y[k])return x[k]>y[k]?1:-1;
    if(!x.prerelease&&y.prerelease)return 1;
    if(x.prerelease&&!y.prerelease)return -1;
    if(x.prerelease&&y.prerelease){
      const xp=x.prerelease.split('.'),yp=y.prerelease.split('.');
      for(let i=0;i<Math.max(xp.length,yp.length);i++){
        const a=xp[i]||'',b=yp[i]||'';
        if(a===b)continue;
        const an=/^\d+$/.test(a),bn=/^\d+$/.test(b);
        if(an&&bn)return +a>+b?1:-1;
        if(an)return -1;if(bn)return 1;
        return a>b?1:-1;
      }
    }
    return 0;
  }

  /* ---------- package.json ---------- */
  function makePackage(name,version,desc,license){
    name=String(name||'').trim().toLowerCase().replace(/[^a-z0-9._-]/g,'-');
    if(!name)throw new Error('package name required');
    parseSemver(version||'1.0.0');
    return {name,version:version||'1.0.0',description:desc||'',main:'index.js',
      scripts:{start:'node index.js',test:'node --test'},license:license||'MIT',private:true};
  }
  function validatePackage(obj){
    const errs=[];
    try{parseSemver(obj.version);}catch(e){errs.push('version: '+e.message);}
    if(!obj.name)errs.push('name is required');
    if(obj.name&&!/^[a-z0-9._-]+$/.test(obj.name))errs.push('name has invalid characters');
    return {ok:errs.length===0,errors:errs};
  }

  /* ---------- curated real command catalog ---------- */
  const CATALOG=[
    {group:'Linux packages (Alpine live USB)',cmd:'apk',args:['add','nodejs','npm'],
      note:'Runs real apk on the booted Alpine system via the approved live bridge — or type it in the root shell (Alt+F2).'},
    {group:'Linux packages (Alpine live USB)',cmd:'apk',args:['add','git','make','gcc','musl-dev'],
      note:'Build toolchain for native Linux development.'},
    {group:'npm',cmd:'npm',args:['install','-g','typescript'],note:'Installs a real npm package globally after nodejs/npm are installed.'},
    {group:'npm',cmd:'npm',args:['init','-y'],note:'Creates a real package.json in the current directory.'},
    {group:'npm',cmd:'npm',args:['run','test'],note:'Runs the test script from package.json.'},
    {group:'git',cmd:'git',args:['--version'],note:'Checks whether git is really installed.'},
    {group:'system',cmd:'uname',args:['-a'],note:'Real kernel information from the booted machine.'}
  ];

  const PRIVILEGE_NOTE=
    'REAL PRIVILEGE — READ THIS\n\n'+
    'Typing a password into a web page does NOT grant operating-system root. Any UI that claims it does is faking it.\n\n'+
    'On the booted USB you have two genuine options:\n'+
    '1. Press Alt+F2 to open the real root shell and run the command directly (no password needed for the live root session).\n'+
    '2. Use the live bridge in this GUI: it runs whitelisted binaries as root on the booted machine, but only after you explicitly approve each command. The command is logged.\n\n'+
    '.deb files are Debian/glibc packages. The booted system is Alpine/musl and uses apk — do NOT try to force-install .deb files here. This app inspects their metadata only.\n\n'+
    'The Host Bridge inside Windows is a different, optional bridge with its own whitelist; it is OFF by default.';

  NX.devplatform={live,inspectDeb,parseSemver,compare,makePackage,validatePackage,CATALOG,PRIVILEGE_NOTE};
  NX.cmds.semver={name:'semver',desc:'compare two semantic versions',usage:'<a> <b>',r:(io,a)=>{
    try{const c=NX.devplatform.compare(a[0],a[1]);io.print(c===0?'equal':(c>0?a[0]+' > '+a[1]:a[0]+' < '+a[1]));}
    catch(e){io.err('semver: '+e.message);}
  }};
  NX.devplatform.selftest=function(){
    return {
      semver:parseSemver('v1.2.3-beta.1+build').major===1&&parseSemver('1.2.3').patch===3,
      cmp:compare('1.2.3','1.10.0')===-1&&compare('2.0.0','1.9.9')===1,
      pre:compare('1.0.0-alpha','1.0.0')===-1,
      pkg:validatePackage(makePackage('My Tool','1.0.0')).ok,
      cat:CATALOG.length>=6,
      priv:PRIVILEGE_NOTE.includes('does NOT grant')
    };
  };
})();
