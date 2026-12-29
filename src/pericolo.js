// Uno sparo, un botto, una lite: che cosa ne sa ognuno. Il rumore arriva dopo un istante, da una parte più o meno giusta e a una distanza che si può solo stimare;
// chi vede chi spara sa tutto, chi scopre che erano petardi si calma. Ognuno ci mette il suo tempo e sceglie per sé: fermarsi ad ascoltare, cercare con gli occhi,
// allontanarsi, scappare. La fuga vera resta di panico-piedi.js. SPENTO: finché nessuno chiama accendi() il gioco fa quello che faceva.
import { vivo } from './vivo.js'
import { gira, lim, percepisci, percetto, sale, vistaLibera } from './percezione.js'

export const PERICOLO = { attivo: false }
/** Metri, secondi e soglie da 0 a 1. */
export const PAURE = { sente: 330, suono: 340, vede: 45, ricorda: 6, ascolta: 0.09, allontana: 0.4, fugge: 0.74, muro: 40 }
const GRAVI = ['sparo', 'botto'], ALTRE = { rissa: 0.34, rapina: 0.55, lupi: 0.5 }, FATTI = [], fili = []; let conto = 0
const MONDI = new WeakMap(), STATI = new WeakMap(), O = percetto(), IO = { x: 0, y: 0, z: 0, giro: 0, testa: 0, vx: 0, vz: 0, assorto: 0 }, TU = { x: 0, y: 0, z: 0, vx: 0, vz: 0, rumore: 0 }
const caso = (n) => { const x = Math.sin(n * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x) }

/** Da qui in poi chi segue un copione e passa da prossimita.js reagisce a quello che percepisce; tutti gli altri come prima. */
export function accendi() {
  if (PERICOLO.attivo) return; PERICOLO.attivo = true
  const segna = (tipo) => (e) => { if (!Number.isFinite(e.x + e.z)) return; const perche = tipo === 'paura' ? e.perche ?? 'paura' : tipo; if (tipo === 'paura' && GRAVI.includes(perche) && FATTI.some((f) => f.tipo === perche && f.fresco && Math.hypot(f.x - e.x, f.z - e.z) < 8)) return // la paura che accompagna lo sparo è lo stesso fatto
    FATTI.push({ n: ++conto, tipo: perche, x: e.x, y: e.y, z: e.z, r: e.r ?? 60, da: e.da, fresco: true, forza: tipo === 'sparo' ? 1 : tipo === 'botto' ? 0.25 + 0.95 * lim(e.forza ?? 1, 0, 1) : GRAVI.includes(perche) ? 0.8 : ALTRE[perche] ?? 0.4, vicino: tipo === 'paura' && !GRAVI.includes(perche), petardo: tipo === 'botto' && (e.forza ?? 1) < 0.2 }); if (FATTI.length > 12) FATTI.shift() }
  for (const t of ['sparo', 'botto', 'paura']) fili.push(vivo.su(t, segna(t)))
}
export function spegni() { PERICOLO.attivo = false; for (const f of fili.splice(0)) f(); FATTI.length = 0 }

const mondo = (P) => MONDI.get(P) ?? MONDI.set(P, { visti: conto, mie: new WeakSet() }).get(P)
/** Chi passa da prossimita.js lo dice qui: solo loro sanno mostrare il dubbio. */
export function iscrivi(P, p, api) { const W = mondo(P); W.api = api; W.mie.add(p) }
export const desta = (p) => { const A = STATI.get(p); return !!A && (A.fase !== 'niente' || A.arrivi.length > 0) }
/** Questa persona la tratta questo modulo? Uno scontro addosso resta a panico-piedi.js. */
export const mio = (P, p, perche) => PERICOLO.attivo && perche !== 'scontro' && perche !== 'mezzo' && p.rif.stato === 'festa' && !p.ritorno && mondo(P).mie.has(p)
export const statoDi = (p) => STATI.get(p) ?? null
const nuovo = () => ({ paura: 0, massimo: 0, a: 0, d: 0, x: 0, z: 0, sbaglio: 1, visto: false, falso: false, tipo: '', colpi: 0, fase: 'niente', t: 0, quieto: 99, fermo: 0, cerca: 0, arrivi: [], E: null, guarda: 0, rivede: 0 })

