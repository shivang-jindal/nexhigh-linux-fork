/* ============================================================
 * Tools9 apps — Base-N Calculator, Statistics Lab, Units Converter
 * ============================================================ */
(() => {
  const T=NX.tools9;
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const kv=(h,p)=>p.forEach(x=>{h.appendChild(el('div',{class:'k'},x[0]));h.appendChild(el('div',{class:'v mono'},String(x[1])));});
  const out=()=>el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;word-break:break-all;max-height:180px;overflow:auto;background:var(--bg-1);padding:8px;border:1px solid var(--stroke)'});

  function mountBase(body){
    const inp=el('input',{type:'text',value:'255',placeholder:'number to convert'});
    const from=el('input',{type:'number',value:'10',min:'2',max:'36',style:'width:64px'});
    const to=el('input',{type:'number',value:'2',min:'2',max:'36',style:'width:64px'});
    const btn=el('button',{class:'btn primary'},'Convert');const o=out();
    function run(){try{const r=T.baseConvert(inp.value,from.value,to.value);
      o.textContent='result: '+r.result+'\ndecimal: '+r.decimal+'\nexact integer: '+r.integer;
    }catch(e){o.textContent=e.message;}}
    inp.addEventListener('input',run);btn.addEventListener('click',run);
    const presets=el('div',{class:'row',style:'margin-top:7px'});
    [['255',10,2],['4096',10,16],['101101',2,10],['DEADBEEF',16,10],['0.625',10,2]].forEach(p=>{
      presets.appendChild(el('button',{class:'btn sm',onclick:()=>{inp.value=p[0];from.value=p[1];to.value=p[2];run();}},p[0]+' b'+p[1]+'→b'+p[2]));});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Base-N Calculator'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Real arbitrary-base conversion (2–36) using BigInt — including fractional parts. `nxsh: base <value> <from> <to>`'),
      inp,el('div',{class:'row',style:'margin-top:7px'},el('label',{},'from'),from,el('label',{},'to'),to,btn),presets),o));
    run();
  }

  function mountStats(body){
    const inp=el('textarea',{rows:4,placeholder:'numbers separated by spaces, commas or newlines'});
    inp.value='2 4 4 4 5 5 7 9';
    const btn=el('button',{class:'btn primary'},'Analyse');
    const box=el('div',{class:'kv'});const o=el('div',{});
    btn.addEventListener('click',()=>{
      try{
        const nums=inp.value.split(/[\s,;]+/).filter(Boolean).map(Number);
        const d=T.describe(nums);box.innerHTML='';
        kv(box,[['count',d.count],['sum',d.sum],['mean',d.mean.toFixed(4)],['median',d.median],
          ['mode(s)',d.modes.join(', ')],['std deviation',d.stdDev.toFixed(4)],['variance',d.variance.toFixed(4)],
          ['min / max',d.min+' / '+d.max],['range',d.range],['Q1 / Q3',d.q1+' / '+d.q3],['IQR',d.iqr]]);
        o.innerHTML='';o.appendChild(el('div',{class:'card'},el('h3',{html:'Descriptive statistics'}),box));
      }catch(e){o.textContent=e.message;}
    });
    // regression pane
    const pairs=el('textarea',{rows:3,placeholder:'x,y per line'});pairs.value='1,2\n2,4\n3,6\n4,8';
    const rbtn=el('button',{class:'btn sm'},'Fit line');const ro=out();
    rbtn.addEventListener('click',()=>{try{
      const ps=pairs.value.split(/\n/).map(l=>{const p=l.split(',').map(Number);return {x:p[0],y:p[1]};}).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y));
      const r=T.regression(ps);ro.textContent=r.equation+'\nslope='+r.slope+'\nintercept='+r.intercept+'\nr='+r.r.toFixed(5)+'\nR²='+r.rSquared.toFixed(5)+'\nn='+r.n;
    }catch(e){ro.textContent=e.message;}});
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{html:'Statistics Lab'}),
        el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Real sample statistics (n−1 variance), median via linear interpolation, and least-squares linear regression.'),
        inp,el('div',{style:'height:7px'}),btn),o,
      el('div',{class:'card'},el('h3',{html:'Linear regression'}),pairs,el('div',{style:'height:7px'}),rbtn,ro)));
    btn.click();
  }

  function mountUnits(body){
    const cat=el('select',{},...Object.keys(T.UNITS).map(k=>el('option',{value:k},k[0].toUpperCase()+k.slice(1))),
      el('option',{value:'temperature'},'Temperature'));
    const val=el('input',{type:'number',value:'1',step:'any',style:'width:110px'});
    const from=el('select',{}),to=el('select',{});
    const swap=el('button',{class:'btn sm'},'⇄');
    const res=el('div',{class:'tag'},'—');
    function fill(){
      const units=cat.value==='temperature'?T.TEMP:Object.keys(T.UNITS[cat.value].factors);
      from.innerHTML='';to.innerHTML='';
      units.forEach(u=>{from.appendChild(el('option',{value:u},u));to.appendChild(el('option',{value:u},u));});
      if(units.length>1)to.selectedIndex=1;
      run();
    }
    function run(){
      try{
        if(cat.value==='temperature'){const r=T.temp(+val.value,from.value,to.value);res.textContent=val.value+' '+from.value+' = '+r.toFixed(6)+' '+to.value;}
        else{const r=T.convert(+val.value,cat.value,from.value,to.value);res.textContent=val.value+' '+from.value+' = '+r.result.toPrecision(10)+' '+to.value+'\n('+r.formula+')';}
        res.className='tag ok';
      }catch(e){res.textContent=e.message;res.className='tag bad';}
    }
    cat.addEventListener('change',fill);val.addEventListener('input',run);from.addEventListener('change',run);to.addEventListener('change',run);
    swap.addEventListener('click',()=>{const a=from.value;from.value=to.value;to.value=a;run();});
    const presets=el('div',{class:'row',style:'margin-top:7px'});
    [['length','1','km','mi'],['mass','1','kg','lb'],['data','1','GiB','MiB'],['temperature','100','C','F']].forEach(p=>{
      presets.appendChild(el('button',{class:'btn sm',onclick:()=>{cat.value=p[0];fill();val.value=p[1];from.value=p[2];to.value=p[3];run();}},p[0]+': '+p[2]+'→'+p[3]));});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Units Converter'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Real unit conversion with exact factors (including binary data units and absolute-zero validation for temperature).'),
      el('div',{class:'row'},cat,val,from,swap,to),presets,el('div',{style:'height:8px'}),res)));
    fill();
  }

  NX.apps.basen={name:'Base-N Calculator',icon:'binary',cat:'Utilities',desc:'real base 2–36 conversion with fractions',mount:mountBase};
  NX.apps.statslab={name:'Statistics Lab',icon:'chart',cat:'Utilities',desc:'real descriptive stats + regression',mount:mountStats};
  NX.apps.units={name:'Units Converter',icon:'ruler',cat:'Utilities',desc:'real length/mass/data/temp/time conversion',mount:mountUnits};
})();
