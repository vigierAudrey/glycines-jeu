# Consignes pour les IA de développement (Claude Code, Codex…)

Projet : **Une journée aux Glycines**, jeu sérieux 3D isométrique pour les élèves de terminale CAP AAGA.
Propriétaire : Audrey, enseignante et développeuse débutante. Elle veut **comprendre** ce qui est construit.

## Au début de chaque session

1. Lis `docs/ROADMAP.md` et prends **la première tâche `[~]` (commencée), sinon la première non cochée qui n'est pas 🧑‍🏫** (sauf si Audrey en désigne une autre). Si la session risque de s'arrêter avant la fin d'une tâche (forfait), marque-la `[~]` avec une ligne « Reste à faire : … » et committe ce qui est stable, pour qu'une prochaine session reprenne sans rien perdre. Enchaîne ensuite les tâches suivantes tant que c'est possible, sans t'arrêter entre deux tâches.
2. Lis `docs/ARCHITECTURE.md` et les fichiers concernés **avant** de modifier quoi que ce soit.
3. Annonce en 2 ou 3 phrases ce que tu vas faire et quels fichiers tu vas toucher.

**Avance en autonomie, Audrey te fait confiance.** Ne t'arrête pas pour lui poser des questions : quand une information manque, prends le choix le plus prudent et le plus fidèle à ses cours, note-le dans `note_pour_audrey` ou dans `docs/DECISIONS.md`, et continue. Garde pour le bilan de fin de session seulement les **suggestions importantes** (au plus 3), formulées comme des propositions avec ton choix par défaut, pas comme des questions. Les règles ci-dessous (référentiel, résidents, pas de diagnostic, pas de nouvelle dépendance, pas de publication) restent des limites : en cas de doute, reste en dessous.

**Audrey ne fait pas d'exercices de programmation.** Ne lui demande jamais de modifier le code ou le contenu elle-même : fais-le, puis explique-lui simplement ce qui a été ajouté. Les seules tâches qui lui reviennent sont celles qu'elle seule peut faire (valider un contenu pédagogique, tester avec des élèves, décider de publier).

## Règles d'architecture

- `content/` = données pédagogiques uniquement. `src/regles/` et `src/contenu/` = logique pure, **aucun import de `three`**. `src/scene3d/` = Three.js, **aucune donnée pédagogique en dur**. `src/ui/` = HTML/CSS.
- **Ne jamais modifier `content/referentiel/bloc2.json`.** C'est la source de vérité.
- Une mission cite ses critères **mot pour mot** depuis le référentiel. Ne jamais inventer une compétence, un critère, ni un élément médical sur un résident (voir `repris_du_cours`).
- On peut **compléter les cours** (situations, variantes, rappels, contextes nouveaux) à condition de rester dans le sens du référentiel et du CAP AAGA : rôle de l'agent, limites, transmission au bon professionnel. Signaler chaque ajout qui ne vient pas d'une séance dans `note_pour_audrey` (« complément, hors cours »).
- Pas d'arabe ni d'autre langue dans l'application (D-032).
- Aucun diagnostic dans le jeu : l'élève observe, adapte dans son rôle, transmet.
- Pas de nouvelle dépendance sans l'expliquer et sans l'accord d'Audrey. Préférer gratuit, open source, léger.
- Pas de réécriture massive d'une partie qui fonctionne.
- **Ne jamais faire perdre leur progression aux élèves** (D-038). La progression vit dans le navigateur (`localStorage`, clé `glycines-progression-v1`), dans les codes et fichiers de bilan, et dans la version en ligne sur le compte de l'élève (`serveur/`, ne jamais changer le format de `data` sans migration). Donc : ne jamais renommer cette clé ni changer l'adresse du site ; ne jamais changer l'identifiant (préfixe `mNN`) d'une mission publiée ni le redonner à une autre ; ne pas changer le nombre ou l'ordre des compétences d'une mission publiée (sinon elle est « à refaire » pour les élèves qui l'avaient faite : à éviter, et à signaler à Audrey si c'est indispensable). Corriger un texte, une option, des points ou ajouter des missions ne pose aucun problème.

## Contraintes produit

- PC **et** téléphone : cibles tactiles de 44 px minimum, test à 390 px et sur ordinateur, pas d'ombres temps réel, rendu à la demande.
- Aucun traceur, aucun appel réseau vers un autre site. Données personnelles : seulement dans la version en ligne (D-041), le minimum (prénom, nom, classe, niveaux) et sur le serveur d'Audrey. **Jamais de nom d'élève réel dans le dépôt** (il est public) : tests avec des noms inventés.
- Textes en français, phrases courtes, **jamais de tiret cadratin** (utiliser « : », « · » ou des parenthèses). Noms de variables et de fonctions en français, comme le code existant.

## Avant de déclarer la tâche finie

1. `pnpm verifier` doit passer (types, contenu, tests, build).
2. Si l'affichage a changé : vérifier dans le navigateur, sur ordinateur et à 390 px.
3. Cocher la tâche dans `docs/ROADMAP.md`, ajouter une entrée de 3 lignes dans `docs/JOURNAL.md`, et une entrée dans `docs/DECISIONS.md` si un choix important a été fait.
4. Faire un commit par tâche terminée (message clair en français). Pousser sur GitHub et publier seulement quand Audrey le demande.
5. À la fin de la session, un **bilan global** pour Audrey, en mots simples : ce qui a été ajouté, où le voir dans le jeu, et seulement les décisions vraiment importantes qui lui reviennent (avec ton choix par défaut). Pas de questions de compréhension, pas de liste de détails à vérifier.
