// Suivi des élèves (suivi.html), version en ligne seulement : l'enseignante se connecte avec son compte
// administrateur et voit la progression de tous ses élèves, classe par classe. Elle peut aussi :
// - créer les comptes de sa classe à partir de la liste collée depuis l'ENT, et imprimer les cartes de connexion ;
// - donner un nouveau mot de passe à un élève qui a perdu sa carte ;
// - récupérer d'un coup les fichiers de bilan (.json) que les élèves avaient avant les comptes.
// Les mots de passe ne sont visibles qu'au moment où ils sont créés (le serveur ne garde qu'une empreinte).
// Les noms viennent du serveur : la page est construite élément par élément (texte toujours inséré comme texte).
// Logique pure dans src/regles/compte.ts et src/regles/bilanClasse.ts ; serveur décrit dans serveur/.

import './enseignante.css';
import './suivi.css';
import { chargerContenu } from './contenu/charger';
import { classeEnCsv, lireFichierBilan, pointsFaibles, tableauxClasse, type BilanEleve, type TableauClasse } from './regles/bilanClasse';
import { fabriquerIdentifiants, fusionner, lireDonnees, lireLigneEleve, motDePasseSimple, trouverCompte, type DonneesEnLigne } from './regles/compte';

const contenu = chargerContenu();
const parties = [
  { titre: 'Bloc 2', referentiel: contenu.referentiel },
  ...(contenu.referentielPse ? [{ titre: 'PSE', referentiel: contenu.referentielPse }] : []),
];
const racine = document.querySelector<HTMLElement>('#suivi')!;
const CLE_JETON = 'glycines-suivi-jeton'; // sessionStorage : oublié à la fermeture de l'onglet

interface CompteEleve {
  id: string;
  identifiant: string;
  prenom: string;
  nom: string;
  classe: string;
  derniere_activite: string;
}
interface FicheProgression {
  id: string;
  eleve: string;
  data: unknown;
  rev?: number;
}

// ---------- Construction de la page ----------
type Enfant = Node | string | number | false | null | undefined | Enfant[];
/** Élément HTML : attributs (on… = écouteur) puis enfants ; le texte est toujours inséré comme texte. */
function h<K extends keyof HTMLElementTagNameMap>(tag: K, attributs: Record<string, unknown> = {}, ...enfants: Enfant[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [cle, valeur] of Object.entries(attributs)) {
    if (valeur === undefined || valeur === null || valeur === false) continue;
    if (cle.startsWith('on') && typeof valeur === 'function') e.addEventListener(cle.slice(2), valeur as EventListener);
    else if (cle === 'value') (e as HTMLInputElement).value = String(valeur);
    else e.setAttribute(cle, valeur === true ? '' : String(valeur));
  }
  const ajouter = (x: Enfant): void => {
    if (Array.isArray(x)) x.forEach(ajouter);
    else if (x !== false && x !== null && x !== undefined) e.append(x instanceof Node ? x : String(x));
  };
  enfants.forEach(ajouter);
  return e;
}
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;

// ---------- Accès au serveur ----------
let jeton = sessionStorage.getItem(CLE_JETON) ?? '';

class ErreurServeur extends Error {
  constructor(readonly statut: number, message: string) {
    super(message);
  }
}
async function api<T>(methode: string, chemin: string, corps?: unknown): Promise<T> {
  const reponse = await fetch(`/api${chemin}`, {
    method: methode,
    headers: { 'Content-Type': 'application/json', ...(jeton ? { Authorization: jeton } : {}) },
    body: corps === undefined ? undefined : JSON.stringify(corps),
  });
  const json = (await reponse.json().catch(() => ({}))) as { message?: string };
  if (reponse.status === 401 && jeton) seDeconnecter('Session terminée : reconnectez-vous.');
  if (!reponse.ok) throw new ErreurServeur(reponse.status, json.message ?? reponse.statusText);
  return json as T;
}

/** Tirage sûr (crypto) pour les mots de passe. */
const hasardSur = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;

