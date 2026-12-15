/* ============================================================
 * NexHigh Tools 9 — real maths / conversion algorithms
 *  - Base-N calculator (2..36, BigInt, fractional support)
 *  - Statistics Lab (descriptive stats, linear regression, percentiles)
 *  - Units Converter (length, mass, temperature, data, time)
 * All local, real, verified with known values.
 * ============================================================ */
(() => {
  const DIGITS='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  /* ---------- Base-N ---------- */
  function toBase(value,base,precision){
    base=Number(base);if(base<2||base>36)throw new Error('base must be 2..36');
    precision=precision===undefined?12:precision;
    let n,frac=0;
    if(typeof value==='bigint'){n=value<0n?-value:value;}
    else{
      const s=String(value).trim(),neg=s.startsWith('-');
      const parts=s.replace(/^[-+]/,'').split('.');
      n=BigInt(parts[0]||'0');frac=parts[1]?Number('0.'+parts[1]):0;
      if(neg)n=-n;
    }
    const neg=n<0n;if(neg)n=-n;
    let ip='';if(n===0n)ip='0';else while(n>0n){ip=DIGITS[Number(n%BigInt(base))]+ip;n/=BigInt(base);}
    let fp='',f=frac,guard=0;
    while(f>0&&guard++<precision){f*=base;const d=Math.floor(f);fp+=DIGITS[d];f-=d;}
    return (neg?'-':'')+ip+(fp?'.'+fp:'');
  }
  function fromBase(str,base){
    base=Number(base);if(base<2||base>36)throw new Error('base must be 2..36');
    const s=String(str).trim().toUpperCase();if(!s)throw new Error('empty value');
    const neg=s[0]==='-';const parts=s.replace(/^[-+]/,'').split('.');
    const ip=parts[0]||'0',fp=parts[1]||'';
    let n=0n;
    for(const c of ip){const d=DIGITS.indexOf(c);if(d<0||d>=base)throw new Error('digit "'+c+'" invalid in base '+base);n=n*BigInt(base)+BigInt(d);}
    let f=0;
    if(fp){let scale=1/base;for(const c of fp){const d=DIGITS.indexOf(c);if(d<0||d>=base)throw new Error('digit "'+c+'" invalid in base '+base);f+=d*scale;scale/=base;}}
    return {integer:n.toString(),fraction:f,value:Number(n)+f};
  }
  function baseConvert(text,from,to,precision){
    const v=fromBase(text,from);
    return {input:text,from,to,decimal:v.value,integer:v.integer,
      result:toBase(BigInt(v.integer),to,precision)+(v.fraction?'.'+toBase(v.fraction,to,precision).split('.')[1]:'')};
  }

  /* ---------- Statistics ---------- */
  function numbers(list){
    const a=[...list].map(Number).filter(x=>Number.isFinite(x));
    if(!a.length)throw new Error('no numeric values');
    return a.sort((x,y)=>x-y);
  }
  function mean(a){return a.reduce((s,x)=>s+x,0)/a.length;}
  function quantile(a,q){
    if(q<=0)return a[0];if(q>=1)return a[a.length-1];
    const pos=(a.length-1)*q,lo=Math.floor(pos),hi=Math.ceil(pos);
    return a[lo]+(a[hi]-a[lo])*(pos-lo);
  }
  function describe(list){
    const a=numbers(list),n=a.length,m=mean(a);
    const variance=n>1?a.reduce((s,x)=>s+(x-m)*(x-m),0)/(n-1):0;
    const sd=Math.sqrt(variance);
    const counts={};a.forEach(x=>counts[x]=(counts[x]||0)+1);
    const maxCount=Math.max(...Object.values(counts));
    const modes=Object.keys(counts).filter(k=>counts[k]===maxCount).map(Number);
    return {count:n,min:a[0],max:a[a.length-1],sum:a.reduce((s,x)=>s+x,0),
      mean:m,median:quantile(a,.5),modes,variance,stdDev:sd,
      q1:quantile(a,.25),q3:quantile(a,.75),iqr:quantile(a,.75)-quantile(a,.25),
      range:a[a.length-1]-a[0]};
  }
  function regression(pairs){
    if(pairs.length<2)throw new Error('need at least 2 (x,y) pairs');
    const xs=pairs.map(p=>Number(p.x)),ys=pairs.map(p=>Number(p.y));
    if(xs.some(isNaN)||ys.some(isNaN))throw new Error('non-numeric pair');
    const mx=mean(xs),my=mean(ys);
    let sxy=0,sxx=0,syy=0;
    for(let i=0;i<xs.length;i++){sxy+=(xs[i]-mx)*(ys[i]-my);sxx+=(xs[i]-mx)**2;syy+=(ys[i]-my)**2;}
    const slope=sxx?sxy/sxx:0,intercept=my-slope*mx;
    const r=sxx&&syy?sxy/Math.sqrt(sxx*syy):0;
    return {slope,intercept,r,rSquared:r*r,n:xs.length,
      equation:'y = '+slope.toFixed(4)+'x + '+intercept.toFixed(4)};
  }

  /* ---------- Units ---------- */
  const UNITS={
    length:{base:'m',factors:{m:1,km:1000,cm:0.01,mm:0.001,mi:1609.344,yd:0.9144,ft:0.3048,in:0.0254,'nmi':1852}},
    mass:{base:'kg',factors:{kg:1,g:0.001,mg:1e-6,t:1000,lb:0.45359237,oz:0.028349523125,st:6.35029318}},
    data:{base:'B',factors:{B:1,KB:1000,MB:1e6,GB:1e9,TB:1e12,KiB:1024,MiB:1048576,GiB:1073741824,TiB:1099511627776,bit:0.125}},
    time:{base:'s',factors:{s:1,min:60,h:3600,d:86400,wk:604800,mo:2629800,yr:31557600,ms:0.001}}
  };
  const TEMP=['C','F','K'];
  function temp(value,from,to){
    if(TEMP.indexOf(from)<0||TEMP.indexOf(to)<0)throw new Error('temperature unit must be C, F or K');
    let c;
    if(from==='C')c=value;
    else if(from==='F')c=(value-32)*5/9;
    else c=value-273.15;
    if(c< -273.15)throw new Error('below absolute zero');
    if(to==='C')return c;
    if(to==='F')return c*9/5+32;
    return c+273.15;
  }
  function convert(value,cat,from,to){
    const u=UNITS[cat];if(!u)throw new Error('unknown category');
    if(!u.factors[from]||!u.factors[to])throw new Error('unknown unit');
    const result=value*u.factors[from]/u.factors[to];
    return {value,from,to,cat,result,formula:value+' × '+u.factors[from]+' ÷ '+u.factors[to]};
  }

  NX.tools9={toBase,fromBase,baseConvert,describe,regression,quantile,UNITS,TEMP,temp,convert};
  NX.cmds.base={name:'base',desc:'convert number between bases 2-36',usage:'<value> <from> <to>',r:(io,a)=>{
    try{const r=baseConvert(a[0],a[1]||10,a[2]||2);io.print(r.input+' (base '+r.from+') = '+r.result+' (base '+r.to+')');}
    catch(e){io.err('base: '+e.message);}
  }};
  NX.cmds.stats={name:'stats',desc:'descriptive statistics of numbers',usage:'<n1 n2 n3...>',r:(io,a)=>{
    try{const d=describe(a.map(Number));io.print('n='+d.count+' mean='+d.mean.toFixed(3)+' median='+d.median+' sd='+d.stdDev.toFixed(3));
      io.print('min='+d.min+' max='+d.max+' q1='+d.q1+' q3='+d.q3);}catch(e){io.err('stats: '+e.message);}
  }};
  NX.tools9.selftest=function(){
    return {
      base10to2:toBase(255,2)==='11111111',
      basehex:fromBase('FF',16).integer==='255',
      mean:mean([1,2,3,4])===2.5,
      median:quantile([1,2,3,4],.5)===2.5,
      sd:Math.abs(describe([2,4,4,4,5,5,7,9]).stdDev-2.13809)<0.001,
      regression:Math.abs(regression([{x:1,y:2},{x:2,y:4},{x:3,y:6}]).slope-2)<1e-9,
      tempF:Math.abs(temp(212,'F','C')-100)<1e-9,
      data:convert(1,'data','GiB','MiB').result===1024
    };
  };
})();
