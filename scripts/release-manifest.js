#!/usr/bin/env node
'use strict';
/* Unsigned release manifest + SHA256SUMS for built artifacts.
 *
 * This is the no-key release path: it records exactly what was built and its
 * checksums so a user can verify a download, but it makes no signature claim.
 * (scripts/release.js is the signed edition path and needs the ISO build.)
 *
 * usage:
 *   node scripts/release-manifest.js [--dir release/artifacts] [--out release]
 *                                    [--name manifest.json] [--no-checksums]
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');

function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

/* Walk a directory (recursive) and hash every regular file, sorted by its
 * forward-slash relative path so the manifest is reproducible. */
function collectFiles(dir) {
  const out = [];
  const walk = (abs, rel) => {
    for (const ent of fs.readdirSync(abs, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const childAbs = path.join(abs, ent.name);
      const childRel = rel ? rel + '/' + ent.name : ent.name;
      if (ent.isDirectory()) walk(childAbs, childRel);
      else if (ent.isFile()) out.push({ name: childRel, abs: childAbs });
    }
  };
  walk(dir, '');
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

function buildManifest(dir, opts = {}) {
  const absDir = path.resolve(dir);
  if (!fs.existsSync(absDir) || !fs.statSync(absDir).isDirectory())
    throw new Error('artifact directory not found: ' + absDir);
  const files = collectFiles(absDir).map(f => ({
    name: f.name,
    size: fs.statSync(f.abs).size,
    sha256: sha256(f.abs),
  }));
  if (!files.length) throw new Error('no artifacts in ' + absDir + ' (build something first)');
  let version = '0.0.0';
  try { version = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version || version; } catch (e) {}
  return {
    name: 'NexHigh Linux Fork',
    version,
    format: 'unsigned checksum manifest',
    signed: false,
    note: 'No signing key exists in this repository. Verify these SHA-256 checksums yourself; this manifest is not a signature.',
    artifacts: files,
  };
}

function checksums(manifest, prefix = '') {
  return manifest.artifacts.map(a => a.sha256 + '  ' + (prefix ? prefix.replace(/\/$/, '') + '/' : '') + a.name).join('\n') + '\n';
}

function writeManifest(dir, outDir, opts = {}) {
  const manifest = buildManifest(dir, opts);
  fs.mkdirSync(outDir, { recursive: true });
  const name = opts.name || 'manifest.json';
  const manifestPath = path.join(outDir, name);
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
  let sumsPath = null;
  if (opts.checksums !== false) {
    sumsPath = path.join(outDir, 'SHA256SUMS');
    const relPrefix = opts.prefix !== undefined ? opts.prefix : path.relative(outDir, path.resolve(dir)).replace(/\\/g, '/');
    fs.writeFileSync(sumsPath, checksums(manifest, relPrefix));
  }
  return { manifest, manifestPath, sumsPath };
}

function parseArgs(argv) {
  const opts = { dir: path.join(ROOT, 'release', 'artifacts'), out: path.join(ROOT, 'release'), name: 'manifest.json', checksums: true };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dir') opts.dir = path.resolve(argv[++i]);
    else if (a === '--out') opts.out = path.resolve(argv[++i]);
    else if (a === '--name') opts.name = argv[++i];
    else if (a === '--prefix') opts.prefix = argv[++i];
    else if (a === '--no-checksums') opts.checksums = false;
    else if (a === '--help' || a === '-h') { opts.help = true; }
    else throw new Error('unknown argument: ' + a);
  }
  return opts;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log('usage: node scripts/release-manifest.js [--dir release/artifacts] [--out release] [--name manifest.json] [--prefix path/in/sums] [--no-checksums]');
    return;
  }
  const { manifest, manifestPath, sumsPath } = writeManifest(opts.dir, opts.out, opts);
  console.log('unsigned release manifest written');
  console.log(' ' + path.relative(ROOT, manifestPath) + '  (' + manifest.artifacts.length + ' artifacts, version ' + manifest.version + ')');
  if (sumsPath) console.log(' ' + path.relative(ROOT, sumsPath));
  for (const a of manifest.artifacts) console.log('  ' + a.sha256.slice(0, 16) + '…  ' + a.name + '  ' + a.size + ' B');
}

if (require.main === module) {
  try { main(); } catch (e) { console.error('release-manifest: ' + e.message); process.exit(1); }
}

module.exports = { buildManifest, checksums, collectFiles, writeManifest, sha256 };
