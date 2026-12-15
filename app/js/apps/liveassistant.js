/* Live Assistant app - local rules/retrieval + real Ollama + optional WebLLM. */
(() => {
  function mount(body){
    const log=el('div',{class:'asst-log'});
    const inp=el('input',{type:'text',placeholder:'Ask the dino something.'});
    const send=el('button',{class:'btn primary'},'Ask');
    const status=el('div',{class:'dim',style:'font-size:11px;min-height:16px;white-space:pre-wrap'});
    const dino=el('div',{class:'asst-dino',html:NX.mascot?NX.mascot.DINO:''});
    function add(who,text){log.appendChild(el('div',{class:'asst-msg '+(who==='you'?'you':'dino')},el('b',{},who==='you'?'You':'Dino'),el('div',{},text)));log.scrollTop=log.scrollHeight;}
    async function ask(){const q=inp.value.trim();if(!q)return;add('you',q);inp.value='';status.textContent='thinking.';const a=await NX.assistant.respond(q,{onStatus:s=>status.textContent=s});add('dino',a);status.textContent=NX.assistant.status().provider==='ollama'?'local Ollama':(NX.assistant.status().model?'local WebLLM':'local rules/retrieval');}
    inp.addEventListener('keydown',e=>{if(e.key==='Enter')ask();});send.addEventListener('click',ask);

    /* Real Ollama local LLM - explicitly connected; no auto-download. */
    const ollamaUrl=el('input',{type:'text',value:NX.assistant.status().ollamaUrl||'http://127.0.0.1:11434',placeholder:'http://127.0.0.1:11434',style:'width:210px'});
    const ollamaModel=el('input',{type:'text',value:NX.assistant.status().ollamaModel||'llama3.2',placeholder:'Ollama model e.g. llama3.2',style:'width:150px'});
    const ollamaConnect=el('button',{class:'btn primary'},'Connect Ollama');
    ollamaConnect.addEventListener('click',async()=>{status.textContent='checking real local Ollama…';try{NX.assistant.setOllamaUrl(ollamaUrl.value);}catch(e){status.textContent=e.message;return;}const r=await NX.assistant.enableOllama(ollamaModel.value);status.textContent=r.ok?('Ollama ready: '+NX.assistant.status().ollamaModel):(r.error||'cancelled');});
    const ollamaPull=el('button',{class:'btn sm'},'Pull model');
    ollamaPull.addEventListener('click',async()=>{status.textContent='requesting model pull approval…';try{const r=await NX.assistant.pullOllamaModel(ollamaModel.value,p=>{if(p.status)status.textContent='pull: '+p.status+(p.completed&&p.total?' '+Math.round(p.completed/p.total*100)+'%':'');});status.textContent=r.ok?('pulled '+r.model):'cancelled';}catch(e){status.textContent='pull failed: '+e.message;}});
    const ollamaRefresh=el('button',{class:'btn sm'},'Refresh models');
    ollamaRefresh.addEventListener('click',async()=>{const s=await NX.assistant.ollamaStatus();status.textContent='Ollama reachable '+s.reachable+' · version '+(s.version||'?')+'\nmodels: '+(s.models.join(', ')||'none')+'\n'+(s.error||s.corsHint);});
    const ollamaStop=el('button',{class:'btn sm'},'Disconnect Ollama');ollamaStop.addEventListener('click',async()=>{await NX.assistant.unloadOllama();status.textContent='Ollama disabled';});
    const ollamaClear=el('button',{class:'btn sm'},'Clear chat memory');ollamaClear.addEventListener('click',()=>{NX.assistant.clearOllamaHistory();status.textContent='Ollama conversation memory cleared';});

    /* Optional separate WebLLM backend. */
    const load=el('button',{class:'btn sm'},'Enable WebLLM model');
    load.addEventListener('click',async()=>{status.textContent='requesting consent.';const r=await NX.assistant.loadModel();status.textContent=r.ok?'WebLLM model ready':(r.error||'cancelled');});

    const voice=el('button',{class:'btn sm'},NX.assistant.status().voice?'Voice: ON':'Voice: OFF');voice.addEventListener('click',()=>{const v=!NX.assistant.status().voice;NX.assistant.setVoice(v);voice.textContent=v?'Voice: ON':'Voice: OFF';});
    const test=el('button',{class:'btn sm'},'Make it jump');test.addEventListener('click',async()=>{const a=await NX.assistant.respond('joke',{speak:false});status.textContent=a.slice(0,60);});
    const companion=el('button',{class:'btn sm'},'Nexus companion URL');companion.addEventListener('click',()=>{const u=location.href.replace(/\/index\.html.*$/,'/assistant.html');navigator.clipboard?.writeText(u).then(()=>NX.toast('Assistant','companion URL copied - open it in Nexus','ok'));});

    body.appendChild(el('div',{class:'app asst-app'},
      el('div',{class:'card'},el('div',{class:'row'},dino,el('h3',{},'Live Assistant'),el('div',{class:'spacer'}),el('span',{class:'tag'},NX.assistant.status().ollama?'OLLAMA':(NX.assistant.status().loaded?'WEBLLM':'LOCAL'))),
        el('div',{class:'dim',style:'font-size:11px;margin:5px 0;line-height:1.5'},'Real inbuilt local ML + offline retrieval; real local **Ollama** LLM; optional separate **WebLLM**. No cloud unless your chosen local server says otherwise. No automatic model download.'),
        el('div',{class:'row',style:'flex-wrap:wrap;gap:5px'},ollamaUrl,ollamaModel,ollamaConnect,ollamaPull,ollamaRefresh,ollamaStop,ollamaClear,load,voice,test,companion),status),
      log,el('div',{class:'card'},el('div',{class:'row'},inp,send))));
    add('dino','Hi! Real local rules/retrieval work offline. Connect Ollama for a real local LLM, or explicitly choose WebLLM.');
  }
  NX.apps.liveassistant={name:'Live Assistant',icon:'dragon',cat:'Utilities',desc:'local rules + retrieval + real Ollama LLM + optional WebLLM',mount};
})();
