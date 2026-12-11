const AI_STUDIO_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
const defaultSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function stripFences(raw) {
  return raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
}

/**
 * Calls Google Gemini AI Studio API with transient 503/429 retry and multi-key fallback.
 */
export async function generateJson({
  apiKey, model, prompt, fetchImpl = fetch,
  baseUrl = AI_STUDIO_URL, retryDelays = [3000, 6000], sleepImpl = defaultSleep,
}) {
  const keys = String(apiKey).split(',').map((k) => k.trim()).filter(Boolean);
  const endpoint = `${baseUrl}/${encodeURIComponent(model)}:generateContent`;
  const payload = JSON.stringify({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: 'application/json', temperature: 0.7 },
  });
  let lastError = new Error('Missing Gemini API key');

  for (const key of keys) {
    for (let attempt = 0; attempt <= retryDelays.length; attempt += 1) {
      const res = await fetchImpl(endpoint, {
        method: 'POST',
        headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
        body: payload,
      });
      if (res.ok) {
        const data = await res.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!rawText) throw new Error('Gemini API returned empty content');
        return JSON.parse(stripFences(rawText));
      }
      lastError = new Error(`Gemini API failed (${res.status}): ${await res.text()}`);
      const retryable = res.status === 503 || (res.status === 429 && keys.length === 1);
      if (retryable && attempt < retryDelays.length) {
        await sleepImpl(retryDelays[attempt]);
        continue;
      }
      break;
    }
  }
  throw lastError;
}
