/* ============================================================
 * NexHigh Dev Check — real, local static source analysis
 * Runs entirely in the browser on pasted source. No network, no
 * simulated findings, no code execution.
 * ============================================================ */
(() => {
  'use strict';

  const esc = s => String(s).replace(/[&<>"']/g, m =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  function analyse(src) {
    const lines = src.split(/\r?\n/);
    const findings = [];
    const add = (severity, line, message, advice) =>
      findings.push({ severity, line, message, advice });

    // Metrics (real counts from the supplied text)
    const metrics = {
      lines: lines.length,
      characters: src.length,
      functions: (src.match(/\bfunction\b|=>/g) || []).length,
      branches: (src.match(/\b(if|else if|for|while|switch|case|catch)\b/g) || []).length
    };

    lines.forEach((raw, i) => {
      const n = i + 1;
      const t = raw.trim();
      if (t.length > 120) add('warn', n, 'Line is ' + t.length + ' characters', 'Wrap it for readability.');
      if (/\bconsole\.(log|debug)\s*\(/.test(t)) add('info', n, 'console.log/debug call', 'Remove debug output before release.');
      if (/\bdebugger\s*;?/.test(t)) add('warn', n, 'debugger statement', 'Remove it from production code.');
      if (/\bTODO\b|\bFIXME\b|\bHACK\b/.test(t)) add('info', n, 'Unfinished marker', 'Resolve or track this item.');
      if (/\beval\s*\(/.test(t)) add('high', n, 'eval() usage', 'Avoid eval — parse data instead of executing strings.');
      if (/\.innerHTML\s*=/.test(t)) add('warn', n, 'innerHTML assignment', 'Prefer textContent or sanitised templates.');
      if (/(api[_-]?key|secret|password|token)\s*[:=]\s*['"][^'"]{8,}/i.test(t))
        add('high', n, 'Possible hardcoded credential', 'Move secrets to environment configuration.');
      if (/-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(t))
        add('high', n, 'Private key material in source', 'Remove immediately and rotate the key.');
    });

    // Simple unused-declaration check (heuristic, clearly labelled)
    const decls = [...src.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)/g)].map(m => m[1]);
    const seen = {};
    decls.forEach(name => {
      seen[name] = (seen[name] || 0) + 1;
    });
    Object.keys(seen).forEach(name => {
      const total = (src.match(new RegExp('\\b' + name.replace(/[$]/g, '\\$') + '\\b', 'g')) || []).length;
      if (total <= 1) add('info', 0, 'Possibly unused declaration: ' + name, 'Heuristic only — verify manually.');
    });

    return { metrics, findings };
  }

  function mountDevCheck(body) {
    const input = el('textarea', {
      rows: '12', placeholder: 'Paste JavaScript source here…',
      style: 'width:100%;font-family:var(--font-mono);font-size:12px;background:var(--bg-primary);' +
             'color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;padding:10px'
    });
    const summary = el('div', { class: 'dim', style: 'font-size:12px' }, 'No analysis run yet.');
    const results = el('div', { style: 'display:flex;flex-direction:column;gap:6px;margin-top:10px' });
    let lastReport = null;

    const run = el('button', { class: 'btn primary sm' }, 'Analyse source');
    run.addEventListener('click', () => {
      if (!input.value.trim()) { NX.toast('Dev Check', 'Paste some source first', 'warn'); return; }
      lastReport = analyse(input.value);
      results.innerHTML = '';
      const { metrics, findings } = lastReport;
      const color = s => s === 'high' ? 'var(--error-color)'
        : s === 'warn' ? 'var(--warning-color)' : 'var(--info-color)';
      const counts = findings.reduce((a, f) => (a[f.severity] = (a[f.severity] || 0) + 1, a), {});
      summary.textContent = metrics.lines + ' lines · ' + metrics.functions + ' functions · ' +
        metrics.branches + ' branches · ' + (findings.length
          ? findings.length + ' findings (' + Object.keys(counts).map(k => k + ' ' + counts[k]).join(', ') + ')'
          : 'no findings');
      findings.slice(0, 100).forEach(f => {
        results.appendChild(el('div', {
          style: 'border-left:3px solid ' + color(f.severity) + ';padding:7px 10px;' +
                 'background:var(--bg-secondary);border-radius:6px;font-size:12px'
        },
          el('div', { style: 'font-weight:600;color:' + color(f.severity) },
            f.severity.toUpperCase() + (f.line ? ' · line ' + f.line : '') + '  ' + esc(f.message)),
          el('div', { style: 'color:var(--text-secondary);margin-top:2px' }, esc(f.advice))));
      });
    });

    const exp = el('button', { class: 'btn sm' }, 'Export report');
    exp.addEventListener('click', async () => {
      if (!lastReport) { NX.toast('Dev Check', 'Run an analysis first', 'warn'); return; }
      if (NX.downloads && NX.downloads.request)
        await NX.downloads.request('nexhigh-devcheck.json', JSON.stringify(lastReport, null, 2), 'json');
    });

    body.appendChild(el('div', { class: 'app' },
      el('div', { class: 'card' },
        el('h3', {}, 'Source Check'),
        el('div', { class: 'dim', style: 'font-size:11px' },
          'Local static analysis only. Your code is never uploaded or executed.'),
        el('div', { style: 'height:8px' }), input,
        el('div', { style: 'height:8px' }),
        el('div', { class: 'row' }, run, exp),
        el('div', { style: 'height:8px' }), summary),
      el('div', { class: 'card' }, results)));
  }

  NX.apps.devcheck = {
    name: 'Source Check',
    icon: 'code',
    cat: 'Developer',
    desc: 'local static analysis: secrets, debug code, risky APIs, unused declarations',
    w: 820, h: 640,
    mount: mountDevCheck
  };
})();
