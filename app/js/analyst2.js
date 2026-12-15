/* ============================================================
 * NexHigh Analyst 2 — more real analysis algorithms
 *  - Image histogram + LSB plane statistics (canvas pixels)
 *  - Multi-encoder batch (base64/hex/url/rot13/morse)
 *  - Cron next-run calculator (field parser + iteration)
 *  - Encoding/BOM detector (UTF-8/16/32, BOMs, line endings)
 * All local, real, no simulation.
 * ============================================================ */
(() => {
  const enc=new TextEncoder(),dec=new TextDecoder();

  /* ---------- image histogram + LSB analysis ---------- */
  async function imageAnalysis(dataUrl){
    return new Promise((resolve,reject)=>{
      const img=new Image();
      img.onload=()=>{
        try{
          const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
          const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
          const d=ctx.getImageData(0,0,c.width,c.height).data;
          const hist={r:new Array(256).fill(0),g:new Array(256).fill(0),b:new Array(256).fill(0)};
          let lsb={r:0,g:0,b:0},n=0;
          for(let i=0;i<d.length;i+=4){
            hist.r[d[i]]++;hist.g[d[i+1]]++;hist.b[d[i+2]]++;
            lsb.r+=d[i]&1;lsb.g+=d[i+1]&1;lsb.b+=d[i+2]&1;n++;
          }
          const balance={r:(lsb.r/n*100).toFixed(1),g:(lsb.g/n*100).toFixed(1),b:(lsb.b/n*100).toFixed(1)};
          const ch=(h)=>{const used=h.filter(x=>x>0).length;const max=Math.max(...h);return {used,max};};
          resolve({width:c.width,height:c.height,pixels:n,
            channels:{r:ch(hist.r),g:ch(hist.g),b:ch(hist.b)},lsbBalance:balance,
            note:'LSB balance near 50% can indicate embedded data — but natural photos also vary. This is a lead, not proof.'});
        }catch(e){reject(e);}
      };
      img.onerror=()=>reject(new Error('could not load image'));
      img.src=dataUrl;
    });
  }

  /* ---------- multi-encoder batch ---------- */
  const MORSE={A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..',0:'-----',1:'.----',2:'..---',3:'...--',4:'....-',5:'.....',6:'-....',7:'--...',8:'---..',9:'----.'};
  function rot(s,n){return s.replace(/[a-z]/gi,c=>{const b=c<='Z'?65:97;return String.fromCharCode((c.charCodeAt(0)-b+n+26)%26+b);});}
  function encodeAll(text){
    const bytes=enc.encode(text);
    let hex=[...bytes].map(b=>b.toString(16).padStart(2,'0')).join(' ');
    let bin=[...bytes].map(b=>b.toString(2).padStart(8,'0')).join(' ');
    let b64;try{b64=btoa(unescape(encodeURIComponent(text)));}catch(e){b64='(error)';}
    let url=encodeURIComponent(text);
    let morse=text.toUpperCase().split('').map(c=>MORSE[c]||(c===' '?'/':'')).filter(Boolean).join(' ');
    return {hex,binary:bin,base64:b64,url,rot13:rot(text,13),morse};
  }

  /* ---------- cron next-run calculator ---------- */
  function parseField(s,min,max){
    const set=new Set();
    for(const part of String(s).split(',')){
      let step=1,base=part.trim();
      const slash=base.indexOf('/');
      if(slash>=0){step=parseInt(base.slice(slash+1),10);base=base.slice(0,slash);if(!step||step<1)throw new Error('bad step');}
      if(base==='*'){for(let v=min;v<=max;v+=step)set.add(v);}
      else if(base.indexOf('-')>=0){const [a,b]=base.split('-').map(Number);if(isNaN(a)||isNaN(b)||a>b)throw new Error('bad range');for(let v=a;v<=b;v+=step)set.add(v);}
      else{const v=parseInt(base,10);if(isNaN(v)||v<min||v>max)throw new Error('out of range: '+base);set.add(v);}
    }
    return set;
  }
  function cronNext(expr,count){
    const p=String(expr).trim().split(/\s+/);
    if(p.length!==5)throw new Error('need 5 fields: min hour dom month dow');
    const minute=parseField(p[0],0,59),hour=parseField(p[1],0,23),
      dom=parseField(p[2],1,31),month=parseField(p[3],1,12),dow=parseField(p[4],0,7);
    const out=[];let d=new Date();d.setSeconds(0,0);d=new Date(d.getTime()+60000);
    let guard=0;
    while(out.length<count&&guard++<600000){
      const domOk=dom.has(d.getDate()),dowOk=dow.has(d.getDay()%7);
      if(minute.has(d.getMinutes())&&hour.has(d.getHours())&&month.has(d.getMonth()+1)&&(domOk&&dowOk)){
        out.push(new Date(d));
      }
      d=new Date(d.getTime()+60000);
    }
    return out.map(x=>x.toLocaleString());
  }

  /* ---------- encoding / BOM detector ---------- */
  function detectEncoding(data){
    const b=data instanceof Uint8Array?data:enc.encode(String(data));
    if(b.length>=3&&b[0]===0xEF&&b[1]===0xBB&&b[2]===0xBF)return {enc:'UTF-8 (BOM)',bom:'EF BB BF',confidence:'certain'};
    if(b.length>=2&&b[0]===0xFF&&b[1]===0xFE)return {enc:'UTF-16 LE (BOM)',bom:'FF FE',confidence:'certain'};
    if(b.length>=2&&b[0]===0xFE&&b[1]===0xFF)return {enc:'UTF-16 BE (BOM)',bom:'FE FF',confidence:'certain'};
    if(b.length>=4&&b[0]===0xFF&&b[1]===0xFE&&b[2]===0&&b[3]===0)return {enc:'UTF-32 LE (BOM)',bom:'FF FE 00 00',confidence:'certain'};
    // heuristic
    try{dec.decode(b);const s=dec.decode(b);
      const crlf=(s.match(/\r\n/g)||[]).length,lf=(s.match(/(?<!\r)\n/g)||[]).length,cr=(s.match(/\r(?!\n)/g)||[]).length;
      return {enc:'UTF-8 (no BOM)',bom:'(none)',confidence:'high',
        lineEndings:crlf?'CRLF':(lf?'LF':(cr?'CR':'(none)')),crlf,lf,cr};
    }catch(e){return {enc:'binary / unknown',bom:'(none)',confidence:'low'};}
  }

  NX.analyst2={imageAnalysis,encodeAll,cronNext,detectEncoding,MORSE};
  NX.cmds.encodeall={name:'encodeall',desc:'show text in 6 encodings',usage:'<text>',r:(io,a,line)=>{
    const e=encodeAll(a.join(' ')||line||'');
    ['hex','binary','base64','url','rot13','morse'].forEach(k=>io.print(k+': '+e[k]));
  }};
  NX.cmds.cronnext={name:'cronnext',desc:'compute next cron run times',usage:'<5 fields>',r:(io,a)=>{
    try{cronNext(a.join(' '),5).forEach(x=>io.print(x));}catch(e){io.err('cronnext: '+e.message);}
  }};
})();