// ---------- Connexion de l'enseignante ----------
function champMotDePasse(nom: string): HTMLElement {
  const champ = h('input', { name: nom, type: 'password', autocomplete: 'current-password', required: true });
  const oeil = h('button', { type: 'button', class: 'petit', 'aria-label': 'Voir le mot de passe' }, '👁');
  oeil.addEventListener('click', () => {
    champ.type = champ.type === 'password' ? 'text' : 'password';
    oeil.textContent = champ.type === 'password' ? '👁' : '🙈';
  });
  return h('span', { class: 'mdp' }, champ, oeil);
}

function afficherConnexion(message = '') {
  const email = h('input', { name: 'email', type: 'email', autocomplete: 'username', autocapitalize: 'none', required: true });
  const erreur = h('p', { class: 'messages erreur', role: 'status' }, message);
  const formulaire = h(
    'form',
    { class: 'connexion-suivi' },
    h('label', {}, 'E-mail du compte administrateur', email),
    h('label', {}, 'Mot de passe', champMotDePasse('mdp')),
    erreur,
    h('button', { type: 'submit', class: 'petit fort' }, 'Entrer'),
  );
  formulaire.addEventListener('submit', async (evenement) => {
    evenement.preventDefault();
    const donnees = new FormData(formulaire);
    try {
      jeton = '';
      const r = await api<{ token: string }>('POST', '/collections/_superusers/auth-with-password', { identity: email.value.trim(), password: String(donnees.get('mdp')) });
      jeton = r.token;
      sessionStorage.setItem(CLE_JETON, jeton);
      void charger();
    } catch (e) {
      const statut = e instanceof ErreurServeur ? e.statut : 0;
      erreur.textContent =
        statut === 429 ? 'Trop d’essais : patientez une minute.' : statut ? 'E-mail ou mot de passe incorrect (compte administrateur).' : 'Serveur injoignable : cette page ne marche que sur la version en ligne.';
    }
  });
  racine.replaceChildren(
    h('header', { class: 'entete' }, h('h1', {}, 'Suivi des élèves'), h('p', { class: 'meta' }, 'Une journée aux Glycines · version en ligne')),
    h('section', {}, h('h2', {}, 'Connexion enseignante'), formulaire),
  );
}

function seDeconnecter(message = '') {
  jeton = '';
  sessionStorage.removeItem(CLE_JETON);
  afficherConnexion(message);
}

// ---------- Données ----------
let comptes: CompteEleve[] = [];
let fiches = new Map<string, FicheProgression>(); // id de l'élève → sa progression sur le serveur
let classeChoisie = '';
let cartes: { compte: Pick<CompteEleve, 'identifiant' | 'prenom' | 'nom' | 'classe'>; motDePasse: string }[] = [];
let messagesImport: { texte: string; genre: 'ok' | 'erreur' | 'avertissement' }[] = [];

async function charger() {
  try {
    const [e, p] = await Promise.all([
      api<{ items: CompteEleve[] }>('GET', '/collections/eleves/records?perPage=500&sort=classe,nom,prenom'),
      api<{ items: FicheProgression[] }>('GET', '/collections/progressions/records?perPage=500'),
    ]);
    comptes = e.items;
    fiches = new Map(p.items.map((f) => [f.eleve, f]));
    dessiner();
  } catch {
    if (jeton) seDeconnecter('Impossible de lire les comptes. Reconnectez-vous.');
  }
}

