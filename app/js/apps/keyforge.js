/* ============================================================
 * APP: KeyForge — REAL asymmetric key generation & signatures
 * Native WebCrypto: RSA-2048/4096, ECDSA P-256/P-384.
 * Generate, export PEM (SPKI/PKCS8), sign, verify, fingerprint.
 * ============================================================ */
(() => {
  const enc = new TextEncoder();
  const b64 = ab => btoa(String.fromCharCode(...new Uint8Array(ab)));
  const unb64 = s => Uint8Array.from(atob(s.replace(/\s+/g,'')), c=>c.charCodeAt(0));
  const pem = (b, label) => '-----BEGIN '+label+'-----\n'+(b.match(/.{1,64}/g)||[]).join('\n')+'\n-----END '+label+'-----\n';
  const hex = ab => [...new Uint8Array(ab)].map(x=>x.toString(16).padStart(2,'0')).join('');

  function mountKeyForge(body){
    let kp=null, algName='', spkiDer=null;
    const algo = el('select',
      el('option',{value:'rsa2048'},'RSA-2048 (RSASSA-PKCS1-v1_5, SHA-256)'),
      el('option',{value:'rsa4096'},'RSA-4096 (RSASSA-PKCS1-v1_5, SHA-256)'),
      el('option',{value:'ec256'},'ECDSA P-256 (SHA-256)'),
      el('option',{value:'ec384'},'ECDSA P-384 (SHA-384)'));
    const gen = el('button',{class:'btn primary'},'⚿ Generate keypair');
    const status = el('span',{class:'tag'},'no key');
    const err = el('div',{class:'err'});
    const pub = el('textarea',{rows:5, readonly:true, placeholder:'public key (SPKI PEM)'});
    const priv = el('textarea',{rows:5, readonly:true, placeholder:'private key (PKCS8 PEM)'});
    const fp = el('div',{class:'mono dim',style:'font-size:11px;word-break:break-all'});
    const msg = el('textarea',{rows:3, placeholder:'message to sign'}); msg.value='nexhigh test message';
    const signBtn = el('button',{class:'btn sm'},'✍ Sign');
    const sigBox = el('textarea',{rows:4, readonly:true, placeholder:'signature (base64)'});
    const verifyBtn = el('button',{class:'btn sm'},'✔ Verify');
    const verResult = el('div',{class:'tag'});
    const sigInput = el('textarea',{rows:3, placeholder:'paste signature to verify'});

    async function generate(){
      err.textContent=''; status.textContent='generating…';
      try{
        const a=algo.value;
        if(a==='rsa2048'||a==='rsa4096'){
          algName='RSASSA-PKCS1-v1_5';
          kp = await crypto.subtle.generateKey(
            {name:algName, modulusLength:a==='rsa2048'?2048:4096,
             publicExponent:new Uint8Array([1,0,1]), hash:'SHA-256'}, true, ['sign','verify']);
        } else {
          algName='ECDSA';
          kp = await crypto.subtle.generateKey(
            {name:'ECDSA', namedCurve:a==='ec256'?'P-256':'P-384'}, true, ['sign','verify']);
        }
        spkiDer = await crypto.subtle.exportKey('spki', kp.publicKey);
        const pkcs8 = await crypto.subtle.exportKey('pkcs8', kp.privateKey);
        pub.value = pem(b64(spkiDer),'PUBLIC KEY');
        priv.value = pem(b64(pkcs8),'PRIVATE KEY');
        const digest = await crypto.subtle.digest('SHA-256', spkiDer);
        fp.textContent = 'SHA-256 fingerprint: '+hex(digest).toUpperCase().replace(/(..)/g,'$1:').slice(0,-1);
        status.textContent='key ready'; status.className='tag ok';
        sigBox.value=''; verResult.textContent='—';
        NX.toast('KeyForge','keypair generated ('+algo.options[algo.selectedIndex].text+')','ok');
      }catch(e){ err.textContent='generation failed: '+e.message; status.textContent='no key'; }
    }
    gen.addEventListener('click', generate);

    function signAlg(){
      return algName==='ECDSA'
        ? {name:'ECDSA', hash: algo.value==='ec384'?'SHA-384':'SHA-256'}
        : {name:'RSASSA-PKCS1-v1_5'};
    }
    signBtn.addEventListener('click', async ()=>{
      if(!kp){ err.textContent='generate a key first'; return; }
      err.textContent='';
      try{
        const sig = await crypto.subtle.sign(signAlg(), kp.privateKey, enc.encode(msg.value));
        sigBox.value = b64(sig); sigInput.value = sigBox.value;
        NX.toast('KeyForge','message signed','ok');
      }catch(e){ err.textContent='sign failed: '+e.message; }
    });
    verifyBtn.addEventListener('click', async ()=>{
      if(!kp || !spkiDer){ err.textContent='generate a key first'; return; }
      err.textContent='';
      try{
        const imports = algName==='ECDSA'
          ? {name:'ECDSA', namedCurve: algo.value==='ec384'?'P-384':'P-256'}
          : {name:'RSASSA-PKCS1-v1_5', hash:'SHA-256'};
        const pubKey = await crypto.subtle.importKey('spki', spkiDer, imports, true, ['verify']);
        const okSig = await crypto.subtle.verify(signAlg(), pubKey, unb64(sigInput.value), enc.encode(msg.value));
        verResult.textContent = okSig ? '✔ SIGNATURE VALID' : '✘ SIGNATURE INVALID';
        verResult.className = 'tag '+(okSig?'ok':'bad');
      }catch(e){ err.textContent='verify failed: '+e.message; verResult.textContent='—'; }
    });

    function copyArea(a){ navigator.clipboard?.writeText(a.value).then(()=>NX.toast('KeyForge','copied','ok')); }
    function dlArea(a,name){ NX.download(name,a.value); }

    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'}, el('div',{class:'row'},el('h3',{html:'⚿ KeyForge'}),el('div',{class:'spacer'}),status),
        el('div',{class:'dim',style:'font-size:11px;line-height:1.6;margin:6px 0'},
          'REAL asymmetric cryptography via WebCrypto — RSA-2048/4096 and ECDSA P-256/384 keys generated in your browser with crypto.getRandomValues. Private keys never leave this page. PEM export (SPKI/PKCS8), SHA-256 fingerprint, sign and verify. Honest: a browser-generated key is only as safe as the device it lives on.'),
        el('div',{class:'row'},el('div',{style:'width:340px'},algo),gen), err),
      el('div',{class:'card'}, el('b',{},'Public key (SPKI PEM)'),
        el('div',{class:'row',style:'margin:6px 0'},
          el('button',{class:'btn sm',onclick:()=>copyArea(pub)},'⧉ Copy'),
          el('button',{class:'btn sm',onclick:()=>dlArea(pub,'nexhigh-public.pem')},'⬇ Download')), pub, fp),
      el('div',{class:'card'}, el('b',{},'Private key (PKCS8 PEM) — keep secret'),
        el('div',{class:'row',style:'margin:6px 0'},
          el('button',{class:'btn sm',onclick:()=>copyArea(priv)},'⧉ Copy'),
          el('button',{class:'btn sm',onclick:()=>dlArea(priv,'nexhigh-private.pem')},'⬇ Download')), priv),
      el('div',{class:'card'}, el('h3',{html:'Sign & verify'}),
        el('label',{},'message'), msg,
        el('div',{class:'row',style:'margin:8px 0'},signBtn,verifyBtn,verResult),
        el('label',{},'signature'), sigBox,
        el('label',{},'verify this signature'), sigInput)));
  }
  NX.apps.keyforge = { name:'KeyForge', icon:'⚿', cat:'Crypto',
    desc:'real RSA/ECDSA keygen, PEM, sign/verify', mount:mountKeyForge };
})();
