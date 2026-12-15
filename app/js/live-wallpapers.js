/* ============================================================
 * NexHigh Live Wallpapers — genuine canvas animations
 * Adds selectable animated wallpapers to the existing gallery.
 * ============================================================ */
(() => {
  'use strict';
  const KEY = 'nxh.liveWall';
  let canvas = null, ctx = null, raf = 0, mode = 'off', running = false, drop = 0;

  const LIVE = [
    { id: 'live-matrix', name: 'Matrix Rain', desc: 'animated green code columns', thumb: 'assets/wallpapers/matrix.svg' },
    { id: 'live-aurora', name: 'Aurora Flow', desc: 'drifting polar light bands', thumb: 'assets/wallpapers/aurora.svg' },
    { id: 'live-stars', name: 'Starfield', desc: 'slow parallax starfield', thumb: 'assets/wallpapers/nebula.svg' }
  ];

  function ensure() {
    if (canvas && document.body.contains(canvas)) return;
    canvas = el('canvas', { id: 'nxLiveWall' });
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:0;' +
      'pointer-events:none;display:none;';
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    addEventListener('resize', resize);
  }
  function resize() {
    if (!canvas) return;
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    drop = 0;
  }

  function drawMatrix() {
    const w = canvas.width, h = canvas.height;
    ctx.fillStyle = 'rgba(3, 8, 18, 0.10)';
    ctx.fillRect(0, 0, w, h);
    const size = 16, cols = Math.ceil(w / size);
    for (let i = 0; i < cols; i++) {
      if (Math.random() > 0.965) {
        ctx.fillStyle = Math.random() > 0.85 ? '#d7f9e8' : '#00ff66';
        ctx.font = size + 'px monospace';
        ctx.fillText(String.fromCharCode(0x30A0 + Math.floor(Math.random() * 90)), i * size, (drop + Math.random() * h) % h);
      }
    }
    drop = (drop + 4) % h;
  }

  function drawAurora(t) {
    const w = canvas.width, h = canvas.height;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#050a18'); g.addColorStop(1, '#0d1a2f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let band = 0; band < 4; band++) {
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 12) {
        const y = h * (0.32 + band * 0.1) +
          Math.sin(x / 160 + t / 2200 + band) * 55 +
          Math.cos(x / 300 - t / 3100 + band) * 28;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h); ctx.closePath();
      const colors = ['rgba(34,211,238,.13)', 'rgba(16,185,129,.12)', 'rgba(99,102,241,.11)', 'rgba(217,70,239,.09)'];
      ctx.fillStyle = colors[band % colors.length];
      ctx.fill();
    }
  }

  function drawStars(t) {
    const w = canvas.width, h = canvas.height;
    ctx.fillStyle = '#040814'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 220; i++) {
      const seed = i * 7919;
      const x = (seed % w + t * (0.008 + (i % 5) * 0.004)) % w;
      const y = (seed * 13 % h);
      const a = 0.25 + 0.75 * Math.abs(Math.sin(t / 900 + i));
      ctx.fillStyle = 'rgba(226,240,255,' + a.toFixed(2) + ')';
      ctx.fillRect(x, y, i % 17 === 0 ? 2 : 1, i % 17 === 0 ? 2 : 1);
    }
  }

  function frame(t) {
    if (!running) return;
    if (mode === 'live-matrix') drawMatrix();
    else if (mode === 'live-aurora') drawAurora(t);
    else if (mode === 'live-stars') drawStars(t);
    raf = requestAnimationFrame(frame);
  }

  function start(id) {
    if (!LIVE.some(w => w.id === id)) return false;
    ensure();
    stop();
    mode = id;
    resize();
    canvas.style.display = 'block';
    running = true;
    raf = requestAnimationFrame(frame);
    try { localStorage.setItem(KEY, id); } catch (e) {}
    return true;
  }

  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    mode = 'off';
    if (canvas) canvas.style.display = 'none';
    try { localStorage.removeItem(KEY); } catch (e) {}
  }

  /* Integrate with the existing wallpaper gallery without modifying it. */
  const originalApply = NX.wallpapers.apply;
  NX.wallpapers.list.push(...LIVE);
  NX.wallpapers.apply = function (id) {
    if (LIVE.some(w => w.id === id)) {
      if (NX.visual && NX.visual.isActive && NX.visual.isActive()) NX.visual.stop();
      originalApply.call(this, 'aurora');
      document.documentElement.style.setProperty('--nx-wallpaper', 'none');
      if (NX.uiPrefs && NX.uiPrefs.get('animations') === 'off') {
        try { localStorage.setItem(KEY, id); } catch (e) {}
        return LIVE.find(w => w.id === id);
      }
      start(id);
      return LIVE.find(w => w.id === id);
    }
    stop();
    return originalApply.call(this, id);
  };

  // Restore persisted live wallpaper if it was the active choice.
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && LIVE.some(w => w.id === saved)) {
      const t = setInterval(() => {
        if (NX.wallpapers && NX.wallpapers.apply) {
          clearInterval(t);
          if (NX.wallpapers.current() === saved) start(saved);
        }
      }, 60);
    }
  } catch (e) {}

  NX.liveWall = { start, stop, list: LIVE, isActive: () => running, current: () => mode };
})();
