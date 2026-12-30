// Che cosa fa chi è seduto sull'autobus: il telefono, il finestrino, due chiacchiere col vicino, un pisolino. Ognuno cambia ogni tanto, per conto suo; chi chiacchiera cambia insieme al vicino.
// Lo usano bordo-autobus.js in partita e prove/autobus-gente.js nello studio.
import { AZIONI, B, liscio, vaga } from './movimenti.js'
const TURNO = 34, TASCA = 0.8, SEDILE = { fa: 'dorme', bicchiere: -1, tavolo: 0.545, quota: 0.45 } // «dorme» è l'unica posa che non parla né beve da sola: il resto lo si riscrive qui
/** I modi di dormire: contro il vetro, a braccia conserte col mento sul petto, a bocca aperta. Gradi; `cala` = quanto cede la testa. */
const SONNI = [{ sx: 6, sz: 9, tx: 17, tz: 24, ty: 12, cala: 7, bocca: 0.06, mani: 0.07 }, { sx: 9, sz: 4, tx: 30, tz: 9, ty: 4, cala: 9, bocca: 0.02, conserte: true }, { sx: 5, sz: 7, tx: -4, tz: 19, ty: 7, cala: 6, bocca: 0.30, mani: 0.16 }]
const caso = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }
const chiave = (p) => p.seme % 997

/** Chi è seduto accanto a chi: solo coppie che si scelgono a vicenda. `L` = [{ p, x, z }]. */
export function vicini(L) {
  const di = L.map((a, i) => { let m = 1.05, k = -1; L.forEach((b, j) => { const d = Math.hypot(a.x - b.x, a.z - b.z); if (j !== i && d < m) { m = d; k = j } }); return k })
  return L.map((a, i) => (di[i] >= 0 && di[di[i]] === i ? L[di[i]].p : null))
}
/** Il passatempo di adesso: { fa, u secondi da quando ha cominciato, manca, turno }. */
export function scegli(p, t, amico) {
  const bimbo = !!p.spec?.forma?.bambino, giro = (seme) => { const o = t + seme * 7.3, n = Math.floor(o / TURNO); return { n, u: o - n * TURNO, manca: (n + 1) * TURNO - o } }
  if (amico) { const s = chiave(p) + chiave(amico), g = giro(s); if (caso(s * 1.3 + g.n * 5.7) < 0.6) return { fa: 'parla', ...g, turno: (Math.floor(g.u / 4.2) + (chiave(p) < chiave(amico) ? 0 : 1)) % 2 } }
  const g = giro(chiave(p)), r = caso(chiave(p) * 2.1 + g.n * 3.9); return { fa: bimbo ? 'finestrino' : r < 0.45 ? 'telefono' : r < 0.85 ? 'finestrino' : 'dorme', ...g }
}
/** Il telefono in mano: si prende dalla vasca delle cose la prima volta che serve. */
function telefono(p, cose, fuori) {
  let q = p.telBus; if (!q && fuori) { const h = cose?.prendi('telefono'); if (!h) return false; q = p.telBus = { h, lato: 'R', tipo: 'telefono' }; p.cose.push(q) }
  if (q && !q.sfusa && !!q.via === fuori) { q.via = !fuori; if (q.via) cose.nascondi(q.h) } return !!q && !q.sfusa
}
/** Si alza o se ne va: il telefono torna in tasca e il posto nella vasca è di nuovo libero. */
export function riponi(p, cose) { const q = p.telBus; if (!q) return; p.telBus = null; if (q.sfusa) return; const i = p.cose.indexOf(q); if (i >= 0) { p.cose.splice(i, 1); cose.lascia(q.h) } }

