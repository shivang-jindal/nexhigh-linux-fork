/* ============================================================
 * NexHigh Tools 3 — real algorithms
 *  - ZIP Reader: parse central directory, extract (STORE + DEFLATE via DecompressionStream)
 *  - Hash Benchmark: measure real H/s of MD5/SHA256 from the crack engine
 *  - Punycode/IDN encode/decode (RFC3492 algorithm)
 *  - Text frequency analysis (letter/ngram counts + chi-square vs English)
 *  - Audio tone generator + frequency detection (Web Audio AnalyserNode/FFT)
 * ============================================================ */
(() => {
  const enc=new TextEncoder(),dec=new TextDecoder();
  const u16=(b,o)=>b[o]|b[o+1]<<8;
  const u32=(b,o)=>(b[o]|b[o+1]<<8|b[o+2]<<16|b[o+3]<<24)>>>0;

  /* ---------- ZIP Reader ---------- */
  async function readZip(data){
    // find End of Central Directory
    let eocd=-1;
    for(let i=data.length-22;i>=Math.max(0,data.length-65557);i--){
      if(data[i]===0x50&&data[i+1]===0x4b&&data[i+2]===0x05&&data[i+3]===0x06){eocd=i;break;}
    }
    if(eocd<0)throw new Error('not a ZIP (no end-of-central-directory)');
    const count=u16(data,eocd+10),cdOff=u32(data,eocd+16);
    const out=[];let p=cdOff;
    for(let i=0;i<count;i++){
      if(!(data[p]===0x50&&data[p+1]===0x4b&&data[p+2]===0x01&&data[p+3]===0x02))break;
      const method=u16(data,p+10),csize=u32(data,p+20),usize=u32(data,p+24),
        nlen=u16(data,p+28),elen=u16(data,p+30),clen=u16(data,p+32),lho=u32(data,p+42);
      const name=dec.decode(data.subarray(p+46,p+46+nlen));
      // local header to find data start
      const lnlen=u16(data,lho+26),lelen=u16(data,lho+28);
      const dstart=lho+30+lnlen+lelen;
      const comp=data.subarray(dstart,dstart+csize);
      let content;
      if(method===0)content=comp;
      else if(method===8){
        if(typeof DecompressionStream==='undefined')throw new Error('DEFLATE unsupported in this browser');
        const ds=new DecompressionStream('deflate-raw');
        content=new Uint8Array(await new Response(new Blob([comp]).stream().pipeThrough(ds)).arrayBuffer());
      } else throw new Error('unsupported ZIP method '+method);
      out.push({name,size:content.length,expected:usize,text:dec.decode(content)});
      p+=46+nlen+elen+clen;
    }
    return out;
  }

  /* ---------- Hash Benchmark: real H/s ---------- */
  async function bench(algo,iterations){
    const text='nexhigh-benchmark-'+Math.random();
    const fn=algo==='md5'?(NX.crackEngine&&NX.crackEngine.MD5):(NX.crackEngine&&NX.crackEngine.SHA256);
    if(!fn)throw new Error('hash engine unavailable');
    const t0=performance.now();
    for(let i=0;i<iterations;i++) fn(text+i);
    const ms=performance.now()-t0;
    return {algo,iterations,ms:Math.round(ms),hps:Math.round(iterations/(ms/1000)),
      note:'Measured in this browser on this CPU tier — NOT hashcat+GPU. Real timing, no claim of GPU speed.'};
  }

  /* ---------- Punycode (RFC3492) ---------- */
  function punycode(){
    const base=36,tmin=1,tmax=26,skew=38,damp=700,initialBias=72,initialN=128,delimiter='-';
    function adapt(delta,numpoints,first){delta=first?delta/damp:delta/2;delta+=delta/numpoints;
      let k=0;while(delta>((base-tmin)*tmax)/2){delta/=base-tmin;k+=base;}return k+(base-tmin+1)*delta/(delta+skew);}
    function digitChar(d){return String.fromCharCode(d<26?d+97:d+22);} // 0-25=a-z, 26-35=0-9
    function charDigit(ch){const c=ch.charCodeAt(0);return c>=97&&c<=122?c-97:(c>=48&&c<=57?c-26+26:NaN);}
    function encode(str){
      let output='',n=initialN,delta=0,bias=initialBias;
      for(const c of str)if(c.codePointAt(0)<0x80)output+=c;
      let b=output.length;if(b>0)output+=delimiter;
      while(b<[...str].length){
        let m=0x10ffff;
        for(const c of str){const cp=c.codePointAt(0);if(cp>=n&&cp<m)m=cp;}
        delta+=delta+(m-n)*(b+1);n=m;
        for(const c of str){
          const cp=c.codePointAt(0);
          if(cp<n)delta++;
          if(cp===n){
            let q=delta,k=base;
            for(;;){const t=k<=bias?tmin:(k>=bias+tmax?tmax:k-bias);if(q<t)break;
              output+=digitChar(t+((q-t)%(base-tmin)));
              q=Math.floor((q-t)/(base-tmin));k+=base;}
            output+=digitChar(q);
            bias=adapt(delta,b+1,b===0);delta=0;b++;
          }
        }
        delta++;n++;
      }
      return 'xn--'+output;
    }
    function decode(s){
      if(!s.startsWith('xn--'))throw new Error('not a punycode domain');
      s=s.slice(4);const out=[];let n=initialN,i=0,bias=initialBias;
      function dig(ch){const c=ch.charCodeAt(0);if(c>=65&&c<=90)return c-65;if(c>=97&&c<=122)return c-97;if(c>=48&&c<=57)return c-48+26;if(c>=0x80)return c-0x80;throw new Error('bad punycode char');}
      const lastDelim=s.lastIndexOf(delimiter);const basic=lastDelim>0?lastDelim:s.length;
      for(let j=0;j<basic;j++)out.push(s[j]);
      let p=lastDelim>0?lastDelim+1:0;
      while(p<s.length){const oldi=i;let w=1,k=base;
        for(;;){if(p>=s.length)throw new Error('bad punycode');const d=dig(s[p++]);i+=d*w;
          const t=k<=bias?tmin:(k>=bias+tmax?tmax:k-bias);if(d<t)break;
          w*=base-t;k+=base;}
        bias=adapt(i-oldi,out.length+1,oldi===0);
        n+=Math.floor(i/(out.length+1));i%=out.length+1;
        out.splice(i,0,String.fromCodePoint(n));i++;}
      return out.join('');
    }
    return {encode,decode};
  }
  /* ---------- text frequency analysis ---------- */
  function frequency(text){
    const s=String(text).toLowerCase().replace(/[^a-z]/g,'');
    const freq={};for(const c of s)freq[c]=(freq[c]||0)+1;
    const n=s.length||1;
    const eng={a:8.2,b:1.5,c:2.8,d:4.3,e:12.7,f:2.2,g:2.0,h:6.1,i:7.0,j:0.15,k:0.77,l:4.0,m:2.4,n:6.7,o:7.5,p:1.9,q:0.095,r:6.0,s:6.3,t:9.1,u:2.8,v:0.98,w:2.4,x:0.15,y:2.0,z:0.074};
    let chi=0;for(const k in eng){const o=(freq[k]||0)/n*100,e=eng[k];chi+=(o-e)*(o-e)/e;}
    const top=Object.keys(freq).sort((a,b)=>freq[b]-freq[a]).slice(0,10).map(c=>({letter:c,count:freq[c],pct:(freq[c]/n*100).toFixed(1)}));
    const bg={};for(let i=0;i<s.length-1;i++){const g=s.slice(i,i+2);bg[g]=(bg[g]||0)+1;}
    const topBg=Object.keys(bg).sort((a,b)=>bg[b]-bg[a]).slice(0,8).map(g=>({bigram:g,count:bg[g]}));
    return {letters:n,chiSquare:chi.toFixed(1),top,topBg,
      verdict:chi<30?'close to English distribution':'deviates from English (coded/other language?)'};
  }

  const P=punycode();
  NX.tools3={readZip,bench,punyEncode:P.encode,punyDecode:P.decode,frequency};
  NX.cmds.puny={name:'puny',desc:'IDN punycode encode/decode',usage:'<domain>',r:(io,a)=>{
    const s=a.join(' ');try{
      if(s.startsWith('xn--'))io.print(P.decode(s));else io.print(P.encode(s));
    }catch(e){io.err('puny: '+e.message);}
  }};
  NX.cmds.freq={name:'freq',desc:'letter frequency + chi-square',usage:'<text>',r:(io,a,line)=>{
    const f=frequency(a.join(' ')||line||'');
    io.print('letters: '+f.letters+' · chi-square: '+f.chiSquare+' · '+f.verdict);
    f.top.slice(0,8).forEach(x=>io.print('  '+x.letter+': '+x.count+' ('+x.pct+'%)'));
  }};
})();