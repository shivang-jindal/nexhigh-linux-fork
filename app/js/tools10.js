/* ============================================================
 * NexHigh Tools 10 — real verification & coordinate math
 *  - Checksum Verify: Luhn, EAN-13, ISBN-10/13 (no data stored)
 *  - Geo Tools: decimal <-> DMS, haversine distance
 *  - Brand Palette: tints/shades of the four allowed hues only
 * ============================================================ */
(() => {
  /* ---------- Luhn ---------- */
  function luhnValid(input){
    const s=String(input||'').replace(/[\s-]/g,'');
    if(!/^\d+$/.test(s)||s.length<2)throw new Error('digits only, at least 2');
    let sum=0,alt=false;
    for(let i=s.length-1;i>=0;i--){
      let d=Number(s[i]);
      if(alt){d*=2;if(d>9)d-=9;}
      sum+=d;alt=!alt;
    }
    return sum%10===0;
  }
  function luhnCheckDigit(partial){
    const s=String(partial||'').replace(/[\s-]/g,'');
    if(!/^\d+$/.test(s))throw new Error('digits only');
    for(let d=0;d<=9;d++)if(luhnValid(s+d))return d;
    throw new Error('no check digit found');
  }

  /* ---------- EAN-13 / UPC-A ---------- */
  function ean13CheckDigit(body12){
    const s=String(body12||'').replace(/\D/g,'');
    if(s.length!==12)throw new Error('EAN-13 needs 12 body digits');
    let sum=0;
    for(let i=0;i<12;i++)sum+=Number(s[i])*(i%2?3:1);
    return (10-(sum%10))%10;
  }
  function ean13Valid(code){
    const s=String(code||'').replace(/\D/g,'');
    if(!/^\d{13}$/.test(s))throw new Error('EAN-13 needs 13 digits');
    return ean13CheckDigit(s.slice(0,12))===Number(s[12]);
  }

  /* ---------- ISBN ---------- */
  function isbn10Valid(code){
    const s=String(code||'').replace(/[^0-9Xx]/g,'').toUpperCase();
    if(!/^\d{9}[\dX]$/.test(s))throw new Error('ISBN-10 needs 9 digits + check char');
    let sum=0;
    for(let i=0;i<10;i++)sum+=(s[i]==='X'?10:Number(s[i]))*(10-i);
    return sum%11===0;
  }
  function isbn13Valid(code){
    const s=String(code||'').replace(/\D/g,'');
    if(!/^\d{13}$/.test(s))throw new Error('ISBN-13 needs 13 digits');
    let sum=0;
    for(let i=0;i<13;i++)sum+=Number(s[i])*(i%2?3:1);
    return sum%10===0;
  }

  /* ---------- coordinates ---------- */
  function ddToDms(value,isLat){
    const v=Number(value);
    if(!Number.isFinite(v))throw new Error('not a number');
    const lim=isLat?90:180;
    if(Math.abs(v)>lim)throw new Error((isLat?'latitude':'longitude')+' out of range');
    const hemi=isLat?(v<0?'S':'N'):(v<0?'W':'E');
    let r=Math.abs(v),d=Math.floor(r);r=(r-d)*60;
    const m=Math.floor(r),sec=((r-m)*60).toFixed(2);
    return d+'° '+m+"' "+sec+'" '+hemi;
  }
  function dmsToDd(str){
    const m=String(str||'').trim().match(/(\d+)[°d]?\s*(\d+)?['′]?\s*([\d.]+)?["″]?\s*([NSEW])/i);
    if(!m)throw new Error('could not parse DMS (e.g. 51° 30\' 0" N)');
    let v=Number(m[1])+(Number(m[2]||0)/60)+(Number(m[3]||0)/3600);
    if(/[SW]/i.test(m[4]))v=-v;
    return v.toFixed(6);
  }
  function haversine(lat1,lon1,lat2,lon2){
    const R=6371.0088,rad=x=>x*Math.PI/180;
    const p1=rad(Number(lat1)),p2=rad(Number(lat2));
    const dp=p2-p1,dl=rad(Number(lon2)-Number(lon1));
    const a=Math.sin(dp/2)**2+Math.cos(p1)*Math.cos(p2)*Math.sin(dl/2)**2;
    const c=2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
    return {km:R*c,miles:R*c*0.621371,nm:R*c*0.539957};
  }

  /* ---------- brand palette (four allowed hues only) ---------- */
  const BRAND={green:'#00ff66',blue:'#22d3ee',purple:'#a855f7',red:'#ef4444'};
  function hexToRgb(h){h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16));}
  function rgbToHex(r,g,b){return '#'+[r,g,b].map(x=>Math.max(0,Math.min(255,Math.round(x))).toString(16).padStart(2,'0')).join('');}
  function shade(hex,amount){
    const [r,g,b]=hexToRgb(hex);
    const f=amount>=0?(v)=>v+(255-v)*amount:(v)=>v*(1+amount);
    return rgbToHex(f(r),f(g),f(b));
  }
  function palette(name,steps){
    const base=BRAND[name];if(!base)throw new Error('brand hue must be green, blue, purple or red');
    steps=Math.max(3,Math.min(9,steps||7));
    const out=[];
    for(let i=0;i<steps;i++){
      const t=(i/(steps-1))*2-1; // -1 .. 1
      out.push({step:i,hex:shade(base,t),amount:t});
    }
    return {name,base,colors:out};
  }

  NX.tools10={luhnValid,luhnCheckDigit,ean13CheckDigit,ean13Valid,isbn10Valid,isbn13Valid,
    ddToDms,dmsToDd,haversine,BRAND,hexToRgb,rgbToHex,shade,palette};
  NX.cmds.luhn={name:'luhn',desc:'validate a Luhn checksum',usage:'<number>',r:(io,a)=>{
    try{io.print('valid: '+NX.tools10.luhnValid(a.join(' ')));}catch(e){io.err('luhn: '+e.message);}
  }};
  NX.tools10.selftest=function(){
    return {
      luhnOK:NX.tools10.luhnValid('79927398713'),
      luhnBad:!NX.tools10.luhnValid('79927398710'),
      luhnDigit:NX.tools10.luhnCheckDigit('7992739871')===3,
      ean:NX.tools10.ean13Valid('5901234123457'),
      isbn13:NX.tools10.isbn13Valid('9780306406157'),
      isbn10:NX.tools10.isbn10Valid('0306406152'),
      dms:NX.tools10.ddToDms(51.5,true)==="51° 30' 0.00\" N",
      dmsBack:Math.abs(Number(NX.tools10.dmsToDd("51° 30' 0\" N"))-51.5)<1e-6,
      dist:(function(){var d=NX.tools10.haversine(51.5074,-0.1278,48.8566,2.3522);return d.km>340&&d.km<350;})(),
      palette:NX.tools10.palette('green',5).colors.every(c=>/^#[0-9a-f]{6}$/.test(c.hex))
    };
  };
})();
