import { resolveAuthorUrn } from '../src/linkedin/resolveAuthorUrn.mjs';

/**
 * Builds the LinkedIn OAuth 2.0 authorization URL.
 */
export function buildAuthUrl({ clientId, redirectUri, state }) {
  const url = new URL('https://www.linkedin.com/oauth/v2/authorization');
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('state', state);
  url.searchParams.set('scope', 'openid profile w_member_social');
  return url.toString();
}

/**
 * Exchanges a LinkedIn OAuth authorization code for a 60-day access token.
 */
export async function exchangeCode({ code, clientId, clientSecret, redirectUri }) {
  const body = new URLSearchParams({
    grant_type: 'authorization_code', code, redirect_uri: redirectUri,
    client_id: clientId, client_secret: clientSecret,
  });
  const res = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  if (!res.ok) throw new Error(`Token exchange failed (${res.status}): ${await res.text()}`);

  const data = await res.json();
  const authorUrn = await resolveAuthorUrn({ accessToken: data.access_token });
  return {
    accessToken: data.access_token,
    expiresInDays: Math.round((data.expires_in || 0) / 86400),
    authorUrn,
  };
}
