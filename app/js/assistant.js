/* ============================================================
 * NexHigh Live Assistant — the talking dino.
 *  - Local rule engine (honest: not an LLM)
 *  - Optional real WebLLM model, downloaded only with explicit consent
 *  - Voice via Web Speech API where available
 *  - Companion page usable inside Nexus browser
 * ============================================================ */
(() => {
  const MODEL='Qwen2.5-0.5B-Instruct-q4f16_1-MLC';
  const CDN='https://esm.sh/@mlc-ai/web-llm@0.2.79';
  const KEY='nxh.assistant.v1';
  let cfg={voice:true,model:false,personality:'friendly',ollama:false,ollamaModel:'llama3.2',ollamaUrl:'http://127.0.0.1:11434'};
let ollamaHistory=[];
  try{cfg=Object.assign({},cfg,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(cfg));}catch(e){}}
  let engine=null,loading=false;

  function rules(q){
    const original=String(q||'').trim();
    const s=original.toLowerCase().trim();
    const t=new Date();
    if(!s)return 'Ask me anything — I run locally in your NexHigh OS.';
    // Local plugins are checked before canned rules so slash commands always work.
    if(original.startsWith('/')){
      const p=(window.NX && NX.aiPlugins && NX.aiPlugins.detect)?NX.aiPlugins.detect(original):null;
      if(p)return p.output;
    }
    if(/hello|hi|hey|yo/.test(s))return 'Hey! I am the NexHigh dino assistant. Ready to help!';
    if(/time/.test(s))return 'The local time is '+t.toLocaleTimeString('en-GB',{hour12:false})+'.';
    if(/date|day/.test(s))return 'Today is '+t.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+'.';
    if(/who are you|your name|what are you/.test(s))return 'I am the Live Assistant — a talking dino that lives in NexHigh and in Nexus. My brain is a local rule engine unless you enable the optional AI model.';
    if(/how many|tools|apps/.test(s))return 'This build registers '+Object.keys(NX.apps).length+' shim apps across '+Object.keys(NX.hubs||{}).length+' suites.';
    if(/mode/.test(s))return 'Current operating mode: '+((NX.modes&&NX.modes.info().name)||'normal')+'.';
    if(/wallpaper|3d|music/.test(s))return 'Personalization → wallpaper "Cyber 3D" gives you an animated perspective grid, a jumping base rod, a clock above it, and optional microphone reactivity.';
    if(/browser|nexus/.test(s))return 'Nexus Browser is launched from the dock through the approved Host Bridge. I also have a companion page you can open inside Nexus.';
    if(/help|what can/.test(s))return 'I can tell you the time, the mode, how many tools you have, explain wallpapers and Nexus, and tell jokes. Enable the AI model for open-ended chat.';
    if(/joke|fun/.test(s))return 'Why did the dino cross the road? To get to the other side of the firewall!';
    if(/difficult|complex|explain/.test(s))return 'I am a small local assistant. For deep questions, enable the optional WebLLM model in Settings — it downloads a real 0.5B model with your approval.';
    return 'I do not have a canned answer for that. Enable the optional AI model for real language responses, or ask me about time, mode, tools, wallpapers, Nexus or jokes.';
  }

  async function speak(text){
    if(!cfg.voice||!('speechSynthesis' in window))return;
    try{
      const u=new SpeechSynthesisUtterance(text.slice(0,400));
      u.rate=1.05;u.pitch=1.15;
      speechSynthesis.cancel();speechSynthesis.speak(u);
    }catch(e){}
  }
  // Everyday local model preference: a 3B class model (~2–3 GB) first.
  // If it is not pulled, fall back honestly to whatever is actually installed.
  const PREFERRED_3B=['qwen2.5:3b','llama3.2:3b','qwen3:4b'];
  function pickModel(models,current){
    const list=models||[];
    if(current && list.some(m=>m===current||m.split(':')[0]===String(current).split(':')[0]))return current;
    for(const p of PREFERRED_3B){
      const hit=list.find(m=>m===p||m.split(':')[0]===p.split(':')[0]);
      if(hit)return hit;
    }
    return list[0]||current||'qwen2.5:3b';
  }
  function ollamaBase(){return String(cfg.ollamaUrl||'http://127.0.0.1:11434').replace(/\/$/,'');}
  async function ollamaFetch(path,opts){
    opts=opts||{};const ctl=new AbortController();const timer=setTimeout(()=>ctl.abort(),opts.timeout||120000);
    try{const r=await fetch(ollamaBase()+path,{method:opts.method||'GET',headers:opts.headers||{'Content-Type':'application/json'},body:opts.body?JSON.stringify(opts.body):undefined,signal:ctl.signal});return r;}finally{clearTimeout(timer);}
  }
  async function listOllamaModels(){
    try{const r=await ollamaFetch('/api/tags',{timeout:8000});if(!r.ok)throw new Error('HTTP '+r.status);const j=await r.json();return (j.models||[]).map(m=>m.name||m.model).filter(Boolean).sort();}catch(e){return [];}
  }
  async function ollamaStatus(){
    const out={reachable:false,version:'',models:[],model:cfg.ollamaModel,modelPulled:false,url:ollamaBase(),error:'',corsHint:'Set OLLAMA_ORIGINS='+location.origin+' (or your exact live origin) when starting `ollama serve`.'};
    try{const v=await ollamaFetch('/api/version',{timeout:4000});if(!v.ok)throw new Error('HTTP '+v.status);const j=await v.json();out.reachable=true;out.version=j.version||'';out.models=await listOllamaModels();const base=String(cfg.ollamaModel||'').split(':')[0];out.modelPulled=out.models.some(m=>m===cfg.ollamaModel||m===cfg.ollamaModel+':latest'||m.split(':')[0]===base);}
    catch(e){out.error=e.message||String(e);}return out;
  }
  async function ollamaRespond(q,opts){
    opts=opts||{};
    let model=cfg.ollamaModel||'';
    const installed=await listOllamaModels();
    if(installed.length)model=pickModel(installed,model);
    if(!model)model='qwen2.5:3b';
    cfg.ollamaModel=model;
    const context=localRetrieval(q);
    const system='You are a concise helpful local assistant in NexHigh. Be brief and honest. Use supplied local retrieval context if present; say when you do not know. Do not claim internet access or tools you do not have.';
    const userContent=context?('Local retrieval context (not generated by Ollama):\n'+context+'\n\nQuestion: '+q):String(q);
    const messages=[{role:'system',content:system}].concat(ollamaHistory.slice(-12)).concat([{role:'user',content:userContent}]);
    const r=await ollamaFetch('/api/chat',{method:'POST',body:{model,messages,stream:false,options:{temperature:.4}},timeout:opts.timeout||180000});
    if(!r.ok){let detail='';try{detail=await r.text();}catch(e){}throw new Error('Ollama HTTP '+r.status+(detail?' '+detail.slice(0,300):''));}
    const j=await r.json();const answer=String((j.message&&j.message.content)||j.response||'').trim();if(!answer)throw new Error('Ollama returned empty response');
    ollamaHistory.push({role:'user',content:String(q)});ollamaHistory.push({role:'assistant',content:answer});ollamaHistory=ollamaHistory.slice(-24);return answer;
  }
  async function enableOllama(model){
    if(model)cfg.ollamaModel=String(model).trim().slice(0,120);
    // Auto-select a model that is actually installed. A stale default such as
    // llama3.2 must not block a working Ollama that only has qwen3:4b pulled.
    const installed=await listOllamaModels();
    if(installed.length)cfg.ollamaModel=pickModel(installed,cfg.ollamaModel);
    const ok=await NX.runRequest('Connect local Ollama model?','Use real local Ollama at '+ollamaBase()+' model `'+(cfg.ollamaModel||installed[0]||'auto')+'`. No cloud. No model download unless you separately choose Pull model. Requires Ollama + pulled model + CORS origin.',[]);if(!ok.ok)return {ok:false};
    const s=await ollamaStatus();if(!s.reachable)return {ok:false,error:'Ollama not reachable at '+ollamaBase()+' - '+s.error+'\n'+s.corsHint};
    if(!s.modelPulled && installed.length){
      cfg.ollamaModel=pickModel(installed,'');
      const retry=await ollamaStatus();
      if(retry.modelPulled){cfg.ollama=true;save();return {ok:true,status:retry,autoSelected:cfg.ollamaModel};}
    }
    if(!s.modelPulled)return {ok:false,error:'model `'+cfg.ollamaModel+'` not pulled. Choose Pull model or run `ollama pull '+cfg.ollamaModel+'`. Pulled models: '+(s.models.join(', ')||'none'),status:s};
    cfg.ollama=true;save();return {ok:true,status:s};
  }
  async function pullOllamaModel(model,onProgress){
    if(model)cfg.ollamaModel=String(model).trim().slice(0,120);if(!cfg.ollamaModel)cfg.ollamaModel='llama3.2';
    const ok=await NX.runRequest('Download/pull Ollama model?','Pull `'+cfg.ollamaModel+'` into your local Ollama model cache. This can use internet + disk + time. No cloud inference; model runs locally after pull. Nothing happens unless you approve.',[]);if(!ok.ok)return {ok:false};
    const r=await ollamaFetch('/api/pull',{method:'POST',body:{name:cfg.ollamaModel,stream:true},timeout:3600000});if(!r.ok)throw new Error('Ollama pull HTTP '+r.status);
    let last='';if(r.body&&r.body.getReader){const reader=r.body.getReader();const dec=new TextDecoder();let buf='';for(;;){const chunk=await reader.read();if(chunk.done)break;buf+=dec.decode(chunk.value,{stream:true});let lines=buf.split('\n');buf=lines.pop();for(const line of lines){if(!line.trim())continue;let j;try{j=JSON.parse(line);}catch(e){continue;}last=j.status||j.error||last;if(onProgress)onProgress(j);if(j.error)throw new Error(j.error);}}}else{const j=await r.json();last=j.status||last;if(j.error)throw new Error(j.error);}
    save();return {ok:true,status:last,model:cfg.ollamaModel};
  }
  function setOllamaUrl(url){let u=String(url||'').trim().replace(/\/$/,'');if(!/^https?:\/\//i.test(u))throw new Error('Ollama URL must start http:// or https://');cfg.ollamaUrl=u;save();return u;}
  function disableOllama(){cfg.ollama=false;save();}
  async function unloadOllama(){try{await ollamaFetch('/api/generate',{method:'POST',body:{model:cfg.ollamaModel,prompt:'',keep_alive:0},timeout:10000});}catch(e){}disableOllama();}
  function clearOllamaHistory(){ollamaHistory=[];}

  function localRetrieval(q){
    try{
      if(!NX.localAI||!NX.localAI.load)return null;const model=NX.localAI.load('tfidf-retrieval');if(!model)return null;
      const hits=NX.localAI.retrievalQuery(model,String(q),3);if(!hits.length||hits[0].score<=0.01)return null;
      return 'Local retrieval matches (not an LLM):\n'+hits.map(h=>(h.title||h.id)+' — '+(h.preview||'')+' [score '+h.score.toFixed(3)+']').join('\n');
    }catch(e){return null;}
  }
  async function respond(q,opts){
    opts=opts||{};
    let answer;
    if(cfg.ollama){
      try{if(opts.onStatus)opts.onStatus('thinking with local Ollama.');answer=await ollamaRespond(String(q),opts);}
      catch(e){answer='Ollama failed: '+e.message+'\n\nNo Ollama result is claimed. Local retrieval/rules fallback (not Ollama): '+(localRetrieval(q)||rules(q));}
    }else if(cfg.model&&engine){
      try{
        if(opts.onStatus)opts.onStatus('thinking with local AI…');
        answer=await engine.chat.completions.create({
          messages:[{role:'system',content:'You are a concise helpful assistant living in a Linux-like desktop called NexHigh. Be brief and friendly.'},
            {role:'user',content:String(q)}],
          temperature:0.7,max_tokens:180
        });
        answer=answer.choices[0].message.content.trim();
      }catch(e){answer='WebLLM failed: '+e.message+'\n\nLocal retrieval/rules fallback (not generated by a model): '+(localRetrieval(q)||rules(q));}
    }else answer=localRetrieval(q)||rules(q);
    if(NX.mascot)NX.mascot.say('Live Assistant',answer,{kind:'info',duration:9000});
    if(opts.speak!==false)speak(answer);
    return answer;
  }
  async function loadModel(){
    if(!navigator.gpu)return {ok:false,error:'WebGPU is not exposed by this browser — the local AI model cannot run here.'};
    if(loading)return {ok:false,error:'already loading'};
    const d=await NX.decide({title:'Download the Live Assistant AI model?',icon:'download',
      body:'A real '+MODEL+' model (~300 MB) will be downloaded from a public CDN into this browser cache.',
      lines:[
        {text:'Requires WebGPU and a free ~300 MB. Inference is local on your device — no prompts are sent to a server.'},
        {text:'It is opt-in. The dino works with local rules without it.',cls:'warn'}
      ],
      choices:[{id:'cancel',label:'Not now'},{id:'load',label:'Download model',primary:true}]});
    if(d.id!=='load')return {ok:false};
    loading=true;
    try{
      const mod=await import(CDN);
      engine=new mod.MLCEngine();
      await engine.reload(MODEL,{progress:p=>{
        if(NX.toast&&p&&p.progress)NX.toast('Live Assistant','model '+Math.round(p.progress*100)+'%','ok');
      }});
      cfg.model=true;save();loading=false;return {ok:true};
    }catch(e){loading=false;return {ok:false,error:e.message};}
  }
  function unload(){engine=null;cfg.model=false;save();}
  function status(){return {model:!!engine,enabled:cfg.model,loaded:!!engine,loading,voice:cfg.voice,webgpu:!!navigator.gpu,ollama:!!cfg.ollama,provider:cfg.ollama?'ollama':(cfg.model&&engine?'webllm':'local'),ollamaModel:cfg.ollamaModel,ollamaUrl:ollamaBase()};}
  function setVoice(v){cfg.voice=!!v;save();}

  function fab(){
    if(document.getElementById('nxAssistantFab'))return;
    const b=el('button',{id:'nxAssistantFab',title:'Live Assistant'},
      el('span',{html:NX.mascot?NX.mascot.DINO:'🦕'}));
    b.addEventListener('click',()=>NX.open('liveassistant'));
    document.body.appendChild(b);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fab);else fab();

  NX.assistant={MODEL,CDN,rules,respond,speak,loadModel,unload,status,setVoice,fab,listOllamaModels,ollamaStatus,enableOllama,pullOllamaModel,disableOllama,unloadOllama,clearOllamaHistory,ollamaRespond,setOllamaUrl};
})();
