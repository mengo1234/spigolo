// Chi sta in piedi alla festa cambia posto, per un motivo e senza pestare nessuno? Quattro minuti di terrazza senza browser.
// node prove/giretti.mjs [saxner stubn kalcher] · SRC=cartella src di un'altra versione · DIMMI=1 una riga a testa
import { festa, orologio } from './banco-festa.mjs'
const quali = process.argv.slice(2).length ? process.argv.slice(2) : ['saxner', 'stubn', 'kalcher'], IN_PIEDI = new Set(['parla', 'beve', 'fuma', 'scalda', 'sta']); let rosse = 0
const dica = (ok, s) => { console.log(ok ? '✓' : '✗', s); if (!ok) rosse++ }
const CAM = { saxner: [4.6, 6.2], stubn: [5.6, 7.6], kalcher: [4.2, 4.9] } // da dove guarda gente-viva-film.mjs
for (const quale of quali) {
  orologio(true); const F = festa(quale, { vicino: [CAM[quale][0], 1.65, CAM[quale][1] + 1.5] }), dt = 1 / 30, V = CAM[quale], L = F.g.gente.filter((p) => IN_PIEDI.has(p.d.fa) && !p.d.via && !p.d.recita && !p.copione && !p.rif.bambino).map((p) => ({ p, x: p.corpo.x, z: p.corpo.z, passi: 0, viaggi: 0, spalle: 0, n: 0, posti: new Set(), era: false, fermo: 0, max: 0, px: p.corpo.x, pz: p.corpo.z }))
  const piccoli = F.g.gente.filter((p) => p.rif.bambino).map((p) => [p, p.d.x, p.d.z]); let addosso = 0, quanti = 0, dentro = 0, massimo = 0, vicino = 9, scatto = 0; for (let i = 0; i < 7200; i++) {
    F.passo(dt); let vanno = 0
    for (const s of L) { const c = s.p.corpo, l = Math.hypot(c.x - s.x, c.z - s.z); s.x = c.x; s.z = c.z; s.passi += l; scatto = Math.max(scatto, l / dt); if (s.p.strada_) { vanno++; if (!s.era) { s.viaggi++; s.posti.add(s.p.strada_.o.nome) } } s.era = !!s.p.strada_
      if (Math.hypot(c.x - s.px, c.z - s.pz) > .6) { s.px = c.x; s.pz = c.z; s.fermo = 0 } else s.max = Math.max(s.max, s.fermo += dt)
      if (i % 10 === 0) { s.n++; if (Math.cos(c.giro - Math.atan2(V[0] - c.x, V[1] - c.z)) < -.3) s.spalle++
        if (s.p.strada_) { quanti++; for (const q of F.g.gente) if (q !== s.p) { const d = Math.hypot(q.corpo.x - c.x, q.corpo.z - c.z); if (Math.abs(q.corpo.y - c.y) < .4) { vicino = Math.min(vicino, d); if (d < .36) addosso++ } } for (const o of F.g.ostacoli) { const a = Math.sin(o.giro ?? 0), k = Math.cos(o.giro ?? 0), ax = c.x - o.x, az = c.z - o.z; if (Math.abs(ax * k - az * a) < o.w / 2 + .12 && Math.abs(ax * a + az * k) < o.d / 2 + .12) dentro++ } } } }
    massimo = Math.max(massimo, vanno) }
  const media = (f) => L.reduce((a, s) => a + f(s), 0) / Math.max(1, L.length), davanti = [...L].sort((a, b) => Math.hypot(a.p.corpo.x - V[0], a.p.corpo.z - V[1]) - Math.hypot(b.p.corpo.x - V[0], b.p.corpo.z - V[1]))
  console.log(`\n${quale} · ${L.length} adulti in piedi · ${media((s) => s.viaggi).toFixed(1)} spostamenti a testa in 4 minuti · ${media((s) => s.passi).toFixed(1)} m · al massimo ${massimo} insieme · di spalle ${(100 * media((s) => s.spalle / s.n)).toFixed(0)}% · più a lungo nello stesso punto ${media((s) => s.max).toFixed(0)} s`)
  if (process.env.DIMMI) for (const s of davanti) console.log('  ', s.p.seme, s.p.d.tipo, 'viaggi', s.viaggi, 'metri', s.passi.toFixed(1), 'spalle', (100 * s.spalle / s.n).toFixed(0) + '%', 'fermo', s.max.toFixed(0), [...s.posti].join(' '), s.p.giri_ ? '' : 'NON GIRA')
  if (quale !== 'kalcher') dica(media((s) => s.viaggi) > 1.5, 'la gente in piedi cambia posto')
  dica(addosso <= quanti * .01, `addosso a un altro (meno di 36 cm): ${addosso} volte su ${quanti}, il più vicino a ${(100 * vicino).toFixed(0)} cm`); dica(!dentro, `dentro un tavolo: ${dentro}`); dica(scatto < 2.2, `spostamento più veloce: ${scatto.toFixed(2)} m/s`)
  dica(piccoli.every(([p, x, z]) => p.d.x === x && p.d.z === z && !p.strada_), `i ${piccoli.length} bambini restano al loro posto`)
}
process.exit(rosse ? 1 : 0)
