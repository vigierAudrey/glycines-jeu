/// <reference path="../pb_data/types.d.ts" />
// Base du jeu en ligne (glycines.blobsurf.com) : comptes élèves et progression.
//
//  eleves        comptes des élèves (identifiant + mot de passe simples, créés par l'enseignante dans
//                suivi.html). Aucun e-mail. Un élève ne voit que lui-même et ne peut rien modifier.
//  progressions  une par élève : data = { progression, dates } (voir src/regles/compte.ts),
//                rev = version (deux envois simultanés : le second est refusé, voir pb_hooks).
// L'enseignante est le compte administrateur (superuser) : il voit et modifie tout.
// Aucune inscription publique.

migrate(
  (app) => {
    const eleves = new Collection({
      type: 'auth',
      name: 'eleves',
      listRule: 'id = @request.auth.id',
      viewRule: 'id = @request.auth.id',
      createRule: null,
      updateRule: null,
      deleteRule: null,
      authRule: '',
      passwordAuth: { enabled: true, identityFields: ['identifiant'] },
      authToken: { duration: 1209600 }, // 14 jours
      fields: [
        { name: 'identifiant', type: 'text', required: true, min: 2, max: 30, pattern: '^[a-z0-9]+$' },
        { name: 'prenom', type: 'text', required: true, max: 60 },
        { name: 'nom', type: 'text', required: true, max: 60 },
        { name: 'classe', type: 'text', max: 30 },
        { name: 'derniere_activite', type: 'date' },
      ],
      indexes: ['CREATE UNIQUE INDEX idx_eleves_identifiant ON eleves (identifiant)'],
    });
    app.save(eleves);
    // Un élève n'a pas d'e-mail (le champ système n'existe qu'après le premier enregistrement).
    const enregistre = app.findCollectionByNameOrId('eleves');
    enregistre.fields.getByName('email').required = false;
    app.save(enregistre);

    const progressions = new Collection({
      type: 'base',
      name: 'progressions',
      listRule: 'eleve = @request.auth.id',
      viewRule: 'eleve = @request.auth.id',
      createRule: '@request.auth.collectionName = "eleves" && @request.body.eleve = @request.auth.id',
      updateRule: '@request.auth.collectionName = "eleves" && eleve = @request.auth.id && @request.body.eleve:isset = false',
      deleteRule: null,
      fields: [
        { name: 'eleve', type: 'relation', collectionId: enregistre.id, required: true, maxSelect: 1, cascadeDelete: true },
        { name: 'data', type: 'json', maxSize: 1000000 },
        { name: 'rev', type: 'number', onlyInt: true, min: 0 },
        { name: 'created', type: 'autodate', onCreate: true },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE UNIQUE INDEX idx_progressions_eleve ON progressions (eleve)'],
    });
    app.save(progressions);

    const s = app.settings();
    s.meta.appName = 'Une journée aux Glycines';
    s.meta.appURL = 'https://glycines.blobsurf.com';
    // Caddy remplace X-Forwarded-For par la vraie adresse du visiteur : on peut s'y fier.
    s.trustedProxy.headers = ['X-Forwarded-For'];
    // Limite les essais de mot de passe en rafale.
    s.rateLimits.enabled = true;
    app.save(s);
  },
  (app) => {
    for (const nom of ['progressions', 'eleves']) {
      try {
        app.delete(app.findCollectionByNameOrId(nom));
      } catch {}
    }
  },
);
