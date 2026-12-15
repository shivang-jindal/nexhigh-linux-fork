/* ============================================================
 * APP: JWT Studio — REAL HS256 sign/verify via WebCrypto HMAC
 * Also decodes any JWS (inspection only) with claim time context.
 * ============================================================ */
(() => {
  const enc=new TextEncoder();
  const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const unb64u = s => Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((s.length+3)%4)), c=>c.charCodeAt(0));
  const jsonB64u = o => b64u(enc.encode(JSON.stringify(o)));

  function mountJwt(body){
    const header=el('textarea',{rows:3,style:'font-family:var(--mono)'});
    header.value=JSON.stringify({alg:'HS256',typ:'JWT'},null,2);
    const payload=el('textarea',{rows:6,style:'font-family:var(--mono)'});
    payload.value=JSON.stringify({sub:'1234567890',name:'NexHigh Operator',iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+3600},null,2);
    const secret=el('input',{type:'text',value:'my-256-bit-secret'});
    const sign=el('button',{class:'btn primary'},'✍ Sign HS256');
    const token=el('textarea',{rows:4,readonly:true,style:'font-family:var(--mono);word-break:break-all'});
    const verifyBtn=el('button',{class:'btn sm'},'✔ Verify token');
    const result=el('div',{class:'tag'},'—');
    const inspect=el('input',{type:'text',placeholder:'paste a JWT to inspect'});
    const inspectBtn=el('button',{class:'btn sm'},'🔍 Inspect');
    const detail=el('div',{});
    const err=el('div',{class:'err'});

    async function signToken(){
      err.textContent='';
      try{
        let h,p;
        try{ h=JSON.parse(header.value); p=JSON.parse(payload.value); }
        catch(e){ err.textContent='header/payload must be valid JSON'; return; }
        if(h.alg!=='HS256'){ err.textContent='this signer supports HS256 only (set alg to HS256)'; return; }
        const key=await crypto.subtle.importKey('raw',enc.encode(secret.value),{name:'HMAC',hash:'SHA-256'},false,['sign']);
        const data=jsonB64u(h)+'.'+jsonB64u(p);
        const sig=await crypto.subtle.sign('HMAC',key,enc.encode(data));
        token.value=data+'.'+b64u(sig);
        inspect.value=token.value;
        result.textContent='signed'; result.className='tag ok';
      }catch(e){ err.textContent='sign failed: '+e.message; }
    }
    async function verifyToken(){
      err.textContent='';
      try{
        const t=(inspect.value||token.value).trim();
        const parts=t.split('.'); if(parts.length!==3) throw new Error('not a 3-part JWS');
        const h=JSON.parse(new TextDecoder().decode(unb64u(parts[0])));
        if(h.alg!=='HS256'){ err.textContent='verification supports HS256 only'; return; }
        const key=await crypto.subtle.importKey('raw',enc.encode(secret.value),{name:'HMAC',hash:'SHA-256'},false,['verify']);
        const sig=unb64u(parts[2]);
        const ok=await crypto.subtle.verify('HMAC',key,sig,enc.encode(parts[0]+'.'+parts[1]));
        result.textContent=ok?'✔ SIGNATURE VALID':'✘ SIGNATURE INVALID';
        result.className='tag '+(ok?'ok':'bad');
      }catch(e){ err.textContent='verify failed: '+e.message; result.textContent='—'; }
    }
    function inspectToken(){
      err.textContent=''; detail.innerHTML='';
      try{
        const t=inspect.value.trim(); const parts=t.split('.');
        if(parts.length!==3) throw new Error('not a 3-part JWS');
        const dec=s=>JSON.parse(new TextDecoder().decode(unb64u(s)));
        const h=dec(parts[0]), p=dec(parts[1]);
        detail.appendChild(el('div',{class:'card'},el('h3',{html:'Header'}),el('pre',{class:'mono',style:'font-size:12px;white-space:pre-wrap'},JSON.stringify(h,null,2))));
        const pc=el('div',{class:'card'},el('h3',{html:'Payload'}));
        pc.appendChild(el('pre',{class:'mono',style:'font-size:12px;white-space:pre-wrap'},JSON.stringify(p,null,2)));
        const now=Math.floor(Date.now()/1000);
        ['exp','iat','nbf'].forEach(function(k){
          if(typeof p[k]==='number'){
            const rel=p[k]-now;
            const txt=(rel>0?'in ':'')+Math.abs(rel)+'s '+(rel>0?'future':'ago');
            const cls=k==='exp'&&rel<0?'bad':'dim';
            pc.appendChild(el('div',{class:cls,style:'font-size:11px'},k+': '+new Date(p[k]*1000).toLocaleString()+' ('+txt+')'));
          }
        });
        if(h.alg==='none') pc.appendChild(el('div',{class:'err'},'alg:none — unsigned token (forgery risk)'));
        detail.appendChild(pc);
      }catch(e){ err.textContent='inspect failed: '+e.message; }
    }
    sign.addEventListener('click',signToken);
    verifyBtn.addEventListener('click',verifyToken);
    inspectBtn.addEventListener('click',inspectToken);

    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{html:'🎫 JWT Studio'}),
        el('div',{class:'dim',style:'font-size:11px;line-height:1.6;margin:6px 0'},
          'REAL HS256 signing and verification using WebCrypto HMAC-SHA256 — no library, no server. Decode any JWS for inspection with exp/iat/nbf shown in relative time. Honest: inspection does not verify signatures; use Verify with the correct secret.'),
        el('div',{class:'grid2'},
          el('div',{},el('label',{},'header JSON'),header),
          el('div',{},el('label',{},'payload JSON'),payload)),
        el('div',{style:'margin-top:8px'},el('label',{},'HMAC secret'),secret,sign)),
      el('div',{class:'card'},el('div',{class:'row'},el('b',{},'Token'),el('div',{class:'spacer'}),
        el('button',{class:'btn sm',onclick:()=>navigator.clipboard?.writeText(token.value).then(()=>NX.toast('JWT','copied','ok'))},'⧉ Copy')),token),
      el('div',{class:'card'},el('div',{class:'row'},inspect,verifyBtn,inspectBtn,result),err,detail)));
  }
  NX.apps.jwtstudio = { name:'JWT Studio', icon:'🎫', cat:'Crypto',
    desc:'real HS256 JWT sign/verify + inspect', mount:mountJwt };
})();
