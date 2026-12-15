/* ============================================================
 * APP: Regex Lab — REAL JavaScript RegExp tester
 * Uses the browser's native regex engine (not a simulation).
 * ============================================================ */
(() => {
  function mountRegexLab(body){
    const pattern = el('input',{type:'text', value:'\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b', placeholder:'regular expression'});
    const repl = el('input',{type:'text', value:'[EMAIL]', placeholder:'replacement ($1 supported)'});
    const flags = {};
    [['g','global'],['i','ignore case'],['m','multiline'],['s','dotAll'],['u','unicode'],['y','sticky']].forEach(function(f){
      const cb = el('input',{type:'checkbox'});
      if(f[0]==='g') cb.checked = true;
      flags[f[0]] = cb;
    });
    const text = el('textarea',{rows:7, placeholder:'test string'});
    text.value = 'Contact alice@example.com or bob.smith+tag@sub.co.uk for access.\nInvalid: not-an-email@, @nope.com';
    const modeSel = el('select',{}, el('option',{value:'match'},'Match'), el('option',{value:'replace'},'Replace'));
    const preview = el('div',{class:'console', style:'min-height:90px;max-height:160px;overflow:auto'});
    const info = el('div',{class:'dim', style:'font-size:11px'});
    const err = el('div',{class:'err'});

    function activeFlags(){ return Object.keys(flags).filter(k=>flags[k].checked).join(''); }

    function run(){
      err.textContent=''; info.textContent=''; preview.innerHTML='';
      let re;
      try{ re = new RegExp(pattern.value, activeFlags()); }
      catch(e){ err.textContent = 'invalid regex: ' + e.message; return; }
      const src = text.value;
      if(modeSel.value === 'replace'){
        try{
          const out = src.replace(re, repl.value);
          preview.appendChild(el('pre',{style:'white-space:pre-wrap;font-family:var(--mono);font-size:12px'}, out));
          info.textContent = 'replace mode · native String.replace';
        }catch(e){ err.textContent = e.message; }
        return;
      }
      // match mode — collect matches with a zero-length guard
      const matches = [];
      let m, guard = 0;
      re.lastIndex = 0;
      while((m = re.exec(src)) !== null){
        matches.push({ index:m.index, value:m[0], groups:m.slice(1), named:m.groups||null });
        if(!re.global && !re.sticky) break;
        if(m[0] === '') re.lastIndex++;
        if(++guard > 10000) break;
      }
      // highlight preview
      if(!matches.length){ preview.appendChild(el('div',{class:'dim'},'(no matches)')); }
      else {
        let pos = 0, html = '';
        const hlesc = s => String(s).replace(/[&<>]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
        matches.forEach(function(x){
          if(x.index > pos) html += hlesc(src.slice(pos, x.index));
          html += '<mark style="background:rgba(0,255,102,.28);color:#c8ffdc;border-radius:2px">' + hlesc(x.value) + '</mark>';
          pos = x.index + x.value.length;
        });
        if(pos < src.length) html += hlesc(src.slice(pos));
        preview.innerHTML = html;
      }
      info.textContent = matches.length + ' match' + (matches.length===1?'':'es')
        + ' · flags /' + (activeFlags()||'none');
      matches.slice(0,30).forEach(function(x){
        const line = '[' + x.index + '] ' + JSON.stringify(x.value);
        const g = x.groups ? '  named: ' + JSON.stringify(x.named) :
                  (x.groups.length ? '  groups: ' + JSON.stringify(x.groups) : '');
        preview.appendChild(el('div',{class:'c-dim',style:'font-family:var(--mono);font-size:11px'}, line + g));
      });
    }

    // Quick patterns (real, useful)
    const patterns = {
      'Email':'\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b',
      'IPv4':'\\b(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)(?:\\.(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)){3}\\b',
      'URL':'https?://[^\\s]+',
      'Hex color':'#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})\\b',
      'Date (YYYY-MM-DD)':'\\b\\d{4}-\\d{2}-\\d{2}\\b',
      'JWT':'\\beyJ[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\b'
    };
    const quick = el('div',{class:'row', style:'flex-wrap:wrap;gap:6px'});
    Object.keys(patterns).forEach(function(k){
      quick.appendChild(el('button',{class:'btn sm', onclick:()=>{ pattern.value = patterns[k]; run(); }}, k));
    });

    pattern.addEventListener('input', run);
    text.addEventListener('input', run);
    repl.addEventListener('input', run);
    modeSel.addEventListener('change', run);
    Object.keys(flags).forEach(k=>flags[k].addEventListener('change', run));

    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'}, el('h3',{html:'🔍 Regex Lab'}),
        el('div',{class:'dim',style:'font-size:11px;margin-bottom:8px'},
          'Native JavaScript RegExp engine — live match highlighting, capture groups, replace mode, flag toggles. Real regex, no approximation.'),
        el('div',{class:'row'}, el('div',{style:'width:90px'},el('label',{},'mode'),modeSel))),
      el('div',{class:'card'}, el('label',{},'pattern'), pattern,
        el('div',{class:'row',style:'margin-top:8px;flex-wrap:wrap;gap:10px'},
          ...Object.keys(flags).map(k=>el('label',{style:'display:flex;align-items:center;gap:4px;margin:0'},
            flags[k], '/'+k+' '+({g:'global',i:'ignore-case',m:'multiline',s:'dotAll',u:'unicode',y:'sticky'}[k])))),
        el('div',{style:'margin-top:8px'},el('label',{},'replacement'),repl)),
      el('div',{class:'card'}, quick),
      el('div',{class:'card'}, el('label',{},'test string'), text),
      err, info, preview));
    run();
  }
  NX.apps.regexlab = { name:'Regex Lab', icon:'🔍', cat:'Ops',
    desc:'live native RegExp tester + replace', mount:mountRegexLab };
})();
