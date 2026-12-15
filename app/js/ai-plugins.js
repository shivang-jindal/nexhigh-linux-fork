/* ============================================================
 * NexHigh AI Plugins — small, real, local capabilities
 * ------------------------------------------------------------
 * No network. No fabricated answers. Every plugin uses an
 * existing verified local engine where possible.
 * Slash commands: /calc /stats /convert /code /sys
 * ============================================================ */
(() => {
  'use strict';
  const A = window.NXAdvancedCalc;

  function fmt(n) {
    if (typeof n !== 'number' || !isFinite(n)) return String(n);
    return Number.isInteger(n) ? String(n) : String(+n.toFixed(6));
  }

  /* ---------- compact coding intelligence ---------- */
  const codeIntel = {
    analyse(src) {
      const text = String(src || '');
      const lines = text.split(/\r?\n/);
      const findings = [];
      const add = (severity, line, msg, advice) => findings.push({ severity, line, msg, advice });

      lines.forEach((raw, i) => {
        const n = i + 1, t = raw.trim();
        if (t.length > 120) add('warn', n, 'Long line (' + t.length + ')', 'Wrap for readability.');
        if (/\bconsole\.(log|debug)\s*\(/.test(t)) add('info', n, 'Debug output', 'Remove before release.');
        if (/\beval\s*\(/.test(t)) add('high', n, 'eval() usage', 'Parse data instead of executing strings.');
        if (/\.innerHTML\s*=/.test(t)) add('warn', n, 'innerHTML assignment', 'Prefer textContent or sanitised templates.');
        if (/(api[_-]?key|password|token|secret)\s*[:=]\s*['"][^'"]{8,}/i.test(t)) add('high', n, 'Possible hardcoded secret', 'Move it to configuration.');
        if (/\bTODO\b|\bFIXME\b/.test(t)) add('info', n, 'Unfinished marker', 'Track or resolve it.');
        if (/\bdebugger\b/.test(t)) add('warn', n, 'debugger statement', 'Remove from production code.');
      });

      const declared = [...text.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)/g)].map(m => m[1]);
      const unique = [...new Set(declared)];
      unique.forEach(name => {
        const count = (text.match(new RegExp('\\b' + name.replace(/[$]/g, '\\$') + '\\b', 'g')) || []).length;
        if (count <= 1) add('info', 0, 'Possibly unused: ' + name, 'Heuristic only — verify manually.');
      });

      const functions = (text.match(/\bfunction\b|=>/g) || []).length;
      const branches = (text.match(/\b(if|else|for|while|switch|case|catch)\b/g) || []).length;
      const score = Math.max(0, 100 - findings.filter(f => f.severity === 'high').length * 20
        - findings.filter(f => f.severity === 'warn').length * 8
        - findings.filter(f => f.severity === 'info').length * 2);
      return {
        metrics: { lines: lines.length, characters: text.length, functions, branches },
        findings, score,
        summary: functions + ' function(s), ' + branches + ' branch(es), ' + findings.length + ' finding(s), health ' + score + '/100'
      };
    },
    suggest(src) {
      const r = this.analyse(src);
      const priority = r.findings.filter(f => f.severity === 'high' || f.severity === 'warn').slice(0, 3);
      return priority.length ? priority.map(f => f.msg + ': ' + f.advice).join('\n') : 'No high-priority issues found by the local heuristic.';
    }
  };

  const plugins = {
    calc: {
      name: 'Calculator',
      usage: '/calc 12 * (3 + 4)',
      run: input => {
        if (!A) return 'Calculator engine unavailable';
        try { return '= ' + fmt(A.calc.evaluate(String(input))); }
        catch (e) { return 'Cannot evaluate: ' + e.message; }
      }
    },
    stats: {
      name: 'Statistics',
      usage: '/stats 12,15,18,21,24',
      run: input => {
        if (!A) return 'Statistics engine unavailable';
        const nums = String(input).split(/[,\s]+/).map(Number).filter(Number.isFinite);
        if (nums.length < 2) return 'Need at least two numbers.';
        const s = A.statistics.analyze(nums);
        return 'n=' + s.count + ' mean=' + fmt(s.mean) + ' median=' + fmt(s.median) +
          ' stdev=' + fmt(s.stdev) + ' min=' + s.min + ' max=' + s.max;
      }
    },
    convert: {
      name: 'Unit converter',
      usage: '/convert 100 cm m',
      run: input => {
        if (!A) return 'Converter engine unavailable';
        const p = String(input).trim().split(/\s+/);
        if (p.length < 3) return 'Usage: /convert <value> <from> <to>';
        try { return fmt(A.calc.convert(parseFloat(p[0]), p[1], p[2])) + ' ' + p[2]; }
        catch (e) { return e.message; }
      }
    },
    code: {
      name: 'Code review (local)',
      usage: '/code <paste source>',
      run: input => {
        const r = codeIntel.analyse(input);
        return r.summary + '\n' + r.findings.slice(0, 8).map(f =>
          (f.line ? 'line ' + f.line + ': ' : '') + f.msg).join('\n');
      }
    },
    sys: {
      name: 'System snapshot',
      usage: '/sys',
      run: () => {
        const nav = navigator;
        return 'Platform: ' + (nav.platform || 'unknown') + ' · Online: ' + nav.onLine +
          ' · Cores: ' + (nav.hardwareConcurrency || '?') +
          ' · Heap: ' + (performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) + ' MB' : 'not exposed') +
          ' · Apps: ' + Object.keys(NX.apps || {}).length;
      }
    }
  };

  function run(name, input) {
    const p = plugins[String(name || '').toLowerCase()];
    if (!p) return 'Unknown plugin. Available: ' + Object.keys(plugins).join(', ');
    return p.run(String(input || ''));
  }
  function detect(prompt) {
    const m = String(prompt || '').trim().match(/^\/(\w+)\s*([\s\S]*)$/);
    if (!m) return null;
    return { plugin: m[1], input: m[2], output: run(m[1], m[2]) };
  }

  NX.aiPlugins = { list: plugins, run, detect, codeIntel };
  NX.cmds = NX.cmds || {};
  NX.cmds.clihelp = {
    name: 'clihelp',
    desc: 'list useful everyday classroom commands',
    usage: 'clihelp',
    r: (io) => {
      io.print('Everyday commands');
      io.print('  calc <expr> · stats <data> · convert <v> <from> <to>');
      io.print('  uiprefs [layout hacker|professional] [font 0.85-1.35]');
      io.print('  aiplugin list|calc|stats|convert|code|sys');
      io.print('  proton status|setup · pkgget history|hint deb|exe');
      io.print('  edu status|start|stop · sys-monitor status|alerts');
      io.dim('Open the terminal from the dock or the app menu. Commands run locally.');
    }
  };
  NX.cmds.aiplugin = {
    name: 'aiplugin',
    desc: 'run a local AI plugin (calc, stats, convert, code, sys)',
    usage: 'aiplugin <name> <input> | aiplugin list',
    r: (io, a) => {
      if (!a[0] || a[0] === 'list') {
        Object.keys(plugins).forEach(k => io.print(k + ' — ' + plugins[k].usage));
        return;
      }
      io.print(run(a[0], a.slice(1).join(' ')));
    }
  };
})();
