/* Distro Downloader UI. */
(() => {
  const D=NX.distro;
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  function mount(body){
    const dest=el('input',{type:'text',value:'/home/ubuntu-24.04-desktop-amd64.iso',style:'flex:1'});
    const out=el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;word-break:break-all;max-height:240px;overflow:auto;background:#000;padding:8px;border:1px solid #0f6a38;color:#00ff66'});
    const kinfo=el('div',{class:'dim',style:'font-size:11px'});
    D.kernelInfo().then(k=>{kinfo.textContent=k.live?('Booted kernel: '+k.kernel):'Not on live USB — kernel info unavailable.';});
    const list=el('div',{});
    D.CATALOG.forEach(e=>{
      const url=el('div',{class:'mono',style:'font-size:10px;word-break:break-all;color:#2f9e5c'},esc(e.url));
      list.appendChild(el('div',{class:'card',style:'margin-bottom:6px'},
        el('div',{class:'row'},el('b',{},e.name),el('div',{class:'spacer'}),el('span',{class:'tag'},e.size)),
        el('div',{class:'dim',style:'font-size:11px'},esc(e.note)),url,
        el('div',{class:'row',style:'margin-top:6px'},
          el('button',{class:'btn sm primary',onclick:async()=>{
            out.textContent='requesting approval to download '+e.name+'…';
            try{const r=await D.linuxDownload(e,dest.value);
              out.textContent=r.ok?('downloaded to '+dest.value+'\n'+String(r.stdout||'').slice(0,2000)):(r.error||'cancelled');}
            catch(err){out.textContent=err.message;}
          }},'Download on Linux'),
          el('button',{class:'btn sm',onclick:async()=>{
            out.textContent='starting browser stream…';
            try{const r=await D.browserDownload(e);out.textContent=r.status||'started';}
            catch(err){out.textContent=err.message;}
          }},'Browser stream'))));
    });
    const verify=el('button',{class:'btn sm'},'Verify file with sha256sum');
    verify.addEventListener('click',async()=>{
      out.textContent='verifying…';
      try{const r=await D.linuxVerify(dest.value);
        out.textContent=r.ok?String(r.stdout||'(no output)').slice(0,2000):(r.error||'cancelled');}
      catch(e){out.textContent=e.message;}
    });
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{html:'Distro & Kernel Downloader'}),
        el('div',{class:'warn',style:'font-size:11px;line-height:1.6;margin:5px 0'},
          'Real downloads from official mirrors. On the booted Linux these run through approved wget/sha256sum — multi-GB ISOs stream straight to disk. In the browser, CORS and memory limit large files. Nothing is installed or booted automatically.'),
        kinfo,el('div',{style:'height:7px'}),el('div',{class:'row'},el('label',{},'destination'),dest,verify)),list,out));
  }
  NX.apps.distrodownloader={name:'Distro Downloader',icon:'download',cat:'Developer',desc:'download real Linux/Ubuntu ISOs and kernel source',mount};
})();
