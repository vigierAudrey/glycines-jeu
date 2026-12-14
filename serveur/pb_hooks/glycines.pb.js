/// <reference path="../pb_data/types.d.ts" />
// Règles du serveur qui ne s'écrivent pas avec de simples droits d'accès.
// (Chaque fonction est autonome : PocketBase ne partage pas les variables entre les « hooks ».)

// Deux appareils qui envoient en même temps : le second, basé sur une version dépassée, est refusé (409)
// et l'appareil refusionne. Toute modification de data doit incrémenter rev de 1. Vérification et écriture
// dans une même transaction : deux envois simultanés ne peuvent pas lire la même version.
onRecordUpdateRequest((e) => {
  if (e.record.getString('data') === e.record.original().getString('data')) return e.next();
  e.app.runInTransaction((txApp) => {
    const actuel = txApp.findRecordById('progressions', e.record.id);
    if (e.record.getInt('rev') !== actuel.getInt('rev') + 1) {
      throw new ApiError(409, 'Version dépassée.', { rev: actuel.getInt('rev') });
    }
    e.app = txApp;
    e.next();
  });
}, 'progressions');

// Dernière activité de l'élève (connexion ou mission enregistrée) : visible dans suivi.html.
onRecordAuthRequest((e) => {
  try {
    e.record.set('derniere_activite', new DateTime());
    e.app.saveNoValidate(e.record);
  } catch {}
  return e.next();
}, 'eleves');

onRecordAfterUpdateSuccess((e) => {
  try {
    const eleve = e.app.findRecordById('eleves', e.record.getString('eleve'));
    eleve.set('derniere_activite', new DateTime());
    e.app.saveNoValidate(eleve);
  } catch {}
  return e.next();
}, 'progressions');
