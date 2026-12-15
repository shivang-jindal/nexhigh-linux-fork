/* ============================================================
 * NexHigh Bot Shield — honest, local anti-spam controls.
 * Cannot stop a determined bot from a browser page, but it can:
 *  - rate-limit sensitive actions with sliding windows
 *  - require a proof-of-human challenge after suspicious bursts
 *  - provide honeypot fields for forms
 *  - log every blocked/challenged event for review
 * No data leaves this profile. No CAPTCHA vendor is contacted.
 * ============================================================ */
(() => {
  const KEY='nxh.antibot.v1', LOG='nxh.antibot.log';
  const DEF={enabled:true,challengeAfter:5,windowMs:30000,logMax:200};
  let cfg;try{cfg=Object.assign({},DEF,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){cfg=Object.assign({},DEF);}
  const events={};
  function save(){try{localStorage.setItem(KEY,JSON.stringify(cfg));}catch(e){}}
  function loadLog(){try{return JSON.parse(localStorage.getItem(LOG)||'[]');}catch(e){return [];}}
  function log(kind,action,detail){
    const l=loadLog();l.unshift({at:Date.now(),kind,action,detail:String(detail||'').slice(0,160)});
    try{localStorage.setItem(LOG,JSON.stringify(l.slice(0,cfg.logMax)));}catch(e){}
  }
  function recent(action){return events[action]||(events[action]=[]);}
  function prune(action,now){
    const a=recent(action);while(a.length&&now-a[0]>cfg.windowMs)a.shift();return a;
  }
  function honeypot(){const i=el('input',{type:'text',name:'website',style:'position:absolute;left:-9999px',tabindex:'-1',autocomplete:'off'});return i;}
  function honeypotFilled(root){const f=root.querySelector('input[name=website]');return !!(f&&f.value.trim());}

  async function challenge(action){
    const a=Math.floor(Math.random()*9)+2,b=Math.floor(Math.random()*9)+2;
    const d=await NX.decide({title:'Verify you are human',icon:'shieldcheck',
      body:'Several '+action+' attempts happened quickly. Solve this to continue.',
      lines:[{text:'This is a local proof-of-human check — nothing is sent anywhere.'}],
      input:true,placeholder:String(a)+' + '+b+' = ?',
      choices:[{id:'cancel',label:'Cancel'},{id:'ok',label:'Continue',primary:true,requireTyped:String(a+b)}]});
    if(d.id!=='ok'){log('challenge_failed',action,'cancelled or wrong');return false;}
    log('challenge_passed',action,'ok');return true;
  }
  async function guard(action,opts){
    opts=opts||{};
    if(!cfg.enabled)return true;
    if(opts.root&&honeypotFilled(opts.root)){log('bot_honeypot',action,'hidden field filled');return false;}
    const now=Date.now(),a=prune(action,now);
    if(a.length>=cfg.challengeAfter){
      log('rate_limit',action,a.length+' in window');
      if(!await challenge(action))return false;
      a.length=0;a.push(now);return true;
    }
    a.push(now);return true;
  }
  function stats(){
    const l=loadLog(),out={};
    l.forEach(x=>{out[x.kind]=(out[x.kind]||0)+1;});
    return {log:l,counts:out,config:Object.assign({},cfg)};
  }
  function clearLog(){localStorage.removeItem(LOG);}
  function setConfig(next){cfg=Object.assign({},cfg,next);save();}
  NX.antibot={guard,challenge,honeypot,honeypotFilled,stats,clearLog,setConfig,log};
})();
