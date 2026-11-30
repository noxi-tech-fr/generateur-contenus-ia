import profil from '../config/profil.js';
import { generate, parseJson } from './_lib/gemini.js';
import { buildStylePrompt, parseStyle } from './_lib/prompts.js';
import { checkAccess, errorResponse, json, readBody } from './_lib/http.js';

/** POST /api/style  { textes: string[] }  →  { guide } */
export async function POST(request) {
  const denied = checkAccess(request);
  if (denied) return denied;
  try {
    const { textes } = await readBody(request);
    const samples = (Array.isArray(textes) ? textes : []).map((t) => String(t).trim()).filter((t) => t.length > 20);
    if (samples.length < 2) return json({ error: 'Donne au moins 2 textes (de plus de 20 caractères).' }, 400);

    const text = await generate(buildStylePrompt(samples.slice(0, 8), profil), {
      apiKey: process.env.GEMINI_API_KEY,
      model: process.env.GEMINI_MODEL,
      temperature: 0.3,
    });
    return json(parseStyle(parseJson(text)));
  } catch (err) {
    return errorResponse(err);
  }
}
