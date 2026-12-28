// Gli affioramenti calcolati una riga per volta (src/rocce.js) sono gli stessi del riquadro intero, e nessun sorso è lungo: node prove/rocce-piano.mjs
import '../src/paesaggio.js'
import { AFFIORAMENTI } from '../src/rocce.js'
const prima = process.env.PRIMA ? (await import(process.env.PRIMA)).AFFIORAMENTI : AFFIORAMENTI
let no = 0; const ok = (n, v) => { console.log(v ? 'ok' : 'NO', n); if (!v) no++ }
const W = 220, monte = (A) => ({ ...A, w: W, h: W, x0: -660, z0: -660, p: 6, roc: Uint8Array.from({ length: W * W }, (_, i) => 120 + 135 * Math.sin(i * 0.37)), prato: new Uint8Array(W * W), affioraPer: new Map(), giroPietre: { x: 1e9, z: 0, coda: [], nuovi: 0 }, spazi: [[40, 40, 12]], riva: () => 1e3, greti: () => new Map(),
  ap: { altezza: (x, z) => 60 * Math.sin(x / 45) + 50 * Math.cos(z / 38) + 9 * Math.sin((x + z) / 9), piste: { vicina: (x, z, p) => { p.margine = -Math.abs(x - 20) } }, M: { rifugi: [{ p: [100, 100] }] }, impianti: [{ valle: [-200, -200], ux: 0.6, uz: 0.8, L: 300 }] } })
const intero = monte(prima), piano = monte(AFFIORAMENTI); let pietre = 0, uguali = true, quanti = 0
for (let j = -5; j < 5; j++) for (let i = -5; i < 5; i++) { const a = intero.affiora(i, j), L = piano.affioraPiano(i, j); let q, n = 0; while (!(q = L.next()).done) n++; quanti = Math.max(quanti, n); pietre += a.length / 13; uguali &&= a.length === q.value.length && a.every((v, k) => v === q.value[k]) }
ok(`le stesse rocce (${pietre})`, pietre > 200 && uguali); ok('un riquadro si fa in più sorsi', quanti > 10)
// il giro vero: cammina, si ferma a metà di un riquadro, cambiano i posti
const M = monte(AFFIORAMENTI); M.scogli = Array.from({ length: 9 }, () => ({ instanceMatrix: { count: 400 }, setMatrixAt() {}, geometry: { attributes: { suolo: { setXYZ() {} }, curva: { setXYZ() {} } } } })); let n = 0
const finito = () => { for (n = 0; n < 1e5; n++) { M.aggiornaAffioramenti(n < 5 ? n * 20 : 80, 0); if (n > 5 && !M.giroPietre.lavoro && !M.giroPietre.coda.length) return true } return false }
ok('la fila si svuota anche camminando', finito()); let bene = M.affioraPer.size > 50; const vero = monte(prima); vero.spazi = M.spazi; for (const [c, f] of M.affioraPer) { const j = Math.round(c / 4096), i = c - j * 4096, a = vero.affiora(i, j); bene &&= a.length === f.length && a.every((v, k) => v === f[k]) } ok(`e ogni riquadro è giusto (${M.affioraPer.size})`, bene)
M.aggiornaAffioramenti(200, 0); M.affioraPer.clear(); M.giroPietre.x = 1e9; M.spazi = [[80, 0, 60]]; ok('cambiati i posti si ricomincia', finito()); const f = [...M.affioraPer.values()]; ok('e il posto nuovo resta libero', f.every((q) => { for (let k = 0; k < q.length; k += 13) if (Math.hypot(q[k] - 80, q[k + 2]) < 60) return false; return true }))
console.log(no ? `${no} NO` : 'TUTTO BENE'); process.exit(no ? 1 : 0)
