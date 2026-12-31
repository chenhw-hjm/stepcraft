import { build } from 'vite';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

async function main() {
  // 1. Build background service worker as a single ES module
  await build({
    configFile: false,
    root,
    build: {
      outDir: resolve(root, 'dist'),
      emptyOutDir: false,
      sourcemap: false,
      lib: {
        entry: resolve(root, 'src/background/index.ts'),
        formats: ['es'],
        fileName: () => 'background.js',
      },
      rollupOptions: {
        output: {
          inlineDynamicImports: true,
        },
      },
    },
  });

  // 2. Build content script as a fully self-contained IIFE (ZERO imports)
  await build({
    configFile: false,
    root,
    build: {
      outDir: resolve(root, 'dist'),
      emptyOutDir: false,
      sourcemap: false,
      lib: {
        entry: resolve(root, 'src/content/index.ts'),
        name: 'StepCraftContent',
        formats: ['iife'],
        fileName: () => 'content.js',
      },
      rollupOptions: {
        output: {
          inlineDynamicImports: true,
        },
      },
    },
  });

  // 3. Sanity-check content.js has no bare ES import statements
  const contentCode = readFileSync(resolve(root, 'dist/content.js'), 'utf8');
  if (/^\s*import\s+/m.test(contentCode)) {
    throw new Error('dist/content.js must be self-contained IIFE with zero import statements!');
  }

  // 4. Copy manifest & icons into dist
  const publicDir = resolve(root, 'public');
  const distDir = resolve(root, 'dist');
  mkdirSync(resolve(distDir, 'icons'), { recursive: true });
  copyFileSync(resolve(publicDir, 'manifest.json'), resolve(distDir, 'manifest.json'));
  if (existsSync(resolve(publicDir, 'icons'))) {
    cpSync(resolve(publicDir, 'icons'), resolve(distDir, 'icons'), { recursive: true });
  }

  console.log('✓ Extension scripts built (background.js + content.js IIFE) and manifest/icons copied.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
