#!/usr/bin/env node
/* ============================================================
 * NexHigh classroom console — LAN-only, explicit-consent roster.
 *
 * It reports only session status events, exam state and error counts
 * sent by the student app. It has NO endpoints for keystrokes, screen
 * capture or clipboard. No stealth, no auto-install, no bypass lockdown.
 *
 * Usage: node scripts/nx-classroom.js --code CLASS01 --port 4321
 * ============================================================ */
'use strict';
const http=require('http');
const argv=process.argv.slice(2);
function opt(name,def){const i=argv.indexOf('--'+name);return i>=0&&argv[i+1]?argv[i+1]:def;}
const CODE=String(opt('code','CLASS01'));
const PORT=parseInt(opt('port','4321'),10)||4321;
const sessions=new Map(); // code -> Map(student -> session)

function json(res,obj,status){
  res.writeHead(status||200,{
    'Content-Type':'application/json',
    'Access-Control-Allow-Origin':'*',
    'Access-Control-Allow-Headers':'Content-Type',
    'Access-Control-Allow-Methods':'GET,POST,OPTIONS'
  });
  res.end(JSON.stringify(obj));
}
function readBody(req){
  return new Promise((resolve,reject)=>{
    let b='';req.on('data',d=>{b+=d;if(b.length>200000)req.destroy();});
    req.on('end',()=>{try{resolve(JSON.parse(b||'{}'));}catch(e){reject(e);}});
    req.on('error',reject);
  });
}
function bucket(code){if(!sessions.has(code))sessions.set(code,new Map());return sessions.get(code);}

const server=http.createServer(async(req,res)=>{
  if(req.method==='OPTIONS'){json(res,{ok:true});return;}
  const u=new URL(req.url,'http://localhost');
  const path=u.pathname;
  try{
    if(path==='/ping'){json(res,{ok:true,service:'NexHigh Classroom',codeRequired:true});return;}
    if(path==='/join'&&req.method==='POST'){
      const d=await readBody(req);
      if(d.code!==CODE){json(res,{ok:false,error:'wrong class code'},403);return;}
      const name=String(d.student||'student').slice(0,40);
      bucket(CODE).set(name,{student:name,joinedAt:d.at||Date.now(),mode:'student',events:[]});
      console.log('['+new Date().toISOString()+'] JOIN '+name);
      json(res,{ok:true});return;
    }
    if(path==='/event'&&req.method==='POST'){
      const d=await readBody(req);
      if(d.code!==CODE){json(res,{ok:false,error:'wrong class code'},403);return;}
      const b=bucket(CODE),name=String(d.student||'student').slice(0,40);
      if(!b.has(name))b.set(name,{student:name,joinedAt:Date.now(),mode:'student',events:[]});
      const st=b.get(name);
      if(d.type==='exam_start'||d.type==='exam_submit'||d.type==='exam_end')st.mode=d.type==='exam_start'?'exam':'student';
      st.events.unshift({at:d.at||Date.now(),type:String(d.type||'event').slice(0,40),data:String(d.data||'').slice(0,200)});
      if(st.events.length>60)st.events.pop();
      json(res,{ok:true});return;
    }
    if(path==='/roster'&&req.method==='GET'){
      if(u.searchParams.get('code')!==CODE){json(res,{ok:false,error:'wrong class code'},403);return;}
      const list=[...bucket(CODE).values()];
      json(res,{ok:true,code:CODE,sessions:list});return;
    }
    if(path==='/leave'&&req.method==='POST'){
      const d=await readBody(req);
      if(d.code!==CODE){json(res,{ok:false,error:'wrong class code'},403);return;}
      bucket(CODE).delete(String(d.student||''));json(res,{ok:true});return;
    }
    json(res,{ok:false,error:'unknown endpoint'},404);
  }catch(e){json(res,{ok:false,error:e.message},400);}
});
server.listen(PORT,'0.0.0.0',()=>{
  console.log('NexHigh Classroom console on http://0.0.0.0:'+PORT+'  code='+CODE);
  console.log('LAN only in practice — do not expose this port to the internet.');
  console.log('Reports status events only. No screen, keystroke or clipboard endpoints exist.');
});
