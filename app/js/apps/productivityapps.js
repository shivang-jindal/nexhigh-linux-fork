/* ============================================================
 * Productivity apps — Calculator Pro, Calendar & World Clock,
 * Recycle Bin, Disk Usage
 * ============================================================ */
(() => {
  const P=NX.productivity;
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const fmt=n=>n>=1048576?(n/1048576).toFixed(2)+' MB':n>=1024?(n/1024).toFixed(1)+' KB':n+' B';

  function mountCalc(body){
    const inp=el('input',{type:'text',value:'(2+3)*4',placeholder:'expression, e.g. sqrt(16)+2^3'});
    const res=el('div',{class:'tag'},'—');
    const history=el('div',{class:'mono',style:'font-size:11px;max-height:150px;overflow:auto'});
    const hist=[];
    function run(){
      try{const v=P.evaluate(inp.value);res.textContent='= '+v;res.className='tag ok';
        hist.unshift(inp.value+'  =  '+v);if(hist.length>30)hist.pop();
        history.innerHTML='';hist.forEach(h=>history.appendChild(el('div',{style:'border-bottom:1px solid var(--stroke);padding:2px 0'},esc(h))));
      }catch(e){res.textContent=e.message;res.className='tag bad';}
    }
    inp.addEventListener('keydown',e=>{if(e.key==='Enter')run();});
    const keys=['7','8','9','/', '4','5','6','*', '1','2','3','-', '0','.','(',')', '+','^','%','sqrt(','abs('];
    const pad=el('div',{style:'display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-top:8px'});
    keys.forEach(k=>pad.appendChild(el('button',{class:'btn sm',onclick:()=>{inp.value+=k;run();}},k)));
    const funcs=el('div',{class:'dim',style:'font-size:10px;margin-top:6px'},
      'Functions: '+Object.keys(P.FUNCS).join(', ')+' · constants pi, e · nxsh: calc <expression>');
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Calculator Pro'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Real safe expression parser — no eval(). Shunting-yard with functions, powers and parentheses.'),
      inp,el('div',{style:'height:7px'}),res,pad,funcs),
      el('div',{class:'card'},el('h3',{html:'History'}),history)));
    run();
  }

  function mountCalendar(body){
    const today=new Date();
    let y=today.getFullYear(),m=today.getMonth(),sel=today.getDate();
    const title=el('b',{style:'font-size:13px'});
    const grid=el('div',{style:'display:grid;grid-template-columns:repeat(7,1fr);gap:3px'});
    const note=el('textarea',{rows:3,placeholder:'note for this day (saved to VFS)'});
    const noteInfo=el('div',{class:'dim',style:'font-size:10px'});
    const NOTES='/home/nexhigh/calendar.json';
    function load(){try{const n=NX.FS.resolve(NOTES);return n&&n.t==='f'?JSON.parse(String(n.c)):{};}catch(e){return {};}}
    function save(d){NX.FS.writeFile(NOTES,JSON.stringify(d,null,2));}
    function render(){
      title.textContent=new Date(y,m,1).toLocaleString(undefined,{month:'long',year:'numeric'});
      grid.innerHTML='';
      ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].forEach(d=>grid.appendChild(el('div',{class:'mono',style:'font-size:10px;text-align:center;color:var(--accent)'},d)));
      const data=load(),cells=P.monthGrid(y,m);
      cells.forEach(d=>{
        if(!d){grid.appendChild(el('div',{}));return;}
        const has=!!data[d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()];
        const isToday=d.toDateString()===today.toDateString();
        const b=el('button',{style:'padding:6px 2px;background:'+(d.getDate()===sel?'var(--bg-4)':'var(--bg-3)')+
          ';border:1px solid '+(isToday?'var(--accent)':'var(--stroke)')+';color:var(--txt);font-size:11px'},
          d.getDate()+(has?' •':''));
        b.addEventListener('click',()=>{sel=d.getDate();render();});
        grid.appendChild(b);
      });
      const key=y+'-'+(m+1)+'-'+sel;
      note.value=data[key]||'';
      noteInfo.textContent=note.value?'note saved for '+key:'no note for '+key;
    }
    note.addEventListener('input',()=>{
      const d=load(),key=y+'-'+(m+1)+'-'+sel;
      if(note.value)d[key]=note.value;else delete d[key];
      save(d);noteInfo.textContent=d[key]?'note saved for '+key:'no note for '+key;
    });
    const prev=el('button',{class:'btn sm'},'‹ Prev'),next=el('button',{class:'btn sm'},'Next ›');
    prev.addEventListener('click',()=>{m--;if(m<0){m=11;y--;}sel=1;render();});
    next.addEventListener('click',()=>{m++;if(m>11){m=0;y++;}sel=1;render();});
    const clocks=el('div',{});
    P.ZONES.forEach(z=>clocks.appendChild(el('div',{class:'row',style:'border-bottom:1px solid var(--stroke);padding:4px 0;font-size:11px'},
      el('span',{style:'width:170px'},z),el('b',{class:'mono'},P.zoneTime(z)))));
    setInterval(()=>{clocks.innerHTML='';P.ZONES.forEach(z=>clocks.appendChild(el('div',{class:'row',style:'border-bottom:1px solid var(--stroke);padding:4px 0;font-size:11px'},
      el('span',{style:'width:170px'},z),el('b',{class:'mono'},P.zoneTime(z)))));},1000);
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('div',{class:'row'},prev,title,next),el('div',{style:'height:8px'}),grid,
        el('div',{style:'height:8px'}),note,noteInfo),
      el('div',{class:'card'},el('h3',{html:'World clock'}),clocks)));
    render();
  }

  function mountTrash(body){
    const list=el('div',{});
    async function render(){
      P.ensureTrash();list.innerHTML='';
      const items=P.trashList();
      if(!items.length){list.appendChild(el('div',{class:'dim'},'Recycle bin is empty.'));return;}
      items.forEach(it=>list.appendChild(el('div',{class:'card',style:'margin-bottom:6px'},
        el('div',{class:'row'},NX.iconEl('trash','sm'),el('b',{},esc(it.name)),el('div',{class:'spacer'}),
          el('span',{class:'tag'},it.node.t==='d'?'folder':fmt(it.size)),
          el('button',{class:'btn sm',onclick:()=>{
            try{P.restore(it.name);NX.toast('Recycle Bin',it.name+' restored','ok');render();}
            catch(e){NX.toast('Recycle Bin',e.message,'bad');}
          }},'Restore'),
          el('button',{class:'btn sm',onclick:async()=>{
            const d=await NX.decide({title:'Delete permanently?',icon:'trash',body:'Delete '+it+' from the recycle bin? This cannot be undone.',
              choices:[{id:'cancel',label:'Cancel'},{id:'del',label:'Delete',primary:true}]});
            if(d.id==='del'){NX.FS.rm('/home/nexhigh/.trash/'+it.name,undefined,true);render();}
          }},'Delete')))));
    }
    const path=el('input',{type:'text',placeholder:'/home/nexhigh/notes'});
    const btn=el('button',{class:'btn sm'},'Move to bin');
    btn.addEventListener('click',()=>{try{P.trashFile(path.value);NX.toast('Recycle Bin','moved to bin','ok');render();}
      catch(e){NX.toast('Recycle Bin',e.message,'bad');}});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Recycle Bin'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Real VFS trash. Move a file in, restore it or delete permanently. Also available as `nxsh: trash <file>`.'),
      el('div',{class:'row'},path,btn)),list));
    render();
  }

  function mountUsage(body){
    const list=el('div',{});
    function render(){
      const u=P.usage('/');list.innerHTML='';
      list.appendChild(el('div',{class:'card'},el('div',{class:'row'},el('h3',{html:'VFS disk usage'}),
        el('div',{class:'spacer'}),el('span',{class:'tag'},fmt(u.total)+' used'))));
      const t=el('div',{class:'card'},el('h3',{html:'Breakdown'}));
      u.rows.slice(0,60).forEach(r=>{
        const bar=el('div',{style:'height:6px;background:var(--bg-4);min-width:60px;flex:1'});
        bar.appendChild(el('div',{style:'height:100%;width:'+Math.min(100,r.percent)+'%;background:var(--accent)'}));
        t.appendChild(el('div',{class:'row',style:'border-bottom:1px solid var(--stroke);padding:4px 0;font-size:11px'},
          el('span',{class:'mono',style:'width:250px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'},r.path),
          bar,el('span',{style:'width:70px;text-align:right'},fmt(r.size))));
      });
      list.appendChild(t);
    }
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Disk Usage'}),
      el('div',{class:'dim',style:'font-size:11px'},'Real walk of the virtual filesystem — sizes are actual stored bytes.'),
      el('div',{style:'height:7px'}),el('button',{class:'btn sm',onclick:render},'Refresh')),list));
    render();
  }

  NX.apps.calculator={name:'Calculator Pro',icon:'calculator',cat:'Utilities',desc:'real expression evaluator, no eval()',mount:mountCalc};
  NX.apps.calendar={name:'Calendar & Clock',icon:'calendar',cat:'Utilities',desc:'real month grid, notes and world clock',mount:mountCalendar};
  NX.apps.recyclebin={name:'Recycle Bin',icon:'trash',cat:'Utilities',desc:'real VFS trash with restore',mount:mountTrash};
  NX.apps.diskusage={name:'Disk Usage',icon:'pie',cat:'Utilities',desc:'real VFS size analyzer',mount:mountUsage};
})();
