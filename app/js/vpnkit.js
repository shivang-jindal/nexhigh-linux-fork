/* ============================================================
 * NexHigh VPN Setup Kit — real config generation + honest limits.
 * A browser page CANNOT create a VPN tunnel. This generates valid
 * configs and can apply them on the booted Linux via a fixed helper.
 * ============================================================ */
(() => {
  const SAFE=/^[A-Za-z0-9_-]{1,40}$/;
  function name(s){if(!SAFE.test(String(s||'')))throw new Error('profile name: letters, digits, _ - only');return String(s);}
  function b64(s){try{const bin=btoa(unescape(encodeURIComponent(String(s))));return bin;}catch(e){throw new Error('base64 failed');}}
  function key32(s){try{const b=atob(String(s||''));return b.length===32;}catch(e){return false;}}

  function openVPN(o){
    const host=String(o.host||'').trim();if(!/^[A-Za-z0-9._-]+$/.test(host))throw new Error('invalid server host');
    const port=Number(o.port)||1194,proto=o.proto==='tcp'?'tcp':'udp';
    return [
      'client','dev tun','proto '+proto,'remote '+host+' '+port,
      'resolv-retry infinite','nobind','persist-key','persist-tun','remote-cert-tls server',
      'cipher '+(o.cipher||'AES-256-GCM'),'auth '+(o.auth||'SHA256'),
      o.compress==='lz4'?'compress lz4':'',
      '<ca>','  # paste CA certificate here','</ca>',
      '<cert>','  # paste client certificate here','</cert>',
      '<key>','  # paste client private key here','</key>',
      'verb 3',''
    ].filter(x=>x!=='').join('\n');
  }
  function wireGuard(o){
    if(!key32(o.priv))throw new Error('private key must be 32-byte base64 (44 chars ending =)');
    if(o.peer&&!key32(o.peer))throw new Error('peer public key must be 32-byte base64');
    const addr=String(o.addr||'10.0.0.2/32').trim();
    return [
      '[Interface]','PrivateKey = '+o.priv,'Address = '+addr,
      o.dns?'DNS = '+o.dns:'','MTU = '+(Number(o.mtu)||1420),
      '','[Peer]','PublicKey = '+(o.peer||''),
      'Endpoint = '+(o.endpoint||'vpn.example.com:51820'),
      'AllowedIPs = '+(o.allowed||'0.0.0.0/0, ::/0'),
      'PersistentKeepalive = '+(Number(o.keep)||25),''
    ].filter(x=>x!=='').join('\n');
  }
  function ikev2(o){
    return [
      'conn '+name(o.profile||'ikev2'),
      '  keyexchange=ikev2','  ike=aes256-sha256-modp2048!','  esp=aes256-sha256!',
      '  left=%defaultroute','  leftauth=pubkey','  leftcert='+String(o.cert||'client.crt'),
      '  leftid='+String(o.id||'@client'),
      '  right='+String(o.host||'vpn.example.com'),'  rightid='+String(o.rightid||'%any'),
      '  rightsubnet=0.0.0.0/0','  auto=add',''
    ].join('\n');
  }
  function pac(proxy){return 'function FindProxyForURL(url, host) {\n  return "PROXY '+String(proxy||'127.0.0.1:8080')+'";\n}\n';}
  function sshTunnel(o){
    return '# local port forward\nssh -N -L '+String(o.local||'1080')+':'+String(o.target||'127.0.0.1:1080')+' '+
      String(o.user||'user')+'@'+String(o.host||'server')+'\n'+
      '# dynamic SOCKS proxy\nssh -N -D '+String(o.socks||'1081')+' '+String(o.user||'user')+'@'+String(o.host||'server')+'\n';
  }

  function live(){return !!(NX.devplatform&&NX.devplatform.live&&NX.devplatform.live.available);}
  async function run(action,args,label){
    if(!live())return {ok:false,error:'not on the live USB kiosk'};
    if(!NX.policy.get().allowHostBridge)return {ok:false,error:'host/live execution is OFF'};
    const ok=await NX.runRequest(label||('VPN: '+action),'Fixed VPN helper on the booted Linux. Explicit approval required.');
    if(!ok.ok)return {ok:false,error:'cancelled'};
    return NX.devplatform.live.exec('vpn-helper.sh',args||[]);
  }
  async function saveConfig(profile,text){
    const n=name(profile);return run('save',[n,b64(text)],'Save VPN config '+n+'?');
  }
  NX.vpn={openVPN,wireGuard,ikev2,pac,sshTunnel,name,b64,key32,live,run,saveConfig};
})();
