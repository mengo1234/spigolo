set -euo pipefail
case "${1:-}" in prima|dopo) ;; *) echo "Usare prima o dopo" >&2; exit 2 ;; esac
out="prove/uscite/mondo/$1-neve"
mkdir -p "$out"
node prove/mondo-neve-gioco.mjs "$out"
if command -v ffmpeg >/dev/null; then
  for vista in confine corsa; do
    ffmpeg -y -loglevel error -framerate 10 -i "$out/$vista-%02d.jpg" -pix_fmt yuv420p -crf 15 "$out/$vista.mp4"
  done
fi
cat > "$out/ripresa.html" <<'HTML'
<!doctype html><html lang="it"><meta charset="utf-8"><title>Nevicata a 1/6 della velocità</title>
<style>body{background:#121822;color:white;font:18px system-ui}img{width:100%}button{font:inherit}</style>
<button id="vista">Cambia vista</button> <button id="pausa">Pausa / riprendi</button>
<input type="range" min="0" max="19" value="0" id="tempo"> <span id="nome"></span>
<img id="foto" alt="Ripresa della nevicata">
<script>
let i=0, avanza=true, vista='confine'
const el = id => document.getElementById(id)
function mostra() {
  el('tempo').value=i
  el('nome').textContent=(vista==='confine'?'Passaggio a 1.000 secondi':'Discesa a 18 m/s')+' · '+i
  el('foto').src=vista+'-'+String(i).padStart(2,'0')+'.jpg'
}
el('vista').onclick=()=>{vista=vista==='confine'?'corsa':'confine'; i=0; mostra()}
el('pausa').onclick=()=>{avanza=!avanza}
el('tempo').oninput=e=>{avanza=false;i=Number(e.target.value);mostra()}
mostra()
setInterval(()=>{if(avanza){i=(i+1)%20;mostra()}},100)
</script></html>
HTML
