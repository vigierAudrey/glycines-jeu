# Feuille de route · Une journée aux Glycines

**Règle :** l'IA enchaîne les tâches et fait un bilan global à la fin. On coche une tâche quand `pnpm verifier` passe et que le résultat a été vu dans le navigateur (ordinateur et téléphone si l'affichage change). Audrey ne fait pas d'exercices de programmation : l'IA code, puis explique simplement ce qui a été ajouté.

**Reprendre après une coupure (forfait épuisé) :** dire simplement « continue la feuille de route ». L'IA reprend la première tâche `[~]` (commencée), sinon la première `[ ]` qui n'est pas 🧑‍🏫. Une tâche commencée mais pas finie est marquée `[~]` avec une ligne « Reste à faire : … » juste en dessous.

Légende : `[x]` fait · `[~]` commencé · `[ ]` à faire · `[-]` abandonné · 🧑‍🏫 ce qu'Audrey seule peut faire (valider un contenu pédagogique, tester avec des élèves) · 🎓 notion expliquée

---

## Phase 0 · Fondations

- [x] **0.1** Créer le projet Vite + TypeScript + Three.js, les scripts `pnpm …` et la configuration.
  🎓 Ce qu'est un gestionnaire de paquets (pnpm), `package.json`, Vite.
- [x] **0.2** Écrire les documents : cahier des charges, feuille de route, architecture, décisions, glossaire, consignes pour les IA.
- [x] **0.3** Importer le référentiel du Bloc 2 (14 sous-compétences) et écrire le validateur de contenu avec ses tests.
  🎓 Pourquoi un test automatique protège la règle « le référentiel est la source de vérité ».
- [x] **0.4** Afficher l'aile B en 3D isométrique à partir du plan en données, avec les personnages immobiles, la rotation et la légende « Qui est qui ? ».
- [x] **0.5** 🧑‍🏫 Installer le projet dans `~/dev/glycine/glycines-jeu/glycines-jeu`, installer pnpm, lancer `pnpm install` puis `pnpm dev`, ouvrir le jeu.
- [x] **0.6** 🧑‍🏫 Créer le dépôt git, faire le premier commit, le pousser sur un dépôt GitHub public.
  🎓 git init, add, commit, push.
- [x] **0.7** Premier exercice : modifier la grille de `content/lieux/aile-b.json` (agrandir le patio, ajouter une porte) et observer le résultat.

## Phase 1 · Se déplacer dans l'aile B

- [x] **1.1** Toucher ou cliquer une case du sol : l'agent s'y rend en marchant (recherche de chemin sur la grille, sans traverser les murs).
  🎓 Le « raycasting » (trouver ce qu'on touche à l'écran) et l'algorithme A*.
- [x] **1.2** La caméra suit l'agent en douceur ; le zoom reste libre.
- [x] **1.3** Toucher un personnage : une bulle s'ouvre avec son nom et son métier.
- [x] **1.4** Meubles simples dans les chambres (lit, fauteuil, lavabo, sonnette) décrits en données dans le plan.
  🎓 Faits en formes simples (boîtes). L'import d'un modèle glTF (Kenney.nl en CC0, ou Blender) est reporté à G.2 et G.4, avec l'accord d'Audrey.
- [x] **1.5** Test sur un vrai téléphone (accès au serveur de WSL depuis le wifi, voir docs/ARCHITECTURE.md).
  Fait par la version publiée sur GitHub Pages (la procédure wifi reste dans `docs/ARCHITECTURE.md`).
