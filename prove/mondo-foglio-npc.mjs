// Foglio offline, mantiene i file originali e li sovrappone senza ricampionare su disco.
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const [dest, titolo, ...coppie] = process.argv.slice(2)
assert(coppie.length && coppie.length%3===0)
const testo = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;')
function foto(path) {
  const b = readFileSync(path)
  assert.equal(b.readUInt16BE(),0xffd8)
  return 'data:image/jpeg;base64,'+b.toString('base64')
}
const parti = []
for(let i=0;i<coppie.length;i+=3){
  const [nome,prima,dopo]=coppie.slice(i,i+3)
  parti.push(`<section><h2>${testo(nome)}</h2><div class="foto">
<img src="${foto(dopo)}" alt="Dopo"><img class="prima" src="${foto(prima)}" alt="Prima">
<b>Prima</b><b>Dopo</b><i></i><input aria-label="Divisore prima e dopo" type="range" min="0" max="100" value="50">
</div></section>`)
}
writeFileSync(dest,`<!doctype html><html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Spigolo · ${testo(titolo)}</title>
<style>body{background:#101820;color:#f7fbff;font:16px system-ui;margin:2vw auto;width:min(96vw,1600px)}h1{font-size:clamp(22px,3vw,44px)}h2{font-size:19px;margin:2em 0 .6em}p{color:#aac9dc}.foto{position:relative;--x:50%;overflow:hidden}img{display:block;width:100%}.prima,i,input,b{position:absolute;inset:0}.prima{clip-path:inset(0 calc(100% - var(--x)) 0 0)}b{background:#101820dd;inset:12px auto auto 12px;padding:5px 12px;border-radius:4px}b+b{left:auto;right:12px}i{left:var(--x);width:2px;background:white;box-shadow:0 0 4px #000}input{width:100%;height:100%;opacity:0;margin:0;cursor:ew-resize}.foto:focus-within{outline:2px solid #6df}</style>
<h1>Spigolo · ${testo(titolo)}</h1><p>Trascina la linea o usa i tasti freccia. Porta la linea a un bordo per vedere l’intera inquadratura.</p>
${parti.join('')}
<script>for(const s of document.querySelectorAll('input'))s.oninput=()=>s.parentNode.style.setProperty('--x',s.value+'%')</script></html>`)
