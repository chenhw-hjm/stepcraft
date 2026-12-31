import { execFileSync } from 'child_process';
import { existsSync, mkdirSync, rmSync, statSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const distDir = resolve(root, 'dist');
const releaseDir = resolve(root, 'release');
const zipPath = resolve(releaseDir, 'stepcraft-v1.0.0-chrome.zip');

if (!existsSync(distDir)) {
  console.error('dist/ not found. Run npm.cmd run build first.');
  process.exit(1);
}

mkdirSync(releaseDir, { recursive: true });
if (existsSync(zipPath)) rmSync(zipPath, { force: true });

if (process.platform === 'win32') {
  execFileSync(
    'powershell.exe',
    [
      '-NoProfile',
      '-Command',
      `Compress-Archive -Path '${distDir}\\*' -DestinationPath '${zipPath}' -Force`,
    ],
    { stdio: 'inherit' },
  );
} else {
  execFileSync('zip', ['-r', '-q', zipPath, '.'], { cwd: distDir, stdio: 'inherit' });
}

const kb = (statSync(zipPath).size / 1024).toFixed(1);
console.log(`✓ Packaged ${zipPath} (${kb} KB)`);
