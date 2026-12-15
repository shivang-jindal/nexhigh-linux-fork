/* ============================================================
 * NexHigh Academic Tools — mountable Education app
 * Wires the verified NXAdvancedCalc engine into the desktop so the
 * Student/Teacher editions have genuinely usable higher-level tools.
 * NOTE: this codebase's el() helper supports `html`, `on*`, `style`
 * and attributes only — there is no `text:` property, so all labels
 * are passed as child text nodes.
 * ============================================================ */
(() => {
  'use strict';

  const A = window.NXAdvancedCalc;
  if (!A) { console.warn('[Academic Tools] NXAdvancedCalc not loaded'); return; }

  function section(title, ...children) {
    return el('div', { class: 'card', style: 'margin-bottom:12px' },
      el('div', { class: 'card-header' }, title), ...children);
  }

  function mountAcademicTools(body) {
    const wrap = el('div', { class: 'app nx-academic' });

    /* ---- Calculator ---- */
    const display = el('input', {
      type: 'text', value: '0', readonly: 'readonly',
      style: 'width:100%;font-family:var(--font-mono);font-size:20px;text-align:right;' +
             'background:var(--bg-primary);color:var(--text-primary);' +
             'border:1px solid var(--border-color);border-radius:6px;padding:10px;margin-bottom:10px'
    });
    const keys = [
      ['7','8','9','/'], ['4','5','6','*'], ['1','2','3','-'], ['0','.','=','+'],
      ['sin(','cos(','tan(','sqrt('], ['log(','ln(','abs(','^'], ['π','e','(',')']
    ];
    const pad = el('div', { style: 'display:grid;grid-template-columns:repeat(4,1fr);gap:6px' });
    keys.forEach(row => row.forEach(k => {
      pad.appendChild(el('button', {
        class: 'btn sm',
        onclick: () => {
          if (k === '=') {
            try {
              const r = A.calc.evaluate(display.value);
              display.value = Number.isFinite(r)
                ? (Number.isInteger(r) ? String(r) : String(+r.toFixed(8))) : 'Error';
              NX.toast('Academic Tools', 'Result: ' + display.value, 'ok');
            } catch (e) {
              display.value = 'Error';
              NX.toast('Academic Tools', e.message, 'bad');
            }
          } else {
            display.value = (display.value === '0' ? '' : display.value) + k;
          }
        }
      }, k));
    }));

    /* ---- Statistics ---- */
    const dataInput = el('input', {
      type: 'text', placeholder: 'e.g. 12, 15, 18, 21, 24',
      style: 'width:100%;margin-bottom:8px'
    });
    const statsOut = el('pre', {
      style: 'font-family:var(--font-mono);font-size:12px;white-space:pre-wrap;' +
             'background:var(--bg-primary);color:var(--text-primary);padding:10px;border-radius:6px'
    }, 'Enter comma-separated values, then analyse.');
    const runStats = el('button', {
      class: 'btn primary sm',
      onclick: () => {
        const nums = String(dataInput.value).split(/[,\s]+/).map(Number).filter(Number.isFinite);
        if (nums.length < 2) { NX.toast('Academic Tools', 'Need at least 2 numbers', 'bad'); return; }
        const s = A.statistics.analyze(nums);
        statsOut.textContent = [
          'Count      : ' + s.count,
          'Mean       : ' + s.mean.toFixed(4),
          'Median     : ' + s.median,
          'Std dev    : ' + s.stdev.toFixed(4),
          'Variance   : ' + s.variance.toFixed(4),
          'Min / Max  : ' + s.min + ' / ' + s.max,
          'Range      : ' + s.range,
          'Sum        : ' + s.sum
        ].join('\n');
      }
    }, 'Analyse data');

    /* ---- Unit converter ---- */
    const convValue = el('input', { type: 'number', value: '100', style: 'width:80px' });
    const convFrom = el('input', { type: 'text', value: 'cm', style: 'width:70px' });
    const convTo = el('input', { type: 'text', value: 'm', style: 'width:70px' });
    const convOut = el('span', {}, '—');
    const doConvert = el('button', {
      class: 'btn primary sm',
      onclick: () => {
        try {
          const r = A.calc.convert(parseFloat(convValue.value), convFrom.value, convTo.value);
          convOut.textContent = parseFloat(convValue.value) + ' ' + convFrom.value +
            ' = ' + (+r.toFixed(6)) + ' ' + convTo.value;
        } catch (e) { NX.toast('Academic Tools', e.message, 'bad'); }
      }
    }, 'Convert');

    /* ---- Formula reference ---- */
    const formulas = el('div', { style: 'font-size:12px;line-height:1.9' },
      el('div', { html: '<b>Physics</b>' }),
      el('div', {}, 'Kinetic energy: KE = ½mv²  →  A.formulas.physics.kineticEnergy(m, v)'),
      el('div', {}, 'Potential energy: PE = mgh  →  A.formulas.physics.potentialEnergy(m, h)'),
      el('div', {}, 'Force: F = ma  →  A.formulas.physics.force(m, a)'),
      el('div', { html: '<b>Chemistry</b>' }),
      el('div', {}, 'Molarity: M = n/V  →  A.formulas.chemistry.molarity(n, V)'),
      el('div', { html: '<b>Calculus</b>' }),
      el('div', {}, 'Derivative: A.formulas.calculus.derivative(f, x, h)'),
      el('div', {}, 'Trapezoid integral: A.formulas.calculus.integralApproximation(f, a, b, n)')
    );

    wrap.appendChild(section('Scientific Calculator', display, pad));
    wrap.appendChild(section('Statistical Analysis', dataInput, runStats,
      el('div', { style: 'height:8px' }), statsOut));
    wrap.appendChild(section('Unit Converter', el('div', { class: 'row' },
      convValue, convFrom, el('span', {}, '→'), convTo, doConvert),
      el('div', { style: 'margin-top:8px' }, convOut)));
    wrap.appendChild(section('Formula Library', formulas));
    body.appendChild(wrap);
  }

  NX.apps.academictools = {
    name: 'Academic Tools',
    icon: 'calculator',
    cat: 'Education',
    desc: 'scientific calculator, statistics, unit conversion and formula library',
    w: 820, h: 620,
    mount: mountAcademicTools
  };
})();
