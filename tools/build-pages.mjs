import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const repoName = process.env.PAGES_REPO_NAME ?? 'angular-engineering-showcase';
const baseRoot = process.env.PAGES_BASE_PATH ?? `/${repoName}/`;
const publishDir = join(root, 'dist', 'pages');

const apps = [
  { name: 'showcase', outDir: '' },
  { name: 'broadcast-channel-demo', outDir: 'broadcast-channel-demo' },
  { name: 'web-worker-demo', outDir: 'web-worker-demo' },
  { name: 'service-worker-demo', outDir: 'service-worker-demo' },
  { name: 'signals-demo', outDir: 'signals-demo' },
  { name: 'pwa-demo', outDir: 'pwa-demo' },
  { name: 'ssr-demo', outDir: 'ssr-demo' },
  { name: 'performance-demo', outDir: 'performance-demo' },
  { name: 'forms-architecture-demo', outDir: 'forms-architecture-demo' },
  { name: 'testing-demo', outDir: 'testing-demo' },
  { name: 'pixi-particles-demo', outDir: 'pixi-particles-demo', bundler: 'vite' },
];

function run(command, args, env = process.env) {
  const result = spawnSync(command, args, {
    cwd: root,
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env,
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function normalizeBase(value) {
  return value.endsWith('/') ? value : `${value}/`;
}

function browserOutput(appName) {
  const browserDir = join(root, 'dist', 'apps', appName, 'browser');
  return existsSync(browserDir) ? browserDir : join(root, 'dist', 'apps', appName);
}

rmSync(publishDir, { recursive: true, force: true });
mkdirSync(publishDir, { recursive: true });

for (const app of apps) {
  const baseHref = normalizeBase(`${baseRoot}${app.outDir}`);
  if (app.bundler === 'vite') {
    // Vite ignores Angular --base-href; pass the Pages path through the Vite config instead.
    run('npx', ['nx', 'build', app.name], { ...process.env, PAGES_DEMO_BASE: baseHref });
  } else {
    run('npx', ['nx', 'build', app.name, '--configuration=production', `--base-href=${baseHref}`]);
  }

  const destination = app.outDir ? join(publishDir, app.outDir) : publishDir;
  mkdirSync(destination, { recursive: true });
  cpSync(browserOutput(app.name), destination, { recursive: true });
}

cpSync(join(publishDir, 'index.html'), join(publishDir, '404.html'));
writeFileSync(join(publishDir, '.nojekyll'), '');

console.log(`GitHub Pages artifact prepared at ${publishDir}`);
