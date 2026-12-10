import { generateJson } from '../ai/geminiClient.mjs';

/**
 * Generates 10 fresh frontend/web-dev topics when the queue runs empty.
 */
export async function refillTopics({ usedTopics = [], apiKey, model, fetchImpl = fetch }) {
  const recent = usedTopics
    .slice(-30)
    .map((entry) => (typeof entry === 'string' ? entry : entry.topic))
    .filter(Boolean);

  const prompt = [
    'Generate 10 fresh, practical technical blog topics for Frontend & Full-Stack devs.',
    'Focus on JavaScript, TypeScript, React, Next.js, CSS, Web Performance, and APIs.',
    recent.length ? `Do NOT repeat these topics: ${recent.join('; ')}` : '',
    'Return ONLY JSON: { "topics": ["Topic 1", "Topic 2", ...] }',
  ].filter(Boolean).join('\n');

  const data = await generateJson({ apiKey, model, prompt, fetchImpl });
  const topics = Array.isArray(data?.topics)
    ? data.topics.map((t) => String(t).trim()).filter(Boolean)
    : [];

  if (topics.length === 0) {
    throw new Error('Gemini returned no refill topics');
  }
  return topics;
}
