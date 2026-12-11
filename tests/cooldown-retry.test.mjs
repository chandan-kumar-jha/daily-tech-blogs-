import test from 'node:test';
import assert from 'node:assert/strict';
import { shouldSkipByCooldown } from '../src/topics/cooldown.mjs';
import { generateJson } from '../src/ai/geminiClient.mjs';

test('skips when last publish was 22 minutes ago (< 120m cooldown)', () => {
  const now = new Date('2026-12-11T04:52:00Z');
  const used = [{ topic: 'A', publishedAt: '2026-12-11T04:30:00Z' }];
  const res = shouldSkipByCooldown(used, { cooldownMinutes: 120, now });
  assert.equal(res.skip, true);
  assert.equal(res.minutesSinceLast, 22);
});

test('allows publish after cooldown or when forceRun is true', () => {
  const now = new Date('2026-12-11T08:30:00Z');
  const old = [{ topic: 'A', publishedAt: '2026-12-11T04:30:00Z' }];
  assert.equal(shouldSkipByCooldown(old, { cooldownMinutes: 120, now }).skip, false);

  const recent = [{ topic: 'A', publishedAt: '2026-12-11T08:15:00Z' }];
  assert.equal(shouldSkipByCooldown(recent, { cooldownMinutes: 120, forceRun: true, now }).skip, false);
});

test('generateJson retries transient HTTP 503 and succeeds on attempt 2', async () => {
  let calls = 0;
  const fakeFetch = async () => {
    calls += 1;
    if (calls === 1) return { ok: false, status: 503, text: async () => 'high demand' };
    return {
      ok: true,
      json: async () => ({ candidates: [{ content: { parts: [{ text: '{"ok":true}' }] } }] }),
    };
  };
  const out = await generateJson({
    apiKey: 'AQ.key', model: 'gemini-3.5-flash-lite', prompt: 'hi',
    fetchImpl: fakeFetch, retryDelays: [1, 1], sleepImpl: async () => {},
  });
  assert.deepEqual(out, { ok: true });
  assert.equal(calls, 2);
});
