// Come sta il corpo sulla tavola: di fianco, ginocchia sopra le punte, testa che guarda dove si va. E poi il piede che spinge
// sul piano, i salti, le prese, le cadute coi piedi legati e il rialzarsi dalla neve, seduti o in ginocchio.
// Tutto è scritto per chi ha il petto a destra (F = +1) e la punta avanti (−z); per l'altro verso si specchia.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { BRACCIA } from './sciatore.js'
import { POLSO } from './mani-addosso.js'
import { DURATA } from './caduta.js'
import { piuForte } from './trick-leva.js'
import { botta, CorpoTavola, gomitoPiano } from './volo-corpo.js'
import { accompagnaPresa, guidaPresa, presaLamina } from './presa-tavola.js'
import { guidaGinocchia } from './gambe-tavola.js'
import { acciacchi, cadutaTavola } from './tavola-cade.js'
import { dove, fondi, fotografa } from './attacco.js'
import { faccia } from './tavola.js'
import { lanciaTavola } from './lancio-pista.js'
import { INDIETRO, PASSO, Tavola, giroPiede } from './tavola-3d.js'

const R = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), COSCIA = 0.44, TIBIA = 0.43, SUOLA = 0.13, TALLONE = 0.055
const dolce = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, tra = (a, b, k) => a + (b - a) * k
const mischia = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), unito = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l) }
const finte = (B) => !B || Object.keys(BRACCIA).every((k) => BRACCIA[k].every((q, i) => Math.abs(q - B[k][i]) < 1e-3))
const TESTA = 1 // quanto la testa resta sul bersaglio mentre il busto gira
const Y = V(0, 1, 0), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion()

const sfumaF = (a, b, k) => { const o = {}; for (const n of ['a', 'su', 'fr', 'c', 't', 'te']) o[n] = mischia(a[n], b[n], k); for (const n of ['m', 'g', 'gi']) o[n] = a[n].map((v, i) => mischia(v, b[n][i], k)); return o }

/** Le prese: quale mano (0 avanti, 1 dietro), dove sulla tavola [verso le punte, lungo la tavola], e come si mette il corpo.
    gomito: da che parte punta il gomito. lungo: quanto deve distare la spalla dal polso, se non basta quella di serie. sta: dove sta il bacino rispetto alla tavola [punte, su, coda], il verso del busto e del petto: nel METHOD le cosce scendono e la tavola sale dietro la schiena.
    libera: dove va l'altra mano, dal petto [punte dei piedi, su, dalla sua parte]: distesa fa da bilanciere, piegata finiva dietro la testa. alza: gradi in più di sguardo, per vedere dove si va.
    t: assetto della tavola; dietro: metri verso i talloni; basso: quota minima del bacino; chino: busto in partenza; busto: quanto si china per arrivarci. */
export const PRESE = {
  indy: { mano: 1, p: [0.13, 0.03], piega: 102, t: [6, 0, 10] }, melon: { mano: 0, p: [-0.13, -0.04], piega: 104, t: [-3, 0, -36], siede: 0.22, busto: 0.6, basso: 0.27, chino: 30, libera: [0, 0.24, 0.76], alza: 14 },
  method: { mano: 0, p: [-0.13, -0.06], piega: 74, t: [0, -10, -69], inarca: 1, busto: 1.4, basso: 0.18, chino: -14, dietro: 0, lungo: 0.5, gomito: [-0.8, -0.15, -0.5], sta: { a: [0.35, 0.46, 0], su: [-0.48, 0.8, -0.4], fr: [1, 0.4, -0.3] } }, nose: { mano: 0, p: [0.02, -0.7], piega: 90, t: [26, 0, 0], stende: 1 }, tail: { mano: 1, p: [0.02, 0.7], piega: 90, t: [-26, 0, 0], stende: 0 },
}

export class Posa {
  constructor(tu) { this.tu = tu; this.T = new Tavola(tu); this.volo = new CorpoTavola(); this.testa = -62; this.apre = 24; this.F = 1; this.salti = 0; this.o = {} }

  /** Da chiamare al posto di tu.applica: p è la solita posa, d la discesa (o null: fermo, in seggiovia). */
  applica(p, d, dt = 0, extra = {}) {
    const F = d ? faccia(d) : extra.guardia === 'goofy' ? -1 : 1
    if (F !== this.F) { this.F = F; this.testa *= -1; this.apre *= -1 } // in switch cambia solo dove guardi: il corpo resta dov'è
    let f = d?.caduta ? this.caduta(p, d, F) : extra.cammina ? this.cammina(p, extra) : extra.seduto !== undefined ? this.seggiola(p, extra) : this.assetto(p, d, dt, F, extra)
    if (extra.seduto !== undefined) { this.prima = f; this.tPrima = 0 } else if (this.prima) { // dalla seggiola o dai passi alla scivolata, senza scatti: intanto il piede entra nell'attacco
      const k = dolce(0, 0.7, this.tPrima += dt), v = this.prima; if (k >= 1 || d?.caduta) this.prima = null
      else { const l = (a, b) => (a && (!b || a.w * (1 - k) > b.w) ? { ...a, w: a.w * (1 - k) } : b); f = { ...f, ...sfumaF(v, f, k), libero: l(v.libero, f.libero), avanti: l(v.avanti, null), diritto: k < 0.5 && v.diritto } }
    }
    if (this.ultima) { const { W, t } = this.ultima; this.ultima = null; if (W && !d?.caduta && this.scena.t - t < 0.2) this.fuso = { W, t, s: 0.45 } } // appena agganciata: si riparte da lì
    this.metti(p, f, F, d, dt)
  }

