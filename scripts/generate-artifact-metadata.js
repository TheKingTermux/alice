#!/usr/bin/env node
'use strict';

/**
 * Generate the shared TheKingTermux artifact metadata contract for Alice.
 * Sidecars are adjacent to their source files: <filename>.metadata.json.
 * No source contents are copied into metadata; only SHA-256 identifiers are emitted.
 */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.resolve(__dirname, '..');
const EXCLUDED = new Set(['.git', 'node_modules', 'coverage', 'dist', 'build', '.cache']);
const EXTENSIONS = new Set([
  '.js', '.cjs', '.mjs', '.json', '.bat', '.cmd', '.ps1', '.psm1',
  '.yml', '.yaml', '.md', '.html', '.css', '.py', '.sh', '.toml', '.txt', '.patch', '.diff', '.lock',\n  '.kt', '.kts', '.cpp', '.h', '.hpp', '.c', '.cs', '.ts', '.java', '.go', '.rs', '.rb', '.php',\n  '.sql', '.swift', '.lua', '.dart', '.vue', '.svelte', '.jsx', '.tsx', '.gradle', '.ini', '.cfg',\n  '.properties', '.iss', '.def', '.rc'
]);
const SCHEMA = 'org.thekingtermux.artifact-metadata';

function iso(date) {
  return date.toISOString().replace(/\.\d{3}Z$/, 'Z');
}

function makeMetadata(file, stat, bytes, opts = {}) {
  const digest = crypto.createHash('sha256').update(bytes).digest('hex');
  const created = stat.birthtimeMs > 0 ? stat.birthtime : stat.mtime;
  return {
    schema: SCHEMA,
    schema_version: 1,
    author: 'TheKingTermux',
    owner: 'TheKingTermux',
    title: path.basename(file),
    subject: `First-party source artifact: ${path.relative(ROOT, file).split(path.sep).join('/')}`,
    created: iso(created),
    modified: iso(stat.mtime),
    keywords: ['TheKingTermux', 'Alice', 'source', path.extname(file).slice(1).toLowerCase(), `sha256:${digest}`].filter(Boolean).sort(),
    copyright: 'Copyright (c) TheKingTermux',
    archive_id: `SRC-${digest.slice(0, 24).toUpperCase()}`,
    signature: { status: 'unsigned', algorithm: null, signer: null, verified_at: null },
    trust: { status: 'not_applicable', authority: null, reason: 'Source file has no detached publisher signature.' }
  };
}

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.isDirectory() && EXCLUDED.has(entry.name)) continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file, files);
    else if (entry.isFile() && entry.name !== 'artifact-metadata.json' && EXTENSIONS.has(path.extname(entry.name).toLowerCase()) &&
             !entry.name.endsWith('.metadata.json')) files.push(file);
  }
  return files;
}

function generate(root = ROOT) {
  const files = walk(path.resolve(root));
  let generated = 0;
  for (const file of files) {
    const stat = fs.statSync(file);
    const bytes = fs.readFileSync(file);
    const metadata = makeMetadata(file, stat, bytes);
    const target = `${file}.metadata.json`;
    fs.writeFileSync(target, `${JSON.stringify(metadata, null, 2)}
`, { encoding: 'utf8', mode: 0o644 });
    generated++;
  }
  const pkgPath = path.join(root, 'package.json');
  if (fs.existsSync(pkgPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    const stat = fs.statSync(pkgPath);
    const metadata = makeMetadata(pkgPath, stat, fs.readFileSync(pkgPath));
    metadata.author = pkg.author || metadata.author;
    metadata.title = pkg.name || 'Alice WhatsApp Bot';
    metadata.subject = pkg.description || 'First-party WhatsApp automation application';
    metadata.keywords = [...new Set([...(pkg.keywords || []), 'Alice', 'WhatsApp', 'Node.js'])].sort();
    metadata.copyright = `Copyright (c) TheKingTermux; package license: ${pkg.license || 'unspecified'}`;
    fs.writeFileSync(path.join(root, 'artifact-metadata.json'), `${JSON.stringify(metadata, null, 2)}\n`, 'utf8');
  }
  return generated;
}

if (require.main === module) {
  const root = process.argv[2] ? path.resolve(process.argv[2]) : ROOT;
  const count = generate(root);
  process.stdout.write(`Generated canonical metadata for ${count} source files.\n`);
}

module.exports = { generate, makeMetadata, SCHEMA };