/** A ogni fotogramma, da panico-piedi.js: porta i fatti nuovi a chi li può sentire. */
export function passo(P) {
  if (!PERICOLO.attivo) return; const W = mondo(P); if (W.visti === conto) return
  for (const f of FATTI) { if (f.n <= W.visti) continue; f.fresco = false
    for (const g of P.gruppi) { if (!g.pronto) continue; const e = g.inv.elements, x = e[0] * f.x + e[8] * f.z + e[12], z = e[2] * f.x + e[10] * f.z + e[14]; for (const p of g.gente) if (W.mie.has(p) && p.rif.stato !== 'via' && p.rif.stato !== 'giu') arriva(P, p, f, x, z) } }
  W.visti = conto
}
function arriva(P, p, f, x, z) {
  const c = p.corpo, d = Math.hypot(x - c.x, z - c.z); if (d > (f.vicino ? f.r : PAURE.sente)) return
  let A = STATI.get(p); if (!A) STATI.set(p, A = nuovo()); if (A.arrivi.length > 5) return
  A.arrivi.push({ f, x, z, d, t: P.t, fra: Math.min(1, d / PAURE.suono) + 0.09 + 0.16 * caso(p.seme + f.n * 0.37) })
}
const alto = (P, p, api) => (x, z) => api.alto(P, p, x, z)
/** Lo vede? Con la testa dov'è adesso. */
function scorge(P, p, api, x, z, y) {
  const c = p.corpo, d = Math.hypot(x - c.x, z - c.z); if (d > PAURE.vede) return false
  IO.x = c.x; IO.y = TU.y = c.y; if (y !== undefined) TU.y = y; IO.z = c.z; IO.giro = c.giro; IO.testa = api.voltata(p) + api.sguardo(p); TU.x = x; TU.z = z; percepisci(O, IO, TU, true)
  const campo = O.visto > 0 || d < 1; if (!campo) return false; const f = Math.abs(gira(O.angolo - IO.testa)); return f < 1.25 && Math.abs(TU.y - IO.y) < 2.2 && vistaLibera(c.x, c.z, x, z, alto(P, p, api))
}
/** Il rumore è arrivato all'orecchio: quanto forte, da che parte le sembra, quanta paura le fa. */
function sente(P, p, api, A, e) {
  const c = p.corpo, t = api.tratti(p), f = e.f, piccolo = t.eta === 'bambino', dx = e.x - c.x, dz = e.z - c.z, chiuso = e.d > 1 && !vistaLibera(c.x, c.z, c.x + dx * Math.min(1, PAURE.muro / e.d), c.z + dz * Math.min(1, PAURE.muro / e.d), alto(P, p, api))
  const forte = f.forza / (1 + (e.d / 85) ** 2) * (chiuso ? 0.72 : 1), sorte = caso(p.seme * 1.7 + f.n * 3.1), vede = scorge(P, p, api, e.x, e.z)
  const largo = vede ? 0.03 : 0.12 + 0.45 * lim(e.d / 130, 0, 1) + (chiuso ? 0.3 : 0), a = Math.atan2(dx, dz) + largo * (2 * sorte - 1), d = vede ? e.d : e.d * (0.65 + 0.75 * caso(p.seme * 2.3 + f.n))
  if (A.colpi && A.quieto < 12 && !vede && Math.abs(gira(a - A.a)) < 1) { A.a += 0.5 * gira(a - A.a); A.d += 0.5 * (d - A.d); A.sbaglio *= 0.7 } else { A.a = a; A.d = d; A.sbaglio = largo } // il secondo colpo dalla stessa parte aiuta a capire
  A.x = c.x + Math.sin(A.a) * A.d; A.z = c.z + Math.cos(A.a) * A.d; A.colpi++; A.tipo = f.tipo; A.E = { f, x: e.x, z: e.z, t: P.t, d: e.d }; A.quieto = 0; A.falso = false
  const pesa = forte * (0.5 + 0.5 * t.prudenza + (piccolo ? 0.15 : 0)) * (1 - 0.35 * t.assorto); A.paura = Math.min(1, A.paura * 0.95 + pesa); A.massimo = Math.max(A.massimo, A.paura)
  if (vede) if (f.petardo) scopre(A); else if (GRAVI.includes(f.tipo)) { A.visto = true; A.paura = Math.max(A.paura, 0.92) } else A.visto = true
  if (A.paura < PAURE.ascolta && A.fase === 'niente') return ''
  const prima = A.fase; if (!A.falso && (prima === 'niente' || prima === 'sollievo' || prima === 'ascolta')) { A.fase = 'gela'; A.t = 0; A.fermo = (0.12 + 0.75 * caso(p.seme * 5.1 + f.n)) * (0.5 + 0.6 * lim(A.paura * 1.4, 0, 1)); A.cerca = 0.9 + 1.7 * caso(p.seme * 7.7) }
  return pesa > 0.2 ? 'sussulto' : 'sente'
}
function scopre(A) { A.falso = true; A.paura = Math.min(A.paura, 0.12); if (A.fase !== 'sollievo') { A.fase = 'sollievo'; A.t = 0 } }

/**
 * Che cosa fa adesso p, da prossimita.js. api: { alto, tratti, voltata, sguardo }. tu: dove sei, nel suo gruppo.
 * Torna null se non c'è niente, se no lo stato, con `nuovo` = appena sentito qualcosa ('sussulto', 'sente') e `fugge` = è il momento di scappare.
 */
