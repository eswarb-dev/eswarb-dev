import { copyFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const repo = path.resolve(root, '..');
for (const file of ['assets/profile/portrait.webp', 'info-card.svg', 'github-stats.svg', 'leetcode-stats.svg']) {
  const destination = path.join(root, 'public', file);
  await mkdir(path.dirname(destination), { recursive: true });
  await copyFile(path.join(repo, file), destination);
}
await copyFile(path.join(root, 'REACT_BITS_LICENSE.md'), path.join(root, 'public', 'REACT_BITS_LICENSE.md'));
