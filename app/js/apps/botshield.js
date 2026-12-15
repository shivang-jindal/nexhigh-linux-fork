/* Bot Shield UI — rate limits, challenge thresholds and event log. */
(() => {
  function mount(body){
    const cfg=NX.antibot.stats().config;
    const on=el('input',{type:'checkbox'});on.checked=cfg.enabled;
    const after=el('input',{type:'number',value:cfg.challengeAfter,min:'1',style:'width:70px'});
    const win=el('input',{type:'number',value:cfg.windowMs/1000,min:'5',style:'width:70px'});
    const msg=el('div',{class:'dim',style:'font-size:11px;min-height:16px'});
    const counts=el('div',{class:'kv'});
    const log=el('div',{});
    function refresh(){
      const s=NX.antibot.stats();counts.innerHTML='';
      Object.keys(s.counts).forEach(k=>{counts.appendChild(el('div',{class:'k'},k));counts.appendChild(el('div',{class:'v'},String(s.counts[k])));});
      if(!Object.keys(s.counts).length){counts.appendChild(el('div',{class:'dim'},'No events yet.'));}
      log.innerHTML='';s.log.slice(0,25).forEach(x=>log.appendChild(el('div',{style:'border-bottom:1px solid var(--stroke);padding:3px 0;font-size:11px'},
        new Date(x.at).toLocaleTimeString()+'  '+x.kind+'  '+x.action+'  '+x.detail)));
    }
    const save=el('button',{class:'btn primary'},'Save');
    save.addEventListener('click',()=>{NX.antibot.setConfig({enabled:on.checked,challengeAfter:+after.value||5,windowMs:(+win.value||30)*1000});msg.textContent='saved';refresh();});
    const test=el('button',{class:'btn sm'},'Test challenge');
    test.addEventListener('click',async()=>{const ok=await NX.antibot.challenge('manual test');msg.textContent=ok?'human verified':'cancelled/failed';refresh();});
    const clear=el('button',{class:'btn sm'},'Clear log');
    clear.addEventListener('click',()=>{NX.antibot.clearLog();refresh();});
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{html:'Bot Shield'}),
        el('div',{class:'warn',style:'font-size:11px;line-height:1.6;margin:5px 0'},
          'Honest limit: a browser page cannot stop a determined bot. These local controls rate-limit sensitive actions, require a proof-of-human challenge after bursts, and log every event. No third-party CAPTCHA is contacted.'),
        el('div',{class:'row'},el('label',{},'Enabled'),on,el('label',{},'Challenge after'),after,el('label',{},'Window sec'),win,save),
        el('div',{style:'height:7px'}),el('div',{class:'row'},test,clear),msg,counts),
      el('div',{class:'card'},el('h3',{html:'Recent events'}),log)));
    refresh();
  }
  NX.apps.botshield={name:'Bot Shield',icon:'shield',cat:'Security',desc:'local rate limits, proof-of-human challenges and logs',mount};
})();
