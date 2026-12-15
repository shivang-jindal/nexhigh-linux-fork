'use strict';
/* Pure-Node Debian package writer for NexHigh Fork on x86-64 Linux.
 *
 * Produces a reproducible Debian binary package without FPM, Wine, ar,
 * dpkg-deb, downloads, or external packages. Input is electron-builder's
 * linux-unpacked directory. No app contents are executed.
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.resolve(__dirname, '..');
const PACKAGE_DIR = path.join(ROOT, 'packaging', 'nexhigh-launcher');
let packagingJson = {};
try { packagingJson = JSON.parse(fs.readFileSync(path.join(PACKAGE_DIR, 'package.json'), 'utf8')); } catch (e) { /* defaults below */ }

const PACKAGE_NAME = 'nexhigh-fork';
const VERSION = String(packagingJson.version || '1.3.0');
const ARCH = 'amd64';
const INSTALL_DIR = `usr/share/${PACKAGE_NAME}`;
const BIN_NAME = PACKAGE_NAME;
const BIN_PATH = `usr/bin/${BIN_NAME}`;
const DESKTOP_PATH = `usr/share/applications/${PACKAGE_NAME}.desktop`;
const ICON_PATH = `usr/share/icons/hicolor/scalable/apps/${PACKAGE_NAME}.svg`;
const HOMEPAGE = String(packagingJson.homepage || 'https://nexhigh.local');
const DESCRIPTION = String(packagingJson.description || 'NexHigh Linux Fork offline-first workstation');
const DEFAULT_INPUT = path.join(PACKAGE_DIR, 'release', 'packages', 'linux-unpacked');
const DEFAULT_OUTPUT_DIR = path.join(PACKAGE_DIR, 'release', 'packages');
const PRIMARY_NAME = `${PACKAGE_NAME}_${VERSION}_${ARCH}.deb`;
const ALIAS_NAME = `NexHigh Fork-${VERSION}-linux-amd64.deb`;

// Runtime libraries for Electron/Chromium on Debian and Ubuntu. Alternatives
// cover Ubuntu 24.04's t64 library renaming and older Debian/Ubuntu releases.
// Installation of these packages remains an explicit user package-manager action.
const DEPENDS = [
  'libgtk-3-0t64 | libgtk-3-0',
  'libnss3',
  'libnspr4',
  'libxss1',
  'libxtst6',
  'libx11-6',
  'libx11-xcb1',
  'libxcb1',
  'libxcomposite1',
  'libxdamage1',
  'libxext6',
  'libxfixes3',
  'libxi6',
  'libxrandr2',
  'libxrender1',
  'libxshmfence1',
  'libxkbcommon0',
  'libdrm2',
  'libgbm1',
  'libpango-1.0-0',
  'libcairo2',
  'libatk1.0-0t64 | libatk1.0-0',
  'libatspi2.0-0t64 | libatspi2.0-0',
  'libcups2t64 | libcups2',
  'libdbus-1-3',
  'libexpat1',
  'libuuid1',
  'libsecret-1-0',
  'libnotify4',
  'libasound2t64 | libasound2',
  'xdg-utils'
];

function cstr(buf, offset, length) { return buf.toString('utf8', offset, offset + length).replace(/\0.*$/s, ''); }
function writeCstr(buf, value, offset, length) { const b=Buffer.from(String(value),'utf8'); b.copy(buf,offset,0,Math.min(b.length,length-1)); return; }
function octal(value, length) { const s=Math.max(0,Math.floor(Number(value)||0)).toString(8); return s.padStart(length-1,'0').slice(0,length-1)+'\0'; }
function padEven(data) { return data.length%2 ? Buffer.concat([data,Buffer.from('\n')]) : data; }
function byteLength(s) { return Buffer.byteLength(s,'utf8'); }

