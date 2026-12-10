const MAX_COMMENTARY_CHARS = 2950;

/**
 * Formats the LinkedIn commentary text and safely enforces character limits.
 */
export function formatCommentary(linkedInPost, blogUrl) {
  const suffix = blogUrl ? `\n\nRead the full blog on GitHub:\n${blogUrl}` : '';
  const maxBody = MAX_COMMENTARY_CHARS - suffix.length;
  const trimmedBody = linkedInPost.length > maxBody
    ? `${linkedInPost.slice(0, Math.max(0, maxBody - 3)).trimEnd()}...`
    : linkedInPost;
  return `${trimmedBody}${suffix}`;
}

/**
 * Publishes a post to LinkedIn via the versioned /rest/posts endpoint.
 */
export async function publishPost({
  accessToken,
  authorUrn,
  apiVersion,
  linkedInPost,
  blogUrl,
  fetchImpl = fetch,
}) {
  const commentary = formatCommentary(linkedInPost, blogUrl);
  const res = await fetchImpl('https://api.linkedin.com/rest/posts', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Linkedin-Version': apiVersion,
      'X-Restli-Protocol-Version': '2.0.0',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      author: authorUrn,
      commentary,
      visibility: 'PUBLIC',
      distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] },
      lifecycleState: 'PUBLISHED',
      isReshareDisabledByAuthor: false,
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    const hint = res.status === 426 ? ' (Update LINKEDIN_API_VERSION to YYYYMM)' : '';
    throw new Error(`LinkedIn post failed (${res.status})${hint}: ${errText}`);
  }
  return res.headers.get('x-restli-id') || 'published';
}
