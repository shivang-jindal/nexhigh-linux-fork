/* Apply Bot Shield to sensitive actions without changing each module. */
(() => {
  const wrap=(obj,key,action,opts)=>{
    if(!obj||typeof obj[key]!=='function')return;
    const orig=obj[key].bind(obj);
    obj[key]=async function(){
      const ok=await NX.antibot.guard(action,opts||{});
      if(!ok)return {ok:false,error:'blocked by Bot Shield'};
      return orig.apply(null,arguments);
    };
  };
  wrap(NX.cloud,'signInGoogle','google_signin');
  wrap(NX.cloud,'signInEmail','email_signin');
  if(NX.downloads)wrap(NX.downloads,'request','download');
  if(NX.devplatform&&NX.devplatform.live)wrap(NX.devplatform.live,'exec','host_exec');
  if(NX.edu)wrap(NX.edu,'joinTeacher','classroom_join');
  if(NX.tools12)wrap(NX.tools12,'wsConnect','websocket');
  NX.antibotHooked=true;
})();
