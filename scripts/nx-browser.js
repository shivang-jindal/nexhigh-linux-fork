#!/usr/bin/env node
/*
 * nx-browser.js — REAL embedded browser engine for NexHigh OS.
 *
 * Drives a genuine Chromium/Edge engine via Playwright (CDP under the hood).
 * Renders real web pages and streams JPEG frames to the OS canvas; relays
 * mouse/keyboard input back into the engine. This is a real browser INSIDE
 * the interface — not a separate window, not an iframe, not a simulation.
 *
 * Uses the Playwright already bundled with the Nexus Browser project.
 *
 * Endpoints (all require Bearer token, localhost only):
 *   GET  /state           -> { running, url, title }
 *   POST /start           -> launch engine (optionally {url, width, height})
 *   POST /navigate        -> { url }        real navigation
 *   POST /input           -> { type, ... }  mouse/keyboard/wheel events
 *   GET  /frame           -> latest JPEG bytes (image/jpeg)
 *   POST /stop            -> close engine
 *   POST /back | /forward | /reload
 */
'use strict';
const http = require('http');
const net = require('net');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const PORT = 4722;
const NEXUS = 'E:/Downloads/SaaS projects/nexus-browser';
const TOKEN = process.argv[2] || 'browsertoken';

// Resolve Playwright from the Nexus project's node_modules without touching CWD.
let chromium;
try {
  const pw = require('playwright-core');
  chromium = pw.chromium;
} catch (e1) {
  try { const pw = require(path.join(NEXUS, 'node_modules', 'playwright-core')); chromium = pw.chromium; }
  catch (e) { console.error('[nx-browser] FATAL: playwright-core not found (packaged or Nexus); '+e.message); process.exit(1); }
}

// Prefer matching already-installed system browser; never auto-download.
// Windows Edge remains first on Windows. Alpine/Debian/Ubuntu can use
// already-installed Chromium. Otherwise Playwright's own matching browser,
// if separately installed by the user, is used. No package installation.
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const EDGE64 = 'C:/Program Files/Microsoft/Edge/Application/msedge.exe';
const SYSTEM_CHROMIUM = [
  '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome',
  '/usr/lib/chromium/chromium', '/usr/bin/chromium-wrapper'
];
const systemBrowser = [EDGE64, EDGE, ...SYSTEM_CHROMIUM].find(p => {
  try { return fs.existsSync(p); } catch(e) { return false; }
});
const executable = systemBrowser || undefined;

let browser = null, context = null, page = null;
let latest = Buffer.alloc(0), frameBusy = false;
let viewW = 1024, viewH = 640;
let currentUrl = 'about:blank', currentTitle = '';
let lastCaptureError = '';
let captureSeq = 0;
let lastFrame = 0;

