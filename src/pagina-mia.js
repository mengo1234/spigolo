// La pagina dello sciatore, quello che c'è scritto: grado, obiettivi e un pulsante per capo. Che cosa succede quando si tocca lo sa main.js.
import { ARMADIO } from './progressi.js'
import { figurina } from './figurine.js'
import { striscia, daSfida, daTraguardo } from './obiettivi.js'
const ico = (n) => `<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`
// public/attrezzi/armadio.webp: una fotografia per capo, in quest'ordine (la fa prove/caschi.mjs ritratti)
const RITRATTI = [...ARMADIO.testa, ...ARMADIO.occhiali].map((q) => q.id), esa = (c) => (typeof c === 'number' ? '#' + c.toString(16).padStart(6, '0') : c)
export const FILE = [['tuta', 'Tuta'], ['sci', 'Sci'], ['scarponi', 'Scarponi da sci'], ['racchette', 'Racchette'], ['tavola', 'Tavola'], ['morbidi', 'Scarponi da tavola'], ['testa', 'In testa'], ['occhiali', 'Occhiali']]

export function testata(pro, monete) {
  const fila = pro.fila()
  return `<div class="grado"><h2>${pro.nomeGrado}</h2><span>${ico('stella')}${pro.stelle()}</span><span>${ico('moneta')}${monete}</span></div>
    ${fila > 1 ? `<h3 class="t">${fila} giorni di fila</h3>` : ''}<div class="obs">${striscia(daSfida(pro.sfida()))}</div>
    <h3 class="t">Traguardi${pro.grado < 5 ? ', 4 su 5 per salire' : ''}</h3><div class="obs">${pro.traguardi().map((t) => striscia(daTraguardo(t, t.fatto))).join('')}</div><div id="armadio"></div>`
}
export function capo(f, q) {
  const tinte = f === 'tuta' && [q.c.giacca, q.c.spalle, q.c.pantaloni, q.c.filo].map(esa)
  return `${tinte ? `<i class="tinta ${f}" style="--1:${tinte[0]};--2:${tinte[1]};--3:${tinte[2]};--4:${tinte[3]}"></i>` : f === 'testa' || f === 'occhiali' ? `<i class="ritratto" style="--n:${RITRATTI.indexOf(q.id)};--t:${RITRATTI.length}"></i>` : figurina(f, q.id)}<span>${q.nome}</span><small>${q.addosso ? '✓' : q.mio ? 'Metti' : q.chiuso ? `Grado ${q.da + 1}` : `${ico('moneta')}${q.costa}`}</small>`
}
export const classi = (q) => `capo ${q.addosso ? 'addosso' : ''} ${q.chiuso && !q.mio ? 'chiuso' : ''}`
