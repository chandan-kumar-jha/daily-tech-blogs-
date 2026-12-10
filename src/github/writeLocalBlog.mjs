import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * Writes UTF-8 text or binary Buffer content inside the local workspace.
 */
export async function writeLocalBlog({ repoPath, content, rootDir = process.cwd() }) {
  const targetPath = path.join(rootDir, ...repoPath.split('/'));
  await mkdir(path.dirname(targetPath), { recursive: true });
  await writeFile(targetPath, content, Buffer.isBuffer(content) ? undefined : 'utf8');
  return targetPath;
}
