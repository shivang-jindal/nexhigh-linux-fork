/* Kernel Lab UI — sub-tools for real kernel inspection and build steps. */
(() => {
  const K=NX.kernel;
  function pane(pane,action,desc,argLabel){
    const out=el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;word-break:break-all;max-height:260px;overflow:auto;background:#000;color:#00ff66;padding:8px;border:1px solid #0f6a38'});
    const arg=argLabel?el('input',{type:'text',placeholder:argLabel}):null;
    const btn=el('button',{class:'btn primary'},'Run');
    const status=el('div',{class:'dim',style:'font-size:11px;min-height:16px'});
    btn.addEventListener('click',async()=>{
      status.textContent='requesting approval…';
      try{
        let a=null;
        if(arg){a=argLabel==='Archive path'?K.safeArchive(arg.value):K.safeName(arg.value);}
        const r=await K.run(action,a,desc);
        status.textContent=r.ok?'REAL on booted Linux':(r.error||'cancelled');
        out.textContent=r.ok?String(r.stdout||'(no output)').slice(0,8000):JSON.stringify(r);
      }catch(e){status.textContent=e.message;}
    });
    pane.appendChild(el('div',{class:'card'},el('h3',{html:desc}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},
        'Runs a fixed helper action through the approved live bridge. Nothing runs automatically.'),
      arg,el('div',{style:'height:6px'}),btn,status,out));
  }
  const defs=[
    {id:'status',name:'Status',mount:p=>pane(p,'status','Kernel & source status')},
    {id:'info',name:'Info',mount:p=>pane(p,'info','Kernel info')},
    {id:'dmesg',name:'dmesg',mount:p=>pane(p,'dmesg','Kernel message buffer')},
    {id:'modules',name:'Modules',mount:p=>pane(p,'modules','Loaded modules')},
    {id:'modinfo',name:'modinfo',mount:p=>pane(p,'modinfo','Module information','Module name')},
    {id:'source',name:'Source',mount:p=>pane(p,'extract','Extract kernel source','Archive path')},
    {id:'build',name:'Build steps',mount:p=>{
      const list=el('div',{});
      const out=el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;max-height:260px;overflow:auto;background:#000;color:#00ff66;padding:8px;border:1px solid #0f6a38'});
      list.appendChild(el('div',{class:'warn',style:'font-size:11px;line-height:1.6'},
        'Real kernel compilation can take hours and several GB. It is intended for a proper Linux machine with network and disk — not a small USB stick. Each step is operator-approved and logged.'));
      K.ACTIONS.filter(a=>['deps','configure','build','modules'].includes(a[0])).forEach(([a,label])=>{
        list.appendChild(el('button',{class:'btn sm',style:'margin:3px',onclick:async()=>{
          out.textContent=label+' — requesting approval…';
          const r=await K.run(a,null,label+'?');
          out.textContent=r.ok?String(r.stdout||'(no output)').slice(0,6000):(r.error||'cancelled');
        }},label));
      });
      p.appendChild(el('div',{class:'card'},el('h3',{html:'Build steps'}),list,out));
    }}
  ];
  NX.subtoolApp('kernellab','Kernel Lab','Developer',
    'Real kernel inspection, source extraction and build steps on the booted Linux via a fixed approved helper.','cpu',defs);
})();
