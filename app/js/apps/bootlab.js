/* ============================================================
 * APPS: BootLab — a v86 PC-emulator bench inside the OS
 *   REAL·v86  : boots actual 32-bit BIOS-bootable images
 *               (embedded NexHigh kernel floppy, downloaded
 *               KolibriOS / FreeDOS floppies, any local .img/.iso)
 *   SIMULATED : macOS/OpenCore, Windows BootMgr, GRUB2, LILO,
 *               rEFInd screens — honest walk-throughs only; the
 *               browser physically cannot run those boot chains.
 * ============================================================ */
(() => {

/* ---------- plumbing ---------- */
function b64buf(s){ const bin = atob(s); const u = new Uint8Array(bin.length);
  for (let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i); return u.buffer; }

function loadScriptOnce(src, flag){
  return new Promise((res, rej) => {
    if (flag && window[flag]) return res();
    const old = document.querySelector('script[data-nx-lab="'+(flag||src)+'"]');
    const s = old || el('script',{src, 'data-nx-lab': flag||src});
    s.onerror = () => rej(new Error('script load failed: '+src));
    s.onload  = () => { if (flag && !window[flag]) return rej(new Error(src+' loaded but '+flag+' missing')); res(); };
    if (!old) document.head.appendChild(s);
  });
}
async function ensureV86(setStatus){
  if (window.V86) return;
  setStatus('loading v86 engine (kernel/libv86.js)…');
  await loadScriptOnce('kernel/libv86.js', 'V86');
  if (!window.V86) throw new Error('v86 engine failed to load');
}
async function ensureBios(setStatus){
  if (!window.NX_LOCAL_BOOT){
    setStatus('loading embedded boot assets (kernel/local-bootdata.js)…');
    try { await loadScriptOnce('kernel/local-bootdata.js', 'NX_LOCAL_BOOT'); } catch(e){}
  }
  if (window.NX_LOCAL_BOOT)
    return { bios:{buffer:b64buf(window.NX_LOCAL_BOOT.bios)}, vga:{buffer:b64buf(window.NX_LOCAL_BOOT.vga)} };
  // served-context fallback (flashable ISO kiosk — those files exist in the overlay)
  return { bios:{url:'kernel/bios/seabios.bin'}, vga:{url:'kernel/bios/vgabios.bin'} };
}

/* ---------- mini real ZIP reader (store + deflate-raw) ---------- */
async function zipExtract(bytes, nameSuffix){
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  let eocd = -1;
  for (let i = u8.length-22; i >= Math.max(0, u8.length-66000); i--)
    if (u8[i]===0x50 && u8[i+1]===0x4b && u8[i+2]===0x05 && u8[i+3]===0x06){ eocd=i; break; }
  if (eocd < 0) throw new Error('zip: end-of-central-directory not found');
  const n = dv.getUint16(eocd+10, true);
  let p = dv.getUint32(eocd+16, true);
  for (let i=0; i<n; i++){
    if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('zip: bad central header @'+p);
    const method   = dv.getUint16(p+10, true);
    const csize    = dv.getUint32(p+20, true);
    const nameLen  = dv.getUint16(p+28, true);
    const extraLen = dv.getUint16(p+30, true);
    const cmtLen   = dv.getUint16(p+32, true);
    const lho      = dv.getUint32(p+42, true);
    const name = new TextDecoder().decode(u8.subarray(p+46, p+46+nameLen));
    if (name.endsWith(nameSuffix)){
      const lnLen   = dv.getUint16(lho+26, true);
      const lxLen   = dv.getUint16(lho+28, true);
      const dataOff = lho + 30 + lnLen + lxLen;
      const comp = u8.subarray(dataOff, dataOff+csize);
      if (method === 0) return comp.slice();
      if (method === 8){
        const ds = new DecompressionStream('deflate-raw');
        return new Uint8Array(await new Response(new Blob([comp]).stream().pipeThrough(ds)).arrayBuffer());
      }
      throw new Error('zip: unsupported compression method '+method+' for '+name);
    }
    p += 46 + nameLen + extraLen + cmtLen;
  }
  throw new Error('zip: entry not found: '+nameSuffix);
}

async function sha256hex(buf){
  const d = await crypto.subtle.digest('SHA-256', buf instanceof ArrayBuffer ? new Uint8Array(buf) : buf);
  return [...new Uint8Array(d)].map(b=>b.toString(16).padStart(2,'0')).join('');
}

/* ---------- streaming download (direct → CORS-proxy fallback), progress-aware ---------- */
const NX_DL_PROXIES = [
  u => u,
  u => 'https://corsproxy.io/?url=' + encodeURIComponent(u),
  u => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u),
  u => 'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(u)
];
async function downloadBytes(url, onProg){
  let lastErr;
  for (const mk of NX_DL_PROXIES){
    try{
      const r = await fetch(mk(url), {signal: AbortSignal.timeout(180000)});
      if (!r.ok) throw new Error('HTTP '+r.status);
      const total = +(r.headers.get('content-length')||0);
      if (!r.body){
        const u8 = new Uint8Array(await r.arrayBuffer());
        onProg && onProg(u8.length, u8.length);
        return u8;
      }
      const rd = r.body.getReader(), chunks = [];
      let got = 0;
      for(;;){
        const {done, value} = await rd.read();
        if (done) break;
        chunks.push(value); got += value.length;
        onProg && onProg(got, total);
      }
      const out = new Uint8Array(got);
      let o=0; for (const c of chunks){ out.set(c,o); o+=c.length; }
      return out;
    }catch(e){ lastErr=e; }
  }
  throw lastErr || new Error('download failed');
}

/* ---------- guest catalog (real, pinned by SHA-256) ---------- */
const GUESTS = {
  kolibri: {
    label:'KolibriOS 0.7.7 · 1.44 MB floppy',
    url:'https://builds.kolibrios.org/ci/0.7.7.0-9254-g62b2b72c/en_US/kolibrios-0.7.7.0-9254-g62b2b72c-en_US.img',
    sha256:'9e749e88eefa13f09dcce95553ce77495d182399ee4113559444b5e76a127f1a',
    mem:64,
    note:'A complete GUI OS written nearly 100% in FASM assembler — desktop, games, dev tools, fitting in ~1.4 MB. Source: kolibrios.org/en/download (checksums published there).',
  },
  freedos: {
    label:'FreeDOS 1.4 · boot floppy extracted in-browser from FD14-FloppyEdition.zip',
    url:'https://download.freedos.org/1.4/FD14-FloppyEdition.zip',
    sha256:'552f7cbb0625960c050a3e682a4d2121cc2ffdfa9dc9d592ccd49edf179333dc',
    extract:'144m/x86BOOT.img',
    mem:64,
    note:'Official FreeDOS 1.4 floppy edition (23.6 MB zip, freedos.org/download). A real ZIP parser + deflate runs on the bytes; the extracted boot floppy must match its pinned SHA-256.',
  },
};

/* ---------- one-machine-at-a-time boot bench ---------- */
function makeBench(body){
  const screenWrap = el('div',{class:'lab-screen'});
  const screen = document.createElement('div');   // v86 fills this with rows itself; must stay EMPTY
  screenWrap.appendChild(screen);
  screenWrap.appendChild(el('div',{class:'lab-crt'}));   // scanline overlay (pointer-events none)
  const status = el('div',{class:'lab-status dim'},'idle');
  const keys = el('div',{class:'lab-keys'});
  body.appendChild(el('div',{class:'card'}, screenWrap, status, keys));
  let machine = null, sim = null, logName = 'image';

  const setStatus = h => { status.innerHTML = h; };
  const setKeys = list => { keys.innerHTML=''; for (const [label, fn] of list) keys.appendChild(el('button',{class:'btn', onclick:fn}, label)); };
  function halt(){
    try { machine && machine.destroy && machine.destroy(); } catch(e){}
    machine = null;
    if (sim){ sim.cancel = true; sim = null; }
    screen.innerHTML='';
    setKeys([]);
  }
  /* real export: dump the emulated VGA text screen to a file */
  function exportBootLog(){
    if (sim){                                    // simulated screens export too
      const pre = screen.querySelector('.lab-sim');
      if (pre){ NX.download('bootlab-'+logName+'.txt', pre.textContent, 'text/plain');
        NX.toast('BootLab','simulation log exported as bootlab-'+logName+'.txt','ok'); return; }
    }
    if (!machine || !machine.screen_adapter){ setStatus('<span class="lab-bad">nothing running to export.</span>'); return; }
    const rows = machine.screen_adapter.get_text_screen();
    const text = rows.join('\n').replace(/[\s ]+$/g,'').replace(/\n{3,}/g,'\n\n').trim()+'\n';
    NX.download('bootlab-'+logName+'.txt', text, 'text/plain');
    NX.toast('BootLab','boot log exported as bootlab-'+logName+'.txt','ok');
  }

  async function bootReal(u8, opts = {}){
    await ensureV86(setStatus);
    const bios = await ensureBios(setStatus);
    halt();
    logName = opts.name || 'image';
    const floppy = opts.cdrom ? undefined : {buffer: u8.buffer || u8};
    const cdrom  = opts.cdrom ? {buffer: u8.buffer || u8} : undefined;
    setStatus('image loaded (' + u8.length.toLocaleString() + ' B) — starting the emulated PC…');
    machine = new V86({
      wasm_path:'kernel/v86.wasm',
      memory_size:(opts.mem||64)*1024*1024,
      vga_memory_size:8*1024*1024,
      screen_container: screen,
      bios: bios.bios, vga_bios: bios.vga,
      fda: floppy, cdrom,
      boot_order: opts.cdrom ? 0x241 : 0x321,
      autostart:true,
    });
    NX.ach.unlock('bootlab');
    setKeys([
      ['⏎ Enter', ()=>machine && machine.keyboard_send_text('\n')],
      ['Space', ()=>machine && machine.send_key(32)],
      ['⌨ type…', ()=>{ const t = prompt('text to type (Enter appended)'); if(t!=null && machine) machine.keyboard_send_text(t+'\n'); }],
      ['♻ Ctrl+Alt+Del', ()=>machine && machine.keyboard_send_scancodes([0x1d,0x38,0xe0,0x53,null,0x9d,0xb8,0xe0,0xd3])],
      ['⤓ export boot log', exportBootLog],
      ['⏹ stop', ()=>{ halt(); setStatus('stopped. <span class="dim">(boot log stays on disk)</span>'); }],
    ]);
    setStatus('running — this is a REAL emulated PC doing real BIOS boot. <span class="lab-chip real">REAL</span>');
  }

  /* -------- honest simulated bootloaders -------- */
  function bootSim(id){
    halt();
    sim = { cancel:false };
    const s = SIM_SCREENS[id] || [];
    const why = [
      ['opencore','needs AppleEFI/SMC firmware and the signed XNU boot chain — neither runs in a generic PC emulator.'],
      ['bootmgr','needs the NT loader (BCD + winload.efi) and a real NT kernel.'],
      ['grub','its real vmlinuz is x86-64 and v86 is an i686-class CPU — the kernel itself stops with its own honest CPU check.'],
      ['refind','needs a real UEFI firmware environment on the emulated board.'],
      ['lilo','a pure historical walk-through of the classic loader.'],
    ].find(x=>x[0]===id);
    setStatus('<span class="dim">SIMULATION</span> — see the honesty note under the screen. <span class="lab-chip sim">SIMULATED</span>');
    setKeys([['⏹ stop', ()=>{ halt(); setStatus('simulation stopped.'); }], ['⤓ export walk-through', exportBootLog]]);
    const pre = el('pre',{class:'lab-sim'});
    screen.appendChild(pre);
    logName = id;
    screenWrap.querySelectorAll('[data-simnote]').forEach(n=>n.remove());
    const note = el('div',{class:'lab-sim-note dim','data-simnote':'1'});
    note.innerHTML = '<b>SIMULATED</b> — a browser PC cannot run this boot chain: '+(why?why[1]:'')+
      ' Every step above is visual walk-through only; the REAL boots live in the sections up top.';
    screenWrap.appendChild(note);
    (async () => {
      const lines = [];
      for (const st of s){
        if (sim.cancel) return;
        if (st.d) await new Promise(r=>setTimeout(r, st.d));
        if (st.line) lines.push(st.line);
        if (st.typeline != null){           // animate a progress-ish line
          const row = lines.length - (st.line?1:0);
          lines.splice(row, lines.length-row);
          for (let k=0;k<=4;k++){
            if (sim.cancel) return;
            lines[row] = st.typeline + '.'.repeat(k);
            pre.textContent = lines.join('\n');
            await new Promise(r=>setTimeout(r, 160));
          }
          lines[row] = st.typeline + ' ✓';
        }
        if (st.pause) lines.push('');
        pre.textContent = lines.join('\n');
      }
    })();
  }

  return { bootReal, bootSim, halt, setStatus, setKeys, get machine(){ return machine; } };
}

/* ---------- simulated screens (data-driven, always honest) ---------- */
const SIM_SCREENS = {
  opencore: [
    {d:250, line:'[OC] OpenCore 1.0.5 — Boot Picker'},
    {d:200, lines:['  ┌─────────────────────────────────────────────┐',
                   '  │  ✦ OpenCore Boot Picker                     │',
                   '  └─────────────────────────────────────────────┘']},
    {d:260, line:'   macOS Sonoma 14.7      💿 APFS · 256 GB      ← selected'},
    {d:240, line:'   Kali Linux 2025.3      🐧 ext4'},
    {d:240, line:'   Windows 11 Pro         🪟 NTFS'},
    {d:240, line:'   Reset NVRAM            ♻'},
    {d:500, pause:true},
    {d:220, typeline:'[OC] loading \\bootx64.efi ', },
    {d:260, line:'[OC] NOTE: AppleEFI/SMC + XNU cannot run in a generic PC emulator.'},
    {d:120, line:'[OC] — visual walk-through only. —'},
  ],
  bootmgr: [
    {d:220, lines:['Windows Boot Manager (SIMULATED)','']},
    {d:120, line:'  ┌───────────────────────────────────────────────┐'},
    {d:90,  line:'  │  Windows Boot Manager                         │'},
    {d:90,  line:'  ├───────────────────────────────────────────────┤'},
    {d:140, line:'  │  ▸ Windows 11 Pro (C:\\Windows)                │'},
    {d:140, line:'  │    Windows Safe Mode                          │'},
    {d:140, line:'  │    MemTest86+                                 │'},
    {d:140, line:'  └───────────────────────────────────────────────┘'},
    {d:200, pause:true},
    {d:240, line:'', typeline:'[BCD] \\Windows\\system32\\winload.efi loading '},
    {d:260, line:'[BCD] NOTE: the NT loader + kernel cannot run in a browser PC emulator.'},
    {d:120, line:'[BCD] — visual walk-through only. —'},
  ],
  grub: [
    {d:200, lines:['   GNU GRUB  version 2.12 (SIMULATED)','']},
    {d:120, line:'  ┌───────────────────────────────────────────────┐'},
    {d:90,  line:'  │  Kali Linux 2026.2                            │'},
    {d:90,  line:'  │  Kali Linux (recovery mode)                   │'},
    {d:90,  line:'  │  Debian GNU/Linux 13                          │'},
    {d:90,  line:'  │  Windows Boot Manager (on /dev/sda1)          │'},
    {d:90,  line:'  │  Memory test (memtest86+)                     │'},
    {d:90,  line:'  └───────────────────────────────────────────────┘'},
    {d:160, line:'  Use ↑/↓ to select • e to edit the command • c for a GRUB console'},
    {d:120, line:'  The highlighted entry will be executed automatically in 5s.'},
    {d:400, line:'  [4] [3] [2] [1]'},
    {d:240, typeline:'[GRUB] Loading Linux 6.12.13-amd64 '},
    {d:260, line:'[GRUB] NOTE: the real vmlinuz is x86-64; this v86 CPU is i686-class,'},
    {d:120, line:'[GRUB] so the real kernel stops on its own CPU check — walk-through only.'},
  ],
  refind: [
    {d:220, line:'   The rEFInd Boot Manager (SIMULATED)'},
    {d:240, lines:['','   ┌───┐   ┌───┐   ┌───┐   ┌───┐   ┌───┐',
                   '   │ 🐧 │   │ 🪟   │   │ 🍎 │   │ ⚙  │   │ 💿  │',
                   '   │Linux│   │ Win │   │ Mac │   │ cfg │   │ iso │',
                   '   └───┘   └───┘   └───┘   └───┘   └───┘','']},
    {d:280, line:'   Start Linux on /dev/sda2 (ext4)'},
    {d:200, pause:true},
    {d:240, line:'[rEFInd] NOTE: EFI boot chains need a real UEFI firmware environment.'},
    {d:120, line:'[rEFInd] — visual walk-through only. —'},
  ],
  lilo: [
    {d:240, lines:['LILO 22.2 (SIMULATED)','']},
    {d:120, line:'  ┌──────────────────────────────────────┐'},
    {d:90,  line:'  │ LILO Boot: linux      SATA /dev/sda1 │'},
    {d:90,  line:'  └──────────────────────────────────────┘'},
    {d:220, line:'  boot: linux'},
    {d:200, typeline:'  Loading linux '},
    {d:260, line:'[LILO] NOTE: classic LILO predates GPT/UEFI; shown for nostalgia,'},
    {d:120, line:'[LILO] not executed — walk-through only.'},
  ],
};

/* ============================================================ app mount */
function mountBootlab(body){
  const bench = makeBench(body);
  NX.bootlab = { bench, bootReal:(u8,o)=>bench.bootReal(u8,o), bootSim:id=>bench.bootSim(id) };

  /* nxsh-facing helpers (verified download → bench) */
  NX.bootlab.downloadGuest = async function(id, onMsg){
    const g = GUESTS[id];
    if(!g) throw new Error('unknown guest: '+id);
    onMsg && onMsg(`downloading ${g.label}…`);
    const u8 = await downloadBytes(g.url, (got,total)=> onMsg && onMsg(
      `${(got/1048576).toFixed(1)} / ${total ? (total/1048576).toFixed(1) : '?'} MB`));
    let payload = u8, shaSrc = 'downloaded file';
    if (g.extract){
      onMsg && onMsg(`extracting ${g.extract} (real ZIP + deflate)…`);
      payload = await zipExtract(u8, g.extract);
      shaSrc = 'extracted '+g.extract;
    }
    const hex = await sha256hex(payload);
    if (hex !== g.sha256) throw new Error(`SHA-256 mismatch for ${id}: got ${hex}; refused (pinned ${g.sha256})`);
    onMsg && onMsg(`SHA-256 verified ✓ (${shaSrc})`);
    return payload;
  };
  NX.bootlab.downloadURL = async function(url, onMsg){
    const u8 = await downloadBytes(url, (got,total)=> onMsg && onMsg(
      `${(got/1048576).toFixed(1)} / ${total ? (total/1048576).toFixed(1) : '?'} MB`));
    return { u8, cdrom: /\.iso$/.test(url.toLowerCase()) || u8.length > 2949120 };
  };
  NX.bootlab.bootKernel = async function(onStatus){
    if (!window.NX_LOCAL_BOOT) await loadScriptOnce('kernel/local-bootdata.js', 'NX_LOCAL_BOOT');
    if (!window.NX_LOCAL_BOOT) throw new Error('embedded boot data not found in this context');
    onStatus && onStatus('embedded boot data present — starting CPU…');
    await bench.bootReal(new Uint8Array(b64buf(window.NX_LOCAL_BOOT.floppy)), {mem:64, name:'halcyon-kernel'});
  };

  body.appendChild(el('div',{class:'card'},
    el('h3',{html:'🥾 BootLab — boot real systems (and honest simulations)'}),
    el('div',{class:'dim', style:'font-size:12px; line-height:1.55'},
      'This desk runs ', el('b',{},'v86'), ' — an x86 PC virtualized in the browser, with the same SeaBIOS + VGA BIOS a real PC uses. '),
    el('div',{class:'dim', style:'font-size:12px; line-height:1.55'},
      'Anything BIOS-bootable and 32-bit boots for REAL. x86-64 kernels stop with their own honest CPU-check message — that output is the real kernel talking, not us. Boot chains that need foreign firmware (Apple EFI, NT-loader…) are simulated and labeled as such.')));

  /* --- REAL · embedded --- */
  {
    const c = el('div',{class:'card'});
    c.appendChild(el('h3',{html:'REAL · v86 — NexHigh x86 kernel “Halcyon” (embedded · works offline)'}));
    c.appendChild(el('div',{class:'dim', style:'font-size:12px'},
      'Our 32 KB assembled kernel (MBR → protected mode → VGA/PS2 I/O), embedded as base64 in this build. Zero downloads; boots from a plain file:// open.'));
    c.appendChild(el('div',{class:'row', style:'margin-top:8px'},
      el('button',{class:'btn primary', onclick: async (ev) => {
        ev.target.disabled = true;
        try{
          if (!window.NX_LOCAL_BOOT){
            bench.setStatus('loading embedded boot data…');
            await loadScriptOnce('kernel/local-bootdata.js','NX_LOCAL_BOOT');
          }
          if (!window.NX_LOCAL_BOOT) throw new Error('embedded boot data not found in this context — use Download & boot or a local image');
          await bench.bootReal(new Uint8Array(b64buf(window.NX_LOCAL_BOOT.floppy)), {mem:64, name:'halcyon-kernel'});
        }catch(e){ bench.setStatus('<span class="lab-bad">'+esc(String(e.message||e))+'</span>'); }
        finally{ ev.target.disabled = false; }
      }},'▶ boot Halcyon (embedded)')));
    body.appendChild(c);
  }

  /* --- REAL · download --- */
  {
    const c = el('div',{class:'card'});
    c.appendChild(el('h3',{html:'REAL · v86 — guest floppies (Download & boot · SHA-256 pinned)'}));
    c.appendChild(el('div',{class:'dim', style:'font-size:12px'},
      'Streams the image (direct fetch first, then public CORS proxies), hashes the bytes, and only starts the CPU if the pinned SHA-256 matches. Needs internet.'));
    for (const [id, g] of Object.entries(GUESTS)){
      const log = el('div',{class:'lab-line'});
      const prog = el('div',{class:'progress lab-progress indet hidden'},
        el('div',{class:'fill'}));
      const progLbl = el('span',{class:'p-label'});
      prog.appendChild(progLbl);
      const bar = prog.querySelector('.fill');
      c.appendChild(el('div',{class:'lab-guest'},
        el('button',{class:'btn', onclick: async (ev) => {
          ev.target.disabled = true;
          prog.classList.remove('hidden');
          try{
            log.innerHTML = `downloading <span class="a2">${esc(g.label)}</span>…`;
            const u8 = await downloadBytes(g.url, (got,total)=>{
              const mb = (got/1048576).toFixed(1), tot = total ? (total/1048576).toFixed(1)+' MB' : 'unknown size';
              if (total){
                prog.classList.remove('indet');
                bar.style.width = (got/total*100).toFixed(1)+'%';
                progLbl.textContent = mb+' / '+tot;
              } else progLbl.textContent = mb+' MB  (server sends no Content-Length — indeterminate)';
            });
            prog.classList.add('hidden');
            log.innerHTML = `download complete — ${u8.length.toLocaleString()} B — verifying SHA-256…`;
            let payload = u8, shaSrc = 'downloaded file';
            if (g.extract){
              log.innerHTML += `<br>extracting ${esc(g.extract)} (real ZIP + deflate)…`;
              payload = await zipExtract(u8, g.extract);
              shaSrc = 'extracted '+g.extract;
            }
            const hex = await sha256hex(payload);
            if (hex === g.sha256){
              log.innerHTML += `<br><span class="lab-ok">SHA-256 verified ✓</span> <span class="mono" style="font-size:10px">${hex}</span> (${esc(shaSrc)})`;
              await bench.bootReal(payload, {mem:g.mem, name:id});
            } else {
              log.innerHTML += `<br><span class="lab-bad">SHA-256 MISMATCH</span> — got <span class="mono">${hex}</span>; refusing to boot (integrity-first).`;
            }
          }catch(e){ log.innerHTML += `<br><span class="lab-bad">download failed:</span> ${esc(String(e.message||e))} — <span class="c-dim">use the direct link below → save → then “boot from this machine”</span>`; }
          finally{ ev.target.disabled = false; prog.classList.add('hidden'); }
        }},'⬇ '+esc(id)),
        el('div',{style:'flex:1; min-width:0'}, prog, log,
          el('div',{class:'c-dim', style:'font-size:11px; margin-top:3px'}, g.note),
          el('div',{}, el('a',{href:g.url, class:'c-info', style:'font-size:11px'},'direct download link (manual / offline use)')))));
    }
    body.appendChild(c);
  }

  /* --- REAL · local file --- */
  {
    const c = el('div',{class:'card'});
    c.appendChild(el('h3',{html:'REAL · v86 — boot an image from THIS machine (fully offline)'}));
    const fileIn = el('input',{type:'file', accept:'.img,.ima,.iso,.raw,.bin,.vhd,.zip', style:'font-size:12px'});
    const log = el('div',{class:'lab-line'});
    c.appendChild(el('div',{class:'row'}, fileIn));
    c.appendChild(log);
    c.appendChild(el('div',{class:'c-dim', style:'font-size:11px; margin-top:4px'},
      '1.44 MB floppies boot as floppy; .iso and larger images boot as CD-ROM; .zip gets its first *BOOT*.img extracted. Honest limits apply (see top of this desk).'));
    fileIn.addEventListener('change', async () => {
      const f = fileIn.files[0]; if (!f) return;
      try{
        log.innerHTML = `reading ${esc(f.name)} (${f.size.toLocaleString()} B)…`;
        let u8 = new Uint8Array(await f.arrayBuffer());
        let shortName = f.name.replace(/\.[^.]+$/,'').replace(/[^\w.-]+/g,'-') || 'local-image';
        if (f.name.toLowerCase().endsWith('.zip')){
          log.innerHTML += '<br>zip detected — extracting first *BOOT*.img entry…';
          u8 = await zipExtract(u8, 'BOOT.img');
          log.innerHTML += `<br>extracted ${u8.length.toLocaleString()} B`;
        }
        const lower = f.name.toLowerCase();
        const cdrom = lower.endsWith('.iso') || lower.endsWith('.vhd') || u8.length > 2949120;
        log.innerHTML += `<br>sha256: <span class="mono">${(await sha256hex(u8)).slice(0,48)}…</span>`;
        await bench.bootReal(u8, {cdrom, mem: cdrom ? 512 : 128, name: shortName});
      }catch(e){ log.innerHTML += `<br><span class="lab-bad">${esc(String(e.message||e))}</span>`; }
      fileIn.value='';
    });
    body.appendChild(c);
  }

  /* --- SIMULATED --- */
  {
    const c = el('div',{class:'card'});
    c.appendChild(el('h3',{html:'SIMULATED — bootloaders a PC-in-a-browser physically cannot run'}));
    c.appendChild(el('div',{class:'c-dim', style:'font-size:11.5px'},
      'Each is an honest animated walk-through of that vendor screen — never presented as a boot.'));
    const row = el('div',{class:'row', style:'flex-wrap:wrap'});
    [
      ['🍎 OpenCore / macOS','opencore'], ['🪟 Windows BootMgr','bootmgr'],
      ['🐧 GRUB 2 (Kali-style)','grub'], ['🦎 rEFInd','refind'], ['💾 LILO','lilo'],
    ].forEach(([label, id]) => row.appendChild(el('button',{class:'btn', onclick:()=>bench.bootSim(id)}, label)));
    c.appendChild(row);
    body.appendChild(c);
  }

  /* --- provenance --- */
  body.appendChild(el('div',{class:'card'},
    el('h3',{html:'Image provenance & pinning'}),
    el('div',{class:'dim', style:'font-size:12px; line-height:1.7'},
      el('div',{},'• KolibriOS English floppy — ', el('a',{href:'https://kolibrios.org/en/download', class:'c-info'},'official download page'),
        ' — sha256 9e749e88…a127f1a matches the checksum published there.'),
      el('div',{},'• FreeDOS 1.4 — ', el('a',{href:'https://www.freedos.org/download/', class:'c-info'},'freedos.org/download'),
        ' — FD14-FloppyEdition.zip; extracted 144m/x86BOOT.img verified by sha256 552f7cbb…79333dc.'),
      el('div',{},'• NexHigh kernel — assembled in-repo from kernel/boot.asm (nasm -f bin), padded to 1,474,560 B.'),
      el('div',{}, el('b',{},'honesty rule:'), ' if a downloaded artifact fails its pinned hash, it is never booted.'))));
}

/* register the app (inside the IIFE — mountBootlab is IIFE-scoped) */
NX.apps.bootlab = { name:'BootLab', icon:'🥾', cat:'Ops',
  desc:'boot real OS images in v86 (Halcyon / KolibriOS / FreeDOS) + honest bootloader simulations',
  mount: mountBootlab };

})();
