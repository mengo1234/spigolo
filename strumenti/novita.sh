# Che cosa stanno facendo gli altri, adesso: bash strumenti/novita.sh   (da lanciare prima di ogni pezzo nuovo e prima di consegnare)
# Per ogni ramo aperto: il suo diario, i file toccati, e gli avvisi se due rami creano o toccano gli stessi file.
cd "$(dirname "$0")/.." || exit 1; git fetch -q origin; IO=$(git branch --show-current); T=$(mktemp)
echo "main: $(git rev-list --count HEAD..origin/main) commit che non hai ancora (git merge origin/main)"
for f in $(git ls-tree --name-only origin/main diario/ 2>/dev/null); do echo; echo "### già su main · $f"; git show "origin/main:$f" | tail -25; done
for r in $(git for-each-ref --sort=-committerdate --format='%(refname:short)' refs/remotes/origin/claude); do
  [ "$(git rev-list --count origin/main..$r)" = 0 ] && continue; b=$(git merge-base origin/main $r)
  F=$(git diff --name-only $b $r -- src index.html strumenti); echo; echo "### ${r#origin/} · $(git log -1 --format='%cr: %s' $r)$([ "${r#origin/}" = "$IO" ] && echo '  (sei tu)')"
  for f in $(git diff --name-only $b $r -- diario); do git show "$r:$f" 2>/dev/null | tail -25; done; echo "file: $(echo $F | cut -c1-900)"; for f in $F; do echo "$f ${r#origin/}" >> "$T"; done
done
echo; echo "### toccati da più di un ramo (parlatevi nel diario)"; sort "$T" | awk '{n[$1]++; q[$1]=q[$1]" "$2} END{for(f in n) if(n[f]>1) print f":"q[f]}'; rm -f "$T"
