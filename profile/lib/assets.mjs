import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

export const ASSET_RETENTION = 3;

export function contentHash(content, length = 8) {
  return crypto.createHash('sha256').update(content, 'utf8').digest('hex').slice(0, length);
}

export async function publishVersionedAsset(directory, logicalName, content, retention = ASSET_RETENTION) {
  await fs.mkdir(directory, { recursive: true });
  const hash = contentHash(content);
  const filename = `${logicalName}-${hash}.svg`;
  const target = path.join(directory, filename);
  try {
    await fs.access(target);
  } catch {
    await fs.writeFile(target, content, 'utf8');
  }

  const legacy = path.join(directory, `${logicalName}.svg`);
  await fs.rm(legacy, { force: true });
  const versions = (await fs.readdir(directory))
    .filter(file => new RegExp(`^${logicalName.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}-[a-f0-9]{8}\\.svg$`).test(file))
    .map(file => path.join(directory, file));
  const dated = await Promise.all(versions.map(async file => ({ file, time: (await fs.stat(file)).mtimeMs })));
  dated.sort((a, b) => b.time - a.time || b.file.localeCompare(a.file));
  for (const item of dated.slice(retention)) await fs.rm(item.file, { force: true });
  return filename;
}
