/* ============================================================
 * Proton VPN — dedicated standalone OS app
 *
 * REAL Proton CLI actions via the approved Host Bridge only, plus a
 * manual VPN configuration builder for user-supplied credentials.
 * No fabricated tunnel. No secret storage. No auto-connect.
 * A browser cannot raise WireGuard/OpenVPN by itself.
 * ============================================================ */
(() => {
  const CLIENTS=['protonvpn','protonvpn-cli','proton-vpn-gtk-app','ProtonVPN'];
  const CLI='protonvpn';
  const PROXY_KEY='nxh.vpn.proxy',KILL_KEY='nxh.vpn.killswitch';
  function msg(elx,s,bad){elx.textContent=s;elx.style.color=bad?'#ff5577':'#00ff66';}
  function policy(){return NX.policy?NX.policy.get():{allowHostBridge:false};}
  function live(){return !!(NX.devplatform&&NX.devplatform.live&&NX.devplatform.live.available);}
  function bridge(){return !!(NX.bridge&&NX.bridge.connected);}
  async function approval(label,body){const ok=await NX.runRequest(label,body+'\n\nExplicit permission required. No passwords are sent by this page. Nothing happens unless you approve.');return ok.ok;}

  async function run(action,args,label,opts){
    opts=opts||{};args=args||[];if(!await approval(label||('Proton VPN '+action),'Real Proton VPN action `'+action+'`.'))return {ok:false,error:'cancelled'};
    if(live()){
      if(!policy().allowHostBridge)return {ok:false,error:'host/live execution is OFF'};
      return NX.devplatform.live.exec('proton-helper.sh',[action].concat(args));
    }
    if(bridge()){
      if(!policy().allowHostBridge)return {ok:false,error:'host/live execution is OFF'};
      const available=NX.bridge.tools||[];const has=name=>available.some(t=>String(t.name).toLowerCase()===name);const legacyOnly=!has('protonvpn')&&has('protonvpn-cli');
      const cli=has('protonvpn')?'protonvpn':has('protonvpn-cli')?'protonvpn-cli':CLI;let cliArgs=[];
      if(action==='connect-fastest'){cliArgs=legacyOnly?['connect','--fastest']:['connect'];}
      else if(action==='connect-country'){cliArgs=['connect','--country',args[0]];}
      else if(action==='connect-city'){cliArgs=['connect','--city',args[0]];}
      else if(action==='connect-server'){cliArgs=['connect',args[0]];}
      else if(action==='disconnect'){cliArgs=['disconnect'];}
      else if(action==='status'){cliArgs=['status'];}
      else if(action==='login'||action==='signin'){cliArgs=[legacyOnly?'login':'signin',args[0]];}
      else if(action==='logout'||action==='signout'){cliArgs=[legacyOnly?'logout':'signout'];}
      else if(action==='kill-switch-on'){cliArgs=['config','set','kill-switch','on'];}
      else if(action==='kill-switch-off'){cliArgs=['config','set','kill-switch','off'];}
      else if(action==='config-list'){cliArgs=['config','list'];}
      else if(action==='detect'){return {ok:true,note:'bridge capability scan already performed',tools:(NX.bridge.tools||[]).filter(t=>CLIENTS.indexOf(t.name)>=0)};}
      else return {ok:false,error:'no host-bridge mapping for '+action};
      return NX.bridge.exec(cli,cliArgs,30000);
    }
    return {ok:false,error:'Connect Host Bridge on booted Linux, install Proton VPN CLI, or use your Proton OpenVPN/WireGuard config in Manual Setup.'};
  }

  async function currentUrl(){try{const r=await fetch('http://127.0.0.1:4722/state',{headers:{Authorization:'Bearer browsertoken'}});const j=await r.json();return j.url||'about:blank';}catch(e){return 'about:blank';}}
  async function browserStart(opts){opts=opts||{};const url=await currentUrl();const r=await fetch('http://127.0.0.1:4722/start',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer browsertoken'},body:JSON.stringify({url,width:1024,height:640,proxyUrl:opts.proxyUrl||'',killSwitch:!!opts.killSwitch})});return await r.json();}

  function field(label,node,help){
    return el('div',{class:'nx-field'},el('label',{},label),node,
      help?el('div',{class:'nx-help'},help):null);
  }
  function section(title,subtitle,...nodes){
    return el('section',{class:'nx-section'},
      el('div',{class:'nx-section-head'},el('h3',{},title),subtitle?el('div',{class:'nx-help'},subtitle):null),
      ...nodes);
  }

  function mountProton(body,win){
    const root=el('div',{class:'app nx-vpn'});
    const status=el('span',{class:'tag'},'checking.');
    const detected=el('div',{class:'nx-help'},'Detecting Proton CLI…');
    const msgEl=el('div',{class:'nx-status'});

    /* ---------- tab bar ---------- */
    const nav=el('div',{class:'nx-tabs'});
    const panes={};
    function addTab(id,label,builder){
      const b=el('button',{class:'nx-tab'+(Object.keys(panes).length?'':' active')},label);
      const pane=el('div',{class:'nx-pane'+(Object.keys(panes).length?' hidden':'')});
      panes[id]={button:b,pane};
      b.addEventListener('click',()=>{
        Object.keys(panes).forEach(k=>{
          panes[k].button.classList.toggle('active',k===id);
          panes[k].pane.classList.toggle('hidden',k!==id);
        });
      });
      nav.appendChild(b);root.appendChild(pane);builder(pane);
    }

    async function refresh(){
      let found=[];
      if(bridge()){await NX.bridge.probe(true);found=CLIENTS.filter(c=>(NX.bridge.tools||[]).some(t=>String(t.name).toLowerCase()===c.toLowerCase()));}
      if(live())found=found.concat(['live bridge (Alpine)']);
      status.textContent=found.length?'client available':(bridge()||live()?'no CLI detected':'bridge offline');
      status.className='tag '+(found.length?'ok':'warn');
      detected.textContent=found.length?('Detected: '+found.join(', ')):'No Proton CLI detected. Use Setup guide for real install routes.';
    }
    async function act(action,args,label){
      msgEl.textContent=action+'…';
      const r=await run(action,args,label);
      const failed=r.ok===false||(typeof r.code==='number'&&r.code!==0);
      const detail=String(r.stdout||r.stderr||r.error||r.note||'done').slice(0,4000);
      msgEl.textContent=detail;
      msg(msgEl,detail,failed);
      await refresh();return r;
    }

    /* ---------- CONNECT ---------- */
    addTab('connect','Connect',pane=>{
      const connect=el('button',{class:'btn primary'},'Connect fastest');
      const disconnect=el('button',{class:'btn'},'Disconnect');
      const stat=el('button',{class:'btn'},'Status');
      const ksOn=el('button',{class:'btn'},'Kill switch ON');
      const ksOff=el('button',{class:'btn'},'Kill switch OFF');
      const list=el('button',{class:'btn'},'Config list');
      connect.addEventListener('click',()=>act('connect-fastest',[],'Connect Proton VPN to the fastest server?'));
      disconnect.addEventListener('click',()=>act('disconnect',[],'Disconnect Proton VPN?'));
      stat.addEventListener('click',()=>act('status',[],'Check real Proton VPN status?'));
      ksOn.addEventListener('click',()=>act('kill-switch-on',[],'Enable Proton OS kill switch?'));
      ksOff.addEventListener('click',()=>act('kill-switch-off',[],'Disable Proton OS kill switch?'));
      list.addEventListener('click',()=>act('config-list',[],'Show Proton VPN configuration?'));

      const country=el('input',{type:'text',value:'US',maxlength:'50',placeholder:'US or United States'});
      const city=el('input',{type:'text',placeholder:'Miami'});
      const server=el('input',{type:'text',placeholder:'CH#242'});
      const cc=el('button',{class:'btn sm'},'By country');
      const cb=el('button',{class:'btn sm'},'By city');
      const sb=el('button',{class:'btn sm'},'By server');
      cc.addEventListener('click',()=>act('connect-country',[country.value.trim()],'Connect to '+country.value+'?'));
      cb.addEventListener('click',()=>act('connect-city',[city.value.trim()],'Connect to '+city.value+'?'));
      sb.addEventListener('click',()=>act('connect-server',[server.value.trim()],'Connect to '+server.value+'?'));

      const email=el('input',{type:'email',placeholder:'you@proton.me'});
      const login=el('button',{class:'btn sm'},'Sign in');
      const logout=el('button',{class:'btn sm'},'Sign out');
      login.addEventListener('click',()=>act('login',[email.value.trim()],'Start Proton sign-in for '+email.value+'? Password and 2FA stay with the official CLI.'));
      logout.addEventListener('click',()=>act('logout',[],'Sign out of Proton VPN?'));

      const proxy=el('input',{type:'text',value:localStorage.getItem(PROXY_KEY)||'socks5://127.0.0.1:1080',placeholder:'socks5://127.0.0.1:1080'});
      const apply=el('button',{class:'btn sm'},'Apply to embedded browser');
      const clear=el('button',{class:'btn sm'},'Clear');
      apply.addEventListener('click',async()=>{
        const v=proxy.value.trim();
        if(!/^(socks5|socks5h|http|https):\/\/[A-Za-z0-9._:-]+$/.test(v)){msg(msgEl,'proxy must be socks5:// or http:// host:port',true);return;}
        try{
          const r=await browserStart({proxyUrl:v,killSwitch:true});
          localStorage.setItem(PROXY_KEY,v);localStorage.setItem(KILL_KEY,'on');
          msg(msgEl,r.ok===false?(r.error||'failed'):'Embedded browser proxy + kill switch applied. This is NOT an OS-wide tunnel.',false);
        }catch(e){msg(msgEl,'browser engine offline: '+e.message,true);}
      });
      clear.addEventListener('click',async()=>{
        localStorage.removeItem(PROXY_KEY);localStorage.removeItem(KILL_KEY);
        try{await browserStart({proxyUrl:'',killSwitch:false});}catch(e){}
        msg(msgEl,'embedded browser proxy cleared',false);
      });

      pane.appendChild(section('Real tunnel','Only the official Proton client/CLI can raise a tunnel. Every action asks permission.',
        el('div',{class:'nx-grid'},connect,disconnect,stat,ksOn,ksOff,list)));
      pane.appendChild(section('Choose a server','These call fixed Proton CLI commands, never arbitrary shell.',
        field('Country',country),field('City',city),field('Server',server),
        el('div',{class:'nx-row'},cc,cb,sb)));
      pane.appendChild(section('Account','Sign-in is handled by the official CLI. No password is stored here.',
        field('Proton email',email),el('div',{class:'nx-row'},login,logout)));
      pane.appendChild(section('Embedded browser only','A proxy here affects only the in-OS browser, not the whole system.',
        field('Proxy URL',proxy),el('div',{class:'nx-row'},apply,clear)));
    });

    /* ---------- MANUAL SETUP ---------- */
    addTab('manual','Manual setup',pane=>{
      const secrets=[];
      const profile=el('input',{type:'text',placeholder:'My Proton config'});
      const protocol=el('select',{});
      [['wireguard','WireGuard (.conf)'],['openvpn','OpenVPN (.ovpn)']].forEach(([v,l])=>protocol.appendChild(el('option',{value:v},l)));
      const endpoint=el('input',{type:'text',placeholder:'server.protonvpn.net'});
      const port=el('input',{type:'text',value:protocol.value==='wireguard'?'51820':'1194'});
      const username=el('input',{type:'text',placeholder:'OpenVPN username (if required)'});
      const password=el('input',{type:'password',placeholder:'OpenVPN password'});secrets.push(password);
      const pub=el('input',{type:'text',placeholder:'Peer public key'});
      const priv=el('textarea',{rows:'3',placeholder:'Your private key — never stored'});secrets.push(priv);
      const dns=el('input',{type:'text',value:'1.1.1.1'});
      const mtu=el('input',{type:'text',value:'1420'});
      const notes=el('textarea',{rows:'2',placeholder:'Optional notes (not saved)'});
      const preview=el('pre',{class:'nx-config'});

      function config(){
        if(protocol.value==='wireguard'){
          return ['[Interface]','PrivateKey = '+(priv.value.trim()||'<your private key>'),
            'Address = 10.2.0.2/32','DNS = '+(dns.value.trim()||'1.1.1.1'),'MTU = '+(mtu.value.trim()||'1420'),'',
            '[Peer]','PublicKey = '+(pub.value.trim()||'<peer public key>'),
            'Endpoint = '+(endpoint.value.trim()||'<endpoint>')+':'+(port.value.trim()||'51820'),
            'AllowedIPs = 0.0.0.0/0, ::/0','PersistentKeepalive = 25'].join('\n');
        }
        return ['client','dev tun','proto udp','remote '+(endpoint.value.trim()||'<endpoint>')+' '+(port.value.trim()||'1194'),
          'resolv-retry infinite','nobind','auth-user-pass','# Add your Proton CA / cert / key from your account below',
          '# Password is NOT embedded — use auth-user-pass with a protected file','verb 3'].join('\n');
      }
      const gen=el('button',{class:'btn primary'},'Generate config');
      gen.addEventListener('click',()=>{
        if(!endpoint.value.trim()){msg(msgEl,'enter a server endpoint first',true);return;}
        preview.textContent=config();
        msg(msgEl,'Config generated locally. Nothing was saved or transmitted.',false);
      });
      const dl=el('button',{class:'btn'},'Download config');
      dl.addEventListener('click',()=>{
        if(!preview.textContent){msg(msgEl,'generate a config first',true);return;}
        const name=(profile.value.trim()||'proton-config').replace(/[^A-Za-z0-9._+-]/g,'_')+(protocol.value==='wireguard'?'.conf':'.ovpn');
        const blob=new Blob([preview.textContent],{type:'text/plain'});
        const u=URL.createObjectURL(blob),a=el('a',{href:u,download:name});
        document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);
      });
      const wipe=el('button',{class:'btn'},'Clear secrets');
      wipe.addEventListener('click',()=>{
        secrets.forEach(s=>{s.value='';});preview.textContent='';
        msg(msgEl,'secret fields and preview cleared',false);
      });

      pane.appendChild(section('Your VPN configuration','Fields stay in memory only. Nothing is uploaded or written to disk except a config you explicitly download.',
        field('Profile name',profile),field('Protocol',protocol),field('Server endpoint',endpoint),field('Port',port),
        field('Username (OpenVPN)',username),field('Password (OpenVPN)',password,'Masked. Cleared when the app closes.'),
        field('Peer public key',pub),field('Private key',priv,'Never saved. Cleared when the app closes.'),
        field('DNS',dns),field('MTU',mtu),field('Notes',notes),
        el('div',{class:'nx-row'},gen,dl,wipe)));
      pane.appendChild(section('Generated config','Review it before use. Apply it with your official WireGuard/OpenVPN client; this page does not connect.',preview));
      if(win){const prev=win.onclose;win.onclose=function(){secrets.forEach(s=>{s.value='';});if(typeof prev==='function')return prev.apply(this,arguments);};}
    });

    /* ---------- SETUP GUIDE ---------- */
    addTab('guide','Setup guide',pane=>{
      const guide=el('pre',{class:'nx-config'},
        'Official Proton VPN CLI — requires your own Proton account:\n\n'+
        'Windows: install the official Proton VPN Windows app, enable Host Bridge in NexHigh, then reconnect.\n'+
        'Linux: install the official protonvpn-cli package from Proton, then run: protonvpn login\n\n'+
        'Alternative: download YOUR OpenVPN (.ovpn) or WireGuard (.conf) config from account.proton.me,\n'+
        'then use Manual Setup above or apply it with openvpn / wg-quick on a real OS.\n\n'+
        'This browser cannot create a tunnel. No password or key is stored by NexHigh.');
      const cmds=el('pre',{class:'nx-config'},
        'protonvpn connect\nprotonvpn connect --country US\nprotonvpn connect --city Miami\n'+
        'protonvpn connect CH#242\nprotonvpn status\nprotonvpn disconnect\nprotonvpn signin <email>\n'+
        'protonvpn signout\nprotonvpn config list\nprotonvpn config set kill-switch on');
      pane.appendChild(section('Detection',null,detected,status));
      pane.appendChild(section('Official install routes',null,guide));
      pane.appendChild(section('Supported CLI commands',null,cmds));
    });

    root.insertBefore(nav,root.firstChild);
    const head=el('div',{class:'nx-head'},
      el('div',{},el('h2',{},'Proton VPN'),el('div',{class:'nx-help'},'Standalone VPN app · real CLI actions · manual configuration builder')),
      status);
    root.insertBefore(head,root.firstChild);
    body.appendChild(root);
    body.appendChild(msgEl);
    refresh();
  }

  NX.apps.protonvpn={name:'Proton VPN',icon:'shield',cat:'Ops',desc:'standalone Proton VPN app: real CLI actions, manual WireGuard/OpenVPN setup, no stored secrets',mount:mountProton};
  NX.proton={CLIENTS,run,browserStart};
  NX.cmds=NX.cmds||{};
  NX.cmds.proton={name:'proton',desc:'Proton VPN CLI status and setup guidance',usage:'proton status|setup|detect',r:async(io,a)=>{
    const sub=(a[0]||'status');
    if(sub==='setup'){
      io.print('Install the official Proton VPN client/CLI from Proton, sign in with your own account, then enable Host Bridge and reconnect.');
      io.print('Alternative: use the Proton VPN app → Manual setup, or download your config from account.proton.me.');
      io.dim('This page cannot create a tunnel or store your password.');
      return;
    }
    let found=[];
    if(NX.bridge&&NX.bridge.probe){await NX.bridge.probe(true);found=CLIENTS.filter(c=>(NX.bridge.tools||[]).some(t=>String(t.name).toLowerCase()===c.toLowerCase()));}
    if(sub==='detect'||sub==='status'){
      io.print('Proton CLI detected: '+(found.length?found.join(', '):'none'));
      io.print('Host bridge: '+(NX.bridge&&NX.bridge.connected?'connected':'not connected'));
      io.print('Standalone app: '+(NX.apps.protonvpn?'available':'unavailable'));
      if(!found.length)io.dim('Run "proton setup" for real installation routes. No tunnel is faked.');
      return;
    }
    io.error('unknown option');
  }};
})();
