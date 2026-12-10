import test from 'node:test';
import assert from 'node:assert/strict';
import { generateJson } from '../src/ai/geminiClient.mjs';

test('routes AQ. keys to Vertex AI Express endpoint with user role', async () => {
  let seenUrl = '';
  let seenBody = null;
  const fakeFetch = async (url, opts) => {
    seenUrl = url;
    seenBody = JSON.parse(opts.body);
    return {
      ok: true,
      json: async () => ({ candidates: [{ content: { parts: [{ text: '{"ok":true}' }] } }] }),
    };
  };

  const out = await generateJson({ apiKey: 'AQ.test123', model: 'gemini-2.5-flash', prompt: 'hi', fetchImpl: fakeFetch });
  assert.deepEqual(out, { ok: true });
  assert.match(seenUrl, /^https:\/\/aiplatform\.googleapis\.com\/v1\/publishers\/google\/models\/gemini-2\.5-flash:generateContent$/);
  assert.equal(seenBody.contents[0].role, 'user');
});

test('falls back to second comma-separated key on 429 rate limit', async () => {
  const seenUrls = [];
  const fakeFetch = async (url) => {
    seenUrls.push(url);
    if (seenUrls.length === 1) return { ok: false, status: 429, text: async () => 'rate limited' };
    return {
      ok: true,
      json: async () => ({ candidates: [{ content: { parts: [{ text: '{"ok":2}' }] } }] }),
    };
  };

  const out = await generateJson({ apiKey: 'AQ.first, AIzaSecond', model: 'gemini-2.5-flash', prompt: 'hi', fetchImpl: fakeFetch });
  assert.deepEqual(out, { ok: 2 });
  assert.equal(seenUrls.length, 2);
  assert.match(seenUrls[1], /^https:\/\/generativelanguage\.googleapis\.com\//);
});