const classes = () => [...new Set(comptes.map((c) => c.classe).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'));
const comptesVisibles = () => comptes.filter((c) => !classeChoisie || c.classe === classeChoisie);
const progressionDe = (id: string) => lireDonnees(fiches.get(id)?.data).progression;
const dateCourte = (iso: string) => (iso ? new Date(iso.replace(' ', 'T')).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : 'jamais');
const bilansVisibles = (): BilanEleve[] =>
  comptesVisibles().map((c) => ({ eleve: { prenom: c.prenom, nom: c.nom, classe: c.classe }, date: (c.derniere_activite || '').slice(0, 10), progression: progressionDe(c.id) }));

// ---------- Affichage ----------
function dessiner() {
  const visibles = comptesVisibles();
  const choixClasse = h(
    'select',
    {
      onchange: (e: Event) => {
        classeChoisie = (e.target as HTMLSelectElement).value;
        dessiner();
      },
    },
    h('option', { value: '' }, 'Toutes'),
    classes().map((c) => h('option', { value: c, selected: c === classeChoisie }, c)),
  );
  racine.replaceChildren(
    ...[
    h(
      'header',
      { class: 'entete' },
      h('h1', {}, 'Suivi des élèves'),
      h('p', { class: 'meta' }, `Une journée aux Glycines · ${pluriel(comptes.length, 'compte')} élève${comptes.length > 1 ? 's' : ''}`),
      h(
        'div',
        { class: 'actions' },
        h('label', {}, 'Classe ', choixClasse),
        h('button', { type: 'button', class: 'petit', onclick: () => void charger() }, '🔄 Actualiser'),
        h('button', { type: 'button', class: 'petit', onclick: telechargerCsv }, '📊 Tableau (LibreOffice ou Excel)'),
        h('button', { type: 'button', class: 'petit', onclick: () => imprimer('impression-suivi') }, '🖨 Imprimer'),
        h('button', { type: 'button', class: 'petit', onclick: () => seDeconnecter() }, 'Se déconnecter'),
      ),
    ),
    cartes.length ? sectionCartes() : null,
    sectionEleves(visibles),
    visibles.length ? sectionNiveaux(tableauxClasse(bilansVisibles(), contenu.missions, parties)) : null,
    sectionImport(),
    sectionAjout(),
    h(
      'section',
      {},
      h('h2', {}, 'Bon à savoir'),
      h(
        'ul',
        {},
        h('li', {}, 'Un élève ne voit que sa propre progression. Personne ne peut créer de compte à part vous.'),
        h('li', {}, 'Pour supprimer un compte ou corriger un nom : ', h('a', { href: '/_/', target: '_blank', rel: 'noopener' }, 'administration du serveur'), ', table « eleves ».'),
        h('li', {}, 'En fin d’année, supprimez les comptes de la classe (données personnelles d’élèves).'),
      ),
    ),
    ].filter((x): x is HTMLElement => x !== null),
  );
}

function sectionEleves(visibles: CompteEleve[]) {
  return h(
    'section',
    { class: 'eleves' },
    h('h2', {}, `Élèves${classeChoisie ? ` · ${classeChoisie}` : ''}`),
    visibles.length
      ? h(
          'div',
          { class: 'defilement' },
          h(
            'table',
            { class: 'tableau-classe tableau-eleves' },
            h('thead', {}, h('tr', {}, ['Élève', 'Identifiant', 'Dernière activité', 'Missions', ''].map((t) => h('th', {}, t)))),
            h(
              'tbody',
              {},
              visibles.map((c) =>
                h(
                  'tr',
                  {},
                  h('th', {}, `${c.nom} ${c.prenom} `, c.classe && h('span', { class: 'meta' }, c.classe)),
                  h('td', {}, h('code', {}, c.identifiant)),
                  h('td', {}, dateCourte(c.derniere_activite)),
                  h('td', {}, Object.keys(progressionDe(c.id)).length),
                  h('td', {}, h('button', { type: 'button', class: 'petit', onclick: () => void nouveauMotDePasse(c) }, '🔑 Nouveau mot de passe')),
                ),
              ),
            ),
          ),
        )
      : h('p', {}, 'Aucun compte pour l’instant : créez-les plus bas, dans « Ajouter des élèves ».'),
  );
}

function sectionNiveaux(tableaux: TableauClasse[]) {
  const niveau = (n?: string, confirme?: string) =>
    n
      ? h('span', { class: `niveau niveau--${n}${confirme === n ? '' : ' niveau--a-confirmer'}`, title: confirme === n ? 'Confirmé dans au moins deux missions' : 'Atteint dans une seule mission : à confirmer' }, n)
      : h('span', { class: 'meta' }, '·');
  return h(
    'section',
    { class: 'bilans-classe' },
    h('h2', {}, 'Niveaux par compétence'),
    tableaux.map((t) => [
      h('h4', {}, t.titre),
      h(
        'div',
        { class: 'defilement' },
        h(
          'table',
          { class: 'tableau-classe' },
          h('thead', {}, h('tr', {}, h('th', {}, 'Élève'), h('th', {}, 'Missions faites'), t.competences.map((c) => h('th', { title: c.intitule }, c.code)))),
          h('tbody', {}, t.lignes.map((l) => h('tr', {}, h('th', {}, `${l.eleve.nom} ${l.eleve.prenom}`), h('td', {}, l.missionsFaites), l.niveaux.map((n, j) => h('td', {}, niveau(n, l.confirmes[j])))))),
          h(
            'tfoot',
            {},
            h('tr', {}, h('th', {}, 'Acquis (N3 ou N4)'), h('td', {}), t.synthese.map((x) => h('td', {}, `${x.acquise}/${t.lignes.length}`))),
            h('tr', {}, h('th', {}, 'Acquis confirmé'), h('td', {}), t.synthese.map((x) => h('td', {}, `${x.confirmee}/${t.lignes.length}`))),
          ),
        ),
      ),
      pointsFaibles(t).length
        ? h(
            'p',
            { class: 'points-faibles' },
            '🎯 ',
            h('strong', {}, 'À reprendre en classe en priorité : '),
            pointsFaibles(t)
              .map((x) => `${x.code} (${x.travaillee ? `acquis par ${x.acquise} sur ${x.travaillee} qui l'ont travaillée` : 'jamais travaillée'})`)
              .join(' · '),
          )
        : null,
      h('details', { class: 'legende' }, h('summary', {}, 'Que veulent dire les codes ?'), h('ul', {}, t.competences.map((c) => h('li', {}, h('strong', {}, c.code), ` ${c.intitule}`)))),
    ]),
    h('p', { class: 'meta' }, 'Meilleur niveau obtenu dans le jeu, toutes missions confondues. Niveau en pointillés : atteint dans une seule mission, pas encore confirmé (il faut deux missions). « · » : compétence pas encore travaillée.'),
  );
}

function sectionImport() {
  const champ = h('input', { type: 'file', accept: '.json,application/json', multiple: true });
  champ.addEventListener('change', () => {
    if (champ.files?.length) void importer(champ.files);
  });
  return h(
    'section',
    {},
    h('h2', {}, 'Récupérer les anciens bilans (.json)'),
    h('p', {}, 'Les « Fichiers de données » téléchargés par les élèves avant les comptes. Chaque fichier porte le prénom et le nom de l’élève : sa progression est ajoutée à son compte (rien n’est retiré).'),
    h('label', { class: 'depot' }, h('span', {}, '📂 Choisir les fichiers (plusieurs d’un coup)'), champ),
    h('ul', { class: 'messages' }, messagesImport.map((m) => h('li', { class: m.genre }, m.texte))),
  );
}

function sectionAjout() {
  const classe = h('input', { name: 'classe', required: true, maxlength: 30, value: classeChoisie, placeholder: 'TAAGA' });
  const liste = h('textarea', { name: 'liste', rows: 8, placeholder: 'DUPONT ; Léa\nMARTIN ; Noah' });
  const apercu = h('div');
  const formulaire = h(
    'form',
    { class: 'ajout' },
    h('label', {}, 'Classe', classe),
    h('label', {}, 'Liste des élèves', liste),
    apercu,
    h('div', { class: 'actions' }, h('button', { type: 'button', class: 'petit', onclick: () => montrerApercu() }, '👀 Voir les identifiants'), h('button', { type: 'submit', class: 'petit fort' }, 'Créer les comptes')),
  );
  const lire = () => {
    const lignes = liste.value.split(/\r?\n/).map(lireLigneEleve).filter((l) => l !== undefined);
    const erreurs = lignes.filter((l): l is { erreur: string } => 'erreur' in l).map((l) => l.erreur);
    const eleves = lignes.filter((l): l is { prenom: string; nom: string } => !('erreur' in l));
    // Pas de doublon : un élève qui a déjà un compte (même prénom, même nom) est ignoré.
    const nouveaux = eleves.filter((e) => !trouverCompte(comptes, e));
    const identifiants = fabriquerIdentifiants(nouveaux, comptes.map((c) => c.identifiant));
    return { classe: classe.value.trim(), erreurs, dejaLa: eleves.length - nouveaux.length, nouveaux: nouveaux.map((e, i) => ({ ...e, classe: classe.value.trim(), identifiant: identifiants[i] })) };
  };
  const montrerApercu = () => {
    const { erreurs, dejaLa, nouveaux } = lire();
    apercu.replaceChildren(
      h(
        'div',
        {},
      h('ul', { class: 'messages' }, erreurs.map((e) => h('li', { class: 'erreur' }, e)), dejaLa > 0 && h('li', { class: 'avertissement' }, `${pluriel(dejaLa, 'élève')} déjà inscrit${dejaLa > 1 ? 's' : ''} : ignoré${dejaLa > 1 ? 's' : ''}.`)),
      nouveaux.length > 0 && [h('p', {}, `${pluriel(nouveaux.length, 'compte')} à créer :`), h('ul', { class: 'apercu' }, nouveaux.map((n) => h('li', {}, `${n.nom} ${n.prenom} → `, h('code', {}, n.identifiant))))],
      ),
    );
  };
  formulaire.addEventListener('submit', async (evenement) => {
    evenement.preventDefault();
    const { classe: nomClasse, nouveaux, erreurs } = lire();
    if (!nomClasse || !nouveaux.length || erreurs.length) return montrerApercu();
    const crees: typeof cartes = [];
    const echecs: string[] = [];
    for (const n of nouveaux) {
      const motDePasse = motDePasseSimple(hasardSur);
      try {
        await api('POST', '/collections/eleves/records', { identifiant: n.identifiant, prenom: n.prenom, nom: n.nom, classe: nomClasse, password: motDePasse, passwordConfirm: motDePasse });
        crees.push({ compte: n, motDePasse });
      } catch (e) {
        echecs.push(`${n.nom} ${n.prenom} : ${e instanceof Error ? e.message : 'erreur'}`);
      }
    }
    cartes = [...cartes, ...crees];
    classeChoisie = nomClasse;
    await charger();
    if (echecs.length) alert(`Comptes non créés :\n${echecs.join('\n')}`);
    racine.querySelector('.cartes-zone')?.scrollIntoView({ behavior: 'smooth' });
  });
  return h(
    'section',
    {},
    h('h2', {}, 'Ajouter des élèves'),
    h('p', {}, 'Collez la liste copiée depuis l’ENT : une ligne par élève, ', h('strong', {}, 'NOM'), ' puis ', h('strong', {}, 'Prénom'), ' (séparés par une tabulation ou un point-virgule). Identifiants et mots de passe sont fabriqués tout seuls, très simples à taper.'),
    formulaire,
  );
}

function sectionCartes() {
  return h(
    'section',
    { class: 'cartes-zone' },
    h('h2', {}, 'Cartes de connexion à imprimer'),
    h('p', { class: 'meta' }, '⚠️ Les mots de passe ne s’affichent qu’ici, maintenant. Imprimez-les (ou notez-les) avant de fermer la page.'),
    h(
      'div',
      { class: 'actions' },
      h('button', { type: 'button', class: 'petit fort', onclick: () => imprimer('impression-cartes') }, '🖨 Imprimer les cartes'),
      h(
        'button',
        {
          type: 'button',
          class: 'petit',
          onclick: () => {
            if (!confirm('Les mots de passe ne seront plus affichés. Les cartes sont bien imprimées ?')) return;
            cartes = [];
            dessiner();
          },
        },
        'J’ai imprimé : fermer',
      ),
    ),
    h(
      'div',
      { class: 'cartes' },
      cartes.map(({ compte, motDePasse }) =>
        h(
          'div',
          { class: 'carte' },
          h('p', { class: 'carte__titre' }, 'Une journée aux Glycines'),
          h('p', { class: 'carte__nom' }, `${compte.prenom} ${compte.nom}${compte.classe ? ` · ${compte.classe}` : ''}`),
          h('p', {}, 'Site : ', h('strong', {}, location.host)),
          h('p', {}, 'Identifiant : ', h('strong', { class: 'carte__code' }, compte.identifiant)),
          h('p', {}, 'Mot de passe : ', h('strong', { class: 'carte__code' }, motDePasse)),
        ),
      ),
    ),
  );
}

// ---------- Actions ----------
async function nouveauMotDePasse(c: CompteEleve) {
  if (!confirm(`Donner un nouveau mot de passe à ${c.prenom} ${c.nom} ? L’ancien ne marchera plus.`)) return;
  const motDePasse = motDePasseSimple(hasardSur);
  try {
    await api('PATCH', `/collections/eleves/records/${c.id}`, { password: motDePasse, passwordConfirm: motDePasse });
  } catch {
    alert('Ça n’a pas marché. Réessayez.');
    return;
  }
  cartes = [...cartes, { compte: c, motDePasse }];
  dessiner();
  racine.querySelector('.cartes-zone')?.scrollIntoView({ behavior: 'smooth' });
}

/** Ajoute la progression d'un fichier de bilan au compte de l'élève (fusion : rien n'est retiré). */
async function importer(fichiers: FileList) {
  messagesImport = [];
  for (const fichier of [...fichiers]) {
    const lu = fichier.size > 1_000_000 ? { erreur: 'fichier trop gros' } : lireFichierBilan(await fichier.text(), contenu.missions);
    if ('erreur' in lu) {
      messagesImport.push({ texte: `${fichier.name} : ${lu.erreur}`, genre: 'erreur' });
      continue;
    }
    const { eleve, progression } = lu.bilan;
    const compte = trouverCompte(comptes, eleve);
    if (!compte) {
      messagesImport.push({ texte: `${fichier.name} : aucun compte pour « ${eleve.prenom} ${eleve.nom} ». Créez-le, ou vérifiez l’orthographe, puis recommencez.`, genre: 'erreur' });
      continue;
    }
    try {
      const fiche = fiches.get(compte.id);
      const venu: DonneesEnLigne = { progression, dates: {} };
      if (!fiche) await api('POST', '/collections/progressions/records', { eleve: compte.id, data: venu, rev: 0 });
      else await api('PATCH', `/collections/progressions/records/${fiche.id}`, { data: fusionner(venu, lireDonnees(fiche.data)), rev: (fiche.rev ?? 0) + 1 });
      await charger();
      const n = Object.keys(progression).length;
      messagesImport.push({ texte: `✓ ${compte.prenom} ${compte.nom} : ${pluriel(n, 'mission')} lue${n > 1 ? 's' : ''}${lu.avertissement ? ` (${lu.avertissement})` : ''}.`, genre: lu.avertissement ? 'avertissement' : 'ok' });
    } catch (e) {
      messagesImport.push({ texte: `${fichier.name} : envoi impossible (${e instanceof Error ? e.message : 'erreur'}). Réessayez.`, genre: 'erreur' });
    }
  }
  dessiner();
}

function telechargerCsv() {
  const url = URL.createObjectURL(new Blob([classeEnCsv(tableauxClasse(bilansVisibles(), contenu.missions, parties))], { type: 'text/csv;charset=utf-8' }));
  const lien = h('a', { href: url, download: `suivi-glycines-${classeChoisie || 'toutes-classes'}-${new Date().toISOString().slice(0, 10)}.csv` });
  document.body.append(lien);
  lien.click();
  lien.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function imprimer(classeImpression: string) {
  document.documentElement.classList.add(classeImpression);
  racine.querySelectorAll<HTMLDetailsElement>('.legende').forEach((d) => (d.open = true));
  const nettoyer = () => {
    document.documentElement.classList.remove(classeImpression);
    window.removeEventListener('afterprint', nettoyer);
  };
  window.addEventListener('afterprint', nettoyer);
  window.print();
}

if (jeton) void charger();
else afficherConnexion();
