/* ============================================================
 * NexHigh Kernel Lab core — fixed helper actions on booted Linux.
 * ============================================================ */
(() => {
  function live(){return !!(NX.devplatform&&NX.devplatform.live&&NX.devplatform.live.available);}
  async function run(action,arg,label){
    if(!live())return {ok:false,error:'not on the live USB kiosk'};
    if(!NX.policy.get().allowHostBridge)return {ok:false,error:'host/live execution is OFF — enable in Settings → Privacy'};
    const ok=await NX.runRequest(label||('Kernel helper: '+action),
      'Runs the fixed kernel helper on the booted Alpine Linux. Only pre-defined actions are allowed; no arbitrary shell.');
    if(!ok.ok)return {ok:false,error:'cancelled by user'};
    return NX.devplatform.live.exec('kernel-helper.sh',arg?[action,arg]:[action]);
  }
  function safeName(s){if(!/^[A-Za-z0-9._+-]{1,64}$/.test(String(s||'')))throw new Error('invalid module name');return s;}
  function safeArchive(s){if(!/^\/(home|usr\/src|tmp)\/[A-Za-z0-9._\/-]{1,180}$/.test(String(s||'')))throw new Error('archive must be under /home, /usr/src or /tmp');return s;}
  const ACTIONS=[
    ['status','Status','status'],['info','Kernel info','info'],['dmesg','dmesg tail','dmesg'],
    ['modules','Loaded modules','modules'],['deps','Install build deps','deps'],
    ['configure','make defconfig','configure'],['build','make -j2','build'],
    ['modules_install','make modules_install','modules']
  ];
  NX.kernel={live,run,safeName,safeArchive,ACTIONS};
})();
