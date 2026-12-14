// Parcours complet du jeu en ligne (élèves FICTIFS) : serveur/tests/lancer.sh, puis node serveur/tests/parcours.mjs
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const pwDir = fs.readdirSync('/home/audrey/.npm/_npx').map((d) => `/home/audrey/.npm/_npx/${d}/node_modules/playwright-core`).find((p) => fs.existsSync(p));
const { chromium } = require(pwDir);
const B = 'http://127.0.0.1:8092';
const OUT = '/tmp/glycines-pb/shots/';
fs.mkdirSync(OUT, { recursive: true });
const erreurs = [];
let echecs = 0;
const ok = (l, c, x = '') => { console.log(`  ${c ? 'ok  ' : 'FAIL'} ${l} ${x}`); if (!c) echecs++; };
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
async function jusqua(fn, ms = 15000) { const t = Date.now(); while (Date.now() - t < ms) { try { const v = await fn(); if (v) return v; } catch {} await attendre(300); } return null; }
let SU;
async function serveur(chemin) {
  if (!SU) SU = (await (await fetch(B + '/api/collections/_superusers/auth-with-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identity: 'prof@local.test', password: 'profprof1234' }) })).json()).token;
  return (await fetch(B + '/api' + chemin, { headers: { Authorization: SU } })).json();
}
/** localStorage de la page, lu sans exécuter de code dans la page. */
async function stockage(page, cle) {
  const etat = await page.context().storageState();
  return etat.origins.find((o) => o.origin === B)?.localStorage.find((x) => x.name === cle)?.value ?? null;
}
const progressionLocale = async (page) => JSON.parse((await stockage(page, 'glycines-progression-v1')) || '{}');

const navigateur = await chromium.launch();
async function appareil(nom, { largeur = 390, hauteur = 844, local } = {}) {
  const storageState = local ? { cookies: [], origins: [{ origin: B, localStorage: Object.entries(local).map(([name, value]) => ({ name, value })) }] } : undefined;
  const ctx = await navigateur.newContext({ viewport: { width: largeur, height: hauteur }, locale: 'fr-FR', storageState });
  const page = await ctx.newPage();
  page.on('console', (m) => m.type() === 'error' && !m.text().includes('409') && erreurs.push(`[${nom}] ${m.text()}`));
  page.on('pageerror', (e) => erreurs.push(`[${nom}] ${e.message}`));
  page.on('dialog', (d) => d.accept());
  return page;
}

console.log('Enseignante : création des comptes');
const prof = await appareil('prof', { largeur: 1280, hauteur: 900 });
await prof.goto(B + '/suivi.html');
await prof.fill('input[name=email]', 'prof@local.test');
await prof.fill('input[name=mdp]', 'profprof1234');
await prof.click('button[type=submit]');
await prof.waitForSelector('textarea[name=liste]');
await prof.fill('input[name=classe]', 'TAAGA');
await prof.fill('textarea[name=liste]', 'EXEMPLE\tLéa\nMODELE ; Noah\nDUPONT ; Lola\nDURAND ; Lola');
await prof.click('text=Voir les identifiants');
const apercu = await prof.textContent('.apercu');
ok('identifiants proposés', apercu.includes('lea') && apercu.includes('loladup') && apercu.includes('loladur'), apercu.replace(/\s+/g, ' '));
await prof.click('text=Créer les comptes');
await prof.waitForSelector('.carte');
ok('4 cartes à imprimer', (await prof.locator('.carte').count()) === 4);
await prof.screenshot({ path: OUT + '1-suivi-cartes.png', fullPage: true });
const codes = await prof.locator('.carte__code').allTextContents();
const [idLea, mdpLea, idNoah, mdpNoah] = codes;
ok('mot de passe simple', /^[a-z]{6}\d{2}$/.test(mdpLea), mdpLea);

console.log('Élève Léa : connexion sur un ordinateur du lycée');
const pc = await appareil('pc-lycee');
await pc.goto(B + '/');
await pc.waitForSelector('input[name=identifiant]');
await pc.screenshot({ path: OUT + '2-connexion.png' });
await pc.fill('input[name=identifiant]', ' Léa ');
await pc.fill('input[name=mot-de-passe]', mdpLea.charAt(0).toUpperCase() + mdpLea.slice(1) + ' ');
await pc.click('button[type=submit]');
ok('connexion malgré majuscule et espaces', !!(await jusqua(() => pc.isVisible('.compte'))));
ok('prénom dans la barre', (await pc.textContent('.compte')).includes('Léa'));
await pc.screenshot({ path: OUT + '3-accueil-connecte.png' });
await pc.fill('input[name=code]', 'M00-333.GC');
await pc.click('.code-reprise__formulaire button[type=submit]');
const surServeur = await jusqua(async () => { const r = await serveur('/collections/progressions/records'); const p = r.items?.[0]?.data?.progression; return p && p['m00-exemple-chambre-karim'] ? p : null; });
ok('reprise par code : progression envoyée sur son compte', !!surServeur);

console.log('Enseignante : import d’un ancien bilan .json (Noah)');
const fichier = '/tmp/glycines-pb/bilan-noah.json';
fs.writeFileSync(fichier, JSON.stringify({ format: 'bilan-eleve', eleve: { prenom: 'noah', nom: 'Modèle', classe: 'TAAGA' }, date: '2026-12-01', code_reprise: 'M01-222.A4' }));
await prof.setInputFiles('.depot input[type=file]', fichier);
const msg = await jusqua(async () => { const t = await prof.textContent('.messages'); return t.includes('Noah') ? t : null; });
ok('bilan rangé dans le bon compte (accents et majuscules ignorés)', !!msg && msg.includes('✓'), msg ?? '');
await prof.click('text=Actualiser');
await attendre(800);
await prof.screenshot({ path: OUT + '4-suivi-tableau.png', fullPage: true });
ok('tableau des niveaux', (await prof.locator('.bilans-classe .niveau').count()) > 0);

console.log('Même ordinateur : Léa se déconnecte, Noah se connecte');
await pc.click('.compte-bloc button');
await pc.waitForSelector('input[name=identifiant]');
ok('après déconnexion, plus rien de Léa sur l’appareil', Object.keys(await progressionLocale(pc)).length === 0);
await pc.fill('input[name=identifiant]', idNoah);
await pc.fill('input[name=mot-de-passe]', mdpNoah);
await pc.click('button[type=submit]');
await jusqua(() => pc.isVisible('.compte'));
const progNoah = await jusqua(async () => { const p = await progressionLocale(pc); return p['m01-rose-patio-matin'] ? p : null; });
ok('Noah retrouve sa progression importée', !!progNoah);
ok('Noah ne voit pas celle de Léa', !!progNoah && !progNoah['m00-exemple-chambre-karim']);

console.log('Téléphone de Léa : elle retrouve tout');
const tel = await appareil('telephone');
await tel.goto(B + '/');
await tel.fill('input[name=identifiant]', idLea);
await tel.fill('input[name=mot-de-passe]', mdpLea);
await tel.click('button[type=submit]');
ok('progression de Léa sur son téléphone', !!(await jusqua(async () => (await progressionLocale(tel))['m00-exemple-chambre-karim'])));

console.log('Appareil avec une progression jouée sans compte');
const vieux = await appareil('ancien', { local: { 'glycines-progression-v1': JSON.stringify({ 'm01-rose-patio-matin': { x: 'N2' } }) } });
await vieux.goto(B + '/');
await vieux.fill('input[name=identifiant]', idLea);
await vieux.fill('input[name=mot-de-passe]', mdpLea);
await vieux.click('button[type=submit]');
ok('question « est-ce toi ? »', !!(await jusqua(() => vieux.isVisible('text=Est-ce toi qui'))));
await vieux.screenshot({ path: OUT + '5-question.png' });
await vieux.click('text=Non, ce n’est pas moi');
await attendre(1500);
const pLea = (await serveur('/collections/progressions/records')).items.find((f) => f.data.progression['m00-exemple-chambre-karim']);
ok('« Non » : rien d’étranger ajouté au compte de Léa', !!pLea && !pLea.data.progression['m01-rose-patio-matin']);

console.log(erreurs.length ? `Erreurs console :\n  ${erreurs.join('\n  ')}` : 'Aucune erreur console');
console.log(echecs ? `${echecs} échec(s)` : 'Tout est ok');
await navigateur.close();
process.exit(echecs ? 1 : 0);
