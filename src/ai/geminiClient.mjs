const AI_STUDIO_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
const VERTEX_EXPRESS_URL = 'https://aiplatform.googleapis.com/v1/publishers/google/models';

function resolveEndpoint(key, model) {
  const base = key.startsWith('AQ.') ? VERTEX_EXPRESS_URL : AI_STUDIO_URL;
  return `${base}/${encodeURIComponent(model)}:generateContent`;
}

function stripFences(raw) {
  return raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
}

/**
 * Calls Gemini (AI Studio or Vertex Express) with automatic multi-key fallback.
 */
export async function generateJson({ apiKey, model, prompt, fetchImpl = fetch }) {
  const keys = String(apiKey).split(',').map((k) => k.trim()).filter(Boolean);
  let lastError = new Error('Missing Gemini API key');

  for (const key of keys) {
    const res = await fetchImpl(resolveEndpoint(key, model), {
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
