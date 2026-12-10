import test from 'node:test';
import assert from 'node:assert/strict';
import { formatCommentary, publishPost } from '../src/linkedin/publishPost.mjs';
import { generateBlog } from '../src/ai/generateBlog.mjs';

test('formatCommentary appends GitHub link and respects 2950 char cap', () => {
  const longText = 'x'.repeat(3000);
  const formatted = formatCommentary(longText, 'https://github.com/u/r/blob/main/blogs/a.md');
  assert.ok(formatted.length <= 2950);
  assert.ok(formatted.includes('https://github.com/u/r/blob/main/blogs/a.md'));
});

test('generateBlog parses Gemini JSON and sanitizes slug', async () => {
  const fakeFetch = async () => ({
    ok: true,
    json: async () => ({
      candidates: [{ content: { parts: [{ text: JSON.stringify({
        title: 'Clean Async', slug: 'Clean Async!!', tags: ['js'],
        blogMarkdown: '## Body', linkedInPost: 'Post #js',
      }) }] } }],
    }),
  });
  const blog = await generateBlog({ topic: 'Async', apiKey: 'k', model: 'm', fetchImpl: fakeFetch });
  assert.equal(blog.slug, 'clean-async');
});

test('publishPost sends required LinkedIn /rest/posts headers', async () => {
  let seenHeaders;
  const fakeFetch = async (_url, opts) => {
    seenHeaders = opts.headers;
    return { ok: true, headers: new Headers({ 'x-restli-id': 'urn:li:share:123' }) };
  };
  const id = await publishPost({
    accessToken: 'tok', authorUrn: 'urn:li:person:abc', apiVersion: '202610',
    linkedInPost: 'Hello', blogUrl: '', fetchImpl: fakeFetch,
  });
  assert.equal(id, 'urn:li:share:123');
  assert.equal(seenHeaders['Linkedin-Version'], '202610');
  assert.equal(seenHeaders['X-Restli-Protocol-Version'], '2.0.0');
});
