import test from 'node:test';
import assert from 'node:assert/strict';
import { renderCardPng } from '../src/image/renderCardPng.mjs';
import { uploadImage } from '../src/linkedin/uploadImage.mjs';
import { publishPost } from '../src/linkedin/publishPost.mjs';

test('renderCardPng outputs a valid 1200x630 PNG buffer', () => {
  const png = renderCardPng({
    title: 'Stop Overusing useEffect in React', slug: 'stop-overusing-useeffect',
    category: 'REACT PATTERNS', subtitle: 'Compute derived state during render.',
    beforeLabel: 'Before: Extra Render', beforeCode: ['useEffect(() => setFull(a + b), [a, b]);'],
    afterLabel: 'After: Derived Value', afterCode: ['const full = `${a} ${b}`;'],
    highlights: ['Zero Extra Renders', 'Simpler Data Flow', 'Fewer Bugs'],
  });
  assert.ok(Buffer.isBuffer(png));
  assert.deepEqual([...png.subarray(0, 4)], [0x89, 0x50, 0x4e, 0x47]);
  assert.ok(png.length > 10000);
});

test('uploadImage initializes and PUTs binary without Authorization header', async () => {
  const calls = [];
  const fakeFetch = async (url, opts) => {
    calls.push({ url, opts });
    return calls.length === 1
      ? { ok: true, json: async () => ({ value: { uploadUrl: 'https://dms.li/up', image: 'urn:li:image:99' } }) }
      : { ok: true };
  };
  const urn = await uploadImage({
    accessToken: 'tok', authorUrn: 'urn:li:person:abc', apiVersion: '202610',
    pngBuffer: Buffer.from('png'), fetchImpl: fakeFetch,
  });
  assert.equal(urn, 'urn:li:image:99');
  assert.equal(calls[1].opts.method, 'PUT');
  assert.equal(calls[1].opts.headers.Authorization, undefined);
});

test('publishPost attaches content.media when imageUrn is passed', async () => {
  let sentBody = null;
  const fakeFetch = async (_url, opts) => {
    sentBody = JSON.parse(opts.body);
    return { ok: true, headers: new Headers({ 'x-restli-id': 'urn:li:share:456' }) };
  };
  await publishPost({
    accessToken: 'tok', authorUrn: 'urn:li:person:abc', apiVersion: '202610',
    linkedInPost: 'Hi', blogUrl: '', imageUrn: 'urn:li:image:99', altText: 'Card', fetchImpl: fakeFetch,
  });
  assert.deepEqual(sentBody.content, { media: { id: 'urn:li:image:99', altText: 'Card' } });
});
