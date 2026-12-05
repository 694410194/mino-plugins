import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { identityErrors, npmPack, packedEntryErrors } from './plugin-artifacts.mjs';
import { syncHostDeps } from './sync-hostdeps.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const packagesDir = join(root, 'packages');
syncHostDeps({ check: true });
const failures = [];
const args = process.argv.slice(2);
let sourceOnly = false;
let out = 'dist';

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--source-only') {
    sourceOnly = true;
  } else if (args[i] === '--out' && args[i + 1]) {
    out = args[++i];
  } else {
    console.error(`Unknown or incomplete argument: ${args[i]}`);
    process.exit(2);
  }
}

const outDir = resolve(root, out);
const recordFailure = message => {
  failures.push(message);
  console.error(`FAIL ${message}`);
};

const packages = [];
for (const dir of readdirSync(packagesDir).sort()) {
  const packageDir = join(packagesDir, dir);
  const manifestPath = join(packageDir, 'package.json');
  if (!existsSync(manifestPath)) continue;

  const entry = { dir, packageDir, pkg: null };
  packages.push(entry);
  let pkg;
  try {
    pkg = JSON.parse(readFileSync(manifestPath, 'utf8'));
  } catch (error) {
    recordFailure(`${dir}: invalid package.json: ${error.message}`);
    continue;
  }

  entry.pkg = pkg;
  for (const error of identityErrors(pkg)) recordFailure(`${dir}: ${error}`);
  if (typeof pkg.version !== 'string' || pkg.version.length === 0) {
    recordFailure(`${dir}: package version is missing`);
  }

  const patchPath = join(packageDir, 'cordis.patch.yml');
  if (!existsSync(patchPath)) {
    recordFailure(`${dir}: missing cordis.patch.yml`);
  } else if (typeof pkg.name === 'string') {
    try {
      const patch = readFileSync(patchPath, 'utf8');
      // A row naming the package itself or a subpath export of it (multi-face packages expose e.g. ./deepseek-harness as the DSH entry).
      const nameLine = new RegExp(`^[\\t ]*name:[\\t ]*['"]?${pkg.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:/[^'"\\s]*)?['"]?[\\t ]*$`, 'm');
      if (!nameLine.test(patch)) {
        recordFailure(`${dir}: cordis.patch.yml has no name matching ${pkg.name}`);
      }
    } catch (error) {
      recordFailure(`${dir}: cannot read cordis.patch.yml: ${error.message}`);
    }
  }

  try {
    const licenseFiles = readdirSync(packageDir).filter(name => /^(LICENSE|LICENCE|COPYING)/i.test(name));
    if (licenseFiles.length === 0) recordFailure(`${dir}: missing LICENSE*/LICENCE*/COPYING* file`);
  } catch (error) {
    recordFailure(`${dir}: cannot inspect license files: ${error.message}`);
  }
}

if (packages.length === 0) recordFailure('no plugin manifests found');

if (!sourceOnly && failures.length === 0) {
  // Refuse to clear an arbitrary existing path supplied by --out.
  mkdirSync(outDir);
  const packed = new Set();
  for (const { dir, packageDir, pkg } of packages) {
    try {
      const inventory = npmPack(packageDir, { output: outDir });
      if (packed.has(inventory.filename)) recordFailure(`${dir}: duplicate tarball ${inventory.filename}`);
      packed.add(inventory.filename);
      for (const error of packedEntryErrors(pkg, inventory)) recordFailure(`${dir}: ${error}`);
    } catch (error) {
      recordFailure(`${dir}: npm pack failed: ${error.message}`);
    }
  }
  if (packed.size !== packages.length) recordFailure(`expected ${packages.length} tarballs, found ${packed.size}`);
  try {
    execFileSync(process.execPath, [join(root, 'scripts', 'verify-tarball-client-ids.cjs'), outDir], { stdio: 'inherit' });
  } catch (error) {
    recordFailure(`verify packed client ids: ${error.message}`);
  }
}

console.log(`verify-all: ${packages.length} packages, ${failures.length} failures (${sourceOnly ? 'source' : 'packed'})`);
if (failures.length) process.exitCode = 1;
