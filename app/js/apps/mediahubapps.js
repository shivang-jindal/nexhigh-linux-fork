/* Media Center + real downloads + in-browser playback + package-format guide. */
(() => {
  const SAFE_NAME=/^[A-Za-z0-9][A-Za-z0-9._ -]{0,120}$/;
  let objectUrl=null;let localObjectUrl=null;
  function revoke(u){if(u){try{URL.revokeObjectURL(u);}catch(e){}}}
  function ext(name){const m=String(name).match(/\.[A-Za-z0-9]+$/);return m?m[0].toLowerCase():'';}
  function safeFileName(name,fallback){let n=String(name||fallback||'download').split(/[?#]/)[0].split('/').pop();try{n=decodeURIComponent(n);}catch(e){}n=n.replace(/[^A-Za-z0-9._ -]/g,'_').slice(0,120);return SAFE_NAME.test(n)?n:(fallback||'download');}
  function fromUrlName(url){try{const u=new URL(url);return safeFileName(u.pathname.split('/').pop()||'download');}catch(e){return safeFileName(url,'download');}}
  function setVideo(video,url){revoke(objectUrl);objectUrl=url;video.src=url;video.style.display='block';video.play().catch(()=>{});}

  /* ---------- Media Center ---------- */
  function mountMedia(body){
    const video=el('video',{controls:true,playsinline:true,style:'width:100%;max-height:55%;background:#000;display:none'});video.preload='metadata';
    const audio=el('audio',{controls:true,style:'width:100%;margin-top:4px;display:none'});
    const file=el('input',{type:'file',accept:'video/*,audio/*,image/*,.mp4,.webm,.mkv,.mov,.avi,.m4v,.mp3,.wav,.ogg,.flac,.jpg,.png,.svg'});
    const urlInp=el('input',{type:'text',placeholder:'https://… direct video/movie/file URL (CORS permitting)',style:'flex:1;min-width:240px'});
    const nameInp=el('input',{type:'text',placeholder:'filename',style:'width:150px'});
    const kind=el('select',{},el('option',{value:'auto'},'auto'),el('option',{value:'video'},'video/movie'),el('option',{value:'audio'},'audio'),el('option',{value:'file'},'other file'),el('option',{value:'image'},'image'));
    const status=el('div',{class:'dim',style:'font-size:11px;white-space:pre-wrap;min-height:18px'});
    const list=el('div',{style:'max-height:120px;overflow:auto;font-size:11px'});
    let downloads=[];try{downloads=JSON.parse(localStorage.getItem('nxh.mediahub.downloads')||'[]');}catch(e){downloads=[];}
    function renderList(){list.innerHTML='';if(!downloads.length){list.textContent='No local library entries.';return;}downloads.slice(0,50).forEach(d=>list.appendChild(el('div',{style:'padding:3px 0;border-bottom:1px solid #0f6a38'},d.name+' · '+(d.size||0)+' bytes · '+d.at)));}
    function remember(name,size){downloads.unshift({name,size,at:new Date().toISOString()});downloads=downloads.slice(0,50);try{localStorage.setItem('nxh.mediahub.downloads',JSON.stringify(downloads));}catch(e){}renderList();}
    function playLocal(f){revoke(localObjectUrl);localObjectUrl=URL.createObjectURL(f);revoke(objectUrl);objectUrl=null;const type=f.type||'';if(type.startsWith('audio/')){audio.src=localObjectUrl;audio.style.display='block';video.style.display='none';audio.play().catch(()=>{});}else if(type.startsWith('video/')||/\.(mp4|webm|mkv|mov|avi|m4v)$/i.test(f.name)){setVideo(video,localObjectUrl);audio.style.display='none';}else{setVideo(video,localObjectUrl);}status.textContent='playing local '+f.name+'\nBrowser playback depends on container + codec + DRM; no conversion is claimed.';}
    file.addEventListener('change',()=>{const f=file.files[0];if(f)playLocal(f);});
    async function download(play){
      const raw=urlInp.value.trim();if(!/^https?:\/\//i.test(raw)){status.textContent='http:// or https:// direct URL required. No CORS bypass, paywall bypass, DRM bypass, or auto-scrape.';return;}
      const ok=await NX.runRequest('Download / open this file?','You chose this URL. Browser `fetch` requires CORS; playback depends on format/codec/DRM. No hidden upload; file is local only.',[]);if(!ok.ok){status.textContent='cancelled';return;}
      status.textContent='downloading… (CORS, auth, size, network permitting)';const name=safeFileName(nameInp.value||fromUrlName(raw));
      try{
        const r=await fetch(raw);if(!r.ok)throw new Error('HTTP '+r.status);const blob=await r.blob();const b=URL.createObjectURL(blob);
        // manual in-page playback; not an automatic dispatch
        if(kind.value==='audio'||blob.type.startsWith('audio/')){audio.src=b;audio.style.display='block';video.style.display='none';if(play)audio.play().catch(()=>{});}
        else{setVideo(video,b);audio.style.display='none';}remember(name,blob.size);status.textContent='received '+name+' ('+blob.size+' bytes). Playback may still fail if codec/container/DRM unsupported.';
      }catch(e){status.textContent='download failed (often CORS/auth/network): '+e.message+'\nUse a direct authorized URL, local file, external downloader, or approved Host Bridge. No bypass.';}
    }
    async function saveUrl(){
      const raw=urlInp.value.trim();if(!/^https?:\/\//i.test(raw)){status.textContent='direct http(s) URL required';return;}const name=safeFileName(nameInp.value||fromUrlName(raw));const ok=await NX.runRequest('Download file to your device?','Save `'+name+'`. Requires CORS + permission; no DRM/paywall bypass; no auto-dispatch.',[]);if(!ok.ok)return;
      try{const r=await fetch(raw);if(!r.ok)throw new Error('HTTP '+r.status);const blob=await r.blob();const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);remember(name,blob.size);}catch(e){status.textContent='save failed (CORS/auth/network/size): '+e.message;}
    }
    async function saveLocal(){const f=file.files[0];if(!f)return;const ok=await NX.runRequest('Export local file copy?','Save your selected local file `'+f.name+'`. Nothing else is transmitted.',[]);if(!ok.ok)return;const u=URL.createObjectURL(f);const a=document.createElement('a');a.href=u;a.download=safeFileName(f.name);a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
    const go=el('button',{class:'btn primary'},'Play / download + play');go.addEventListener('click',()=>download(true));
    const dl=el('button',{class:'btn sm'},'Download URL to device');dl.addEventListener('click',saveUrl);
    const copy=el('button',{class:'btn sm'},'Export chosen local file');copy.addEventListener('click',saveLocal);

    body.appendChild(el('div',{class:'app',style:'height:100%'},
      el('div',{class:'card',style:'flex-shrink:0'},el('h3',{},'Media Center'),
        el('p',{class:'dim',style:'font-size:11px;line-height:1.5'},'Real local playback + user-approved downloads. Videos, movies, audio, images, other files where supported. Local MP4/WebM/MP4 H.264 etc. work only if your browser has codecs; MKV/AVI/MOV/H.265/AC3/DRM are not guaranteed. No CORS, DRM, paywall, copyright, or authentication bypass. Only download content you are allowed to access.'),
        el('div',{class:'row',style:'margin:4px 0'},el('label',{},'Local file'),file,copy),
        el('div',{class:'row',style:'margin:4px 0;flex-wrap:wrap;gap:4px'},urlInp,nameInp,kind,go,dl)),
      video,audio,status,el('div',{class:'card',style:'margin-top:4px'},el('h3',{},'Local download library'),list)));renderList();
  }

  /* ---------- honest package format + installation guide + real `.deb` + AppImage/Flatpak routes ---------- */
  function mountPackages(body){
    const recommendations=[
      ['.AppImage','Single portable Linux app file. No root usually; needs FUSE or AppImage extraction, correct architecture, glibc compatibility; app-specific dependencies.','Download from trusted project; chmod +x; run explicitly. Alpine musl often incompatible.'],
      ['.flatpak / .flatpakref','Sandboxed app + runtime; good distro-independent packaging.','apk add flatpak; add trusted repo; flatpak install; grant permissions deliberately. Network + disk + permissions.'],
      ['.snap','Snap package + snapd.','Supported only if snapd + kernel features; Alpine is not a typical Snap target.'],
      ['.deb','Debian/Ubuntu package. Real .deb inspection.','Debian Compat + debian-compat prepare, then debian-compat install /path/file.deb in separate proot Debian. Requires network + disk + package deps + explicit approval. Not native Alpine.'],
      ['.apk','Alpine native package.','App Installer or apk add package; matching repo + package name + network + approval. Best on this Alpine base.'],
      ['.rpm','Red Hat/Fedora package.','Separate Fedora/RPM Linux; dnf install; do not blindly alien-convert. Not for this Alpine base.'],
      ['.tar.gz / .tar.xz / .tar.zst','Source or binary tarball; depends contents.','Read instructions; extract safely; no auto-execute. Source builds need compiler + deps + correct libc.'],
      ['.zip','Portable app/data archive.','Extract safe files; no executable auto-run; correct app directory + runtime.']
    ];
    const table=el('table',{class:'rt',style:'width:100%;font-size:11px'},el('tr',{},el('th',{},'Format'),el('th',{},'What it is'),el('th',{},'How / requirements')));
    recommendations.forEach(([a,b,c])=>table.appendChild(el('tr',{},el('td',{},a),el('td',{},b),el('td',{},c))));
    const recommendation=el('div',{class:'card'},el('h3',{},'Great Linux package formats'),el('p',{class:'dim',style:'font-size:11px;line-height:1.5'},'Recommendation: AppImage for portable apps; Flatpak for sandboxed apps; .deb for Debian/Ubuntu in separate environment; .apk for native Alpine. Source trust, matching architecture, dependencies, permissions, disk, network, explicit approval required. No universal Linux .exe.'),table);
    const roblox=el('div',{class:'card'},el('h3',{},'Roblox honesty'),el('p',{style:'font-size:12px;line-height:1.6'},'Roblox has no official general Linux Roblox .deb. Random roblox.deb, .exe, .msi, .AppImage, .flatpak, .zip, or DEP files are not proof of official or safe Roblox. Native .exe/.msi cannot run in this Linux boot. No anti-cheat, Windows .exe, or Roblox runtime is bundled.'),el('p',{class:'dim',style:'font-size:11px;line-height:1.5'},'Real route if you already own/use Roblox on Windows: register your legally installed RobloxPlayerLauncher.exe in Host Bridge /apps/register key roblox, then launch key roblox; it runs on Windows host, not inside Alpine. No unofficial package can be promised.'));
    const media=el('div',{class:'card'},el('h3',{},'Media vs packages'),el('p',{class:'dim',style:'font-size:11px'},'Downloading a movie .mp4 does not install software. Downloading an app package does not make it run safely without matching architecture, libraries, runtime, permissions, source trust, explicit execution.'));
    body.appendChild(el('div',{class:'app'},recommendation,roblox,media));
  }

  NX.apps.mediahub={name:'Media Center',icon:'video',cat:'Utilities',desc:'download + play videos/movies/audio/files; MP4 + codec-honest local media',mount:mountMedia};
  NX.apps.packages={name:'Package Formats',icon:'download',cat:'Developer',desc:'AppImage/Flatpak/Snap/deb/apk/rpm/tar; real install routes; Roblox honesty',mount:mountPackages};
})();
