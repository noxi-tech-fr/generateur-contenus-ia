/** Extrait "owner/repo" d'une URL GitHub (ou d'un "owner/repo" direct). */
export function parseRepo(input) {
  const s = String(input || '').trim();
  const m = s.match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:[/#?].*)?$/i)
    || s.match(/^([\w.-]+)\/([\w.-]+)$/);
  return m ? { owner: m[1], repo: m[2] } : null;
}

const UA = { 'User-Agent': 'generateur-contenus-ia' };

/** Plan B sans l'API (pas de limite de requêtes) : le README brut. */
async function readmeBrut({ owner, repo }) {
  for (const nom of ['README.md', 'readme.md', 'README']) {
    const res = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/HEAD/${nom}`, {
      headers: UA,
      signal: AbortSignal.timeout(15_000),
    });
    if (res.ok) return res.text();
  }
  return null;
}

/** Récupère la description et le README d'un repo GitHub public. */
export async function fetchRepo(input, { token } = {}) {
  const ref = parseRepo(input);
  if (!ref) throw new Error('Lien GitHub invalide (attendu : https://github.com/compte/repo)');
  const url = `https://github.com/${ref.owner}/${ref.repo}`;
  const base = `https://api.github.com/repos/${ref.owner}/${ref.repo}`;
  const headers = { ...UA, ...(token ? { Authorization: `Bearer ${token}` } : {}) };

  const infoRes = await fetch(base, { headers, signal: AbortSignal.timeout(15_000) });

  // Jeton refusé : on réessaie sans, le repo est public
  if (infoRes.status === 401 && token) return fetchRepo(input);

  // Limite de l'API atteinte (60 requêtes/heure sans jeton) : README brut uniquement
  if (infoRes.status === 403 || infoRes.status === 429) {
    const readme = await readmeBrut(ref);
    if (readme == null) throw new Error('GitHub limite les requêtes pour le moment, réessaie dans quelques minutes.');
    return { url, nom: ref.repo, texte: `Repo : ${ref.owner}/${ref.repo} (${url})\n\n${readme}` };
  }
  if (infoRes.status === 404) throw new Error('Repo introuvable : il doit être public');
  if (!infoRes.ok) throw new Error(`GitHub HTTP ${infoRes.status}`);

  const info = await infoRes.json();
  const readmeRes = await fetch(`${base}/readme`, {
    headers: { ...headers, Accept: 'application/vnd.github.raw+json' },
    signal: AbortSignal.timeout(15_000),
  });
  const readme = readmeRes.ok ? await readmeRes.text() : await readmeBrut(ref);

  return {
    url: info.html_url,
    nom: info.name,
    texte: [
      `Repo : ${info.full_name} (${info.html_url})`,
      info.description ? `Description : ${info.description}` : '',
      info.language ? `Langage principal : ${info.language}` : '',
      info.topics?.length ? `Sujets : ${info.topics.join(', ')}` : '',
      '',
      readme || '(pas de README)',
    ].join('\n'),
  };
}
