import { test } from 'node:test';
import assert from 'node:assert/strict';
import profil from '../config/profil.js';
import { parseJson } from '../api/_lib/gemini.js';
import { parseRepo } from '../api/_lib/github.js';
import { buildContentPrompt, buildStylePrompt, parseContent, parseStyle } from '../api/_lib/prompts.js';

test('parseJson accepte un bloc ```json', () => {
  assert.deepEqual(parseJson('```json\n{"a":1}\n```'), { a: 1 });
});

test('parseRepo reconnaît les liens GitHub', () => {
  assert.deepEqual(parseRepo('https://github.com/noxi-tech-fr/veille-ia-digest'), { owner: 'noxi-tech-fr', repo: 'veille-ia-digest' });
  assert.deepEqual(parseRepo('github.com/a/b.git'), { owner: 'a', repo: 'b' });
  assert.deepEqual(parseRepo('https://github.com/a/b/tree/main/src'), { owner: 'a', repo: 'b' });
  assert.deepEqual(parseRepo('a/b'), { owner: 'a', repo: 'b' });
  assert.equal(parseRepo('https://gitlab.com/a/b'), null);
});

test('la consigne de ton contient les textes', () => {
  const p = buildStylePrompt(['Coucou les devs !', 'Petit retour sur ma semaine'], profil);
  assert.match(p, /Coucou les devs/);
  assert.match(p, /Texte 2/);
});

test('parseStyle refuse un guide vide', () => {
  assert.throws(() => parseStyle({ guide: '' }));
});

test('la consigne de contenus ne demande que les formats choisis', () => {
  const p = buildContentPrompt({ source: 'Un bot Discord', sourceLabel: 'sujet', guide: 'Ton fun', formats: ['linkedin'], profil });
  assert.match(p, /"linkedin"/);
  assert.doesNotMatch(p, /script de reel/);
  assert.match(p, /Ton fun/);
});

test('parseContent nettoie le reel et les hashtags', () => {
  const out = parseContent(
    {
      reel: { accroche: ' Hey ', plans: [{ duree: '0-3 s', visuel: 'face caméra', voixOff: 'Salut' }, {}], legende: 'L', hashtags: ['#ia', 'no code'] },
      linkedin: { texte: 'Post' },
      newsletter: { objet: 'O' },
    },
    ['reel', 'linkedin'],
  );
  assert.equal(out.reel.accroche, 'Hey');
  assert.equal(out.reel.plans.length, 1);
  assert.deepEqual(out.reel.hashtags, ['ia', 'nocode']);
  assert.equal(out.linkedin.texte, 'Post');
  assert.equal(out.newsletter, undefined);
});

test('parseContent échoue sans contenu', () => {
  assert.throws(() => parseContent({}, ['reel']));
});
