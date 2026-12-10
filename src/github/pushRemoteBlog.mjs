/**
 * Pushes a generated Markdown blog to a selected GitHub repository via Contents API.
 */
export async function pushRemoteBlog({
  repo,
  branch = 'main',
  token,
  repoPath,
  content,
  title,
  fetchImpl = fetch,
}) {
  const url = `https://api.github.com/repos/${repo}/contents/${repoPath}`;
  const res = await fetchImpl(url, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'auto-blog-publisher',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: `feat(blog): ${title}`,
      content: Buffer.from(content, 'utf8').toString('base64'),
      branch,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GitHub Contents API failed (${res.status}): ${errText}`);
  }

  const data = await res.json();
  return data?.content?.html_url || `https://github.com/${repo}/blob/${branch}/${repoPath}`;
}
