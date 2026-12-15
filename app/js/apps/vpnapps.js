/* VPN Setup Kit UI — sub-tools for real config generation + live application. */
(() => {
  const V=NX.vpn;
  function cfgPane(pane,kind){
    const f={};
    const mk=(k,label,val,type)=>{f[k]=el('input',{type:type||'text',value:val,placeholder:label});return el('div',{class:'row',style:'margin-bottom:5px'},el('label',{style:'width:110px'},label),f[k]);};
    const rows=el('div',{});
    const gen=el('button',{class:'btn primary'},'Generate config');
    const dl=el('button',{class:'btn sm'},'Download');
    const save=el('button',{class:'btn sm'},'Save to Linux');
    const out=el('textarea',{rows:10,style:'width:100%;background:#000;color:#00ff66;border:1px solid #0f6a38;font-family:var(--mono);font-size:11px'});
    const msg=el('div',{class:'dim',style:'font-size:11px;min-height:16px'});
    const prof=mk('profile','Profile name',kind==='ovpn'?'myvpn':kind==='wg'?'wg0':'ikev2');
    rows.appendChild(prof);
    if(kind==='ovpn'){
      rows.append(mk('host','Server host','vpn.example.com'),mk('port','Port','1194'),mk('proto','Protocol (udp/tcp)','udp'),
        mk('cipher','Cipher','AES-256-GCM'),mk('auth','Auth','SHA256'));
    }else if(kind==='wg'){
      rows.append(mk('priv','Private key (base64)',''),mk('peer','Peer public key',''),
        mk('addr','Address','10.0.0.2/32'),mk('endpoint','Endpoint','vpn.example.com:51820'),
        mk('allowed','Allowed IPs','0.0.0.0/0, ::/0'),mk('dns','DNS','1.1.1.1'),mk('mtu','MTU','1420'));
    }else if(kind==='ikev2'){
      rows.append(mk('host','Server host','vpn.example.com'),mk('cert','Client cert','client.crt'),mk('id','Local ID','@client'));
    }else if(kind==='pac'){
      rows.append(mk('proxy','Proxy host:port','127.0.0.1:8080'));
    }else{
      rows.append(mk('host','SSH host','server'),mk('user','User','user'),mk('local','Local port','1080'),
        mk('target','Target','127.0.0.1:1080'),mk('socks','SOCKS port','1081'));
    }
    function generate(){
      try{
        let text;
        if(kind==='ovpn')text=V.openVPN({host:f.host.value,port:f.port.value,proto:f.proto.value,cipher:f.cipher.value,auth:f.auth.value});
        else if(kind==='wg')text=V.wireGuard({priv:f.priv.value,peer:f.peer.value,addr:f.addr.value,endpoint:f.endpoint.value,allowed:f.allowed.value,dns:f.dns.value,mtu:f.mtu.value});
        else if(kind==='ikev2')text=V.ikev2({profile:f.profile.value,host:f.host.value,cert:f.cert.value,id:f.id.value});
        else if(kind==='pac')text=V.pac(f.proxy.value);
        else text=V.sshTunnel({host:f.host.value,user:f.user.value,local:f.local.value,target:f.target.value,socks:f.socks.value});
        out.value=text;msg.textContent='config generated locally';
      }catch(e){msg.textContent=e.message;}
    }
    gen.addEventListener('click',generate);generate();
    dl.addEventListener('click',async()=>{await NX.downloads.request(f.profile.value+'.'+({ovpn:'ovpn',wg:'conf',ikev2:'conf',pac:'pac',ssh:'sh'})[kind],out.value,'text');});
    save.addEventListener('click',async()=>{
      if(out.value.startsWith('#')&&kind==='ssh'){msg.textContent='shell commands cannot be saved as a VPN config';return;}
      const r=await V.saveConfig(f.profile.value,out.value);
      msg.textContent=r.ok?'saved on booted Linux':(r.error||'cancelled');
    });
    pane.appendChild(el('div',{class:'card'},el('h3',{html:'Generator'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Real configuration text. Fill in your own credentials/certs — nothing is bundled or invented.'),
      rows,el('div',{class:'row'},gen,dl,save),msg,out));
  }

  function livePane(pane){
    const out=el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;max-height:300px;overflow:auto;background:#000;color:#00ff66;padding:8px;border:1px solid #0f6a38'});
    const msg=el('div',{class:'dim',style:'font-size:11px'});
    const prof=el('input',{type:'text',value:'myvpn',style:'width:130px'});
    async function go(label,action,args){
      msg.textContent=action+' — requesting approval…';
      let a=typeof args==='function'?args():args;
      const r=await V.run(action,a,label);
      msg.textContent=r.ok?'REAL on booted Linux':(r.error||'cancelled');
      out.textContent=r.ok?String(r.stdout||'(no output)').slice(0,6000):JSON.stringify(r);
    }
    const btn=(label,action,args)=>el('button',{class:'btn sm',style:'margin:3px',onclick:()=>go(label,action,args)},label);
    pane.appendChild(el('div',{class:'card'},el('h3',{html:'Live VPN control (booted Linux)'}),
      el('div',{class:'warn',style:'font-size:11px;line-height:1.6;margin:5px 0'},
        'A browser page cannot create a VPN tunnel. These buttons run real OpenVPN / WireGuard binaries on the booted Alpine Linux after explicit approval. Install packages and supply your own config/certs first.'),
      el('div',{class:'row'},el('label',{},'Profile'),prof),
      btn('Install packages','install',[]),btn('Status','status',[]),btn('List configs','list',[]),
      btn('OpenVPN up','openvpn-up',()=>[prof.value]),btn('OpenVPN down','openvpn-down',[]),
      btn('WireGuard up','wg-up',()=>[prof.value]),btn('WireGuard down','wg-down',()=>[prof.value]),msg,out));
  }

  const defs=[
    {id:'ovpn',name:'OpenVPN',mount:p=>cfgPane(p,'ovpn')},
    {id:'wg',name:'WireGuard',mount:p=>cfgPane(p,'wg')},
    {id:'ikev2',name:'IKEv2',mount:p=>cfgPane(p,'ikev2')},
    {id:'proxy',name:'Proxy / PAC',mount:p=>cfgPane(p,'pac')},
    {id:'ssh',name:'SSH tunnel',mount:p=>cfgPane(p,'ssh')},
    {id:'live',name:'Live control',mount:livePane}
  ];
  NX.subtoolApp('vpnkit','VPN Setup Kit','Network',
    'Real OpenVPN / WireGuard / IKEv2 / proxy config generation, with approved live application on the booted Linux.','shield',defs);
})();