export function segue(P, p, api, dt, tu) {
  if (!PERICOLO.attivo) return null; const A = STATI.get(p); if (!A) return null; A.nuovo = ''; A.fugge = false
  for (let i = 0; i < A.arrivi.length; i++) { const e = A.arrivi[i]; if ((e.fra -= dt) <= 0) { A.arrivi.splice(i--, 1); A.nuovo = sente(P, p, api, A, e) || A.nuovo } }
  if (A.fase === 'niente') { if (A.paura > 0) { A.paura *= Math.exp(-dt / 8); if (A.paura < 0.004) A.paura = 0 } return null }
  const t = api.tratti(p), E = A.E; A.t += dt; A.quieto += dt
  // la calma torna piano, e più tardi a chi è prudente; chi ha ancora davanti chi ha sparato non si calma
  if (A.quieto > 2.2 + 3.5 * t.prudenza && !(A.visto && A.vede)) A.paura *= Math.exp(-dt / (6 + 9 * t.prudenza))
  // gli occhi: trovano chi ha sparato, o scoprono che non era niente
  if (E && !E.f.petardo && !(E.f.da === 'tu') && P.t - E.t > PAURE.ricorda) A.vede = false
  else if (E && !A.falso && (A.rivede -= dt) <= 0) { A.rivede = 0.14; const tuo = E.f.da === 'tu' && P.t - E.t < PAURE.ricorda, qui = tuo && tu ? scorge(P, p, api, tu.x, tu.z, tu.y) : E.f.petardo || E.f.vicino ? scorge(P, p, api, E.x, E.z) : false; A.vede = qui
    if (qui && !A.visto) { if (E.f.petardo) scopre(A); else { A.visto = true; A.scopre = true; if (!E.f.vicino) A.paura = Math.max(A.paura, 0.92) } } if (qui) { const x = tuo ? tu.x : E.x, z = tuo ? tu.z : E.z; A.x = x; A.z = z; A.a = Math.atan2(x - p.corpo.x, z - p.corpo.z); A.d = Math.hypot(x - p.corpo.x, z - p.corpo.z); A.sbaglio = 0.03 } }
  if (!A.visto || !A.vede) A.a = Math.atan2(A.x - p.corpo.x, A.z - p.corpo.z)
  A.massimo = Math.max(A.massimo, A.paura)
  if (A.paura > PAURE.fugge + 0.22 * caso(p.seme * 3.3) && A.fase !== 'sollievo' && A.t > A.fermo * (A.visto ? 0.75 : 1)) { A.fugge = true; return A }
  if (A.fase === 'gela' && A.t > A.fermo) passa(A, 'cerca')
  else if (A.fase === 'cerca' && A.t > A.cerca) passa(A, A.paura > PAURE.allontana ? 'allontana' : 'ascolta')
  else if (A.fase === 'ascolta' && A.paura > PAURE.allontana + 0.05) passa(A, 'allontana')
  else if (A.fase === 'allontana' && A.t > 2.5 && A.paura < PAURE.allontana - 0.08) passa(A, 'ascolta')
  else if (A.fase === 'ascolta' && A.t > 1.4 + 2.4 * t.prudenza && A.paura < 0.07 + 0.05 * (1 - t.prudenza)) passa(A, 'sollievo')
  else if (A.fase === 'sollievo' && A.t > 1.5) { finisce(A); return null }
  return A
}
function passa(A, fase) { A.fase = fase; A.t = 0 }
function finisce(A) { A.fase = 'niente'; A.visto = A.vede = A.falso = false; A.colpi = 0; A.massimo = 0; A.E = null; A.paura = Math.min(A.paura, 0.06) }
/** Scappa davvero: da dove le sembra che venga, non da dove viene. panico-piedi.js legge p.stima; se l'ha visto, segue il pericolo vero. */
export function lascia(p, A) { p.stima = A.visto ? null : { x: A.x, y: 1.5, z: A.z }; finisce(A); A.paura = 0; A.arrivi.length = 0 }
/** Vede scappare uno vicino: la paura si attacca, ma solo se lo vede. Chiamato ogni terzo di secondo circa. */
export function contagio(P, q, o) {
  const api = mondo(P).api; if (!api || !scorge(P, q, api, o.corpo.x, o.corpo.z)) return; let A = STATI.get(q); if (!A) STATI.set(q, A = nuovo()); const t = api.tratti(q), v = Math.hypot(o.corpo.vx || 0, o.corpo.vz || 0); A.paura = Math.min(1, A.paura + 0.16 + 0.22 * t.prudenza); A.quieto = 0
  if (A.fase === 'niente' || A.fase === 'sollievo') { A.a = v > 0.5 ? Math.atan2(-o.corpo.vx, -o.corpo.vz) : 0; A.d = 15; A.x = q.corpo.x + Math.sin(A.a) * 15; A.z = q.corpo.z + Math.cos(A.a) * 15; A.sbaglio = 0.6; A.tipo = 'fuga'; A.E = null; A.colpi = 1; A.fase = 'cerca'; A.t = 0; A.cerca = 0.4 + caso(q.seme) } // da dove scappa l'altro
}
export const quanto = (A) => sale(0.08, 0.8, A.paura)
