import http from 'node:http';
import crypto from 'node:crypto';
import { exchangeCode, buildAuthUrl } from './auth-exchange.mjs';

const PORT = 3456;
const REDIRECT_URI = `http://localhost:${PORT}/callback`;
const clientId = (process.env.LINKEDIN_CLIENT_ID || '').trim();
const clientSecret = (process.env.LINKEDIN_CLIENT_SECRET || '').trim();

if (!clientId || !clientSecret) {
  console.error('Set LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET in .env first.');
  process.exit(1);
}

const state = crypto.randomBytes(16).toString('hex');
const authUrl = buildAuthUrl({ clientId, redirectUri: REDIRECT_URI, state });

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  if (url.pathname !== '/callback') return res.end('Waiting for /callback...');
  if (url.searchParams.get('state') !== state) return res.writeHead(400).end('Invalid state.');
  const code = url.searchParams.get('code');
  if (!code) return res.writeHead(400).end(url.searchParams.get('error_description') || 'No code');

  try {
    const out = await exchangeCode({ code, clientId, clientSecret, redirectUri: REDIRECT_URI });
    console.log('\n=== SAVE THESE TO GITHUB SECRETS ===');
    console.log(`LINKEDIN_ACCESS_TOKEN=${out.accessToken}`);
    console.log(`LINKEDIN_PERSON_URN=${out.authorUrn}`);
    console.log(`Token validity: ~${out.expiresInDays} days\n`);
    res.end('Success! Check your terminal and close this tab.');
  } catch (err) {
    console.error(err.message);
    res.writeHead(500).end('Token exchange failed. Check terminal.');
  } finally {
    server.close();
  }
});

server.listen(PORT, () => {
  console.log(`\nOpen this URL in your browser to authorize LinkedIn:\n${authUrl}\n`);
});
