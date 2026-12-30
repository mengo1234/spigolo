// Racines mondo aperto: il rilievo vero, le piste, gli impianti e i rifugi alle loro coordinate (x = est, z = sud).
import { GLSL_LASTRA, GLSL_LASTRA_COLORE } from './lastra-disegno.js'
import { GLSL_PENDENZE, GLSL_ROCCIA_SVELTA } from './neve-pendenze.js'
import * as THREE from 'three'
import { indiceNeve } from './indice-neve.js'
import { iscrivi } from './breccia.js'
import { nomeRifugio } from './insegne.js'
import './luce.js'
import { Cielo } from './cielo.js'
import { ImpiantiVento } from './impianti-vento.js'
import { CartelloVento } from './cartello-vento.js'
import { aggiornaLed } from './led-vento.js'
import { DietroIMonti } from './fuori-dal-campo.js'
import { OmbreLontane } from './ombre-lontane.js'
import { Suolo } from './suolo.js'
import { Bosco } from './alberi.js'
import { Mughi } from './mughi.js'
import { sottoTorre, torreScoiattoli } from './torre-scoiattoli.js'
import { Impianti, annesso, ANNESSI, inStazione } from './impianti.js'
import { provini } from './materia.js'
import { sostegni, quotaFune } from './linea.js'
import { MISURE } from './misure.js'
import { cartelliPiloni } from './arredo.js'
import { lancia, ventola } from './macchine.js'
import { lancia as lanciaNuova, ventola as ventolaNuova } from './cannoni.js'
import { scorta } from './scorta.js'
import { rifugioAPassi } from './rifugio.js'
import { Rilievo, RILIEVO, GLSL_ALZA, GLSL_RILIEVO } from './rilievo.js'
import { GLSL_GOBBE, GLSL_GOBBE_LONTANE, GOBBE, Gobbe } from './gobbe.js'
import { appoggiaAPassi, cumuli, mucchi, scarpate, urtoMuri } from './appoggio.js'
import { Paese, posaRifugi, livella } from './paese.js'
import { qualita, calma } from './qualita.js'
import { Paesaggio, scaricaPaesaggio, GLSL_ROCCIA } from './paesaggio.js'
import { Contatti, GLSL_CONTATTI } from './contatti.js'
import { Colletti } from './colletti.js'
import { Manto } from './manto.js'
import { GLSL_NEVE, tramaNeve } from './trame-neve.js'
import { NEVE_FINE, regolaNatura } from './natura.js'
import { regolaPaesaggio } from './paesaggio-misure.js'
import { GLSL_GNEISS, tramaGneiss } from './pietra.js'
import { NeveMossa } from './neve-mossa.js'
import { RUMORE as GRUMI } from './zolle.js'
import { vanoValle } from './tettoia-valle.js'

/** Lascia che il browser disegni e ascolti prima di continuare. */
export const respiro = () => calma()
const TASS = 160, BLOCCO = 4, DIST = 2.5, TRA = 19, SOLE = new THREE.Vector3(-0.56, 0.47, 0.68).normalize()
export const TINTA = { blu: 0x1160c2, rossa: 0xd3231f, nera: 0x16191d }
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const caso = (x, z) => { const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n) }
function rumore(x, z) { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (caso(i, j) * (1 - a) + caso(i + 1, j) * a) * (1 - b) + (caso(i, j + 1) * (1 - a) + caso(i + 1, j + 1) * a) * b }
const cubica = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))

