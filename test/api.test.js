import { test } from 'node:test';
import assert from 'node:assert/strict';
import { POST as generer } from '../api/generate.js';
import { POST as style } from '../api/style.js';

const requete = (body, headers = {}) =>
  new Request('http://localhost/api', { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });

/** Remplace l'appel à Gemini par une réponse prévue à l'avance. */
function simulerGemini(reponse, appels = []) {
  globalThis.fetch = async (url, init) => {
    appels.push({ url: String(url), body: JSON.parse(init.body) });
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(reponse) }] } }] }));
  };
  return appels;
}

process.env.GEMINI_API_KEY = 'test';
process.env.GEMINI_MODEL = 'modele-test';

test('POST /api/generate depuis un sujet', async () => {
  const appels = simulerGemini({ linkedin: { texte: 'Mon post' } });
  const res = await generer(requete({ sujet: 'Mon bot de veille Discord', formats: ['linkedin'], guide: 'Ton pétillant' }));
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.contenus.linkedin.texte, 'Mon post');
  assert.match(appels[0].url, /modele-test:generateContent/);
  assert.match(appels[0].body.contents[0].parts[0].text, /Ton pétillant/);
});

test('POST /api/generate refuse une demande vide', async () => {
  const res = await generer(requete({ formats: ['reel'] }));
  assert.equal(res.status, 400);
});

test('le code d’accès est vérifié quand il est défini', async () => {
  process.env.ACCESS_CODE = 'secret';
  try {
    assert.equal((await generer(requete({ sujet: 'Un sujet assez long' }))).status, 401);
    simulerGemini({ guide: 'x'.repeat(80) });
    assert.equal((await style(requete({ textes: ['a'.repeat(30), 'b'.repeat(30)] }, { 'x-access-code': 'secret' }))).status, 200);
  } finally {
    delete process.env.ACCESS_CODE;
  }
});

test('sans guide envoyé, le guide de ton par défaut est utilisé', async () => {
  const appels = simulerGemini({ linkedin: { texte: 'Post' } });
  await generer(requete({ sujet: 'Mon studio de contenus', formats: ['linkedin'] }));
  assert.match(appels[0].body.contents[0].parts[0].text, /le code calcule, l'IA restitue, l'humain valide/);
  assert.match(appels[0].body.contents[0].parts[0].text, /J'ai transformé mon CV en workflow/);
});