function splitName(name) {
  name = name.replace(/\\/g,'/').replace(/^\.\//,'');
  if (byteLength(name)<=100) return {name,prefix:''};
  const slash=name.split('/');
  for (let i=1;i<slash.length;i++) {
    const prefix=slash.slice(0,i).join('/');const rest=slash.slice(i).join('/');
    if (byteLength(prefix)<=155 && byteLength(rest)<=100) return {name:rest,prefix};
  }
  throw new Error('tar path too long for ustar: '+name);
}
function tarHeader(opts) {
  const b=Buffer.alloc(512);let name=opts.name.replace(/\\/g,'/');
  if (opts.type==='5' && !name.endsWith('/')) name+='/';
  const parts=splitName(name.replace(/\/$/,''));if (name.endsWith('/')) parts.name += '/'; // directory suffix, if it fits
  // Recompute a directory suffix without breaking a split prefix.
  if (name.endsWith('/')) { const p=splitName(name.slice(0,-1));p.name+='/';Object.assign(parts,p); }
  writeCstr(b,parts.name,0,100);writeCstr(b,parts.prefix,345,155);
  b.write(octal(opts.mode || (opts.type==='5'?0o755:0o644),8),100,8,'ascii');
  b.write(octal(opts.uid || 0,8),108,8,'ascii');b.write(octal(opts.gid || 0,8),116,8,'ascii');
  const size=opts.type==='0'||opts.type==='file' ? Buffer.byteLength(opts.content||Buffer.alloc(0)) : 0;
  const actualSize=opts.size===undefined?size:opts.size;
  b.write(octal(actualSize,12),124,12,'ascii');b.write(octal(0,12),136,12,'ascii');
  for(let i=148;i<156;i++)b[i]=32;
  const type=opts.type==='file'?'0':(opts.type==='dir'?'5':(opts.type==='symlink'?'2':opts.type));b.write(type||'0',156,1,'ascii');
  if(opts.linkname)writeCstr(b,opts.linkname.replace(/\\/g,'/'),157,100);
  b.write('ustar\0',257,6,'ascii');b.write('00',263,2,'ascii');writeCstr(b,'root',265,32);writeCstr(b,'root',297,32);
  b.write(octal(0,8),329,8,'ascii');b.write(octal(0,8),337,8,'ascii');
  let sum=0;for(const x of b)sum+=x;const checksum=sum.toString(8).padStart(6,'0').slice(0,6)+'\0 ';
  b.write(checksum,148,8,'ascii');return b;
}
function tarEntry(opts) {
  if(opts.type==='dir')return tarHeader({...opts,name:opts.name,type:'5',mode:opts.mode||0o755,size:0});
  if(opts.type==='symlink')return tarHeader({...opts,name:opts.name,type:'2',mode:opts.mode||0o777,size:0});
  const content=Buffer.isBuffer(opts.content)?opts.content:Buffer.from(opts.content||'',opts.contentEncoding||'utf8');
  const header=tarHeader({...opts,name:opts.name,type:'0',mode:opts.mode||0o644,size:content.length});const pad=Buffer.alloc((512-(content.length%512))%512);
  return Buffer.concat([header,content,pad]);
}
function tarDir(name,mode=0o755){return tarEntry({name,type:'dir',mode});}
function tarFile(name,content,mode=0o644){return tarEntry({name,type:'file',mode,content});}
function tarSymlink(name,target,mode=0o777){return tarEntry({name,type:'symlink',mode,linkname:target});}
function makeTar(entries) { return Buffer.concat([...entries,Buffer.alloc(1024)]); }
function gzip(data) { const out=zlib.gzipSync(data,{level:9,mtime:0});out.writeUInt32LE(0,4);return out; }

function parentDirs(entryName) { const parts=entryName.replace(/\/$/,'').split('/');const dirs=[];for(let i=1;i<parts.length;i++)dirs.push(parts.slice(0,i).join('/'));return dirs; }
function addParents(set,name){for(const d of parentDirs(name))set.add(d);}
function addDirRecursive(dirs,name){addParents(dirs,name);dirs.add(name);}

function sourceMode(rel,stat,isDir) {
  if(isDir)return 0o755;
  if(stat.isSymbolicLink())return 0o777;
  let mode=stat.mode & 0o111 ? (stat.mode & 0o777) : 0o644;
  if(rel===PACKAGE_NAME||rel==='chrome_crashpad_handler')mode=0o755;
  if(rel==='chrome-sandbox')mode=0o4755; // repaired again by postinst after package ownership changes
  if(rel===PACKAGE_NAME||rel.endsWith('.sh'))mode=rel==='chrome-sandbox'?0o4755:0o755;
  if(rel===PACKAGE_NAME){mode=0o755;}if(rel==='chrome-sandbox')mode=0o4755;
  return mode;
}
function walk(abs,rel,out) {
  out=out||[];rel=rel||'';const entries=fs.readdirSync(abs,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name));
  for(const ent of entries){
    const childAbs=path.join(abs,ent.name);const childRel=rel?rel+'/'+ent.name:ent.name;const st=fs.lstatSync(childAbs);
    const type=st.isSymbolicLink()?'symlink':st.isDirectory()?'dir':'file';const rec={rel:childRel,abs:childAbs,type,mode:sourceMode(childRel,st,st.isDirectory()),size:st.isFile()?st.size:0};
    if(type==='symlink')rec.linkname=fs.readlinkSync(childAbs);
    out.push(rec);if(type==='dir')walk(childAbs,childRel,out);
  }return out;
}
function safeRel(rel){return rel.split('/').filter(Boolean).join('/');}

