# Un giro sui Mac per un tema Claude, senza cambiare ramo: bash strumenti/giro-mac.sh <tema> [confronto|tutto] [hash di prima]
# Prende origin/claude/spigolo-<tema>, ci mette il workflow di questa copia e spinge claude/spigolo-mac-<tema>. Lo lancia solo la regia.
set -e; cd "$(dirname "$0")/.."; T=$1; M=${2:-confronto}; [[ "$T" =~ ^[a-z-]+$ && "$M" =~ ^(confronto|tutto)$ ]]
git fetch -q origin; H=$(git rev-parse "origin/claude/spigolo-$T"); B=${3:-$(git merge-base "$H" origin/main)}; B=$(git rev-parse "$B^{commit}")
git cat-file -e "$H:prove/spigolo-$T.mjs"; I=$(git rev-parse --absolute-git-dir)/indice-mac; export GIT_INDEX_FILE=$I; trap 'rm -f "$I"' EXIT
git read-tree "$H"; git update-index --add --cacheinfo "100644,$(git hash-object -w .github/workflows/spigolo.yml),.github/workflows/spigolo.yml"
# la seconda riga cambia sempre: se il file resta uguale GitHub non fa partire niente
git update-index --add --cacheinfo "100644,$(printf "%s\n" "$B $T $M" "$H $(date -u +%s)" | git hash-object -w --stdin),prove/spigolo-mac.txt"
V=$(git ls-remote --heads origin "claude/spigolo-mac-$T" | cut -f1); [ -z "$V" ] || git fetch -q origin "$V" # ogni giro si aggancia al precedente: niente push forzati
[ -z "$V" ] || [ -n "$RIPETI" ] || [ "$(git rev-parse --verify -q "$V^2" || git rev-parse "$V^1")" != "$H" ] || { echo "$T: ${H:0:8} è già stato lanciato, vedi gh run list --branch claude/spigolo-mac-$T (RIPETI=1 per rifarlo)"; exit 3; } # niente doppioni
C=$(git -c user.name=mengo1234 -c user.email=104265848+mengo1234@users.noreply.github.com commit-tree "$(git write-tree)" ${V:+-p "$V"} -p "$H" -m "$T, $M, $(git rev-parse --short "$H")" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>")
git push -q origin "$C:refs/heads/claude/spigolo-mac-$T"; echo "$T: ramo $H, prima $B, giro su $C"
