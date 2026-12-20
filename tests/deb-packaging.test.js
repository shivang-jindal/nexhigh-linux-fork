'use strict';
/* Tests for the pure-Node Debian writer (scripts/make-deb.js).
 * They exercise the tar/ar encoding and its own reader - no dpkg needed. */
const test = require('node:test');
const assert = require('node:assert');
const os = require('os');
const fs = require('fs');
const path = require('path');
const {
  arArchive, readAr, tarFile, tarDir, tarSymlink, makeTar, readTar, gzip,
  verifyDeb, CONSTANTS
} = require('../scripts/make-deb.js');

test('deb writer', async t => {
  await t.test('ustar headers round-trip through the reader', () => {
    const payload = Buffer.from('hello nexhigh\n', 'utf8');
    const tar = makeTar([
      tarDir('usr/share/nexhigh-fork'),
      tarFile('usr/share/nexhigh-fork/README', payload, 0o644),
      tarFile('usr/bin/nexhigh-fork', '#!/bin/sh\nexit 0\n', 0o755),
      tarSymlink('usr/share/nexhigh-fork/link', 'README'),
    ]);
    const entries = readTar(tar);
    const byName = Object.fromEntries(entries.map(e => [e.name, e]));
    assert.ok(byName['usr/share/nexhigh-fork']);
    assert.deepStrictEqual(byName['usr/share/nexhigh-fork/README'].content, payload);
    assert.strictEqual(byName['usr/share/nexhigh-fork/README'].mode, 0o644);
    assert.strictEqual(byName['usr/bin/nexhigh-fork'].mode, 0o755);
    assert.strictEqual(byName['usr/share/nexhigh-fork/link'].type, '2');
    assert.strictEqual(byName['usr/share/nexhigh-fork/link'].linkname, 'README');
    // a corrupted header must be rejected, not silently misread
    const broken = Buffer.from(tar); broken[512 + 10] ^= 0xff;
    assert.throws(() => readTar(broken), /checksum/);
  });

  await t.test('ar archive round-trips and pads odd members', () => {
    const members = [
      { name: 'debian-binary', content: Buffer.from('2.0\n') },
      { name: 'control.tar.gz', content: Buffer.from([1, 2, 3]) }, // odd length
      { name: 'data.tar.gz', content: Buffer.alloc(10, 7) },
    ];
    const ar = arArchive(members);
    assert.strictEqual(ar.subarray(0, 8).toString('ascii'), '!<arch>\n');
    const out = readAr(ar);
    assert.deepStrictEqual(out.map(m => m.name), ['debian-binary', 'control.tar.gz', 'data.tar.gz']);
    assert.deepStrictEqual(out[1].content, Buffer.from([1, 2, 3]));
    assert.strictEqual(out[2].content.length, 10);
    assert.throws(() => readAr(Buffer.from('not an archive')), /magic/);
  });

  await t.test('gzip is reproducible (mtime zeroed)', () => {
    const a = gzip(Buffer.from('same input'));
    const b = gzip(Buffer.from('same input'));
    assert.deepStrictEqual(a, b);
    assert.strictEqual(a.readUInt32LE(4), 0); // gzip MTIME field
  });

  await t.test('verifyDeb rejects a file that is not a package', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-deb-test-'));
    const file = path.join(dir, 'bad.deb');
    fs.writeFileSync(file, arArchive([{ name: 'debian-binary', content: Buffer.from('2.0\n') }]));
    assert.throws(() => verifyDeb(file), /missing ar member/);
    fs.rmSync(dir, { recursive: true, force: true });
  });

  await t.test('package identity stays honest', () => {
    assert.strictEqual(CONSTANTS.PACKAGE_NAME, 'nexhigh-fork');
    assert.strictEqual(CONSTANTS.ARCH, 'amd64');
    assert.match(CONSTANTS.PRIMARY_NAME, /^nexhigh-fork_.+_amd64\.deb$/);
    assert.ok(CONSTANTS.DEPENDS.includes('libgtk-3-0t64 | libgtk-3-0'));
  });
});
