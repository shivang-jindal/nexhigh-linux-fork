/* ============================================================
 * NexHigh access control.
 *  - Google sign-in required to launch ordinary tools.
 *  - Student/Teacher tools and Live Assistant are edition-gated.
 * HONEST: Firebase sign-in needs your project's Authorized domains
 * configured. If it cannot load, the gate explains why — it never
 * pretends you are signed in.
 * ============================================================ */
(() => {
  const MSG='Google sign in is required to use this tool.';
  const EDITION_MSG='This tool is only available in the Student or Teacher edition.';
  const AI_MSG='The Live Assistant is only enabled in Developer or Teacher mode.';

  async function credentials(create){
    const em=await NX.decide({title:create?'Create Firebase email account':'Firebase email sign-in',icon:'cloud',input:true,inputType:'email',placeholder:'email@example.com',body:'Email for your Firebase project. Password is requested separately and never logged.',choices:[{id:'cancel',label:'Cancel'},{id:'next',label:'Continue',primary:true}]});
    if(em.id!=='next'||!em.value)return null;
    const pw=await NX.decide({title:create?'Choose a strong password':'Password',icon:'key',input:true,inputType:'password',placeholder:'password',body:create?'Create a password for this Firebase account. No local copy is stored.':'Password for this Firebase account.',choices:[{id:'cancel',label:'Cancel'},{id:'go',label:create?'Create account':'Sign in',primary:true}]});
    if(pw.id!=='go'||!pw.value)return null;return {email:em.value.trim(),pw:pw.value};
  }
  async function enableCloud(){if(!NX.cloud.state().enabled)return await NX.cloud.enable();return true;}
  async function diagnostics(){try{const d=NX.cloud.diagnostics();NX.toast('Firebase diagnostics',(d.lastError||'no current error')+'\norigin '+d.origin+'\nonline '+d.online+'\nSDK '+d.loaded+'\n'+d.hint,'warn');}catch(e){NX.toast('Firebase diagnostics',e.message,'bad');}return false;}

  async function ensureSignIn(){
    const st=NX.cloud&&NX.cloud.state();
    if(st&&st.user)return true;
    const d=await NX.decide({title:'Sign in required',icon:'cloud',body:MSG,
      lines:[
        {text:'Real Firebase sign-in. No silent local or fake signed-in state.'},
        {text:'Add `'+location.hostname+'` to Firebase Console → Authentication → Settings → Authorized domains; current origin `'+location.origin+'`.',cls:'warn'},
        {text:'Enable Google and/or Email/Password in Firebase Console → Authentication → Sign-in method.',cls:'warn'}
      ],
      choices:[{id:'cancel',label:'Not now'},{id:'google',label:'Sign in with Google',primary:true},{id:'email',label:'Email sign-in'},{id:'signup',label:'Create email account'},{id:'diagnostics',label:'Run diagnostics'}]});
    try{
      if(d.id==='google'){
        if(!await enableCloud())return false;return await NX.cloud.signInGoogle();
      }
      if(d.id==='email'||d.id==='signup'){
        const create=d.id==='signup';const creds=await credentials(create);if(!creds)return false;if(!await enableCloud())return false;
        return create?await NX.cloud.signUpEmail(creds.email,creds.pw):await NX.cloud.signInEmail(creds.email,creds.pw);
      }
      if(d.id==='diagnostics')return await diagnostics();
    }catch(e){NX.toast('Sign in',e.message,'bad');return false;}
    return false;
  }
  function mode(){return NX.modes?NX.modes.current():'normal';}
  function blocked(appId,app){
    const m=mode();
    if(app.cat==='Education'&&m==='normal')return EDITION_MSG;
    if(app.cat==='Education'&&m==='developer')return EDITION_MSG;
    if(appId==='liveassistant'&&m!=='developer'&&m!=='teacher')return AI_MSG;
    return null;
  }
  const orig=NX.open;
  NX.open=async function(id){
    const app=NX.apps[id];if(!app)return orig(id);
    // Classroom Connection is the consent/join surface of the classroom
    // editions. It opens without a Google account so a student can see what
    // is restricted and request access; it stays local (no cloud call).
    const ed=document.documentElement.dataset.edition||'';
    if(id==='classroom'&&['student','teacher','education'].includes(ed))return orig(id);
    const why=blocked(id,app);
    if(why){NX.toast('Restricted',why,'warn');
      NX.mascot?.say('Restricted',why,{kind:'warn',duration:6000});return;}
    const ok=await ensureSignIn();
    if(!ok){NX.toast('Access',MSG,'warn');return;}
    return orig(id);
  };
  NX.access={MSG,EDITION_MSG,AI_MSG,ensureSignIn,blocked};
})();
