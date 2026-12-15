#!/usr/bin/env node
/* ============================================================
 * Nx Nexus Embed — stream real Nexus Electron renderer into NexHigh.
 *
 * Localhost only + Bearer token + explicit launch from NexHigh.
 * No arbitrary evaluation endpoint. No hidden process. No cloud.
 * Requires Nexus bundled app OR explicit NEXUS_SOURCE_DIR checkout.
 * Requires Nexus `lockCommandLine` to permit embedding. Nexus currently
 * needs NEXUS_E2E=1 / patched NEXUS_EMBED=1 + signed patched build.
 * ============================================================ */
'use strict';
const http=require('http');const path=require('path');const fs=require('fs');const {spawn}=require('child_process');const crypto=require('crypto');

const SERVER_PORT=4724,CDP_PORT=4723;
const TOKEN=process.argv[2]||'nexus-token';
const FORK_ROOT=path.join(__dirname,'..');
const CDP='http://127.0.0.1:'+CDP_PORT;
let chromium;try{chromium=require('playwright-core').chromium;}catch(e){}
if(!chromium){
  // Reuse Nexus's bundled Playwright dependency if NEXUS_SOURCE_DIR is set.
  const source=process.env.NEXUS_SOURCE_DIR||'E:/Downloads/SaaS projects/nexus-browser';
  try{chromium=require(path.join(source,'node_modules','playwright-core')).chromium;}catch(e){}
}
if(!chromium){console.error('[nx-nexus-embed] playwright-core not found; install Nexus dependencies or set NEXUS_SOURCE_DIR.');process.exit(1);}

let child=null,browser=null,page=null,frame=Buffer.alloc(0),frameBusy=false,lastFrame=0,captureSeq=0,lastCaptureError='';
let currentUrl='nexus://newtab/',currentTitle='Nexus';
let viewW=1024,viewH=640;
let lastError='';

