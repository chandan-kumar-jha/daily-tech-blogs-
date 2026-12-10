import { writeLocalBlog } from './writeLocalBlog.mjs';
import { pushRemoteBlog } from './pushRemoteBlog.mjs';

/**
 * Publishes the blog to a remote selected repo or writes it locally for Action push.
 */
export async function saveBlogToGithub({ config, blogFile, title }) {
  if (config.targetGithubRepo) {
    const url = await pushRemoteBlog({
      repo: config.targetGithubRepo,
      branch: config.targetGithubBranch,
      token: config.targetGithubToken,
      repoPath: blogFile.repoPath,
      content: blogFile.content,
      title,
    });
    console.log(`Pushed remote blog: ${url}`);
    return url;
  }

  const localPath = await writeLocalBlog({
    repoPath: blogFile.repoPath,
    content: blogFile.content,
  });
  console.log(`Wrote local blog: ${localPath}`);
  return config.currentGithubRepo
    ? `https://github.com/${config.currentGithubRepo}/blob/${config.targetGithubBranch}/${blogFile.repoPath}`
    : '';
}