  /** In piedi sulla tavola. */
  assetto(p, d, dt, F, { monte = 0 } = {}) {
    const vivo = dt > 0 && d && !d.caduta && !d.mezzo, R1 = vivo ? this.volo.R.passo(d, d.trick, p, dt) : null, gira = R1 && R1.k > 0 ? R1 : null // il ritmo del salto: volo-corpo.js
    const k = (v) => 1 - Math.exp(-dt * v), aria = d?.aria ? dolce(0.05, 0.3, d.aria) : 0, spinge = d?.piedeFuori ?? 0, tr = d?.trav ?? 0, v = d?.v ?? 0
    const e = limita((d?.spigolo ?? p.spigolo) * F, -58, 58) * (1 - aria), lean = limita((d?.piega ?? 0) * F * 0.85 + e * 0.14 + monte * F, -52, 52) * (1 - aria), punte = dolce(0, 30, e), tall = dolce(0, 30, -e)
    // Allo stacco il comando di carica torna a zero in un fotogramma.
    // Rilascia solo il carico della coda, senza filtrare la posa in ingresso.
    const volo = d?.aria || 0
    if (!volo) this.coda = limita(d?.carica ?? 0, 0, 1)
    const carica = (this.coda ?? 0) * (1 - dolce(0, 0.20, volo))
    const raccolta = p.raccolta ?? 0, sua = d?.trick?.libera ? piuForte(d.trick.figure) : null, trick = sua ? d.trick : d?.trick?.fatto && !d.trick.libera && d.trick.t.presa ? d.trick : null, chiesta = sua ? sua.t.presa : trick?.t.presa, w0 = trick ? (sua ? dolce(0.5, 1, sua.k) : dolce(0.0, 0.28, trick.aria - (trick.presaT ?? 0.02))) * (trick.giu ? Math.max(0, 1 - trick.giu / 0.18) : 1) * dolce(0, 0.32, p.tocca ?? 1) : 0
    const w = !trick && !vivo ? 0 : vivo ? this.volo.afferra(chiesta, trick && !trick.giu && (p.tocca ?? 1) > 0.28 && d.aria ? (sua ? +(sua.k > 0.3 && (trick.fatto && trick.t === sua.t)) : 1) : 0, dt) : w0, nomePresa = vivo ? this.volo.quale : chiesta, presa = w > 0 || trick ? PRESE[nomePresa] ?? null : null, tiro = presa && trick?.presaT !== undefined ? dolce(0.15, 0.7, (d.trick?.aria ?? 0) - trick.presaT) * w : 0 // tiro: la presa tenuta si tira ancora
    // Anima riconosce i salti lunghi dopo 50 ms. Accompagna il solo
    // contributo automatico di distensione mentre la tavola si stacca.
    const scatto = p.dondolo && volo > 0.05 ? dolce(0.35, 0.75, volo + (p.tocca ?? 0)) * (1 - dolce(0.06, 0.26, volo)) * (1 - 0.50 * dolce(0.05, 0.19, volo)) : 0
    const scende = gira && !volo ? gira.forza * 21 * botta(gira.dopo, 0.12) : 0
    let piega = limita(p.piega + scende + (gira ? 12 * gira.gira * gira.pieno + 6 * gira.pop : 0) + 26 * scatto * (1 - (p.uovo ?? 0)) + 6 + 10 * tall + 14 * carica + 24 * raccolta, 12, 112); piega = tra(piega, presa?.piega ?? 0, w); piega = tra(piega, 30, spinge)
    const tib = (4 + piega * 0.34) * R, cos = piega * R - tib, dritte = TIBIA * Math.cos(tib) + COSCIA * Math.cos(cos), h = Math.sqrt(Math.max(0.09, dritte * dritte - (PASSO * 0.62) ** 2)), dietro = -TIBIA * Math.sin(tib) + COSCIA * Math.sin(cos)
    // la tavola: sulla lamina si alza dall'altra parte; per l'ollie la coda si carica; in volo ci si gioca
    const sl = Math.sin(Math.abs(e) * R), su = sl * this.T.larga - 0.005 * Math.min(1, sl / 0.3), SOPRA = this.T.sopra, // la lamina incide mezzo centimetro
      pop = volo ? dolce(0, 0.12, volo) * (1 - dolce(0.12, 0.3, volo)) * dolce(0, 0.20, p.tocca ?? 1) : 0, tira = 0.2 * raccolta * (1 - w) + 0.16 * w
    const t = [10 * pop - 8 * raccolta * (1 - w), 0, -e]; if (w) for (let i = 0; i < 3; i++) t[i] = tra(t[i], presa.t[i] * (0.8 + 0.3 * tiro), w)
    const G = gira, spalle = G ? limita(G.guida, -1, 1) : 0, sotto = G ? G.barcolla : 0, verso = G?.verso ?? 1, piatta = d?.nollie ? -1 : 1
    if (G) { t[0] += piatta * (6 * G.pop * dolce(0, 0.05, G.aria) - 4 * G.grande * dolce(0.16, 0.4, G.aria) * (1 - G.cerca) * (1 - w)) + piatta * 3 * G.carica; t[1] += 20 * F * spalle; t[2] += 7 * sotto * Math.sin(G.dopo * 7) * F } // la tavola resta indietro sulle spalle e poi le riprende
    const c = [-(presa?.dietro ?? 0) * w, su + tira, 0]
    // il bacino: sopra la tavola, verso le punte o seduto indietro; la caviglia sta un po' dietro il centro del piede
    const L = lean * R, sx = -TALLONE + 0.07 * punte - dietro * (0.62 + 0.3 * tall) - 0.02, avanti = -0.03 - 0.1 * carica * -1 + 0.05 * tr * 0 - 0.05 * dolce(6, 20, v) + 0.1 * (d?.fresca ?? 0) * dolce(2, 8, v) // in fresca il peso sta sul piede dietro
    const alto = SUOLA + SOPRA - 0.02 + h * (1 - 0.0 * w) + tira * 0.35
    const a = [sx * Math.cos(L) + alto * Math.sin(L), alto * Math.cos(L) - sx * Math.sin(L), avanti - 0.1 * spinge]
    // busto: piegato verso le punte, resta più dritto delle gambe; le spalle si aprono verso valle
    const vx = (p.vita?.x ?? 0) * F, fa = limita(tra((((p.bustoAvanti ?? 26) + 8 * scatto) * 0.62 + 6 + 17 * tall - 7 * punte + 10 * raccolta) - 10 * vx, presa?.chino ?? 46, w), -14, 78) * R, ps = L * 0.52 + fa
    const vuole = tra(limita(24 - (p.giroSpalle ?? 0) * F * 0.9 + 16 * (d?.raccolto ?? 0) + 30 * tr * 0, -40, 66), 50, spinge); this.apre += (vuole - this.apre) * (dt ? k(9) : 1); const ap = this.apre * R
    const busto = unito([Math.sin(ps), Math.cos(ps), -0.07 - 0.1 * dolce(5, 18, v) * (1 - aria) + 0.16 * carica]), fr = [Math.cos(ap), -Math.sin(ps) * 0.6, -Math.sin(ap)]
    const guarda = -(90 - this.apre) * 0.86; this.testa += (limita(guarda - (p.testaG ?? 0) * 0.4 * F, -78, 60) - this.testa) * (dt ? k(7) : 1)
    let te1 = this.testa; if (G) { // spalle e testa partono prima della tavola; all'atterraggio il busto cede dopo le ginocchia
      const q = -F * 34 * spalle * R, c1 = Math.cos(q), s1 = Math.sin(q), z = fr[2], x = fr[0]; fr[0] = x * c1 + z * s1; fr[2] = z * c1 - x * s1; te1 = limita(te1 + F * 30 * limita(G.w / 4, -1, 1) * (1 - G.cerca), -80, 74)
      const b = 0.3 * G.forza * botta(G.dopo, 0.2) * (volo ? 0 : 1), l = 0.2 * sotto * Math.cos(G.dopo * 5.3) * verso; busto[0] += b; busto[2] += l; const n = Math.hypot(...busto); for (let i = 0; i < 3; i++) busto[i] /= n
      a[2] += piatta * (0.1 * G.carica - 0.05 * G.pop) + l * 0.4
    }
    // braccia: larghe e basse, quella davanti indica la strada; se le tue le muovi tu, comandi tu
    const petto = [a[0] + busto[0] * 0.47, a[1] + busto[1] * 0.47, a[2] + busto[2] * 0.47], B = p.braccia, mie = !finte(B) && !p.assetto, sole = mie && !p.mischia /* le tue comandano; con la stanchezza si mescolano a quelle di serie */, mu = Math.sin((p.tempo ?? 0) * 7) * aria, vel = dolce(4, 16, v)
    let m = [[petto[0] + 0.16 - 0.1 * punte + 0.1 * tall, petto[1] - 0.24 + 0.1 * vel + 0.22 * aria + 0.1 * mu, petto[2] - 0.47], [petto[0] + 0.05 + 0.16 * tall - 0.06 * punte, petto[1] - 0.25 + 0.06 * vel + 0.26 * aria - 0.1 * mu, petto[2] + 0.46]]
    if (p.uovo) { const u = p.uovo; m = [mischia(m[0], [petto[0] + 0.22, petto[1] - 0.3, petto[2] - 0.34], u), mischia(m[1], [petto[0] - 0.24, petto[1] - 0.22, petto[2] + 0.28], u)] }
    const E = p.vita && !sole && !w ? p.vita : null, q = E ? E.quieto * (1 - spinge) : 0; if (E) { // le braccia sono il bilanciere: una scende dove cadi, l'altra sale; da fermi pendono morbide
      const x = E.x * F * (1 - (p.uovo ?? 0)), z = E.z; m[0][0] -= 0.2 * x; m[1][0] -= 0.26 * x; m[0][1] += 0.16 * Math.abs(x) + 0.1 * z; m[1][1] += 0.24 * Math.abs(x) - 0.12 * z; m[0][2] -= 0.1 * Math.abs(x); m[1][2] += 0.12 * Math.abs(x) - 0.12 * z; m[0][0] += 0.12 * E.g * F; m[1][0] -= 0.14 * E.g * F
      if (q > 0) { const o = Math.sin(E.t * 1.7) * 0.012 * q; m[0] = mischia(m[0], [petto[0] + 0.1, petto[1] - 0.46 + o, petto[2] - 0.33], q * 0.85); m[1] = mischia(m[1], [petto[0] + 0.06, petto[1] - 0.47 - o, petto[2] + 0.33], q * 0.85) }
    }
    if (G && !sole) for (const [i, z] of [[0, -1], [1, 1]]) { // caricarsi, slanciarsi, aprirsi, cercare la neve, riprendersi: in metri dal petto
      const o = Math.sin(G.t * 2.9 + G.stile.fase + i * 2) * 0.045 * G.stile.ampio, M = (q, k) => { if (k > 0) m[i] = mischia(m[i], q.map((v, j) => petto[j] + v), k) }
      M(i ? [-0.12, -0.36, 0.34] : [0.16, -0.3, -0.36], G.carica * 0.9); M([0.14, i ? -0.04 : 0.06, z * 0.58], G.pop * 0.9); M([0.14 + 0.05 * i, -0.12 + o + 0.05 * z * G.stile.lato, z * 0.6], G.pieno * 0.9); M([0.24, -0.2, z * 0.54], G.cerca * 0.9)
      const s = G.gira * G.pieno; M([0.3, -0.24, z * 0.36], s * 0.75); m[i][0] += -F * spalle * z * 0.14
      if (!volo) { const f = G.forza, giu = botta(G.dopo, 0.2), su = botta(G.dopo - 0.18, 0.24); m[i][1] += f * (0.17 * su - 0.1 * giu); m[i][0] += 0.07 * f * su; if (sotto > 0.03) { const q = G.dopo * 8.5 + i * 2.2; M([0.14 + 0.2 * Math.cos(q), 0.04 + 0.24 * Math.sin(q), z * 0.45], sotto) } }
    }
    const g = [[-0.25, -0.5, -0.5], [-0.3, -0.5, 0.5]], gi = [[1, 0.12, -0.42 - 0.2 * tall], [1, 0.12, 0.42 - 0.35 * punte]]
    const f = { a, su: busto, fr, m, g, c, t, te: [(p.testaS ?? 0) * 0.5 - fa / R * 0.42 + 4 - (presa?.alza ?? 0) * w, te1], gi, curva: Math.tan(Math.min(1, Math.abs(e) * R)) * (1 - tr) + 0, galla: (d?.fresca ?? 0) * dolce(1, 7, v) * (1 - aria), scarico: d?.aria ? dolce(0, 0.12, d.aria) : 0, carica: d?.nollie ? 0 : carica + pop * 0.7, punta: d?.nollie ? carica + pop * 0.7 : 0, w, presa, mie, sole }
    if (spinge > 0) this.spinta(f, d, spinge)
    if (d?.male) acciacchi(f, d, F)
    if (vivo) { this.volo.attrezzo(f, dt); f.molle = true }
    return f
  }

