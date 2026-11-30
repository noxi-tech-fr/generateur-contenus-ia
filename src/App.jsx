import { useEffect, useState } from 'react';
import { appeler } from './api.js';
import { ecrire, lire } from './storage.js';
import { MonTon } from './MonTon.jsx';
import { Resultats } from './Resultats.jsx';

const FORMATS = [
  { id: 'reel', label: 'Reel Instagram', emoji: '🎬' },
  { id: 'linkedin', label: 'Post LinkedIn', emoji: '💼' },
  { id: 'newsletter', label: 'Newsletter', emoji: '✉️' },
  { id: 'portfolio', label: 'Fiche portfolio', emoji: '🗂️' },
];

export default function App() {
  const [onglet, setOnglet] = useState(() => (lire('guide', '') ? 'creer' : 'ton'));
  const [guide, setGuide] = useState(() => lire('guide', ''));
  const [config, setConfig] = useState(null);
  const [code, setCode] = useState(() => lire('code', ''));

  const [mode, setMode] = useState('repo');
  const [repo, setRepo] = useState('');
  const [sujet, setSujet] = useState('');
  const [precisions, setPrecisions] = useState('');
  const [formats, setFormats] = useState(['reel', 'linkedin', 'newsletter', 'portfolio']);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState('');
  const [resultat, setResultat] = useState(() => lire('historique', [])[0] || null);
  const [historique, setHistorique] = useState(() => lire('historique', []));

  useEffect(() => {
    appeler('config')
      .then((c) => {
        setConfig(c);
        // Premier passage : on part du guide de ton fourni avec le projet
        if (!lire('guide', '') && c.guide) {
          setGuide(c.guide);
          ecrire('guide', c.guide);
        }
      })
      .catch(() => setConfig({ protege: false, cle: true }));
  }, []);

  const changerGuide = (g) => {
    setGuide(g);
    ecrire('guide', g);
  };

  const basculerFormat = (id) =>
    setFormats((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  async function generer(e) {
    e.preventDefault();
    setErreur('');
    setChargement(true);
    try {
      const data = await appeler('generate', {
        ...(mode === 'repo' ? { repo } : { sujet }),
        guide,
        formats,
        precisions,
      });
      const entree = { ...data, titre: mode === 'repo' ? repo : sujet.slice(0, 60), date: new Date().toISOString() };
      setResultat(entree);
      const h = [entree, ...historique].slice(0, 10);
      setHistorique(h);
      ecrire('historique', h);
    } catch (err) {
      setErreur(err.message);
    } finally {
      setChargement(false);
    }
  }

  return (
    <div className="page">
      <header className="entete">
        <div>
          <p className="surtitre">Défi 10 projets IA · Semaine 2</p>
          <h1>Studio de contenus</h1>
          <p className="intro">Un sujet ou un repo GitHub en entrée, un reel, un post LinkedIn, une newsletter et une fiche portfolio en sortie, avec mon ton.</p>
        </div>
      </header>

      {config && !config.cle && (
        <p className="alerte">La clé Gemini n'est pas configurée : ajoute <code>GEMINI_API_KEY</code> dans le fichier <code>.env</code> (ou dans les variables Vercel).</p>
      )}
      {config?.protege && (
        <label className="code">
          Code d'accès
          <input
            type="password"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              ecrire('code', e.target.value);
            }}
          />
        </label>
      )}

      <nav className="onglets" role="tablist">
        <button role="tab" aria-selected={onglet === 'ton'} onClick={() => setOnglet('ton')}>
          1. Mon ton {guide ? '✓' : ''}
        </button>
        <button role="tab" aria-selected={onglet === 'creer'} onClick={() => setOnglet('creer')}>
          2. Créer
        </button>
      </nav>

      {onglet === 'ton' ? (
        <MonTon guide={guide} onGuide={changerGuide} onSuivant={() => setOnglet('creer')} />
      ) : (
        <>
          <form className="carte" onSubmit={generer}>
            <div className="segment">
              <button type="button" className={mode === 'repo' ? 'actif' : ''} onClick={() => setMode('repo')}>
                Depuis un repo GitHub
              </button>
              <button type="button" className={mode === 'sujet' ? 'actif' : ''} onClick={() => setMode('sujet')}>
                Depuis un sujet
              </button>
            </div>

            {mode === 'repo' ? (
              <label>
                Lien du repo (public)
                <input
                  value={repo}
                  onChange={(e) => setRepo(e.target.value)}
                  placeholder="https://github.com/noxi-tech-fr/veille-ia-digest"
                  required
                />
              </label>
            ) : (
              <label>
                Ton sujet
                <textarea
                  rows={4}
                  value={sujet}
                  onChange={(e) => setSujet(e.target.value)}
                  placeholder="Ex. : 3 automatisations n8n qui m'ont fait gagner du temps cette semaine…"
                  required
                />
              </label>
            )}

            <label>
              <span>
                Précisions <span className="optionnel">(optionnel)</span>
              </span>
              <input
                value={precisions}
                onChange={(e) => setPrecisions(e.target.value)}
                placeholder="Ex. : insiste sur le côté gratuit, termine par un lien vers le Discord"
              />
            </label>

            <fieldset className="formats">
              <legend>Formats</legend>
              {FORMATS.map((f) => (
                <label key={f.id} className={`puce ${formats.includes(f.id) ? 'coche' : ''}`}>
                  <input type="checkbox" checked={formats.includes(f.id)} onChange={() => basculerFormat(f.id)} />
                  {f.emoji} {f.label}
                </label>
              ))}
            </fieldset>

            {!guide && <p className="aide">Astuce : remplis d'abord l'onglet « Mon ton » pour des textes qui te ressemblent vraiment.</p>}

            <button className="principal" disabled={chargement || formats.length === 0}>
              {chargement ? 'Gemini écrit…' : 'Générer les contenus'}
            </button>
            {erreur && <p className="erreur">{erreur}</p>}
          </form>

          {historique.length > 1 && (
            <div className="historique">
              <span>Précédents :</span>
              {historique.map((h) => (
                <button key={h.date} className={h === resultat ? 'actif' : ''} onClick={() => setResultat(h)}>
                  {h.titre.replace(/^https?:\/\/github\.com\//, '')}
                </button>
              ))}
            </div>
          )}

          {resultat && <Resultats contenus={resultat.contenus} />}
        </>
      )}

      <footer className="pied">
        Fait par <a href="https://mon-portfolio-justine-combeau.vercel.app">Justine Combeau</a> · Gemini + React + Vercel ·{' '}
        <a href="https://github.com/noxi-tech-fr/generateur-contenus-ia">code source</a>
      </footer>
    </div>
  );
}
