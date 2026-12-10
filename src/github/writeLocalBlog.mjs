import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * Writes the generated Markdown blog inside the local repository workspace.
 */
export async function writeLocalBlog({ repoPath, content, rootDir = process.cwd() }) {
  const targetPath = path.join(rootDir, ...repoPath.split('/'));
  await mkdir(path.dirname(targetPath), { recursive: true });
  await writeFile(targetPath, content, 'utf8');
  return targetPath;
}
