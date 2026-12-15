'use strict';
/* NexHigh portable workstation launcher for Windows + Linux.
 * Starts local services and opens the real NexHigh OS in a browser/Electron window.
 * No hidden telemetry, no auto-downloads, no cloud sync. Services are local.
 */
const {app,BrowserWindow,shell}=require('electron');
const {spawn}=require('child_process');const path=require('path');const fs=require('fs');const net=require('net');const os=require('os');

const PORT=3210;const ROOT=app.isPackaged?path.join(process.resourcesPath,'nexhigh'):path.join(__dirname,'..','..');
const URL='http://127.0.0.1:3210/?edition=developer';
let children=[];let win=null;

function run(name,script,args,env){const child=spawn(process.execPath,[path.join(ROOT,script),...(args||[])],{cwd:ROOT,env:{...process.env,...(env||{}),ELECTRON_RUN_AS_NODE:'1',NEXUS_SOURCE_DIR:process.env.NEXUS_SOURCE_DIR||''},shell:false,stdio:'ignore',windowsHide:true});child.on('error',e=>console.error(name,e.message));children.push(child);return child;}
function portFree(port){return new Promise(resolve=>{const s=net.createServer();s.once('error',()=>resolve(false));s.once('listening',()=>{s.close(()=>resolve(true));});s.listen(port,'127.0.0.1');});}
async function waitForWeb(timeoutMs){const t0=Date.now();while(Date.now()-t0<timeoutMs){try{const r=await fetch('http://127.0.0.1:3210/');if(r.ok)return true;}catch(e){}await new Promise(r=>setTimeout(r,300));}return false;}
async function startServices(){
  const rootWeb=await portFree(PORT);if(rootWeb){run('web','scripts/dev-server.js',['3210']);} // start if no existing server
  // Check if Host Bridge/Browser/Nexus ports are already in use; start only when free.
  if(await portFree(4711))run('host-bridge','scripts/nx-bridge.js',['--token','testtoken123']); // replace test token in production
  if(await portFree(4722))run('embedded-browser','scripts/nx-browser.js',['browsertoken']);
  if(await portFree(4724))run('nexus-embedded','scripts/nx-nexus-embed.js',['nexus-token']); // needs patched signed Nexus; failure is shown inside app
  await waitForWeb(15000);
}
function stopServices(){children.forEach(c=>{try{c.kill();}catch(e){}});children=[];}
function createWindow(){win=new BrowserWindow({width:1440,height:900,title:'NexHigh',backgroundColor:'#000000',webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}});void win.loadURL(URL);win.on('closed',()=>{win=null;});}
app.whenReady().then(async()=>{await startServices();createWindow();app.on('activate',()=>{if(!win)createWindow();});});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit();});
app.on('before-quit',stopServices);
void shell;void os;
