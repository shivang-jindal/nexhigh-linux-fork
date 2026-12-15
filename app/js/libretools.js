/* ============================================================
 * Libre Tools — real Alpine games, live Kali tools, Debian proot layer.
 * Everything runs on the booted Linux via the approved live bridge.
 * ============================================================ */
(() => {
  // Real packages from Alpine community/main repositories.
  const GAMES=[
    {pkg:'supertux',name:'SuperTux',note:'2D platformer'},
    {pkg:'openttd',name:'OpenTTD',note:'transport simulation'},
    {pkg:'minetest',name:'Minetest',note:'sandbox voxel game'},
    {pkg:'dunelegacy',name:'Dune Legacy',note:'classic strategy'},
    {pkg:'chromium',name:'Chromium',note:'browser (for web games)'},
    {pkg:'htop',name:'htop',note:'not a game — system monitor'}
  ];
  const KALI=[
    ['nmap','Network discovery / port scanning'],
    ['tcpdump','Packet capture'],
    ['tshark','Protocol analyzer'],
    ['hashcat','Password recovery (needs GPU/OpenCL for speed)'],
    ['aircrack-ng','Wi-Fi security auditing (needs capable adapter)'],
    ['dig','DNS lookup'],
    ['whois','Domain registration lookup'],
    ['openssl','TLS / certificate tools'],
    ['strings','Binary string extraction'],
    ['binwalk','Firmware analysis'],
    ['apk','Real Alpine package manager']
  ];
  async function liveExec(cmd,args,label){
    if(!NX.devplatform||!NX.devplatform.live)throw new Error('developer platform unavailable');
    if(!NX.policy.get().allowHostBridge)throw new Error('host/live execution is OFF — enable in Settings → Privacy');
    const ok=await NX.runRequest(label||('Run '+cmd+' on booted Linux?'),
      cmd+' '+(args||[]).join(' ')+' executes for real on the booted Alpine system via the approved live bridge.');
    if(!ok.ok)return {ok:false,error:'cancelled by user'};
    return NX.devplatform.live.exec(cmd,args||[]);
  }
  async function installGame(pkg){return liveExec('apk',['add','--no-cache',pkg],'Install game '+pkg+'?');}
  async function searchGame(pkg){return liveExec('apk',['search',pkg],'Search Alpine packages?');}
  async function runKali(tool,args){
    if(!/^[A-Za-z0-9_-]+$/.test(tool))throw new Error('invalid tool name');
    return liveExec(tool,args||[],'Run '+tool+'?');
  }
  async function debian(action,arg){
    const args=[action];if(arg!==undefined&&arg!==null&&String(arg))args.push(String(arg));
    return liveExec('debian-compat.sh',args,'Debian compatibility: '+action+'?');
  }
  NX.libretools={GAMES,KALI,liveExec,installGame,searchGame,runKali,debian};
})();
