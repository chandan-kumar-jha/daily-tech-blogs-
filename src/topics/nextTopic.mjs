import { readTopics, writeTopics, peekTopic } from './topicStore.mjs';
import { refillTopics } from './refillTopics.mjs';

/**
 * Loads the topic store and refills the queue via Gemini if empty.
 */
export async function getNextTopic({ topicsPath, apiKey, model }) {
  let store = await readTopics(topicsPath);
  if (store.queue.length === 0) {
    console.log('Topic queue empty. Asking Gemini for 10 fresh topics...');
    const fresh = await refillTopics({ usedTopics: store.used, apiKey, model });
    store = { ...store, queue: fresh };
    await writeTopics(topicsPath, store);
  }
  return { store, topic: peekTopic(store) };
}
