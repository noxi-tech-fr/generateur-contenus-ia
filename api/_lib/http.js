export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });

/** Vérifie le code d'accès si ACCESS_CODE est défini (protège le quota Gemini une fois en ligne). */
export function checkAccess(request) {
  const code = process.env.ACCESS_CODE;
  if (!code) return null;
  return request.headers.get('x-access-code') === code ? null : json({ error: "Code d'accès incorrect" }, 401);
}

export async function readBody(request) {
  try {
    return await request.json();
  } catch {
    throw Object.assign(new Error('Requête JSON invalide'), { status: 400 });
  }
}

export function errorResponse(err) {
  console.error(err);
  const status = err.status && err.status < 500 && err.status !== 429 ? err.status : 502;
  const message = err.status === 429 ? 'Quota Gemini atteint, réessaie dans une minute.' : err.message;
  return json({ error: message }, status);
}
