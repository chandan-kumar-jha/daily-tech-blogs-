import test from 'node:test';
import assert from 'node:assert/strict';
import { generateJson } from '../src/ai/geminiClient.mjs';

test('calls AI Studio endpoint with AQ. key and user role', async () => {
  let seenUrl = '';
  let seenHeaders = null;
  let seenBody = null;
  const fakeFetch = async (url, opts) => {
    seenUrl = url;
    seenHeaders = opts.headers;
    seenBody = JSON.parse(opts.body);
    return {
      ok: true,
      json: async () => ({ candidates: [{ content: { parts: [{ text: '{"ok":true}' }] } }] }),
    };
  };

  const out = await generateJson({
    apiKey: 'AQ.test123', model: 'gemini-3.5-flash-lite', prompt: 'hi', fetchImpl: fakeFetch,
  });
  assert.deepEqual(out, { ok: true });
  assert.match(seenUrl, /^https:\/\/generativelanguage\.googleapis\.com\/v1beta\/models\/gemini-3\.5-flash-lite:generateContent$/);
  assert.equal(seenHeaders['x-goog-api-key'], 'AQ.test123');
  assert.equal(seenBody.contents[0].role, 'user');
});

test('falls back to second comma-separated key on 429 rate limit', async () => {
  const seenKeys = [];
  const fakeFetch = async (_url, opts) => {
    seenKeys.push(opts.headers['x-goog-api-key']);
    if (seenKeys.length === 1) return { ok: false, status: 429, text: async () => 'rate limited' };
    return {
      ok: true,
      json: async () => ({ candidates: [{ content: { parts: [{ text: '{"ok":2}' }] } }] }),
    };
  };

  const out = await generateJson({
    apiKey: 'AQ.first, AIzaSecond', model: 'gemini-3.5-flash-lite', prompt: 'hi', fetchImpl: fakeFetch,
  });
  assert.deepEqual(out, { ok: 2 });
  assert.deepEqual(seenKeys, ['AQ.first', 'AIzaSecond']);
});
