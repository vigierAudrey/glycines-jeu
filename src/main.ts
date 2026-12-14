// Point d'entrée du jeu : on charge le contenu, on calcule le plan, on monte le décor et l'interface.
// L'ordre suit les couches de l'architecture (voir docs/ARCHITECTURE.md) : contenu → règles → 3D → interface.

import * as THREE from 'three';
import './style.css';
import { chargerContenu } from './contenu/charger';
import { lirePlan, positionDansZone, trouverZone } from './regles/plan';
import { creerTheatre } from './scene3d/creerScene';
import { construireAile } from './scene3d/construireAile';
import { construireMeubles } from './scene3d/meubles';
import { placerPersonnages, poserRespiration } from './scene3d/personnages';
import { ecarterEtiquettesDesPersonnes } from './scene3d/ecartEtiquettes';
import { brancherMarche } from './scene3d/marche';
import { ecouterTouchers } from './scene3d/toucher';
import { ficheDe } from './regles/fiche';
import { creerBulle } from './ui/bulle';
import { monterInterface } from './ui/interface';
import { monterMissions } from './ui/mission';
import { suivreProgression } from './ui/progression';
import { brancherCompte, serveurDisponible, type CompteEleve } from './ui/compte';
import { brancherVoix } from './ui/voix';

const contenu = chargerContenu();
const lieu = contenu.lieux[0];
const plan = lirePlan(lieu);

const centre = new THREE.Vector3(plan.largeur / 2, 0, plan.profondeur / 2);
const theatre = creerTheatre(document.querySelector<HTMLElement>('#scene')!, centre, Math.max(plan.largeur, plan.profondeur));
theatre.scene.add(construireAile(plan));
theatre.scene.add(construireMeubles(plan));
const personnages = placerPersonnages(plan, contenu.residents, contenu.personnel);
theatre.scene.add(personnages);
theatre.demanderRendu();

// Respiration douce de tous les personnages à l'arrêt (résidents, personnel, agent), à cadence réduite
// pour rester léger sur téléphone (voir docs/DECISIONS.md).
let tempsRespiration = 0;
theatre.animerLentement((secondes) => {
  tempsRespiration += secondes;
  for (const figurine of personnages.children) poserRespiration(figurine, tempsRespiration, secondes);
  return true;
}, 10);

const racineInterface = document.querySelector<HTMLElement>('#interface')!;
monterInterface(racineInterface, lieu.nom, theatre, contenu.personnel);
const bulle = creerBulle(racineInterface, theatre);
// Les noms des personnes ne se chevauchent pas et ne passent pas sous la barre du haut.
const barre = racineInterface.querySelector<HTMLElement>('.barre')!;
ecarterEtiquettesDesPersonnes(theatre, personnages, () => barre.offsetTop + barre.offsetHeight + 4);
theatre.demanderRendu();

// Toucher ou cliquer :
// - un personnage ouvre sa bulle (nom et rôle) ;
// - le sol ferme la bulle et fait marcher l'agent joué par l'élève.
const joueur = contenu.personnel.find((p) => p.joueur);
const agent = joueur && personnages.getObjectByName(`personnage-${joueur.id}`);
const allerVers = agent ? brancherMarche(theatre, plan, agent) : undefined;

// Missions : panneau d'étape, loupe, relais et relève. Elles font marcher l'agent vers une pièce ou une personne.
// Lecture à voix haute des panneaux de mission (bouton 🔊).
brancherVoix(racineInterface);

// La progression (derniers niveaux) est gardée dans le navigateur ; le code de reprise la transporte.
const progression = suivreProgression(contenu.missions);
// Mode classe (?classe dans l'adresse) : grands caractères pour le vidéoprojecteur, correction cachée jusqu'à « Révéler ».
const modeClasse = new URLSearchParams(location.search).has('classe');
document.documentElement.classList.toggle('mode-classe', modeClasse);
// Version en ligne : l'élève connecté (voir plus bas). Sans serveur (GitHub Pages), il reste vide.
let compte: CompteEleve | undefined;
const missions = monterMissions(racineInterface, theatre, contenu, {
  identite: () => compte?.identite(),
  surFin: progression.enregistrer,
  sequenceVue: progression.sequenceVue,
  changerSequence: progression.changerSequence,
  // Les brouillons ne sont visibles qu'en développement (pnpm dev) ou avec ?brouillons dans l'adresse.
  avecBrouillons: import.meta.env.DEV || new URLSearchParams(location.search).has('brouillons'),
  niveauxObtenus: progression.niveauxObtenus,
  prendreRappels: progression.prendreRappels,
  progression: progression.progression,
  modeClasse,
  basDeListe: () => {
    const bloc = progression.blocCode(() => missions.ouvrirListe());
    if (compte) bloc.prepend(compte.bloc()); // version en ligne : qui est connecté, et se déconnecter
    return bloc;
  },
  allerVersZone: (idZone) => {
    const zone = trouverZone(plan, idZone);
    if (zone && allerVers) {
      const { x, z } = positionDansZone(zone, 1); // la case 0 est souvent celle du résident
      allerVers(x, z);
    }
  },
  cadrerZone: (idZone) => {
    const zone = trouverZone(plan, idZone);
    // La pièce apparaît dans le haut de l'écran, au-dessus du panneau de la mission.
    if (!zone) return;
    const cote = Math.max(...zone.cases.map((c) => Math.max(Math.abs(c.colonne + 0.5 - zone.centre.x), Math.abs(c.rangee + 0.5 - zone.centre.z)))) * 2 + 1;
    theatre.cadrer(zone.centre.x, zone.centre.z, cote, 0.1);
  },
  allerVersPersonne: (id) => {
    const personne = personnages.getObjectByName(`personnage-${id}`);
    if (personne && allerVers) allerVers(personne.position.x, personne.position.z);
  },
});

ecouterTouchers(theatre, personnages.children, ({ personnage, sol }) => {
  const id = personnage?.name.replace('personnage-', '');
  // Pendant une étape « relais », toucher un professionnel lui transmet l'information.
  if (id && missions.personneTouchee(id)) {
    bulle.fermer();
    return;
  }
  const fiche = id && ficheDe(id, contenu.residents, contenu.personnel);
  if (personnage && fiche) {
    bulle.ouvrir(personnage, fiche);
    theatre.demanderRendu();
    return;
  }
  bulle.fermer();
  if (sol && allerVers) allerVers(sol.x, sol.z);
});

// Au lancement, l'écran d'accueil propose les missions, sauf si le lien de la page enseignante désigne une mission
// (index.html?mission=m12) : elle démarre directement.
// Version en ligne (glycines.blobsurf.com) : l'élève se connecte d'abord, et sa progression suit son compte.
// Pas en mode classe (vidéoprojecteur de l'enseignante), ni sur GitHub Pages (pas de serveur).
const missionDemandee = new URLSearchParams(location.search).get('mission');
void (async () => {
  if (!modeClasse && (await serveurDisponible())) compte = await brancherCompte(racineInterface, progression);
  if (!missionDemandee || !missions.ouvrirMission(missionDemandee)) missions.ouvrirListe(true);
})();

// Version publiée : un service worker garde une copie du jeu pour jouer sans réseau (public/sw.js).
// Pas en développement : il garderait d'anciennes versions des fichiers pendant qu'on les modifie.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    // pas de mode hors ligne (navigateur ancien, navigation privée…) : le jeu marche quand même en ligne
  });
}