function dataTar(sourceDir) {
  if(!fs.existsSync(sourceDir))throw new Error('linux-unpacked directory not found: '+sourceDir);
  if(!fs.existsSync(path.join(sourceDir,PACKAGE_NAME)))throw new Error('Electron binary not found: '+path.join(sourceDir,PACKAGE_NAME));
  if(!fs.existsSync(path.join(sourceDir,'resources','app.asar')))throw new Error('Electron resources/app.asar not found');
  const dirs=new Set();const fileEntries=[];
  ['usr','usr/share','usr/share/applications','usr/share/icons','usr/share/icons/hicolor','usr/share/icons/hicolor/scalable','usr/share/icons/hicolor/scalable/apps','usr/bin',INSTALL_DIR].forEach(d=>addDirRecursive(dirs,d));
  const source=walk(sourceDir);for(const rec of source){
    const dest=safeRel(INSTALL_DIR+'/'+rec.rel);addParents(dirs,dest);if(rec.type==='dir')dirs.add(dest);else fileEntries.push({...rec,dest});
  }
  // Explicit launcher, desktop entry, icon. These are generated package files,
  // not modifications to the original NexHigh source.
  addParents(dirs,BIN_PATH);addParents(dirs,DESKTOP_PATH);addParents(dirs,ICON_PATH);
  const iconSource=path.join(ROOT,'app','icons','nexuslauncher.svg');
  if(!fs.existsSync(iconSource))throw new Error('icon source not found: '+iconSource);
  const launcher='#!/bin/sh\nexec /usr/share/nexhigh-fork/nexhigh-fork "$@"\n';
  const desktop='[Desktop Entry]\nName=NexHigh Fork\nComment=Offline-first NexHigh Linux Fork\nExec=nexhigh-fork\nIcon=nexhigh-fork\nTerminal=false\nType=Application\nCategories=Education;Development;\nStartupWMClass=nexhigh-fork\n';
  const generated=[
    tarFile(BIN_PATH,launcher,0o755),
    tarFile(DESKTOP_PATH,desktop,0o644),
    tarFile(ICON_PATH,fs.readFileSync(iconSource),0o644)
  ];

  const dirEntries=[...dirs].sort((a,b)=>a.length-b.length||a.localeCompare(b)).map(d=>tarDir(d,0o755));
  const payloadEntries=[];for(const rec of fileEntries.sort((a,b)=>a.dest.localeCompare(b.dest))){
    if(rec.type==='symlink'){payloadEntries.push(tarSymlink(rec.dest,rec.linkname,0o777));continue;}
    const content=fs.readFileSync(rec.abs);payloadEntries.push(tarFile(rec.dest,content,rec.mode));
  }
  return makeTar([...dirEntries,...payloadEntries,...generated]);
}

