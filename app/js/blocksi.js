/* ============================================================
 * NexHigh Web Filter (Blocksi-style, local and transparent).
 * Real URL classification, allow/block lists, daily time budgets,
 * schedules, attempt logs and student access requests.
 * No covert capture, no remote control of the student machine.
 * ============================================================ */
(() => {
  const KEY='nxh.filter.v1', ATT='nxh.filter.attempts', REQ='nxh.filter.requests';
  const DEFAULT={
    enabled:true,
    blockedCategories:['adult','gambling','social','games','video','shopping'],
    allowlist:[],blocklist:[],
    dailyMinutes:120,
    schedule:{start:'08:00',end:'16:00',enabled:false}
  };
  let p;try{p=Object.assign({},DEFAULT,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){p=Object.assign({},DEFAULT);}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(p));}catch(e){}}
  const CATS={
    adult:['porn','xxx','adult','nsfw'],
    gambling:['casino','bet','poker','lottery','gambling'],
    social:['facebook','instagram','tiktok','twitter','x.com','snapchat','discord','reddit'],
    games:['roblox','minecraft','steam','epicgames','playstation','xbox','game'],
    video:['youtube','netflix','hulu','twitch','tiktok'],
    shopping:['amazon','ebay','walmart','shop','buy'],
    education:['wikipedia','khanacademy','coursera','edx','school','edu','docs','github','stackoverflow'],
    news:['news','bbc','cnn','reuters']
  };
  function classify(url){
    const s=String(url||'').toLowerCase();
    for(const cat of Object.keys(CATS))if(CATS[cat].some(k=>s.includes(k)))return cat;
    return 'other';
  }
  function load(key){try{return JSON.parse(localStorage.getItem(key)||'[]');}catch(e){return [];}}
  function push(key,rec){const l=load(key);l.unshift(rec);localStorage.setItem(key,JSON.stringify(l.slice(0,200)));}
  function usage(){
    const day=new Date().toISOString().slice(0,10);
    let u;try{u=JSON.parse(localStorage.getItem('nxh.filter.usage')||'{}');}catch(e){u={};}
    if(!u[day])u[day]={seconds:0};return {day,u};
  }
  function tick(seconds){
    const {day,u}=usage();u[day].seconds=(u[day].seconds||0)+seconds;
    localStorage.setItem('nxh.filter.usage',JSON.stringify(u));
  }
  function check(url){
    if(!p.enabled)return {allowed:true,reason:'filter disabled'};
    const s=String(url||'').trim();
    if(!/^https?:\/\//i.test(s))return {allowed:false,reason:'only http(s) URLs are allowed'};
    const host=(()=>{try{return new URL(s).hostname.toLowerCase();}catch(e){return s.toLowerCase();}})();
    let reason=null;
    if(p.blocklist.some(x=>s.toLowerCase().includes(String(x).toLowerCase())))reason='blocked by teacher list';
    if(p.allowlist.some(x=>s.toLowerCase().includes(String(x).toLowerCase())))reason=null;
    if(!reason){
      const cat=classify(s);
      if(p.blockedCategories.includes(cat))reason='category blocked: '+cat;
    }
    if(!reason&&p.schedule.enabled){
      const now=new Date().toTimeString().slice(0,5);
      if(now<p.schedule.start||now>p.schedule.end)reason='outside allowed hours '+p.schedule.start+'–'+p.schedule.end;
    }
    if(!reason){
      const x=usage(),u=x.u;if((u[x.day]?.seconds||0)/60>=p.dailyMinutes)
        reason='daily time budget reached ('+p.dailyMinutes+' min)';
    }
    if(reason)logAttempt(s,reason);
    return {allowed:!reason,reason:reason||'allowed',category:classify(s)};
  }
  function logAttempt(url,reason){push(ATT,{at:Date.now(),url,reason});}
  function attempts(){return load(ATT);}
  function request(url,reason,student){
    push(REQ,{at:Date.now(),url,reason,student:student||'student',status:'pending'});
    return {ok:true};
  }
  function requests(){return load(REQ);}
  function decideRequest(i,approve){
    const l=load(REQ);if(!l[i])return;
    l[i].status=approve?'approved':'denied';l[i].decidedAt=Date.now();
    localStorage.setItem(REQ,JSON.stringify(l));
    if(approve){const a=p.allowlist;if(a.indexOf(l[i].url)<0)a.push(l[i].url);p.allowlist=a;save();}
  }
  function policy(){return JSON.parse(JSON.stringify(p));}
  function setPolicy(next){p=Object.assign({},p,next);save();}
  NX.filter={policy,setPolicy,check,classify,attempts,requests,request,decideRequest,tick,usage,CATS};
})();
