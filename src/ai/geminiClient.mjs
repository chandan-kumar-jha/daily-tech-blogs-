const AI_STUDIO_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

function stripFences(raw) {
  return raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
}

/**
 * Calls Google Gemini AI Studio API with automatic multi-key fallback.
 */
export async function generateJson({
  apiKey,
  model,
  prompt,
  fetchImpl = fetch,
  baseUrl = AI_STUDIO_URL,
}) {
  const keys = String(apiKey).split(',').map((k) => k.trim()).filter(Boolean);
  const endpoint = `${baseUrl}/${encodeURIComponent(model)}:generateContent`;
  let lastError = new Error('Missing Gemini API key');

  for (const key of keys) {
    const res = await fetchImpl(endpoint, {
      method: 'POST',
      headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.7 },
      }),
    });

    if (!res.ok) {
      lastError = new Error(`Gemini API failed (${res.status}): ${await res.text()}`);
      continue;
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) throw new Error('Gemini API returned empty content');
    return JSON.parse(stripFences(rawText));
  }

  throw lastError;
}
