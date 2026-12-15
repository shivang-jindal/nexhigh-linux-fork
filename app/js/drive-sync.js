/* ============================================================
 * Drive Sync — user-chosen local folder/drive persistence.
 *
 * Uses File System Access API in supported Chromium browsers.
 * Explicit opt-in. No cloud, no telemetry, no hidden dispatch.
 * Sync = copy a NexHigh profile JSON file to/from a folder or
 * mounted drive you choose. It does NOT wipe/format/eject a drive.
 * ============================================================ */
(() => {
  const NX=window.NX;
  const KEY='nxh.driveSync.v1';
  const FILE='nexhigh-profile.nxhprofile';
  const BACKUP_PREFIX='nexhigh-profile-';
  const DB='nxh-drive-sync',STORE='handles',HANDLE_KEY='directory';
  const DEF={enabled:false,auto:false,onShutdown:true,backup:true,lastSync:'',lastRestore:'',lastError:'',lastFile:'',syncs:0};
  let cfg;try{cfg=Object.assign({},DEF,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){cfg=Object.assign({},DEF);}
  let handle=null,timer=null,syncing=false;
  function save(){try{localStorage.setItem(KEY,JSON.stringify(cfg));}catch(e){}}
  function state(){return Object.assign({},cfg,{supported:isSupported(),secureContext:!!window.isSecureContext,hasHandle:!!handle,syncing,file:FILE});}
  function isSupported(){return !!(window.isSecureContext&&window.showDirectoryPicker&&window.indexedDB);}
  function msg(m,bad){if(NX.toast)NX.toast('Drive Sync',m,bad?'bad':'ok');}
  function set(k,v){cfg[k]=v;save();return state();}
  function setEnabled(v){cfg.enabled=!!v;if(!cfg.enabled)cfg.auto=false;save();arm();return state();}
  function setAuto(v){if(!cfg.enabled&&v)throw new Error('enable Drive Sync first');cfg.auto=!!v;save();arm();return state();}
  function setOnShutdown(v){cfg.onShutdown=!!v;save();return state();}
  function setBackup(v){cfg.backup=!!v;save();return state();}
  function arm(){if(timer){clearInterval(timer);timer=null;}if(cfg.enabled&&cfg.auto){timer=setInterval(()=>{void syncNow({quiet:true});},60000);}}
  function profileData(){FS.save();const out={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf('nxh.')===0){try{out[k]=localStorage.getItem(k);}catch(e){}}}return out;}
  function payload(){return {format:'nexhigh-profile',version:1,savedAt:new Date().toISOString(),data:profileData()};}
  function validProfile(j){return j&&j.format==='nexhigh-profile'&&j.data&&typeof j.data==='object'&&!Array.isArray(j.data);}

  /* IndexedDB keeps FileSystemDirectoryHandle across reload where browser permits. */
  function idb(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE);};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
  async function storedHandle(){try{const db=await idb();return await new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readonly');const req=tx.objectStore(STORE).get(HANDLE_KEY);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error);});}catch(e){return null;}}
  async function rememberHandle(h){try{const db=await idb();await new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put(h,HANDLE_KEY);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});}catch(e){}}
  async function forgetHandle(){try{const db=await idb();await new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).delete(HANDLE_KEY);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});}catch(e){}}

  async function permission(h,mode){mode=mode||'readwrite';if(!h)return false;try{const opts={mode};if(h.queryPermission&&await h.queryPermission(opts)==='granted')return true;if(h.requestPermission&&await h.requestPermission(opts)==='granted')return true;return false;}catch(e){return false;}}
  async function chooseDrive(){if(!isSupported())throw new Error('File System Access requires secure Chromium + permission; use manual Export profile instead');const h=await window.showDirectoryPicker({id:'nexhigh-drive-sync',mode:'readwrite',startIn:'usb'});handle=h;await rememberHandle(h);setEnabled(true);return state();}
  async function ensureHandle(){if(handle)return handle;const h=await storedHandle();if(h)handle=h;return handle;}
  async function disconnect(){handle=null;await forgetHandle();setEnabled(false);return state();}

  async function write(name,text){const h=await ensureHandle();if(!h)throw new Error('choose a drive/folder first');if(!await permission(h,'readwrite'))throw new Error('drive permission not granted');const f=await h.getFileHandle(name,{create:true});const w=await f.createWritable();await w.write(text);await w.close();}
  async function read(name){const h=await ensureHandle();if(!h)throw new Error('choose a drive/folder first');if(!await permission(h,'readwrite'))throw new Error('drive permission not granted');const f=await h.getFileHandle(name,{create:false});const blob=await f.getFile();return await blob.text();}

  async function syncNow(opts){
    opts=opts||{};if(syncing)return {ok:false,error:'sync already running',state:state()};if(!cfg.enabled)throw new Error('enable Drive Sync first');syncing=true;
    let result;try{
      const text=JSON.stringify(payload(),null,2);await write(FILE,text);let backupName='';
      if(cfg.backup){backupName=BACKUP_PREFIX+new Date().toISOString().replace(/[:.]/g,'-')+'.nxhprofile';await write(backupName,text);}
      cfg.lastSync=new Date().toISOString();cfg.lastError='';cfg.lastFile=FILE;cfg.syncs=(cfg.syncs||0)+1;save();if(!opts.quiet)msg('synced '+FILE+(backupName?' + backup':''));result={ok:true,file:FILE,backupName,at:cfg.lastSync};
    }catch(e){cfg.lastError=e.message||String(e);save();if(!opts.quiet)msg(cfg.lastError,true);result={ok:false,error:cfg.lastError};}finally{syncing=false;}result.state=state();return result;
  }
  async function restoreFromDrive(opts){
    opts=opts||{};try{
      const raw=await read(FILE);const j=JSON.parse(raw);if(!validProfile(j))throw new Error('invalid NexHigh profile file');
      if(!opts.confirmed){const d=await NX.decide({title:'Restore profile from drive?',icon:'download',body:'Restore matching NexHigh profile keys from '+FILE+'. Existing keys not in the file are kept. Reload follows.',lines:[{text:'Review the drive source. Profiles can contain files, settings, notes, reports and account records.',cls:'warn'}],choices:[{id:'cancel',label:'Cancel'},{id:'restore',label:'Restore + reload',primary:true}]});if(d.id!=='restore')return {ok:false,cancelled:true};}
      Object.keys(j.data).filter(k=>k.indexOf('nxh.')===0&&k!==KEY).forEach(k=>{try{localStorage.setItem(k,String(j.data[k]));}catch(e){}});FS.load();FS.save();cfg.lastRestore=new Date().toISOString();save();if(!opts.noReload)setTimeout(()=>location.reload(),500);return {ok:true,keys:Object.keys(j.data).length};
    }catch(e){cfg.lastError=e.message||String(e);save();msg(cfg.lastError,true);return {ok:false,error:cfg.lastError};}
  }
  async function createBackup(){const r=await syncNow({quiet:true});return r;}
  async function shutdownSync(){if(cfg.enabled&&cfg.onShutdown){const r=await syncNow({quiet:true});return r;}FS.save();return {ok:true,skipped:'Drive Sync disabled or onShutdown off'};}

  NX.driveSync={KEY,FILE,state,isSupported,chooseDrive,disconnect,syncNow,restoreFromDrive,createBackup,shutdownSync,setEnabled,setAuto,setOnShutdown,setBackup,profileData,payload,arm};
  // Attempt to recover a previously granted handle. Permission is requested
  // only on Sync/Restore/Shutdown user actions, not silently at page load.
  storedHandle().then(h=>{if(h)handle=h;});
  arm();
})();
