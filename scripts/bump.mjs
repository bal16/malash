#!/usr/bin/env node
/**
 * Synchronizes version across package.json and public/manifest.json.
 * Usage: node scripts/bump.mjs <patch|minor|major|X.Y.Z>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const arg = process.argv[2];
if (!arg) {
  console.error('Usage: node scripts/bump.mjs <patch|minor|major|X.Y.Z>');
  process.exit(1);
}

const root = resolve(import.meta.dirname, '..');
const pkgPath = resolve(root, 'package.json');
const manifestPath = resolve(root, 'public/manifest.json');

const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

const current = manifest.version || pkg.version;
const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(current);
if (!match) {
  console.error(`Invalid current version: ${current}`);
  process.exit(1);
}

let [, major, minor, patch] = match.map(Number);

let next;
if (arg === 'major') {
  next = `${major + 1}.0.0`;
} else if (arg === 'minor') {
  next = `${major}.${minor + 1}.0`;
} else if (arg === 'patch') {
  next = `${major}.${minor}.${patch + 1}`;
} else if (/^\d+\.\d+\.\d+$/.test(arg)) {
  next = arg;
} else {
  console.error(`Invalid version argument: ${arg}`);
  process.exit(1);
}

pkg.version = next;
manifest.version = next;

writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

console.log(`Updated version: ${current} -> ${next} (package.json, public/manifest.json)`);