export async function scaricaRacines() {
  const base = `${import.meta.env.BASE_URL}racines/`
  const scarica = async (nome) => { // alcuni server decomprimono da soli: si guarda com'è arrivato
    const g = await fetch(base + nome).then((r) => r.arrayBuffer()), primi = new Uint8Array(g, 0, 2)
    return primi[0] === 0x1f && primi[1] === 0x8b ? new Response(new Blob([g]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : g
  }
  const [M, b, selva, piante, paesaggio] = await Promise.all([fetch(base + 'mappa.json').then((r) => r.json()), scarica('rilievo.dat'), scarica('bosco.dat'), scarica('alberi.dat'), scaricaPaesaggio(base)])
  const d = new Uint16Array(b)
  const leggi = (da, w, h) => { const q = new Float32Array(w * h); for (let j = 0; j < h; j++) { let s = 0; for (let i = 0; i < w; i++) { s = (s + d[da + j * w + i]) & 0xffff; q[j * w + i] = s / 10 + 500 - M.h0 } } return q }
  return { M, vicino: leggi(0, M.w, M.h), bosco: new Uint8Array(selva), piante: new Uint8Array(piante), paesaggio } // le montagne lontane stanno in paesaggio.dat
}

/** La rete delle piste: quanto sei lontano dal centro della più vicina, e da che parte scende. */
export class Piste {
  constructor(piste) {
    this.lista = piste; this.celle = new Map()
    piste.forEach((p, i) => { for (let k = 0; k + 1 < p.p.length; k++) {
      const [ax, az] = p.p[k], [bx, bz] = p.p[k + 1], L = Math.hypot(bx - ax, bz - az); if (L < 0.2) continue
      const s = { ax, az, tx: (bx - ax) / L, tz: (bz - az) / L, L, w: p.l?.[k] ?? p.w, cala: p.l ? (p.l[k + 1] - p.l[k]) / L : 0, i }, m = Math.max(s.w, s.w + s.cala * L) / 2 + 16 // `l`: la larghezza vera punto per punto (strumenti/piste-laser.py)
      for (let cx = Math.floor((Math.min(ax, bx) - m) / 60); cx <= Math.floor((Math.max(ax, bx) + m) / 60); cx++) for (let cz = Math.floor((Math.min(az, bz) - m) / 60); cz <= Math.floor((Math.max(az, bz) + m) / 60); cz++) {
        const key = cx * 4096 + cz; let c = this.celle.get(key); if (!c) this.celle.set(key, (c = [])); c.push(s)
      }
    } })
    this.vuoto = { margine: -99, lat: 99, i: -1, tx: 0, tz: 1 }
  }
  /** margine > 0: dentro la pista (metri dal bordo). lat: distanza con segno dal centro. */
  vicina(x, z, out = { }) {
    Object.assign(out, this.vuoto)
    const c = this.celle.get(Math.floor(x / 60) * 4096 + Math.floor(z / 60)); if (!c) return out
    for (const s of c) {
      const dx = x - s.ax, dz = z - s.az, t = Math.min(s.L, Math.max(0, dx * s.tx + dz * s.tz)), ex = dx - s.tx * t, ez = dz - s.tz * t, d = Math.hypot(ex, ez), w = s.w + s.cala * t, m = w / 2 - d
      if (m > out.margine) { out.margine = m; out.lat = d * Math.sign(ex * s.tz - ez * s.tx || 1); out.i = s.i; out.tx = s.tx; out.tz = s.tz; out.w = w }
    }
    return out
  }
}

const sottoStrada = (T, x, z) => { let t = 1e9; for (const [a, b, nx, nz, m, y] of T) { const dx = x - a, dz = z - b; if (Math.abs(dx * nz - dz * nx) > 2.7) continue; const e = Math.max(0, Math.abs(dx * nx + dz * nz) - m - 1.4); t = Math.min(t, y - 0.12 + e * 1.2 + e * e * 0.3) } return t }
export class Aperto {
  constructor(renderer, dati) {
    this.r = renderer; this.M = dati.M; this.q = dati.vicino; this.selva = dati.bosco; this.rilevate = dati.piante
    const M = this.M; this.min = [M.x0, M.z0]; this.max = [M.x0 + (M.w - 1) * M.passo, M.z0 + (M.h - 1) * M.passo]
    this.scena = new THREE.Scene(); this.scena.fog = new THREE.FogExp2(new THREE.Color(0.36, 0.53, 0.83), 0.000085)
    this.piste = new Piste(M.piste); this._p = {}; const p = {}; this.mossa = new NeveMossa((x, z) => this.quotaNeve(x, z, this.piste.vicina(x, z, p).margine) + (this.gobbe?.alza(x, z) ?? 0)) // la neve spostata dai mezzi
    this.sole0 = SOLE; this.ultimo = new THREE.Vector3(1e9, 0, 0); this.pronto = this.costruisci(dati)
  }

  /** Un pezzo per volta, lasciando respirare la pagina: mentre la montagna si prepara la fotocamera e i tasti rispondono. */
  async costruisci(dati) {
    regolaNatura(null, qualita.ora.natura); regolaPaesaggio(null, qualita.ora.paesaggio) // le misure del livello prima di costruire
    const M = this.M, passi = [
      () => { this.paesaggio = new Paesaggio(this, dati.paesaggio); this.contatti = new Contatti(this); this.colletti = new Colletti(this); this.manto = new Manto(this) }, // rocce, montagne lontane, lago e torrenti; conche, cumuli e ombra al piede delle cose
      () => {
        this.funi = new Impianti(new THREE.Group(), () => 0) // ne uso materiali e forme
        this.impianti = M.impianti.map((d) => { const ux = d.monte[0] - d.valle[0], uz = d.monte[1] - d.valle[1], L = Math.hypot(ux, uz); return { ...d, L, ux: ux / L, uz: uz / L } })
      },
      () => this.piazzaAnnessi(), () => posaRifugi(M.rifugi), () => this.paesaggio.ricuci(), () => this.spiana(),
      () => this.paesaggio.scava(), () => this.paesaggio.carta(),
      () => this.luci(), () => this.volta_(), () => this.terreno(), () => this.piantaBosco(), () => this.risalite(), () => torreScoiattoli(this), () => this.rifugi(),
      () => { this.paese = new Paese(this); const S = scarpate(this, this.paese.scarpate); this.cumuli.push(...S); this.scena.add(...S) }, () => this.paesaggio.costruisci(),
      () => { this.pianoValle = this.stazioni?.find(o => o.userData.pianoValle)?.userData.pianoValle() },
      () => { this.suolo = new Suolo(this); this.rilievo = new Rilievo(this); this.rilievo.scalda(); this.campo = new DietroIMonti(this) },
    ]
    for (const f of passi) { const t = import.meta.env.DEV && performance.now(); const g = f(); if (g?.next) while (!g.next().done) await respiro(); if (t) (this.tempi ??= []).push([String(f).slice(6, 46), Math.round(performance.now() - t)]); if (this.tasselli) this.suPezzo?.(this); await respiro() }
    await this.boschi.pronto
  }

  // ───────── Quote
  grezza(x, z) {
    const M = this.M, w = M.w, q = this.q
    let u = (x - M.x0) / M.passo, v = (z - M.z0) / M.passo
    u = Math.min(w - 1.001, Math.max(0, u)); v = Math.min(M.h - 1.001, Math.max(0, v))
    const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j
    const riga = (k) => { const r = Math.min(M.h - 1, Math.max(0, j + k)) * w; return cubica(q[r + Math.max(0, i - 1)], q[r + i], q[r + i + 1], q[r + Math.min(w - 1, i + 2)], a) }
    return cubica(riga(-1), riga(0), riga(1), riga(2), b)
  }
  /** La neve: in pista liscia al mattino e a gobbe al pomeriggio (gobbe.js), con cunette e accumuli fuori. */
  altezza(x, z) { const q = this.quotaNeve(x, z, this.piste.vicina(x, z, this._p).margine) + this.mossa.quanto(x, z) + (this.gobbe?.alza(x, z) ?? 0); const v = this.varco ? this.varco(x, z, q) : q; return this.pianoValle ? this.pianoValle(x, z, v) : v } // varco: la rampa fra le strisce e il ponte (marciapiedi.js)
  /** Una formula sola per tutti: il terreno disegnato, gli sci, gli alberi e quello che si posa. */
  quotaNeve(x, z, margine) {
    const k = Math.floor(x / 4) * 8192 + Math.floor(z / 4), h = this.grezza(x, z) + (this.celleStrada?.has(k) ? 0 : this.cunette(x, z, margine)), T = this.tettoStrada?.get(k)
    const q = this.costaEnzian ? this.costaEnzian(x, z, h) : h
    return T ? Math.min(q, sottoStrada(T, x, z)) : q
  }
  /** Una strada passa di qui a questa quota: la neve resta sotto l'asfalto, e di lato risale con una scarpata (fra due tornanti la maglia da 5 m non basta). */
  passaStrada(x, z, nx, nz, m, y) {
    const T = (this.tettoStrada ??= new Map()), R = m + 6, q = [x, z, nx, nz, m, y]
    for (let i = Math.floor((x - R) / 4); i <= Math.floor((x + R) / 4); i++) for (let j = Math.floor((z - R) / 4); j <= Math.floor((z + R) / 4); j++) { const k = i * 8192 + j, l = T.get(k); if (l) l.push(q); else T.set(k, [q]) }
  }
  cunette(x, z, margine) { const k = this.lontanoDaStazioni(x, z); return k ? k * this.gobbette(x, z, margine) : 0 }
  /** Attorno alle stazioni la neve la spiana il gatto: niente gobbe (0) fino a 17 m, poi tornano piano. («battuto» è già dei percorsi segreti) */
  lontanoDaStazioni(x, z) { for (const [px, pz] of this.spiazzi?.get(Math.floor(x / 64) * 4096 + Math.floor(z / 64)) ?? []) { const d = Math.hypot(x - px, z - pz); if (d < 28) return smooth(17, 28, d) } return 1 }
  gobbette(x, z, margine) { const fuori = 1 - smooth(-3, 1, margine), orlo = margine > -5 && margine < 3 ? Math.exp(-(((margine + 1.2) / 1.1) ** 2)) : 0; return fuori * 0.66 * (rumore(x / 11, z / 11) - 0.5) + 0.09 * (rumore(x / 14, z / 14) - 0.5) + orlo * (0.16 + 0.22 * rumore(x / 6, z / 6)) + (this.celleStrada?.has(Math.floor(x / 4) * 8192 + Math.floor(z / 4)) ? 0 : this.paesaggio.scabro(x, z, margine)) }
  normale(x, z, v = new THREE.Vector3()) { const e = 0.8; return v.set(this.altezza(x - e, z) - this.altezza(x + e, z), 2 * e, this.altezza(x, z - e) - this.altezza(x, z + e)).normalize() }

  /** Dove cade nel mondo un punto dato nelle coordinate di una stazione. */
  accanto(imp, capo, dx, dz) {
    const p = imp[capo], v = capo === 'valle' ? -1 : 1, a = Math.atan2(imp.ux * v, imp.uz * v)
    return [p[0] + dx * Math.cos(a) + dz * Math.sin(a), p[1] - dx * Math.sin(a) + dz * Math.cos(a)]
  }

  /** Capannoni ed edifici di partenza: dal lato vero, ma le piste del gioco sono più larghe di quelle vere,
   *  quindi si spostano (o passano dall'altra parte) finché non stanno fuori dalla neve battuta. */
  piazzaAnnessi() {
    for (const imp of this.impianti) imp.annessi = Object.entries(ANNESSI[imp.nome] ?? {}).flatMap(([capo, D]) => {
      const libero = (dx, dz) => {
        for (let u = -D.w / 2; u <= D.w / 2; u += 3) for (let v = -D.d / 2; v <= D.d / 2; v += 3) {
          const [x, z] = this.accanto(imp, capo, dx + u, dz + v)
          if (this.piste.vicina(x, z, this._p).margine > -0.5 && !(D.accosto && dz + v < 5 && Math.hypot(dx + u, dz + v) < 17)) return false // «accosto»: il piazzale della stazione non è pista
        }
        return true
      }
      if (D.fermo) { const [x, z] = this.accanto(imp, capo, D.x, D.z); return [{ capo, D, x, z }] } // misurato sull'impronta vera e fuori dalla linea di discesa: sta dove sta
      const lati = D.x ? [Math.sign(D.x), -Math.sign(D.x)] : [0], da = Math.abs(D.x)
      for (const lato of lati) for (let oltre = 0; oltre <= 24; oltre += 3) for (const lungo of [0, 8, -8, 16, -16]) {
        const dx = lato * (da + oltre), dz = D.z + (D.x ? lungo : Math.sign(D.z) * oltre)
        if (libero(dx, dz)) { const [x, z] = this.accanto(imp, capo, dx, dz); return [{ capo, D, x, z }] }
      }
      return [] // non c'è posto: meglio niente che un muro in mezzo alla pista
    })
  }

  /** Rifugi e stazioni stanno in piano: si spiana il rilievo sotto di loro, una volta per tutte. */
  spiana() {
    const M = this.M, fai = (x, z, r, sfuma, h = this.grezza(x, z)) => {
      this.paesaggio.piana(x, z, r, sfuma)
      for (let j = Math.floor((z - r - sfuma - M.z0) / M.passo); j <= Math.ceil((z + r + sfuma - M.z0) / M.passo); j++) for (let i = Math.floor((x - r - sfuma - M.x0) / M.passo); i <= Math.ceil((x + r + sfuma - M.x0) / M.passo); i++) {
        if (i < 0 || j < 0 || i >= M.w || j >= M.h) continue
        const k = 1 - smooth(r, r + sfuma, Math.hypot(M.x0 + i * M.passo - x, M.z0 + j * M.passo - z)); this.q[j * M.w + i] += (h - this.q[j * M.w + i]) * k
      }
    }
    this.spiazzi = new Map(); for (const i of this.impianti) for (const p of [i.valle, i.monte]) for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { const k = (Math.floor(p[0] / 64) + u) * 4096 + Math.floor(p[1] / 64) + v; this.spiazzi.set(k, [...(this.spiazzi.get(k) ?? []), p]) }
    for (const i of this.impianti) { fai(i.valle[0], i.valle[1], 12, 16); fai(i.monte[0], i.monte[1], 12, 16); const [mx, mz] = i.monte, q = this.grezza(mx, mz); if (i.tipo !== 'cabinovia' && this.grezza(mx + i.ux * 15, mz + i.uz * 15) > q + 0.1) fai(mx + i.ux * 9, mz + i.uz * 9, 10, 14, q) } // in cima si scende sempre in piano, mai contro un dosso
    for (const i of this.impianti) for (const { D, x, z, capo } of i.annessi) if (D.tipo === 'terrapieno') continue; else if (D.tipo !== 'partenza') fai(x, z, Math.max(D.w, D.d) / 2 + 2, 10, this.grezza(...i[capo])) // il capannone sta al livello della sua stazione
      else { // la biglietteria è lunga e sottile, al livello della strada: si spiana solo il suo rettangolo. Un cerchio portava giù di 7 m anche la cabinovia, che nel rilievo vero sta alla quota della terrazza lì accanto
        const h = this.grezza(x, z), v = capo === 'valle' ? -1 : 1, cos = i.uz * v, sin = i.ux * v, R = D.w / 2 + 12; this.paesaggio.piana(x, z, D.d / 2 + 6, 10)
        for (let j = Math.floor((z - R - M.z0) / M.passo); j <= Math.ceil((z + R - M.z0) / M.passo); j++) for (let k = Math.floor((x - R - M.x0) / M.passo); k <= Math.ceil((x + R - M.x0) / M.passo); k++) {
          const dx = M.x0 + k * M.passo - x, dz = M.z0 + j * M.passo - z, a = Math.abs(dx * cos - dz * sin) - D.w / 2, b = dx * sin + dz * cos, fuori = Math.hypot(Math.max(0, a), Math.max(0, b > 0 ? b - 22 : -b - D.d / 2)) // davanti c'è il piazzale col torrente, dietro sale subito il marciapiede della cabinovia
          this.q[j * M.w + k] += (h - this.q[j * M.w + k]) * (1 - smooth(1, b > 0 ? 11 : 8, fuori))
        }
        const [px, pz] = i[capo], q = this.grezza(px, pz) // davanti, la tettoia col suo pavimento alla quota della stazione (tettoia-valle.js)
        for (let j = Math.floor((pz - 40 - M.z0) / M.passo); j <= Math.ceil((pz + 40 - M.z0) / M.passo); j++) for (let k = Math.floor((px - 40 - M.x0) / M.passo); k <= Math.ceil((px + 40 - M.x0) / M.passo); k++) {
          const dx = M.x0 + k * M.passo - px, dz = M.z0 + j * M.passo - pz, u = dx * cos - dz * sin, w = dx * sin + dz * cos, fuori = Math.hypot(Math.max(0, -14 - u, u - 25), Math.max(0, -11 - w, w - 18))
          this.q[j * M.w + k] += (q - this.q[j * M.w + k]) * (1 - smooth(1, w > 18 ? 5 : 9, fuori))
        }
        const m = this.accanto(i, capo, 15, 4), cella = Math.floor(m[0] / 64) * 4096 + Math.floor(m[1] / 64); for (const e of [-4097, -4096, -4095, -1, 0, 1, 4095, 4096, 4097]) this.spiazzi.set(cella + e, [m, ...(this.spiazzi.get(cella + e) ?? [])])
        this.vano = vanoValle(i)
      }
    for (const r of M.rifugi) if (r.piane) { const h = this.grezza(...r.p); for (const [x, z, q, sfuma, giu] of r.piane) fai(x, z, q, sfuma, h + giu) } // chi ha il piazzale più in basso del suo punto sulla mappa
    for (const r of M.rifugi) if (!r.piane) { // lo spiazzo arriva fin sotto la pista più vicina, se c'è posto
      const libero = M.piste.reduce((m, p) => p.p.reduce((n, [x, z]) => Math.min(n, Math.hypot(x - r.p[0], z - r.p[1])), m), 1e9)
      fai(r.p[0], r.p[1], Math.max(r.raggio ?? 0, Math.min(17, Math.max(11, libero - 4))), 15)
    }
    livella(this)
    for (const i of this.impianti) for (const { D, x, z } of i.annessi) if (D.tipo === 'partenza') fai(...this.accanto(i, 'valle', D.x + 33, D.z + 26), 3.4, 7, this.grezza(x, z) + 0.66) // il greto non deve salire sulla rampa del ponte (ponte-valle.js)
    const b = this.impianti.find((i) => i.nome === 'Blosegg'); if (b) fai(...this.accanto(b, 'valle', 0, 0.8), 9.6, 5, this.grezza(...this.accanto(b, 'valle', -11, -4))) // il terrazzino di Blosegg: alla quota del parcheggio, sopra la strada
    for (const i of this.impianti) this.corsia(i)
  }
  /** Sotto la fune, negli ultimi metri prima dell'arrivo, il gatto toglie il dosso: gli sci di chi sale non devono finire nella neve. */
  corsia(i) {
    const M = this.M, h = this.grezza(...i.monte), [mx, mz] = i.monte
    for (let y = Math.floor((mz - 48 - M.z0) / M.passo); y <= (mz + 48 - M.z0) / M.passo; y++) for (let x = Math.floor((mx - 48 - M.x0) / M.passo); x <= (mx + 48 - M.x0) / M.passo; x++) {
      if (x < 1 || y < 1 || x >= M.w - 1 || y >= M.h - 1) continue
      const dx = M.x0 + x * M.passo - mx, dz = M.z0 + y * M.passo - mz, k = -(dx * i.ux + dz * i.uz), lato = Math.abs(dx * i.uz - dz * i.ux), n = y * M.w + x
      const w = (1 - smooth(7, 14, lato)) * smooth(-24, -15, k) * (1 - smooth(26, 42, k)), tetto = h - 0.04 * Math.max(0, k - 6); if (w > 0 && this.q[n] > tetto) this.q[n] += (tetto - this.q[n]) * w
    }
  }

  /** Quanto è coperto dalle chiome (0–1), dal rilievo laser (strumenti/alberi-laser.py; più lontano dai contorni di OpenStreetMap), o −1 se fuori dalla zona scaricata. */
  coperto(x, z) {
    const B = this.M.bosco, i = (x - B.x0) / B.passo, j = (z - B.z0) / B.passo
    if (i < 0 || j < 0 || i >= B.w - 1 || j >= B.w - 1) return -1
    const I = i | 0, J = j | 0, u = i - I, v = j - J, q = this.selva, k = J * B.w + I
    return ((q[k] * (1 - u) + q[k + 1] * u) * (1 - v) + (q[k + B.w] * (1 - u) + q[k + B.w + 1] * u) * v) / 255
  }

  /** Gli alberi veri in un riquadro, uno per uno: [x, z, altezza], dal rilievo laser della Provincia di Bolzano e dalla foto aerea del 2023. */
  * alberiRilevati(x0, z0, lato) {
    const A = this.M.alberi, q = this.rilevate; if (!A || !q) return // le prove che montano solo un pezzo di mondo
    const n = A.w * A.h, s = A.passo, i0 = Math.max(0, Math.floor((x0 - A.x0) / s)), i1 = Math.min(A.w - 1, Math.floor((x0 + lato - A.x0) / s)), j1 = Math.min(A.h - 1, Math.floor((z0 + lato - A.z0) / s))
    for (let j = Math.max(0, Math.floor((z0 - A.z0) / s)); j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * A.w + i; if (!q[k]) continue
      const o = q[n + k], x = A.x0 + (i + ((o >> 4) + 0.5) / 16) * s, z = A.z0 + (j + ((o & 15) + 0.5) / 16) * s
      if (x >= x0 && z >= z0 && x < x0 + lato && z < z0 + lato) yield [x, z, q[k] * 0.18, q[2 * n + k] ?? 0]
    }
  }

  /** Quanto è fitto il bosco qui (0–1): fuori da piste, impianti e spiazzi. */
  bosco(x, z, h, margine) {
    if (margine > -4 || sottoTorre(x, z) || this.paese?.occupato(x, z) || (Math.abs(x - this.paesaggio.centro[0]) < 110 && this.paesaggio.riva(x, z) < 8)) return 0
    const vero = this.coperto(x, z)
    for (const i of this.impianti) { const dx = x - i.valle[0], dz = z - i.valle[1], t = dx * i.ux + dz * i.uz; if (t > -22 && t < i.L + 22 && Math.abs(dx * i.uz - dz * i.ux) < 10) return 0 }
    for (const i of this.impianti) if (Math.hypot(x - i.valle[0], z - i.valle[1]) < 34 || Math.hypot(x - i.monte[0], z - i.monte[1]) < 34) return 0 // spiazzo delle stazioni
    for (const r of this.M.rifugi) if (Math.abs(x - r.p[0]) < 30 && Math.abs(z - r.p[1]) < 30) return 0
    return Math.max(0, vero) * 0.95 * smooth(-4, -11, margine) // le radure e le piante isolate sono quelle vere
  }

  // ───────── Luce e cielo
  luci() {
    // colore, forza e verso li decide src/cielo.js; le ombre lontane src/ombre-lontane.js; la luce del cielo e della neve src/luce.js
    this.sole = new THREE.DirectionalLight(0xffffff, 4.5); this.sole.castShadow = true
    Object.assign(this.sole.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 260 }); this.scena.add(this.sole, this.sole.target)
    this.scena.add(new THREE.HemisphereLight(0, 0, 0)) // spenta: c'è perché nella Scuola c'è, e così i materiali comuni usano gli stessi programmi (una cinquantina in meno)
    this.ombre = new OmbreLontane(this, SOLE); this.ombre.regola(qualita.ora) // dopo il sole: per lo shader la prima luce è lui
  }
  volta_() {
    this.volta = new THREE.Mesh(new THREE.SphereGeometry(60, 48, 32)); this.volta.frustumCulled = false; this.scena.add(this.volta)
    this.cielo = new Cielo(this, SOLE)
  }

  // ───────── La neve vicina, a tasselli
  materialeNeve() {
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.87, 0.885, 0.912), roughness: 0.8, metalness: 0, envMapIntensity: 0.55 }); m.userData.insieme = [0, 0] // la neve è la terra di tutti: le altre cose si adattano a lei
    m.onBeforeCompile = (s) => {
      s.uniforms.uSole = { value: SOLE }; s.uniforms.uDettaglio = this.dettaglio ??= { value: qualita.ora.dettaglio }; Object.assign(s.uniforms, this.contatti.U, RILIEVO, GOBBE, { uNeve: { value: tramaNeve() }, uGneiss: { value: tramaGneiss() }, uNeveFine: NEVE_FINE })
      for (const n of ['uRoccia', 'uRumore', 'uMappa', 'uMappaDa', 'uMappaDim', 'uLago', 'uBosco', 'uBoscoDa', 'uBoscoDim']) s.uniforms[n] = this.paesaggio.U[n]
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 dati; varying vec3 vM,vD,vN; varying vec3 vGo;' + GLSL_ALZA + GLSL_GOBBE)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y+=alza_(position)+gobba.x*gobbaSu_(position); vM=transformed; vD=dati; vGo=gobba*uGobbe; vN=normalize(normal-vec3(gobba.y,0.,gobba.z)*uGobbe*normal.y);')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vM,vD,vN; uniform vec3 uSole; varying vec3 vGo; uniform float uGobbe; ${GRUMI}
        float hh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
        uniform float uDettaglio;
        // SE: quello che verrebbe moltiplicato per zero non si calcola. TUTTO lo calcola lo stesso: serve a prove/giro-fluido.mjs per vedere che l'immagine è la stessa
        #ifdef TUTTO
        #define SE(c) if(true)
        #else
        #define SE(c) if(c)
        #endif
        uniform sampler2D uMappa, uBosco; uniform vec2 uMappaDa, uMappaDim, uLago; uniform float uBoscoDa, uBoscoDim;
        ${GLSL_ROCCIA}
        ${GLSL_PENDENZE}
        // rumore dai tre lati: sulle pareti la proiezione dall'alto si stirerebbe in strisce
        vec4 ru3(vec3 p, vec3 n, float s){ vec3 w=n*n; w*=w; w/=w.x+w.y+w.z+1e-5; return texture2D(uRumore,p.zy*s)*w.x+texture2D(uRumore,p.xz*s+.3)*w.y+texture2D(uRumore,p.xy*s+.6)*w.z; }
        ${GLSL_GNEISS}
        ${GLSL_ROCCIA_SVELTA}
        ${GLSL_CONTATTI}
        ${GLSL_NEVE}
        ${GLSL_LASTRA}
        ${GLSL_RILIEVO}
        ${GLSL_GOBBE_LONTANE}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          pendenze_(vM);
          vec3 pd=piede(vM.xz);                                          // tronchi, massi e pali vicini: pendenza e ombra al piede
          vec4 carta=texture2D(uMappa,(vM.xz-uMappaDa)/uMappaDim);        // roccia, dentro la pista, dal mezzo, pietrisco
          float marg=carta.g*10.-6., dstm=carta.b*48.-24.;
          float dst=length(vViewPosition); marg+=(texture2D(uRumore,vM.xz/9.).r-.5)*mix(.9,2.2,smoothstep(20.,120.,dst))+(texture2D(uRumore,vM.xz/2.7).g-.5)*.6;   // il ciglio lo fa il gatto, non il righello
          float lat=vD.x, bt=smoothstep(-.7,1.,marg);
          float macchie_=0.; SE(dst<150.) macchie_=chiazze_(vM.xz,17.); float fr=1.-smoothstep(-2.8,-.6,marg), ciglio=exp(-pow((marg+.9)/.8,2.)), qui=1.-smoothstep(25.,110.,dst);   // neve fresca, e la neve spinta sul ciglio
          float nuova_=0.; SE(uFresca.y>=.004 && bt>0.) nuova_=bt*smoothstep(.12,.62,uFresca.y*1.15+(texture2D(uRumore,vM.xz/21.).r-.5)*.30+(texture2D(uRumore,vM.xz/3.7).g-.5)*.16)*step(.004,uFresca.y); fr=max(fr,nuova_*.85);   // la nevicata (src/nevicata.js): in pista copre a chiazze e poi del tutto, fuori sotterra erba e sassi
          vec4 ril=rilievo_(vM.xz); float medio=ril.w*smoothstep(45.,170.,dst), acc=ril.z*ril.w;   // da lontano la forma la dà la carta dei versanti, non i vertici radi
          vec3 nm=normalize(mix(normalize(vN),normalize(vec3(-ril.x,1.,-ril.y)),medio)); float smossa=smoothstep(5.,6.,vD.y), ripido=(1.-nm.y)*(1.-smossa);   // smossa: le pareti dei canali scavati dagli sci (solchi.js) sono neve, non roccia
          vec3 goL=gobbeLontane_(vM.xz,length(nm.xz)/max(.2,nm.y),uGobbe*bt*smoothstep(1.,4.,marg)*smoothstep(95.,140.,dst)*(1.-smoothstep(380.,900.,dst))), go=vGo*(1.-smoothstep(95.,140.,dst))+goL;   // le gobbe: vicino i vertici veri, lontano il disegno
          vec4 ru=texture2D(uRumore,vM.xz/53.); vec3 ruX=dFdx(ru.rgb)*fil_, ruY=dFdy(ru.rgb)*fil_;
          float aspro=max(max(0.,carta.r*1.067-.067)*(.9+smoothstep(.1,.24,ripido)*.9), smoothstep(.215,.32,ripido+(ru.r-.5)*.15-acc*.10*medio)*smoothstep(0.,.063,carta.r)); aspro*=1.-smossa;
          float presso=1.-smoothstep(150.,560.,dst);
          if(aspro>.075){ vec4 q1=ru3G(vM,nm,1./53.), q2=ru3G(vM,nm,1./13.);
            aspro+=((q1.g-.5)*.8+(q2.b-.5)*.45)*smoothstep(0.,.2,aspro);      // contorni frastagliati
            if(dst<260. && aspro>.13){ vec4 q3=ru3G(vM,nm,1./3.7), q4=ru3G(vM,nm,1./.9); aspro+=((q3.r-.5)*.42+(q4.a-.5)*.20*presso)*smoothstep(.12,.3,aspro)*(1.-smoothstep(120.,260.,dst)); } }   // da vicino il bordo si sbriciola in sassi e chiazze
          float roccia=smoothstep(mix(.3,.385,presso),mix(.52,.435,presso),aspro)*(1.-bt)*smoothstep(85.,125.,length(vM.xz-uLago));   // sugli argini del lago niente rocce
          vec3 rilievoSasso=vec3(0.), colSasso=vec3(0.), sassoN=vec3(0.); float spoglio=0.;
          if(roccia>.004){
            vec3 d1=vec3(0.),d2=vec3(0.); vec2 a=vec2(.5,.35+.4*ru.a), b=vec2(.5,.35+.4*ru.r); if(presso<.985){ a=sassoG(vM,nm,1./15.,d1,gX_,gY_); b=sassoG(vM,nm,1./61.,d2,gX_,gY_); }
            float nv=cengiaNeve(a.y*.5+b.y*.5-(aspro-.7)*.12, nm.y), trito=0.;
            nv=max(nv,smoothstep(.50,.62,ru.g*.55+a.y*.35+(nm.y-.80)*1.1)*smoothstep(.70,.86,nm.y)); nv=max(nv,smoothstep(1.02,1.14,nm.y*.70+a.y*.30+ru.g*.20+uFresca.w*.44)*step(.01,uFresca.w));
            { vec4 rc=ru3G(vM,nm,1./71.); nv=max(nv,smoothstep(.50,.58,rc.g*.55+rc.a*.30+a.y*.22)*smoothstep(.38,.62,nm.y)*(1.-presso)); }   // sui dossi tondi la neve resta a chiazze fra le gobbe
            colSasso=pietra(a.x*.65+b.x*.35, marmo(vM.xz), ru.b)*vec3(1.75,1.66,1.52)+vec3(.030,.028,.025);
            if(presso<.985){ // da lontano gli stessi strati, in una misura che si legge a questa distanza
              float kr=max(0.,log2(dst*uPixel/70.)), ka=floor(kr), kf=smoothstep(.25,.75,kr-ka), sc=.11*exp2(-ka); if(uFine<.5) kf=step(.5,kf); vec3 g1=vec3(0.),g2=vec3(0.); vec2 v1=vec2(0.), v2=vec2(0.); if(kf<.995) v1=stratoG(vM,nm,sc,g1,gX_,gY_); if(kf>.005) v2=stratoG(vM.zyx+9.1,nm.zyx,sc*.5,g2,gX_.zyx,gY_.zyx); vec2 st=mix(v1,v2,kf); st.x=(st.x-.48)*1.35+.48;
              colSasso=mix(colSasso,tintaSasso(st,marmo(vM.xz),ru.b)*vec3(1.02,1.05,1.08),.72); d1=d1*.6+mix(g1,g2.zyx,kf)*1.7;
              nv=max(nv,smoothstep(.53,.60,nm.y*.72+(st.x-.48)*.75+acc*.10+(a.y-.5)*.35)); }
            if(presso>.004){ // da vicino la pietra vera: strati e fratture a grandezza d'uomo, e zolle d'erba secca dove non e' a picco
              vec3 g1,g2; vec2 sv=stratoG(vM,nm,1./9.,g1,gX_,gY_), sp=stratoG(vM.xyz+5.3,nm,1./2.6,g2,gX_,gY_); if(dst>35.){ vec3 g4; float q=smoothstep(35.,120.,dst); vec2 sg=stratoG(vM.zyx*vec3(1.,1.,-1.)+vec3(ru.r,ru.g,ru.b)*3.+2.1,nm.zyx*vec3(1.,1.,-1.),1./29.,g4,gX_.zyx*vec3(1.,1.,-1.)+ruX*3.,gY_.zyx*vec3(1.,1.,-1.)+ruY*3.); sp=mix(sp,sg,q*.9); sv=mix(sv,sg,q*.5); g2=mix(g2,g4.zyx*vec3(-1.,1.,1.)*1.5,q); }   // piu' in la' gli strati si leggono grandi: la misura piccola si ripeteva a piastrelle
              vec2 st=vec2(sv.x*.2+sp.x*.8,mix(.47,sp.y,.8)); if(dst<40.){ vec3 g3; vec2 sf=stratoG(vM.zxy+1.7,nm.zxy,1./.95,g3,gX_.zxy,gY_.zxy); float k=1.-smoothstep(20.,40.,dst); st=mix(st,sf,.38*k); g2+=g3.yzx*.8; trito=(sf.x-.48)*k; } st.x=(st.x-.48)*1.55+.48; vec4 r4=RUR((vM.xz+vM.y*vec2(.4,.3))/9.,(gX_.xz+gX_.y*vec2(.4,.3))/9.,(gY_.xz+gY_.y*vec2(.4,.3))/9.);
              vec3 c=tintaSasso(st,marmo(vM.xz),r4.b)*1.15;
              float zolla=smoothstep(.50,.66,r4.r+(sp.x-.5)*.35+(nm.y-.72)*.7); c=mix(c,mix(vec3(.085,.066,.036),vec3(.27,.215,.125),clamp(sp.x*.9+r4.g*.3+trito*1.6-.12,0.,1.)),zolla*.8);
              colSasso=mix(colSasso,c,presso); d1=mix(d1,g1*.6+g2*1.3*(1.-zolla*.5),presso); d2*=1.-presso;
              nv=mix(nv,max(nv*smoothstep(.30,.55,sv.x+.25),smoothstep(.60,.72,nm.y*.62+sv.x*.38+(r4.a-.5)*.4)),presso);
              float orlo=mix(.5,.09,presso); nv=smoothstep(.5-orlo,.5+orlo,nv+((sp.x-.48)*.75+trito*.8)*presso*4.*nv*(1.-nv)+(sp.x-.48)*.35*presso); }   // la neve si ferma sugli appigli: bordo netto e sbriciolato, non sfocato
            { float mite=smoothstep(.70,.85,nm.y)*presso; if(mite>.01) nv=max(nv,mite*(1.-.82*smoothstep(.40,.68,RUR(vec2(vM.x+vM.z*.4,vM.z*.35-vM.x*.2)/.83,vec2(gX_.x+gX_.z*.4,gX_.z*.35-gX_.x*.2)/.83,vec2(gY_.x+gY_.z*.4,gY_.z*.35-gY_.x*.2)/.83).g*.5+RUR(vM.zx/.31,gX_.zx/.31,gY_.zx/.31).a*.3+ru.a*.2))); }   // sui prati poco ripidi l'erba buca una spolverata di neve, a ciuffi: a chiazze piene sembrava una mimetica
            roccia*=1.-nv; rilievoSasso=(d1+d2*.6)*roccia;
          }
          vec2 largo_=texture2D(uRumore,vM.xz/83.).gb; diffuseColor.rgb*=.95+.085*largo_.x;
          diffuseColor.rgb*=1.-bt*.05*smoothstep(.45,.75,largo_.y);               // neve piu' battuta e neve smossa
          diffuseColor.rgb*=mix(vec3(.955,.968,.99),vec3(1.025,1.015,1.),fr);             // la fresca e' piu' bianca del battuto
          float riparo=max(smoothstep(.12,.5,vD.z+(ru.b-.5)*.5),1.-smoothstep(150.,230.,length(vM.xz-vec2(470.,-1400.))));                               // 0 dorsale spazzata dal vento, 1 neve soffice al riparo del bosco
          // lastre di ghiaccio: poche, piccole e solo sul ripido, dove le lamine hanno portato via la neve (gli stessi conti di neve.js)
          float geloV=0.; if(bt>.01&&dst<420.){ float ripG=length(vN.xz/max(.2,vN.y)+vGo.yz); float g0_=texture2D(uRumore,vM.xz*vec2(.0045,.0068)).a; SE(g0_>.5 && marg>1. && smossa<1.) geloV=bt*smoothstep(.95,1.07,g0_+(texture2D(uRumore,vM.xz/vec2(410.,530.)).g-.5)*.42+(texture2D(uRumore,vM.xz/17.).b-.5)*.14+(texture2D(uRumore,vM.xz/3.1).g-.5)*.06+(smoothstep(.14,.36,ripG)-.6)*.3)*smoothstep(1.,3.,marg)*(1.-smoothstep(220.,420.,dst))*(1.-smossa); } geloV*=1.-nuova_; float gelo=geloV; ${GLSL_LASTRA_COLORE}
          // la pista a fine giornata: conche raschiate e lucide, cime di neve smossa; da lontano, dove i vertici non ci sono più, restano le macchie
          float usata=bt*uGobbe*(1.-.75*nuova_), conca=smoothstep(.03,-.2,go.x)*usata, cima=smoothstep(0.,.22,go.x)*usata, fianco=-dot(go.yz,normalize(uSole.xz+vec2(1e-4)))*bt, grumi=0.; SE(usata>0. && dst<150.) grumi=smoothstep(.46,.72,texture2D(uRumore,vM.xz/3.9).g*.6+texture2D(uRumore,vM.zx/1.7).r*.4)*usata*(1.-smoothstep(60.,150.,dst));
          diffuseColor.rgb*=mix(vec3(1.),vec3(.68,.77,.9),conca)*mix(vec3(1.),vec3(1.05,1.04,1.02),max(cima,grumi*.5))*(1.+clamp(fianco*.8,-.3,.18));   // in fondo alle conche arriva meno cielo, il fianco verso il sole ne prende di più: si leggono anche in ombra
          gelo=max(max(gelo*(1.-cima),las),conca*.38);
          SE(usata>0. && dst>110.) diffuseColor.rgb*=1.-usata*.05*smoothstep(110.,220.,dst)*smoothstep(.40,.70,texture2D(uRumore,vM.xz/17.).g);
          vec4 cruda=vec4(0.); if(dst<150.) cruda=neveCruda(vM.xz,13.);
          if(fr*qui>.002){
            vec2 cu=neveDa(cruda,max(riparo,.62-.6*macchie_)); diffuseColor.rgb*=1.+fr*qui*vec3(.22,.15,.06)*clamp(dot(cu,vec2(-.62,.55)),-.3,.3);      // le conche fra un accumulo e l'altro, azzurrine
          }
          // la pista battuta si deve capire da lontano: passate del gatto, bordo morbido, e il fuori pista più freddo e mosso
          float via=smoothstep(-1.1,1.3,marg), lontano=smoothstep(12.,80.,dst), fc=dstm/4.6;
          float passata=clamp(sin(fc*3.14159)*4.,-1.,1.)*(1.-smoothstep(.2,.6,fwidth(fc)))*(1.-.9*nuova_);
          diffuseColor.rgb*=1.+via*.035*passata*(.35+.65*lontano);
          diffuseColor.rgb*=mix(vec3(1.),vec3(1.03,1.018,.995),via*lontano);
          diffuseColor.rgb*=mix(vec3(1.),vec3(.965,.972,.985),(1.-via)*lontano*(1.-.5*vD.z))*(1.+fr*medio*acc*vec3(.07,.055,.03));
          SE(via<1. && lontano>0.) diffuseColor.rgb*=1.-(1.-via)*lontano*.065*smoothstep(.42,.75,texture2D(uRumore,vM.xz/190.).b)*vec3(1.,.75,.45);
          diffuseColor.rgb*=1.-(1.-smoothstep(0.,max(.9,fwidth(marg)*1.7),abs(marg+.45)))*.08*lontano*vec3(1.,.8,.45);
          // sui dossi ventati la neve e' sottile: spuntano sassi e ciuffi d'erba secca
          float posto_=smoothstep(.02,.05,ripido)*(1.-smoothstep(.16,.24,ripido))*(1.-smoothstep(.1,.3,vD.z))*(1.-smoothstep(90.,160.,dst))*(1.-smoothstep(-5.9,-5.4,marg))*smoothstep(-60.,60.,vM.y), dosso=0.;
          if(dst<160. && fr>.5){ SE(posto_>0.){ vec4 r6=RUD(vM.xz/37.,gX_.xz/37.,gY_.xz/37.); dosso=smoothstep(.58,.74,r6.r*.7+r6.b*.3)*posto_; } }
          if(dst<160. && fr>.5) SE(dosso>0.){ vec4 r5=RUD(vM.xz/2.3,gX_.xz/2.3,gY_.xz/2.3), r9=RUD(vM.zx/.62,gX_.zx/.62,gY_.zx/.62);   // stesso disegno in src/alberi.js, ventata()
            float v5=r5.a*.55+r5.g*.45+dosso*.10, densa=smoothstep(.53,.74,v5+(r9.g-.5)*.20)*dosso, fili=max(RUD(vec2(vM.x+vM.z*.45,vM.z*.22)/.21,vec2(gX_.x+gX_.z*.45,gX_.z*.22)/.21,vec2(gY_.x+gY_.z*.45,gY_.z*.22)/.21).g,RUD(vec2(vM.z-vM.x*.6,vM.x*.24)/.17,vec2(gX_.z-gX_.x*.6,gX_.x*.24)/.17,vec2(gY_.z-gY_.x*.6,gY_.x*.24)/.17).a),
              vicino9=1.-smoothstep(10.,38.,dst), rada=smoothstep(.50,.80,mix(RUD(vM.xz/2.3,gX_.xz*8./2.3,gY_.xz*8./2.3).a,RUD(vM.xz/9.+.3,gX_.xz/9.,gY_.xz/9.).g,.5)+dosso*.12)*dosso, ciuffi=smoothstep(.46,.72,RUD(vec2(vM.x+vM.z*.4,vM.z*.35-vM.x*.2)/.83,vec2(gX_.x+gX_.z*.4,gX_.z*.35-gX_.x*.2)/.83,vec2(gY_.x+gY_.z*.4,gY_.z*.35-gY_.x*.2)/.83).g*.55+r9.a*.45), spunta=mix(rada*(.10+.62*ciuffi),densa*(.08+.80*ciuffi)*(.55+.9*smoothstep(.40,.75,fili)),vicino9); spunta=min(spunta,.85)*(1.-smoothstep(.15,.95,uFresca.w+(r9.a-.5)*.5)*.94); spoglio=spunta;   // steli che bucano la neve, radi ai bordi e fitti al centro: una macchia piena sembrava una mimetica
            diffuseColor.rgb*=mix(vec3(1.),vec3(.90,.875,.83),smoothstep(.44,.66,v5)*dosso*.8);      // sotto un velo di neve si intuisce il prato
            diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.36,.27,.14),vec3(.17,.135,.085),smoothstep(.35,.65,r9.a))*(.7+.6*r9.r),spunta*.92); }
          // il pietrisco sotto le rocce: punte scure che bucano la neve
          float px=fwidth(vM.x)+fwidth(vM.z); if(carta.a>.02 && dst<220.) SE(ru.a>.42 && bt<1.){ vec4 r7=RUS(vM.xz/3.1,gX_.xz/3.1,gY_.xz/3.1), r8=RUS(vM.zx/1.3,gX_.zx/1.3,gY_.zx/1.3);
            float campo=smoothstep(.56,.80,RUS(vM.xz/23.,gX_.xz/23.,gY_.xz/23.).a+(r7.g-.5)*.22)*smoothstep(.02,.3,carta.a)*smoothstep(.42,.62,ru.a)*(1.-bt)*(1.-smoothstep(130.,220.,dst))*(1.-.92*smoothstep(.2,1.,uFresca.w+(r8.r-.5)*.6));
            if(campo>.01){ float velo=0.; vec3 ps=vec3(0.); vec4 sS=vec4(0.);   // sassi uno per uno, di tre misure: ognuno ha la sua faccia, il lato in ombra e la neve che gli si assottiglia attorno
              for(int k=0;k<3;k++){ float L=k==0?1.05:k==1?.46:.21; if(px>L*.30) break; vec2 q=vM.xz/L+float(k)*vec2(7.3,3.1), c0=floor(q);
                for(int b=-1;b<=1;b++) for(int a=-1;a<=1;a++){ vec2 c=c0+vec2(a,b); vec3 h=fract(sin(vec3(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3)),dot(c,vec2(113.5,271.9)))+float(k)*9.1)*43758.5453);
                  float r=(.12+.30*h.z*h.z)*smoothstep(1.02-campo*.62,1.10-campo*.42,fract(h.x*31.7+h.y*17.3)+.10); if(r<.03) continue; vec2 d=q-c-.5-(h.xy-.5)*.55; float g=h.x*6.28, cg=cos(g), sg=sin(g); d=vec2(d.x*cg-d.y*sg,(d.x*sg+d.y*cg)*(1.15+.7*h.y));
                  vec2 e=vec2(max(abs(d.x),abs(d.x*.5+d.y*.866)),abs(d.x*.5-d.y*.866)); float m=max(e.x,e.y)+(r8.b-.5)*.10*r+(r7.a-.5)*.16*r, or=max(px/L*.7,.012); velo=max(velo,(1.-smoothstep(r*.8,r*2.1,m))*.8);
                  float co=1.-smoothstep(r-or,r+or,m); if(co>sS.x){ vec2 v=d/max(r,.01); float f=smoothstep(.25,.95,m/r); v=vec2(v.x*cg+v.y*sg,-v.x*sg+v.y*cg)*f*.9+(h.yz-.5)*.9; sS=vec4(co,h.z,v); } } }
              diffuseColor.rgb*=1.-vec3(.17,.155,.12)*max(velo*(1.-sS.x),campo*.16);
              if(sS.x>.01){ vec3 cs=mix(vec3(.16,.145,.125),vec3(.37,.335,.285),fract(sS.y*7.7))*(.72+.62*r8.a)*(1.-.35*smoothstep(.2,1.1,length(sS.zw))); float cappa=smoothstep(.30,.62,r7.r*.5+r8.g*.5+dot(sS.zw,vec2(-.35,.28))-.12); sS.x*=1.-cappa*.75; diffuseColor.rgb=mix(diffuseColor.rgb,cs,sS.x*.95); sassoN=vec3(sS.zw,sS.x); spoglio=max(spoglio,sS.x); }
              else if(px>.14) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.30,.26),campo*.16*smoothstep(.45,.6,r8.a)); } }
          diffuseColor.rgb=mix(diffuseColor.rgb,colSasso,roccia);
          float selva=dst<600. ? vD.z : mix(vD.z,smoothstep(.35,.65,texture2D(uBosco,(vM.xz-uBoscoDa+(ru.rb-.5)*12.)/uBoscoDim).r)*smoothstep(.02,.35,vD.z)*(1.-smoothstep(-5.5,-3.,marg)),smoothstep(600.,1200.,dst));   // lontano: contorni veri del bosco (paesaggio.js)
          diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.44,.5,.56),vec3(.075,.080,.062),smoothstep(700.,1250.,dst)),selva*smoothstep(90.,420.,dst));  // da lontano il suolo del bosco e' scuro
          diffuseColor.rgb*=1.-.14*vD.z; diffuseColor.rgb*=1.-clamp(vD.y-6.,0.,.5); vec3 buche_=vec3(0.); float cade_=smoothstep(.06,.40,vD.z)*(1.-smossa)*(1.-bt)*(1.-roccia)*(1.-smoothstep(.1,.9,uFresca.w))*(1.-smoothstep(16.,42.,dst)); vec4 grana_=texture2D(uRumore,vM.zx/.31); vec2 a2X=dFdx(grana_.rb)*fil_, a2Y=dFdy(grana_.rb)*fil_; if(cade_>.01){ vec4 a1=RUB(vM.xz/1.9,gX_.xz/1.9,gY_.xz/1.9), a2=grana_; vec4 a3=RUB(vM.xz/.083+a2.rb*.6,gX_.xz/.083+a2X*.6,gY_.xz/.083+a2Y*.6); float aghi=smoothstep(.50,.74,a1.g*.62+a2.a*.38), punti_=smoothstep(.62,.76,a3.g*.7+a3.b*.3+(a1.b-.5)*.22+aghi*.08)*(1.-smoothstep(4.,13.,dst)); diffuseColor.rgb*=1.-vec3(.05,.085,.13)*aghi*cade_; diffuseColor.rgb*=1.-vec3(.42,.50,.60)*punti_*aghi*cade_;
            { float tk=cade_*smoothstep(.10,.45,vD.z)*(1.-smoothstep(12.,30.,dst)); if(tk>.01){ buche_=(tonfi(vM.xz,1.35,.62)+tonfi(vM.zx+3.7,.52,.48).yxz*vec3(.8,.8,.6))*tk; diffuseColor.rgb*=1.-vec3(.20,.15,.09)*min(1.,buche_.z); } } vec2 q0=vM.xz/.46, c0=floor(q0), h0=fract(sin(vec2(dot(c0,vec2(127.1,311.7)),dot(c0,vec2(269.5,183.3))))*43758.5453), p0=(fract(q0)-.5)*.46-(h0-.5)*.24; float g0=h0.x*37.7, lu=.025+.085*h0.y, fi=abs(gX_.x)+abs(gY_.x)+abs(gX_.z)+abs(gY_.z); vec2 d0=vec2(cos(g0),sin(g0)); float l0=length(p0-d0*clamp(dot(p0,d0),-lu,lu)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.125,.08),step(.38,fract(h0.x*7.13+h0.y*3.7))*(1.-smoothstep(.0022,.0022+fi*.8+.001,l0))*min(1.,.006/(fi+.0005))*cade_*.85); }   // sotto gli alberi: aghi caduti a chiazze e rametti; una nevicata li copre
          // la neve sciolta dei mucchi: grumi di quaranta, quindici e cinque centimetri, uguali anche sui fianchi ripidi; fra l'uno e l'altro c'è ombra
          float canale_=smossa*clamp(vD.x-.02,0.,1.), sciolta_=max(clamp(vD.y-6.,0.,1.),canale_)*(1.-smoothstep(60.,140.,dst)); vec3 grumi_=vec3(0.); if(sciolta_>.01){ vec3 p0=vM; float px=length(abs(gX_)+abs(gY_)); vec4 a=nG(p0*2.6), b=nG(p0.zxy*6.8+3.), c=nG(p0*19.+7.), e=nG(p0.yzx*62.); float kb=1.-smoothstep(.05,.16,px), kc=1.-smoothstep(.016,.055,px), ke=1.-smoothstep(.005,.018,px);
            grumi_=(a.xyz*.34+b.yzx*.40*kb+c.xyz*.36*kc+e.zxy*.22*ke)*sciolta_; float fossa=(1.-smoothstep(.18,.52,a.w))*.5+(1.-smoothstep(.15,.5,b.w))*.6*kb+(1.-smoothstep(.15,.5,c.w))*.45*kc; diffuseColor.rgb*=1.-sciolta_*(fossa*vec3(.20,.155,.10)*(1.+.9*canale_)+canale_*vec3(.055,.045,.03)); }
          diffuseColor.rgb*=1.-pd.z*vec3(1.,.84,.62);`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(mix(roughnessFactor,.52,gelo),.15+.19*smoothstep(12.,120.,dst),lasLuce),.95,roccia);')
        .replace('#include <normal_fragment_maps>', `
          { float per=.052, fw=fwidth(lat/per), k=bt*(1.-smossa)*(1.-smoothstep(.12,.34,fw))*(1.-smoothstep(7.,19.,dst));
            k*=1.-nuova_; float riga=k>.001 ? cos(lat/per*6.28318)*.15*k*(1.-max(gelo*.8,las))*(1.-smoothstep(.04,.45,uGobbe*(.7+.6*ru.g)))*(.65+.5*texture2D(uRumore,vM.xz*vec2(.15,.12)).r) : 0.;
            float vic=1.-smoothstep(9.,28.,dst), l1=1.-smoothstep(30.,120.,dst), cuscini=max(riparo,.62-.6*macchie_), aperta=mix(.47,.27,cuscini), zona_=mix(.34,1.,smoothstep(.40,.60,largo_.y));   // zona_: il vento lavora a chiazze, fra una e l'altra la neve resta liscia
            vec2 gr=vec2(0.);
            if(dst<150.){
              gr=neveDa(cruda,cuscini)*(mix(.05,aperta*zona_,fr)+.10*ciglio)*l1;                                          // creste del vento, o cuscini nel bosco
              if(fr*l1>.02) gr+=neveTrama(vM.xz+31.,47.,mix(.4,1.,cuscini))*.26*zona_*fr*l1;                          // lo stesso disegno in grande
              if(usata>.01 && dst<90.) gr+=neveTrama(vM.xz*.97+vM.zx*.13,3.4,.9)*usata*(.10+.26*max(cima,grumi))*(1.-smoothstep(35.,90.,dst));   // la neve smossa sulle cime
              if(uNeveFine>.5 && dst<28.) gr+=neveTrama(vM.xz+vM.zx*.21,2.7,max(riparo,ciglio))*(.16*fr+.34*ciglio+.035*bt)*vic;   // increspature e zolle
              if(uFine>.5 && dst<11.){ float qv=1.-smoothstep(4.,11.,dst); gr+=neveTrama(vM.zx*1.03+vM.xz*.33,.74,.88)*(.30*fr+.13*bt)*(1.-gelo)*qv;   // a un passo si vedono i grani: croste, fiocchi, briciole
                if(uFine>1.5 && dst<5.) gr+=neveTrama(vM.xz*.91-vM.zx*.4,.19,1.)*(.26*fr+.15*bt)*(1.-gelo)*(1.-smoothstep(1.8,5.,dst)); } }
            float cordone=(fract(fc+.5)-.5)*4.6; riga+=cordone*7.*exp(-cordone*cordone*26.)*.22*(1.-.85*nuova_)*via*(1.-smoothstep(30.,70.,dst))*step(fwidth(fc),.3);   // il cordolo fra una passata del gatto e l'altra
            if(dst>30.) gr+=ventata_(vM.xz,dst,riparo)*mix(.045,(.32-.11*acc)*zona_,fr)*smoothstep(30.,115.,dst);   // la pelle del vento, nitida a ogni distanza
            gr+=buche_.xy; gr=mix(gr,gr*.12+lasGr,lasLuce); gr=gr*(1.-.6*min(1.,pd.z*2.))*(1.-.85*sciolta_)+pd.xy;
            vec3 lato=normalize(vec3(vN.z,0.,-vN.x)+vec3(1e-4)); normal=normalize(mix(normal,(viewMatrix*vec4(nm,0.)).xyz,medio)); normal=normalize(normal-(viewMatrix*vec4(vGo.y,0.,vGo.z,0.)).xyz*1.15*(1.-medio)-(viewMatrix*vec4(goL.y,0.,goL.z,0.)).xyz);
            normal=normalize(normal-(viewMatrix*vec4(gr.x,0.,gr.y,0.)).xyz-riga*normalize((viewMatrix*vec4(lato,0.)).xyz)+(viewMatrix*vec4(rilievoSasso,0.)).xyz*1.3-(viewMatrix*vec4(grumi_-nm*dot(grumi_,nm),0.)).xyz); if(sassoN.z>.01) normal=normalize(mix(normal,normalize((viewMatrix*vec4(nm+vec3(sassoN.x,0.,sassoN.y)*.95,0.)).xyz),sassoN.z)); }`)
        .replace('#include <opaque_fragment>', `
          { vec3 V=normalize(vViewPosition), S=(viewMatrix*vec4(uSole,0.)).xyz, H=normalize(V+S);
            float diretta=dot(reflectedLight.directDiffuse,vec3(.33)), accesa=smoothstep(.12,.5,diretta)*(1.-roccia)*(1.-spoglio)*(1.-lasLuce);
            // i cristalli: ognuno con la sua faccetta; di più nella fresca. Nei livelli alti la faccetta cresce con la distanza, così luccica anche lontano
            float passo=log2(max(1.,max(length(dFdx(vM.xz)),length(dFdy(vM.xz)))*110.)), l0=floor(passo), br=0., quanti=.8-.18*(1.-smoothstep(-2.8,-.6,vD.y));
            SE(accesa>0. && dst<(uDettaglio>1.5?120.:18.)) for(int k=0;k<2;k++){
              float l=l0+float(k), peso=k==0?1.-fract(passo):fract(passo); if(uDettaglio<1.5){ l=0.; peso=.5*(1.-smoothstep(5.,18.,dst)); }
              vec2 cel=floor(vM.xz*140./exp2(l))+l*17.; float c_=step(quanti+.012*min(l,6.),hh(cel+13.1))*peso; SE(c_>0.){ float r1=hh(cel), r2=hh(cel+91.7);
              vec3 gm=normalize(vec3(r1-.5,.62,r2-.5));
              br+=pow(max(dot((viewMatrix*vec4(gm,0.)).xyz,H),0.),uDettaglio>1.5?120.:260.)*c_; } }
            if(uDettaglio>1.5) br*=1.-smoothstep(35.,120.,dst);
            outgoingLight+=vec3(1.,.95,.86)*br*(uDettaglio>1.5?22.:9.)*accesa; }
          { vec3 V=normalize(vViewPosition);   // controsole la luce entra nella neve e ne esce appena oltre il bordo: orli e creste si accendono invece di finire di colpo
            float lu=dot(normal,directionalLights[0].direction), contro=pow(max(0.,dot(-V,directionalLights[0].direction)),3.); outgoingLight+=diffuseColor.rgb*directionalLights[0].color*insGrande*vec3(.92,.98,1.05)*(1.-roccia)*(1.-spoglio)*(.012+.075*contro)*smoothstep(-.45,.05,lu)*(1.-smoothstep(.05,.55,lu)); }
          #include <opaque_fragment>
          if(uSpecchia>.5 && lasLuce>.02 && dst<140.){ float sv_=1.-clamp(dot(normalize((viewMatrix*vec4(vN,0.)).xyz),normalize(vViewPosition)),0.,1.); gl_FragColor.a=min(gl_FragColor.a,1.-min(1.,lasLuce*1.25)*(.07+.80*sv_*sv_*sv_*sv_)); } // il ghiaccio nudo specchia chi ci passa sopra`)
    }
    return m
  }

  terreno() {
    this.gobbe = new Gobbe(this)
    this.matNeve = this.materialeNeve(); this.tasselli = new Map(); this.blocchi = new Map(); this.gruppoNeve = new THREE.Group(); this.scena.add(this.gruppoNeve)
    this.nx = Math.ceil((this.max[0] - this.min[0]) / TASS); this.nz = Math.ceil((this.max[1] - this.min[1]) / TASS)
    this.coda = []; this.fuochi = []
  }

  /** `lati`: quanti tasselli prende per lato (i blocchi lontani sono un disegno solo). */
  *tassello(i, j, n, lati = 1) {
    const passo = TASS * lati / n, x0 = this.min[0] + i * TASS, z0 = this.min[1] + j * TASS, W = n + 1, E = n + 3
    const vano = passo < 2.6 ? this.vano : null, alt = new Float32Array(E * E), mar = new Float32Array(E * E), lat = new Float32Array(E * E), p = {}
    for (let b = 0; b < E; b++) { if (b % 2) yield; for (let a = 0; a < E; a++) {
      const x = Math.min(this.max[0], x0 + (a - 1) * passo), z = Math.min(this.max[1], z0 + (b - 1) * passo), k = b * E + a
      this.piste.vicina(x, z, p); mar[k] = p.margine; lat[k] = p.lat; alt[k] = this.quotaNeve(x, z, p.margine); if (vano) alt[k] = vano(x, z, alt[k])
    } }
    const nV = W * W + 4 * W, pos = new Float32Array(nV * 3), nor = new Float32Array(nV * 3), dati = new Float32Array(nV * 3)
    const gob = passo < 2.6 ? new Float32Array(nV * 3) : null // le gobbe della pista: il vertice sa quanto alzarsi, l'ora lo decide
    const rado = passo > 5.01 // il bosco al suolo serve solo a distanza
    for (let b = 0; b < W; b++) { if (b % 4 === 1) yield; for (let a = 0; a < W; a++) {
      const k = b * W + a, e = (b + 1) * E + a + 1, x = Math.min(this.max[0], x0 + a * passo), z = Math.min(this.max[1], z0 + b * passo)
      pos.set([x, alt[e], z], k * 3); if (gob && mar[e] > 0.4) this.gobbe.dati(x, z, gob, k * 3)
      const nx = alt[e - 1] - alt[e + 1], nz = alt[e - E] - alt[e + E], ny = 2 * passo, L = Math.hypot(nx, ny, nz); nor.set([nx / L, ny / L, nz / L], k * 3)
      dati.set([lat[e], Math.max(-4, Math.min(4, mar[e])), rado || (a % 4 === 0 && b % 4 === 0) ? this.bosco(x, z, alt[e], mar[e]) : 0], k * 3)
    } }
    if (!rado) for (let b = 0; b < W; b++) for (let a = 0; a < W; a++) { // il bosco calcolato ogni quattro e sfumato in mezzo
      const a0 = a - (a % 4), b0 = b - (b % 4), a1 = Math.min(n, a0 + 4), b1 = Math.min(n, b0 + 4), u = (a - a0) / 4, v = (b - b0) / 4, g = (A, B) => dati[(B * W + A) * 3 + 2]
      if (a % 4 || b % 4) dati[(b * W + a) * 3 + 2] = (g(a0, b0) * (1 - u) + g(a1, b0) * u) * (1 - v) + (g(a0, b1) * (1 - u) + g(a1, b1) * u) * v
    }
    // un orlo verso il basso chiude le fessure fra tasselli di finezza diversa
    let v = W * W
    for (const [da, di] of [[0, 1], [n * W, 1], [0, W], [n, W]]) {
      for (let t = 0; t < W; t++) { const s = da + t * di; pos.set([pos[s * 3], pos[s * 3 + 1] - 1 - passo * 0.5, pos[s * 3 + 2]], v * 3); nor.set(nor.subarray(s * 3, s * 3 + 3), v * 3); dati.set(dati.subarray(s * 3, s * 3 + 3), v * 3); if (gob) gob.set(gob.subarray(s * 3, s * 3 + 3), v * 3); v++ }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('dati', new THREE.BufferAttribute(dati, 3)); if (gob) g.setAttribute('gobba', new THREE.BufferAttribute(gob, 3)); g.setIndex(indiceNeve(n)); g.computeBoundingSphere()
    const o = new THREE.Mesh(g, this.matNeve); o.receiveShadow = true; o.userData.n = n; o.matrixAutoUpdate = o.matrixWorldAutoUpdate = false; return o
  }

  /** Sceglie la finezza di ogni tassello; ne rifà pochi per volta, così non si vedono scatti. */
  aggiornaNeve(x, z, tutto) {
    if (tutto || (!this.coda.length && !this.inCorso)) {
      this.coda.length = 0; this.inCorso = null
      for (let J = 0; J < this.nz; J += BLOCCO) for (let I = 0; I < this.nx; I += BLOCCO) { const qui = this.coda.length, blocco = this.blocchi.get(J * 100 + I); let grosso = true, vicina = 1e9
      for (let j = J; j < Math.min(this.nz, J + BLOCCO); j++) for (let i = I; i < Math.min(this.nx, I + BLOCCO); i++) {
        const cx = this.min[0] + (i + 0.5) * TASS, cz = this.min[1] + (j + 0.5) * TASS, o = this.tasselli.get(j * 100 + i); let d = Math.hypot(cx - x, cz - z); for (const f of this.fuochi) d = Math.min(d, Math.hypot(cx - f[0], cz - f[1])); d /= qualita.ora.neve
        let n = d < 118 ? 128 : d < 185 ? 64 : d < 420 ? 32 : d < 900 ? 16 : 8
        if (o && n < o.userData.n && d < (o.userData.n === 128 ? 140 : o.userData.n === 64 ? 215 : o.userData.n === 32 ? 470 : 980)) n = o.userData.n // un margine, per non fare avanti e indietro
        if (n > 8) grosso = false; vicina = Math.min(vicina, d); if (!o || o.userData.n !== n) this.coda.push([d, i, j, n])
      }
      if (grosso) { this.coda.length = qui; if (!blocco) this.coda.push([vicina, I, J, 0]) } } // tutto lontano: un pezzo solo invece di sedici
      this.coda.sort((a, b) => b[0] - a[0])
    }
    // un tassello fine costa: si fa a fettine di pochi millesimi, il fotogramma non aspetta
    const fine = performance.now() + 5
    while (this.coda.length || this.inCorso) {
      if (!this.inCorso) { const [, i, j, n] = this.coda.pop(); this.inCorso = { i, j, n, g: n ? this.tassello(i, j, n) : this.tassello(i, j, 8 * BLOCCO, BLOCCO) } }
      let r; do r = this.inCorso.g.next(); while (!r.done && (tutto || performance.now() < fine))
      if (r.done) { this.posaTassello(this.inCorso, r.value); this.inCorso = null }
      if (!tutto && performance.now() >= fine) break
    }
  }
  posaTassello({ i, j, n }, o) {
    const k = j * 100 + i, togli = (o) => { this.gruppoNeve.remove(o); o.geometry.dispose() }, figli = (I, J) => { const f = []; for (let b = J; b < Math.min(this.nz, J + BLOCCO); b++) for (let a = I; a < Math.min(this.nx, I + BLOCCO); a++) f.push(b * 100 + a); return f }
    this.gruppoNeve.add(o)
    if (!n) { this.blocchi.set(k, o); for (const f of figli(i, j)) if (this.tasselli.has(f)) { togli(this.tasselli.get(f)); this.tasselli.delete(f) } return }
    const vecchio = this.tasselli.get(k); if (vecchio) togli(vecchio); this.tasselli.set(k, o)
    const I = i - i % BLOCCO, J = j - j % BLOCCO, B = this.blocchi.get(J * 100 + I); if (!B) return
    const F = figli(I, J).map((f) => this.tasselli.get(f)), pronti = F.every(Boolean); for (const f of F) if (f) f.visible = pronti; if (pronti) { togli(B); this.blocchi.delete(J * 100 + I) } // il blocco se ne va quando ci sono tutti i suoi pezzi
  }

  /** Prepara un po' per volta posti lontani dove si sta per arrivare (la salita breve): neve fine, bosco e rifugi. [[x, z], …], l'ultimo è la cima. */
  scalda(posti) {
    this.fuochi = posti; this.coda.length = 0; this.inCorso = null; const q = this.daScaldare = []
    for (const [x, z] of posti) for (let J = Math.max(0, Math.floor((z - 760 - this.min[1]) / TASS / 2)); J <= Math.min(Math.ceil(this.nz / 2) - 1, (z + 760 - this.min[1]) / TASS / 2); J++) for (let I = Math.max(0, Math.floor((x - 760 - this.min[0]) / TASS / 2)); I <= Math.min(Math.ceil(this.nx / 2) - 1, (x + 760 - this.min[0]) / TASS / 2); I++) if (!this.boschi.lontani.has(J * 100 + I)) q.push([Math.hypot(this.min[0] + (I * 2 + 1) * TASS - x, this.min[1] + (J * 2 + 1) * TASS - z), I, J])
    q.sort((a, b) => b[0] - a[0])
  }
  scaldaUnPoco() {
    const q = this.daScaldare, B = this.boschi, fine = performance.now() + 2.5; let r
    while (q?.length && performance.now() < fine) {
      const [, I, J] = q[q.length - 1], k = J * 100 + I; if (B.lontani.has(k)) { q.pop(); continue }
      let manca = false; for (let j = J * 2; j < Math.min(this.nz, J * 2 + 2) && !manca; j++) for (let i = I * 2; i < Math.min(this.nx, I * 2 + 2); i++) if (!B.foreste.has(j * 100 + i)) { B.foresta(i, j); manca = true; break }
      if (!manca) { q.pop(); B.lontani.set(k, B.cartelli(I, J)) }
    }
    const f = this.fuochi.at(-1); if (f && !q?.length && (r = this.case.find((c) => this.manca(c, ...f)))) this.aggiornaRifugi(...f)
  }
  casella(x, z) { return Math.floor((z - this.min[1]) / TASS) * 100 + Math.floor((x - this.min[0]) / TASS) }
  /** È tutto pronto attorno a un posto scaldato? */
  pronta(x, z) { return !this.coda.length && !this.inCorso && !this.daScaldare?.length && !this.case.some((c) => this.manca(c, x, z)) }
  /** Un rifugio da montare, visto da (x, z)? La neve attorno serve solo da vicino, come in aggiornaRifugi. */
  manca(c, x, z) { const d = Math.hypot(c.p[0] - x, c.p[1] - z); return d < 900 && (!c.o || (d < 420 && !c.neve)) }

  // ───────── Bosco (src/alberi.js)
  piantaBosco() { this.boschi = new Bosco(this); this.foreste = this.boschi.foreste; this.mughi = new Mughi(this) }

  /** C'è un tronco, un muro o un pilone entro un metro e mezzo? Restituisce il punto da cui allontanarsi. */
  urto(x, z) {
    const i = Math.floor((x - this.min[0]) / TASS), j = Math.floor((z - this.min[1]) / TASS), f = this.foreste.get(j * 100 + i)
    if (f && !this.senzaAlberi) for (let k = 0; k < f.length; k += 5) if (Math.abs(f[k] - x) < 1.2 && Math.abs(f[k + 2] - z) < 1.2 && !this.boschi.carico.spezzato(f[k], f[k + 2])) return [f[k], f[k + 2]]
    for (const imp of this.impianti) for (const p of imp.piloni) if (Math.abs(p.x - x) < 1.1 && Math.abs(p.z - z) < 1.1) return [p.x, p.z]
    const passa = this.aPiedi || (this.brecce?.rotti.size && this.brecce.aperto(x, z)); if (!passa) for (const c of this.case) { const q = urtoMuri(c, x, z, this.terrazze?.su); if (q) return q }
    const giu = this.crolli?.giu.length && this.crolli.tocca(x, z); if (giu) return giu
    if (!passa) for (const i of this.impianti) for (const a of i.annessi) if (Math.hypot(a.x - x, a.z - z) < Math.min(a.D.w, a.D.d) / 2 + 1) return [a.x, a.z]
    return this.segni?.urto(x, z) ?? (passa && !this.aPiedi ? null : this.paese?.urto(x, z)) ?? this.paesaggio.urto(x, z)
  }

  // ───────── Impianti di risalita
  puntoFune(imp, s) { return [imp.valle[0] + imp.ux * s, imp.valle[1] + imp.uz * s] }
  quotaFune(imp, s) { return quotaFune(imp.sostegni, imp.curve, s) }
  *risalite() { // una risalita per volta (vedi costruisci)
    const I = this.funi
    for (const imp of this.impianti) {
      const suolo = (s) => this.altezza(...this.puntoFune(imp, s))
      // la fune esce piatta da sotto la stazione, sale a un primo pilone basso e poi prende la sua altezza
      const linea = sostegni(imp, suolo, inStazione(imp)), P = linea.P; imp.sostegni = P; imp.curve = linea.curve; imp.conto = linea // piloni veri e altezze: src/linea.js
      const yaw = Math.atan2(imp.ux, imp.uz), lx = imp.uz, lz = -imp.ux
      imp.punto = (s) => this.puntoFune(imp, s); imp.quota = (s) => this.quotaFune(imp, s); imp.giro = () => yaw; imp.suolo = (x, z) => this.altezza(x, z); imp.margine = (x, z) => this.piste.vicina(x, z, {}).margine; imp.sbarra = (a, b, c, d) => this.barriere?.tocca(a, b, c, d); imp.pali = P.map(([s], i) => [s, imp.curve[i]]).slice(2, -2)
      imp.proietta = (x, z) => { const dx = x - imp.valle[0], dz = z - imp.valle[1]; return [Math.min(imp.L, Math.max(0, dx * imp.ux + dz * imp.uz)), dx * lx + dz * lz] }
      I.monta(imp, this.scena) // piloni e veicoli
      const cartelli = cartelliPiloni(imp.piloni.map((p, i) => ({ m: p.base, n: i + 1 }))); if (cartelli) this.scena.add((imp.cartelli = cartelli))

      // la fune: un anello solo, su da una parte e giù dall'altra, attorno alle due pulegge
      for (const f of I.funi(imp)) this.scena.add(f)

      // stazioni: l'asse z locale guarda fuori dalla linea
      for (const { capo, D, x, z } of imp.annessi) {
        const v = capo === 'valle' ? -1 : 1, g = Math.atan2(imp.ux * v, imp.uz * v) + (D.giro ?? 0), c = Math.cos(g), s = Math.sin(g), y = D.tipo === 'terrapieno' ? this.altezza(...imp[capo]) : this.altezza(x, z)
        const o = annesso({ ...D, x: 0, z: 0, lato: Math.sign(D.x) }, { suolo: (a, b) => this.altezza(x + a * c + b * s, z - a * s + b * c) - y }); o.position.set(x, y, z); o.rotation.y = g; this.scena.add(o); (this.stazioni ??= []).push(o); iscrivi(o)
      }
      imp.quote = [imp.valle, imp.monte].map((p) => Math.round(this.altezza(p[0], p[1]) + this.M.h0))
      for (const capo of ['valle', 'monte']) { const o = I.posaStazione(imp, capo, true); this.scena.add(o); (this.stazioni ??= []).push(o); iscrivi(o); const m = mucchi(this, o); if (m) this.scena.add(m) }
      yield
    }
    this.innevamento(); this.scena.add(provini())
    // la neve al piede di piloni e cannoni è quella del terreno (src/appoggio.js), non un mucchietto appoggiato sopra
    for (const imp of this.impianti) imp.piedi?.removeFromParent()
    this.cumuli = cumuli(this, [...this.impianti.flatMap((i) => i.piloni.map((p) => ({ x: p.x, z: p.z, r: 0.62, alto: 0.46, largo: 2.3, zoccolo: [1.08, 0.24] }))), ...this.cannoni.flatMap((c) => c.lista.map((p) => ({ x: p.x, z: p.z, r: 0.4, alto: 0.32, largo: 1.6, zoccolo: [0.6, 0.12] })))])
    this.scena.add(...this.cumuli)
  }

  /** Lance e cannoni lungo gli impianti, sul bordo delle piste e mai in mezzo. */
  innevamento() {
    const posti = [[], []], p = {}
    let k = 0
    for (const imp of this.impianti) {
      const lx = imp.uz, lz = -imp.ux
      for (let s = 45, fatti = 0; s < imp.L - 40 && fatti < 7; s += 70) {
        let scelto = null
        for (const lat of [10, -10, 15, -15, 22, -22, 30, -30]) {
          const [bx, bz] = this.puntoFune(imp, s), x = bx + lx * lat, z = bz + lz * lat, m = this.piste.vicina(x, z, p).margine
          if (m < -1.6 && m > -7) { scelto = [x, z]; break }
        }
        if (!scelto) continue
        const [x, z] = scelto, m = (dx, dz) => this.piste.vicina(x + dx, z + dz, p).margine
        const verso = Math.atan2(m(3, 0) - m(-3, 0), m(0, 3) - m(0, -3)) // guardano la pista
        posti[k++ % 2].push({ x, z, verso }); fatti++
      }
    }
    // i modelli stanno in src/macchine.js; la scorta decide quanto dettaglio dare a ognuno e respinge chi ci va addosso
    const S = scorta(this.scena), e = 0.8, h = (x, z) => this.altezza(x, z)
    this.cannoni = posti.map((lista, i) => { const o = { tipo: 'macchine', quanti: [4, 9, 40] }, due = i ? [S.modello('ventolaNuova', ventolaNuova, o), S.modello('ventola', ventola, o)] : [S.modello('lanciaNuova', lanciaNuova, o), S.modello('lancia', lancia, o)]; for (const [k, c] of lista.entries()) Object.assign(S.ostacolo(c.x, c.z, 0.5), { e: due[k % 3 === 2 ? 1 : 0].metti({ x: c.x, z: c.z, y: h(c.x, c.z) - 0.03, giro: c.verso, gx: (h(c.x + e, c.z) - h(c.x - e, c.z)) / (2 * e), gz: (h(c.x, c.z + e) - h(c.x, c.z - e)) / (2 * e) }) }); return { lista } })
  }

  muoviImpianti(x, z, t, y = 0) {
    for (const imp of this.impianti) this.funi.muoviLinea(imp, x, y, z, t)
  }

  // ───────── Rifugi: si costruiscono quando ci arrivi vicino
  rifugi() {
    this.case = this.M.rifugi.map((r) => {
      let best = null, d2 = 1e9
      for (const p of this.M.piste) for (const [x, z] of p.p) { const d = Math.hypot(x - r.p[0], z - r.p[1]); if (d < d2 && d > 12) { d2 = d; best = [x, z] } }
      const rot = r.rot ?? (best && d2 < 160 ? Math.atan2(best[0] - r.p[0], best[1] - r.p[1]) : Math.atan2(this.grezza(r.p[0] - 6, r.p[1]) - this.grezza(r.p[0] + 6, r.p[1]), this.grezza(r.p[0], r.p[1] - 6) - this.grezza(r.p[0], r.p[1] + 6)))
      return { ...r, rot, o: null }
    })
  }
  /** tutto: true = tutti adesso; 1 = uno solo, anche lontano. Dice quanti ne ha fatti. */
  aggiornaRifugi(x, z, tutto) {
    let fatti = 0
    for (const c of this.case) {
      const d = Math.hypot(c.p[0] - x, c.p[1] - z)
      if (!c.o && (tutto === true ? d < 900 : (tutto ? d < 900 : d < 1500) && !fatti)) {
        fatti++
        c.passi ??= rifugioAPassi(c.n, tutto === true); const stop = this.fuochi.length || tutto ? performance.now() + 3 : 0; let q = c.passi.next(tutto === true); while (!q.done && (tutto === true || (q.value !== 'attesa' && performance.now() < stop))) q = c.passi.next(tutto === true); if (!q.done) continue // un pezzo a fotogramma; se si sta salendo e la cima aspetta, tre millesimi
        const R = q.value; c.passi = null; R.position.set(c.p[0], this.altezza(c.p[0], c.p[1]) - 0.15, c.p[1]); R.rotation.y = c.rot
        c.terra = R.userData.terra; c.distanza = R.userData.distanza; R.userData.quota = (u, v) => this.altezza(u, v)
        const t = this.scritta(nomeRifugio(c.n)); t.position.set(0, c.alta ?? 9.5, 0); t.scale.set(10, 1.9, 1); R.add(t)
        c.o = new THREE.Group(); c.o.add(R); this.scena.add(c.o)
      }
      if (c.o && !c.neve && (tutto === true ? d < 900 : d < (tutto ? 900 : 420) && fatti < 1)) { fatti++; c.posa ??= appoggiaAPassi(this, { x: c.p[0], y: c.o.children[0].position.y, z: c.p[1], rot: c.rot }, c.terra); let q = c.posa.next(); while (tutto === true && !q.done) q = c.posa.next(); if (!q.done) { c.o.visible = true; c.distanza?.(d, x, z); continue } c.o.add((c.neve = q.value)); c.posa = null; const s = Math.sin(c.rot), k = Math.cos(c.rot); this.contatti.aggiungi(c.terra.piedi.map(([a, b, r]) => [c.p[0] + a * k + b * s, c.p[1] - a * s + b * k, r])) } // la neve attorno al passo dopo: niente scatti
      if (c.o) { c.o.visible = d < 1500 * qualita.ora.impianti; c.distanza?.(d, x, z); if (c.neve) c.neve.visible = d < 330 }
    }
    this.paese?.aggiorna(x, z, tutto === true); return fatti
  }
  scritta(testo, tinta = null) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d')
    x.fillStyle = 'rgba(11,42,82,.88)'; x.beginPath(); x.roundRect(4, 6, 504, 84, 18); x.fill()
    if (tinta != null) { x.fillStyle = '#' + tinta.toString(16).padStart(6, '0'); x.strokeStyle = '#fff'; x.lineWidth = 5; x.beginPath(); x.arc(52, 48, 28, 0, 7); x.fill(); x.stroke() }
    x.fillStyle = '#fff'; x.font = '700 52px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(testo, tinta != null ? 288 : 256, 50, tinta != null ? 400 : 480)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
    return new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false }))
  }

  // ───────── Paline ai bordi e cartelli all'inizio delle piste
  /** Costruisce tutto quello che si vede da (x, z) prima di mostrare la scena. */
  /** Lo stesso lavoro di `prepara`, a pezzetti: dopo, `prepara` trova quasi tutto fatto. */
  *accosta(x, z) {
    this.aggiornaNeve(x, z, true); yield; yield* this.boschi.spargi(x, z)
    while (this.aggiornaRifugi(x, z, 1)) yield
    for (const Q = this.paese?.quartiere; Q?.lavoro;) { this.paese.aggiorna(x, z, false); yield }
  }
  prepara(x, z) { this.fuochi = []; this.daScaldare = null; this.aggiornaNeve(x, z, true); this.boschi.prepara(x, z); this.mughi.aggiorna(x, z, true); this.aggiornaRifugi(x, z, true); this.segni?.aggiorna(x, z); this.paesaggio.aggiorna(x, z, null, true); this.lontaniVia(x, z); this.ultimo.set(x, 0, z); this.contatti.aggiorna(x, z, true); this.colletti.aggiorna(x, z, true); this.suolo.aggiorna(x, z, true); this.rilievo.aggiorna(true) }

  /** Stazioni e capannoni a due chilometri sono pochi punti sullo schermo e decine di migliaia di triangoli: non si disegnano. */
  lontaniVia(x, z) { const R = 1500 * qualita.ora.impianti; for (const o of this.stazioni ?? []) o.visible = Math.hypot(o.position.x - x, o.position.z - z) < R }

  aggiorna(camera, sciatore, t) {
    const { x, y, z } = sciatore
    this.cielo.aggiorna(t, camera, x, y, z); this.gobbe.aggiorna(this.cielo.h, Math.min(0.1, Math.max(0, t - (this.tGobbe ?? t)))); this.tGobbe = t
    if (this.fuochi.length) { this.scaldaUnPoco(); if (Math.hypot(this.fuochi.at(-1)[0] - x, this.fuochi.at(-1)[1] - z) < 60) this.fuochi = [] }
    this.aggiornaNeve(x, z)
    const passo = Math.hypot(x - this.ultimo.x, z - this.ultimo.z)
    if (passo > 14) { this.ultimo.set(x, 0, z); this.segni?.aggiorna(x, z); this.lontaniVia(x, z) }
    this.boschi.tocca(x, y, z, t); this.boschi.aggiorna(camera, t); this.mughi.aggiorna(x, z); this.mughi.folto = this.mughi.tocca(x, y, z, t)
    if (passo > 14) for (const m of this.cumuli) { const [a, b, r] = m.userData.centro; m.visible = Math.hypot(a - x, b - z) < 190 + r }
    { const dt = Math.min(0.1, Math.max(0, t - (this.tVento ?? t))); this.tVento = t; (this.ventoImpianti ??= new ImpiantiVento(this)).passo(dt, this.cielo.fronte); if (this.ventoImpianti.led !== this.ventoImpianti.giri && aggiornaLed(this.r, this.impianti)) this.ventoImpianti.led = this.ventoImpianti.giri; for (const i of this.impianti) if (i.cartelloVento || i.vento.stato !== 'aperto') (i.cartelloVento ??= new CartelloVento(this, i)).passo(i.vento.stato, t, x, z) }
    this.funi.guarda(camera); this.aggiornaRifugi(x, z); this.muoviImpianti(x, z, t, y); this.segni?.muovi(x, y, z, t); this.barriere?.muovi(t); this.paese?.passa(t, x, z); this.paesaggio.aggiorna(x, z, t); this.contatti.aggiorna(x, z); this.colletti.aggiorna(x, z)
    this.campo.passo(camera); this.ombre.aggiorna(camera, x, y, z); this.suolo.aggiorna(x, z); this.rilievo.aggiorna()
  }
}
