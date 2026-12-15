/* ============================================================
 * Distro Downloader — real Linux / Ubuntu / kernel downloads.
 * On the booted Alpine Linux this runs whitelisted wget + sha256sum
 * through the approved live bridge. In the browser it uses the
 * streaming download manager where CORS allows it.
 * ============================================================ */
(() => {
  const CATALOG=[
    {id:'alpine',name:'Alpine Linux virt ISO',kind:'iso',size:'~200 MB',
      url:'https://dl-cdn.alpinelinux.org/alpine/v3.22/releases/x86_64/alpine-virt-3.22.7-x86_64.iso',
      file:'alpine-virt-3.22.7-x86_64.iso',note:'The base this OS is built on.'},
    {id:'ubuntu',name:'Ubuntu Desktop 24.04 ISO',kind:'iso',size:'~2.8 GB',
      url:'https://releases.ubuntu.com/24.04/ubuntu-24.04-desktop-amd64.iso',
      file:'ubuntu-24.04-desktop-amd64.iso',note:'Full Ubuntu Desktop (glibc, dpkg).'},
    {id:'debian',name:'Debian 12 netinst ISO',kind:'iso',size:'~400 MB',
      url:'https://cdimage.debian.org/debian-cd/current/amd64/iso-cd/debian-12.11.0-amd64-netinst.iso',
      file:'debian-12.11.0-amd64-netinst.iso',note:'Small Debian installer.'},
    {id:'kernel',name:'Linux kernel source 6.12',kind:'source',size:'~140 MB',
      url:'https://cdn.kernel.org/pub/linux/kernel/v6.x/linux-6.12.tar.xz',
      file:'linux-6.12.tar.xz',note:'Full kernel source tree.'},
    {id:'firmware',name:'Linux firmware package',kind:'package',size:'~120 MB',
      url:'https://cdn.kernel.org/pub/linux/kernel/firmware/linux-firmware-20250211.tar.xz',
      file:'linux-firmware-20250211.tar.xz',note:'Wireless/GPU firmware blobs.'}
  ];
  function live(){return !!(NX.devplatform&&NX.devplatform.live&&NX.devplatform.live.available);}
  function safeDest(p){if(!/^\/[A-Za-z0-9._\/-]{1,180}$/.test(String(p)))throw new Error('destination must be an absolute safe path');return p;}
  async function linuxDownload(entry,dest){
    if(!live())throw new Error('not on the live USB kiosk');
    if(!NX.policy.get().allowHostBridge)throw new Error('host/live execution is OFF — enable in Settings → Privacy');
    const path=safeDest(dest||('/home/'+entry.file));
    const ok=await NX.runRequest('Download '+entry.name+'?',
      'wget '+entry.url+' → '+path+'\nThis is a real '+entry.size+' download on the booted Linux. Nothing is installed or run.');
    if(!ok.ok)return {ok:false,error:'cancelled'};
    return NX.devplatform.live.exec('wget',['-O',path,entry.url]);
  }
  async function linuxVerify(path){
    const p=safeDest(path);
    const ok=await NX.runRequest('Verify this file?','Runs sha256sum on the booted Linux.');
    if(!ok.ok)return {ok:false};
    return NX.devplatform.live.exec('sha256sum',[p]);
  }
  async function kernelInfo(){
    if(!live())return {live:false};
    const r=await NX.devplatform.live.exec('uname',['-a']);
    return {live:true,ok:r.ok,kernel:r.ok?String(r.stdout||'').trim():(r.error||'unknown')};
  }
  async function browserDownload(entry){
    const ok=await NX.runRequest('Start browser download of '+entry.name+'?',
      'Streams the file locally. Large ISOs are much more reliable through the Linux wget path.');
    if(!ok.ok)return {ok:false};
    return NX.heavy.start(entry.url,{name:entry.file,toDisk:true});
  }
  NX.distro={CATALOG,linuxDownload,linuxVerify,kernelInfo,browserDownload,safeDest};
})();