- [x] **1.6** Fauteuil de Mme Denise ajouté dans le plan (l'exercice prévu pour Audrey est supprimé).
- [x] **1.7** Lisibilité des étiquettes dans une petite fenêtre : éviter que deux noms proches se chevauchent (IDE et Cadre, Vous et AS) et qu'une étiquette passe sous la barre du haut (Mme Rose).

## Phase 2 · Le moteur de mission

- [x] **2.1** Fixer le format d'une mission (étapes, choix, conséquences, compétences par étape) et l'écrire dans `docs/ARCHITECTURE.md`. Mettre à jour le validateur.
- [x] **2.2** Moteur de règles pur (sans 3D) : état de la mission, choix, points par compétence, niveaux N1 à N4. Tests unitaires.
- [x] **2.3** Panneau de dialogue en bas d'écran (verbal, paraverbal, non-verbal) et jauge de confiance.
- [x] **2.4** Mode observation (loupe) : repérer des éléments dans une pièce.
- [x] **2.5** Décision agir / adapter / alerter, et relais : aller jusqu'au bon professionnel.
- [x] **2.6** Écran de relève de fin de mission : niveau par compétence et questions de débriefing.
- [x] **2.7** Sauvegarde locale et code de reprise (sans compte).
- [x] **2.8** Lecture à voix haute des textes (synthèse vocale du navigateur).

## Phase 2 bis · Habillage graphique

- [x] **G.1** Choisir la charte visuelle (palette, style des personnages) sur 2 ou 3 maquettes.
  Après essai de la charte C « Repères nets » en ligne, Audrey garde le style actuel (A « Glycine douce »). Personnages plus personnalisés à faire en G.2.
- [x] **G.2** Personnages low-poly animés (marche, attente), plus personnalisés (visage, cheveux, silhouette selon l'âge), avec tenues par métier.
  Fait : visage, 6 coiffures, lunettes, gilets des résidents, silhouette voûtée, marche animée de l'agent. Pas d'animation d'attente (batterie) ; aides techniques des résidents (canne, déambulateur…) à ajouter seulement si les cours les mentionnent.
- [x] **G.3** Sols texturés, fenêtres, portes, éclairage chaud ; contrôle de la fluidité sur téléphone.
- [x] **G.4** Un objet métier en 3D (lève-personne ou chariot de soins), fait par l'IA en formes simples ou repris d'un modèle libre de droits (avec l'accord d'Audrey).

## Phase 3 · Tranche verticale : « Le matin de M. Karim »

- [x] **3.1** L'IA rédige les 3 ou 4 missions à partir du référentiel et des cours ; 🧑‍🏫 Audrey les relit, les corrige et passe leur statut à `valide`.
  18 missions rédigées en brouillon (m01 à m17), couvrant les 6 résidents dont, enfin, M. André (m10 : deux faits trouvés dans les fichiers interactifs de la séquence 5). Toutes les `sequence_requise` ont été vérifiées contre vos séances réelles (dossier `CAP AAGA - Bloc 2`) : S1 (m05, m06, m13, m14, m15, m16, m17), S2 (m00, m01, m02), S3 (m07), S4 (m04), S5 (m09, m10, m11, m12), S6 (m03, m08). `m12` (Mme Yvette, bientraitance) porte sur un sujet sensible, écrit avec l'accord explicite d'Audrey, fidèle à sa séance. Cinq missions de plus ajoutées à la demande d'Audrey pour que la séquence 1 couvre ses 7 séances (elle n'en avait que 2, m05 et m06) : `m13` (séance 1, fiabilité d'une source avant de répondre à une famille), `m14` (séance 3, projet de vie de Mme Rose après un souhait changé), `m15` (séance 4, choix du quotidien de Mme Yvette malgré sa tutelle), `m16` (séance 5, confusion soudaine de Mme Rose à distinguer de ses changements progressifs) et `m17` (séance 6, aide ajustée et environnement sécurisé pour M. Karim). Trois faits ajoutés à leur `repris_du_cours` pour ces missions, directement repris des situations professionnelles des séances concernées (marche plus lente et tristesse de Mme Rose, canne de M. Karim, tutelle de Mme Yvette). 🧑‍🏫 À faire par Audrey : relire les 18 missions (dans le jeu avec `?brouillons`, en changeant de séquence dans la liste, ou sur la page enseignante) et passer leur statut à `valide` dans chaque fichier une fois corrigées.
- [x] **3.2** Intégrer les missions et jouer la séquence complète.
- [ ] **3.3** 🧑‍🏫 Test avec 2 ou 3 élèves : noter le temps, les blocages, ce qu'ils disent au débriefing.
- [ ] **3.4** Corriger d'après le test.

## Phase 4 · La journée complète du Bloc 2

- [x] **4.1** Au moins une mission par sous-compétence (14), dans l'ordre de la progression (S1 et S2 d'abord).
- [x] **4.2** Écran d'accueil : choix de la mission, missions débloquées par séquence.
- [x] **4.3** Page enseignante : liste des missions, compétences, questions de débriefing à imprimer.
- [x] **4.4** Mode hors ligne (PWA) et publication sur un hébergement statique.
  Prêt ; la première publication (lancer le workflow) est à faire par Audrey quand elle le souhaite.

## Phase 4 bis · Apprendre mieux (idées du 22/11/2026)

Ordre de travail : de haut en bas. Chaque tâche = un commit. Les tâches 🧑‍🏫 de la phase 3 (valider m13 à m20, test avec des élèves) restent prioritaires pour Audrey ; l'IA avance ici pendant ce temps.
Règle commune : toute nouvelle activité s'appuie sur une situation réelle des cours (`Documents\cours\CAP\CAP AAGA - Bloc 2\Sequences`), jamais inventée. Une mission `valide` modifiée repasse en `brouillon` (noté dans le journal) pour qu'Audrey la relise.

### Mieux expliquer après chaque choix

- [x] **P.1** Le « pourquoi » : après une réponse incomplète, le retour rappelle le critère officiel du référentiel concerné (pris automatiquement dans la mission, rien d'inventé).
- [x] **P.2** Fiche de fin de mission à imprimer ou enregistrer en PDF : niveaux par compétence, critères, ce que l'élève a choisi, questions de débriefing avec des lignes pour répondre. À ranger dans un carnet de bord (stage, oral).

### Nouvelles activités (types d'étapes : moteur, validateur, écran, page enseignante, tests)

- [x] **P.3** **Transmission** : l'élève trie des phrases en « fait observé », « jugement » ou « interprétation », puis garde seulement ce qui doit être transmis (C2.1.6, CT3.4). Ajoutée dans une ou deux missions qui s'y prêtent (rougeur de Mme Rose, confusion soudaine…).
- [x] **P.4** **Protocole** : remettre les étapes dans l'ordre (C2.1.1, C2.2.1). Le jeu prépare le TP, il ne le remplace pas.
- [x] **P.5** **Matériel et produits** : choisir ce qu'il faut (et écarter ce qui ne convient pas) avant un soin ou un entretien.
- [x] **P.6** **Réserve et stocks** : comparer stock et seuil, cocher ce qu'il faut signaler sur la fiche d'alerte (CT3.3).
  Fait : `m22`, avec un relais vers M. Lemoine, cadre de santé, chargé des stocks.
- [x] **P.7** **Relève et imprévus** : un document (planning, transmissions) peut s'afficher dans n'importe quelle étape ; l'élève le lit puis choisit par quoi commencer (CT3.1).
  Fait : `m23` (16 h, deux imprévus) d'après S7-05. Vos cours n'ont pas de « relève du matin » avec des transmissions de nuit : à écrire plus tard si vous en faites une séance.
- [x] **P.8** **Personnaliser une chambre** : placer les objets du résident selon ses souhaits (C2.2.2, C2.1.2).
  Fait : activité générale `tri` et mission `m24` (Mme Denise, rangement par fréquence d'usage) d'après S6-03.
- [x] **P.9** **Secret professionnel** : une mission où un proche ou un autre résident pose une question ; l'élève choisit de taire, transmettre ou alerter (CT3.4), d'après une séance réelle.
  Fait : `m25` d'après S2-06.

### Rejouer et relier les missions

- [x] **P.10** Ordre des réponses mélangé à chaque partie, pour qu'on ne retienne pas « c'est toujours la deuxième ».
- [x] **P.11** Variantes d'une même mission (moment de la journée, humeur du résident) tirées au hasard, écrites d'après les cours.
  Fait : champ `variantes` (contexte seulement, mêmes réponses) ; première variante sur `m09` (chambre peu éclairée, d'après S5-03). Les cours ne donnent pas d'autres contextes : on en ajoutera au fil des nouvelles séances.
- [x] **P.12** Conséquences plus tard : un oubli dans une mission (tapis non signalé…) réapparaît au début d'une mission suivante, gardé dans le navigateur seulement.
  Fait : champ `si_oubli` sur une étape ; rappels sur `m00` (sol mouillé), `m10` (rougeur et appétit), `m19` (tapis relevé).

### Garder une trace, sans collecter de données

- [x] **P.13** Auto-positionnement : avant la mission, l'élève estime son niveau (N1 à N4) par compétence ; la relève compare avec le niveau obtenu.
- [x] **P.14** Mode classe (`?classe`) : grands caractères pour le vidéoprojecteur, réponses cachées jusqu'au bouton « Révéler » pour laisser la classe débattre ; la page enseignante donne le lien.

### Aider les élèves qui lisent difficilement

- [x] **P.15** Pictogrammes sur les choix (agir, adapter, alerter) et sur les métiers à rejoindre pour un relais.
- [x] **P.16** Lexique du métier : les mots clés des textes (« transmission », « projet de vie »…) se touchent et ouvrent une définition courte, tirée des cours. 🧑‍🏫 Audrey valide les définitions.
  Fait : `content/lexique.json`, 26 mots repris mot pour mot des rubriques « Lexique » des séances (termes médicaux exclus). Reste pour Audrey : relire la liste (page enseignante).
- [-] **P.17** ~~Aide en arabe~~ : abandonnée (décision d'Audrey du 22/11/2026, D-032 : pas d'arabe dans l'application).

## Phase 4 quater · Bloc 2 : choisir par type d'action, varier les activités (demande du 22/11/2026)

À faire avant la Phase 4 ter, en plusieurs fois si besoin.

- [x] **Q.1** Liste du Bloc 2 : filtrer les missions par type d'action, d'après les 4 familles du référentiel (CT3 recueillir les informations, CT4 relation avec le résident, C2.1 actes de la vie quotidienne, C2.2 entretenir et personnaliser), en plus de la séquence.
- [x] **Q.2** Nouveaux types d'étapes pour travailler les savoirs : QCM (une bonne réponse parmi plusieurs) et association (relier un mot à sa définition). Nouveau format « entraînement » : court (3 à 5 min), sans déplacement dans l'aile.
- [x] **Q.3** Écran de choix du format dans chaque matière : « Missions dans l'aile » ou « Entraînements rapides ».
- [x] **Q.4** Entraînements du Bloc 2, séance par séance (S1 à S7), à partir des activités interactives des cours (QCM, vrai/faux, associations, classements).
  Fait : 48 entraînements (`m47` à `m94`), un par séance de S1 à S6 qui a une activité interactive. Critère choisi par l'IA parmi ceux de la compétence principale de la séance : à vérifier.
- [x] **Q.5** Entraînements de PSE, séance par séance, de la même façon.
  Fait : 23 entraînements (`m95` à `m117`), de S1 à S6.

## Phase 4 ter · Couvrir tout le référentiel du Bloc 2 (bilan du 22/11/2026)

Bilan : les 14 compétences ont toutes au moins une mission, mais seulement 31 critères sur 71 sont évalués, et plusieurs notions (savoirs associés) ne sont jamais travaillées. Détail dans `docs/VERIFICATION_REFERENTIEL.md`. Chaque mission écrite d'après la séance du cours indiquée, avec un critère encore jamais cité.

- [x] **T.1** Structures d'accueil et outils d'évaluation de l'autonomie (AGGIR) : CT3.1 « Sélection pertinente des données, informations récentes et diversifiées », CT3.2 « Sélection pertinente des données » (S1-01, S1-06).
  Fait : `m118` (réévaluation de l'autonomie de M. Karim : choisir les informations utiles et récentes, ne pas calculer le GIR, classer les quatre structures), en brouillon.
- [x] **T.2** Droits, charte, laïcité, éthique et déontologie (CT3.4) ; recueil d'informations dans le respect du secret, enjeux et acteurs de la prévention (CT3.1) (S2-05, S1-02).
  Fait : `m119` (objet religieux de Mme Rose, laïcité, principes de la charte, souhait de M. Karim recueilli avec discrétion) et `m120` (flaque dans le couloir : sécuriser, acteurs et enjeux de la prévention), en brouillon.
- [x] **T.3** Fin de vie, cultures de la mort, directives anticipées (CT3.4) ; bientraitance et maltraitance, deuxième mission (S5-05, S5-06).
  Fait : `m121` (les volontés de M. André : écouter, je fais / je transmets / je ne décide pas, cultures sans stéréotype, divergence familiale) et `m122` (sonnette de Mme Denise hors de portée, parole d'un remplaçant : protéger, ne pas promettre le secret, faits et jugements, alerter sans enquêter), en brouillon.
- [x] **T.4** Réfection de lit inoccupé : hygiène et ergonomie, protocoles, bionettoyage du lit (C2.1.1) (S3-03, S3-04).
  Fait : `m123` (refaire le lit de M. Karim : chariot, ordre du protocole, linge sale, commandes, temps de contact) et `m124` (taie tachée, emballage, frein, flacon sans étiquette ; hauteur de travail ; transmission sur le frein), en brouillon.
- [x] **T.5** Confort, sommeil et repos du résident : endormissement et réveil (C2.1.2) (S3-05).
  Fait : `m125` (bien dormir malgré les travaux : préparer la nuit avec lui, radio négociée, rituel, transmission sans diagnostic), avec deux critères de T.11 (relation privilégiée et sécurisante, bien-être). Habitudes de sommeil de M. Karim ajoutées à sa fiche (S3-05).
- [x] **T.6** Socio-esthétique, habillage et aides techniques, prise des repas (C2.1.4), chacun avec un autre critère (S4-04, S4-05, S4-06).
  Fait : `m126` (trousse de Mme Rose : hygiène, bien-être), `m127` (gilet, enfile-bouton, bas de contention : autonomie, pudeur), `m128` (déjeuner de M. Karim et fausse route de Mme Denise : relation sécurisante, gestes adaptés), en brouillon. Éléments repris de S4-05 et S4-06 ajoutés aux fiches des résidents.
- [x] **T.7** Continence : habitudes, pudeur et intimité (C2.1.5), deuxième mission (S4-07).
  Fait : `m129` (habitudes plutôt que routine imposée, audit du trajet et des toilettes, aide limitée au vêtement, douleur annoncée transmise), avec trois critères communs de C2.1.5, en brouillon.
- [x] **T.8** Signes à observer : appareils digestif, urinaire, cardio-vasculaire, diabète, sans diagnostic (C2.1.6 « Respect des règles éthiques et du protocole ») (S5-01).
  Fait : `m130` (dossiers minute préparés par Claire : frontière du rôle, mollet gonflé, vomissements, transit, diabète, situation sans alerte), situations anonymes d'autres ailes, en brouillon.
- [x] **T.9** Entretien : rangement, qualité du résultat, dysfonctionnement et relais, effets personnels (C2.2.1), entretien périodique (S3-08, S3-09).
  Fait : `m131` (entretien périodique : créneau, hauteur, cadre fissuré, première intervention, relais) et `m132` (remise en état complète : plan, temps, contrôle qualité, rangement), en brouillon.
- [x] **T.10** Personnalisation : écoute de la personne et de sa famille, sécurisation de l'espace (C2.2.2) (S5-07, S6-02).
  Fait : `m133` (le fauteuil de Mme Denise : écouter la fille sans effacer sa parole, vérifier l'espace, hauteurs de rangement, elle choisit), en brouillon.
- [x] **T.11** Critères communs de C2.1.2 à C2.1.5 encore jamais cités (relation privilégiée et sécurisante, bien-être, pudeur, adaptation des gestes) : à répartir dans les missions T.4 à T.7.
  Fait : critères ajoutés à `m125` et `m129` (déjà travaillés dans leurs étapes), et deux missions : `m134` (lever de Mme Denise sans la porter, C2.1.3) et `m135` (coucher de M. Karim, pudeur et gestes adaptés, C2.1.2). Les 71 critères du Bloc 2 sont maintenant cités.

## Phase E · Mieux évaluer le Bloc 2 (demande du 14/12/2026)

- [x] **E.1** Critères évalués : dans « Mon bilan », chaque compétence montre ses critères officiels, ceux déjà évalués et leur niveau (« Critères évalués : 3 sur 7 »). Aussi sur le PDF.
- [x] **E.2** Niveau confirmé : un niveau compte comme « confirmé » quand il est atteint dans au moins deux missions différentes (D-042). Affiché dans « Mon bilan », le PDF, le tableau de classe (pointillés = à confirmer) et le CSV.
- [x] **E.3** « 🎯 À travailler ensuite » : en haut de « Mon bilan », trois missions ouvertes du Bloc 2 pas encore faites, pour les compétences les plus fragiles (N1, puis jamais travaillée, N2, puis acquise une seule fois), de préférence sur un critère pas encore évalué.
- [x] **E.4** Points faibles de la classe : sous le tableau de classe (page enseignante et `suivi.html`), lignes « Acquis » et « Acquis confirmé » par compétence, et les trois compétences à reprendre en priorité.
- [x] **E.5** Fichiers de bilan (.json) toujours relisibles : tests avec un fichier au format d'avant et un fichier « toutes missions faites » (sous 1 Mo). Test « parcours sans faute » : chaque mission se termine et donne au moins N3.
- [x] **E.6** Notions du Bloc 2 sans mission dans l'aile (comparaison séances / missions, 14/12/2026) : `m136` appareil locomoteur (S4-01, C2.1.3), `m137` Parkinson, éléments dépressifs et douleur (S5-02, C2.1.6), `m138` revêtements et produits (S3-06, C2.2.1), `m139` urgence, alerte ou suivi (S5-04, C2.1.6). En brouillon.
- [x] **E.7** 🧑‍🏫 Relire `m136` à `m139` (jeu avec `?brouillons`, ou page enseignante) et passer leur statut à `valide` : tant qu'elles sont en brouillon, les élèves ne les voient pas.
  Fait : validées par Audrey le 14/12/2026.

- [x] **E.8** PSE : objectifs du programme jamais évalués (14/12/2026). 14 objectifs sur 42 n'étaient cités par aucune mission ; 11 sont traités dans les séances d'Audrey, d'où `m140` à `m150` (une mission par objectif, d'après S2-02, S3-01, S4-01, S4-03, S5-01, S5-02, S6-02, S6-03, S6-05, S6-06). En brouillon. Non traités dans les cours, donc non travaillés : enjeux de la santé et sécurité au travail, différence accident du travail et maladie professionnelle et jeunes travailleurs (C2). Objectifs évalués : 39 sur 42.
- [x] **E.9** 🧑‍🏫 Relire `m140` à `m150` et passer leur statut à `valide`.
  Fait : validées par Audrey le 14/12/2026.
- [x] **E.10** PSE : les trois derniers objectifs du module C2, à la demande d'Audrey même s'ils ne sont pas dans ses séances : `m151` (enjeux de la santé et sécurité au travail), `m152` (accident du travail, accident de trajet, maladie professionnelle), `m153` (jeunes travailleurs de moins de 18 ans), d'après le Code du travail et le Code de la sécurité sociale (articles cités dans `note_pour_audrey`). Les 42 objectifs du programme PSE sont maintenant évalués.
- [x] **E.11** 🧑‍🏫 Relire `m151` à `m153` (règles de droit hors cours) et passer leur statut à `valide`.
  Fait : validées par Audrey le 14/12/2026.

## Phase 5 · Extensions

- [x] **5.1** PSE du CAP (thématique C, la plus proche du métier en EHPAD), en sous-tâches :
  - [x] **5.1a** Référentiel PSE en données (`content/referentiel/pse.json`, modules C4 à C7 mot pour mot) ; missions `discipline: "PSE"`, toujours ouvertes, dans une rubrique « PSE » de la liste.
  - [x] **5.1b** Mission PSE « risque biologique » (C4) d'après PSE S3 (chaîne de transmission, protection).
    Fait : `m26` (chaîne de transmission, d'après S3-02) et `m27` (protection collective et individuelle, friction, d'après S3-03).
  - [x] **5.1c** Mission PSE « activité physique et TMS » (C5) d'après PSE S2.
    Fait : `m28` (postures à risque, S2-01) et `m29` (économie d'effort, aides, douleur, S2-02 et S2-03).
  - [x] **5.1d** Mission PSE « acteurs de prévention, suivi médical et vaccination » (C6, C7) d'après PSE S4.
    Fait : `m30` (dalle descellée, acteurs internes, S4-01), `m31` (trois courriers, acteurs extérieurs, S4-02), `m32` (vaccination contre la grippe, S4-04).
  - [x] **5.1e** Mission PSE « visites médicales » (C7) d'après PSE S4-03.
    Fait : `m33`.
  - [x] **5.1f** PSE S1 (contrats, droits et obligations) : ajouter les modules C1 et C2 à `pse.json`, puis une mission.
    Fait : modules A2, A7, C1, C2, D1 à D3 ajoutés ; `m34` (quel contrat, S1-01), `m35` (droits et obligations, S1-02).
  - [x] **5.1g** PSE S5 (sommeil et alimentation avec des horaires décalés) : ajouter les modules A2 et A7 à `pse.json`, puis des missions.
    Fait : `m36` (cycles du sommeil, S5-01), `m37` (dette de sommeil, S5-02), `m38` (besoins alimentaires, S5-03), `m39` (erreurs alimentaires, S5-04), `m40` (horaires décalés, S5-05).
  - [x] **5.1h** PSE S6 (budget, assurance, achats, étiquettes) : ajouter les modules de la thématique D utiles, puis des missions.
    Fait : `m41` (budget, S6-01), `m42` (crédit ou épargne, S6-02), `m43` (assurance, S6-03), `m44` (sinistre, S6-04), `m45` (achat en ligne, S6-05), `m46` (étiquette, S6-06). La séquence 7 de PSE (méthodologie du CCF) n'est pas transformée en missions : elle travaille la rédaction, pas un module.
- [ ] **5.2** Bloc 1 : cuisine, lingerie, entretien des espaces collectifs.
  Note du 22/11/2026 : aucun cours du Bloc 1 n'est sur le PC (seulement Bloc 2, PSE et maths). Choix par défaut : attendre les séances du Bloc 1 d'Audrey. Sinon, sous-tâches prévues :
  - [ ] **5.2a** Référentiel du Bloc 1 en données (`content/referentiel/bloc1.json`), recopié mot pour mot du référentiel officiel (PDF).
  - [ ] **5.2b** Troisième carte « Bloc 1 » sur l'écran de choix de la matière.
  - [ ] **5.2c** Missions du Bloc 1 d'après les séances d'Audrey (une par séance).
- [-] **5.3** ~~Aide en arabe~~ : abandonnée (D-032).