async function start(url, width, height, startOpts){
  if (browser) await stop();
  startOpts=startOpts||{};const proxyUrl=String(startOpts.proxyUrl||'').trim();const killSwitch=!!startOpts.killSwitch;
  viewW = Math.max(320, Math.min(1920, width || 1024));
  viewH = Math.max(240, Math.min(1200, height || 640));
  const opts = { headless: true, args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'] };
  if (executable) opts.executablePath = executable;
  browser = await chromium.launch(opts);
  const contextOptions={ viewport:{ width:viewW, height:viewH },
    userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36 NexHighBrowser/2.0' };
  if(proxyUrl){
    let u;try{u=new URL(proxyUrl);}catch(e){await stop();throw new Error('invalid proxy URL');}
    if(!/^(http|https|socks5|socks5h):$/.test(u.protocol)){await stop();throw new Error('unsupported proxy protocol');}
    let server=u.origin;if(u.protocol==='socks5h:')server='socks5://'+u.host;
    contextOptions.proxy={server};
  }
  context = await browser.newContext(contextOptions);page = await context.newPage();
  page.on('framenavigated', f=>{ if(f===page.mainFrame()){ currentUrl=f.url(); } });
  page.on('close', ()=>{ page=null; });
  if(killSwitch){
    await context.route('**/*', async route=>{
      try{
        const requestUrl=route.request().url();if(requestUrl==='about:blank')return await route.continue();
        if(!proxyUrl)return await route.abort('failed');if(!await proxyReachable(proxyUrl))return await route.abort('failed');return await route.continue();
      }catch(e){return await route.abort('failed').catch(()=>{});}
    });
  }
  const navigation=await navigate(url || 'https://example.com');
  console.log('[nx-browser] engine started '+(executable||'chromium')+' viewport '+viewW+'x'+viewH+(proxyUrl?' proxy':'')+(killSwitch?' killswitch':''));
  return navigation;
}

async function proxyReachable(proxyUrl){
  let u;try{u=new URL(proxyUrl);}catch(e){return false;}
  const port=Number(u.port)||(u.protocol==='https:'?443:u.protocol==='http:'?80:1080);const host=u.hostname;if(!host)return false;
  return await new Promise(resolve=>{
    let done=false;const sock=net.connect(port,host);const timer=setTimeout(()=>{if(!done){done=true;sock.destroy();resolve(false);}},800);
    sock.on('connect',()=>{if(!done){done=true;clearTimeout(timer);sock.destroy();resolve(true);}});sock.on('error',()=>{if(!done){done=true;clearTimeout(timer);resolve(false);}});
  });
}
async function navigate(url){
  if(!page) throw new Error('engine not running');
  if(!/^https?:\/\//i.test(url) && !/^file:\/\//i.test(url) && !/^about:/i.test(url)) url='https://'+url;
  currentUrl=url;
  let error='';
  await page.goto(url, { waitUntil:'domcontentloaded', timeout:20000 }).catch(e=>{
    error=e.message||String(e);
    console.log('[nx-browser] navigation note: '+error);
  });
  currentUrl=page.url() || currentUrl;
  currentTitle=await page.title().catch(()=> '');
  if(error) return { ok:false, error, url:currentUrl };
  return { ok:true, url:currentUrl };
}
async function capture(){
  if(!page){ latest=Buffer.alloc(0); lastCaptureError='page not running'; return latest; }
  if(frameBusy) return latest;
  frameBusy=true; const token=captureSeq;
  try{
    const shot=await page.screenshot({ type:'jpeg', quality:75 });
    if(token===captureSeq&&page){ latest=shot; lastFrame=Date.now(); lastCaptureError=''; }
  }catch(e){ if(token===captureSeq) lastCaptureError=e.message||String(e); }
  if(token===captureSeq) frameBusy=false;
  return latest;
}
async function input(ev){
  if(!page) throw new Error('engine not running');
  const t=ev.type;
  if(t==='mouse'){
    const x=ev.x, y=ev.y;
    if(ev.action==='move') await page.mouse.move(x,y);
    else if(ev.action==='down') await page.mouse.move(x,y).then(()=>page.mouse.down({button:ev.button||'left'}));
    else if(ev.action==='up') await page.mouse.up({button:ev.button||'left'});
    else if(ev.action==='click') await page.mouse.click(x,y,{button:ev.button||'left'});
    else if(ev.action==='dblclick') await page.mouse.dblclick(x,y,{button:ev.button||'left'});
    else if(ev.action==='wheel') await page.mouse.wheel(ev.dx||0, ev.dy||0);
  } else if(t==='key'){
    const key=ev.key;
    if(ev.action==='type') await page.keyboard.type(ev.text||'');
    else if(ev.action==='press') await page.keyboard.press(key);
    else if(ev.action==='down') await page.keyboard.down(key);
    else if(ev.action==='up') await page.keyboard.up(key);
  } else if(t==='scroll'){ await page.mouse.wheel(ev.dx||0, ev.dy||0); }
}
async function stop(){
  captureSeq++; frameBusy=false;
  if(browser){ await browser.close().catch(()=>{}); }
  browser=null; context=null; page=null; latest=Buffer.alloc(0); currentUrl='about:blank'; currentTitle=''; lastFrame=0; lastCaptureError='';
}

const server=http.createServer(async(req,res)=>{
  const origin=req.headers.origin||'';
  if(origin && (origin.startsWith('http://localhost:')||origin.startsWith('http://127.0.0.1:'))) res.setHeader('Access-Control-Allow-Origin',origin);
  res.setHeader('Vary','Origin');
  res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS');
  if(req.method==='OPTIONS'){res.writeHead(204);return res.end();}
  const url=new URL(req.url,'http://127.0.0.1');
  const auth=(req.headers.authorization||'')==='Bearer '+TOKEN;
  const send=(c,o)=>{res.writeHead(c,{'Content-Type':'application/json'});res.end(JSON.stringify(o));};
  if(url.pathname==='/ping') return send(200,{ok:true,service:'NexHigh Embedded Browser',tokenRequired:true});
  if(!auth) return send(401,{ok:false,error:'unauthorized'});

  if(url.pathname==='/state'&&req.method==='GET'){
    if(page){currentTitle=await page.title().catch(()=>currentTitle);currentUrl=page.url()||currentUrl;}
    return send(200,{ok:true,running:!!(browser&&page),url:currentUrl,title:currentTitle,width:viewW,height:viewH,lastFrame:lastFrame,lastCaptureError});}
  if(url.pathname==='/frame'&&req.method==='GET'){
    const f=await capture();
    if(!f.length){res.writeHead(204);return res.end();}
    res.writeHead(200,{'Content-Type':'image/jpeg','Cache-Control':'no-store'});return res.end(f);
  }
  let body='',tooLarge=false;
  if(req.method==='POST'){req.on('data',d=>{if(tooLarge)return;if(Buffer.byteLength(body)+d.length>65536){tooLarge=true;body='';return;}body+=d.toString();});}
  req.on('end',async()=>{
    try{
      if(tooLarge){send(413,{ok:false,error:'request body too large'});return;}
      const j=body?JSON.parse(body):{};
      if(url.pathname==='/start'){const navigation=await start(j.url,j.width,j.height,{proxyUrl:j.proxyUrl||'',killSwitch:!!j.killSwitch});return send(200,{ok:true,running:true,url:currentUrl,navigation});}
      if(url.pathname==='/navigate'){const navigation=await navigate(j.url||'https://example.com');return send(200,navigation);}
      if(url.pathname==='/input'){await input(j);return send(200,{ok:true});}
      if(url.pathname==='/back'){if(!page)return send(200,{ok:false,error:'engine not running'});let navError='';await page.goBack({waitUntil:'domcontentloaded',timeout:20000}).catch(e=>{navError=e.message||String(e);});if(navError)return send(200,{ok:false,error:navError});return send(200,{ok:true,url:currentUrl});}
      if(url.pathname==='/forward'){if(!page)return send(200,{ok:false,error:'engine not running'});let navError='';await page.goForward({waitUntil:'domcontentloaded',timeout:20000}).catch(e=>{navError=e.message||String(e);});if(navError)return send(200,{ok:false,error:navError});return send(200,{ok:true,url:currentUrl});}
      if(url.pathname==='/reload'){if(!page)return send(200,{ok:false,error:'engine not running'});let reloadError='';await page.reload({waitUntil:'domcontentloaded',timeout:20000}).catch(e=>{reloadError=e.message||String(e);});if(reloadError)return send(200,{ok:false,error:reloadError});return send(200,{ok:true});}
      if(url.pathname==='/find'){if(!page)return send(200,{ok:false,error:'engine not running'});const query=String(j.query||'').slice(0,500);const found=query?await page.evaluate(q=>window.find(q),query).catch(()=>false):false;return send(200,{ok:true,found});}
      if(url.pathname==='/stop'){await stop();return send(200,{ok:true,running:false});}
      send(404,{ok:false,error:'not found'});
    }catch(e){send(500,{ok:false,error:e.message||String(e)});}
  });
});
server.listen(PORT,'127.0.0.1',()=>{
  console.log('[nx-browser] REAL embedded browser engine on http://127.0.0.1:'+PORT);
  console.log('[nx-browser] Token: '+TOKEN+'   Engine: '+(executable||'playwright-chromium'));
  console.log('[nx-browser] Ctrl+C to stop.');
});
server.on('error',e=>{console.error('[nx-browser] failed:',e.message);process.exit(1);});