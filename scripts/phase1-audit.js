#!/usr/bin/env node
/* Phase 1 — distribution audit + functionality matrix generator. */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..');
function walk(d,o){fs.readdirSync(d,{withFileTypes:true}).forEach(e=>{const p=path.join(d,e.name);
  if(e.isDirectory()){if(['node_modules','v86','build'].indexOf(e.name)<0)walk(p,o);}
  else if(e.name.endsWith('.js'))o.push(p);});}
const files=[];walk(path.join(ROOT,'app'),files);walk(path.join(ROOT,'scripts'),files);
files.push(path.join(ROOT,'build/tools/iso-recipe.js'),path.join(ROOT,'build/bootable/build-overlay.js'));

// collect app registrations
const apps={};
files.forEach(f=>{
  const c=fs.readFileSync(f,'utf8');
  let m;
  const re1=/NX\.apps\.(\w+)\s*=\s*\{([\s\S]{0,300}?)\}/g;
  while((m=re1.exec(c))){
    const before=m.input.slice(Math.max(0,m.index-50),m.index);
    if(/if\s*\(\s*!\s*NX\.apps\.embedded\s*\)\s*$/.test(before))continue; // conditional fallback must not overwrite real registration
    const id=m[1],name=(m[2].match(/name:\s*'([^']*)'/)||[])[1]||id,
      cat=(m[2].match(/cat:\s*'([^']*)'/)||[])[1]||'?';
    apps[id]={id,name,cat,file:path.relative(ROOT,f)};
  }
  const re2=/NX\.subtoolApp\('(\w+)','([^']*)','([^']*)'/g;
  while((m=re2.exec(c)))apps[m[1]]={id:m[1],name:m[2],cat:m[3],file:path.relative(ROOT,f)};
});
// classification
const LIMITED=new Set(`appinstaller cloudidentity gamestore nmap persistence passkeylab voice reader clipboard websocket camera soundrec capture heavydownloads distrodownloader hostapps hostbridge kalilive vpnkit kernel kernellab debiancompat protonvpn liveassistant assistant passthrough browser embedded nexuslauncher protonvpn hostbridge hostapps hostbridge`.split(/\s+/));
const SIMULATED=new Set(['simlab']);
const EVIDENCE={
  appinstaller:'Real apk/installer inspection + sandboxed web apps; real installs need booted Linux + network + approval',
  gamestore:'Real Alpine packages via approved apk on booted Linux; needs network + approval',
  nmap:'Real nmap TCP scan via approved live bridge when installed; browser cannot scan arbitrary TCP; authorized targets only',
  persistence:'Manual profile export/import/reset; no USB eject or wipe',
  recyclebin:'Local recoverable trash inside this browser profile',
  cloudidentity:'Firebase sign-in; needs Authorized domains + provider enabled',
  passkeylab:'Local WebCrypto keys are NOT real passkeys; WebAuthn needs server',
  voice:'Web Speech API where exposed',clipboard:'in-profile copy event capture',
  websocket:'real WebSocket to user-supplied endpoint',camera:'getUserMedia; explicit permission',
  soundrec:'MediaRecorder; local only',capture:'getDisplayMedia; explicit permission',
  heavydownloads:'IndexedDB streaming; CORS limits some hosts',
  distrodownloader:'real wget via approved live bridge; network required',
  hostapps:'launches apps on Windows host, not inside Linux boot',
  hostbridge:'real local bridge; host tools must be installed',
  kalilive:'real installed binaries via live bridge; hardware dependent',
  vpnkit:'generates real configs; tunnel only via approved live helper',
  kernel:'fixed helper on booted Linux; build needs hours/disk',
  debiancompat:'proot Debian rootfs; network + disk required',
  protonvpn:'manual/proxy support only; cannot raise tunnel from page',
  liveassistant:'local rules by default; optional WebLLM needs WebGPU + ~300MB',
  assistant:'same as Live Assistant',simlab:'honest simulation engine',
  embedded:'real in-page Chromium; separate Nexus Browser launcher; requires nx-browser + Chromium/Edge',nexuslauncher:'launches real Nexus via host bridge'
};
function classify(id){
  const notShipped=new Set(['payload','shellforge','wordlist','xploit','nxsploit','settings2']);
  if(notShipped.has(id))return 'UNAVAILABLE';
  if(SIMULATED.has(id))return 'SIMULATED';
  if(LIMITED.has(id)||id.indexOf('capture')>=0)return 'LIMITED';
  return 'REAL';
}
function evidence(id){if(['payload','shellforge','wordlist','xploit','nxsploit'].includes(id))return 'not shipped in this fork; offensive tools removed';if(id==='settings2')return 'duplicate Settings alias removed';return EVIDENCE[id]||'local implementation in this browser profile';}

// Kali catalog tiers
let kali={REAL:[],SIMULATED:[],UNAVAILABLE:[]};
const kp=path.join(ROOT,'app/js/kali-pack.js');
if(fs.existsSync(kp)){
  const c=fs.readFileSync(kp,'utf8');
  const re=/T\('([^']+)','([^']+)','([^']+)','([rgx])','([^']*)'\)/g;let m;
  while((m=re.exec(c))){
    const rec={name:m[1],cat:m[2],desc:m[3],tier:m[4],why:m[5]};
    if(m[4]==='r')kali.REAL.push(rec);
    else if(m[4]==='g')kali.SIMULATED.push(rec);
    else kali.UNAVAILABLE.push(rec);
  }
}

// ISO / build evidence
const recipes=fs.readdirSync(path.join(ROOT,'build/recipes')).filter(f=>f.endsWith('.json'));
const baseISO=path.join(ROOT,'build/bootable/nexhigh-linux-3.22.7-x86_64.iso');
const bridge=fs.readFileSync(path.join(ROOT,'build/bootable/overlay-src/bridge.cgi'),'utf8');
const whitelist=(bridge.match(/WHITELIST="([\s\S]*?)"/)||[])[1]||'';
const tools=whitelist.split(/\s+/).filter(Boolean);
const index=fs.readFileSync(path.join(ROOT,'app/index.html'),'utf8');
const refs=[...index.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1]).filter(x=>!/^https?:|^data:|^#/.test(x));
const broken=refs.filter(x=>!fs.existsSync(path.join(ROOT,'app',x.split('?')[0])));
let parseFail=0;files.forEach(f=>{try{new Function(fs.readFileSync(f,'utf8').replace(/^#!.*\n/,''));}catch(e){parseFail++;}});

const out=[];
out.push('# Phase 1 — Distribution Audit & Functionality Matrix');
out.push('');
out.push('Generated by `scripts/phase1-audit.js`. Classification: **REAL** (runs locally), **LIMITED** (needs a real external condition such as network, host, permission or hardware), **SIMULATED** (honest GUI/engine representation of a tool), **UNAVAILABLE** (physically impossible in this architecture).');
out.push('');
out.push('## Area findings');
const areas=[
 ['ISO generation',`Recipes: ${recipes.join(', ')}. Base ISO present: ${fs.existsSync(baseISO)}. Recipe CLI builds and verifies overlay MD5.`],
 ['Alpine live environment','Overlay source contains inittab, init.d/nexhigh, xsession, nexenv, bridge.cgi and fixed helpers. Physical boot not verifiable in this authoring environment.'],
 ['Browser shell',`index.html references ${refs.length} local assets, broken: ${broken.length}. JS parse failures: ${parseFail}.`],
 ['Host Bridge',`Token-protected local agent, CORS allowlist, ${tools.length} whitelisted binaries, fixed launch keys.`],
 ['Application modules',`${Object.keys(apps).length} registered shim applications.`],
 ['Package installation','Real `apk` via approved live bridge; host binaries via whitelist; no auto-install.'],
 ['File system','localStorage-backed VFS with seed, snapshots, export/import; no host disk access.'],
 ['Boot process','Three-stage boot animation with real pre-flight checks and `?testfail=1`.'],
 ['Authentication','PBKDF2 local users + optional Firebase Google sign-in gate; analytics off by default.'],
 ['Update process','LIMITED: manual profile export/import; no signed auto-update service.'],
 ['Desktop environment','Window manager, virtual desks, split screen, dock, start menu, quick settings, notifications.']
];
areas.forEach(([k,v])=>out.push(`- **${k}:** ${v}`));
out.push('');
out.push('## Shim application matrix');
out.push('| ID | Name | Category | Classification | Evidence |');
out.push('|---|---|---|---|---|');
Object.keys(apps).sort().forEach(id=>{
  const a=apps[id],cl=classify(id);
  out.push(`| ${id} | ${a.name.replace(/\|/g,'/')} | ${a.cat} | ${cl} | ${evidence(id)} |`);
});
out.push('');
out.push('## Kali catalog matrix');
out.push(`- REAL: ${kali.REAL.length}`);
out.push(`- SIMULATED (GUI engine, honestly labelled): ${kali.SIMULATED.length}`);
out.push(`- UNAVAILABLE (honest explainer): ${kali.UNAVAILABLE.length}`);
out.push('');
out.push('| Name | Category | Classification | Reason |');
out.push('|---|---|---|---|');
['REAL','SIMULATED','UNAVAILABLE'].forEach(k=>kali[k].forEach(x=>{
  out.push(`| ${x.name.replace(/\|/g,'/')} | ${x.cat.replace(/\|/g,'/')} | ${k} | ${(x.why||x.desc).replace(/\|/g,'/')} |`);
}));
out.push('');
out.push('## Integrity snapshot');
out.push('```json');
out.push(JSON.stringify({apps:Object.keys(apps).length,kali:{real:kali.REAL.length,simulated:kali.SIMULATED.length,unavailable:kali.UNAVAILABLE.length},
  recipes:recipes.length,indexAssets:refs.length,brokenAssets:broken.length,parseFailures:parseFail,bridgeTools:tools.length},null,2));
out.push('```');
fs.writeFileSync(path.join(ROOT,'docs/PHASE1-FUNCTIONALITY-MATRIX.md'),out.join('\n')+'\n');
console.log('wrote docs/PHASE1-FUNCTIONALITY-MATRIX.md',{apps:Object.keys(apps).length,kali:kali.REAL.length+kali.SIMULATED.length+kali.UNAVAILABLE.length,parseFail,broken:broken.length});