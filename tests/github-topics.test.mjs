import test from 'node:test';
import assert from 'node:assert/strict';
import { buildBlogFile } from '../src/github/buildBlogFile.mjs';
import { peekTopic, markTopicUsed } from '../src/topics/topicStore.mjs';

test('buildBlogFile formats IST filename and YAML frontmatter', () => {
  const now = new Date('2026-12-10T04:30:00.000Z'); // 10:00 AM IST
  const file = buildBlogFile({
    title: 'Hello "React"', slug: 'hello-react', tags: ['react'], blogMarkdown: '# Hi', now,
  });
  assert.equal(file.fileName, '2026-12-10-1000-hello-react.md');
  assert.equal(file.repoPath, 'blogs/2026-12-10-1000-hello-react.md');
  assert.match(file.content, /title: "Hello \\"React\\""\ndate: "2026-12-10"/);
});

test('topicStore peeks and marks used topics cleanly', () => {
  const store = { queue: ['A', 'B'], used: [] };
  assert.equal(peekTopic(store), 'A');
  const next = markTopicUsed(store, 'A', '2026-12-10T00:00:00Z');
  assert.deepEqual(next.queue, ['B']);
  assert.equal(next.used.length, 1);
});
