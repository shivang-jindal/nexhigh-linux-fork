/* ============================================================
 * Tools7 apps — JSON Beautifier, Line Ending Converter
 * ============================================================ */
(() => {
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  function kv(host,pairs){pairs.forEach(p=>{host.appendChild(el('div',{class:'k'},p[0]));host.appendChild(el('div',{class:'v mono',style:'word-break:break-all'},String(p[1])));});}

  function mountJSON(body){
    const txt=el('textarea',{rows:6,placeholder:'{"key": "value"}'});
    txt.value='{"name":"NexHigh","tools":5,"ok":true,"nested":{"a":1,"b":[2,3]}}';
    const indent=el('select',{},el('option',{value:'2'},'2 spaces'),el('option',{value:'4'},'4 spaces'),el('option',{value:'tab'},'tab'));
    const pretty=el('button',{class:'btn primary'},'✨ Beautify');
    const mini=el('button',{class:'btn sm'},'📦 Minify');
    const copy=el('button',{class:'btn sm'},'⧉ Copy');
    const out=el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;word-break:break-all;max-height:220px;overflow:auto;background:var(--bg2);padding:8px;border:1px solid var(--stroke)'});
    const status=el('div',{class:'dim',style:'font-size:11px;min-height:16px'});
    function act(mode){
      try{
        let r;
        if(mode==='minify') r=NX.tools7.jsonMinify(txt.value);
        else r=NX.tools7.jsonBeautify(txt.value, indent.value);
        out.textContent=r;
        const v=NX.tools7.jsonParse(txt.value);
        status.className='ok';status.textContent='valid JSON · '+v.type+' · '+v.keys+' keys · '+new TextEncoder().encode(r).length+' bytes';
      }catch(e){out.textContent='';status.className='err';status.textContent='invalid JSON: '+e.message;}
    }
    pretty.addEventListener('click',()=>act('pretty'));
    mini.addEventListener('click',()=>act('minify'));
    copy.addEventListener('click',()=>{if(out.textContent)navigator.clipboard?.writeText(out.textContent).then(()=>NX.toast('JSON','result copied','ok'));});
    txt.addEventListener('input',()=>{var v=NX.tools7.jsonParse(txt.value);status.className=v.ok?'ok':'err';status.textContent=v.ok?'valid JSON · '+v.type+' · '+v.keys+' keys':('invalid JSON: '+v.error);});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'✨ JSON Beautifier'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real JSON.parse + JSON.stringify: validates, beautifies with 2/4-space or tab indent, and minifies. No regex hacks.'),
      txt,el('div',{class:'row',style:'margin-top:8px'},indent,pretty,mini,copy),status),out));
    act('pretty');
  }

  function mountLE(body){
    const txt=el('textarea',{rows:7,placeholder:'paste text with mixed line endings…'});
    txt.value='line one\r\nline two\nline three\rlast';
    const to=el('select',{},el('option',{value:'lf'},'LF (Unix)'),el('option',{value:'crlf'},'CRLF (Windows)'),el('option',{value:'cr'},'CR (old Mac)'));
    const conv=el('button',{class:'btn primary'},'🔄 Convert');
    const copy=el('button',{class:'btn sm'},'⧉ Copy');
    const stats=el('div',{}),out=el('div',{});
    function showStats(){
      const s=NX.tools7.lineStats(txt.value);stats.innerHTML='';
      const box=el('div',{class:'kv'});kv(box,[['CRLF',s.crlf],['LF',s.lf],['CR',s.cr],['total line breaks',s.total],['dominant',s.dominant]]);
      stats.appendChild(el('div',{class:'card'},el('h3',{html:'Line ending analysis'}),box));
    }
    conv.addEventListener('click',()=>{try{
      const r=NX.tools7.convertLineEndings(txt.value,to.value);
      out.innerHTML='';
      out.appendChild(el('div',{class:'card'},el('h3',{html:'Converted to '+to.value.toUpperCase()}),
        el('button',{class:'btn sm',onclick:()=>navigator.clipboard?.writeText(r).then(()=>NX.toast('Line Endings','copied','ok'))},'⧉ Copy result'),
        el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;max-height:180px;overflow:auto'},esc(r))));
    }catch(e){out.textContent=e.message;}});
    copy.addEventListener('click',()=>navigator.clipboard?.writeText(txt.value).then(()=>NX.toast('Line Endings','source copied','ok')));
    txt.addEventListener('input',showStats);showStats();
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'🔄 Line Ending Converter'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real CRLF/LF/CR detection and conversion. Useful when moving scripts between Windows and Linux — a wrong line ending can break shell scripts.'),
      txt,el('div',{class:'row',style:'margin-top:8px'},to,conv,copy)),stats,out));
  }

  NX.apps.jsonbeautify={name:'JSON Beautifier',icon:'✨',cat:'Utilities',desc:'real JSON validate/beautify/minify',mount:mountJSON};
  NX.apps.lineendings={name:'Line Ending Converter',icon:'🔄',cat:'Forensics',desc:'real CRLF/LF/CR detect + convert',mount:mountLE};
})();