  /** Sul piano: il piede dietro si sgancia, spinge sulla neve dalla parte delle punte e torna avanti. */
  spinta(f, d, w) {
    const u = d.passata ?? 0, terra = u < 0.5, q = terra ? u * 2 : (u - 0.5) * 2, z = terra ? tra(-0.02, 0.56, q) : tra(0.56, -0.02, dolce(0, 1, q)), y = terra ? 0 : 0.13 * Math.sin(Math.PI * q)
    f.libero = { w, p: [0.285, y, z], giro: -38, alza: terra ? 0.5 * dolce(0.6, 1, q) : 0.5 * (1 - q) }
    f.a = [tra(f.a[0], 0.02, w), f.a[1] + 0.02 * w * Math.sin(u * 12.566), f.a[2] - 0.03 * w]; f.gi[1] = mischia(f.gi[1], [0.55, 0.1, -1], w); f.gi[0] = mischia(f.gi[0], [0.9, 0.1, -0.7], w)
    const s = Math.sin(u * 6.283) * 0.13 * w; f.m[0][2] += s; f.m[1][2] += s
  }

  /** In seggiovia: un piede solo legato, la tavola pende dal piede avanti e l'altro le sta accanto; `alzato` 0 seduti, 1 in piedi. In cabina la tavola sta fuori, nel portasci, e i piedi sono liberi.
      Le quote sono quelle del sedile (veicoli.js, PROFILO_SEDILE): le controlla prove/sedile.mjs. */
  seggiola(p, { seduto, passo = 0, cabina = false }) {
    const s = seduto, y = cabina ? 0.6 : 0.625, z = cabina ? 0.304 : 0.04, l = this.F
    const f = { a: [0, tra(0.96, y, s), tra(0, z, s)], su: unito([0, 1, tra(-0.12, 0.09, s)]), fr: [tra(0.5, 0, s), 0, -1], m: [[-0.2, tra(0.95, y + 0.18, s), tra(-0.25, z - 0.225, s)], [0.2, tra(0.95, y + 0.18, s), tra(-0.2, z - 0.225, s)]], g: [[-1, -0.4, 0.4], [1, -0.4, 0.4]], c: [0.02, 0, tra(0.12, -0.08, s)], t: [0, tra(0, 16, s), 0], te: [0, tra(-20, 0, s)], gi: [[tra(0.1, -0.12, s), 0.45, -1], [tra(0.25, 0.12, s), 0.45, -1]] }
    f.diritto = true; f.libero = { w: 1, p: [tra(0.24, 0.15, s), tra(0, 0.03, s), tra(0.05 + 0.3 * passo, -0.33, s)], giro: -12, alza: 0 }
    if (cabina) { f.c = [1.37 * l, 0.13 + this.T.F.dietro, 0.34]; f.t = [90, 90 * l, -4 * l]; f.avanti = { w: 1, p: [-0.11, 0, tra(0, -0.06, s)], giro: 6, alza: 0 }; Object.assign(f.libero, { p: [0.11, 0, tra(0, -0.1, s)], giro: -6 }) }
    return f
  }

