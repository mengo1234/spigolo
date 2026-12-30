// Chi è in strada sta in piedi: un piede giù dal marciapiede o gambe corte non devono far accovacciare nessuno.
import { paeseVivo } from './giornata-banco.mjs'
const H = {}; let quadri = 0, bassi = 0, fermi = 0, bimbi = 0, no = 0
for (const seme of [1, 3]) {
  const b = paeseVivo({ h: 11.5, seme, hz: 30 }); b.passo(); b.eroe.set(300, 0, -1300); b.va(5)
  b.va(45, () => { for (const p of b.g.gente) { const c = p.corpo; if (p.rif.stato !== 'festa' || c.siede || p.m.bus || c.cade) continue; quadri++; c.posa.punto(H, 'Pelvis'); if ((H.y - c.y) / c.k < .62) { bassi++; if (Math.hypot(c.vx, c.vz) < .05) fermi++; if (p.rif.bambino) bimbi++ } } }); b.fine()
}
const di = (ok, t) => { if (!ok) no++; console.log((ok ? 'ok  ' : 'NO  ') + t) }
di(quadri > 20000, `gente in piedi guardata: ${quadri} quadri`)
di(fermi === 0, `nessuno resta accovacciato da fermo (${fermi} quadri)`)
di(bimbi < 60, `i bambini camminano dritti (${bimbi} quadri bassi)`)
di(bassi < 220, `bassi in tutto ${bassi} quadri: solo scendendo da un gradino alto`)
process.exit(no ? 1 : 0)
