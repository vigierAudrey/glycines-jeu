import { describe, expect, it } from 'vitest';
import { fabriquerIdentifiants, fusionner, lireDonnees, lireLigneEleve, motDePasseSimple, nettoyerIdentifiant, nettoyerMotDePasse, trouverCompte } from '../src/regles/compte';

// Noms inventés : aucun nom d'élève réel dans le dépôt (il est public).
describe('identifiants', () => {
  it('prénom en minuscules, sans accent', () => {
    expect(fabriquerIdentifiants([{ prenom: 'Maëlys', nom: 'EXEMPLE' }, { prenom: 'Chloé', nom: 'MODELE' }])).toEqual(['maelys', 'chloe']);
  });
  it('premier prénom pour un prénom composé', () => {
    expect(fabriquerIdentifiants([{ prenom: 'Jean-Baptiste', nom: 'EXEMPLE' }])).toEqual(['jean']);
  });
  it('même prénom : juste assez de lettres du nom pour les distinguer', () => {
    const ids = fabriquerIdentifiants([
      { prenom: 'Lola', nom: 'DUPONT' },
      { prenom: 'Lola', nom: 'DURAND' },
      { prenom: 'Lola', nom: 'PETIT' },
      { prenom: 'Emma', nom: 'BERNARD' },
    ]);
    expect(ids).toEqual(['loladup', 'loladur', 'lolap', 'emma']);
  });
  it('tient compte des comptes déjà créés', () => {
    expect(fabriquerIdentifiants([{ prenom: 'Emma', nom: 'BERNARD' }], ['emma'])).toEqual(['emmab']);
  });
  it('même prénom et même nom : un chiffre', () => {
    expect(fabriquerIdentifiants([{ prenom: 'Emma', nom: 'BERNARD' }, { prenom: 'Emma', nom: 'BERNARD' }])).toEqual(['emma', 'emma2']);
  });
  it('pardonne ce que tape l’élève', () => {
    expect(nettoyerIdentifiant(' Léa ')).toBe('lea');
    expect(nettoyerMotDePasse('Soleil42 ')).toBe('soleil42');
  });
});

describe('mots de passe', () => {
  it('un mot de 6 lettres et 2 chiffres', () => {
    const tirages = [0, 0.5];
    expect(motDePasseSimple(() => tirages.shift() ?? 0)).toMatch(/^[a-z]{6}[1-9][0-9]$/);
    for (let i = 0; i < 50; i++) expect(motDePasseSimple(Math.random)).toMatch(/^[a-z]{6}[1-9][0-9]$/);
  });
});

describe('liste de classe collée', () => {
  it('NOM ; Prénom ou avec une tabulation', () => {
    expect(lireLigneEleve('EXEMPLE ; Léa')).toEqual({ nom: 'EXEMPLE', prenom: 'Léa' });
    expect(lireLigneEleve('DE LA TOUR\tInès')).toEqual({ nom: 'DE LA TOUR', prenom: 'Inès' });
    expect(lireLigneEleve('   ')).toBeUndefined();
    expect(lireLigneEleve('EXEMPLE Léa')).toHaveProperty('erreur');
  });
});

describe('fusion entre deux appareils', () => {
  it('garde la mission finie le plus récemment, n’enlève rien', () => {
    const local = { progression: { m01: { A: 'N4' as const }, m02: { B: 'N2' as const } }, dates: { m01: 200, m02: 100 } };
    const serveur = { progression: { m01: { A: 'N1' as const }, m03: { C: 'N3' as const } }, dates: { m01: 150, m03: 50 } };
    expect(fusionner(local, serveur)).toEqual({
      progression: { m01: { A: 'N4' }, m02: { B: 'N2' }, m03: { C: 'N3' } },
      dates: { m01: 200, m02: 100, m03: 50 },
    });
  });
  it('à date inconnue, le serveur gagne', () => {
    expect(fusionner({ progression: { m01: { A: 'N1' } }, dates: {} }, { progression: { m01: { A: 'N3' } }, dates: {} }).progression).toEqual({ m01: { A: 'N3' } });
  });
  it('relit prudemment ce que renvoie le serveur', () => {
    expect(lireDonnees(null)).toEqual({ progression: {}, dates: {} });
    expect(lireDonnees({ progression: { m01: 'x' }, dates: { m01: 'hier' } })).toEqual({ progression: {}, dates: {} });
  });
});

describe('bilan → compte', () => {
  const comptes = [{ id: 1, prenom: 'Chloé', nom: 'DE LA TOUR' }, { id: 2, prenom: 'Inès', nom: 'DE LA TOUR' }];
  it('reconnaît l’élève sans tenir compte des accents ni des majuscules', () => {
    expect(trouverCompte(comptes, { prenom: 'chloe', nom: 'De la Tour' })?.id).toBe(1);
  });
  it('prénom et nom inversés', () => {
    expect(trouverCompte(comptes, { prenom: 'De la Tour', nom: 'Inès' })?.id).toBe(2);
  });
  it('inconnu : rien', () => {
    expect(trouverCompte(comptes, { prenom: 'Zoé', nom: 'AUTRE' })).toBeUndefined();
  });
});
