// Version en ligne (glycines.blobsurf.com) : connexion de l'élève et envoi de sa progression sur son compte.
// Sur GitHub Pages et en développement, il n'y a pas de serveur : ce module ne fait rien et le jeu marche comme avant.
// Le serveur (PocketBase) est décrit dans serveur/ ; la fusion et les identifiants dans src/regles/compte.ts.
// Tous les appels vont au site du jeu lui-même (/api/…), jamais à un autre site.

import type { Eleve } from '../regles/exportBilan';
import { fusionner, lireDonnees, nettoyerIdentifiant, nettoyerMotDePasse, type DonneesEnLigne } from '../regles/compte';
import type { SuiviProgression } from './progression';

const CLE_SESSION = 'glycines-session-v1';
const CLE_PROPRIETAIRE = 'glycines-proprietaire'; // id du compte à qui appartient la progression de cet appareil

interface Session {
  token: string;
  eleve: { id: string; identifiant: string; prenom: string; nom: string; classe: string };
}

class ErreurServeur extends Error {
  constructor(readonly statut: number, message: string) {
    super(message);
  }
}

async function api<T>(methode: string, chemin: string, corps?: unknown, token?: string): Promise<T> {
  const reponse = await fetch(`/api${chemin}`, {
    method: methode,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: token } : {}) },
    body: corps === undefined ? undefined : JSON.stringify(corps),
  });
  const json = (await reponse.json().catch(() => ({}))) as { message?: string };
  if (!reponse.ok) throw new ErreurServeur(reponse.status, json.message ?? reponse.statusText);
  return json as T;
}

const lireTexte = (cle: string) => {
  try {
    return localStorage.getItem(cle);
  } catch {
    return null;
  }
};
const ecrireTexte = (cle: string, valeur: string | null) => {
  try {
    if (valeur === null) localStorage.removeItem(cle);
    else localStorage.setItem(cle, valeur);
  } catch {
    // stockage indisponible : la session ne dure que le temps de la page
  }
};

/** Le jeu est-il servi par son serveur (version en ligne) ? Jamais sur GitHub Pages. */
export async function serveurDisponible(): Promise<boolean> {
  if (location.hostname.endsWith('github.io')) return false;
  try {
    const reponse = await fetch('/api/health', { cache: 'no-store' });
    const json = (await reponse.json()) as { code?: number };
    return reponse.ok && json.code === 200;
  } catch {
    return false; // développement (Vite), fichier ouvert en local, ou hors ligne
  }
}

function lireSession(): Session | undefined {
  try {
    const s = JSON.parse(lireTexte(CLE_SESSION) ?? 'null') as Session | null;
    return s?.token && s.eleve?.id ? s : undefined;
  } catch {
    return undefined;
  }
}

/** Petit élément HTML (le texte est toujours inséré comme texte). */
function el<K extends keyof HTMLElementTagNameMap>(tag: K, attributs: Record<string, string> = {}, ...enfants: (Node | string)[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [cle, valeur] of Object.entries(attributs)) e.setAttribute(cle, valeur);
  e.append(...enfants);
  return e;
}

