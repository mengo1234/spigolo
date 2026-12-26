# Pubblica: costruisce, manda main, mette il sito su gh-pages, aspetta che sia online e lo controlla. Dal ramo main, tutto già registrato.
cd "$(dirname "$0")/.." || exit 1; R=$(pwd); [ "$(git branch --show-current)" = main ] || { echo "non sei su main"; exit 1; }; G="git -c user.name=mengo1234 -c user.email=104265848+mengo1234@users.noreply.github.com"
npx vite build || exit 1; H=$(grep -o "spigolo-[0-9a-f]*" dist/sw.js | head -1); echo "versione $H $(du -sh dist | cut -f1) · orizzonte nel pacchetto: $(grep -c orizzonte dist/sw.js) $(ls dist/racines | tr '\n' ' ')"
(for i in 1 2 3 4 5; do git push -q origin main && echo "main ok" && break; sleep 5; done) &
# il sito si registra direttamente da dist/, senza riscaricare quello vecchio: parte solo quello che è cambiato
P=$!; for i in 1 2 3 4 5; do git fetch -q origin gh-pages:refs/remotes/origin/gh-pages && break; sleep 5; done; touch dist/.nojekyll; I=$(mktemp -u)
export GIT_INDEX_FILE="$I"; git -C "$R/dist" --git-dir="$(git rev-parse --absolute-git-dir)" --work-tree="$R/dist" -c core.autocrlf=false -c core.safecrlf=false add -A -f . ; A=$(git write-tree); unset GIT_INDEX_FILE; rm -f "$I"
[ "$(git ls-tree -r --name-only $A | wc -l)" = "$(find dist -type f | wc -l)" ] || { echo "sito incompleto, non lo mando"; exit 1; }
C=$($G commit-tree "$A" -p origin/gh-pages -m "Pubblica $H"); for i in 1 2 3 4 5; do git push -q origin "$C:refs/heads/gh-pages" && echo "sito ok" && break; sleep 5; done; wait $P
for i in $(seq 1 40); do curl -s "https://mengo1234.github.io/spigolo/sw.js?x=$i$RANDOM" | grep -q "$H" && echo "online dopo $((i*8)) s" && break; sleep 8; done
timeout 280 node prove/online.mjs 2>&1 | tail -6; git status -sb | head -3
