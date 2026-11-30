import { lire } from './storage.js';

export async function appeler(chemin, corps) {
  const res = await fetch(`/api/${chemin}`, {
    method: corps ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', 'x-access-code': lire('code', '') },
    body: corps ? JSON.stringify(corps) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Erreur ${res.status}`);
  return data;
}
