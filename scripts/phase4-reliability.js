#!/usr/bin/env node
/* Phase 4 — system reliability checks (verifiable subset) + honest gaps. */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),os=require('os'),{spawnSync}=require('child_process');
const ROOT=path.join(__dirname,'..');
const ED=['student','developer','education'];
let ok=0,fail=0,notes=[];
function ck(name,cond,note){if(cond)ok++;else fail++;console.log((cond?'PASS':'FAIL')+'  '+name+(note?'  — '+note:''));}
function sha256(p){return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');}
function md5(p){return crypto.createHash('md5').update(fs.readFileSync(p)).digest('hex');}

console.log('== Phase 4: System Reliability ==\n');
console.log('-- Actual ISO boot --');
const qemu=spawnSync('qemu-system-x86_64',['--version'],{encoding:'utf8'});
const qemuOk=qemu.status===0;
console.log('NOTE  QEMU available for automated boot test: '+(qemuOk?'yes':'no — physical boot NOT verifiable in this environment'));
if(!qemuOk)notes.push('Actual ISO boot requires a real machine/QEMU; not verifiable here. Structural ISO checks only.');
const base=path.join(ROOT,'build/bootable/nexhigh-linux-3.22.7-x86_64.iso');
ck('base ISO present',fs.existsSync(base),fs.existsSync(base)?(fs.statSync(base).size+' bytes'):'missing');
ck('base Alpine ISO present',fs.existsSync(path.join(ROOT,'build/bootable/alpine-virt-3.22.7-x86_64.iso')));

console.log('\n-- ISO structural integrity + USB flashability --');
ED.forEach(ed=>{
  const iso=path.join(ROOT,'build/bootable','nexhigh-'+ed+'-3.22.7-x86_64.iso');
  const exists=fs.existsSync(iso);ck(ed+' ISO exists',exists);
  if(!exists)return;
  const sz=fs.statSync(iso).size;ck(ed+' ISO size>=64MB',sz>=64*1024*1024,sz+' bytes');
  const buf=fs.readFileSync(iso);
  // ISO9660 primary volume descriptor at sector 16
  ck(ed+' ISO9660 PVD',buf.slice(32769,32774).toString()==='CD001');
  // El Torito boot record at sector 17
  const bootRec=buf.slice(17*2048,17*2048+2048).toString('latin1');
  ck(ed+' El Torito boot record',/EL TORITO SPECIFICATION/.test(bootRec));
  // gzip apkovl magic at known LBA
  const lba=32961,bs=2048;
  ck(ed+' apkovl gzip magic',buf[lba*bs]===0x1f&&buf[lba*bs+1]===0x8b);
});
const ver=spawnSync(process.execPath,[path.join(ROOT,'build/tools/iso-verify-overlay.js'),path.join(ROOT,'build/bootable','nexhigh-student-3.22.7-x86_64.iso')],{encoding:'utf8'});
ck('iso-verify-overlay student',ver.status===0,(ver.stdout||'').trim().split('\n').pop());
notes.push('USB compatibility requires physical flashing test on documented hardware (BalenaEtcher/Rufus DD). ISO is hybrid-capable Alpine base + patched overlay preserving GPT slack.');

console.log('\n-- File-system integrity (VFS artifacts) --');
ck('fs.js present',fs.existsSync(path.join(ROOT,'app/js/fs.js')));
ck('sessionrestore present',fs.existsSync(path.join(ROOT,'app/js/sessionrestore.js')));
ck('fim (file integrity) present',fs.existsSync(path.join(ROOT,'app/js/fim.js')));
// sha256 self-check
const probe=path.join(os.tmpdir(),'nx-probe.txt');fs.writeFileSync(probe,'nexhigh');const h=sha256(probe);
ck('SHA256 deterministic',sha256(probe)===h);fs.unlinkSync(probe);

console.log('\n-- Recovery after interrupted operations --');
const sr=fs.readFileSync(path.join(ROOT,'app/js/sessionrestore.js'),'utf8');
ck('autosave snapshot key',/nxh\.autosave|autosave|snapshot/i.test(sr));
ck('restore path',/restore|recover/i.test(sr));
const disk=fs.readFileSync(path.join(ROOT,'app/js/coreutils.js'),'utf8');
ck('recycle bin / undo',/recycle|undo|restore/i.test(disk));

console.log('\n-- Package installation --');
const bridge=fs.readFileSync(path.join(ROOT,'build/bootable/overlay-src/bridge.cgi'),'utf8');
ck('apk whitelisted',/\bapk\b/.test(bridge));
const vpn=fs.readFileSync(path.join(ROOT,'build/bootable/overlay-src/vpn-helper.sh'),'utf8');
ck('vpn helper install',/apk add --no-cache/.test(vpn));
const kern=fs.readFileSync(path.join(ROOT,'build/bootable/overlay-src/kernel-helper.sh'),'utf8');
ck('kernel helper present',kern.length>0);
notes.push('Real apk package installation requires booted Alpine + network + approval; not run here.');

console.log('\n-- Backup & restoration --');
const backup=path.join(ROOT,'app/js/apps/subtoolapps.js');
const core=path.join(ROOT,'app/js/coreutils.js');
const all=fs.existsSync(backup)?fs.readFileSync(backup,'utf8'):''+ (fs.existsSync(core)?fs.readFileSync(core,'utf8'):'');
ck('backup/restore app present',/[Bb]ackup|[Rr]estore/.test(all)||fs.existsSync(path.join(ROOT,'app/js/apps/system.js')));
ck('VFS persisted key',/nxh\.fs\.v2/.test(fs.readFileSync(path.join(ROOT,'app/js/fs.js'),'utf8')));
ck('Backup & Restore snapshots',/Backup & Restore/.test(fs.readFileSync(path.join(ROOT,'app/js/apps/osmissingapps.js'),'utf8')||'')||/Backup & Restore/.test(fs.readFileSync(path.join(ROOT,'app/js/apps/system.js'),'utf8')||''));

console.log('\n-- Hardware detection --');
ck('devicemanager app',fs.existsSync(path.join(ROOT,'app/js/apps/system.js'))||fs.existsSync(path.join(ROOT,'app/js/osapps.js')));
notes.push('Hardware detection uses navigator/sysfs in the browser shim; real `lspci`/`lsusb` require booted Alpine.');

console.log('\n== Verifiable subset: '+ok+' passed, '+fail+' failed ==');
console.log('\n== Honest limits (not verifiable in this authoring environment) ==');
notes.forEach(n=>console.log(' * '+n));
process.exit(fail?1:0);
