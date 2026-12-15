/* ============================================================
 * APP: Encoding Toolkit — real, textbook text transforms
 * URL encode/decode, HTML entities, hex, ROT13/Caesar, Morse,
 * reverse, case. All local, all real (standard algorithms).
 * ============================================================ */
(() => {
  const MORSE = {A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',
    K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',
    W:'.--',X:'-..-',Y:'-.--',Z:'--..',0:'-----',1:'.----',2:'..---',3:'...--',4:'....-',5:'.....',
    6:'-....',7:'--...',8:'---..',9:'----.', '.':'.-.-.-',',':'--..--','?':'..--..',"'":'.----.',
    '!':'-.-.--','/':'-..-.','(':'-.--.',')':'-.--.-','&':'.-...',':':'---...',';':'-.-.-.','=':'-...-',
    '+':'.-.-.','-':'-....-','_':'..--.-','"':'.-..-.','$':'...-..-','@':'.--.-.'};
  const REV = {}; Object.keys(MORSE).forEach(k=>REV[MORSE[k]]=k);
  const htmlEnt = s => s.replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const htmlDec = s => s.replace(/&(#x?[0-9a-fA-F]+|amp|lt|gt|quot|apos|#39);/g, (m,e)=>{
    const map={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",'#39':"'"};
    if(map[e]) return map[e];
    if(e[0]==='#'){ const h=e[1]==='x'||e[1]==='X'; return String.fromCharCode(parseInt(e.slice(h?2:1), h?16:10)); }
    return m;
  });
  const rot = (s,n)=>s.replace(/[a-z]/gi,c=>{ const b=c<='Z'?65:97; return String.fromCharCode((c.charCodeAt(0)-b+n+26)%26+b); });
  const toHex = s => [...new TextEncoder().encode(s)].map(b=>b.toString(16).padStart(2,'0')).join(' ');
  const fromHex = s => { const h=s.replace(/[^0-9a-fA-F]/g,''); if(h.length%2) throw new Error('odd hex length');
    const b=new Uint8Array(h.length/2); for(let i=0;i<b.length;i++) b[i]=parseInt(h.slice(i*2,i*2+2),16); return new TextDecoder().decode(b); };
  const toMorse = s => s.toUpperCase().split('').map(c=>MORSE[c]||(c===' '?'/':'')).filter(Boolean).join(' ');
  const fromMorse = s => s.trim().split(/\s+/).map(t=>t==='/'?' ':REV[t]||'?').join('');

  function mountEncoding(body){
    const input = el('textarea',{rows:5, placeholder:'text to transform'});
    input.value = 'Hello, World! https://example.com/a?x=1&y=2';
    const output = el('textarea',{rows:5, readonly:true});
    const info = el('div',{class:'dim',style:'font-size:11px'});
    const err = el('div',{class:'err'});
    const ops = {
      'URL encode': s=>encodeURIComponent(s), 'URL decode': s=>decodeURIComponent(s),
      'HTML encode': htmlEnt, 'HTML decode': htmlDec,
      'Hex (UTF-8)': toHex, 'From hex': fromHex,
      'ROT13': s=>rot(s,13), 'Caesar +3': s=>rot(s,3),
      'Morse encode': toMorse, 'Morse decode': fromMorse,
      'Reverse': s=>s.split('').reverse().join(''),
      'UPPERCASE': s=>s.toUpperCase(), 'lowercase': s=>s.toLowerCase()
    };
    const grid = el('div',{class:'row',style:'flex-wrap:wrap;gap:6px'});
    Object.keys(ops).forEach(function(k){
      grid.appendChild(el('button',{class:'btn sm',onclick:()=>{
        err.textContent='';
        try{ output.value = ops[k](input.value); info.textContent = k+' · '+output.value.length+' chars'; }
        catch(e){ err.textContent = k+' failed: '+e.message; }
      }},k));
    });
    const copy = el('button',{class:'btn sm',onclick:()=>navigator.clipboard?.writeText(output.value).then(()=>NX.toast('Encoding','copied','ok'))},'⧉ Copy output');
    const swap = el('button',{class:'btn sm',onclick:()=>{ const t=input.value; input.value=output.value; output.value=t; }},'⇄ Swap');

    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'}, el('h3',{html:'🔤 Encoding Toolkit'}),
        el('div',{class:'dim',style:'font-size:11px;margin-bottom:8px'},
          'Real standard transforms — percent-encoding, HTML entities, UTF-8 hex, Caesar/ROT13, Morse code. Click an operation to apply it to the input.'),
        grid),
      el('div',{class:'card'}, el('label',{},'input'), input),
      el('div',{class:'card'}, el('div',{class:'row'},el('b',{},'output'),el('div',{class:'spacer'}),swap,copy), output, info, err)));
  }
  NX.apps.encoding = { name:'Encoding Toolkit', icon:'🔤', cat:'Crypto',
    desc:'URL/HTML/hex/ROT/Morse transforms', mount:mountEncoding };
})();
