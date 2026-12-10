/**
 * Pushes a Markdown blog or PNG asset to a selected GitHub repo via Contents API.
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
  const encoded = Buffer.isBuffer(content)
    ? content.toString('base64')
    : Buffer.from(content, 'utf8').toString('base64');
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
    body: JSON.stringify({ message: `feat(blog): ${title}`, content: encoded, branch }),
  });

  if (!res.ok) {
    throw new Error(`GitHub Contents API failed (${res.status}): ${await res.text()}`);
  }
  const data = await res.json();
  return data?.content?.html_url || `https://github.com/${repo}/blob/${branch}/${repoPath}`;
}
