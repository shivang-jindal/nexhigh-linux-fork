/* AI Plugins UI — local calculator, statistics, converter, code review and
 * system snapshot. No network, no model, no fabricated output. */
(() => {
  'use strict';
  function mount(body) {
    const plug = el('select', {});
    Object.keys(NX.aiPlugins.list).forEach(k => plug.appendChild(el('option', { value: k }, NX.aiPlugins.list[k].name)));
    const input = el('input', { type: 'text', placeholder: NX.aiPlugins.list.calc.usage });
    const out = el('pre', { style: 'font-size:12px;white-space:pre-wrap;min-height:70px;background:var(--bg-primary);color:var(--text-primary);padding:10px;border-radius:8px' });
    const run = el('button', { class: 'btn primary sm' }, 'Run plugin');
    run.addEventListener('click', () => {
      out.textContent = NX.aiPlugins.run(plug.value, input.value);
    });

    const code = el('textarea', {
      rows: '10', placeholder: 'Paste JavaScript here for local review…',
      style: 'width:100%;font-family:var(--font-mono);font-size:12px;background:var(--bg-primary);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;padding:10px'
    });
    const review = el('div', { style: 'font-size:12px;white-space:pre-wrap;min-height:80px' });
    const analyseBtn = el('button', { class: 'btn sm' }, 'Review code');
    analyseBtn.addEventListener('click', () => {
      if (!code.value.trim()) { NX.toast('AI Plugins', 'Paste source first', 'warn'); return; }
      const r = NX.aiPlugins.codeIntel.analyse(code.value);
      review.textContent = r.summary + '\n\n' + r.findings.slice(0, 12).map(f =>
        (f.severity.toUpperCase() + (f.line ? ' line ' + f.line : '') + ': ' + f.msg + ' — ' + f.advice)).join('\n');
    });
    const suggestBtn = el('button', { class: 'btn sm' }, 'Suggest fixes');
    suggestBtn.addEventListener('click', () => {
      if (!code.value.trim()) { NX.toast('AI Plugins', 'Paste source first', 'warn'); return; }
      review.textContent = NX.aiPlugins.codeIntel.suggest(code.value);
    });

    body.appendChild(el('div', { class: 'app' },
      el('div', { class: 'card' },
        el('h3', {}, 'Local AI Plugins'),
        el('div', { class: 'dim', style: 'font-size:11px' },
          'Small real helpers that run in this tab. Slash commands work in the assistant: /calc, /stats, /convert, /code, /sys.'),
        el('div', { style: 'height:8px' }),
        el('div', { class: 'row' }, plug, input, run),
        el('div', { style: 'height:8px' }), out),
      el('div', { class: 'card' },
        el('h3', {}, 'Small coding intelligence'),
        el('div', { class: 'dim', style: 'font-size:11px' }, 'Heuristic local review: secrets, risky APIs, debug code, unused names and complexity. Not a compiler.'),
        el('div', { style: 'height:8px' }), code,
        el('div', { style: 'height:8px' }),
        el('div', { class: 'row' }, analyseBtn, suggestBtn),
        el('div', { style: 'height:8px' }), review)));
  }
  NX.apps.aiplugins = {
    name: 'AI Plugins', icon: 'sparkles', cat: 'Developer',
    desc: 'local calculator, statistics, converter, system snapshot and small code intelligence',
    w: 760, h: 640, mount
  };
})();
