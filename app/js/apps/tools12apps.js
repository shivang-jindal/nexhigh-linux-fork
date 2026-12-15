/* ============================================================
 * Tools12 apps — Voice Reader, Clipboard History, WebSocket Tester, Text Lab
 * ============================================================ */
(() => {
  const T=NX.tools12;
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

  function mountVoice(body){
    const txt=el('textarea',{rows:5,placeholder:'text to read aloud'});
    txt.value='NexHigh offline workstation. All processing happens in this browser.';
    const sel=el('select',{}),rate=el('input',{type:'range',min:'0.5',max:'2',step:'0.1',value:'1'}),
      pitch=el('input',{type:'range',min:'0',max:'2',step:'0.1',value:'1'});
    const play=el('button',{class:'btn primary'},'▶ Speak'),stop=el('button',{class:'btn sm'},'■ Stop');
    const status=el('div',{class:'dim',style:'font-size:11px'});
    const vs=T.voices();
    vs.forEach(v=>sel.appendChild(el('option',{value:v.uri},v.name+' ('+v.lang+')'+(v.local?' [local]':''))));
    status.textContent=vs.length?vs.length+' system voice(s) available':'no voices exposed yet — speech may still work with the browser default';
    if('speechSynthesis' in window){
      window.speechSynthesis.onvoiceschanged=()=>{
        const now=T.voices();sel.innerHTML='';
        now.forEach(v=>sel.appendChild(el('option',{value:v.uri},v.name+' ('+v.lang+')')));
        status.textContent=now.length+' voice(s) available';
      };
    }
    play.addEventListener('click',()=>{
      try{const u=T.speak(txt.value,sel.value,rate.value,pitch.value);
        u.onstart=()=>{status.textContent='speaking…';};
        u.onend=()=>{status.textContent='finished';};
        u.onerror=()=>{status.textContent='speech failed (browser/voice restriction)';};
        window.speechSynthesis.speak(u);
      }catch(e){status.textContent=e.message;}
    });
    stop.addEventListener('click',()=>{try{window.speechSynthesis.cancel();status.textContent='stopped';}catch(e){status.textContent=e.message;}});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Voice Reader'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0;line-height:1.6'},
        'Real Web Speech API synthesis. Voices come from your browser/OS — none are generated or faked here. Some browsers require a user click before audio can start.'),
      txt,el('div',{class:'row',style:'margin-top:7px'},sel,el('label',{},'rate'),rate,el('label',{},'pitch'),pitch,play,stop),status)));
  }

  function mountClipboard(body){
    const list=el('div',{});
    function render(){
      const items=T.clipboard.load();list.innerHTML='';
      if(!items.length){list.appendChild(el('div',{class:'dim'},'No copied text captured yet. Select text anywhere and press Ctrl+C.'));return;}
      items.slice(0,30).forEach((it,i)=>list.appendChild(el('div',{class:'card',style:'margin-bottom:6px'},
        el('div',{class:'row'},el('span',{class:'tag'},new Date(it.at).toLocaleTimeString()),el('div',{class:'spacer'}),
          el('button',{class:'btn sm',onclick:()=>T.clipboard.copyText(it.text).then(()=>NX.toast('Clipboard','copied back','ok'))
            .catch(e=>NX.toast('Clipboard',e.message,'warn'))},'Copy'),
          el('button',{class:'btn sm',onclick:()=>{const l=T.clipboard.load();l.splice(i,1);T.clipboard.save(l);render();}},'Remove')),
        el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;max-height:90px;overflow:auto'},esc(it.text.slice(0,500))))));
    }
    const clear=el('button',{class:'btn sm'},'Clear history');
    clear.addEventListener('click',async()=>{
      const d=await NX.decide({title:'Clear clipboard history?',icon:'trash',body:'Removes all captured text from this browser profile.',
        choices:[{id:'cancel',label:'Cancel'},{id:'clear',label:'Clear',primary:true}]});
      if(d.id==='clear'){T.clipboard.save([]);render();}
    });
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Clipboard History'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},
        'Real copy/paste event capture in this browser profile. Clipboard contents are never sent anywhere. The Memory Guard caps retained entries.'),clear),list));
    render();
  }

  function mountWS(body){
    const url=el('input',{type:'text',placeholder:'wss://echo.websocket.events'});
    const msg=el('input',{type:'text',placeholder:'message to send'});
    const status=el('span',{class:'tag'},'idle');
    const log=el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;max-height:240px;overflow:auto;background:var(--bg-1);padding:8px;border:1px solid var(--stroke)'});
    let ws=null;
    const add=t=>{log.textContent+=new Date().toLocaleTimeString()+'  '+t+'\n';log.scrollTop=log.scrollHeight;};
    const connect=el('button',{class:'btn primary'},'Connect'),send=el('button',{class:'btn sm'},'Send'),
      close=el('button',{class:'btn sm'},'Close');
    connect.addEventListener('click',async()=>{
      const ok=await NX.runRequest('Open WebSocket?','Connects to '+url.value+'. You must approve. No connection is opened automatically.');
      if(!ok.ok)return;
      try{ws=T.wsConnect(url.value,add,s=>{status.textContent=s;status.className='tag '+(s==='open'?'ok':s==='error'?'bad':'');});}
      catch(e){add(e.message);status.textContent='error';}
    });
    send.addEventListener('click',()=>{if(!ws||ws.readyState!==1){add('not connected');return;}
      ws.send(msg.value);add('sent: '+msg.value);});
    close.addEventListener('click',()=>{if(ws){ws.close();ws=null;}});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'WebSocket Tester'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0;line-height:1.6'},
        'Real WebSocket client. You supply the endpoint and approve each connection. The server must allow this page origin; browser CORS/origin rules still apply. This shim never opens a socket on its own.'),
      el('div',{class:'row'},url,connect,status),el('div',{style:'height:7px'}),el('div',{class:'row'},msg,send,close)),log));
  }

  function mountText(body){
    const inp=el('textarea',{rows:6,placeholder:'text to transform'});
    inp.value='Hello world, NexHigh offline lab';
    const sel=el('select',{},...Object.keys(T.TX).map(k=>el('option',{value:k},k)));
    const out=el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;word-break:break-all;max-height:180px;overflow:auto;background:var(--bg-1);padding:8px;border:1px solid var(--stroke)'});
    function run(){try{out.textContent=String(T.transform(sel.value,inp.value));}catch(e){out.textContent=e.message;}}
    inp.addEventListener('input',run);sel.addEventListener('change',run);
    const presets=el('div',{class:'row',style:'flex-wrap:wrap;gap:4px;margin-top:7px'});
    ['camel','snake','kebab','slug','title','reverse'].forEach(k=>presets.appendChild(el('button',{class:'btn sm',onclick:()=>{sel.value=k;run();}},k)));
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Text Transform Lab'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Real string algorithms: case styles, slugs, reversal, line sort/dedupe, word and character counts. `nxsh: tx <kind> <text>`'),
      inp,el('div',{class:'row',style:'margin-top:7px'},sel),presets),out));
    run();
  }

  NX.apps.voicereader={name:'Voice Reader',icon:'audio',cat:'Utilities',desc:'real Web Speech synthesis',mount:mountVoice};
  NX.apps.clipboard={name:'Clipboard History',icon:'clipboard',cat:'Utilities',desc:'real copy/paste capture',mount:mountClipboard};
  NX.apps.websocket={name:'WebSocket Tester',icon:'plug',cat:'Recon',desc:'real approved WebSocket client',mount:mountWS};
  NX.apps.textlab={name:'Text Transform Lab',icon:'edit',cat:'Utilities',desc:'real case/slug/line transforms',mount:mountText};
})();
