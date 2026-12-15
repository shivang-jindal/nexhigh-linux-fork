/* ============================================================
 * NexHigh — user control layer
 *  - NX.decide(): explicit, non-defaulted choice dialogs
 *  - NX.policy: persisted settings for what the shim may do
 *  - NX.downloads: every download requires a clear explanation first
 * HONEST: a browser page cannot natively execute Windows .exe files.
 * Host binaries only through the separately-installed, whitelisted
 * Host Bridge, and only when the operator allows it. No auto-upload.
 * ============================================================ */
(() => {
  const KEY='nxh.policy.v1', HIST='nxh.downloads.v1';
  const DEFAULT={
    askBeforeDownload:true,
    askBeforeRun:true,
    askBeforeSync:true,
    allowHostBridge:false,
    allowDevRun:true,
    squareUI:true,
    accent:'green'
  };
  let cache=null;
  function get(){
    if(cache)return cache;
    try{cache=Object.assign({},DEFAULT,JSON.parse(localStorage.getItem(KEY)||'{}'));}
    catch(e){cache=Object.assign({},DEFAULT);}
    return cache;
  }
  function set(k,v){
    const p=get();p[k]=v;cache=p;
    try{localStorage.setItem(KEY,JSON.stringify(p));}catch(e){}
    (get()._listeners||[]).forEach(fn=>{try{fn(k,v);}catch(e){}});
    return p;
  }
  function reset(){ cache=Object.assign({},DEFAULT);try{localStorage.setItem(KEY,JSON.stringify(cache));}catch(e){} return cache; }

  /* ---------- explicit decision modal ---------- */
  function decide(opts){
    opts=opts||{};
    return new Promise(resolve=>{
      const ov=el('div',{class:'modal-ov'});
      const body=el('div',{class:'modal-b'});
      if(opts.body) body.appendChild(el('div',{},opts.body));
      if(opts.lines) opts.lines.forEach(l=>{
        body.appendChild(el('div',{class:(l&&l.cls)||''},(l&&l.text!==undefined)?l.text:l));
      });
      if(opts.input){
        const inp=el('input',{type:opts.inputType||'text',placeholder:opts.placeholder||''});
        body.appendChild(el('div',{style:'height:8px'}));body.appendChild(inp);
        opts._input=inp;
      }
      const footer=el('div',{class:'modal-f'});
      const choices=opts.choices||[{id:'cancel',label:'Cancel'},{id:'proceed',label:'Proceed',primary:true}];
      const done=id=>{ov.remove();resolve({id,value:opts._input?opts._input.value:null});};
      choices.forEach(ch=>footer.appendChild(el('button',{
        class:'btn'+(ch.primary?' primary':''),
        onclick:()=>{
          if(ch.requireTyped && opts._input && opts._input.value.trim()!==ch.requireTyped){
            NX.toast('Confirmation','Type exactly "'+ch.requireTyped+'" to continue','warn');return;
          }
          done(ch.id);
        }
      },ch.label)));
      const box=el('div',{class:'modal'},
        el('div',{class:'modal-h'},el('span',{html:NX.iconHTML(opts.icon||'shield','sm')}),opts.title||'Decision required'),
        body,footer);
      ov.appendChild(box);document.body.appendChild(ov);
      ov.addEventListener('click',e=>{if(e.target===ov&&opts.allowOutside!==true){/* stay open — decision is explicit */}});
      if(opts._input)opts._input.focus();
    });
  }

  /* ---------- download manager with mandatory explanation ---------- */
  const LIMITS=[
    {text:'WHAT CAN RUN ON THIS BOOT',cls:'good'},
    {text:'• In-shim tools: JavaScript, HTML, CSS, JSON, text and the VFS editor run inside this browser tab.'},
    {text:'• Native Windows .exe files CANNOT be executed by a browser page. They are inert data here.'},
    {text:'• Host binaries can only be launched through the separately installed Host Bridge, from its explicit whitelist, and only if you enable "Allow host bridge" in Settings. You approve each launch.'},
    {text:'',cls:''},
    {text:'WHAT DATA CAN SYNC',cls:'good'},
    {text:'• Only the NexHigh profile: settings, VFS files, notes, reports and account records stored in this browser.'},
    {text:'• Sync happens ONLY when you manually export/import a profile file or run the host helper yourself.'},
    {text:'• Nothing is uploaded automatically. No email, no telemetry, no background transmission. There is no network account behind this shim.'},
    {text:'',cls:''},
    {text:'A browser page cannot detect physical USB removal or wipe a pen drive. See Settings → Storage & Ejection for the honest options and the host-side helper.',cls:'warn'}
  ];
  function history(){try{return JSON.parse(localStorage.getItem(HIST)||'[]');}catch(e){return [];}}
  function log(entry){const h=history();h.unshift(entry);try{localStorage.setItem(HIST,JSON.stringify(h.slice(0,60)));}catch(e){}}
  async function request(name,content,kind){
    kind=kind||'text';
    const p=get();
    if(p.askBeforeDownload){
      const d=await decide({title:'Download — read before proceeding',icon:'download',
        body:'You are about to save "'+name+'" ('+kind+'). Nothing leaves this device automatically.',
        lines:LIMITS,
        choices:[{id:'cancel',label:'Do not download'},{id:'download',label:'Download file',primary:true}]});
      if(d.id!=='download')return {ok:false,reason:'cancelled by user'};
    }
    try{
      const blob=new Blob([content],{type:kind==='json'?'application/json':'text/plain;charset=utf-8'});
      const url=URL.createObjectURL(blob);
      const a=document.createElement('a');a.href=url;a.download=name;
      document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),4000);
      log({name,kind,size:content.length,at:new Date().toISOString()});
      NX.toast('Download',name+' saved','ok');
      NX.mascot?.say('Download saved',name+' is on your device. Nothing was uploaded.');
      return {ok:true};
    }catch(e){return {ok:false,reason:e.message};}
  }
  async function runRequest(label,detail){
    const p=get();
    if(!p.askBeforeRun)return {ok:true};
    const d=await decide({title:'Approve execution',icon:'power',
      body:label,lines:[{text:detail||''},{text:'No action runs until you choose Proceed.',cls:'warn'}],
      choices:[{id:'cancel',label:'Stop'},{id:'run',label:'Proceed',primary:true}]});
    return {ok:d.id==='run'};
  }

  NX.policy={get,set,reset,DEFAULT};
  NX.decide=decide;
  NX.downloads={request,history};
  NX.runRequest=runRequest;
  NX.DOWNLOAD_LIMITS=LIMITS;
})();
