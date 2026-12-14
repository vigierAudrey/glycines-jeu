// Comptes élèves de la version en ligne (couche « règles » : pas de navigateur ici, testable).
//
// - Identifiants et mots de passe très simples à taper : élèves de CAP, parfois en difficulté, souvent sur
//   téléphone. Identifiant = prénom en minuscules sans accent (« lea »), mot de passe = mot courant + 2 chiffres.
// - Fusion de la progression entre deux appareils : pour chaque mission, le résultat le plus récent gagne.
// - Reconnaissance d'un élève à partir du nom écrit dans son fichier de bilan (.json).
// Voir docs/ARCHITECTURE.md, section « Version en ligne ».

import type { Eleve } from './exportBilan';
import type { Progression } from './sauvegarde';

/** Ce que le serveur garde pour un élève : la progression et la date (ms) de la dernière fois que chaque mission a été finie. */
export interface DonneesEnLigne {
  progression: Progression;
  dates: Record<string, number>;
}

/** Minuscules, sans accent, sans espace ni ponctuation : « Maëlys » → « maelys », « DE LA TOUR » → « delatour ». */
export const simplifier = (texte: string) =>
  texte
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

/** Ce que l'élève tape comme identifiant, nettoyé (majuscule automatique du téléphone, espace en trop, accent). */
export const nettoyerIdentifiant = simplifier;

/** Le mot de passe tapé : seulement les espaces autour et les majuscules (les mots de passe sont en minuscules). */
export const nettoyerMotDePasse = (texte: string) => texte.trim().toLowerCase();

/**
 * Identifiants d'une liste d'élèves. Base : le prénom (le premier, pour un prénom composé : « Sami-Youssef » → « sami »).
 * Deux élèves avec le même prénom (entre eux, ou avec un compte existant) : on ajoute le début du nom, juste assez
 * de lettres pour les distinguer (« Lola DUPONT » → « loladup », « Lola DURAND » → « loladur », « Lola PETIT » → « lolap »).
 */
export function fabriquerIdentifiants(eleves: readonly Pick<Eleve, 'prenom' | 'nom'>[], existants: readonly string[] = []): string[] {
  const bases = eleves.map((e) => simplifier(e.prenom.split(/[-\s]/)[0]) || simplifier(e.prenom) || 'eleve');
  const noms = eleves.map((e) => simplifier(e.nom) || 'x');
  const pris = new Set(existants);
  return eleves.map((_, i) => {
    const memePrenom = bases.map((b, j) => (b === bases[i] ? j : -1)).filter((j) => j >= 0);
    const seul = memePrenom.length === 1 && !pris.has(bases[i]);
    let identifiant = bases[i];
    if (!seul) {
      // Le plus court début du nom qui distingue cet élève des autres « même prénom ».
      for (let k = 1; k <= noms[i].length; k++) {
        const essai = bases[i] + noms[i].slice(0, k);
        const autres = memePrenom.filter((j) => j !== i).map((j) => bases[j] + noms[j].slice(0, k));
        if (!autres.includes(essai) && !pris.has(essai)) {
          identifiant = essai;
          break;
        }
      }
    }
    // Dernier recours (même prénom et même nom) : un chiffre.
    let final = identifiant;
    for (let n = 2; pris.has(final); n++) final = `${identifiant}${n}`;
    pris.add(final);
    return final;
  });
}

// Mots courts, connus, sans accent ni lettre ambiguë à l'oral : 6 lettres + 2 chiffres = 8 caractères (minimum du serveur).
const MOTS = [
  'soleil', 'maison', 'jardin', 'bateau', 'citron', 'fraise', 'banane', 'cheval', 'renard', 'mouton',
  'orange', 'cerise', 'ballon', 'tortue', 'chaton', 'girafe', 'castor', 'tomate', 'violet', 'nuages',
];

/** Mot de passe simple : « soleil42 ». `hasard` est passé en paramètre pour les tests (sinon un tirage sûr). */
export function motDePasseSimple(hasard: () => number): string {
  const mot = MOTS[Math.floor(hasard() * MOTS.length)];
  const chiffres = String(10 + Math.floor(hasard() * 90));
  return `${mot}${chiffres}`;
}

/** Une ligne de la liste de classe collée depuis l'ENT : « NOM ; Prénom » ou « NOM <tabulation> Prénom ». */
export function lireLigneEleve(ligne: string): Pick<Eleve, 'prenom' | 'nom'> | { erreur: string } | undefined {
  if (!ligne.trim()) return undefined;
  const morceaux = ligne.split(/[;\t]/).map((t) => t.trim()).filter(Boolean);
  if (morceaux.length < 2) return { erreur: `« ${ligne.trim()} » : il faut le NOM, un point-virgule (ou une tabulation), puis le prénom.` };
  return { nom: morceaux[0].slice(0, 60), prenom: morceaux[1].slice(0, 60) };
}

/**
 * Fusion de deux sauvegardes d'un même élève (cet appareil et le serveur) : pour chaque mission, celle finie
 * le plus récemment gagne. À date égale (ou inconnue), le serveur gagne. Rien n'est jamais retiré.
 */
export function fusionner(local: DonneesEnLigne, serveur: DonneesEnLigne): DonneesEnLigne {
  const progression: Progression = { ...local.progression };
  const dates: Record<string, number> = { ...local.dates };
  for (const [mission, niveaux] of Object.entries(serveur.progression)) {
    if (!(mission in progression) || (serveur.dates[mission] ?? 0) >= (local.dates[mission] ?? 0)) {
      progression[mission] = niveaux;
      if (serveur.dates[mission] !== undefined) dates[mission] = serveur.dates[mission];
    }
  }
  return { progression, dates };
}

/** Données lues sur le serveur : on n'y croit pas sur parole (format, types). */
export function lireDonnees(valeur: unknown): DonneesEnLigne {
  const v = (valeur ?? {}) as Partial<DonneesEnLigne>;
  const progression: Progression = {};
  if (v.progression && typeof v.progression === 'object') {
    for (const [mission, niveaux] of Object.entries(v.progression)) {
      if (niveaux && typeof niveaux === 'object') progression[mission] = niveaux;
    }
  }
  const dates: Record<string, number> = {};
  if (v.dates && typeof v.dates === 'object') {
    for (const [mission, date] of Object.entries(v.dates)) if (typeof date === 'number') dates[mission] = date;
  }
  return { progression, dates };
}

/** Même élève ? Prénom et nom comparés sans accent, majuscule ni espace (« DE LA TOUR Chloé » = « de la Tour chloe »). */
export const memeEleve = (a: Pick<Eleve, 'prenom' | 'nom'>, b: Pick<Eleve, 'prenom' | 'nom'>) =>
  simplifier(a.prenom) === simplifier(b.prenom) && simplifier(a.nom) === simplifier(b.nom) && simplifier(a.nom) !== '';

/** Le compte d'un bilan : par prénom et nom (dans les deux sens, au cas où l'élève les a inversés). */
export function trouverCompte<T extends Pick<Eleve, 'prenom' | 'nom'>>(comptes: readonly T[], eleve: Pick<Eleve, 'prenom' | 'nom'>): T | undefined {
  return comptes.find((c) => memeEleve(c, eleve)) ?? comptes.find((c) => memeEleve(c, { prenom: eleve.nom, nom: eleve.prenom }));
}
