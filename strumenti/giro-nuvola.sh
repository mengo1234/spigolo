# Prove leggere su Linux o Windows di GitHub, senza toccare PC e Mac di Fabio e senza cambiare ramo:
#   bash strumenti/giro-nuvola.sh <tema>                         costruzione, protetti-urti e le prove Node senza browser che il ramo ha cambiato
#   bash strumenti/giro-nuvola.sh <tema> una-copia folla-corta   costruzione e queste prove Node (prove/<nome>.mjs)
#   bash strumenti/giro-nuvola.sh <tema> linux:nome='comando' windows:nome='comando'   comandi a scelta, uno per lavoro (file da tenere: in prove/uscite/nuvola)
# Prende origin/claude/spigolo-<tema> (spingilo prima) e spinge claude/spigolo-nuvola-<tema>; aspetta e stampa il riassunto (SUBITO=1: non aspetta). Lancialo in sottofondo.
# Un giro nuovo dello stesso tema ferma quello vecchio. Al massimo 15 lavori insieme fra tutte le chat: se non c'è posto aspetta. Solo macchine standard, gratuite.
# Le prove rosse anche su main sono segnate «già rossa su main» e non contano.
# I tempi misurati lì non valgono per il PC di Fabio.
set -euo pipefail; cd "$(dirname "$0")/.."; T=${1:?tema}; shift; [[ "$T" =~ ^[a-z0-9-]+$ ]]
riprova() { for k in 1 2 3 4; do timeout 60 "$@" && return 0; sleep 5; done; echo "la rete non risponde: $*"; return 1; }
riprova git fetch -q origin; H=$(git rev-parse "origin/claude/spigolo-$T")
if [ $# = 0 ]; then set -- protetti-urti; for f in $(git diff --name-only --diff-filter=AM "origin/main...$H" -- 'prove/*.mjs'); do git show "$H:$f" | grep -q "puppeteer\|giro-mac\|-studio.mjs" || set -- "$@" "$(basename "$f" .mjs)"; done; fi
J=$(T="$T" H="$H" node -e '
const { execFileSync } = require("child_process"), c = [], n = []
for (const a of process.argv.slice(1)) { const m = /^(linux|windows):([a-z0-9-]+)=([\s\S]+)$/.exec(a); if (m) c.push({ dove: m[1] === "linux" ? "ubuntu" : "windows", nome: m[2], fai: m[3] }); else if (/^[\w-]+$/.test(a)) { try { execFileSync("git", ["cat-file", "-e", `${process.env.H}:prove/${a}.mjs`], { stdio: "ignore" }) } catch { throw Error(`manca prove/${a}.mjs nel ramo`) } if (!n.includes(a)) n.push(a) } else throw Error("non capisco: " + a) }
if (n.length) { c.unshift({ dove: "ubuntu", nome: "costruzione", fai: "npx vite build" }); const g = Math.min(8, Math.ceil(n.length / 2), 15 - c.length); if (g < 1) throw Error("più di 15 lavori")
  for (let i = 0; i < g; i++) c.push({ dove: "ubuntu", nome: "prove-" + (i + 1), fai: "node strumenti/prove-nuvola.mjs prove " + n.filter((_, k) => k % g === i).join(" ") }) }
if (c.length > 15) throw Error("più di 15 lavori"); if (new Set(c.map((q) => q.dove + q.nome)).size < c.length) throw Error("due lavori con lo stesso nome")
console.log(JSON.stringify(c))' -- "$@")
N=$(node -p 'JSON.parse(process.argv[1]).length' "$J"); R=claude/spigolo-nuvola-$T
# quanti ne girano già, senza contare il giro vecchio di questo tema che sta per fermarsi: si contano i lavori veri
for k in $(seq 1 80); do ORA=0
  for s in in_progress queued; do for q in $(gh run list --workflow spigolo-nuvola.yml --status $s --limit 20 --json databaseId,headBranch --jq '.[] | "\(.databaseId),\(.headBranch)"' 2>/dev/null || true); do
    [ "${q#*,}" = "$R" ] || ORA=$((ORA + $(gh api "repos/{owner}/{repo}/actions/runs/${q%%,*}/jobs" --jq '[.jobs[] | select(.status != "completed")] | length' 2>/dev/null || echo 0))); done; done
  [ $((ORA + N)) -le 15 ] && break; [ -z "${PRIMA:-}" ] || break; # PRIMA=1: solo la regia, prima di main
  [ $k = 1 ] && echo "ci sono già $ORA lavori, questo ne chiede $N: aspetto"; [ $k = 80 ] && { echo "nessun posto in 40 minuti"; exit 1; }; sleep 30; done
I=$(git rev-parse --absolute-git-dir)/indice-nuvola-$$; export GIT_INDEX_FILE=$I; trap 'rm -f "$I" "$I.lock"' EXIT; git read-tree "$H"
git update-index --add --cacheinfo "100644,$(git hash-object -w .github/workflows/spigolo-nuvola.yml),.github/workflows/spigolo-nuvola.yml"
git update-index --add --cacheinfo "100644,$(git hash-object -w strumenti/prove-nuvola.mjs),strumenti/prove-nuvola.mjs"
git update-index --add --cacheinfo "100644,$(printf '%s\n' "$J" | git hash-object -w --stdin),prove/spigolo-nuvola.json"
V=$(git ls-remote --heads origin "$R" | cut -f1); [ -z "$V" ] || git fetch -q origin "$V" # si aggancia al giro di prima: niente push forzati
A=$(git write-tree); [ -z "$V" ] || [ "$(git show "$V:prove/spigolo-nuvola.json" 2>/dev/null)" != "$J" ] || { # stesso elenco: un a capo in più, così parte lo stesso
  git update-index --cacheinfo "100644,$(printf '%s\n%*s\n' "$J" $((RANDOM % 900 + 1)) '' | git hash-object -w --stdin),prove/spigolo-nuvola.json"; A=$(git write-tree); }
[ "$(git show "$A:prove/spigolo-nuvola.json" | tr -d "[:space:]")" = "$(printf %s "$J" | tr -d "[:space:]")" ] || { echo "il giro preparato non è quello chiesto: rilancia"; exit 1; }
C=$(git -c user.name=mengo1234 -c user.email=104265848+mengo1234@users.noreply.github.com commit-tree "$A" ${V:+-p "$V"} -p "$H" -m "$T $(git rev-parse --short "$H")" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>")
riprova git push -q origin "$C:refs/heads/$R"; echo "$T: $N lavori su $(git rev-parse --short "$H")"; for _ in 1 2 3 4 5 6; do sleep 4; G=$(gh run list --branch "$R" --commit "$C" --limit 1 --json databaseId --jq '.[0].databaseId' 2>/dev/null || true); [ -n "$G" ] && break; done
[ -n "$G" ] || { echo "spinto, ma il giro non si vede ancora: gh run list --branch $R"; exit 1; }
echo "giro $G: https://github.com/mengo1234/spigolo/actions/runs/$G"; [ -z "${SUBITO:-}" ] || exit 0
for _ in $(seq 1 200); do E=$(gh run view "$G" --json status,conclusion --jq '.status + " " + .conclusion' 2>/dev/null || true); case "$E" in completed*) break;; esac; sleep 15; done
gh run view "$G" --log 2>/dev/null | grep -o '▪ .*' | sed 's/^▪ //' || true; echo "esito: ${E#completed }"; [ "$E" = "completed success" ]
