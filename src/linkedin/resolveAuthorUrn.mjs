/**
 * Resolves the LinkedIn person URN via env override or OIDC /v2/userinfo.
 */
export async function resolveAuthorUrn({ accessToken, configuredUrn, fetchImpl = fetch }) {
  if (configuredUrn) return configuredUrn;

  const res = await fetchImpl('https://api.linkedin.com/v2/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`LinkedIn userinfo failed (${res.status}): ${errText}`);
  }

  const data = await res.json();
  if (!data?.sub) {
    throw new Error('LinkedIn userinfo response missing "sub" field');
  }
  return `urn:li:person:${data.sub}`;
}
