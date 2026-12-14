// Chaque mission se joue jusqu'au bout, et un parcours sans faute donne au moins N3 à chaque compétence citée.
// Protège contre une mission mal écrite (étape sans issue, compétence citée mais jamais récompensée).
import { describe, expect, it } from 'vitest';
import type { Etape } from '../src/contenu/types';
import { bilan, demarrerMission, etapeEnCours, repondre, type Reponse } from '../src/regles/mission';
import { lireContenuDepuisDisque } from '../tools/valider-contenu';

const contenu = lireContenuDepuisDisque();
const total = (p: Record<string, number> = {}) => Object.values(p).reduce((a, b) => a + b, 0);
const meilleur = <T extends { points?: Record<string, number> }>(options: T[]) =>
  options.reduce((m, o, i) => (total(o.points) > total(options[m].points) ? i : m), 0);

function reponseParfaite(e: Etape): Reponse {
  switch (e.type) {
    case 'dialogue':
      return { type: 'dialogue', verbal: meilleur(e.verbal), paraverbal: meilleur(e.paraverbal), non_verbal: meilleur(e.non_verbal) };
    case 'observation':
      return { type: 'observation', classements: Object.fromEntries(e.elements.map((x) => [x.id, x.effet])) };
    case 'decision':
      return { type: 'decision', choix: meilleur(e.choix) };
    case 'relais':
      return { type: 'relais', destinataire: e.destinataire };
    case 'transmission':
      return { type: 'transmission', classements: Object.fromEntries(e.phrases.map((x) => [x.id, x.nature])) };
    case 'ordre':
      return { type: 'ordre', ordre: e.elements.map((x) => x.id) };
    case 'selection':
      return { type: 'selection', choisis: e.elements.filter((x) => x.attendu).map((x) => x.id) };
    case 'qcm':
      return { type: 'qcm', choix: e.options.findIndex((o) => o.juste) };
    case 'association':
      return { type: 'association', liens: Object.fromEntries(e.paires.map((x) => [x.id, x.id])) };
    case 'tri':
      return { type: 'tri', rangements: Object.fromEntries(e.elements.map((x) => [x.id, x.categorie])) };
  }
}

describe('parcours sans faute', () => {
  for (const mission of contenu.missions) {
    it(`${mission.id} se termine et donne au moins N3`, () => {
      let etat = demarrerMission(mission);
      for (let tours = 0; etat.etape && tours < 100; tours++) etat = repondre(mission, etat, reponseParfaite(etapeEnCours(mission, etat)!)).etat;
      expect(etat.etape).toBeNull();
      const b = bilan(mission, etat);
      for (const c of b.competences) expect(`${c.code} ${c.niveau}`).toMatch(/N[34]$/);
    });
  }
});
