/* ============================================================
 * APP: Embedded Browser — a REAL browser inside the OS.
 * A headless Chromium engine (scripts/nx-browser.js) renders real
 * pages; JPEG frames stream into this canvas and mouse/keyboard
 * input is relayed. Not an iframe, not a simulation.
 * ============================================================ */
(() => {
  const BASE='http://127.0.0.1:4722', TOKEN='browsertoken';
  const H={'Content-Type':'application/json','Authorization':'Bearer '+TOKEN};
  const BASE_W=1024, BASE_H=640;
  const BM_KEY='nxh.embedded.bookmarks.v1';

  function normalizeUrl(u){
    u=String(u||'').trim();
    if(!u)return 'https://example.com';
    if(/^https?:\/\//i.test(u)||/^file:\/\//i.test(u)||/^about:/i.test(u))return u;
    return 'https://'+u;
  }
  function loadBookmarks(){try{const x=JSON.parse(localStorage.getItem(BM_KEY)||'[]');return Array.isArray(x)?x.filter(b=>b&&b.url).slice(0,100):[];}catch(e){return [];}}
  function saveBookmarks(list){try{localStorage.setItem(BM_KEY,JSON.stringify(list.slice(0,100)));}catch(e){}}
  function keyName(e){return e.code&&e.code!=='Unidentified'?e.code:(e.key||'Unidentified');}
  function buttonName(button){return button===1?'middle':button===2?'right':'left';}

  function mountEmbedded(body,win){
    const status=el('span',{class:'tag'},'starting.');
    const title=el('span',{class:'dim',style:'font-size:11px;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'},'');
    const startUrl=localStorage.getItem('nxh.embedded.starturl')||'https://example.com';
    const addr=el('input',{type:'text',value:startUrl,placeholder:'https://site or host',style:'flex:1;min-width:180px'});
    const go=el('button',{class:'btn sm'},'Go');
    const back=el('button',{class:'btn sm',title:'Back'},'<');
    const fwd=el('button',{class:'btn sm',title:'Forward'},'>');
    const reload=el('button',{class:'btn sm',title:'Reload'},'Reload');
    const stop=el('button',{class:'btn sm',title:'Stop engine'},'Stop');
    const reconnect=el('button',{class:'btn sm'},'Reconnect');
    const home=el('button',{class:'btn sm',title:'Home'},'Home');
    const bookmark=el('button',{class:'btn sm',title:'Add bookmark'},'Bookmark');
    const shot=el('button',{class:'btn sm',title:'Manual screenshot export'},'Screenshot');
    const full=el('button',{class:'btn sm',title:'Fullscreen'},'Fullscreen');
    const zoomOut=el('button',{class:'btn sm',title:'Zoom out'},'-');
    const zoomReset=el('button',{class:'btn sm',title:'Reset zoom'},'100%');
    const zoomIn=el('button',{class:'btn sm',title:'Zoom in'},'+');
    const findInp=el('input',{type:'text',placeholder:'Find in page',style:'width:150px'});
    const findBtn=el('button',{class:'btn sm'},'Find');

    const canvas=el('canvas',{tabindex:'0',style:'width:'+BASE_W+'px;height:'+BASE_H+'px;display:block;background:#000;cursor:crosshair;flex-shrink:0'});
    canvas.width=BASE_W; canvas.height=BASE_H;
    canvas.setAttribute('aria-label','Embedded web page canvas');
    const ctx=canvas.getContext('2d');
    const wrap=el('div',{style:'flex:1;min-height:0;border:1px solid var(--stroke);background:#000;overflow:auto;position:relative'});
    wrap.appendChild(canvas);
    const bookmarksBar=el('div',{style:'display:flex;gap:4px;flex-wrap:wrap;margin-top:4px;max-height:48px;overflow:auto'});
    const tip=el('div',{class:'dim',style:'font-size:10px;margin-top:4px;color:#00ff66;background:#000'},'Real Chromium engine · frames streamed live · clicks, wheel and keyboard relayed');
    let running=false, pollTimer=null, drawing=false, disposed=false, zoom=1;
    let lastError='';
    let lastMouseMove=0;

    async function api(p,o){
      try{ o=o||{};o.headers=Object.assign({Authorization:'Bearer '+TOKEN},o.headers||{}); const r=await fetch(BASE+p,o); let j=null;try{j=await r.json();}catch(e){j={ok:false,error:'invalid engine response'};} if(!r.ok&&!j.error)j.error='HTTP '+r.status; if(!r.ok&&j.ok===undefined)j.ok=false; return j; }
      catch(e){ return {ok:false,error:e.message||String(e)}; }
    }
    async function post(p,obj){ return api(p,{method:'POST',headers:H,body:JSON.stringify(obj||{})}); }
    async function fire(p,obj,label,warnOnFailure){ const r=await post(p,obj);if(r&&r.ok===false&&warnOnFailure!==false)setError((label?label+': ':'')+(r.error||'failed'));return r; }
    function setState(text,kind){status.textContent=text;status.className='tag '+(kind||'');}
    function setError(msg){lastError=msg||'';tip.textContent=lastError?('ERROR: '+lastError):'Real Chromium engine · frames streamed live · clicks, wheel and keyboard relayed';tip.style.color=lastError?'#ff5577':'#00ff66';}
    function setZoom(z){
      zoom=Math.max(.5,Math.min(3,Math.round(z*100)/100));
      canvas.style.width=Math.round(BASE_W*zoom)+'px';canvas.style.height=Math.round(BASE_H*zoom)+'px';
      zoomReset.textContent=Math.round(zoom*100)+'%';
    }
    function stopPolling(){if(pollTimer){clearInterval(pollTimer);pollTimer=null;}}
    function renderBookmarks(){
      bookmarksBar.innerHTML='';
      const list=loadBookmarks();
      list.forEach((b,i)=>{
        const btn=el('button',{class:'btn sm',title:b.url+' (Shift-click to remove)',style:'max-width:180px;overflow:hidden;text-overflow:ellipsis'},b.name||b.url);
        btn.addEventListener('click',e=>{
          if(e.shiftKey){const x=loadBookmarks();x.splice(i,1);saveBookmarks(x);renderBookmarks();return;}
          nav(b.url);
        });
        bookmarksBar.appendChild(btn);
      });
      if(!list.length)bookmarksBar.appendChild(el('span',{class:'dim',style:'font-size:10px'},'No local bookmarks. Bookmark adds the current URL only.'));
    }
    function clearCanvas(msg){
      ctx.fillStyle='#000';ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.fillStyle='#00ff66';ctx.font='16px sans-serif';ctx.fillText(msg||'Browser engine stopped. Click Reconnect.',30,50);
    }
    async function start(){
      if(disposed)return;
      stopPolling();
      const target=normalizeUrl(addr.value);addr.value=target;
      setState('starting.','');setError('');
      const r=await post('/start',{url:target,width:BASE_W,height:BASE_H});
      if(!r.ok){setState('engine error','bad');setError(r.error||'could not start browser engine');clearCanvas('Browser engine error. Click Reconnect.');return;}
      running=true;setState('LIVE','ok');
      if(r.navigation){
        if(r.navigation.ok===false){setState('navigation issue','warn');setError(r.navigation.error||'navigation failed');}
        else if(r.navigation.url){addr.value=r.navigation.url;}
      }
      title.textContent='';
      pollTimer=setInterval(()=>{void drawFrame();},50);
      void drawFrame();
    }
    async function drawFrame(){
      if(!running||disposed||drawing)return;
      drawing=true;
      try{
        const st=await api('/state');
        if(!running||disposed)return;
        if(!st.ok||!st.running){
          running=false;stopPolling();setState('engine stopped - Reconnect','warn');clearCanvas();setError(st.error||'');return;
        }
        if(st.title)title.textContent=st.title;
        if(st.url&&document.activeElement!==addr)addr.value=st.url;
        if(st.lastCaptureError)setError('frame capture: '+st.lastCaptureError);
        if(!running||disposed)return;
        const r=await fetch(BASE+'/frame',{headers:{Authorization:'Bearer '+TOKEN}});
        if(r.status===200){
          const blob=await r.blob();const img=await createImageBitmap(blob);
          try{if(!disposed&&running)ctx.drawImage(img,0,0,canvas.width,canvas.height);}finally{img.close();}
          if(lastError&&!lastError.startsWith('navigation'))setError('');
        }else if(r.status!==204){throw new Error('frame HTTP '+r.status);}
      }catch(e){if(!disposed){setState('frame issue - Reconnect','warn');setError(e.message||String(e));}}
      finally{drawing=false;}
    }
    function coords(e){
      const r=canvas.getBoundingClientRect();const x=Math.round((e.clientX-r.left)/r.width*canvas.width);const y=Math.round((e.clientY-r.top)/r.height*canvas.height);
      return {x:Math.max(0,Math.min(canvas.width,x)),y:Math.max(0,Math.min(canvas.height,y))};
    }
    canvas.addEventListener('mousemove',e=>{if(!running)return;const now=Date.now();if(now-lastMouseMove<16)return;lastMouseMove=now;void post('/input',{type:'mouse',action:'move',...coords(e)});});
    canvas.addEventListener('mousedown',e=>{e.preventDefault();canvas.focus();if(running)void fire('/input',{type:'mouse',action:'down',...coords(e),button:buttonName(e.button)},'mouse');});
    canvas.addEventListener('mouseup',e=>{e.preventDefault();if(running)void fire('/input',{type:'mouse',action:'up',...coords(e),button:buttonName(e.button)},'mouse',false);});
    canvas.addEventListener('mouseleave',e=>{if(running&&e.buttons)void post('/input',{type:'mouse',action:'up',...coords(e),button:buttonName(e.button)});});
    canvas.addEventListener('wheel',e=>{e.preventDefault();if(running)void fire('/input',{type:'mouse',action:'wheel',...coords(e),dx:e.deltaX,dy:e.deltaY},'mouse');},{passive:false});
    canvas.addEventListener('contextmenu',e=>e.preventDefault());
    canvas.addEventListener('keydown',e=>{if(!running)return;e.preventDefault();e.stopPropagation();void fire('/input',{type:'key',action:'down',key:keyName(e)},'keyboard');});
    canvas.addEventListener('keyup',e=>{if(!running)return;e.preventDefault();e.stopPropagation();void fire('/input',{type:'key',action:'up',key:keyName(e)},'keyboard',false);});

    async function nav(u){
      const target=normalizeUrl(u);addr.value=target;
      if(running){
        setError('');
        const r=await post('/navigate',{url:target});
        if(r.ok===false){setState('navigation issue','warn');setError(r.error||'navigation failed');}
        else{setState('LIVE','ok');if(r.url)addr.value=r.url;title.textContent='';}
      }else{await start();}
    }
    async function find(){
      const q=String(findInp.value||'').trim();if(!q||!running)return;
      const r=await post('/find',{query:q});setError(r.ok===false?(r.error||'find failed'):(r.found===false?'not found':''));
    }
    async function snapshot(){
      try{
        const r=await fetch(BASE+'/frame',{headers:{Authorization:'Bearer '+TOKEN}});if(r.status!==200)throw new Error('no frame available');
        const blob=await r.blob();const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='nexhigh-screenshot-'+Date.now()+'.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      }catch(e){setError(e.message||String(e));}
    }
    async function halt(){stopPolling();running=false;const r=await post('/stop');if(r.ok===false)setError(r.error||'stop failed');setState('stopped','warn');clearCanvas('Browser engine stopped. Click Reconnect.');}

    go.addEventListener('click',()=>{void nav(addr.value);});
    addr.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();void nav(addr.value);}});
    back.addEventListener('click',async()=>{if(!running)return;const r=await post('/back');if(r.ok===false)setError(r.error||'back failed');else if(r.url)addr.value=r.url;});
    fwd.addEventListener('click',async()=>{if(!running)return;const r=await post('/forward');if(r.ok===false)setError(r.error||'forward failed');else if(r.url)addr.value=r.url;});
    reload.addEventListener('click',async()=>{if(!running)return;const r=await post('/reload');if(r.ok===false)setError(r.error||'reload failed');});
    reconnect.addEventListener('click',()=>{void start();});
    stop.addEventListener('click',()=>{void halt();});
    home.addEventListener('click',()=>{void nav('https://example.com');});
    bookmark.addEventListener('click',()=>{
      const url=normalizeUrl(addr.value);if(!/^https?:\/\//i.test(url)){setError('Only http(s) bookmarks are supported here.');return;}
      const list=loadBookmarks();if(!list.some(b=>b.url===url)){let name=url;try{name=new URL(url).hostname||url;}catch(e){}list.push({name,url});saveBookmarks(list);renderBookmarks();}
    });
    shot.addEventListener('click',()=>{void snapshot();});
    full.addEventListener('click',()=>{if(wrap.requestFullscreen)void wrap.requestFullscreen();});
    zoomOut.addEventListener('click',()=>setZoom(zoom-.1));zoomIn.addEventListener('click',()=>setZoom(zoom+.1));zoomReset.addEventListener('click',()=>setZoom(1));
    findBtn.addEventListener('click',()=>{void find();});findInp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();void find();}});

    body.appendChild(el('div',{class:'app',style:'height:100%'},
      el('div',{class:'card',style:'flex-shrink:0;background:#000;color:#00ff66'},
        el('div',{class:'row'},el('h3',{},NX.iconEl?NX.iconEl('globe','sm'):'',' Embedded Browser'),title,el('div',{class:'spacer'}),status),
        el('div',{class:'row',style:'margin-top:8px;flex-wrap:wrap;gap:4px'},back,fwd,reload,home,reconnect,stop,addr,go),
        el('div',{class:'row',style:'margin-top:6px;flex-wrap:wrap;gap:4px'},bookmark,shot,full,zoomOut,zoomReset,zoomIn,findInp,findBtn)),
      bookmarksBar,wrap,tip));
    renderBookmarks();setZoom(1);start();

    if(win){const prevOnClose=win.onclose;win.onclose=function(){disposed=true;stopPolling();void post('/stop');if(typeof prevOnClose==='function')return prevOnClose.apply(this,arguments);};}
  }
  NX.apps.embedded = { name:'Embedded Browser', icon:'globe', cat:'Ops',
    desc:'real Chromium browser rendered inside this OS; keyboard/mouse, find, zoom, bookmarks, screenshot', mount:mountEmbedded };
  // Discoverable alias: this is a real browser embedded in the OS. It is NOT
  // a patched/signed Nexus build; Nexus Console remains the genuine Nexus route.
  NX.apps.nexusbrowser = Object.assign({}, NX.apps.embedded, {
    name:'Nexus Browser (embedded Chromium)',
    desc:'real browser inside NexHigh — embedded Chromium engine, not a modified Nexus build'
  });
})();