function send(res,code,obj){res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(obj));}
function safeUrl(u){u=String(u||'').trim();if(!u)return 'nexus://newtab/';if(/^https?:\/\//i.test(u)||/^nexus:\/\//i.test(u)||/^about:/i.test(u))return u;return 'https://'+u;}
async function findRenderer(){
  if(!browser){browser=await chromium.connectOverCDP(CDP);}
  const pages=[];browser.contexts().forEach(c=>c.pages().forEach(p=>pages.push(p)));
  const found=pages.find(p=>p.url().includes('dist/renderer/index.html'))||pages.find(p=>p.url().startsWith('nexus://newtab'))||pages.find(p=>p.url().startsWith('file://')&&p.url().includes('renderer'))||pages[0]||null;
  return found;
}
async function nexus(){if(!page)page=await findRenderer();if(!page)throw new Error('Nexus renderer page not found');return page;}
async function nexusEval(fn,arg){const p=await nexus();return p.evaluate(fn,arg);}

function launchNexus(){
  if(child&&child.pid)return;if(page||browser){} // attached externally is allowed
  const source=process.env.NEXUS_SOURCE_DIR||'';
  const packaged=path.join(FORK_ROOT,'browser','nexus',process.platform==='win32'?'Nexus.exe':'nexus');
  const packagedLinux=path.join(FORK_ROOT,'browser','nexus','linux-x64',process.platform==='win32'?'nexus':'nexus');
  let exe=null,args=[],cwd=FORK_ROOT,env={...process.env,NEXUS_E2E:'1',NEXUS_EMBED:'1'};
  // Explicit source checkout wins. Packaged unsigned apps may be blocked by OS policy.
  if(source){
    const root=path.resolve(source);const electron=process.platform==='win32'
      ?path.join(root,'node_modules','electron','dist','electron.exe'):path.join(root,'node_modules','electron','dist','electron');
    const main=path.join(root,'dist','main','index.cjs');if(!fs.existsSync(electron)||!fs.existsSync(main))throw new Error('NEXUS_SOURCE_DIR does not contain built Electron + dist/main');exe=electron;args=[main,'--remote-debugging-port='+CDP_PORT];cwd=root;
  }else if(process.platform==='win32'&&fs.existsSync(packaged)){exe=packaged;args=['--remote-debugging-port='+CDP_PORT];cwd=path.dirname(exe);}
  else if(fs.existsSync(packagedLinux)){exe=packagedLinux;args=['--remote-debugging-port='+CDP_PORT];cwd=path.dirname(exe);}
  else throw new Error('No Nexus bundle found. Provide browser/nexus/Nexus.exe or NEXUS_SOURCE_DIR with built Nexus.');
  child=spawn(exe,args,{shell:false,cwd,env,detached:false,stdio:'ignore',windowsHide:false});child.on('error',e=>{lastError=e.message;});child.on('exit',()=>{child=null;});
}
async function connectCDPOnly(){if(!browser)browser=await chromium.connectOverCDP(CDP);}
async function waitForRenderer(timeoutMs){const t0=Date.now();let last='';while(Date.now()-t0<(timeoutMs||15000)){try{const p=await findRenderer();if(p)return p;}catch(e){last=e.message||String(e);}await new Promise(r=>setTimeout(r,250));}throw new Error('Nexus renderer not reachable over CDP. Check remote-debugging-port + NEXUS_E2E/NEXUS_EMBED + patched signed Nexus. '+last);}

async function start(opts){
  opts=opts||{};viewW=Math.max(320,Math.min(1920,+opts.width||1024));viewH=Math.max(240,Math.min(1200,+opts.height||640));
  try{await connectCDPOnly();page=await findRenderer();}catch(e){launchNexus();page=await waitForRenderer(15000);}
  if(!page)page=await waitForRenderer(5000);await page.setViewportSize({width:viewW,height:viewH});await page.bringToFront().catch(()=>{});currentTitle=await page.title().catch(()=> 'Nexus');currentUrl=page.url()||currentUrl;
  if(opts.url&&opts.url!=='nexus://newtab/'&&opts.url!=='about:blank')await navigate(safeUrl(opts.url));return {ok:true,url:currentUrl,title:currentTitle};
}
async function navigate(url){
  const p=await nexus();let target=safeUrl(url);let result=await p.evaluate(async(u)=>{
    const N=window.nexus;if(!N||!N.tabs)return {ok:false,error:'Nexus tabs API unavailable'};const list=await N.tabs.list({});const active=(list||[]).find(t=>t.state==='active')||(list||[])[0];
    if(active&&active.id){await N.tabs.navigate({tabId:active.id,url:u});}else if(active&&active.tabId){await N.tabs.navigate({tabId:active.tabId,url:u});}else{await N.tabs.create({url:u});}return {ok:true,url:u};
  },target);currentUrl=target;return result;
}
async function activeTab(){return await nexusEval(async()=>{const N=window.nexus;const list=await N.tabs.list({});return (list||[]).find(t=>t.state==='active')||(list||[])[0]||null;});}
async function tabAction(action){const p=await nexus();return await p.evaluate(async(action)=>{const N=window.nexus;const list=await N.tabs.list({});const a=(list||[]).find(t=>t.state==='active')||(list||[])[0];if(!a)return {ok:false,error:'no active Nexus tab'};const id=a.id||a.tabId||'';const input={tabId:id};if(action==='back')await N.tabs.goBack(input);else if(action==='forward')await N.tabs.goForward(input);else if(action==='reload')await N.tabs.reload(input);else if(action==='close')await N.tabs.close(input);return {ok:true};},action);}

async function input(ev){
  const p=await nexus();const t=ev.type;
  if(t==='mouse'){const x=+ev.x||0,y=+ev.y||0;if(ev.action==='move')await p.mouse.move(x,y);else if(ev.action==='down'){await p.mouse.move(x,y);await p.mouse.down({button:ev.button||'left'});}else if(ev.action==='up')await p.mouse.up({button:ev.button||'left'});else if(ev.action==='click')await p.mouse.click(x,y,{button:ev.button||'left'});else if(ev.action==='dblclick')await p.mouse.dblclick(x,y,{button:ev.button||'left'});else if(ev.action==='wheel')await p.mouse.wheel(+ev.dx||0,+ev.dy||0);}
  else if(t==='key'){const key=ev.key;if(ev.action==='type')await p.keyboard.type(ev.text||'');else if(ev.action==='press')await p.keyboard.press(key);else if(ev.action==='down')await p.keyboard.down(key);else if(ev.action==='up')await p.keyboard.up(key);}
  else if(t==='scroll')await p.mouse.wheel(+ev.dx||0,+ev.dy||0);return {ok:true};
}
async function capture(){
  if(!page&&!browser){frame=Buffer.alloc(0);lastCaptureError='Nexus not running';return frame;}if(frameBusy)return frame;frameBusy=true;const token=captureSeq;
  try{const p=await nexus();const shot=await p.screenshot({type:'jpeg',quality:75,timeout:8000,animations:'disabled'});if(token===captureSeq){frame=shot;lastFrame=Date.now();lastCaptureError='';currentTitle=await p.title().catch(()=>currentTitle);currentUrl=p.url()||currentUrl;}}catch(e){if(token===captureSeq)lastCaptureError=e.message||String(e);}if(token===captureSeq)frameBusy=false;return frame;
}
async function status(){let ns=[];let addons=[];let ai=null;let tabs=[];let vpn=null;try{const p=await nexus();ns=await p.evaluate(()=>Object.keys(window.nexus||{}));addons=await p.evaluate(async()=>{try{return await window.nexus.addons.list({});}catch(e){return [];}});ai=await p.evaluate(async()=>{try{return await window.nexus.ai.status({});}catch(e){return null;}});tabs=await p.evaluate(async()=>{try{return await window.nexus.tabs.list({});}catch(e){return [];}});vpn=await p.evaluate(async()=>{try{return await window.nexus.vpn.status({});}catch(e){return null;}});}catch(e){lastError=e.message||String(e);}return {ok:!!page,nexus:ns.length,namespaces:ns,tabs,addons,ai,vpn,url:currentUrl,title:currentTitle,width:viewW,height:viewH,lastFrame,lastCaptureError,lastError};}
async function stop(){captureSeq++;frameBusy=false;if(browser){await browser.close().catch(()=>{});browser=null;page=null;}if(child){try{child.kill();}catch(e){}child=null;}frame=Buffer.alloc(0);return {ok:true};}

async function readBody(req){
  return await new Promise((resolve,reject)=>{let body='',tooLarge=false;req.on('data',d=>{if(tooLarge)return;if(Buffer.byteLength(body)+d.length>65536){tooLarge=true;body='';return;}body+=d.toString();});req.on('end',()=>{if(tooLarge){reject(new Error('request body too large'));return;}resolve(body);});req.on('error',reject);});
}
async function getTabs(){return await nexusEval(async()=>await window.nexus.tabs.list({}));}
async function getAddons(){return await nexusEval(async()=>await window.nexus.addons.list({}));}
async function getAI(){return await nexusEval(async()=>await window.nexus.ai.status({}));}
async function getVPN(){return await nexusEval(async()=>{try{return await window.nexus.vpn.status({});}catch(e){return {error:e.message};}});}

const server=http.createServer(async(req,res)=>{
  const origin=req.headers.origin||'';if(origin&&(origin.startsWith('http://localhost:')||origin.startsWith('http://127.0.0.1:')))res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin');res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization');res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS');
  if(req.method==='OPTIONS'){res.writeHead(204);return res.end();}
  const url=new URL(req.url,'http://127.0.0.1');const p=url.pathname;
  if(p==='/ping')return send(res,200,{ok:true,service:'Nexus Embedded',tokenRequired:true});
  const auth=(req.headers.authorization||'')==='Bearer '+TOKEN;if(!auth)return send(res,401,{ok:false,error:'invalid or missing token'});
  try{
    if(req.method==='GET'){
      if(p==='/state')return send(res,200,{ok:true,running:!!page,url:currentUrl,title:currentTitle,width:viewW,height:viewH,lastFrame,lastCaptureError});
      if(p==='/frame'){const f=await capture();if(!f.length){res.writeHead(204);return res.end();}res.writeHead(200,{'Content-Type':'image/jpeg','Cache-Control':'no-store'});return res.end(f);}
      if(p==='/status')return send(res,200,await status());
      if(p==='/tabs')return send(res,200,{ok:true,tabs:await getTabs()});
      if(p==='/addons')return send(res,200,{ok:true,addons:await getAddons()});
      if(p==='/ai-status')return send(res,200,{ok:true,ai:await getAI()});
      if(p==='/vpn-status')return send(res,200,{ok:true,vpn:await getVPN()});
      return send(res,404,{ok:false,error:'not found'});
    }
    let raw='';try{raw=await readBody(req);}catch(e){if(e.message==='request body too large')return send(res,413,{ok:false,error:e.message});throw e;}const j=raw?JSON.parse(raw):{};
    if(p==='/start')return send(res,200,await start(j));
    if(p==='/navigate')return send(res,200,await navigate(j.url||'nexus://newtab/'));
    if(p==='/input')return send(res,200,await input(j));
    if(p==='/back')return send(res,200,await tabAction('back'));
    if(p==='/forward')return send(res,200,await tabAction('forward'));
    if(p==='/reload')return send(res,200,await tabAction('reload'));
    if(p==='/stop')return send(res,200,await stop());
    if(p==='/new-tab'){const r=await nexusEval(async()=>{await window.nexus.tabs.create({url:'nexus://newtab/'});return {ok:true};});return send(res,200,r);}
    if(p==='/tabs')return send(res,200,{ok:true,tabs:await getTabs()});
    return send(res,404,{ok:false,error:'not found'});
  }catch(e){send(res,500,{ok:false,error:e.message||String(e)});}
});
server.listen(SERVER_PORT,'127.0.0.1',()=>{console.log('[nx-nexus-embed] Nexus embedded engine on http://127.0.0.1:'+SERVER_PORT);console.log('[nx-nexus-embed] Token: '+TOKEN);console.log('[nx-nexus-embed] Requires patched signed Nexus + explicit approval.');});