function controlTar(installedSize) {
  const control=`Package: ${PACKAGE_NAME}
Version: ${VERSION}
Architecture: ${ARCH}
Maintainer: NexHigh Fork <noreply@nexhigh.local>
Description: NexHigh Linux Fork offline-first workstation
 Real local NexHigh tools in a square-corner honesty-first workstation.
 Optional Firebase, Proton VPN, Nexus, Ollama, media, packages and apps
 remain separate user-approved integrations; nothing is installed silently.
Section: education
Priority: optional
Homepage: ${HOMEPAGE}
Depends: ${DEPENDS.join(', ')}
Installed-Size: ${Math.max(1,Math.ceil(installedSize/1024))}
`;
  const postinst=`#!/bin/sh
set -e
# Chromium needs a root-owned setuid sandbox helper on many Debian/Ubuntu
# kernels. No sandbox-disabling flags are used. Package files were installed
# by the explicit user package-manager command; nothing is downloaded here.
if [ -x /usr/share/nexhigh-fork/chrome-sandbox ]; then
    chown root:root /usr/share/nexhigh-fork/chrome-sandbox
    chmod 4755 /usr/share/nexhigh-fork/chrome-sandbox
fi
if command -v update-desktop-database >/dev/null 2>&1; then
    update-desktop-database -q /usr/share/applications || true
fi
if command -v gtk-update-icon-cache >/dev/null 2>&1; then
    gtk-update-icon-cache -q /usr/share/icons/hicolor || true
fi
exit 0
`;
  return makeTar([tarDir('./',0o755),tarFile('./control',control,0o644),tarFile('./postinst',postinst,0o755)]);
}
function arMember(name,data) {
  const content=Buffer.isBuffer(data)?data:Buffer.from(data,'utf8');const header=Buffer.alloc(60,32);header.write(name,0,16,'ascii');header.write('0'.padEnd(12,' '),16,12,'ascii');header.write('0'.padEnd(6,' '),28,6,'ascii');header.write('0'.padEnd(6,' '),34,6,'ascii');header.write('100644'.padEnd(8,' '),40,8,'ascii');header.write(String(content.length).padEnd(12,' '),48,12,'ascii');header[58]=96;header[59]=10;return padEven(Buffer.concat([header,content]));
}
function arArchive(members){return Buffer.concat([Buffer.from('!<arch>\n','ascii'),...members.map(m=>arMember(m.name,m.content))]);}
function makeDeb(opts) {
  opts=opts||{};const sourceDir=path.resolve(opts.sourceDir||DEFAULT_INPUT);const outputDir=path.resolve(opts.outputDir||DEFAULT_OUTPUT_DIR);fs.mkdirSync(outputDir,{recursive:true});
  const data=gzip(dataTar(sourceDir));let installedSize=0;for(const rec of walk(sourceDir))if(rec.type==='file')installedSize+=rec.size;
  const control=gzip(controlTar(installedSize));const archive=arArchive([{name:'debian-binary',content:Buffer.from('2.0\n')},{name:'control.tar.gz',content:control},{name:'data.tar.gz',content:data}]);
  const primary=path.join(outputDir,opts.name||PRIMARY_NAME);fs.writeFileSync(primary,archive);const alias=path.join(outputDir,opts.aliasName===null?'':(opts.aliasName||ALIAS_NAME));if(alias&&alias!==primary){fs.copyFileSync(primary,alias);}return {primary,alias:alias||null,archive,bytes:archive.length,installedSize};
}

function readAr(buf){if(buf.toString('ascii',0,8)!=='!<arch>\n')throw new Error('bad ar magic');let offset=8;const members=[];while(offset+60<=buf.length){const header=buf.subarray(offset,offset+60);const name=cstr(header,0,16).trim();const size=parseInt(cstr(header,48,12).trim()||'0',10);if(!Number.isFinite(size)||size<0)throw new Error('bad ar size');const start=offset+60;const content=buf.subarray(start,start+size);if(content.length!==size)throw new Error('truncated ar member '+name);members.push({name:name.replace(/\/$/,''),content:Buffer.from(content)});offset=start+size+(size%2);}return members;}
function readOctal(buf,offset,length){const s=cstr(buf,offset,length).replace(/^[\0 ]+/,'').replace(/[\0 ].*$/s,'').trim();return s?parseInt(s,8):0;}
function readTar(buf){let offset=0;const entries=[];while(offset+512<=buf.length){const h=buf.subarray(offset,offset+512);if(h.every(x=>x===0))break;let name=cstr(h,0,100);const prefix=cstr(h,345,155);if(prefix)name=prefix+'/'+name;name=name.replace(/\/$/,'');const size=readOctal(h,124,12);const storedChecksum=readOctal(h,148,12);const check=Buffer.from(h);for(let i=148;i<156;i++)check[i]=32;let actual=0;for(const x of check)actual+=x;if(storedChecksum!==actual)throw new Error('tar checksum mismatch: '+name+' stored='+storedChecksum+' actual='+actual);const type=String.fromCharCode(h[156]||48);const start=offset+512;const content=buf.subarray(start,start+size);if(content.length!==size)throw new Error('truncated tar member '+name);entries.push({name,mode:readOctal(h,100,8),size,type,content:Buffer.from(content),linkname:cstr(h,157,100)});offset=start+Math.ceil(size/512)*512;}return entries;}
function readTarGzip(buf){return readTar(zlib.gunzipSync(buf));}
function verifyDeb(file) {
  const archive=fs.readFileSync(file);const members=readAr(archive);const names=members.map(m=>m.name);for(const req of ['debian-binary','control.tar.gz','data.tar.gz'])if(!names.includes(req))throw new Error('missing ar member '+req);
  const bin=members.find(m=>m.name==='debian-binary');if(bin.content.toString('utf8')!=='2.0\n')throw new Error('bad debian-binary');
  const cm=members.find(m=>m.name==='control.tar.gz');const dm=members.find(m=>m.name==='data.tar.gz');const controls=readTarGzip(cm.content);const data=readTarGzip(dm.content);const controlEntry=controls.find(x=>x.name==='./control'||x.name==='control');const postinst=controls.find(x=>x.name==='./postinst'||x.name==='postinst');if(!controlEntry)throw new Error('control.tar.gz has no control');if(!postinst)throw new Error('control.tar.gz has no postinst');const control=controlEntry.content.toString('utf8');
  const requiredFields=['Package: nexhigh-fork','Version: '+VERSION,'Architecture: amd64','Maintainer:','Description:','Section:','Priority:','Homepage:','Depends:'];for(const field of requiredFields)if(!control.includes(field))throw new Error('control field missing: '+field);if(!postinst.content.toString('utf8').includes('chmod 4755'))throw new Error('postinst chrome-sandbox setup missing');
  const dataNames=data.map(x=>x.name);const requiredData=[INSTALL_DIR+'/'+PACKAGE_NAME,INSTALL_DIR+'/chrome-sandbox',INSTALL_DIR+'/resources/app.asar',INSTALL_DIR+'/resources/nexhigh/app/index.html',INSTALL_DIR+'/resources/nexhigh/scripts/nx-bridge.js',INSTALL_DIR+'/resources/nexhigh/scripts/nx-browser.js',INSTALL_DIR+'/resources/nexhigh/scripts/nx-nexus-embed.js',BIN_PATH,DESKTOP_PATH,ICON_PATH];for(const req of requiredData)if(!dataNames.includes(req))throw new Error('data payload missing '+req);
  const app=data.find(x=>x.name===INSTALL_DIR+'/'+PACKAGE_NAME);if((app.mode & 0o777)!==0o755)throw new Error('app binary mode '+app.mode.toString(8));const sandbox=data.find(x=>x.name===INSTALL_DIR+'/chrome-sandbox');if((sandbox.mode & 0o7777)!==0o4755)throw new Error('chrome-sandbox mode '+sandbox.mode.toString(8));const launcher=data.find(x=>x.name===BIN_PATH);if((launcher.mode & 0o777)!==0o755)throw new Error('launcher mode '+launcher.mode.toString(8));if(!launcher.content.toString('utf8').includes('exec /usr/share/nexhigh-fork/nexhigh-fork'))throw new Error('launcher target wrong');
  const desktop=data.find(x=>x.name===DESKTOP_PATH).content.toString('utf8');for(const req of ['[Desktop Entry]','Name=NexHigh Fork','Exec=nexhigh-fork','Icon=nexhigh-fork','Type=Application','StartupWMClass=nexhigh-fork'])if(!desktop.includes(req))throw new Error('desktop field missing '+req);
  return {ok:true,file,package:PACKAGE_NAME,version:VERSION,architecture:ARCH,arMembers:names,controlFields:requiredFields,dataEntries:data.length,launcher:BIN_PATH,appRoot:INSTALL_DIR,icon:ICON_PATH,chromeSandboxMode:'4755',postinst:true};
}

