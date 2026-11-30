import profil from '../config/profil.js';
import tonParDefaut from '../config/ton.js';
import { generate, parseJson } from './_lib/gemini.js';
import { fetchRepo } from './_lib/github.js';
import { FORMATS, buildContentPrompt, parseContent } from './_lib/prompts.js';
import { checkAccess, errorResponse, json, readBody } from './_lib/http.js';

/**
 * POST /api/generate
 * { sujet?, repo?, guide?, formats: string[], precisions? }  →  { source, contenus }
 */
export async function POST(request) {
  const denied = checkAccess(request);
  if (denied) return denied;
  try {
    const body = await readBody(request);
    const formats = (Array.isArray(body.formats) ? body.formats : FORMATS).filter((f) => FORMATS.includes(f));
    if (formats.length === 0) return json({ error: 'Choisis au moins un format.' }, 400);

    let source, sourceLabel, repoUrl;
    if (body.repo && String(body.repo).trim()) {
      const repo = await fetchRepo(body.repo, { token: process.env.GITHUB_TOKEN });
      source = repo.texte;
      sourceLabel = `repo GitHub ${repo.nom}`;
      repoUrl = repo.url;
    } else if (body.sujet && String(body.sujet).trim().length >= 10) {
      source = body.sujet;
      sourceLabel = 'sujet proposé';
    } else {
      return json({ error: 'Donne un sujet (10 caractères minimum) ou un lien de repo GitHub.' }, 400);
    }

    const prompt = buildContentPrompt({ source, sourceLabel, guide: String(body.guide || '').trim() || tonParDefaut, formats, precisions: body.precisions, profil });
    const text = await generate(prompt, { apiKey: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL });
    const contenus = parseContent(parseJson(text), formats);
    if (contenus.portfolio && repoUrl) contenus.portfolio.lienRepo = repoUrl;

    return json({ source: sourceLabel, contenus });
  } catch (err) {
    return errorResponse(err);
  }
}
