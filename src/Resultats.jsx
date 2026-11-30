import { useState } from 'react';
import { reelEnTexte, portfolioEnMarkdown, newsletterEnTexte } from './exports.js';

function Copier({ texte, label = 'Copier' }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      className="secondaire petit"
      onClick={async () => {
        await navigator.clipboard.writeText(texte);
        setOk(true);
        setTimeout(() => setOk(false), 1500);
      }}
    >
      {ok ? 'Copié ✓' : label}
    </button>
  );
}

function Bloc({ titre, emoji, actions, children }) {
  return (
    <section className="carte resultat">
      <div className="resultat-entete">
        <h2>
          {emoji} {titre}
        </h2>
        <div className="actions">{actions}</div>
      </div>
      {children}
    </section>
  );
}

export function Resultats({ contenus }) {
  const { reel, linkedin, newsletter, portfolio } = contenus;
  return (
    <div className="resultats">
      {reel && (
        <Bloc
          titre="Reel Instagram"
          emoji="🎬"
          actions={
            <>
              <Copier texte={reelEnTexte(reel)} label="Copier le script" />
              <Copier texte={`${reel.legende}\n\n${reel.hashtags.map((h) => `#${h}`).join(' ')}`} label="Copier la légende" />
            </>
          }
        >
          <p className="accroche">« {reel.accroche} »</p>
          <ol className="plans">
            {reel.plans.map((p, i) => (
              <li key={i}>
                <span className="duree">{p.duree}</span>
                <div>
                  <p><strong>On voit :</strong> {p.visuel}</p>
                  {p.voixOff && <p><strong>Je dis :</strong> {p.voixOff}</p>}
                  {p.texteEcran && <p className="incruste">{p.texteEcran}</p>}
                </div>
              </li>
            ))}
          </ol>
          {reel.musique && <p className="aide">🎵 {reel.musique}</p>}
          <h3>Légende</h3>
          <p className="texte">{reel.legende}</p>
          <p className="hashtags">{reel.hashtags.map((h) => `#${h}`).join(' ')}</p>
        </Bloc>
      )}

      {linkedin && (
        <Bloc titre="Post LinkedIn" emoji="💼" actions={<Copier texte={linkedin.texte} />}>
          <p className="texte">{linkedin.texte}</p>
          <p className="aide">{linkedin.texte.length} caractères</p>
        </Bloc>
      )}

      {newsletter && (
        <Bloc titre="Newsletter" emoji="✉️" actions={<Copier texte={newsletterEnTexte(newsletter)} />}>
          <p><strong>Objet :</strong> {newsletter.objet}</p>
          <p className="aide">{newsletter.preheader}</p>
          <p className="texte">{newsletter.corps}</p>
        </Bloc>
      )}

      {portfolio && (
        <Bloc
          titre="Fiche portfolio"
          emoji="🗂️"
          actions={
            <>
              <Copier texte={portfolioEnMarkdown(portfolio)} label="Copier en Markdown" />
              <Copier texte={JSON.stringify(portfolio, null, 2)} label="Copier en JSON" />
            </>
          }
        >
          <div className="fiche">
            <h3>{portfolio.titre}</h3>
            <p className="sous-titre">{portfolio.sousTitre}</p>
            <p><strong>Le besoin :</strong> {portfolio.probleme}</p>
            <p><strong>Ce que j'ai construit :</strong> {portfolio.solution}</p>
            <ul>
              {portfolio.fonctionnalites.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <p><strong>Ce que j'ai appris :</strong> {portfolio.apprentissages}</p>
            <p className="stack">
              {portfolio.stack.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </p>
            {portfolio.lienRepo && (
              <a href={portfolio.lienRepo} target="_blank" rel="noreferrer">
                Voir le code
              </a>
            )}
          </div>
        </Bloc>
      )}
    </div>
  );
}