  /** A piedi con gli scarponi morbidi: la tavola sotto il braccio, dalla parte del piede dietro. `posa` 0..1: la si mette a terra. */
  cammina(p, e) {
    const { k, fase, posa } = e.cammina, w = 1 - posa, P = [0, 1].map((i) => Math.sin(fase + i * Math.PI) * 0.3 * w), su = [0, 1].map((i) => Math.max(0, Math.cos(fase + i * Math.PI)) * 0.13 * w), rimb = 0.022 * Math.cos(fase * 2) * w
    const f = { a: [0.012 * Math.sin(fase) * w, tra(0.94, 0.8, dolce(0, 0.5, posa) * dolce(1, 0.6, posa)) + rimb, 0.02], su: unito([0.05 * w, 1, -0.08 - 0.42 * posa]), fr: unito([0.1 * Math.sin(fase) * w, 0, -1]), m: [[-0.27 - 0.03 * posa, tra(0.86, 0.72, posa), -0.06 + 0.8 * P[1]], [0.36, tra(0.82, 0.5, posa), -0.05 - 0.2 * posa]], g: [[-0.5, -0.3, 0.8], [0.6, 0.1, 0.8]],
      c: [tra(0.27, 0, posa), tra(0.98, 0, posa) + rimb, tra(-0.06, 0, posa)], t: [tra(-5, 0, posa), 0, tra(-93, 0, posa)], te: [6 + 22 * posa, 0], gi: [[-0.12, 0.3, -1], [0.12, 0.3, -1]], diritto: true, curva: 0, galla: 0, carica: 0, w: 0 }
    f.avanti = { w: 1, p: [-0.12, su[0], -P[0]], giro: 6, alza: 1.4 * su[0] }; f.libero = { w: 1, p: [0.13, su[1], -P[1]], giro: -6, alza: 1.4 * su[1] }
    if (k >= 1) return f
    const vai = (a, b) => ({ w: 1, p: mischia(a.p, b.p, k), giro: tra(a.giro, b.giro, k), alza: b.alza * k }), s = this.seggiola(p, e), o = { ...f, ...sfumaF(s, f, k), avanti: vai(s.avanti ?? f.avanti, f.avanti), libero: vai(s.libero, f.libero) }; return o
  }

