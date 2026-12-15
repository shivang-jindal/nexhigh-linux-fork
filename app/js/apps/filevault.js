/* ============================================================
 * APP: FileVault — encrypt/decrypt VFS files with real AES-256-GCM
 * ============================================================ */
(() => {
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  function listFiles(){
    const out=[];
    try{
      const fs=NX.FS&&NX.FS.root;
      if(!fs)return out;
      (function walk(node,p){
        if(!node||!node.entries)return;
        Object.keys(node.entries).forEach(k=>{
          const c=node.entries[k],path=p+'/'+k;
          if(c&&c.t==='f')out.push(path);
          if(c&&c.t==='d')walk(c,path);
        });
      })(fs,'');
    }catch(e){}
    return out.sort().slice(0,300);
  }
  function mountFileVault(body){
    const files=listFiles();
    const sel=el('select',{},el('option',{value:''},'select a VFS file…'));
    files.forEach(f=>sel.appendChild(el('option',{value:f},f)));
    const pass=el('input',{type:'password',placeholder:'passphrase (min 8 chars)'});
    const outName=el('input',{type:'text',placeholder:'output name (optional)'});
    const encBtn=el('button',{class:'btn primary'},'🔒 Encrypt');
    const decBtn=el('button',{class:'btn'},'🔓 Decrypt');
    const msg=el('div',{class:'dim',style:'font-size:11px;min-height:18px'});
    const preview=el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;max-height:220px;overflow:auto'});

    async function run(mode){
      msg.textContent=''; preview.textContent='';
      const f=sel.value,p=pass.value;
      if(!f){msg.textContent='select a file first';return;}
      if(p.length<8){msg.textContent='passphrase must be at least 8 characters';return;}
      try{
        const node=NX.FS.resolve(f,'/');
        if(!node||node.t!=='f')throw new Error('file not found');
        if(mode==='enc'){
          const container=await NX.filevault.encrypt(node.c,p);
          const dest=outName.value||f+'.nxenc';
          const r=NX.FS.writeFile(dest,container,'/');
          if(r.err)throw new Error(r.err);
          msg.textContent='✅ Encrypted → '+dest;
          preview.textContent=container;
          NX.toast('FileVault','file encrypted','ok');
        } else {
          const plain=await NX.filevault.decrypt(node.c,p);
          const dest=outName.value||(f.endsWith('.nxenc')?f.slice(0,-6):f+'.dec');
          const r=NX.FS.writeFile(dest,plain,'/');
          if(r.err)throw new Error(r.err);
          msg.textContent='✅ Decrypted → '+dest+' ('+plain.length+' bytes)';
          preview.textContent=plain;
          NX.toast('FileVault','file decrypted','ok');
        }
      }catch(e){ msg.textContent='❌ '+e.message; msg.className='err'; }
    }
    encBtn.addEventListener('click',()=>run('enc'));
    decBtn.addEventListener('click',()=>run('dec'));

    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{html:'🔐 FileVault'}),
        el('div',{class:'dim',style:'font-size:11px;line-height:1.6;margin:6px 0'},
          'Real AES-256-GCM file encryption with PBKDF2-SHA256 (210,000 iterations), a fresh random salt and IV per file, and GCM authentication (tampering is detected). Files are written to your virtual filesystem. HONEST: security depends entirely on your passphrase — there is no recovery if you forget it.'),
        el('div',{class:'row',style:'margin-top:8px'},sel),
        el('div',{class:'row',style:'margin-top:8px'},pass,outName),
        el('div',{class:'row',style:'margin-top:8px'},encBtn,decBtn),msg),
      el('div',{class:'card'},el('b',{},'Container / plaintext preview'),preview)));
  }
  NX.apps.filevault={name:'FileVault',icon:'🔐',cat:'Crypto',desc:'real AES-256-GCM file encryption',mount:mountFileVault};
})();