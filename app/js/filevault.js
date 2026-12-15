/* ============================================================
 * NexHigh FileVault — REAL file encryption (AES-256-GCM + PBKDF2)
 * Encrypts any VFS file into a tamper-evident .nxenc container.
 * HONEST: real crypto; security depends on your passphrase.
 * ============================================================ */
(() => {
  const enc=new TextEncoder(), dec=new TextDecoder();
  const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
  const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const MAGIC='NXFILE1';

  async function key(pass,salt,iter){
    iter=Number(iter)||210000;   // JSON may carry this as a string — WebCrypto requires a number
    const base=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',salt:unb64(salt),iterations:iter,hash:'SHA-256'},
      base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  }
  async function encrypt(content,pass){
    const iter=210000, salt=b64(crypto.getRandomValues(new Uint8Array(16))),
      iv=crypto.getRandomValues(new Uint8Array(12));
    const k=await key(pass,salt,iter);
    const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,enc.encode(content));
    return JSON.stringify({magic:MAGIC,kdf:{salt,iter},iv:b64(iv),data:b64(ct)},null,2);
  }
  async function decrypt(container,pass){
    let j; try{ j=JSON.parse(typeof container==='string'?container.trim():container); }
    catch(e){ throw new Error('not a .nxenc container'); }
    if(j.magic!==MAGIC) throw new Error('magic mismatch — not a NexHigh encrypted file');
    const k=await key(pass,j.kdf.salt,j.kdf.iterations);
    try{
      const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(j.iv)},k,unb64(j.data));
      return dec.decode(pt);
    }catch(e){ throw new Error('decryption failed — wrong passphrase or tampered data (GCM auth)'); }
  }

  NX.filevault={encrypt,decrypt,MAGIC};
  NX.cmds=NX.cmds||{};
  NX.cmds.enc={name:'enc',desc:'encrypt/decrypt a VFS file (AES-256-GCM)',usage:'<file> <pass> [out]',r:async(io,a)=>{
    const file=a&&a[0], pass=a&&a[1], out=a&&a[2];
    if(!file||!pass){io.err('enc: usage enc <file> <pass> [out]');return;}
    const node=NX.FS.resolve(file,'/');
    if(!node||node.t!=='f'){io.err('enc: no such file: '+file);return;}
    const container=await encrypt(node.c,pass);
    const dest=out||file+'.nxenc';
    const r=NX.FS.writeFile(dest,container,'/');
    if(r.err){io.err('enc: '+r.err);return;}
    io.ok('encrypted → '+dest+' ('+container.length+' bytes)');
    io.dim('honest: AES-256-GCM with PBKDF2 210k. Keep your passphrase safe — there is no recovery.');
  }};
  NX.cmds.dec={name:'dec',desc:'decrypt a .nxenc file',usage:'<file> <pass> [out]',r:async(io,a)=>{
    const file=a&&a[0],pass=a&&a[1],out=a&&a[2];
    if(!file||!pass){io.err('dec: usage dec <file> <pass> [out]');return;}
    const node=NX.FS.resolve(file,'/');
    if(!node||node.t!=='f'){io.err('dec: no such file: '+file);return;}
    try{
      const plain=await decrypt(node.c,pass);
      const dest=out||file.replace(/\.nxenc$/,'.dec');
      const r=NX.FS.writeFile(dest,plain,'/');
      if(r.err){io.err('dec: '+r.err);return;}
      io.ok('decrypted → '+dest+' ('+plain.length+' bytes)');
    }catch(e){io.err('dec: '+e.message);}
  }};
})();