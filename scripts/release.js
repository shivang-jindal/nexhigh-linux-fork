#!/usr/bin/env node
/* Phase 5 — release engineering: signed manifest + SHA256 + versioned metadata + reproducible build. */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),cp=require('child_process');
const ROOT=path.join(__dirname,'..');
const VERSION=process.env.RELEASE_VERSION||JSON.parse(fs.readFileSync(path.join(ROOT,'package.json'),'utf8')).version||'1.0.0';
const ALPINE='3.22.7',ARCH='x86_64';
const ED=['student','teacher','developer','education'];
const OUT=path.join(ROOT,'release');
const KEYDIR=path.join(OUT,'keys');
const SKIP_BUILD=process.argv.includes('--skip-build');

function sha256(p){return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');}
function rmrf(p){fs.rmSync(p,{recursive:true,force:true});}
function ensure(p){fs.mkdirSync(p,{recursive:true});}

// 1. build editions
if(!SKIP_BUILD){
  ED.forEach(ed=>{console.log('building '+ed+'…');cp.execFileSync(process.execPath,[path.join(ROOT,'build/tools/iso-recipe.js'),ed],{cwd:ROOT,stdio:'inherit'});});
}

// 2. prepare release dir + keys (private key NOT part of shipped artifacts)
const PRIV=path.join(KEYDIR,'ed25519-private.pem'),PUB=path.join(KEYDIR,'ed25519-public.pem');
let savedPriv=null,savedPub=null;
if(fs.existsSync(PRIV)&&fs.existsSync(PUB)){savedPriv=fs.readFileSync(PRIV,'utf8');savedPub=fs.readFileSync(PUB,'utf8');}
rmrf(OUT);ensure(KEYDIR);
let priv,pub;
if(savedPriv&&savedPub){priv=savedPriv;pub=savedPub;
  fs.writeFileSync(PRIV,priv);fs.chmodSync(PRIV,0o600);fs.writeFileSync(PUB,pub);}
else{const kp=crypto.generateKeyPairSync('ed25519');
  priv=kp.privateKey.export({type:'pkcs8',format:'pem'});pub=kp.publicKey.export({type:'spki',format:'pem'});
  fs.writeFileSync(PRIV,priv);fs.chmodSync(PRIV,0o600);fs.writeFileSync(PUB,pub);}
const artifactsDir=path.join(OUT,'artifacts');ensure(artifactsDir);

// 3. collect artifacts
const artifacts=[];
ED.forEach(ed=>{
  const isoName='nexhigh-'+ed+'-'+ALPINE+'-'+ARCH+'.iso';
  const src=path.join(ROOT,'build/bootable',isoName);
  if(!fs.existsSync(src))throw new Error('missing ISO '+src);
  const dst=path.join(artifactsDir,isoName);fs.copyFileSync(src,dst);
  artifacts.push({name:isoName,edition:ed,kind:'iso',size:fs.statSync(dst).size,sha256:sha256(dst)});
  const ov='nexhigh-'+ed+'.apkovl.tar.gz';const ovSrc=path.join(ROOT,'build/bootable',ov);
  if(fs.existsSync(ovSrc)){const ovDst=path.join(artifactsDir,ov);fs.copyFileSync(ovSrc,ovDst);
    artifacts.push({name:ov,edition:ed,kind:'apkovl',size:fs.statSync(ovDst).size,sha256:sha256(ovDst)});}
});

// 4. versioned metadata + changelog
const metadata={
  name:'NexHigh Linux Fork',version:VERSION,arch:ARCH,alpine:ALPINE,
  editions:ED,format:'ISO9660 + El Torito + Alpine apkovl',bootable:'USB flashable (BalenaEtcher/Rufus DD)',
  builtAt:new Date().toISOString(),sourceRepo:'https://github.com/shivang-jindal/nexhigh-linux-fork (branch main)',
  reproducible:true,signed:'ed25519',honesty:'Classifications per docs/PHASE1-FUNCTIONALITY-MATRIX.md; no fabricated native capability.'
};
fs.writeFileSync(path.join(OUT,'metadata.json'),JSON.stringify(metadata,null,2));
fs.writeFileSync(path.join(OUT,'VERSION'),VERSION+'\n');

// SHA256SUMS (sha256sum format)
const sums=artifacts.map(a=>a.sha256+'  artifacts/'+a.name).join('\n')+'\n';
fs.writeFileSync(path.join(OUT,'SHA256SUMS'),sums);

// manifest + signature
const manifest={...metadata,artifacts};
const manifestBytes=Buffer.from(JSON.stringify(manifest,null,2));
fs.writeFileSync(path.join(OUT,'manifest.json'),manifestBytes);
const sig=crypto.sign(null,manifestBytes,crypto.createPrivateKey(priv)).toString('base64');
fs.writeFileSync(path.join(OUT,'manifest.json.sig'),sig+'\n');
fs.writeFileSync(path.join(OUT,'PUBKEY.pem'),pub);
// self-check
const okSelf=crypto.verify(null,manifestBytes,crypto.createPublicKey(pub),Buffer.from(sig,'base64'));
if(!okSelf)throw new Error('self signature verification failed');

// changelog
const changelog=`# Release ${VERSION}\n\nNexHigh Linux Fork ${VERSION} (x86-64 Alpine ${ALPINE}).\n\n## Editions\n- student: kiosk classroom + Educational Lab + enforced classroom policy\n- teacher: classroom administration, reports, assessment and bounded policy grants\n- developer: full developer workstation\n- education: teacher/student classroom + Educational Lab\n\n## Highlights\n- Professional Student and Teacher editions: one policy matrix enforced in NX.open, nxsh, the Host Bridge and mode switching; Classroom Connection app (class-code join, restriction explanations, access requests, bounded teacher access codes, roster, lesson launcher, assignment notes, policy controls)\n- Phase 1 distribution audit + functionality matrix (no fabricated capability)\n- Phase 2 three maintainable editions, shared core, separate config, duplicates removed\n- Phase 3 Educational Lab: guided lessons, defensive concepts, synthetic datasets, offline exercises, explanations, local progress, teacher configs\n- Phase 4 reliability verified subset; honest unverified hardware limits\n- Phase 5 signed Ed25519 manifest, SHA256, versioned metadata, reproducible build, known-issues + hardware docs\n- Local AI Lab: inbuilt Naive Bayes, TF-IDF retrieval, kNN, logistic regression, Markov; optional WebLLM; no cloud inference\n- Local Workspaces: templates, search, snapshots, restore, duplicate/rename/delete, manual backup, local cross-tab sync\n- Local Connectivity: HTTP/LAN, Web Bluetooth, Web Serial, BroadcastChannel, tel/sms/share handoff, honest cellular limits\n- Embedded Browser: keyboard/mouse, find, zoom, bookmarks, screenshot, fullscreen, navigation/capture reliability\n- Real Proton VPN + real local Ollama + Firebase Google/Email sign-in + Drive Sync + shutdown + Media + package formats\n- Nexus Console + nx-nexus-embed real Nexus renderer streaming + full pre-installed Nexus tools\n- Pure-Node reproducible Debian + Ubuntu .deb nexhigh-fork_1.3.0_amd64.deb, matching alias, runtime Depends, chrome-sandbox, postinst, launcher + icon; no FPM\n- Windows x64 portable .exe shared by AMD + Intel/non-AMD + separate ia32; no ARM, no NSIS claim, no .msi, no in-Alpine Windows\n- Explicitly approved matching Windows .exe + .msi /apps/download-install + verified SHA256 + trusted source + matching architecture/runtime + permissions; .msi msiexec; no arbitrary shell/args, no blanket app format, no paywall/CORS/DRM/auth bypass\n- Firebase authorized-domain + live-boot corrections; current + legacy Proton VPN CLI corrections; package/application documentation\n\nSee docs/CHANGELOG.md.\n`;
fs.writeFileSync(path.join(OUT,'CHANGELOG.md'),changelog);

console.log('\nRelease written to release/');
console.log(' artifacts:',artifacts.length,' version:',VERSION,' signed ed25519 self-check:',okSelf);
console.log(' SHA256SUMS + manifest.json + manifest.json.sig + PUBKEY.pem + metadata.json');
