/* ============================================================
 * NexHigh arsenal loader
 * ------------------------------------------------------------
 * App modules (js/apps/*.js) are marked with
 *   <script type="text/nx-arsenal" src="..."></script>
 * so the browser does not execute them as parser-blocking
 * scripts. They are inserted here, in document order, with
 * async=false: downloads happen in parallel, execution stays
 * ordered exactly like the original script tags, and the boot
 * animation runs while they load.
 *
 * NX.arsenalReady resolves (never rejects) with timing data.
 * The login hand-off waits for it, so every app is registered
 * before the desktop is shown - behaviour is unchanged, only
 * the critical path is shorter.
 * ============================================================ */
(() => {
  const nodes = [...document.querySelectorAll('script[type="text/nx-arsenal"][src]')];
  const t0 = performance.now();
  const info = { total: nodes.length, loaded: 0, failed: [], start: t0, end: null, ms: null };
  NX.arsenal = info;
  if (!nodes.length) { NX.arsenalReady = Promise.resolve(info); return; }

  const loads = nodes.map(node => new Promise(resolve => {
    const s = document.createElement('script');
    s.src = node.getAttribute('src');
    s.async = false; // keep document order while downloading in parallel
    s.onload = () => { info.loaded++; resolve(); };
    s.onerror = () => { info.failed.push(s.src); resolve(); };
    document.head.appendChild(s);
  }));

  NX.arsenalReady = Promise.all(loads).then(() => {
    info.end = performance.now();
    info.ms = +(info.end - t0).toFixed(1);
    if (info.failed.length) console.error('arsenal: ' + info.failed.length + ' module(s) failed to load');
    else console.log('arsenal: ' + info.total + ' modules ready in ' + info.ms + ' ms');
    return info;
  });
})();
