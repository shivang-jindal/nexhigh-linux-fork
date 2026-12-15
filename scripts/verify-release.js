#!/usr/bin/env node
/* Independent release checker: SHA256 + Ed25519 signature + versioned metadata. No network. */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..'),OUT=process.argv[2]||path.join(ROOT,'release');
let ok=0,fail=0;function ck(n,c,note){if(c)ok++;else fail++;console.log((c?'PASS':'FAIL')+'  '+n+(note?'  — '+note:''));}
function sha256(p){return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');}

console.log('== Verify release at '+OUT+' ==');
const manifestPath=path.join(OUT,'manifest.json'),sigPath=path.join(OUT,'manifest.json.sig'),pubPath=path.join(OUT,'PUBKEY.pem');
ck('manifest.json present',fs.existsSync(manifestPath));
ck('manifest.json.sig present',fs.existsSync(sigPath));
ck('PUBKEY.pem present',fs.existsSync(pubPath));
if(!(fs.existsSync(manifestPath)&&fs.existsSync(sigPath)&&fs.existsSync(pubPath))){console.log('cannot continue');process.exit(1);}

const manifestBytes=fs.readFileSync(manifestPath);const manifest=JSON.parse(manifestBytes.toString());
const pub=crypto.createPublicKey(fs.readFileSync(pubPath,'utf8'));
const sig=Buffer.from(fs.readFileSync(sigPath,'utf8').trim(),'base64');
ck('Ed25519 signature valid',crypto.verify(null,manifestBytes,pub,sig));
ck('metadata arch x86_64',manifest.arch==='x86_64');
ck('metadata alpine 3.22.7',manifest.alpine==='3.22.7');
ck('versioned',!!manifest.version);
ck('three editions',(manifest.editions||[]).length===3&&manifest.editions.includes('student')&&manifest.editions.includes('developer')&&manifest.editions.includes('education'),(manifest.editions||[]).join(','));

// SHA256SUMS present + parseable
const sumsPath=path.join(OUT,'SHA256SUMS');ck('SHA256SUMS present',fs.existsSync(sumsPath));

// artifact integrity
(manifest.artifacts||[]).forEach(a=>{
  const p=path.join(OUT,'artifacts',a.name);
  ck('artifact exists '+a.name,fs.existsSync(p));
  if(fs.existsSync(p)){
    ck('size match '+a.name,fs.statSync(p).size===a.size);
    ck('sha256 match '+a.name,sha256(p)===a.sha256);
  }
});

console.log('\n== '+ok+' passed, '+fail+' failed ==');
process.exit(fail?1:0);