/** Fenêtre de connexion. Se résout quand l'élève est connecté. */
function demanderConnexion(racine: HTMLElement): Promise<Session> {
  return new Promise((resoudre) => {
    const identifiant = el('input', { name: 'identifiant', autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', required: '' });
    const motDePasse = el('input', { name: 'mot-de-passe', type: 'password', autocomplete: 'current-password', autocapitalize: 'none', spellcheck: 'false', required: '' });
    const oeil = el('button', { type: 'button', class: 'bouton connexion__oeil', 'aria-label': 'Voir le mot de passe' }, '👁');
    oeil.addEventListener('click', () => {
      const voir = motDePasse.type === 'password';
      motDePasse.type = voir ? 'text' : 'password';
      oeil.textContent = voir ? '🙈' : '👁';
      oeil.setAttribute('aria-label', voir ? 'Cacher le mot de passe' : 'Voir le mot de passe');
    });
    const message = el('p', { class: 'connexion__message', role: 'status' });
    const entrer = el('button', { type: 'submit', class: 'bouton bouton--principal' }, 'Entrer');
    const formulaire = el(
      'form',
      { class: 'fenetre__carte connexion' },
      el('h2', {}, 'Une journée aux Glycines'),
      el('p', {}, 'Connecte-toi avec ta carte : ton identifiant et ton mot de passe.'),
      el('label', {}, 'Identifiant', identifiant),
      el('label', {}, 'Mot de passe', el('span', { class: 'connexion__mdp' }, motDePasse, oeil)),
      message,
      entrer,
      el('p', { class: 'indice' }, 'Carte perdue ou mot de passe oublié ? Demande à ton enseignante.'),
    );
    const fenetre = el('div', { class: 'fenetre connexion-fenetre' }, formulaire);
    racine.append(fenetre);
    setTimeout(() => identifiant.focus(), 50);

    formulaire.addEventListener('submit', async (evenement) => {
      evenement.preventDefault();
      message.textContent = '';
      entrer.disabled = true;
      try {
        const reponse = await api<{ token: string; record: Session['eleve'] }>('POST', '/collections/eleves/auth-with-password', {
          identity: nettoyerIdentifiant(identifiant.value),
          password: nettoyerMotDePasse(motDePasse.value),
        });
        const { id, identifiant: ident, prenom, nom, classe } = reponse.record;
        const session: Session = { token: reponse.token, eleve: { id, identifiant: ident, prenom, nom, classe } };
        ecrireTexte(CLE_SESSION, JSON.stringify(session));
        fenetre.remove();
        resoudre(session);
      } catch (erreur) {
        const statut = erreur instanceof ErreurServeur ? erreur.statut : 0;
        message.textContent =
          statut === 429 ? 'Trop d’essais : attends une minute, puis réessaie.' : statut ? 'Identifiant ou mot de passe incorrect. Regarde bien ta carte.' : 'Pas de connexion internet.';
        motDePasse.value = '';
      } finally {
        entrer.disabled = false;
      }
    });
  });
}

/** Question posée une seule fois quand cet appareil garde des missions jouées sans compte. */
function demanderSiProgressionEstALui(racine: HTMLElement, nombre: number, prenom: string): Promise<boolean> {
  return new Promise((resoudre) => {
    const oui = el('button', { type: 'button', class: 'bouton bouton--principal' }, 'Oui, c’est moi : je les garde');
    const non = el('button', { type: 'button', class: 'bouton bouton--principal bouton--secondaire' }, 'Non, ce n’est pas moi');
    const fenetre = el(
      'div',
      { class: 'fenetre' },
      el('div', { class: 'fenetre__carte connexion' }, el('h2', {}, `Bonjour ${prenom} !`), el('p', {}, `Cet appareil garde ${nombre === 1 ? 'une mission jouée' : `${nombre} missions jouées`} sans compte. Est-ce toi qui ${nombre === 1 ? 'l’as jouée' : 'les as jouées'} ?`), oui, non),
    );
    racine.append(fenetre);
    const repondre = (reponse: boolean) => {
      fenetre.remove();
      resoudre(reponse);
    };
    oui.addEventListener('click', () => repondre(true));
    non.addEventListener('click', () => repondre(false));
  });
}

export interface CompteEleve {
  identite: () => Eleve | undefined;
  /** Bloc « Connecté(e) : Léa · Se déconnecter », en haut de la liste des missions (elle recouvre la barre du haut). */
  bloc: () => HTMLElement;
}

/**
 * Version en ligne : demande la connexion (si besoin), puis garde la progression de l'appareil et celle du compte
 * en accord. À appeler avant d'ouvrir la liste des missions : ensuite, la progression reçue est rangée sans
 * redessiner l'écran (pour ne jamais interrompre une mission ou son bilan).
 */
export async function brancherCompte(racine: HTMLElement, suivi: SuiviProgression): Promise<CompteEleve> {
  let session = lireSession() ?? (await demanderConnexion(racine));

  // Ordinateur partagé : la progression de cet appareil appartient peut-être à un autre élève.
  const proprietaire = lireTexte(CLE_PROPRIETAIRE);
  const nombreLocal = Object.keys(suivi.donnees().progression).length;
  if (proprietaire && proprietaire !== session.eleve.id) suivi.effacer();
  else if (!proprietaire && nombreLocal > 0 && !(await demanderSiProgressionEstALui(racine, nombreLocal, session.eleve.prenom))) suivi.effacer();
  ecrireTexte(CLE_PROPRIETAIRE, session.eleve.id);

  // ── Barre du haut : qui est connecté, état de la sauvegarde, déconnexion ──
  const etat = el('span', { class: 'compte__etat', role: 'status' });
  const bouton = el('button', { type: 'button', class: 'bouton bouton--texte compte', 'aria-label': `Connecté : ${session.eleve.prenom}. Se déconnecter` }, `👤 ${session.eleve.prenom}`, etat);
  const deconnecter = () => {
    if (!confirm(`Se déconnecter ? Ta progression est enregistrée sur ton compte, tu la retrouveras en te reconnectant.`)) return;
    suivi.effacer();
    ecrireTexte(CLE_SESSION, null);
    ecrireTexte(CLE_PROPRIETAIRE, null);
    location.reload();
  };
  bouton.addEventListener('click', deconnecter);
  racine.querySelector('.barre__actions')?.append(bouton);
  const montrerEtat = (texte: string, titre: string) => {
    etat.textContent = texte;
    bouton.title = titre;
  };

  // ── Synchronisation : on relit le compte, on fusionne, on renvoie si besoin ──
  const canonique = (d: DonneesEnLigne) =>
    JSON.stringify(
      Object.keys(d.progression)
        .sort()
        .map((m) => [m, d.progression[m], d.dates[m] ?? 0]),
    );
  let enCours = false;
  let encore = false;
  const synchroniser = async (): Promise<void> => {
    if (enCours) {
      encore = true;
      return;
    }
    enCours = true;
    montrerEtat(' ⏳', 'Enregistrement en cours…');
    try {
      const filtre = encodeURIComponent(`eleve="${session.eleve.id}"`);
      const liste = await api<{ items: { id: string; data: unknown; rev?: number }[] }>('GET', `/collections/progressions/records?filter=${filtre}&perPage=1`, undefined, session.token);
      let fiche = liste.items[0];
      if (!fiche) fiche = await api('POST', '/collections/progressions/records', { eleve: session.eleve.id, data: suivi.donnees(), rev: 0 }, session.token);
      const serveur = lireDonnees(fiche.data);
      const fusion = fusionner(suivi.donnees(), serveur);
      if (canonique(fusion) !== canonique(suivi.donnees())) suivi.remplacer(fusion);
      if (canonique(fusion) !== canonique(serveur)) {
        await api('PATCH', `/collections/progressions/records/${fiche.id}`, { data: fusion, rev: (fiche.rev ?? 0) + 1 }, session.token);
      }
      montrerEtat(' ✓', 'Progression enregistrée sur ton compte');
    } catch (erreur) {
      const statut = erreur instanceof ErreurServeur ? erreur.statut : 0;
      if (statut === 409) {
        encore = true; // un autre appareil vient d'envoyer : on relit et on refusionne
      } else if (statut === 401 || statut === 403) {
        // Session expirée : on se reconnecte, puis on renvoie.
        ecrireTexte(CLE_SESSION, null);
        const ancien = session.eleve.id;
        session = await demanderConnexion(racine);
        if (session.eleve.id !== ancien) {
          // Un autre élève s'est connecté à la place : on repart proprement, avec sa progression à lui.
          suivi.effacer();
          ecrireTexte(CLE_PROPRIETAIRE, session.eleve.id);
          location.reload();
          return;
        }
        encore = true;
      } else {
        montrerEtat(' ⚠', 'Pas de connexion : la progression est gardée sur cet appareil et sera envoyée plus tard');
      }
    } finally {
      enCours = false;
      if (encore) {
        encore = false;
        setTimeout(() => void synchroniser(), 300);
      }
    }
  };

  suivi.surChangement(() => void synchroniser());
  window.addEventListener('online', () => void synchroniser());
  await synchroniser();

  return {
    identite: () => ({ prenom: session.eleve.prenom, nom: session.eleve.nom, classe: session.eleve.classe }),
    bloc: () => {
      const quitter = el('button', { type: 'button', class: 'bouton bouton--texte' }, 'Se déconnecter');
      quitter.addEventListener('click', deconnecter);
      return el(
        'div',
        { class: 'compte-bloc' },
        el('span', {}, `👤 ${session.eleve.prenom} · ta progression est enregistrée sur ton compte.`),
        quitter,
      );
    },
  };
}
