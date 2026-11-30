# ✨ Studio de contenus : générateur de contenus IA avec mon ton

> Projet 2/10 du défi **« 10 projets IA en 10 semaines »** de [Justine Combeau](https://mon-portfolio-justine-combeau.vercel.app).

Je donne un **sujet** ou le **lien d'un de mes repos GitHub**, et l'app me rédige, **avec ma façon d'écrire** :

- 🎬 un **script de reel Instagram** : accroche des 3 premières secondes, plans minutés, voix off, textes à l'écran, légende et hashtags ;
- 💼 un **post LinkedIn** ;
- ✉️ une **newsletter** : objet, texte d'aperçu, corps ;
- 🗂️ une **fiche projet pour mon portfolio**, exportable en Markdown ou en JSON.

Le « ton » vient d'un **guide de style** que Gemini tire de quelques textes que j'ai écrits moi-même. Je peux le relire et le corriger, puis il est réutilisé à chaque génération.

## Comment ça marche

```mermaid
flowchart LR
  A[3 à 5 de mes textes] -->|/api/style| B[Guide de ton<br/>modifiable]
  C[Sujet libre] --> E
  D[Repo GitHub<br/>README + description] --> E[/api/generate/]
  B --> E
  P[config/profil.js] --> E
  E -->|Gemini| F[Reel · LinkedIn · Newsletter · Fiche portfolio]
```

| Partie | Techno |
| --- | --- |
| Interface | React 19 + Vite |
| API | Fonctions Vercel (`api/`), en Node.js sans dépendance |
| IA | API Gemini (`gemini-3.8-flash`, avec repli sur `gemini-flash-lite-latest`) |
| Sauvegarde | Navigateur (guide de ton, 10 dernières générations) |

La clé Gemini reste **côté serveur** : elle n'est jamais envoyée au navigateur.

## Installation pas à pas (Windows / PowerShell)

1. **Récupérer le projet**
   ```powershell
   git clone https://github.com/noxi-tech-fr/generateur-contenus-ia.git
   cd generateur-contenus-ia
   npm install
   ```
2. **Créer le fichier de configuration**
   ```powershell
   Copy-Item .env.example .env
   notepad .env
   ```
   Colle ta clé Gemini après `GEMINI_API_KEY=` (la même qu'en semaine 1, ou une nouvelle sur [aistudio.google.com/apikey](https://aistudio.google.com/apikey)), puis enregistre.
3. **Lancer l'app**
   ```powershell
   npm run dev
   ```
   Ouvre http://localhost:5173. Les fonctions `api/` tournent aussi en local, pas besoin de la CLI Vercel.
4. **Onglet « Mon ton »** : colle 3 à 5 de tes textes, clique sur **Analyser mon ton**, relis le guide.
5. **Onglet « Créer »** : colle un lien de repo (par exemple `https://github.com/noxi-tech-fr/veille-ia-digest`), choisis tes formats, puis **Générer**.

Pour changer ce que l'IA sait de toi (compétences, liens, chiffres, recherche d'alternance), modifie [`config/profil.js`](config/profil.js).

Un premier guide de ton est déjà fourni dans [`config/ton.js`](config/ton.js), tiré de 3 de mes textes. Il est chargé au premier lancement, et tu peux le remplacer depuis l'onglet « Mon ton ».

## Mise en ligne sur Vercel

1. Sur [vercel.com/new](https://vercel.com/new), importe le repo `generateur-contenus-ia`. Vercel détecte Vite tout seul.
2. Dans **Environment Variables**, ajoute :
   - `GEMINI_API_KEY` : ta clé ;
   - `GEMINI_MODEL` : `gemini-3.8-flash,gemini-flash-lite-latest` ;
   - `ACCESS_CODE` : un mot de passe de ton choix. **Recommandé**, sinon n'importe qui ayant le lien peut utiliser ton quota Gemini. L'app le demande une fois, puis s'en souvient.
3. Clique sur **Deploy**.

Option : `GITHUB_TOKEN` (un jeton GitHub en lecture seule) évite la limite de 60 lectures de repo par heure. Sans lui, l'app se replie de toute façon sur le README brut.

## Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | App + API en local |
| `npm run build` | Version de production dans `dist/` |
| `npm test` | Tests (consignes, nettoyage des réponses, API avec Gemini simulé) |

## Structure

```
api/
  generate.js      POST : sujet ou repo → contenus
  style.js         POST : mes textes → guide de ton
  config.js        GET  : clé configurée ? code d'accès demandé ?
  _lib/            Gemini, GitHub, consignes (prompts), HTTP
config/profil.js   Qui je suis (injecté dans chaque consigne)
config/ton.js      Guide de ton par défaut
src/               Interface React
test/              Tests node:test
```

## Licence

MIT © Justine Combeau
