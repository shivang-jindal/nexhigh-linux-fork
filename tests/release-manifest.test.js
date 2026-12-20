'use strict';
/* Tests for the unsigned release manifest generator. */
const test = require('node:test');
const assert = require('node:assert');
const os = require('os');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { buildManifest, checksums, writeManifest } = require('../scripts/release-manifest.js');

function fixture() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-manifest-'));
  const art = path.join(dir, 'artifacts');
  fs.mkdirSync(path.join(art, 'nested'), { recursive: true });
  fs.writeFileSync(path.join(art, 'b.iso'), 'beta');
  fs.writeFileSync(path.join(art, 'a.deb'), 'alpha');
  fs.writeFileSync(path.join(art, 'nested', 'c.txt'), 'gamma');
  return { dir, art };
}

test('release manifest', async t => {
  await t.test('hashes every artifact, sorted and nested', () => {
    const { dir, art } = fixture();
    try {
      const m = buildManifest(art);
      assert.deepStrictEqual(m.artifacts.map(a => a.name), ['a.deb', 'b.iso', 'nested/c.txt']);
      assert.strictEqual(m.signed, false);
      const expected = crypto.createHash('sha256').update('beta').digest('hex');
      assert.strictEqual(m.artifacts.find(a => a.name === 'b.iso').sha256, expected);
      assert.strictEqual(m.artifacts.find(a => a.name === 'b.iso').size, 4);
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  });

  await t.test('is reproducible: same bytes give the same manifest', () => {
    const { dir, art } = fixture();
    try {
      assert.deepStrictEqual(buildManifest(art), buildManifest(art));
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  });

  await t.test('writes manifest.json and sha256sum-compatible SHA256SUMS', () => {
    const { dir, art } = fixture();
    try {
      const out = path.join(dir, 'out');
      const r = writeManifest(art, out, { prefix: '' });
      const manifest = JSON.parse(fs.readFileSync(r.manifestPath, 'utf8'));
      assert.strictEqual(manifest.artifacts.length, 3);
      const sums = fs.readFileSync(r.sumsPath, 'utf8').trim().split('\n');
      assert.strictEqual(sums.length, 3);
      for (const line of sums) {
        const [hash, name] = line.split(/\s+/);
        assert.match(hash, /^[0-9a-f]{64}$/);
        const file = path.join(art, name);
        assert.strictEqual(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'), hash);
      }
      assert.match(checksums(manifest), /^[0-9a-f]{64} {2}a\.deb/m);
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  });

  await t.test('fails honestly on a missing or empty directory', () => {
    const empty = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-manifest-empty-'));
    try {
      assert.throws(() => buildManifest(path.join(empty, 'nope')), /not found/);
      assert.throws(() => buildManifest(empty), /no artifacts/);
    } finally { fs.rmSync(empty, { recursive: true, force: true }); }
  });
});
