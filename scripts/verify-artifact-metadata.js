#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { SCHEMA } = require('./generate-artifact-metadata');

const ROOT = path.resolve(__dirname, '..');
const EXCLUDED = new Set(['.git', 'node_modules', 'coverage', 'dist', 'build', '.cache']);
const EXTENSIONS = new Set(['.js', '.cjs', '.mjs', '.json', '.bat', '.cmd', '.ps1', '.psm1', '.yml', '.yaml', '.md', '.html', '.css', '.py', '.sh', '.toml', '.txt', '.patch', '.diff', '.lock', '.kt', '.kts', '.cpp', '.h', '.hpp', '.c', '.cs', '.ts', '.java', '.go', '.rs', '.rb', '.php', '.sql', '.swift', '.lua', '.dart', '.vue', '.svelte', '.jsx', '.tsx', '.gradle', '.ini', '.cfg', '.properties', '.iss', '.def', '.rc']);
const REQUIRED = ['author', 'owner', 'title', 'subject', 'created', 'modified', 'keywords', 'copyright', 'archive_id', 'signature', 'trust'];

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

function fail(message) {
  process.stderr.write(`METADATA ERROR: ${message}\n`);
  process.exitCode = 1;
}

let checked = 0;
for (const file of walk(ROOT)) {
  const sidecar = `${file}.metadata.json`;
  if (!fs.existsSync(sidecar)) {
    fail(`Missing sidecar for ${path.relative(ROOT, file)}`);
    continue;
  }
  try {
    const metadata = JSON.parse(fs.readFileSync(sidecar, 'utf8'));
    if (metadata.schema !== SCHEMA || metadata.schema_version !== 1) throw new Error('unsupported schema');
    for (const key of REQUIRED) if (!(key in metadata)) throw new Error(`missing field ${key}`);
    if (!Array.isArray(metadata.keywords)) throw new Error('keywords must be an array');
    if (!metadata.signature || !metadata.trust) throw new Error('signature/trust objects are required');
    if (metadata.signature.status !== 'valid' && metadata.trust.status === 'trusted') throw new Error('unverified signature cannot be trusted');
    const digest = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    if (metadata.archive_id !== `SRC-${digest.slice(0, 24).toUpperCase()}`) throw new Error('Archive ID does not match current file content');
    checked++;
  } catch (error) {
    fail(`${path.relative(ROOT, sidecar)}: ${error.message}`);
  }
}
const artifact = path.join(ROOT, 'artifact-metadata.json');
if (!fs.existsSync(artifact)) fail('Missing package-level artifact-metadata.json');
else {
  try {
    const metadata = JSON.parse(fs.readFileSync(artifact, 'utf8'));
    if (metadata.schema !== SCHEMA || metadata.schema_version !== 1) throw new Error('unsupported package metadata schema');
    for (const key of REQUIRED) if (!(key in metadata)) throw new Error(`missing field ${key}`);
  } catch (error) { fail(`artifact-metadata.json: ${error.message}`); }
}
if (process.exitCode) process.stderr.write('Artifact metadata validation failed.\n');
else process.stdout.write(`Validated canonical metadata for ${checked} source files and package manifest.\n`);
