/* ============================================================
 * APP: Kali Tools Catalog — all 587 official Kali tool names
 * in full detail: category, description, capability tier and the
 * honest reason a tool cannot run in a browser (with the real
 * path on Kali / the flashable Alpine ISO / the Host Bridge).
 * ============================================================ */
(() => {
  const TIER = {
    r:{label:'REAL', cls:'ok', note:'runs a genuine nxsh implementation in this browser'},
    g:{label:'GUI ENGINE', cls:'info', note:'opens an integrated app that really implements the tool family'},
    x:{label:'IMPOSSIBLE IN BROWSER', cls:'bad', note:'cannot physically run in a web sandbox — details below'}
  };
  function esc(s){ return String(s).replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }

  function mountKaliCat(body){
    const reg = NX.kaliTools || {};
    const names = Object.keys(reg).sort();
    const search = el('input',{type:'text', placeholder:'search 587 Kali tools (name, category, description)…'});
    const catSel = el('select');
    const tierSel = el('select');
    const count = el('span',{class:'tag'});
    const list = el('div',{style:'max-height:100%;overflow:auto'});

    const cats = [...new Set(Object.values(reg).map(t=>t.c))].sort();
    catSel.appendChild(el('option',{value:''},'all categories'));
    cats.forEach(c=>catSel.appendChild(el('option',{value:c},c+' ('+Object.values(reg).filter(t=>t.c===c).length+')')));
    tierSel.appendChild(el('option',{value:''},'all tiers'));
    tierSel.appendChild(el('option',{value:'r'},'REAL only'));
    tierSel.appendChild(el('option',{value:'g'},'GUI engine'));
    tierSel.appendChild(el('option',{value:'x'},'impossible in browser'));

    function render(){
      const q=search.value.toLowerCase().trim(), c=catSel.value, t=tierSel.value;
      const shown = names.filter(function(n){
        const x=reg[n];
        if(c && x.c!==c) return false;
        if(t && x.t!==t) return false;
        if(q && (n+' '+x.c+' '+x.d+' '+x.g).toLowerCase().indexOf(q)<0) return false;
        return true;
      });
      count.textContent = shown.length+' / '+names.length+' tools';
      list.innerHTML='';
      if(!shown.length){ list.appendChild(el('div',{class:'dim'},'no tools match')); return; }
      shown.forEach(function(n){
        const x=reg[n], meta=TIER[x.t]||TIER.x;
        const why = x.t==='x' && x.g
          ? el('div',{class:'dim',style:'font-size:11px;margin-top:4px'},
              '<b>Why not:</b> '+esc((window.NX.kaliWhy&&NX.kaliWhy[x.g])||x.g))
          : el('div',{class:'dim',style:'font-size:11px;margin-top:4px'},meta.note);
        const realRun = x.t==='r' && NX.cmds[n]
          ? el('button',{class:'btn sm',onclick:()=>{
              NX.toast(n,'run it in the nxsh terminal (Alt+A → nxsh Terminal)','ok');
            }},'▶ run in nxsh')
          : (x.t==='x' ? el('button',{class:'btn sm',onclick:()=>{
              NX.toast('Host Bridge','matching native binary + reviewed whitelist + argument policy required; no automatic run','ok');
              NX.open('hostbridge');
            }},'Open Host Bridge requirements') : null);
        const card=el('div',{class:'card',style:'margin-bottom:8px'},
          el('div',{class:'row'},
            el('b',{class:'mono',style:'color:var(--txt-bright)'},n),
            el('span',{class:'tag '+meta.cls},meta.label),
            el('div',{class:'spacer'}),
            el('span',{class:'dim',style:'font-size:10px'},x.c),
            realRun),
          el('div',{class:'dim',style:'font-size:12px;margin-top:4px'},esc(x.d)),
          why);
        list.appendChild(card);
      });
      if(shown.length>400) list.appendChild(el('div',{class:'dim'},'… and '+(shown.length-400)+' more — narrow the search'));
    }
    search.addEventListener('input',render); catSel.addEventListener('change',render); tierSel.addEventListener('change',render);

    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},
        el('div',{class:'row'},el('h3',{html:'📚 Kali Tools Catalog'}),el('div',{class:'spacer'}),count),
        el('div',{class:'dim',style:'font-size:11px;line-height:1.6;margin:6px 0'},
          'Every official Kali tool name — '+names.length+' in total — with category, description and an HONEST capability tier. REAL = actually implemented here; GUI ENGINE = a genuine in-browser implementation of that tool family; IMPOSSIBLE = physically cannot run in a browser (raw sockets, radio, GPU, kernel) with the real path stated. Use the Host Bridge to run genuinely installed host binaries.'),
        el('div',{class:'row',style:'margin-top:8px'},search,catSel,tierSel)),
      list));
    render();
  }
  NX.apps.kalicat = { name:'Kali Tools Catalog', icon:'📚', cat:'Ops',
    desc:'all 587 Kali tools, detailed + honest tiers', mount:mountKaliCat };
})();
