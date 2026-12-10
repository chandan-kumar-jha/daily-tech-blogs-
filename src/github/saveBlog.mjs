import { writeLocalBlog } from './writeLocalBlog.mjs';
import { pushRemoteBlog } from './pushRemoteBlog.mjs';

/**
 * Saves blog Markdown and optional PNG card to remote or local GitHub repo.
 */
export async function saveBlogToGithub({ config, blogFile, title, imageBuffer }) {
  if (config.targetGithubRepo) {
    if (imageBuffer) {
      await pushRemoteBlog({
        repo: config.targetGithubRepo, branch: config.targetGithubBranch,
        token: config.targetGithubToken, repoPath: blogFile.imageRepoPath,
        content: imageBuffer, title: `${title} (cover)`,
      });
    }
    const url = await pushRemoteBlog({
      repo: config.targetGithubRepo, branch: config.targetGithubBranch,
      token: config.targetGithubToken, repoPath: blogFile.repoPath,
      content: blogFile.content, title,
    });
    console.log(`Pushed remote blog: ${url}`);
    return url;
  }

  if (imageBuffer) {
    await writeLocalBlog({ repoPath: blogFile.imageRepoPath, content: imageBuffer });
  }
  const localPath = await writeLocalBlog({ repoPath: blogFile.repoPath, content: blogFile.content });
  console.log(`Wrote local blog: ${localPath}`);
  return config.currentGithubRepo
    ? `https://github.com/${config.currentGithubRepo}/blob/${config.targetGithubBranch}/${blogFile.repoPath}`
    : '';
}
