#!/usr/bin/env node
/* ============================================================
 * NexHigh host-side persistence helper (OPTIONAL, never automatic)
 *
 * The browser shim cannot detect USB eject or wipe a disk. This helper
 * is a separate, operator-run utility. It NEVER runs on its own, NEVER
 * touches a whole drive, and NEVER deletes anything outside a named
 * NexHigh profile directory.
 *
 * Usage:
 *   node scripts/nx-persist.js list   <dir>
 *   node scripts/nx-persist.js export <profileFile> <destDir>
 *   node scripts/nx-persist.js reset  <profileDir> --confirm CLEAR-PROFILE
 * ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');

function fail(msg){ console.error('REFUSED: ' + msg); process.exit(1); }
function isRootLike(p){
  const a = path.resolve(p);
  if(a === path.parse(a).root) return true;
  // Windows drive root like C:\
  if(/^[A-Za-z]:\\?$/.test(a)) return true;
  return false;
}
function ensureScoped(dir){
  if(isRootLike(dir)) fail('refusing to operate on a drive root: ' + dir);
  if(!dir || dir.length < 4) fail('path too short / ambiguous: ' + dir);
}

const [cmd, a, b, c] = process.argv.slice(2);
if(!cmd || !['list','export','reset'].includes(cmd)){
  console.log('NexHigh persistence helper — explicit operator action only.');
  console.log('  node scripts/nx-persist.js list   <dir>');
  console.log('  node scripts/nx-persist.js export <profileFile> <destDir>');
  console.log('  node scripts/nx-persist.js reset  <profileDir> --confirm CLEAR-PROFILE');
  process.exit(0);
}

if(cmd === 'list'){
  ensureScoped(a || '');
  if(!fs.existsSync(a)) fail('directory does not exist: ' + a);
  const items = fs.readdirSync(a, { withFileTypes:true });
  console.log('Contents of ' + path.resolve(a) + ':');
  items.forEach(i => console.log('  ' + (i.isDirectory()?'[dir]  ':'[file] ') + i.name));
}

if(cmd === 'export'){
  ensureScoped(b || '');
  const src = path.resolve(a || '');
  const dstDir = path.resolve(b || '');
  if(!fs.existsSync(src)) fail('profile file not found: ' + src);
  if(!fs.existsSync(dstDir)) fail('destination directory does not exist: ' + dstDir);
  const dest = path.join(dstDir, 'nexhigh-profile.nxhprofile');
  fs.copyFileSync(src, dest);
  console.log('Copied profile to ' + dest + ' (' + fs.statSync(dest).size + ' bytes).');
  console.log('You can now eject the drive normally. Nothing was uploaded.');
}

if(cmd === 'reset'){
  const target = path.resolve(a || '');
  ensureScoped(target);
  if(b !== '--confirm' || c !== 'CLEAR-PROFILE')
    fail('reset requires exactly: reset <profileDir> --confirm CLEAR-PROFILE');
  if(!fs.existsSync(target)) fail('profile directory does not exist: ' + target);
  const base = path.basename(target).toLowerCase();
  if(!base.includes('nexhigh') && !base.includes('profile'))
    fail('refusing: target name must contain "nexhigh" or "profile" — got: ' + base);
  // final safety: only remove files directly inside this named directory
  const entries = fs.readdirSync(target, { withFileTypes:true });
  let removed = 0;
  entries.forEach(e => {
    const p = path.join(target, e.name);
    if(e.isDirectory()) return; // never recurse into unknown subdirectories
    if(!/\.nxhprofile$|\.json$|\.txt$/.test(e.name)) return;
    fs.unlinkSync(p); removed++;
  });
  console.log('Removed ' + removed + ' recognised profile file(s) from ' + target + '.');
  console.log('The directory itself and all other files were left untouched.');
}
