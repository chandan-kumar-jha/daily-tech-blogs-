import { readTopics, writeTopics, peekTopic } from './topicStore.mjs';
import { refillTopics } from './refillTopics.mjs';
import { shouldSkipByCooldown } from './cooldown.mjs';

/**
 * Loads topic store, enforces cooldown guard, and refills queue via Gemini if empty.
 */
export async function getNextTopic({
  topicsPath, apiKey, model, cooldownMinutes = 120, forceRun = false, dryRun = false,
}) {
  let store = await readTopics(topicsPath);
  if (!dryRun) {
    const guard = shouldSkipByCooldown(store.used, { cooldownMinutes, forceRun });
    if (guard.skip) {
      return { skipped: true, minutesSinceLast: guard.minutesSinceLast, store, topic: null };
    }
  }

  if (store.queue.length === 0) {
    console.log('Topic queue empty. Asking Gemini for 10 fresh topics...');
    const fresh = await refillTopics({ usedTopics: store.used, apiKey, model });
    store = { ...store, queue: fresh };
    await writeTopics(topicsPath, store);
  }
  return { skipped: false, minutesSinceLast: null, store, topic: peekTopic(store) };
}
