# Un giro online per un tema Claude, senza cambiare ramo. Lo lancia la chat del tema appena ha qualcosa da vedere:
#   bash strumenti/giro-mac.sh <tema> [confronto|dopo|tutto] [hash di prima]      sui Mac: confronto = foto prima e dopo; dopo = solo il lavoro nuovo, dura la metà; tutto = prima della consegna
#   bash strumenti/giro-mac.sh <tema> node <prova[:argomento]> ...                su Linux, una macchina per prova, senza browser: non toglie Mac a nessuno
# Prende origin/claude/spigolo-<tema>, ci mette il workflow di questa copia e spinge claude/spigolo-mac-<tema>.
set -e; cd "$(dirname "$0")/.."; T=$1; M=${2:-confronto}; [[ "$T" =~ ^[a-z-]+$ && "$M" =~ ^(confronto|dopo|tutto|node)$ ]] || { sed -n 2,3p strumenti/giro-mac.sh; exit 2; }
for i in 1 2 3 4; do git fetch -q origin && break; [ $i = 4 ] && exit 1; sleep $((i * 3)); done
H=$(git rev-parse "origin/claude/spigolo-$T"); P=
if [ "$M" = node ]; then shift 2; [ $# -gt 0 ]; B=$H; for p in "$@"; do [[ "$p" =~ ^[a-z0-9-]+(:[a-z0-9-]+)?$ ]]; git cat-file -e "$H:prove/${p%%:*}.mjs"; done; P=$*
else B=$(git rev-parse "${3:-$(git merge-base "$H" origin/main)}^{commit}"); git cat-file -e "$H:prove/spigolo-$T.mjs"; fi
V=$(git ls-remote --heads origin "claude/spigolo-mac-$T" | cut -f1); [ -z "$V" ] || git fetch -q origin "$V" # ogni giro si aggancia al precedente: niente push forzati
R=$(printf '%s\n' "$B $T $M" "$H" "$P") # niente doppioni: stessa richiesta sullo stesso hash
if [ -n "$V" ] && [ -z "$RIPETI" ] && [ "$(git show "$V:prove/spigolo-mac.txt" | sed '2s/ .*//')" = "$R" ]; then echo "$T $M: ${H:0:8} è già stato lanciato (RIPETI=1 per rifarlo)"; exit 3; fi
I=$(mktemp -u); export GIT_INDEX_FILE=$I; trap 'rm -f "$I"' EXIT; git read-tree "$H" # un indice per lancio: più chat possono lanciare insieme
git update-index --add --cacheinfo "100644,$(git hash-object -w .github/workflows/spigolo.yml),.github/workflows/spigolo.yml"
git update-index --add --cacheinfo "100644,$(printf '%s\n' "$B $T $M" "$H $(date -u +%s)" "$P" | git hash-object -w --stdin),prove/spigolo-mac.txt" # l'ora cambia sempre: a file uguale GitHub non parte
C=$(git -c user.name=mengo1234 -c user.email=104265848+mengo1234@users.noreply.github.com commit-tree "$(git write-tree)" ${V:+-p "$V"} -p "$H" -m "$T, $M, $(git rev-parse --short "$H")" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>")
for i in 1 2 3 4; do git push -q origin "$C:refs/heads/claude/spigolo-mac-$T" && break; [ $i = 4 ] && exit 1; sleep $((i * 3)); done
echo "$T $M: ramo ${H:0:8}, prima ${B:0:8}, giro su $C"; echo "numero: gh run list --branch claude/spigolo-mac-$T --limit 1"
