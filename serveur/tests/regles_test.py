"""Droits d'accès de la base du jeu des Glycines : serveur/tests/lancer.sh --vide, puis python3 serveur/tests/regles_test.py"""
import json, sys, threading, time, urllib.request, urllib.error
B = 'http://127.0.0.1:8092/api'
ok_n = ko_n = 0
def req(m, p, b=None, t=None):
    r = urllib.request.Request(B + p, data=json.dumps(b).encode() if b is not None else None, method=m)
    r.add_header('Content-Type', 'application/json')
    if t: r.add_header('Authorization', t)
    try:
        with urllib.request.urlopen(r) as x: return x.status, json.loads(x.read() or b'{}')
    except urllib.error.HTTPError as e: return e.code, json.loads(e.read() or b'{}')
def check(label, c):
    global ok_n, ko_n
    print('  ok  ' if c else '  FAIL', label); ok_n += bool(c); ko_n += (not c)
def login(coll, ident, pw):
    time.sleep(2)
    return req('POST', f'/collections/{coll}/auth-with-password', {'identity': ident, 'password': pw})
SU = login('_superusers', 'prof@local.test', 'profprof1234')[1]['token']
ids = {}
for ident, prenom, nom in [('lea', 'Léa', 'MARTIN'), ('noah', 'Noah', 'MODELE')]:
    s, d = req('POST', '/collections/eleves/records', {'identifiant': ident, 'prenom': prenom, 'nom': nom, 'classe': 'TAAGA', 'password': 'soleil42', 'passwordConfirm': 'soleil42'}, SU)
    check(f'l’enseignante crée le compte {ident}', s == 200); ids[ident] = d.get('id')
s, _ = req('POST', '/collections/eleves/records', {'identifiant': 'lea', 'prenom': 'X', 'nom': 'Y', 'password': 'soleil42', 'passwordConfirm': 'soleil42'}, SU)
check('identifiant en double refusé', s != 200)
s, _ = req('POST', '/collections/eleves/records', {'identifiant': 'pirate', 'prenom': 'X', 'nom': 'Y', 'password': 'soleil42', 'passwordConfirm': 'soleil42'})
check('inscription publique refusée', s != 200)
s, d = login('eleves', 'lea', 'soleil42'); LEA = d.get('token')
check('Léa se connecte avec son identifiant', s == 200 and LEA)
s, d = login('eleves', 'noah', 'soleil42'); NOAH = d.get('token')
s, _ = login('eleves', 'lea', 'mauvais1')
check('mauvais mot de passe refusé', s == 400)
s, d = req('GET', f'/collections/eleves/records/{ids["lea"]}', None, LEA)
check('dernière activité notée à la connexion', bool(d.get('derniere_activite')))
s, d = req('GET', '/collections/eleves/records', None, LEA)
check('Léa ne voit que son compte', d.get('totalItems') == 1)
s, _ = req('PATCH', f'/collections/eleves/records/{ids["lea"]}', {'nom': 'AUTRE'}, LEA)
check('Léa ne peut pas modifier son compte', s != 200)
s, rec = req('POST', '/collections/progressions/records', {'eleve': ids['lea'], 'data': {'progression': {}, 'dates': {}}}, LEA)
check('Léa crée sa progression', s == 200); PID = rec.get('id')
s, _ = req('POST', '/collections/progressions/records', {'eleve': ids['lea'], 'data': {}}, NOAH)
check('Noah ne peut pas créer celle de Léa', s != 200)
s, _ = req('PATCH', f'/collections/progressions/records/{PID}', {'data': {'progression': {'m00': {'CT3.3': 'N3'}}, 'dates': {'m00': 1}}, 'rev': 1}, LEA)
check('Léa enregistre une mission', s == 200)
s, _ = req('PATCH', f'/collections/progressions/records/{PID}', {'data': {'progression': {}, 'dates': {}}, 'rev': 1}, LEA)
check('version dépassée refusée (409)', s == 409)
s, d = req('GET', '/collections/progressions/records', None, NOAH)
check('Noah ne voit pas la progression de Léa', d.get('totalItems') == 0)
s, _ = req('PATCH', f'/collections/progressions/records/{PID}', {'data': {}, 'rev': 2}, NOAH)
check('Noah ne peut pas la modifier', s != 200)
s, d = req('GET', '/collections/progressions/records', None, None)
check('un visiteur anonyme ne voit rien', d.get('totalItems', 0) == 0)
s, d = req('GET', '/collections/progressions/records', None, SU)
check('l’enseignante voit tout', d.get('totalItems') == 1)
s, _ = req('PATCH', f'/collections/progressions/records/{PID}', {'eleve': ids['noah']}, LEA)
check('Léa ne peut pas changer le propriétaire', s != 200)
codes = []
def go(i): codes.append(req('PATCH', f'/collections/progressions/records/{PID}', {'data': {'progression': {}, 'dates': {'x': i}}, 'rev': 2}, SU)[0])
ts = [threading.Thread(target=go, args=(i,)) for i in range(15)]; [t.start() for t in ts]; [t.join() for t in ts]
check('15 envois simultanés : un seul passe', codes.count(200) == 1 and codes.count(409) == 14)
codes = [login('eleves', 'noah', 'faux0000')[0] for _ in range(1)] + [req('POST', '/collections/eleves/auth-with-password', {'identity': 'noah', 'password': 'faux0000'})[0] for _ in range(4)]
check('essais en rafale bloqués (429)', 429 in codes)
print(f'\n{ok_n} ok, {ko_n} échec(s)'); sys.exit(1 if ko_n else 0)
