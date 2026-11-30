const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Extrait le JSON d'une réponse, même entourée de ```json ... ```. */
export function parseJson(text) {
  return JSON.parse(String(text).trim().replace(/^```(?:json)?\s*|\s*```$/g, ''));
}

async function callModel(model, body, apiKey, retries) {
  const url = `${API_BASE}/${model}:generateContent`;
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(90_000),
    });
    if (res.ok) {
      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
      if (!text) throw new Error(`Gemini ${model} : réponse vide`);
      return text;
    }
    const retryable = res.status === 429 || res.status >= 500;
    if (!retryable || attempt >= retries) {
      const err = new Error(`Gemini ${model} HTTP ${res.status} : ${(await res.text()).slice(0, 200)}`);
      err.status = res.status;
      throw err;
    }
    await sleep(2 ** attempt * 1_500); // 3 s, 6 s
  }
}

/**
 * Envoie une consigne à Gemini et renvoie le texte de la réponse.
 * Erreurs temporaires (429, 5xx) : nouvelles tentatives, puis modèle de secours.
 * `model` peut être une liste de modèles séparés par des virgules.
 */
export async function generate(prompt, { apiKey, model, json = true, temperature = 0.8, retries = 2 }) {
  if (!apiKey) throw new Error('GEMINI_API_KEY manquante (fichier .env ou variables Vercel)');
  const body = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { temperature, ...(json ? { responseMimeType: 'application/json' } : {}) },
  };
  const models = String(model || 'gemini-3.8-flash,gemini-flash-lite-latest')
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean);
  let lastError;
  for (const m of models) {
    try {
      return await callModel(m, body, apiKey, retries);
    } catch (err) {
      lastError = err;
      console.warn(`⚠️  ${err.message.split(':')[0]}${models.length > 1 ? ', essai du modèle suivant' : ''}`);
    }
  }
  throw lastError;
}
