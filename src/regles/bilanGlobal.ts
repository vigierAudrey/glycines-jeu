// Bilan de toutes les compétences (« Mon bilan ») : couche « règles », pure et testable.
// À partir de la progression gardée dans le navigateur (dernier niveau par mission et par compétence),
// on range, pour chaque compétence du référentiel, les missions qui l'ont travaillée et leur niveau.
//
// Évaluation plus juste (phase E, D-042) :
// - chaque critère officiel de la compétence : évalué ou non, et son meilleur niveau ;
// - un niveau « confirmé » : le niveau atteint dans au moins deux missions différentes
//   (une seule réussite peut être un coup de chance : le CAP évalue en situation, plusieurs fois) ;
// - des missions à faire ensuite, pour les compétences les plus fragiles.
// Rien n'est stocké en plus : tout est recalculé à partir de la progression (format inchangé, D-038).

import type { Mission, Referentiel } from '../contenu/types';
import type { Niveau } from './mission';
import type { Progression } from './sauvegarde';

const ORDRE: Niveau[] = ['N1', 'N2', 'N3', 'N4'];
const rang = (n?: Niveau) => (n ? ORDRE.indexOf(n) : -1);

/** Nombre de missions différentes où un niveau doit être atteint pour être « confirmé ». */
export const MISSIONS_POUR_CONFIRMER = 2;

export interface ResultatMission {
  mission: string;
  titre: string;
  critere: string; // critère officiel cité par la mission
  niveau: Niveau;
}

export interface CritereBilan {
  texte: string; // critère officiel, mot pour mot
  meilleur?: Niveau; // meilleur niveau obtenu dans les missions qui citent ce critère
  missions: number; // nombre de missions terminées qui l'évaluent
}

export interface LigneBilan {
  code: string;
  intitule: string;
  resultats: ResultatMission[];
  meilleur?: Niveau; // meilleur niveau obtenu, toutes missions confondues
  confirme?: Niveau; // meilleur niveau atteint (ou dépassé) dans au moins deux missions différentes
  criteres: CritereBilan[]; // tous les critères officiels de la compétence
}

export interface PartieBilan {
  titre: string;
  lignes: LigneBilan[];
}

const meilleurDe = (niveaux: Niveau[]) => niveaux.reduce<Niveau | undefined>((max, n) => (rang(n) > rang(max) ? n : max), undefined);

/** Le plus haut niveau atteint (ou dépassé) dans au moins `MISSIONS_POUR_CONFIRMER` missions. */
export function niveauConfirme(niveaux: Niveau[]): Niveau | undefined {
  const tries = [...niveaux].sort((a, b) => rang(b) - rang(a));
  return tries[MISSIONS_POUR_CONFIRMER - 1];
}

export function bilanGlobal(
  progression: Progression,
  missions: readonly Mission[],
  parties: readonly { titre: string; referentiel: Referentiel }[],
): PartieBilan[] {
  return parties.map(({ titre, referentiel }) => ({
    titre,
    lignes: referentiel.competences.map((c) => {
      const resultats: ResultatMission[] = [];
      for (const m of missions) {
        const niveau = progression[m.id]?.[c.code];
        const vise = m.competences.find((cv) => cv.code === c.code);
        if (niveau && vise) resultats.push({ mission: m.id, titre: m.titre, critere: vise.critere, niveau });
      }
      const niveaux = resultats.map((r) => r.niveau);
      const criteres = c.criteres_officiels.map((texte) => {
        const lies = resultats.filter((r) => r.critere === texte).map((r) => r.niveau);
        return { texte, meilleur: meilleurDe(lies), missions: lies.length };
      });
      return { code: c.code, intitule: c.intitule, resultats, meilleur: meilleurDe(niveaux), confirme: niveauConfirme(niveaux), criteres };
    }),
  }));
}

export interface Suggestion {
  mission: Mission;
  code: string; // compétence à renforcer
  raison: string; // phrase courte pour l'élève
}

/**
 * Missions conseillées ensuite (au plus `combien`) : pour les compétences les plus fragiles d'abord
 * (N1, puis jamais travaillée, N2, puis acquise une seule fois), une mission ouverte pas encore faite,
 * de préférence sur un critère pas encore évalué. Une mission n'est proposée qu'une fois.
 */
export function aTravaillerEnsuite(
  partie: PartieBilan,
  progression: Progression,
  missions: readonly Mission[],
  estOuverte: (m: Mission) => boolean,
  combien = 3,
): Suggestion[] {
  // 0 : N1 (difficulté repérée) · 1 : jamais travaillée · 2 : N2 · 3 : acquise une seule fois · 9 : acquise et confirmée.
  const fragilite = (l: LigneBilan) =>
    l.meilleur === 'N1' ? 0 : !l.meilleur ? 1 : l.meilleur === 'N2' ? 2 : !l.confirme || rang(l.confirme) < 2 ? 3 : 9;
  const lignes = partie.lignes
    .map((l, i) => ({ l, i, f: fragilite(l) }))
    .filter((x) => x.f < 9)
    .sort((a, b) => a.f - b.f || a.i - b.i);
  const pris = new Set<string>();
  const suggestions: Suggestion[] = [];
  for (const { l, f } of lignes) {
    if (suggestions.length >= combien) break;
    const evalues = new Set(l.criteres.filter((c) => c.missions > 0).map((c) => c.texte));
    const candidates = missions.filter((m) => !progression[m.id] && !pris.has(m.id) && estOuverte(m) && m.competences.some((c) => c.code === l.code));
    const critereDe = (m: Mission) => m.competences.find((c) => c.code === l.code)!.critere;
    const choisie = candidates.find((m) => !evalues.has(critereDe(m))) ?? candidates[0];
    if (!choisie) continue;
    pris.add(choisie.id);
    const raison =
      f === 1 ? 'compétence pas encore travaillée'
      : f < 3 ? `niveau ${l.meilleur} : à renforcer`
      : 'acquis une fois : à confirmer dans une autre situation';
    suggestions.push({ mission: choisie, code: l.code, raison });
  }
  return suggestions;
}
