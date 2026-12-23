#!/usr/bin/env node
/*
 * AETHER — build the published site into dist/.
 *
 *   dist/index.html            landing (site/)
 *   dist/components/           public component catalog (site/components/)
 *   dist/styles.css, main.js   landing assets
 *   dist/assets/aether/…       the design system the landing consumes
 *                              (tokens/aether.css + src/**)
 *   dist/storybook/…           Storybook static build
 *   dist/llms.txt              copied from repo root, when present
 *   dist/llms-full.txt         copied from repo root, when present
 *
 * Run AFTER the Storybook build:
 *   npm run build-storybook && node scripts/build-site.mjs
 * (package.json exposes this as `build:site`.)
 */
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const storybookStatic = join(root, 'storybook-static');

function fail(message) {
  console.error(`\n✗ build-site: ${message}\n`);
  process.exit(1);
}

function requirePath(path, hint) {
  if (!existsSync(path)) fail(`missing ${path.replace(`${root}/`, '')}. ${hint}`);
}

/* --- preconditions ---------------------------------------------------- */
if (!existsSync(join(storybookStatic, 'index.html'))) {
  fail(
    'storybook-static/index.html not found — build the Storybook first:\n' +
      '    npm run build-storybook && node scripts/build-site.mjs',
  );
}
requirePath(join(root, 'site', 'index.html'), 'The landing source lives in site/.');
requirePath(join(root, 'site', 'styles.css'), 'The landing source lives in site/.');
requirePath(join(root, 'site', 'main.js'), 'The landing source lives in site/.');
requirePath(join(root, 'site', 'components', 'index.html'), 'The component catalog lives in site/components/.');
requirePath(join(root, 'site', 'components', 'components.js'), 'The component catalog lives in site/components/.');
requirePath(join(root, 'site', 'components', 'catalog-core.js'), 'The component catalog lives in site/components/.');
requirePath(
  join(root, 'tokens', 'aether.css'),
  'Generate it with: npm run build:tokens',
);
requirePath(join(root, 'src', 'index.js'), 'The aet-* components live in src/.');
requirePath(join(root, 'src', 'components.css'), 'The aet-* components live in src/.');

/* --- assemble dist/ --------------------------------------------------- */
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

// Landing at the root.
cpSync(join(root, 'site'), dist, { recursive: true });

// The design system assets the landing imports (assets/aether/…).
const dsAssets = join(dist, 'assets', 'aether');
mkdirSync(join(dsAssets, 'tokens'), { recursive: true });
cpSync(join(root, 'tokens', 'aether.css'), join(dsAssets, 'tokens', 'aether.css'));
cpSync(join(root, 'src'), join(dsAssets, 'src'), { recursive: true });

// Storybook under /storybook/.
cpSync(storybookStatic, join(dist, 'storybook'), { recursive: true });

// Machine-readable docs for AI agents at the root, when the repo has them.
const copied = [];
const missing = [];
for (const name of ['llms.txt', 'llms-full.txt']) {
  const source = join(root, name);
  if (existsSync(source)) {
    cpSync(source, join(dist, name));
    copied.push(name);
  } else {
    missing.push(name);
  }
}
if (missing.length > 0) {
  console.warn(
    `⚠ build-site: ${missing.join(', ')} not found at repo root — ` +
      'the landing links to them, so add them before publishing.',
  );
}

/* --- report ----------------------------------------------------------- */
function countFiles(dir) {
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = countFiles(path);
      files += sub.files;
      bytes += sub.bytes;
    } else if (entry.isFile()) {
      files += 1;
      bytes += statSync(path).size;
    }
  }
  return { files, bytes };
}

const landing = countFiles(join(dist, 'assets'));
const storybook = countFiles(join(dist, 'storybook'));
const total = countFiles(dist);
const mb = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;

console.log('✓ build-site: dist/ assembled');
console.log('  /                 landing (site/ → dist/)');
console.log('  /components/      public component catalog (manifest-driven)');
console.log(`  /assets/aether/   tokens + src (${landing.files} files, ${mb(landing.bytes)})`);
console.log(`  /storybook/       Storybook (${storybook.files} files, ${mb(storybook.bytes)})`);
for (const name of copied) console.log(`  /${name}  copied from repo root`);
console.log(`  total             ${total.files} files, ${mb(total.bytes)}`);
