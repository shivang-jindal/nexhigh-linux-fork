/* ============================================================
 * APP: Cron Lab — REAL cron expression parser + next-run calculator
 * Handles *, lists, ranges, steps, month/day names, DOM/DOW OR rule.
 * ============================================================ */
(() => {
  const MONTHS=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
  const DAYS=['sun','mon','tue','wed','thu','fri','sat'];
  function names(s, table){ s=s.toLowerCase(); for(let i=0;i<table.length;i++) if(s===table[i]) return String(i); return s; }

  function parseField(raw, min, max, table){
    const set=new Set();
    let restricted = raw.trim()!=='*';
    for(const part of raw.split(',')){
      let p=part.trim(); if(!p) throw new Error('empty field part');
      if(table) p=names(p,table);
      let step=1, base=p;
      if(p.indexOf('/')>=0){ const q=p.split('/'); base=q[0]; step=parseInt(q[1],10); if(!step||step<1) throw new Error('bad step'); }
      if(base==='*'){ for(let v=min;v<=max;v+=step) set.add(v); }
      else if(base.indexOf('-')>=0){
        const r=base.split('-'); let lo=parseInt(names(r[0],table||[]),10), hi=parseInt(names(r[1],table||[]),10);
        if(isNaN(lo)||isNaN(hi)||lo>hi) throw new Error('bad range '+base);
        for(let v=lo;v<=hi;v+=step) set.add(v);
      } else {
        const v=parseInt(base,10);
        if(isNaN(v)||v<min||v>max) throw new Error('value out of range: '+base);
        set.add(v);
      }
    }
    if(!set.size) throw new Error('field matches nothing');
    return {set, restricted};
  }

  function parse(expr){
    const parts=expr.trim().split(/\s+/);
    if(parts.length!==5) throw new Error('expected 5 fields: minute hour day-of-month month day-of-week');
    return {
      minute: parseField(parts[0],0,59),
      hour:   parseField(parts[1],0,23),
      dom:    parseField(parts[2],1,31),
      month:  parseField(parts[3],1,12,MONTHS.map((m,i)=>i+1)), // names map to 1-12 below
      dow:    parseField(parts[4],0,7,DAYS),
      raw:expr.trim()
    };
  }
  // month names above need 1-based mapping; re-map if user typed names
  function fixMonths(expr){
    const p=expr.trim().split(/\s+/);
    if(p.length===5) p[3]=p[3].replace(/[a-z]{3}/gi, m=>{
      const i=MONTHS.indexOf(m.toLowerCase()); return i>=0?String(i+1):m;
    });
    return p.join(' ');
  }

  function describe(f){
    function list(set,max){ const a=[...set].sort((x,y)=>x-y); if(a.length===max) return 'every'; if(a.length===1) return String(a[0]);
      if(a.length===max-1){ const miss=[]; for(let i=0;i<=max;i++) if(!set.has(i)) miss.push(i); return 'all except '+miss.join(','); }
      return a.slice(0,8).join(',')+(a.length>8?'…':''); }
    return 'minute '+list(f.minute.set,59)+' · hour '+list(f.hour.set,23)
      +' · day-of-month '+list(f.dom.set,31)+' · month '+list(f.month.set,12)
      +' · day-of-week '+list(f.dow.set,7);
  }
  function matches(d,f){
    if(!f.minute.set.has(d.getMinutes())) return false;
    if(!f.hour.set.has(d.getHours())) return false;
    if(!f.month.set.has(d.getMonth()+1)) return false;
    const domOk=f.dom.set.has(d.getDate()), dowOk=f.dow.set.has(d.getDay()%7);
    if(f.dom.restricted && f.dow.restricted){ if(!domOk && !dowOk) return false; }
    else if(!domOk || !dowOk) return false;
    return true;
  }
  function nextRuns(f,count){
    const out=[]; let d=new Date(); d.setSeconds(0,0); d=new Date(d.getTime()+60000);
    const limit=Date.now()+1000*60*60*24*366*2;
    while(out.length<count && d.getTime()<limit){
      if(matches(d,f)){ out.push(new Date(d)); }
      d=new Date(d.getTime()+60000);
    }
    return out;
  }

  function mountCron(body){
    const expr=el('input',{type:'text',value:'*/15 * * * *',placeholder:'*/15 * * * *'});
    const run=el('button',{class:'btn primary'},'Parse & preview');
    const err=el('div',{class:'err'});
    const desc=el('div',{class:'card'});
    const next=el('div',{class:'card'});
    const presets=el('div',{class:'row',style:'flex-wrap:wrap;gap:6px'});
    ['*/5 * * * *','0 * * * *','0 9 * * 1-5','30 2 * * *','0 0 1 * *','@daily-ish: 0 0 * * *'].forEach(function(p){
      presets.appendChild(el('button',{class:'btn sm',onclick:()=>{expr.value=p.replace('@daily-ish: ','');run.click();}},p));
    });
    function render(){
      err.textContent=''; desc.innerHTML=''; next.innerHTML='';
      try{
        const f=parse(fixMonths(expr.value));
        desc.appendChild(el('h3',{html:'✔ Valid cron expression'}));
        desc.appendChild(el('div',{class:'mono',style:'color:var(--accent)'},f.raw));
        desc.appendChild(el('div',{class:'dim',style:'font-size:12px;margin-top:8px'},describe(f)));
        const runs=nextRuns(f,8);
        next.appendChild(el('h3',{html:'⏭ Next run times (local time)'}));
        runs.forEach(function(d){
          next.appendChild(el('div',{class:'mono',style:'font-size:12px'},
            d.toLocaleString(undefined,{weekday:'short',year:'numeric',month:'short',day:'2-digit',hour:'2-digit',minute:'2-digit'})));
        });
        if(!runs.length) next.appendChild(el('div',{class:'dim'},'no run found within 2 years'));
      }catch(e){ err.textContent=e.message; }
    }
    run.addEventListener('click',render);
    expr.addEventListener('keydown',e=>{if(e.key==='Enter')render();});
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{html:'⏰ Cron Lab'}),
        el('div',{class:'dim',style:'font-size:11px;line-height:1.6;margin:6px 0'},
          'Real 5-field cron parser: steps, ranges, lists, month/day names, and the day-of-month OR day-of-week rule. Next run times are computed by stepping the clock — no approximation.'),
        el('div',{class:'row'},expr,run),err),
      el('div',{class:'card'},presets),desc,next));
    render();
  }
  NX.apps.cronlab = { name:'Cron Lab', icon:'⏰', cat:'Ops', desc:'real cron parser + next runs', mount:mountCron };
})();
