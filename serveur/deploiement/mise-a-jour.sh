#!/bin/sh
# Met le serveur à jour avec la dernière PUBLICATION du jeu (branche « en-ligne », fabriquée par
# .github/workflows/publier.yml quand Audrey clique sur « Run workflow »). Rien d'autre n'arrive sur le serveur.
# Lancé par cron toutes les 2 minutes :
#   */2 * * * * /home/audrey/glycines-app/serveur/deploiement/mise-a-jour.sh
# La copie du serveur n'est jamais modifiée à la main : on s'aligne sur GitHub.

set -u
cd "$(dirname "$0")/../.." || exit 1
JOURNAL=journaux/mise-a-jour.log
mkdir -p journaux
git fetch -q origin en-ligne 2>>"$JOURNAL" || exit 0
[ "$(git rev-parse HEAD)" = "$(git rev-parse origin/en-ligne)" ] && exit 0
git reset -q --hard origin/en-ligne && echo "$(date '+%F %T') publication $(git log -1 --format='%h %s')" >>"$JOURNAL"
[ "$(wc -l <"$JOURNAL")" -gt 2000 ] && tail -n 500 "$JOURNAL" >"$JOURNAL.tmp" && mv "$JOURNAL.tmp" "$JOURNAL"
exit 0
