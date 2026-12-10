import { readFile, writeFile } from 'node:fs/promises';

/**
 * Reads the topics queue JSON file, returning an empty store if missing.
 */
export async function readTopics(filePath) {
  try {
    const raw = await readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      queue: Array.isArray(parsed.queue) ? parsed.queue : [],
      used: Array.isArray(parsed.used) ? parsed.used : [],
    };
  } catch (err) {
    if (err.code === 'ENOENT') return { queue: [], used: [] };
    throw err;
  }
}

/**
 * Writes the updated topics store back to disk.
 */
export async function writeTopics(filePath, data) {
  const formatted = `${JSON.stringify(data, null, 2)}\n`;
  await writeFile(filePath, formatted, 'utf8');
}

/**
 * Returns the next queued topic without mutating the store.
 */
export function peekTopic(data) {
  return data.queue[0] || null;
}

/**
 * Returns a new store object with the topic moved from queue to used.
 */
export function markTopicUsed(data, topic, timestamp = new Date().toISOString()) {
  const nextQueue = data.queue.filter((item, idx) => !(idx === 0 && item === topic));
  return {
    queue: nextQueue,
    used: [...data.used, { topic, publishedAt: timestamp }],
  };
}