function parseArgs(argv){let verify=null;let sourceDir=DEFAULT_INPUT;let outputDir=DEFAULT_OUTPUT_DIR;let name=PRIMARY_NAME;let aliasName=ALIAS_NAME;for(let i=0;i<argv.length;i++){const a=argv[i];if(a==='--verify')verify=argv[++i];else if(a==='--source'||a==='--input')sourceDir=argv[++i];else if(a==='--output-dir')outputDir=argv[++i];else if(a==='--output'){const p=path.resolve(argv[++i]);outputDir=path.dirname(p);name=path.basename(p);}else if(a==='--no-alias')aliasName=null;else if(a==='--help'||a==='-h'){console.log('usage: node scripts/make-deb.js [--source linux-unpacked] [--output-dir dir] [--output file.deb] [--no-alias]\n       node scripts/make-deb.js --verify file.deb');return {help:true};}}return {verify,sourceDir,outputDir,name,aliasName};}
function main(){const opts=parseArgs(process.argv.slice(2));if(opts.help)return;if(opts.verify){console.log(JSON.stringify(verifyDeb(opts.verify),null,2));return;}const result=makeDeb(opts);console.log('pure-Node Debian package written');console.log(result.primary);if(result.alias)console.log(result.alias);const verification=verifyDeb(result.primary);if(result.alias){const aliasVerification=verifyDeb(result.alias);if(!aliasVerification.ok)throw new Error('alias verification failed');}console.log(JSON.stringify({...verification,alias:result.alias,bytes:result.bytes},null,2));}
if(require.main===module)main();
module.exports={makeDeb,verifyDeb,readAr,readTar,readTarGzip,arArchive,tarFile,tarDir,tarSymlink,makeTar,gzip,CONSTANTS:{PACKAGE_NAME,VERSION,ARCH,INSTALL_DIR,BIN_PATH,DESKTOP_PATH,ICON_PATH,DEPENDS,PRIMARY_NAME,ALIAS_NAME}};
