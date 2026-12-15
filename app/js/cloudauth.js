/* ============================================================
 * NexHigh Cloud Identity — optional Firebase Auth, explicit consent.
 *
 * PRIVACY RULES:
 *  - OFF by default. Nothing is loaded from the network until you enable it.
 *  - No Analytics by default. It sends usage data, so it is a separate,
 *    clearly-warned opt-in that is NOT enabled here.
 *  - Google sign-in opens a real popup only after you click it.
 *  - Real WebAuthn passkeys need a server + HTTPS relying party; this module
 *    detects support and explains that honestly. A local WebCrypto key pair
 *    is offered but labelled as NOT a passkey.
 *  - Profile data still syncs only via manual export/import.
 * ============================================================ */
(() => {
  const CONFIG={
    apiKey:"AIzaSyCOJTYD1aqp2phB0ZqAosJl5und6lGcFoY",
    authDomain:"nexhigh-linux.firebaseapp.com",
    projectId:"nexhigh-linux",
    storageBucket:"nexhigh-linux.firebasestorage.app",
    messagingSenderId:"930521293017",
    appId:"1:930521293017:web:501109d61d24fe8b9c5ec8",
    measurementId:"G-5XKTWKTFR9"
  };
  const KEY='nxh.cloud.v1';
  const DEF={enabled:false,analytics:false,user:null};
  let cfg;
  try{cfg=Object.assign({},DEF,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){cfg=Object.assign({},DEF);}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(cfg));}catch(e){}}
  const state=()=>Object.assign({},cfg);

  let app=null,auth=null,googleProvider=null,loaded=false,lastError='',attempts=0;
  const APP_URL='https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
  const AUTH_URL='https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
  const ANALYTICS_URL='https://www.gstatic.com/firebasejs/13.4.0/firebase-analytics.js';

  async function loadSDK(skipConsent){
    if(loaded)return true;
    const ok=skipConsent?{ok:true}:await NX.runRequest('Contact Google Firebase?',
      'Loads the Firebase Auth SDK from www.gstatic.com so you can sign in. No analytics is loaded. Requires internet.');
    if(!ok.ok)return false;
    try{
      const appMod=await import(APP_URL);
      const authMod=await import(AUTH_URL);
      app=appMod.initializeApp(CONFIG);
      auth=authMod.getAuth(app);
      const provMod=await import('https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js');
      googleProvider=new provMod.GoogleAuthProvider();
      googleProvider.setCustomParameters({prompt:'select_account'});
      loaded=true;
      authMod.onAuthStateChanged(auth,u=>{
        cfg.user=u?{uid:u.uid,email:u.email||'',displayName:u.displayName||'',provider:u.providerData&&u.providerData[0]?u.providerData[0].providerId:''}:null;
        save();NX.toast('Cloud Identity',cfg.user?('signed in '+cfg.user.email):'signed out','ok');
        if(NX.apps.cloudidentity)NX.renderApps&&NX.renderApps();
      });
      return true;
    }catch(e){
      lastError=e.message;NX.toast('Cloud Identity','SDK failed to load: '+e.message,'bad');
      return false;
    }
  }

  async function enable(){
    const d=await NX.decide({title:'Enable cloud identity?',icon:'cloud',
      body:'This is OFF by default. Enabling it loads Firebase Auth from Google so you can sign in.',
      lines:[
        {text:'No analytics, telemetry or automatic upload is enabled. Firebase web config keys are public by design.'},
        {text:'You must add this domain to Firebase Console → Authentication → Settings → Authorized domains for sign-in to work.',cls:'warn'}
      ],
      choices:[{id:'cancel',label:'Keep it off'},{id:'enable',label:'Enable sign-in',primary:true}]});
    if(d.id!=='enable')return false;
    const ok=await loadSDK(true);if(!ok)return false;
    cfg.enabled=true;save();return true;
  }
  function friendly(e){
    const m=String(e&&e.message||e||''); 
    if(/popup|closed/i.test(m))return 'Popup was blocked or closed. Allow popups, use redirect if available, and try again.';
    if(/invalid-credential|wrong-password|user-not-found/i.test(m))return 'Email/password is incorrect or no matching account exists.';
    if(/email-already-in-use/i.test(m))return 'An account already exists for this email. Sign in instead.';
    if(/weak-password/i.test(m))return 'Password is too weak. Choose a stronger password.';
    if(/invalid-email/i.test(m))return 'Enter a valid email address.';
    if(/too-many-requests/i.test(m))return 'Too many attempts. Wait, then retry; password reset is available.';
    if(/user-disabled/i.test(m))return 'This account is disabled in Firebase.';
    if(/requires-recent-login/i.test(m))return 'Sign in again recently, then retry.';
    if(/unauthorized-domain/i.test(m))return 'This domain is not allowed in Firebase Console → Authentication → Settings → Authorized domains. Add hostname `'+location.hostname+'` (not full origin). Current origin: '+location.origin+'.';
    if(/operation-not-allowed/i.test(m))return 'Enable this provider in Firebase Console → Authentication → Sign-in method.';
    if(/network|fetch|offline/i.test(m))return 'No internet connection to Google sign-in. Check your network.';
    if(/operation-not-allowed/i.test(m))return 'Enable the Google provider in Firebase Console → Authentication → Sign-in method.';
    return m||'Sign-in failed.';
  }
  function diagnostics(){
    const missing=Object.keys(CONFIG).filter(k=>!CONFIG[k]);
    return {origin:location.origin,online:navigator.onLine,loaded,enabled:cfg.enabled,
      user:cfg.user,webcrypto:!!(window.crypto&&crypto.subtle),lastError,attempts,
      configOK:missing.length===0,missing,
      hint:'Add '+location.hostname+' (hostname only, not full origin) to Firebase Console → Authentication → Settings → Authorized domains. Origin to match: '+location.origin+'. Enable Google and/or Email/Password. Required Firebase Console setup cannot be done from this page.',
      firebaseConsole:'https://console.firebase.google.com/project/'+CONFIG.projectId+'/authentication/providers',
      authDomain:CONFIG.authDomain,projectId:CONFIG.projectId,
      suggestedOrigins:[location.origin,'http://localhost','http://127.0.0.1','http://nexhigh','http://nexhigh.local','http://nexhigh-linux','http://localhost:3210','http://127.0.0.1:3210','http://localhost:8088','http://127.0.0.1:8088','http://nexhigh:8088','http://nexhigh.local:8088','http://nexhigh-linux:8088'],suggestedDomains:[location.hostname,'localhost','127.0.0.1','nexhigh','nexhigh.local','nexhigh-linux']};
  }
  function disable(){
    cfg.enabled=false;cfg.user=null;save();
    NX.toast('Cloud Identity','cloud identity disabled — local mode','ok');
  }
  async function signInGoogle(){
    if(!cfg.enabled){NX.toast('Cloud Identity','enable cloud identity first','warn');return false;}
    if(!loaded&&!await loadSDK())return false;
    try{
      const m=await import(AUTH_URL);
      await m.signInWithPopup(auth,googleProvider);
      return true;
    }catch(e){
      attempts++;lastError=friendly(e);
      NX.toast('Cloud Identity',lastError,'bad');return false;
    }
  }
  async function signInEmail(email,pw){
    if(!cfg.enabled){NX.toast('Cloud Identity','enable cloud identity first','warn');return false;}
    if(!loaded&&!await loadSDK())return false;
    try{const m=await import(AUTH_URL);await m.signInWithEmailAndPassword(auth,email,pw);return true;}
    catch(e){attempts++;lastError=friendly(e);NX.toast('Cloud Identity',lastError,'bad');return false;}
  }
  async function signUpEmail(email,pw){
    if(!cfg.enabled){NX.toast('Cloud Identity','enable cloud identity first','warn');return false;}
    if(!loaded&&!await loadSDK())return false;
    try{const m=await import(AUTH_URL);await m.createUserWithEmailAndPassword(auth,String(email||'').trim(),String(pw||''));return true;}
    catch(e){attempts++;lastError=friendly(e);NX.toast('Cloud Identity',lastError,'bad');return false;}
  }
  async function passwordReset(email){
    if(!cfg.enabled){NX.toast('Cloud Identity','enable cloud identity first','warn');return false;}
    if(!loaded&&!await loadSDK())return false;
    try{const m=await import(AUTH_URL);await m.sendPasswordResetEmail(auth,String(email||'').trim());NX.toast('Cloud Identity','password reset email requested if account exists','ok');return true;}
    catch(e){attempts++;lastError=friendly(e);NX.toast('Cloud Identity',lastError,'bad');return false;}
  }
  async function signOut(){
    if(!loaded)return;
    try{const m=await import(AUTH_URL);await m.signOut(auth);}catch(e){}
  }
  async function enableAnalytics(){
    const d=await NX.decide({title:'Enable Firebase Analytics?',icon:'shielderr',
      body:'This sends usage/device events to Google. It is NOT enabled by default and is not required for sign-in.',
      lines:[{text:'Leave this OFF unless you understand what is collected and have permission.',cls:'danger'}],
      choices:[{id:'cancel',label:'Keep analytics OFF'},{id:'on',label:'I understand — enable',primary:true}]});
    if(d.id!=='on')return false;
    try{const a=await import(ANALYTICS_URL);a.getAnalytics(app);cfg.analytics=true;save();return true;}
    catch(e){NX.toast('Cloud Identity',e.message,'bad');return false;}
  }

  /* ---------- passkey honesty ---------- */
  async function passkeySupport(){
    const out={webAuthn:typeof PublicKeyCredential!=='undefined',platform:false,conditional:false};
    if(out.webAuthn){
      try{out.platform=await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();}catch(e){}
      try{out.conditional=await PublicKeyCredential.isConditionalMediationAvailable();}catch(e){}
    }
    out.note='Real passkeys need an HTTPS relying-party domain, server-side challenge verification and Firebase Auth passkey provider configuration. A browser shim on localhost/file cannot provide that. Do not treat local WebCrypto keys as passkeys.';
    return out;
  }
  async function localKeyPair(label){
    try{
      const kp=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
      const pub=await crypto.subtle.exportKey('jwk',kp.publicKey);
      const rec={label:String(label||'local key').slice(0,40),created:Date.now(),publicJWK:pub,
        note:'Local WebCrypto key pair — NOT a passkey, not synced, not usable with Google.'};
      const KEYP='nxh.localkeys';let list=[];
      try{list=JSON.parse(localStorage.getItem(KEYP)||'[]');}catch(e){}
      list.unshift(rec);localStorage.setItem(KEYP,JSON.stringify(list.slice(0,20)));
      return rec;
    }catch(e){throw new Error('WebCrypto unavailable: '+e.message);}
  }
  function localKeys(){try{return JSON.parse(localStorage.getItem('nxh.localkeys')||'[]');}catch(e){return [];}}

  NX.cloud={CONFIG,state,enable,disable,signInGoogle,signInEmail,signUpEmail,passwordReset,signOut,enableAnalytics,passkeySupport,localKeyPair,localKeys,diagnostics};
  NX.cmds.cloud={name:'cloud',desc:'cloud identity status',usage:'status|on|off',r:(io,a)=>{
    const sub=(a[0]||'status');
    if(sub==='on'){(async()=>{const ok=await enable();io.print(ok?'cloud identity enabled':'cancelled');})();return;}
    if(sub==='off'){disable();io.print('cloud identity disabled');return;}
    const x=state();io.print('cloud identity: '+(x.enabled?'ON':'OFF')+' · analytics: '+(x.analytics?'ON':'OFF'));
    io.print(x.user?('signed in: '+x.user.email+' ('+x.user.provider+')'):'not signed in');
    io.dim('sign-in is manual; profile data is never auto-uploaded');
  }};
})();
