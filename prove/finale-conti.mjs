// Il finale aspetta i lupi, solo i conti: node prove/finale-conti.mjs
import { Finale, MONTAGGI, TITOLO, FINE } from '../src/finale.js'
let male = 0; const ok = (nome, si, note = '') => { console.log(`${si ? 'ok ' : 'NO '} ${nome}${note !== '' ? ' · ' + note : ''}`); if (!si) male++ }
/** I lupi arrivano addosso a `quando` secondi veri (il primo e il secondo). Torna l'ora della scena e quella vera dei momenti che contano. */
function gira(quando, { ritmo = 1, lupi = true, salta = null } = {}) {
  const F = Object.assign(Object.create(Finale.prototype), { t: 0, ritmo, attende: {}, rif: { x: 0, z: 0 }, lupi: null, saltato: false }); let vero = 0, dopo = null, titolo = null, indietro = 0
  while (F.t < FINE && vero < 40) { const dt = 1 / 60; vero += dt; if (lupi && F.t > 1.9) F.lupi ??= { lupi: Array.from({ length: 5 }, () => ({ x: 26, z: 0, stato: 'branco' })) }; F.lupi?.lupi.forEach((b, i) => { b.x = Math.max(1.5, 26 - vero * 24.5 / quando); if (vero > quando + i * 0.5) b.stato = 'addosso' }); const p = F.t; if (salta && vero > salta) F.saltato = true; F.t = F.orologio(dt); if (F.t < p) indietro++; const n = F.branco().n; if (n >= 2) dopo ??= [vero, F.t]; if (F.t >= TITOLO) titolo ??= vero } return { vero, dopo, titolo, indietro }
}
for (const q of [8, 10, 11.5, 13]) for (const ritmo of [0.94, 1.08]) { const R = gira(q, { ritmo }); ok(`lupi a ${q} s, passo ${ritmo}: prima ti sono addosso, poi il titolo`, R.dopo[0] < R.titolo && R.dopo[1] < 11.2 && !R.indietro && R.vero < 20, `addosso a ${R.dopo[0].toFixed(1)}, titolo a ${R.titolo.toFixed(1)}, fine a ${R.vero.toFixed(1)}`) }
{ const R = gira(99); ok('lupi bloccati: la scena finisce lo stesso', R.vero < 21, R.vero.toFixed(1)); const Z = gira(9, { lupi: false }); ok('senza lupi non si aspetta nessuno', Z.vero < 17, Z.vero.toFixed(1)) }
for (const [i, M] of MONTAGGI.entries()) ok(`montaggio ${i + 1}: in ordine, comincia in ginocchio e finisce da fuori`, M.every((q, k) => !k || q[0] > M[k - 1][0] + 1.2) && M[0][1] === 0 && M.at(-1)[1] === 5)
console.log(male ? `\n${male} cose non vanno` : '\ntutto bene'); process.exit(male ? 1 : 0)
