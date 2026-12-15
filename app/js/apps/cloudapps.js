/* ============================================================
 * Cloud Identity & security apps — opt-in Firebase auth,
 * honest passkey info, local WebCrypto keys.
 * ============================================================ */
(() => {
  const C=NX.cloud;
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const kv=(h,p)=>p.forEach(x=>{h.appendChild(el('div',{class:'k'},x[0]));h.appendChild(el('div',{class:'v mono'},String(x[1])));});

  function mountIdentity(body){
    const info=el('div',{class:'kv'});
    const actions=el('div',{class:'row',style:'flex-wrap:wrap;gap:6px'});
    const msg=el('div',{class:'dim',style:'font-size:11px;min-height:16px'});
    function refresh(){
      const x=C.state();info.innerHTML='';
      kv(info,[['Cloud identity',x.enabled?'ON':'OFF (local only)'],
        ['Analytics',x.analytics?'ON':'OFF — no telemetry'],
        ['Signed in',x.user?x.user.email:'no'],
        ['Provider',x.user?x.user.provider:'-'],
        ['Project',C.CONFIG.projectId]]);
      actions.innerHTML='';
      if(!x.enabled){
        actions.appendChild(el('button',{class:'btn primary',onclick:async()=>{
          msg.textContent='requesting consent…';const ok=await C.enable();msg.textContent=ok?'enabled':'cancelled';refresh();}},'Enable cloud sign-in'));
      }else{
        actions.appendChild(el('button',{class:'btn primary',onclick:async()=>{
          msg.textContent='opening Google popup…';const ok=await C.signInGoogle();msg.textContent=ok?'signed in':'sign-in failed';refresh();}},'Sign in with Google'));
        const em=el('input',{type:'email',placeholder:'email',style:'width:150px'});
        const pw=el('input',{type:'password',placeholder:'password',style:'width:130px'});
        actions.appendChild(em);actions.appendChild(pw);
        actions.appendChild(el('button',{class:'btn sm',onclick:async()=>{
          const ok=await C.signInEmail(em.value,pw.value);msg.textContent=ok?'signed in':'failed';refresh();}},'Email sign-in'));
        actions.appendChild(el('button',{class:'btn sm',onclick:async()=>{
          const ok=await C.signUpEmail(em.value,pw.value);msg.textContent=ok?'account created + signed in':'failed';refresh();}},'Create email account'));
        actions.appendChild(el('button',{class:'btn sm',onclick:async()=>{
          const ok=await C.passwordReset(em.value);msg.textContent=ok?'reset requested':'failed';refresh();}},'Password reset'));
        actions.appendChild(el('button',{class:'btn sm',onclick:async()=>{await C.signOut();msg.textContent='signed out';refresh();}},'Sign out'));
        actions.appendChild(el('button',{class:'btn sm',onclick:async()=>{
          const ok=await C.enableAnalytics();msg.textContent=ok?'analytics ON':'analytics stays OFF';refresh();}},'Enable analytics (warning)'));
        actions.appendChild(el('button',{class:'btn sm',onclick:()=>{C.disable();msg.textContent='local mode';refresh();}},'Disable cloud'));
        actions.appendChild(el('button',{class:'btn sm',onclick:()=>{
          const d=C.diagnostics();
          msg.textContent=JSON.stringify(d,null,2);
        }},'Run diagnostics'));
      }
    }
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{html:'Cloud Identity'}),
        el('div',{class:'warn',style:'font-size:11px;line-height:1.6;margin:5px 0'},
          'OFF by default. Nothing is downloaded from Google until you enable it. No analytics or telemetry is loaded unless you explicitly opt in with a warning. Sign-in is manual; your profile files are still exported by hand only.'),
        info,el('div',{style:'height:8px'}),actions,msg),
      el('div',{class:'card'},el('h3',{html:'Firebase setup note'}),
        el('div',{class:'dim',style:'font-size:11px;line-height:1.7'},
          'For sign-in to work, add your **hostname** (not full origin) to Firebase Console → Authentication → Settings → Authorized domains (e.g. `localhost`, `127.0.0.1`, `nexhigh`, or your hosted domain); matching `origin` is shown by diagnostics. Enable the Google and/or Email/Password providers there. The web API key in the config is public by design; real access control is done by Firebase Security Rules, not by hiding the key.'))));
    refresh();
  }

  function mountPasskeys(body){
    const support=el('div',{class:'kv'});
    const keys=el('div',{});
    const label=el('input',{type:'text',value:'local signing key',placeholder:'key label'});
    const gen=el('button',{class:'btn primary'},'Generate local key pair');
    const out=el('div',{class:'dim',style:'font-size:11px;min-height:16px'});
    function renderKeys(){
      keys.innerHTML='';const list=C.localKeys();
      if(!list.length){keys.appendChild(el('div',{class:'dim'},'No local keys.'));return;}
      list.forEach(k=>keys.appendChild(el('div',{class:'card',style:'margin-bottom:6px'},
        el('div',{class:'row'},el('b',{},esc(k.label)),el('div',{class:'spacer'}),
          el('span',{class:'tag'},new Date(k.created).toLocaleDateString())),
        el('div',{class:'mono',style:'font-size:10px;word-break:break-all'},'crv: '+k.publicJWK.crv+' · kty: '+k.publicJWK.kty),
        el('div',{class:'dim',style:'font-size:10px'},'NOT a passkey — local only, never synced.'))));
    }
    gen.addEventListener('click',()=>{try{C.localKeyPair(label.value);renderKeys();out.textContent='key generated locally (WebCrypto)';}
      catch(e){out.textContent=e.message;}});
    C.passkeySupport().then(s=>{
      kv(support,[['WebAuthn API',String(s.webAuthn)],['Platform authenticator',String(s.platform)],
        ['Conditional mediation',String(s.conditional)],['Real passkeys work here?','NO — see note']]);
      const note=el('div',{class:'warn',style:'font-size:11px;margin-top:6px'},s.note);
      support.parentNode.appendChild(note);
    });
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{html:'Passkey & key Lab'}),support),
      el('div',{class:'card'},el('h3',{html:'Local WebCrypto keys'}),
        el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Real ECDSA P-256 key pairs generated in your browser. They are NOT passkeys and cannot sign into Google — they are for local experiments only.'),
        el('div',{class:'row'},label,gen),out),keys));
  }

  NX.apps.cloudidentity={name:'Cloud Identity',icon:'cloud',cat:'System',desc:'opt-in Firebase sign-in, no default telemetry',mount:mountIdentity};
  NX.apps.passkeylab={name:'Passkey Lab',icon:'key',cat:'System',desc:'honest WebAuthn check + local WebCrypto keys',mount:mountPasskeys};
})();