/** Una buca ogni tanto, la stessa per tutti: la molla del corpo dà il sussulto. Chi dorme è molle e ciondola di più; ai colpi forti socchiude gli occhi. */
function buca(p, t, dorme, lato) {
  const n = Math.floor(t / 6.5), q = t - (n + 0.6 * caso(n * 9.1)) * 6.5; if (q < 0 || q > 0.3 || p.buca === n) return; p.buca = n
  const V = p.corpo.V, f = 0.5 + 0.9 * caso(n * 3.7), k = f * (dorme ? 1 : 0.35); V[B.tx] += 150 * k; V[B.tz] -= lato * 90 * k; V[B.sx] += 28 * k; V[B.spL] += 70 * k; V[B.spR] += 70 * k; V[B.by] -= 0.22 * k; if (dorme && f > 1.05) p.desto = t + 0.9
}
/** Un fotogramma da seduto. `v` = la velocità dell'autobus. `lato` = da che parte è il finestrino (+1 sinistra), `amico` = chi gli siede accanto, `cose` = la vasca degli oggetti. */
export function passatempo(p, { t, lato, amico = null, cose = null, fa: solo = null, v = 0 }) {
  const c = p.corpo, s = chiave(p), S = solo ? { fa: solo, u: 9, manca: 9, turno: Math.floor(t / 4.2) % 2 } : scegli(p, t, amico); AZIONI.siede(c, p.t, SEDILE); c.panca = null; if (v > 3) buca(p, t, S.fa === 'dorme', lato)
  const T = c.T, k = c.k, tav = SEDILE.tavolo / k, respiro = Math.sin(t * 1.5 + s); const sottile = p.sottile ??= p.spec?.capi?.some((q) => q.n === 'giacca' || q.n === 'piumino') ? 0 : 1, grosso = Math.max(0, p.spec?.forma?.robusto ?? 0); T[B.brx] -= 9 + 3.5 * sottile - 3 * grosso; T[B.bz] -= 0.022 * sottile; /* la schiena sullo schienale: col maglione ci arriva più indietro che con la giacca (strumenti/anteprima-sedili.mjs) */ T[B.sx] = 7 + 0.8 * respiro; T[B.sz] = 1.5 * vaga(t * 0.1, s); T[B.tx] = 4; T[B.ty] = 5 * vaga(t * 0.17, s); T[B.tz] = 0; T[B.spL] = T[B.spR] = 0; T[B.occhi] = 0; T[B.bocca] = 0; T[B.sorriso] = 0.12
  const unite = s % 3 !== 0; for (const j of [0, 1]) { const w = j ? -1 : 1; c.mano(j, w * (unite ? 0.05 : 0.13), tav + (unite ? 0.05 + j * 0.02 : 0.035), unite ? 0.25 : 0.33, 1); c.palmo(j, -w * 0.5, -0.1, 0.8, 0, -1, 0); c.dita(j, 0.35, 0.3); c.gomito(j, w * 0.6, -0.5, -0.5) }
  const guarda = (di, su, quanto) => { const g = c.giro + di; c.guarda(c.x + Math.sin(g) * 6, c.y + su * k, c.z + Math.cos(g) * 6, quanto) }
  if (S.fa === 'telefono') { // dalla tasca, su davanti al petto, il pollice che scorre; alla fine torna in tasca
    const su = liscio(TASCA, TASCA + 0.7, S.u) * liscio(TASCA, TASCA + 0.7, S.manca), c1 = telefono(p, cose, S.u > TASCA && S.manca > TASCA)
    c.mano(1, -0.19 + 0.12 * su, tav + 0.06 + 0.26 * su, 0.14 + 0.18 * su, 1); c.palmo(1, 0.15 + 0.35 * su, -0.3 + 0.95 * su, 0.8 - 0.35 * su, 0.5 - 0.4 * su, -0.4 + 0.9 * su, -0.8 * su); c.dita(1, 0.5, c1 ? 0.35 + 0.18 * Math.max(0, Math.sin(t * 2.3 + s)) * (vaga(t * 0.3, s) > 0 ? 1 : 0) : 0.3); c.gomito(1, -0.7, -0.8, -0.2)
    T[B.tx] += 20 * su; T[B.ty] = -4 * su; T[B.gy] = 9 * su; T[B.sx] += 3 * su; if (vaga(t * 0.12, s + 3) > 0.45) T[B.sorriso] = 0.55
  } else { telefono(p, cose, false)
    if (S.fa === 'dorme') { // il bacino scivola avanti, la schiena resta sullo schienale e si incurva: il viso non deve arrivare alla maniglia del posto davanti
      const D = SONNI[Math.floor(caso(s * 4.7) * SONNI.length)], g = liscio(0, 5, S.u) * liscio(0, 1.2, S.manca), r = caso(s * 8.3), giro = 10 + 5 * r, w = (t + s * 3.1) % giro, cala = liscio(0, giro - 1.2, w) * liscio(0, 0.7, giro - w), m = (a, b) => a + (b - a) * g // la testa cala piano, poi un colpetto la riporta su
      T[B.bz] += 0.055 * g; T[B.by] -= 0.010 * g; T[B.brx] -= (9 + 3 * r + 2.5 * sottile - 2 * grosso) * g; T[B.largo] += 0.03 * g; T[B.sx] = m(7, D.sx + 1.4 * respiro); T[B.sz] = m(T[B.sz], -lato * D.sz * (0.85 + 0.3 * r)); T[B.sy] += lato * 4 * g
      T[B.tx] = m(4, D.tx + D.cala * cala); T[B.ty] = m(T[B.ty], lato * D.ty); T[B.tz] = m(0, -lato * (D.tz + 7 * cala) * (0.85 + 0.3 * r)); T[B.spL] = T[B.spR] = -(9 + 1.5 * respiro) * g; T[B.sorriso] = 0.12 * (1 - g); T[B.bocca] = D.bocca * g * (0.8 + 0.2 * respiro); T[B.occhi] = 1.15 * g * (1 - 0.6 * (p.desto > t ? 1 : 0))
      for (const j of [0, 1]) { const v = j ? -1 : 1; if (D.conserte) { c.mano(j, m(v * 0.05, -v * 0.13), m(tav + 0.05, tav + 0.19 + j * 0.035), m(0.25, 0.17 + j * 0.03), 1); c.palmo(j, -v * 0.6, 0, 0.2, -v * 0.1, -0.2, -1); c.dita(j, 0.5, 0.3); c.gomito(j, v * 0.7, -0.7, 0.1) } else { c.mano(j, m(v * 0.05, v * D.mani), tav + 0.02, m(0.25, 0.30 + 0.04 * j), 1); c.palmo(j, -v * 0.3, 0.1, 0.9, v * 0.5 * g, -1 + 0.4 * g, 0); c.dita(j, 0.55, 0.45); c.gomito(j, v * 0.7, -0.7, -0.3) } }
    }
    else if (S.fa === 'parla' && (amico || solo)) { // si parla a turno: chi parla muove una mano, chi ascolta annuisce
      const dove = amico ? Math.atan2(amico.corpo.x - c.x, amico.corpo.z - c.z) : c.giro - lato * 1.2, d = Math.atan2(Math.sin(dove - c.giro), Math.cos(dove - c.giro)), di = Math.max(-1.25, Math.min(1.25, d)), gira = liscio(0, 0.8, S.u) * liscio(0, 0.8, S.manca); T[B.sy] += di * 14 * gira; guarda(di, 1.24, (0.75 + 0.2 * vaga(t * 0.23, s)) * gira); T[B.sorriso] = 0.35 + 0.3 * vaga(t * 0.2, s)
      if (S.turno === 0) { T[B.bocca] = gira * Math.max(0, 0.16 + 0.17 * Math.sin(t * 11) + 0.12 * Math.sin(t * 6.7 + s)); const h = Math.max(0, vaga(t * 0.7, s)), j = di > 0 ? 0 : 1, w = j ? -1 : 1; c.mano(j, w * 0.2, tav + 0.07 + 0.2 * h * gira, 0.33, 1); c.palmo(j, -w * 0.2, 0.3 * h, 0.9, -w * 0.5, -0.7 + 1.2 * h * gira, 0) } else T[B.tx] += 5 * Math.max(0, Math.sin(t * 3.1)) * (vaga(t * 0.4, s) > 0.2 ? 1 : 0)
    } else { // fuori scorre la valle: si segue qualcosa con lo sguardo, poi si torna a guardare avanti
      const w = vaga(t * 0.13, s), g = liscio(-0.5, 0.1, w); guarda(lato * (0.95 + 0.3 * vaga(t * 0.31, s + 5)) * g, 1.22 + 0.5 * vaga(t * 0.19, s), 0.85); T[B.sy] += lato * 7 * g }
  }
}
