'use strict';
/* Unit tests for the pure helpers in app/js/common.js (crypto, encoders).
 * common.js is a browser script, so it is loaded into a vm context with the
 * small set of globals it touches at load time. No DOM is needed for these. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const APP = path.join(__dirname, '..', 'app');

function loadCommon() {
  const ctx = {
    window: {},
    document: {
      querySelector: () => null,
      createElement: () => ({ style: {}, appendChild() {}, setAttribute() {}, addEventListener() {} })
    },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    addEventListener() {},
    crypto: { subtle: crypto.webcrypto.subtle, getRandomValues: a => crypto.randomFillSync(a) },
    TextEncoder, TextDecoder, atob, btoa, escape, unescape,
    console, Math, Date, JSON, RegExp, Array, Object, String, Number, Set, Map, Promise, URL,
  };
  Object.defineProperty(ctx, 'NX', { get() { return ctx.window.NX; }, set(v) { ctx.window.NX = v; }, configurable: true });
  ctx.window.NX = { version: 'test', apps: {}, cmds: {}, store: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(APP, 'js', 'common.js'), 'utf8'), ctx, { filename: 'common.js' });
  return ctx.window.NX;
}

test('shell helpers', async t => {
  const NX = loadCommon();

  await t.test('md5 matches the RFC 1321 vectors', () => {
    assert.strictEqual(NX.md5(''), 'd41d8cd98f00b204e9800998ecf8427e');
    assert.strictEqual(NX.md5('abc'), '900150983cd24fb0d6963f7d28e17f72');
    assert.strictEqual(NX.md5('The quick brown fox jumps over the lazy dog'), '9e107d9d372bb6826bd81d3542a419d6');
  });

  await t.test('sha1 matches the FIPS 180 vectors', () => {
    assert.strictEqual(NX.sha1('abc'), 'a9993e364706816aba3e25717850c26c9cd0d89d');
    assert.strictEqual(NX.sha1(''), 'da39a3ee5e6b4b0d3255bfef95601890afd80709');
  });

  await t.test('sha256 uses WebCrypto and matches Node', async () => {
    const expected = crypto.createHash('sha256').update('nexhigh').digest('hex');
    assert.strictEqual(await NX.sha256('nexhigh'), expected);
  });

  await t.test('encoders round-trip through their decoders', () => {
    const samples = ['hello world', 'héllo → wörld', '{"json":true}', 'line1\nline2\tend'];
    for (const s of samples) {
      // html decoding relies on a real <textarea> DOM node, so only the
      // encoder is checked here; the browser check covers the decoder.
      for (const kind of ['base64', 'url', 'hex', 'bin', 'unicode', 'rot13']) {
        assert.strictEqual(NX.decode(kind, NX.encode(kind, s)), s, kind + ' failed for ' + JSON.stringify(s));
      }
      assert.strictEqual(NX.encode('html', '<b>&"</b>'), '&lt;b&gt;&amp;&quot;&lt;/b&gt;');
    }
    assert.strictEqual(NX.encode('morse', 'sos'), '... --- ...');
    assert.strictEqual(NX.decode('morse', '... --- ...'), 'sos');
  });

  await t.test('unknown encoder/decoder names fail softly', () => {
    assert.strictEqual(NX.encode('nope', 'x'), 'unknown encoder');
    assert.strictEqual(NX.decode('nope', 'x'), 'unknown decoder');
  });
});
