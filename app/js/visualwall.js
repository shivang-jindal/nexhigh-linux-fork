/* ============================================================
 * Cyberpunk 3D-style reactive wallpaper.
 * Canvas perspective grid + central base rod that jumps with bass
 * energy from a real Web Audio analyser (mic or audio element).
 * Clock drawn above the rod. Pauses when the tab is hidden.
 * ============================================================ */
(() => {
  let canvas=null,ctx=null,raf=0,running=false,bass=0,smooth=0,analyser=null,stream=null,srcNode=null,audioCtx=null;
  let W=0,H=0,phase=0;
  function ensure(){
    if(canvas&&document.body.contains(canvas))return;
    canvas=el('canvas',{id:'nxVisualWall'});
    canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;display:none';
    document.body.appendChild(canvas);
    ctx=canvas.getContext('2d');
  }
  function resize(){W=canvas.width=innerWidth;H=canvas.height=innerHeight;}
  function draw(){
    if(!running)return;
    raf=requestAnimationFrame(draw);
    if(document.hidden)return;
    phase+=0.006;
    smooth+=(bass-smooth)*0.18;
    ctx.fillStyle='#01040a';ctx.fillRect(0,0,W,H);
    const horizon=H*0.52;
    // glow
    const g=ctx.createRadialGradient(W/2,horizon,10,W/2,horizon,W*0.7);
    g.addColorStop(0,'rgba(168,85,247,'+(0.10+smooth*0.22)+')');
    g.addColorStop(.5,'rgba(34,211,238,0.05)');g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    // perspective grid
    ctx.lineWidth=1;
    for(let i=-14;i<=14;i++){
      const x=W/2+i*(W/18);
      ctx.strokeStyle='rgba(34,211,238,'+(0.06+smooth*0.16)+')';
      ctx.beginPath();ctx.moveTo(W/2+i*8,horizon);ctx.lineTo(x,H);ctx.stroke();
    }
    for(let j=0;j<16;j++){
      const t=(j+((phase*8)%1))/16,y=horizon+(H-horizon)*t*t;
      ctx.strokeStyle='rgba(168,85,247,'+(0.05+smooth*0.14)+')';
      ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();
    }
    // central base rod
    const jump=smooth*90;
    const baseY=horizon+70-jump;
    ctx.fillStyle='rgba(0,255,102,'+(0.16+smooth*0.3)+')';
    ctx.fillRect(W/2-3,baseY,6,H-baseY);
    ctx.fillStyle='#00ff66';ctx.fillRect(W/2-26,baseY-4,52,8);
    ctx.strokeStyle='#22d3ee';ctx.strokeRect(W/2-26,baseY-4,52,8);
    // clock above the rod
    const d=new Date();
    const t=d.toLocaleTimeString('en-GB',{hour12:false});
    ctx.font='600 42px monospace';ctx.textAlign='center';
    ctx.fillStyle='rgba(0,255,102,.9)';ctx.fillText(t,W/2,horizon-64);
    ctx.font='11px monospace';ctx.fillStyle='rgba(34,211,238,.8)';
    ctx.fillText(d.toLocaleDateString(undefined,{weekday:'short',day:'2-digit',month:'short'}),W/2,horizon-44);
    ctx.font='10px monospace';ctx.fillStyle='rgba(168,85,247,.8)';
    ctx.fillText('NEXHIGH // LIVE // '+(analyser?'AUDIO REACTIVE':'PASSIVE'),W/2,horizon-24);
  }
  function start(){ensure();if(!canvas.isConnected)document.body.appendChild(canvas);
    resize();canvas.style.display='block';running=true;addEventListener('resize',resize);draw();}
  function stop(){running=false;cancelAnimationFrame(raf);if(canvas)canvas.style.display='none';removeEventListener('resize',resize);}
  async function enableMic(){
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error('microphone API unavailable');
    stopAudio();
    const ok=await NX.runRequest('Enable microphone reactivity?','Uses your microphone locally to drive the wallpaper. No audio is recorded, stored or sent.');
    if(!ok.ok)return {ok:false};
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:true});
      audioCtx=new (window.AudioContext||window.webkitAudioContext)();
      srcNode=audioCtx.createMediaStreamSource(stream);
      analyser=audioCtx.createAnalyser();analyser.fftSize=256;
      srcNode.connect(analyser);
      const data=new Uint8Array(analyser.frequencyBinCount);
      (function tick(){if(!analyser)return;analyser.getByteFrequencyData(data);
        let s=0;for(let i=0;i<12;i++)s+=data[i];bass=s/(12*255);requestAnimationFrame(tick);})();
      return {ok:true};
    }catch(e){return {ok:false,error:e.message};}
  }
  function stopAudio(){try{srcNode?.disconnect();stream?.getTracks().forEach(t=>t.stop());audioCtx?.close();}catch(e){}analyser=null;stream=null;bass=0;}
  function isActive(){return !!(canvas&&canvas.style.display!=='none');}
  NX.visual={start,stop,enableMic,stopAudio,isActive,get bass(){return smooth;}};
})();
