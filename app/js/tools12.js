/* ============================================================
 * NexHigh Tools 12 — real browser-API utilities
 *  - Voice Reader (SpeechSynthesis, real voices, no fake audio)
 *  - Clipboard History (real copy/paste event capture, in-profile)
 *  - WebSocket Tester (real WebSocket, explicit connect only)
 *  - Text Transform Lab (real string algorithms)
 * ============================================================ */
(() => {
  /* ---------- text transforms ---------- */
  function words(s){return String(s).replace(/([a-z])([A-Z])/g,'$1 $2')
    .replace(/[^A-Za-z0-9]+/g,' ').trim().split(/\s+/).filter(Boolean);}
  const TX={
    upper:s=>s.toUpperCase(),
    lower:s=>s.toLowerCase(),
    title:s=>words(s).map(w=>w[0].toUpperCase()+w.slice(1).toLowerCase()).join(' '),
    camel:s=>{const w=words(s);return w.length?w[0].toLowerCase()+w.slice(1).map(x=>x[0].toUpperCase()+x.slice(1).toLowerCase()).join(''):'';},
    snake:s=>words(s).map(w=>w.toLowerCase()).join('_'),
    kebab:s=>words(s).map(w=>w.toLowerCase()).join('-'),
    slug:s=>words(s).map(w=>w.toLowerCase()).join('-').replace(/[^a-z0-9-]/g,''),
    reverse:s=>[...s].reverse().join(''),
    lines:s=>s.split(/\r?\n/).length,
    uniqueLines:s=>[...new Set(s.split(/\r?\n/))].join('\n'),
    sortLines:s=>s.split(/\r?\n/).sort().join('\n'),
    trimLines:s=>s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).join('\n'),
    swapCase:s=>[...s].map(c=>c===c.toUpperCase()?c.toLowerCase():c.toUpperCase()).join(''),
    wordCount:s=>words(s).length,
    charCount:s=>[...s].length
  };
  function transform(kind,text){
    if(!TX[kind])throw new Error('unknown transform: '+kind);
    return TX[kind](String(text||''));
  }

  /* ---------- clipboard history ---------- */
  const KEY='nxh.clipboard';
  function load(){try{return JSON.parse(localStorage.getItem(KEY)||'[]');}catch(e){return [];}}
  function save(list){try{localStorage.setItem(KEY,JSON.stringify(list.slice(0,50)));}catch(e){}}
  let listening=false;
  function startCapture(){
    if(listening)return;
    listening=true;
    document.addEventListener('copy',()=>{
      const s=String(window.getSelection()||'').trim();
      if(!s)return;
      const l=load();l.unshift({text:s.slice(0,4000),at:Date.now()});save(l);
      if(NX.memory&&NX.memory.get().enabled)NX.memory.stats.prunes++;
    });
  }
  function copyText(text){
    if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(text);
    return Promise.reject(new Error('Clipboard API unavailable — select and copy manually'));
  }

  /* ---------- WebSocket ---------- */
  function wsConnect(url,onLog,onState){
    if(!/^wss?:\/\//i.test(url))throw new Error('URL must start with ws:// or wss://');
    let ws;
    try{ws=new WebSocket(url);}catch(e){throw new Error(e.message);}
    ws.onopen=()=>{onState('open');onLog('connected '+url);};
    ws.onmessage=e=>onLog('recv: '+String(e.data).slice(0,500));
    ws.onerror=()=>{onState('error');onLog('socket error (origin/server may reject this page)');};
    ws.onclose=e=>{onState('closed');onLog('closed ('+e.code+')');};
    return ws;
  }

  /* ---------- voice reader ---------- */
  function voices(){
    if(!('speechSynthesis' in window))return [];
    try{return window.speechSynthesis.getVoices().map(v=>({name:v.name,lang:v.lang,local:v.localService,uri:v.voiceURI}));}
    catch(e){return [];}
  }
  function speak(text,voiceURI,rate,pitch){
    if(!('speechSynthesis' in window))throw new Error('SpeechSynthesis not exposed by this browser');
    window.speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(String(text||''));
    if(voiceURI)u.voice=window.speechSynthesis.getVoices().find(v=>v.voiceURI===voiceURI)||null;
    u.rate=Math.max(0.1,Math.min(10,Number(rate)||1));
    u.pitch=Math.max(0,Math.min(2,Number(pitch)||1));
    return u;
  }

  NX.tools12={TX,transform,clipboard:{load,save,startCapture,copyText},wsConnect,voices,speak};
  NX.cmds.tx={name:'tx',desc:'text transforms (upper/camel/slug...)',usage:'<kind> <text>',r:(io,a)=>{
    try{io.print(transform(a[0],a.slice(1).join(' ')));}catch(e){io.err('tx: '+e.message);}
  }};
  NX.tools12.selftest=function(){
    return {
      camel:transform('camel','hello world')==='helloWorld',
      snake:transform('snake','Hello World')==='hello_world',
      slug:transform('slug','Hello, World!')==='hello-world',
      title:transform('title','hello WORLD')==='Hello World',
      reverse:transform('reverse','abc')==='cba',
      words:transform('wordCount','one two three')===3,
      wsScheme:(function(){try{wsConnect('http://x');return false;}catch(e){return true;}})()
    };
  };
  startCapture();
})();
