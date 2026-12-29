// Le figurine dell'armadio per sci, tavole e scarponi: il disegno vero, in piccolo.
import { foglioAttrezzo } from './attrezzi-grafiche.js'
import { DA_SCI, DA_TAVOLA } from './scarponi.js'
import { RACCHETTE } from './bastoncini.js'

const fatte = new Map(), esa = (c) => '#' + c.toString(16).padStart(6, '0')
const disegno = (id) => { if (!fatte.has(id)) { const t = foglioAttrezzo(id, id.startsWith('t-') ? 256 : 512), k = t.image, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = id.startsWith('t-') ? 56 : 40; c.height = 160; x.imageSmoothingQuality = 'high'; x.fillStyle = '#15181c'; x.fillRect(0, 0, 80, 160); x.drawImage(k, 0, 0, k.width / 2, k.height, 0, 0, c.width, 160); fatte.set(id, c.toDataURL()); t.dispose() } return fatte.get(id) }
/** Una figurina per ogni fila: sci e tavole dritti, scarponi di fianco coi loro colori. */
export function figurina(fila, id) {
  if (fila === 'sci' || fila === 'tavola') return `<i class="tinta ${fila}" style="background-image:url(${disegno(id)})"></i>`
  if (fila === 'scarponi') { const D = DA_SCI[id], [g, b, s, a] = [D.guscio, D.gambale, D.scuro, D.acceso].map(esa); return `<svg class="scarpa" viewBox="0 0 64 64"><path fill="${s}" d="M5 55h52v5H5zM19 3l20 3-1 9H18z"/><path fill="${g}" d="M12 30l28 2 5 9c8 2 13 6 13 14H7c0-10 1-18 5-25z"/><path fill="${b}" d="M15 9l24 3 2 24c-9 5-19 4-29-1z"/><path stroke="${a}" stroke-width="3" d="M17 15l23 3M16 26l25 2M27 40l16-4M33 48l17-4"/><circle cx="19" cy="38" r="3.4" fill="#cdd3d9"/></svg>` }
  if (fila === 'racchette') { const D = RACCHETTE[id] ?? { asta: 0xf08a12, c1: 0x24282e, c2: 0xf4f6f8 }, [a, m, r] = [D.asta, D.c1, D.c2].map(esa); return `<svg class="scarpa" viewBox="0 0 64 64">${[[20, 6], [44, -6]].map(([x, g]) => `<g transform="rotate(${g} 32 32)"><path stroke="${a}" stroke-width="4" d="M${x} 16v44"/><path stroke="${m}" stroke-width="8" stroke-linecap="round" d="M${x} 6v12"/><path stroke="${r}" stroke-width="4" stroke-linecap="round" d="M${x - 7} 52h14"/></g>`).join('')}</svg>` }
  const D = DA_TAVOLA[id], [t, p, s, u, a] = [D.tela, D.pelle, D.scuro, D.suola, D.lacci ?? D.rotella[0]].map(esa)
  return `<svg class="scarpa" viewBox="0 0 64 64"><path fill="${u}" d="M8 53h48c2 0 3 7 0 7H9c-3 0-3-7-1-7z"/><path fill="${t}" d="M14 6c8-3 17-3 24 0 0 12 1 22 6 28 9 2 14 8 14 19H9c-1-18 4-30 5-47z"/><path fill="${p}" d="M9 53c0-7 1-13 2-18 6 2 9 8 10 18zM44 41c8 1 13 5 14 12H42z"/><path fill="${s}" d="M14 6c8-3 17-3 24 0v5c-8-2-16-2-24 0z"/>${D.lacci ? `<path stroke="${a}" stroke-width="2.6" fill="none" d="M30 14l9 3M30 21l10 3M31 28l11 3M34 36l12-1"/>` : `<circle cx="33" cy="24" r="6.5" fill="${s}"/><circle cx="33" cy="24" r="4" fill="${a}"/>`}</svg>`
}