  /** A terra coi piedi legati. Si scivola, la tavola finisce di traverso, ci si rialza e si riparte. */
  caduta(p, d, F) {
    const t = d.caduta.t, f = cadutaTavola(d.caduta, F)
    const k = dolce(0, 0.14, t) * (1 - dolce(DURATA - 0.42, DURATA, t)); if (k >= 0.999) return f
    const in_ = this.assetto(p, { ...d, caduta: null, spigolo: d.spigolo, aria: 0, trick: null, v: 0 }, 0, F), o = sfumaF(in_, f, k); o.gira = f.gira; return o
  }

  /** Dal prossimo fotogramma si riparte dalla posa che si vede adesso, che svanisce in `s` secondi. `piedi`: anche gli scarponi. */
  raccorda(t, s = 0.4, piedi = false) { const W = fotografa(this.tu); this.fuso = W && { W, t, s, piedi } }
  sfuma(C) {
    const S = this.scena, t = S.t, f = this.fuso, k = 1 - dolce(0, f.s, t - f.t); if (k <= 0 || t < f.t || !S.ap || !S.d) { this.fuso = null; return } const { inv } = dove(S); fondi(C, f.W, inv, k)
    if (f.piedi) { const g = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(inv)); for (const i of [0, 1]) { const { p, q } = f.W.piedi[i], r = g.clone().multiply(q), a = V(0, SUOLA, TALLONE).applyQuaternion(r).add(p.clone().applyMatrix4(inv)); C.fissi[i].slerp(r, k); C.p[i] = C.p[i].map((v, j) => v + (a.getComponent(j) - v) * k) } }
  }

  /** Dal fotogramma allo sciatore: specchia, lega i piedi alla tavola, prende la tavola con la mano. */
  metti(p, f, F, d, dt) {
    const S = (a) => V(a[0] * F, a[1], a[2]), D = F > 0 ? 0 : 1, I = 1 - D // D: quale piede (0 sinistro, 1 destro) sta davanti
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(f.t[0] * R, f.t[1] * R * F, f.t[2] * R * F, 'YXZ')), c = S(f.c); if (f.gira) q1.setFromAxisAngle(Y, f.gira * R * F)
    const SOPRA = this.T.sopra // la lamina non entra nella neve: se serve la tavola sale
    if (!f.diritto && !d?.aria) { const T = this.T; let sotto = 0; for (const x of [-T.larga, T.larga]) for (const z of [-0.55, 0.55]) sotto = Math.min(sotto, V(x, 0, z).applyQuaternion(q).y + c.y); if (d?.caduta) for (const x of [-0.165, 0.165]) for (const z of [-PASSO, PASSO]) sotto = Math.min(sotto, V(x, SOPRA + 0.012, z).applyQuaternion(q).y + c.y); c.y -= Math.min(0, sotto + 0.005 * Math.min(1, Math.abs(f.t[2]) / 17)) }
    const aperti = [0, 0], zeta = [], gira = [], fissi = [], piedi = []
    for (const i of [0, 1]) { const davanti = i === D; zeta[i] = davanti ? -PASSO : PASSO; gira[i] = giroPiede(F, davanti); fissi[i] = q.clone().multiply(q2.setFromAxisAngle(Y, gira[i])); piedi[i] = V(0, SOPRA - 0.0, zeta[i]).applyQuaternion(q).add(c).add(V(0, SUOLA - SOPRA + 0.0, TALLONE + INDIETRO).applyQuaternion(fissi[i])).add(V(0, SOPRA, 0).applyQuaternion(q)) }
    for (const [L, I] of [[f.libero, 1 - D], [f.avanti, D]]) if (L) { // il piede fuori dall'attacco
      // Si libera prima la cinghia, si supera la sponda, si gira il
      // piede. Il rientro percorre lo stesso arco in ordine inverso.
      const w = L.w, va = dolce(0.39, 0.88, w), alza = dolce(0.18, 0.49, w) * dolce(1, 0.78, w)
      const qa = new THREE.Quaternion().setFromEuler(new THREE.Euler(-L.alza, L.giro * R * F, 0, 'YXZ'))
      aperti[I] = dolce(0, 0.19, w)
      const caviglia = V(0, SUOLA, TALLONE)
      piedi[I].sub(caviglia.clone().applyQuaternion(fissi[I])).lerp(S(L.p), va)
      piedi[I].add(V((I ? -1 : 1) * 0.058 * va, 0.222, -0.058).applyQuaternion(fissi[I]).multiplyScalar(alza))
      fissi[I].slerp(qa, va)
      piedi[I].add(caviglia.applyQuaternion(fissi[I]))
    }
    const o = { a: S(f.a), su: S(f.su), fr: S(f.fr), m: [], g: [], gi: [] }; for (const n of ['m', 'g', 'gi']) { o[n][D] = S(f[n][0]); o[n][I] = S(f[n][1]) }
    let presa
    if (f.mie && !f.w && !p.lancio) { const R0 = f.regge && ['m', 'g'].map((n) => o[n].map((v) => v.clone())); this.tueBraccia(p, o); if (R0) for (const j of [0, 1]) { const i = j ? I : D; o.m[i].lerp(R0[0][i], f.regge[j]); o.g[i].lerp(R0[1][i], f.regge[j]) } }
    if (f.w > 0) { // la mano arriva davvero alla lamina: se non basta il braccio, ci si china
      const P = f.presa, j = P.mano ? I : D
      const t = presaLamina(this.T.F, f, F, j, q, c, d?.fakie)
      if (f.molle) t.k = this.volo.arriva
      const sopra = t.polo.clone(); guidaPresa(this.tu, j, t, F, dt); if (f.molle) { t.piano = true; if (!P.inarca && !P.siede) o.g[j].lerp(V(F * -0.75, 0.3, j === D ? -0.5 : 0.5), f.w) } // il gomito resta sul suo piano, fuori e un po' indietro
      presa = j ? [{ k: 0 }, t] : [t, { k: 0 }]
      const centroPrima = o.a.clone().addScaledVector(o.su, 0.47)
      const mira = t.p, su = o.su.clone().normalize(), x = V().crossVectors(o.fr, su).normalize()
      // Per la lamina dei talloni e le estremità ci si inclina di più
      // col busto per non chiudere tutta la gamba sul tallone.
      const rannicchia = P.p[0] > 0.1 || P.inarca, bacino = P.siede && f.molle ? 0.5 : rannicchia ? 0.45 : 0.29, busto = f.molle && P.busto !== undefined ? P.busto : rannicchia ? 0.8 : 1.3
      const da = [o.a.clone(), o.su.clone(), o.fr.clone()], pieno = this.volo.R.k > 0 || f.w >= 1 ? 1 : f.w // il corpo intero si calcola già sulla presa, poi ci si va col peso della mano: niente tuffi
      // la spalla vera (la clavicola la porta avanti e giù) e il polso vero: il braccio arriva quasi disteso, mai tirato
      const E = (f.molle && this.spalle?.[j]) || [j ? 0.17 : -0.17, 0.46, 0], spalla = () => o.a.clone().addScaledVector(V().crossVectors(o.fr, o.su).normalize(), E[0]).addScaledVector(o.su, E[1]).addScaledVector(o.fr, E[2]), dovePolso = f.molle ? V(POLSO.x * (j ? 1 : -1), POLSO.y, POLSO.z).applyQuaternion(t.q).add(mira) : mira, lungo = f.molle ? P.lungo ?? 0.548 : 0.5, corto = f.molle ? 0.4 : 0.43
      if (f.molle) f.arriva = { t, spalla, dovePolso }
      if (P.siede && f.molle) { o.a.y -= P.siede; o.a.x += F * 0.03 } // ci si siede sui talloni invece di tuffarsi a testa in giù
      if (P.sta) { o.a.lerp(S(P.sta.a).add(c), pieno); o.su.lerp(S(P.sta.su), pieno).normalize(); o.fr.lerp(S(P.sta.fr), pieno).addScaledVector(o.su, -o.fr.dot(o.su)).normalize(); su.copy(o.su) } // il corpo sta in un posto preciso rispetto alla tavola, e da lì cerca la lamina
      for (let n = 0; n < (f.molle ? 16 : 5); n++) { const sp = f.molle ? spalla() : o.a.clone().addScaledVector(su, 0.46).addScaledVector(x, j ? 0.17 : -0.17), v = dovePolso.clone().sub(sp), l = v.length() - lungo; if (l <= 0) break; v.normalize(); o.a.addScaledVector(v, l * bacino * pieno); if (f.molle) o.a.y = Math.max(o.a.y, c.y + (P.basso ?? 0.36)); su.addScaledVector(v, l * busto * pieno).normalize(); o.su.copy(su); o.fr.addScaledVector(su, -o.fr.dot(su)).normalize() }
      // La mano parte dal petto che sta già ruotando. Lasciarla ferma
      // nello spazio durante questa fase invertiva il piano del gomito.
      if (P.stende !== undefined) o.m[j].addScaledVector(centroPrima.sub(o.a).addScaledVector(o.su, -0.47), -0.6)
      { const v = spalla().sub(dovePolso), l = v.length(); if (l < corto) { v.divideScalar(l || 1); o.a.addScaledVector(v, (corto - l) * 0.75 * pieno); o.su.addScaledVector(v, (corto - l) * 0.6 * pieno).normalize(); o.fr.addScaledVector(o.su, -o.fr.dot(o.su)).normalize() } } // troppo vicina il gomito si chiuderebbe: ci si solleva
      if (f.molle && (P.inarca || P.siede)) o.g[j].lerp(dovePolso.clone().sub(spalla()).multiplyScalar(0.5).add(sopra).normalize().addScaledVector(P.gomito ? S(P.gomito) : V(F * -0.75, 0.3, j === D ? -0.5 : 0.5), 0.6), f.w) // mano dietro, dalla parte dei talloni: l'avambraccio scende dritto sul polso, che non si piega
      if (pieno > f.w) { o.a.lerpVectors(da[0], o.a, f.w); o.su.lerpVectors(da[1], o.su, f.w).normalize(); o.fr.lerpVectors(da[2], o.fr, f.w).addScaledVector(o.su, -o.fr.dot(o.su)).normalize() }
      o.m[j].lerp(mira, f.w)
      if (P.libera && f.molle) o.m[1 - j].lerp(V(F * P.libera[0], P.libera[1], (P.mano ? -1 : 1) * P.libera[2]).add(o.a).addScaledVector(o.su, 0.47), f.w)
      if (P.inarca) o.m[1 - j].lerp(f.molle ? V(F * 0.28, o.a.y + 0.86, (P.mano ? -1 : 1) * 0.68) : V(F * 0.05, o.a.y + 1.05, P.mano ? -0.35 : 0.5), f.w)
    }
    if (f.molle) {
      this.volo.corpo(o, dt, f.mie && !f.w)
      if (this.volo.R.k > 0 && this.tu.atleta && dt) for (const i of [0, 1]) { const b = this.tu.atleta.braccia[i], s = this.tu.atleta.W[i ? 'R_UpperArm' : 'L_UpperArm']?.p; if (b && s) gomitoPiano(o.g[i], b.gomito.clone().sub(s), b.polso.clone().sub(s), dt, f.arriva && d?.trick && !d.trick.giu && this.volo.mano.v[0] >= 0 ? 14 : 8) }
      if (this.anche) for (let n = 0; n < 2; n++) for (const i of [0, 1]) { const E = this.anche[i], x = V().crossVectors(o.fr, o.su).normalize(), h = o.a.clone().addScaledVector(x, E[0]).addScaledVector(o.su, E[1]).addScaledVector(o.fr, E[2]), v = piedi[i].clone().sub(h), l = v.length(); if (l > 0.862) o.a.addScaledVector(v, (l - 0.862) / l) } // le gambe non si staccano mai dagli attacchi
      if (f.arriva) { const { t, spalla, dovePolso } = f.arriva, v = spalla().sub(dovePolso), l = v.length(), M = 0.565, giusto = l > M ? M + 0.03 * (1 - Math.exp((M - l) / 0.03)) : l; t.p.addScaledVector(v, (l - giusto) / (l || 1)) } // il corpo non è ancora sceso: la mano aspetta, il braccio non si allunga e non si blocca
    }
    if (p.lancio && !d?.caduta && !f.w) { const g = lanciaTavola(o, p.lancio, F); f.te = [f.te[0], f.te[1] - g * F * TESTA]; this.tueBraccia(p, o) } // chi lancia: lancio-pista.js
    if (!d?.caduta && !f.diritto) guidaGinocchia(o, piedi, fissi, 1 - dolce(0.1, 0.5, Math.max(f.avanti?.w ?? 0, f.libero?.w ?? 0)), this.tu.atleta)
    if (f.gira) for (const v of [o.a, o.su, o.fr, ...o.m, ...o.g, ...o.gi, ...piedi, c]) v.applyQuaternion(q1)
    if (f.gira) { q.premultiply(q1); for (const v of fissi) v.premultiply(q1) }
    const A = (v) => [v.x, v.y, v.z], C = this.C ??= { k: 1, sganci: [0, 0], cadute: [0, 0], sc: [[0, 0, -1], [0, 0, -1]], as: [[0, -1, 0], [0, -1, 0]] }
    // Durante il grab la presa della lamina sostituisce le altre prese.
    // Anche questa usa il percorso delle mani libere di Sciatore.applica.
    C.disteso = f.presa?.libera ? 0.13 * f.w : 0 // la clavicola va dietro alla mano: con la misura solita il braccio teso restava piegato
    Object.assign(C, { a: A(o.a), su: A(o.su), fr: A(o.fr), m: o.m.map(A), g: o.g.map(A), gi: o.gi.map(A), p: piedi.map(A), te: [f.te[0], f.te[1] * F], fissi, libere: !!d && !d.caduta && (!f.w || !!presa), t: d?.caduta ? d.caduta.t : 9, s: d?.caduta?.s ?? 0, lato: F, causa: d?.caduta?.causa })
    if (d && !d.caduta) p.inPiedi?.(C) // chi mira o ricarica gira busto e testa: src/armi.js
    if (this.fuso) this.sfuma(C)
    const tiene = presa ? (...arg) => { p.tiene?.(...arg); return presa } : p.tiene
    this.T.metti(true); this.tu.applica({ ...p, tiene, sparisce: [1, 1] /* sulla tavola niente bastoncini, e niente laccioli vuoti al polso */, spigolo: 0, spazza: 0, apre: 0, raccolta: 0, presa: null, caduto: C })
    if (f.molle && this.tu.atleta) { const x = V().crossVectors(o.fr, o.su).normalize(); this.spalle = ['L_UpperArm', 'R_UpperArm'].map((n, i) => { const v = this.tu.atleta.W[n].p.clone().sub(o.a), w = [v.dot(x), v.dot(o.su), v.dot(o.fr)], e = this.spalle?.[i]; return e ? e.map((q, z) => q + (w[z] - q) * 0.3) : w }); this.anche = this.tu.atleta.gambe.map(({ anca }) => { const v = anca.clone().sub(o.a); return [v.dot(x), v.dot(o.su), v.dot(o.fr)] }) }
    // lasciata la lamina, la mano finisce di girarsi con calma
    const lui = presa?.[0].q ? 0 : 1; if (presa) { accompagnaPresa(this.tu, presa[lui], dt); this.lascia = f.molle ? { j: lui, da: this.tu.guanti[lui].mano.quaternion.clone() } : null }
    else if (this.lascia && f.molle && dt) { const l = this.lascia, q = this.tu.guanti[l.j].mano.quaternion.clone(); if (l.da.angleTo(q) < 0.05) this.lascia = null; else accompagnaPresa(this.tu, { k: 0, j: l.j, da: l.da, q }, dt) }
    Object.assign(this.o, { aperti, centro: c, q, z: zeta, gira, rovescia: d?.fakie, curva: f.curva, galla: f.galla, carica: f.carica, punta: f.punta, scarico: f.scarico }); this.T.segui(this.o)
  }

  /** In modalità corpo le braccia sono le tue: la camera ti vede di fianco, quindi il verso della corsa è lo stesso degli sci. */
  tueBraccia(p, o) {
    const su = o.su.clone().normalize(), x = V().crossVectors(o.fr, su).normalize(), petto = o.a.clone().addScaledVector(su, 0.47), W = p.mischia
    for (const i of [0, 1]) {
      const l = i ? 'D' : 'S', a = p.braccia['sopra' + l], b = p.braccia['sotto' + l], L = i && p.lancio ? -p.lancio.gira : 0, sp = petto.clone().addScaledVector(x, i ? 0.172 : -0.172), go = sp.clone().add(V(a[0], a[1], -a[2]).applyAxisAngle(Y, L).multiplyScalar(0.285)), m = go.clone().add(V(b[0], b[1], -b[2]).applyAxisAngle(Y, L).multiplyScalar(0.25)), g = go.sub(sp.add(m).multiplyScalar(0.5))
      if (p.lancio) g.normalize().multiplyScalar(0.75) // lungo come quello di serie: se no il gomito gira tutto alla fine
      if (W) { o.m[i].lerp(m, W[i]); o.g[i].lerp(g, W[i]) } else { o.m[i].copy(m); o.g[i].copy(g) }
    }
  }
}
