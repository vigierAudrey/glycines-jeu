#!/bin/bash
# PocketBase LOCAL de test (port 8092), base neuve, qui sert le jeu construit (dist/ : faire `pnpm build` avant).
# Enseignante de test : prof@local.test / profprof1234. Aucun nom d'élève réel dans les tests (dépôt public).
#   serveur/tests/lancer.sh            puis   node serveur/tests/parcours.mjs
#   serveur/tests/lancer.sh            puis   python3 serveur/tests/regles_test.py
# Le binaire pocketbase et la base vont dans /tmp/glycines-pb (jamais dans Git).
set -e
JEU="$(cd "$(dirname "$0")/../.." && pwd)"; W=/tmp/glycines-pb; V=0.40.6
mkdir -p $W && cd $W
[ -x pocketbase ] || { curl -sLO https://github.com/pocketbase/pocketbase/releases/download/v$V/pocketbase_${V}_linux_amd64.zip && unzip -oq pocketbase_${V}_linux_amd64.zip pocketbase; }
[ -f pb.pid ] && kill "$(cat pb.pid)" 2>/dev/null || true; sleep 1
rm -rf data
./pocketbase migrate up --dir=data --migrationsDir="$JEU/serveur/pb_migrations" >/dev/null
./pocketbase superuser upsert prof@local.test 'profprof1234' --dir=data >/dev/null
./pocketbase serve --http=127.0.0.1:8092 --dir=data --publicDir="$JEU/dist" --migrationsDir="$JEU/serveur/pb_migrations" --hooksDir="$JEU/serveur/pb_hooks" > serve.log 2>&1 &
echo $! > pb.pid
for i in $(seq 1 20); do curl -s 127.0.0.1:8092/api/health >/dev/null && break; sleep 0.5; done
echo "Jeu en ligne local : http://127.0.0.1:8092  ·  suivi : http://127.0.0.1:8092/suivi.html"
