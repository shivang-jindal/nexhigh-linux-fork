/* Local Connectivity — real user-approved local/browser connectivity, honest hardware limits. */
(() => {
  function statusEl(){return el('div',{class:'dim',style:'font-size:11px;min-height:18px;white-space:pre-wrap'});}
  function logEl(){return el('pre',{style:'white-space:pre-wrap;max-height:260px;overflow:auto;background:#000;color:#00ff66;padding:8px;border:1px solid #0f6a38;font-size:11px'});}
  function msg(elx,s,bad){elx.textContent=s;elx.style.color=bad?'#ff5577':'#00ff66';}
  function secure(){return window.isSecureContext?'secure context':'NOT secure context';}

  /* ---------- Network Information + explicitly approved HTTP ---------- */
  function httpPane(pane){
    const url=el('input',{type:'text',value:'http://127.0.0.1:3210',style:'flex:1;min-width:200px'});
    const method=el('select',{},el('option',{value:'GET'},'GET'),el('option',{value:'POST'},'POST'));
    const body=el('textarea',{rows:3,placeholder:'POST body (sent only when you press Send)',style:'width:100%;font-family:var(--mono);font-size:11px'});
    const out=logEl();const status=statusEl();
    const info=el('div',{class:'card',style:'margin-top:6px'});const refresh=el('button',{class:'btn sm'},'Refresh connection info');
    function connectionInfo(){
      const c=navigator.connection||navigator.mozConnection||navigator.webkitConnection;if(!c){info.textContent='Network Information API not exposed. No cellular or link-type claims.';return;}
      const rows=[['secure context',secure()],['effectiveType',c.effectiveType||'not exposed'],['type',c.type||'not exposed'],['downlink Mb/s',c.downlink==null?'not exposed':c.downlink],
        ['RTT ms',c.rtt==null?'not exposed':c.rtt],['saveData',c.saveData==null?'not exposed':c.saveData],['online',navigator.onLine]];
      info.innerHTML='';rows.forEach(([k,v])=>info.appendChild(el('div',{style:'font-size:11px'},String(k)+': '+String(v))));
      info.appendChild(el('p',{class:'warn',style:'font-size:10px;margin-top:5px'},'These browser-reported hints are not proof of cellular, Wi-Fi, SIM, carrier, or hardware type.'));
    }
    refresh.addEventListener('click',connectionInfo);connectionInfo();
    if(navigator.connection&&navigator.connection.addEventListener)navigator.connection.addEventListener('change',connectionInfo);
    const send=el('button',{class:'btn primary'},'Send (explicit approval)');
    send.addEventListener('click',async()=>{
      try{
        const u=String(url.value||'').trim();if(!/^https?:\/\//i.test(u))throw new Error('http:// or https:// URL required');
        const ok=await NX.runRequest('Send network request?',(method.value||'GET')+' '+u+'\n\nNo CORS bypass. Request happens only after this explicit approval.');
        if(!ok.ok){msg(status,'cancelled');return;}
        msg(status,'sending…');const opts={method:method.value||'GET'};if(opts.method==='POST'){opts.headers={'Content-Type':'text/plain'};opts.body=body.value;}
        const r=await fetch(u,opts);const text=await r.text();out.textContent='HTTP '+r.status+' '+r.statusText+'\n'+[...r.headers.entries()].map(([k,v])=>k+': '+v).join('\n')+'\n\n'+text.slice(0,8000);msg(status,'response received; nothing was dispatched elsewhere');
      }catch(e){msg(status,'network error (possibly CORS/offline/blocked): '+e.message,true);out.textContent=e.stack||e.message;}
    });
    pane.appendChild(el('div',{class:'card'},el('h3',{},'LAN / internet HTTP connector'),
      el('p',{class:'dim',style:'font-size:11px'},'Real browser fetch to a URL you choose. GET/POST only. No CORS bypass, no authentication injection, no auto-send. Responses are shown locally.'),
      el('div',{class:'row',style:'margin-top:6px'},url,method,send),el('div',{style:'margin-top:6px'},body),status,info,el('button',{class:'btn sm',onclick:refresh},'Refresh'),out));
  }

  /* ---------- Web Bluetooth (read-only battery demo + connection) ---------- */
  function bluetoothPane(pane){
    let device=null;const out=logEl();const status=statusEl();const name=el('div',{class:'card'},'No Bluetooth device.');
    const connect=el('button',{class:'btn primary'},'Connect Bluetooth');const disconnect=el('button',{class:'btn sm'},'Disconnect');const battery=el('button',{class:'btn sm'},'Read battery level');
    function log(s){out.textContent=(out.textContent+'\n'+s).slice(-6000);out.scrollTop=out.scrollHeight;}
    connect.addEventListener('click',async()=>{
      try{
        if(!navigator.bluetooth)throw new Error('Web Bluetooth is not exposed by this browser.');
        msg(status,'browser device picker opened by your click…');
        device=await navigator.bluetooth.requestDevice({acceptAllDevices:true,optionalServices:['battery_service','device_information']});
        name.textContent='Device: '+(device.name||'(unnamed)');name.appendChild(el('div',{class:'dim',style:'font-size:10px'},'ID shown by browser: '+(device.id||'not exposed')));
        log('connecting GATT…');const server=await device.gatt.connect();msg(status,'GATT connected; no commands sent');log('GATT connected');
      }catch(e){msg(status,e.message,true);}
    });
    battery.addEventListener('click',async()=>{
      try{
        if(!device||!device.gatt||!device.gatt.connected)throw new Error('connect a Bluetooth device first');const server=device.gatt;
        const service=await server.getPrimaryService('battery_service');const c=await service.getCharacteristic('battery_level');const v=await c.readValue();const level=v.getUint8(0);log('battery_level: '+level+'%');msg(status,'read-only battery characteristic read');
      }catch(e){msg(status,'battery read failed: '+e.message,true);}
    });
    disconnect.addEventListener('click',()=>{if(device&&device.gatt&&device.gatt.connected)device.gatt.disconnect();msg(status,'disconnected');});
    pane.appendChild(el('div',{class:'card'},el('h3',{},'Bluetooth (Web Bluetooth)'),
      el('p',{class:'dim',style:'font-size:11px;line-height:1.5'},'User-selected device. Secure context + browser support + permission required. This kit exposes GATT connect + read-only battery_level; it does not send arbitrary Bluetooth commands. '+secure()),
      el('div',{class:'row',style:'margin:5px 0;flex-wrap:wrap;gap:4px'},connect,battery,disconnect),name,status,out));
  }

  /* ---------- Web Serial ---------- */
  function serialPane(pane){
    let port=null,reader=null,writer=null,reading=false;const enc=new TextEncoder(),dec=new TextDecoder();
    const baud=el('input',{type:'number',value:'9600',min:'1',max:'4000000',style:'width:100px'});const input=el('input',{type:'text',placeholder:'send one line',style:'flex:1'});
    const out=logEl();const status=statusEl();const open=el('button',{class:'btn primary'},'Open serial port');const close=el('button',{class:'btn sm'},'Close');const send=el('button',{class:'btn sm'},'Send line');
    function log(s){out.textContent=(out.textContent+s).slice(-10000);out.scrollTop=out.scrollHeight;}
    async function readLoop(){reading=true;try{reader=port.readable.getReader();while(reading){const r=await reader.read();if(r.done)break;if(r.value)log(dec.decode(r.value,{stream:true}));}}catch(e){if(reading)log('\n[read error] '+e.message);}finally{if(reader){try{reader.releaseLock();}catch(e){}reader=null;}}}
    open.addEventListener('click',async()=>{
      try{
        if(!navigator.serial)throw new Error('Web Serial is not exposed by this browser.');if(port)return;msg(status,'serial port picker opened by your click…');
        port=await navigator.serial.requestPort();await port.open({baudRate:Math.max(1,+baud.value||9600)});writer=port.writable.getWriter();msg(status,'serial port open; no data sent');void readLoop();
      }catch(e){msg(status,e.message,true);port=null;}
    });
    send.addEventListener('click',async()=>{try{if(!writer)throw new Error('open a serial port first');await writer.write(enc.encode(input.value+'\n'));log('> '+input.value+'\n');input.value='';}catch(e){msg(status,e.message,true);}});
    close.addEventListener('click',async()=>{try{reading=false;if(reader){try{await reader.cancel();}catch(e){}}if(writer){writer.releaseLock();writer=null;}if(port){await port.close();port=null;}msg(status,'closed');}catch(e){msg(status,e.message,true);}});
    pane.appendChild(el('div',{class:'card'},el('h3',{},'Serial connectivity (Web Serial)'),
      el('p',{class:'dim',style:'font-size:11px;line-height:1.5'},'User-selected local serial port (USB serial, modem, embedded device). Secure context + Chromium-style browser + permission. You must send every command explicitly; no automatic modem/AT/cellular commands. '+secure()),
      el('div',{class:'row',style:'margin:5px 0;flex-wrap:wrap;gap:4px'},baud,open,close),el('div',{class:'row'},input,send),status,out));
  }

  /* ---------- BroadcastChannel local software ---------- */
  function broadcastPane(pane){
    let bc=null;let current='nexhigh-local';const out=logEl();const status=statusEl();const ch=el('input',{type:'text',value:'nexhigh-local',style:'width:150px'});const msgInp=el('input',{type:'text',placeholder:'message',style:'flex:1'});
    function connect(){if(typeof BroadcastChannel==='undefined'){msg(status,'BroadcastChannel not supported',true);return;}if(bc)bc.close();current=ch.value||'nexhigh-local';bc=new BroadcastChannel(current);bc.onmessage=e=>{out.textContent+='\n[received] '+(typeof e.data==='string'?e.data:JSON.stringify(e.data));};msg(status,'listening on local channel '+current);}
    const con=el('button',{class:'btn sm'},'Connect channel');con.addEventListener('click',connect);connect();
    const send=el('button',{class:'btn sm'},'Send');send.addEventListener('click',()=>{if(!bc)connect();if(!bc)return;bc.postMessage(msgInp.value);out.textContent+='\n[sent] '+msgInp.value;});
    pane.appendChild(el('div',{class:'card'},el('h3',{},'Local Broadcast Bus'),el('p',{class:'dim',style:'font-size:11px'},'Real same-origin cross-tab/cross-window messaging inside this browser profile. No internet, no hidden dispatch; you choose channel + messages.'),el('div',{class:'row',style:'margin-top:5px'},ch,con),el('div',{class:'row',style:'margin-top:5px'},msgInp,send),status,out));
  }

  /* ---------- Cellular + sharing handoff ---------- */
  function cellularPane(pane){
    const phone=el('input',{type:'tel',placeholder:'+1 555 123 4567',style:'width:180px'});const text=el('textarea',{rows:3,placeholder:'message you will review before sending',style:'width:100%'});
    const out=statusEl();const number=()=>{const n=String(phone.value||'').trim();if(!/^[+\d][\d +().-]{1,48}$/.test(n))throw new Error('enter a valid phone number; nothing is auto-dialed');return n.replace(/[ .()-]/g,'');};
    const call=el('button',{class:'btn sm'},'Open dialer (tel:)');call.addEventListener('click',()=>{try{const a=document.createElement('a');a.href='tel:'+number();a.rel='noopener';a.click();msg(out,'dialer opened if supported; you must confirm any call yourself');}catch(e){msg(out,e.message,true);}});
    const sms=el('button',{class:'btn sm'},'Open SMS composer (sms:)');sms.addEventListener('click',()=>{try{const a=document.createElement('a');a.href='sms:'+number()+(text.value?'?body='+encodeURIComponent(text.value):'');a.rel='noopener';a.click();msg(out,'composer opened if supported; you must press Send yourself');}catch(e){msg(out,e.message,true);}});
    const share=el('button',{class:'btn sm'},'Share manually');share.addEventListener('click',async()=>{try{if(!navigator.share)throw new Error('Web Share not exposed');await navigator.share({title:'NexHigh share',text:text.value});msg(out,'share sheet completed; you chose destination');}catch(e){if(e.name!=='AbortError')msg(out,e.message,true);}});
    pane.appendChild(el('div',{class:'card'},el('h3',{},'Cellular / phone handoff + sharing'),
      el('p',{class:'warn',style:'font-size:11px;line-height:1.6'},'A web app cannot access SIM, cellular modem, carrier service, SMS database, calls, IMEI, or cellular location. This only opens a device dialer/SMS composer or share sheet when supported; YOU confirm sending. No automatic calls, SMS, email, or dispatch.'),
      el('div',{class:'row',style:'margin:5px 0;flex-wrap:wrap;gap:4px'},phone,call,sms,share),text,out));
  }

  NX.subtoolApp('localconnect','Local Connectivity','Network',
    'Bluetooth, serial, LAN/HTTP, local broadcast, cellular handoff, sharing','globe',[
    {id:'http',name:'HTTP / LAN',mount:httpPane},
    {id:'bluetooth',name:'Bluetooth',mount:bluetoothPane},
    {id:'serial',name:'Serial',mount:serialPane},
    {id:'broadcast',name:'Local broadcast',mount:broadcastPane},
    {id:'cellular',name:'Cellular',mount:cellularPane}
  ]);
})();
