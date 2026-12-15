/* ============================================================
 * Tools3 apps — ZIP Reader, Hash Bench, Punycode, Frequency, Audio
 * ============================================================ */
(() => {
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  function kv(host,pairs){pairs.forEach(p=>{host.appendChild(el('div',{class:'k'},p[0]));host.appendChild(el('div',{class:'v',style:'word-break:break-all'},String(p[1])));});}

  function mountZipReader(body){
    const fileI=el('input',{type:'file',accept:'.zip'});const out=el('div',{}),err=el('div',{class:'err'});
    fileI.addEventListener('change',()=>{const f=fileI.files[0];if(!f)return;err.textContent='';out.innerHTML='<div class="dim">reading…</div>';
      const r=new FileReader();r.onload=async()=>{
        try{const files=await NX.tools3.readZip(new Uint8Array(r.result));out.innerHTML='';
          files.forEach(x=>out.appendChild(el('div',{class:'card',style:'margin-bottom:6px'},
            el('div',{class:'row'},el('b',{class:'mono'},esc(x.name)),el('div',{class:'spacer'}),el('span',{class:'tag'},x.size+' bytes')),
            el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;max-height:120px;overflow:auto'},esc(x.text.slice(0,2000))))));
          if(!files.length)out.appendChild(el('div',{class:'dim'},'no entries'));
        }catch(e){out.innerHTML='';err.textContent=e.message;}};r.readAsArrayBuffer(f);});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'📂 ZIP Reader'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real ZIP parsing: reads the central directory and extracts entries, inflating DEFLATE via DecompressionStream. Opens ZIPs made by Archive Builder or standard tools.'),fileI,err),out));
  }

  function mountBench(body){
    const algo=el('select',{},el('option',{value:'md5'},'MD5'),el('option',{value:'sha256'},'SHA-256'));
    const iter=el('input',{type:'number',value:'20000',min:'1000',style:'width:120px'});
    const btn=el('button',{class:'btn primary'},'⏱ Run benchmark');const out=el('div',{});
    btn.addEventListener('click',async()=>{out.textContent='measuring…';try{const r=await NX.tools3.bench(algo.value,Math.min(200000,parseInt(iter.value,10)||20000));
      out.innerHTML='';const box=el('div',{class:'kv'});kv(box,[['algorithm',r.algo.toUpperCase()],['hashes computed',r.iterations.toLocaleString()],
        ['time',r.ms+' ms'],['measured rate',r.hps.toLocaleString()+' H/s']]);
      out.appendChild(el('div',{class:'card'},el('h3',{html:'Real benchmark'}),box));
      out.appendChild(el('div',{class:'dim',style:'font-size:11px'},r.note));
    }catch(e){out.textContent=e.message;}});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'⏱ Hash Benchmark'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Measures ACTUAL hashes-per-second of the built-in pure-JS MD5/SHA-256 engines on this device. Honest browser CPU tier — never claims GPU speeds.'),
      el('div',{class:'row'},algo,iter,btn)),out));
  }

  function mountPuny(body){
    const inp=el('input',{type:'text',placeholder:'bücher.example or xn--bcher-kva.example'});
    const out=el('div',{});
    function run(){out.innerHTML='';try{const s=inp.value.trim();if(!s)return;
      const result=s.startsWith('xn--')?NX.tools3.punyDecode(s):NX.tools3.punyEncode(s);
      const box=el('div',{class:'kv'});kv(box,[['input',s],['result',result]]);
      out.appendChild(el('div',{class:'card'},el('h3',{html:'🔤 Punycode / IDN'}),box));
    }catch(e){out.textContent=e.message;}}
    inp.addEventListener('input',run);
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'🔤 IDN Converter'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real RFC3492 punycode encode/decode for internationalized domain names.'),inp),out));
  }

  function mountFreq(body){
    const txt=el('textarea',{rows:5,placeholder:'paste text to analyse…'});
    const btn=el('button',{class:'btn primary'},'📊 Analyse');const out=el('div',{});
    btn.addEventListener('click',()=>{const f=NX.tools3.frequency(txt.value);out.innerHTML='';
      const box=el('div',{class:'kv'});kv(box,[['letters',f.letters],['chi-square',f.chiSquare],['verdict',f.verdict]]);
      out.appendChild(el('div',{class:'card'},el('h3',{html:'Letter frequency'}),box));
      const t=el('div',{class:'card'},el('h3',{html:'Top letters'}));
      f.top.forEach(x=>t.appendChild(el('div',{class:'row',style:'font-size:12px'},el('span',{style:'width:30px'},x.letter),el('span',{},x.count+' ('+x.pct+'%)'))));
      out.appendChild(t);
      const b=el('div',{class:'card'},el('h3',{html:'Top bigrams'}));
      f.topBg.forEach(x=>b.appendChild(el('span',{class:'tag',style:'margin:2px'},x.bigram+':'+x.count)));
      out.appendChild(b);
    });
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'📊 Text Frequency Analysis'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real letter/bigram counting with chi-square vs English distribution — classic cryptanalysis groundwork.'),txt,
      el('div',{class:'row',style:'margin-top:8px'},btn)),out));
  }

  function mountAudio(body){
    const freq=el('input',{type:'number',value:'440',min:'20',max:'20000',style:'width:100px'});
    const wave=el('select',{},el('option',{value:'sine'},'sine'),el('option',{value:'square'},'square'),el('option',{value:'sawtooth'},'sawtooth'));
    const play=el('button',{class:'btn primary'},'▶ Play tone');
    const stop=el('button',{class:'btn'},'■ Stop');
    const detectBtn=el('button',{class:'btn'},'🎤 Detect frequency');
    const out=el('div',{class:'dim',style:'font-size:11px;min-height:18px'});
    let ctx=null,osc=null,analyser=null,stream=null;
    function ac(){if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();return ctx;}
    play.addEventListener('click',()=>{try{const a=ac();if(osc)osc.stop();osc=a.createOscillator();osc.type=wave.value;osc.frequency.value=+freq.value;
      osc.connect(a.destination);osc.start();out.textContent='playing '+freq.value+' Hz '+wave.value;}catch(e){out.textContent=e.message;}});
    stop.addEventListener('click',()=>{if(osc){try{osc.stop();}catch(e){}osc=null;out.textContent='stopped';}});
    detectBtn.addEventListener('click',async()=>{try{const a=ac();stream=await navigator.mediaDevices.getUserMedia({audio:true});
      const src=a.createMediaStreamSource(stream);analyser=a.createAnalyser();analyser.fftSize=8192;src.connect(analyser);
      const data=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(data);
      // zero-crossing frequency estimate
      let crossings=0;for(let i=1;i<data.length;i++)if(data[i-1]<0&&data[i]>=0)crossings++;
      const est=crossings*a.sampleRate/analyser.fftSize;
      out.textContent='estimated dominant frequency ≈ '+est.toFixed(0)+' Hz (zero-crossing method)';
      stream.getTracks().forEach(t=>t.stop());
    }catch(e){out.textContent='mic unavailable: '+e.message;}});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'🎵 Audio Lab'}),
      el('div',{class:'dim',style:'font-size:11px;margin:6px 0'},'Real Web Audio: generates tones (sine/square/saw) and estimates microphone dominant frequency via zero-crossing. Honest: a rough estimate, not a lab-grade spectrum analyser.'),
      el('div',{class:'row'},el('div',{style:'width:100px'},el('label',{},'Hz'),freq),el('div',{style:'width:110px'},el('label',{},'wave'),wave),play,stop,detectBtn),out)));
  }

  NX.apps.zipreader={name:'ZIP Reader',icon:'📂',cat:'Forensics',desc:'real ZIP extractor with DEFLATE',mount:mountZipReader};
  NX.apps.hashbench={name:'Hash Benchmark',icon:'⏱',cat:'Crypto',desc:'measure real H/s of MD5/SHA-256',mount:mountBench};
  NX.apps.punycode={name:'IDN Converter',icon:'🔤',cat:'Recon',desc:'real RFC3492 punycode',mount:mountPuny};
  NX.apps.freqanalysis={name:'Frequency Analysis',icon:'📊',cat:'Crypto',desc:'real letter/bigram chi-square',mount:mountFreq};
  NX.apps.audiolab={name:'Audio Lab',icon:'🎵',cat:'Forensics',desc:'real Web Audio tone + frequency detection',mount:mountAudio};
})();