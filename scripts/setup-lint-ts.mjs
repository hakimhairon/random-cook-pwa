// Side-by-side TypeScript for the linter.
// typescript-eslint 8.65.0 refuses TS 7.0 (it targets TS >=7.1), while the
// project toolchain is pinned to TypeScript 7.0.2. Per the TS 7.0 announcement
// ("running side-by-side with TypeScript 6.0"), we place a TS 6.0.3 copy inside
// typescript-eslint's own node_modules so ESLint uses the TS 6 API, while `tsc`
// and the build keep using the root TypeScript 7.0.2.
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, cpSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';

const TS_VERSION = '6.0.3';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const nm = join(root, 'node_modules');

// Destinations whose package resolves `typescript` from here first.
const targets = [
  join(nm, 'typescript-eslint', 'node_modules', 'typescript'),
  join(nm, '@typescript-eslint', 'node_modules', 'typescript'),
  join(nm, 'ts-api-utils', 'node_modules', 'typescript'),
];

function alreadyInstalled() {
  return targets.every((t) => existsSync(join(t, 'package.json')));
}

if (!existsSync(join(nm, 'typescript-eslint'))) {
  // typescript-eslint not installed (e.g. production install); nothing to do.
  process.exit(0);
}

if (alreadyInstalled()) {
  process.exit(0);
}

const work = join(tmpdir(), `rc-ts6-${Date.now()}`);
mkdirSync(work, { recursive: true });
try {
  execSync(`npm pack typescript@${TS_VERSION} --pack-destination "${work}"`, {
    stdio: 'ignore',
  });
  const tarball = readdirSync(work).find((f) => f.endsWith('.tgz'));
  if (!tarball) throw new Error('Failed to download typescript tarball.');
  execSync(`tar -xzf "${join(work, tarball)}" -C "${work}"`, { stdio: 'ignore' });
  const extracted = join(work, 'package');
  for (const target of targets) {
    rmSync(target, { recursive: true, force: true });
    mkdirSync(dirname(target), { recursive: true });
    cpSync(extracted, target, { recursive: true });
  }
  // eslint-disable-next-line no-console
  console.log(`Linter TypeScript ${TS_VERSION} nested for typescript-eslint.`);
} catch (err) {
  // eslint-disable-next-line no-console
  console.warn('Could not set up side-by-side TypeScript for lint:', err.message);
} finally {
  rmSync(work, { recursive: true, force: true });
}
