/* ============================================================
 * Tools10 apps — Checksum Verify, Geo Tools, Brand Palette
 * ============================================================ */
(() => {
  const T=NX.tools10;
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const kv=(h,p)=>p.forEach(x=>{h.appendChild(el('div',{class:'k'},x[0]));h.appendChild(el('div',{class:'v mono'},String(x[1])));});

  /* --- Checksum Verify (sub-tools) --- */
  function verifyPane(pane,kind){
    const inp=el('input',{type:'text',placeholder:kind==='luhn'?'79927398713':kind==='ean'?'5901234123457':'9780306406157'});
    const btn=el('button',{class:'btn primary'},'Verify');
    const out=el('div',{class:'tag'},'—');
    btn.addEventListener('click',()=>{
      try{
        let ok,extra='';
        if(kind==='luhn'){ok=T.luhnValid(inp.value);extra='check digit for body: '+T.luhnCheckDigit(inp.value.slice(0,-1));}
        if(kind==='ean'){ok=T.ean13Valid(inp.value);extra='expected check digit: '+T.ean13CheckDigit(inp.value.slice(0,12));}
        if(kind==='isbn13')ok=T.isbn13Valid(inp.value);
        if(kind==='isbn10')ok=T.isbn10Valid(inp.value);
        out.textContent=(ok?'VALID':'INVALID')+(extra?' · '+extra:'');
        out.className='tag '+(ok?'ok':'bad');
      }catch(e){out.textContent=e.message;out.className='tag bad';}
    });
    inp.addEventListener('keydown',e=>{if(e.key==='Enter')btn.click();});
    const names={luhn:'Luhn (general ID numbers)',ean:'EAN-13 barcodes',isbn13:'ISBN-13 books',isbn10:'ISBN-10 books'};
    pane.appendChild(el('div',{class:'card'},el('h3',{html:esc(names[kind])}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Pure checksum math. Nothing is stored, transmitted or looked up online.'),
      inp,el('div',{style:'height:7px'}),btn,el('div',{style:'height:7px'}),out));
  }
  const verifyDefs=[
    {id:'luhn',name:'Luhn',mount:p=>verifyPane(p,'luhn')},
    {id:'ean',name:'EAN-13',mount:p=>verifyPane(p,'ean')},
    {id:'isbn13',name:'ISBN-13',mount:p=>verifyPane(p,'isbn13')},
    {id:'isbn10',name:'ISBN-10',mount:p=>verifyPane(p,'isbn10')}
  ];
  NX.subtoolApp('checkverify','Checksum Verify','Utilities',
    'Real Luhn, EAN-13 and ISBN check-digit verification — local math only, no data stored.','shieldcheck',verifyDefs);

  /* --- Geo Tools --- */
  function mountGeo(body){
    const lat=el('input',{type:'text',value:'51.5',placeholder:'latitude'});
    const lon=el('input',{type:'text',value:'-0.1278',placeholder:'longitude'});
    const dmsOut=el('div',{class:'tag'},'—');
    function dd(){try{dmsOut.textContent=T.ddToDms(lat.value,true)+'   /   '+T.ddToDms(lon.value,false);
      dmsOut.className='tag ok';}catch(e){dmsOut.textContent=e.message;dmsOut.className='tag bad';}}
    lat.addEventListener('input',dd);lon.addEventListener('input',dd);
    const dmsIn=el('input',{type:'text',value:"51° 30' 0\" N"});
    const ddOut=el('div',{class:'tag'},'—');
    dmsIn.addEventListener('input',()=>{try{ddOut.textContent=T.dmsToDd(dmsIn.value);ddOut.className='tag ok';}
      catch(e){ddOut.textContent=e.message;ddOut.className='tag bad';}});
    const a=el('input',{type:'text',value:'51.5074,-0.1278',placeholder:'lat,lon'});
    const b=el('input',{type:'text',value:'48.8566,2.3522',placeholder:'lat,lon'});
    const distOut=el('div',{class:'tag'},'—');
    function dist(){
      try{const p=s=>{const x=s.split(',').map(Number);if(x.length!==2||x.some(isNaN))throw new Error('use lat,lon');return x;};
        const d=T.haversine(...p(a.value),...p(b.value));
        distOut.textContent=d.km.toFixed(1)+' km · '+d.miles.toFixed(1)+' mi · '+d.nm.toFixed(1)+' nmi';
        distOut.className='tag ok';
      }catch(e){distOut.textContent=e.message;distOut.className='tag bad';}
    }
    a.addEventListener('input',dist);b.addEventListener('input',dist);
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{html:'Geo Tools'}),
        el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Real decimal-degree ↔ DMS conversion and great-circle distance via the haversine formula. Offline math — no geolocation or tracking.'),
        el('div',{class:'row'},lat,lon),el('div',{style:'height:6px'}),dmsOut,
        el('div',{style:'height:10px'}),dmsIn,el('div',{style:'height:6px'}),ddOut),
      el('div',{class:'card'},el('h3',{html:'Distance between two points'}),
        el('div',{class:'row'},a,b),el('div',{style:'height:6px'}),distOut)));
    dd();dist();
  }

  /* --- Brand Palette --- */
  function mountPalette(body){
    const hue=el('select',{},...Object.keys(T.BRAND).map(k=>el('option',{value:k},k[0].toUpperCase()+k.slice(1))));
    const steps=el('input',{type:'number',value:'7',min:'3',max:'9',style:'width:64px'});
    const gallery=el('div',{style:'display:grid;grid-template-columns:repeat(7,1fr);gap:5px;margin-top:8px'});
    function render(){
      const p=T.palette(hue.value,+steps.value);gallery.innerHTML='';
      p.colors.forEach(c=>gallery.appendChild(el('div',{
        style:'height:74px;background:'+c.hex+';border:1px solid var(--stroke);display:flex;align-items:flex-end;justify-content:center;font-size:9px;color:#020c06;padding-bottom:3px'
      },c.hex)));
    }
    hue.addEventListener('change',render);steps.addEventListener('input',render);
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Brand Palette Lab'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},
        'Generates tints and shades of the four approved hues only — green, blue, purple, red. Real RGB interpolation; no pink, amber or brown can be produced.'),
      el('div',{class:'row'},el('label',{},'Hue'),hue,el('label',{},'Steps'),steps),gallery)));
    render();
  }

  NX.apps.geotools={name:'Geo Tools',icon:'compass',cat:'Recon',desc:'real DD/DMS + haversine distance',mount:mountGeo};
  NX.apps.brandpalette={name:'Brand Palette Lab',icon:'palette',cat:'Utilities',desc:'tints/shades of 4 approved hues',mount:mountPalette};
})();
