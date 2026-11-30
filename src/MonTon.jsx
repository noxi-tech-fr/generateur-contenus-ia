import { useState } from 'react';
import { appeler } from './api.js';
import { ecrire, lire } from './storage.js';

export function MonTon({ guide, onGuide, onSuivant }) {
  const [textes, setTextes] = useState(() => lire('textes', ['', '', '']));
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState('');

  const changer = (i, v) => {
    const t = textes.map((x, j) => (j === i ? v : x));
    setTextes(t);
    ecrire('textes', t);
  };

  async function analyser() {
    setErreur('');
    setChargement(true);
    try {
      const { guide: g } = await appeler('style', { textes });
      onGuide(g);
    } catch (err) {
      setErreur(err.message);
    } finally {
      setChargement(false);
    }
  }

  function telecharger() {
    const url = URL.createObjectURL(new Blob([guide], { type: 'text/markdown' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'guide-de-ton.md' });
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importer(e) {
    const fichier = e.target.files?.[0];
    if (fichier) onGuide(await fichier.text());
  }

  return (
    <div className="carte">
      <h2>Apprendre ton ton</h2>
      <p className="aide">
        Colle 3 à 5 textes que tu as écrits toi-même : posts, légendes Insta, messages… Plus ils sont variés, plus le guide sera juste.
      </p>

      {textes.map((t, i) => (
        <label key={i}>
          Texte {i + 1}
          <textarea rows={4} value={t} onChange={(e) => changer(i, e.target.value)} />
        </label>
      ))}
      <div className="actions">
        {textes.length < 5 && (
          <button type="button" className="secondaire" onClick={() => setTextes([...textes, ''])}>
            + Ajouter un texte
          </button>
        )}
        <button type="button" className="principal" onClick={analyser} disabled={chargement}>
          {chargement ? 'Analyse en cours…' : guide ? 'Refaire mon guide' : 'Analyser mon ton'}
        </button>
      </div>
      {erreur && <p className="erreur">{erreur}</p>}

      <h2>Mon guide de ton</h2>
      <p className="aide">Relis-le et corrige-le librement : c'est lui qui est envoyé à Gemini à chaque génération.</p>
      <textarea
        className="guide"
        rows={16}
        value={guide}
        onChange={(e) => onGuide(e.target.value)}
        placeholder="Ton guide apparaîtra ici après l'analyse. Tu peux aussi l'écrire ou l'importer."
      />
      <div className="actions">
        <label className="secondaire fichier">
          Importer un .md
          <input type="file" accept=".md,.txt" onChange={importer} />
        </label>
        <button type="button" className="secondaire" onClick={telecharger} disabled={!guide}>
          Télécharger
        </button>
        <button type="button" className="principal" onClick={onSuivant} disabled={!guide}>
          Créer des contenus →
        </button>
      </div>
    </div>
  );
}
