// Mise en texte des contenus pour le bouton « Copier ».

export function reelEnTexte(reel) {
  const plans = reel.plans
    .map((p, i) => [
      `Plan ${i + 1} (${p.duree})`,
      `  On voit : ${p.visuel}`,
      p.voixOff ? `  Je dis : ${p.voixOff}` : '',
      p.texteEcran ? `  Texte à l'écran : ${p.texteEcran}` : '',
    ].filter(Boolean).join('\n'))
    .join('\n\n');
  return [
    `ACCROCHE : ${reel.accroche}`,
    '',
    plans,
    reel.musique ? `\nMusique : ${reel.musique}` : '',
    '',
    'LÉGENDE :',
    reel.legende,
    '',
    reel.hashtags.map((h) => `#${h}`).join(' '),
  ].join('\n');
}

export function newsletterEnTexte(n) {
  return `Objet : ${n.objet}\nAperçu : ${n.preheader}\n\n${n.corps}`;
}

export function portfolioEnMarkdown(p) {
  return [
    `## ${p.titre}`,
    `_${p.sousTitre}_`,
    '',
    `**Le besoin.** ${p.probleme}`,
    '',
    `**Ce que j'ai construit.** ${p.solution}`,
    '',
    ...p.fonctionnalites.map((f) => `- ${f}`),
    '',
    `**Ce que j'ai appris.** ${p.apprentissages}`,
    '',
    `**Stack :** ${p.stack.join(' · ')}`,
    p.lienRepo ? `\n[Voir le code](${p.lienRepo})` : '',
  ].join('\n');
}
