// I piccoli yeti, solo di notte: sul bordo della pista, dove cominciano le orme che portano alla tana, tre paia di occhi azzurri. Giocano a palle di neve finché non ti vedono.
// Poi è acchiapparella: ti scappano davanti giù per la pista, a zig zag, e chi si stanca si prende. Presi tutti e tre, hai vinto. Non sono mai un bersaglio: a uno sparo si tuffano nella neve e non succede altro.
import * as THREE from 'three'
import { CorpoYeti } from './yeti-corpo.js'
import { vivo } from './vivo.js'

const { sin, cos, abs, max, min, hypot, PI, atan2, exp, random } = Math, lim = (x, a, b) => min(b, max(a, x)), giro = (a) => atan2(sin(a), cos(a)), liscio = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** metri · secondi · monete. fiato: per quanto corrono più di te; poi rallentano. */
export const REGOLE_PICCOLI = { notte: 0.6, nasce: 150, sparisce: 210, vede: 24, prende: 1.9, fiato: 9, dura: 45, premio: 5, tutti: 30, ancora: 10, tregua: 240 }
const TAGLIE = [0.40, 0.36, 0.33]

export class YetiPiccoli {
  constructor(R) { Object.assign(this, { R, L: [], stato: 'via', t: 0, tregua: 0, presi: 0 }); this.zitto = vivo.su('sparo', (e) => { if (e.da === 'tu' && this.L.some((p) => hypot(p.x - e.x, p.z - e.z) < 90)) this.tuffo() }) }
  risata(p, forte = 1) { const s = this.R.A?.suono, f = 720 + 130 * p.i, v = 0.07 * forte * lim(1.1 - p.D / 45, 0, 1); if (v > 0.004) for (let i = 0; i < 4; i++) s?.nota?.(f * (1 + 0.12 * (i % 2)) * (1 - 0.05 * i), 0.09, v, 0.12 * i) }
  sbuffo(x, z, r = 0.3, v = 0.5, su = 0) { this.R.neve?.tonfo?.(x, this.R.M.altezza(x, z) + su, z, r, v, 0, 0) }
  nasce(q) {
    const { R } = this, { M } = R; this.tana = q; this.stato = 'gioca'; this.t = 0; this.presi = 0; if (!this.L.length) for (const i of [0, 1, 2]) { const C = new CorpoYeti(R.scena, { eta: 0, gusci: 9 }); C.g.scale.setScalar(TAGLIE[i]); const palla = new THREE.Mesh(this.sfera ??= new THREE.IcosahedronGeometry(0.075, 2), this.bianco ??= new THREE.MeshStandardMaterial({ color: 0xf2f6ff, roughness: 0.95 })); palla.visible = false; palla.castShadow = true; R.scena.add(palla); this.L.push({ i, C, palla }) }
    for (const p of this.L) { const a = p.i * 2.1 + 0.4, x = q.ex + q.tx * 2.5 + sin(a) * 2.2, z = q.ez + q.tz * 2.5 + cos(a) * 2.2; Object.assign(p, { x, z, y: M.altezza(x, z), v: 0, rotta: a + PI, f: p.i, tt: p.i * 3, fa: 'gioca', t: random() * 2, h: 0, D: 99, tiro: null, lato: p.i - 1, fiato: REGOLE_PICCOLI.fiato + 3.5 * p.i, ride: 3 + p.i * 2 }); p.C.g.visible = true }
  }
  via() { this.stato = 'via'; for (const p of this.L) { p.C.g.visible = p.palla.visible = false; p.tiro = null } }
  /** Giù la testa: spariscono nella neve, e per un po' non tornano. */
  tuffo() { if (this.stato === 'via' || this.stato === 'tuffo') return; this.stato = 'tuffo'; this.t = 0; this.tregua = REGOLE_PICCOLI.tregua; for (const p of this.L) { p.fa = 'tuffo'; p.t = -0.12 * p.i; p.palla.visible = false; p.tiro = null } vivo.manda('piccoli', { stato: 'tuffo', x: this.L[0].x, z: this.L[0].z }) }
  tira(p, a, b, su) { const T = 0.55 + hypot(a - p.x, b - p.z) * 0.035, y = this.R.M.altezza(a, b) + su, y0 = p.y + 1.1; Object.assign(p, { tiro: { x: p.x, y: y0, z: p.z, vx: (a - p.x) / T, vy: (y - y0) / T + 4.9 * T, vz: (b - p.z) / T, t: 0, T }, }); p.palla.visible = true }
  preso(p, d) {
    const { A } = this.R, Rg = REGOLE_PICCOLI; p.fa = 'preso'; p.t = 0; this.presi++; this.risata(p, 1.5); this.sbuffo(p.x, p.z, 0.6, 1); A?.moneta?.(Rg.premio); vivo.manda('piccoli', { stato: 'preso', n: this.presi, x: p.x, z: p.z })
    if (this.presi < 3) return A?.avviso?.(`Preso! ${this.presi} su 3 +${Rg.premio}`, 'bene', 1500)
    const prima = !A?.record?.piccoli, n = prima ? Rg.tutti : Rg.ancora; if (A?.record) { A.record.piccoli = (A.record.piccoli ?? 0) + 1; A.salva?.() } A?.moneta?.(n); A?.avviso?.(`Presi tutti! I piccoli yeti ridono +${n}`, 'bene', 3400); this.stato = 'festa'; this.t = 0; this.tregua = Rg.tregua; for (const q of this.L) { q.fa = 'festa'; q.t = -0.4 * q.i }
  }
  passo(dt, k, camera) {
    const { R } = this, { M, A } = R, Rg = REGOLE_PICCOLI, d = k.d; if (!d) return; this.tregua = max(0, this.tregua - dt); const buio = (k.notte ?? 0) > Rg.notte
    if (this.stato === 'via') { if (!buio || this.tregua || !k.puo) return; if ((this.ogni = (this.ogni ?? 0) - dt) > 0) return; this.ogni = 1; const Y = k.S?.R?.extra?.giochi?.yeti; for (const q of Y?.tane ?? []) { const l = hypot(d.x - q.ex, d.z - q.ez); if (l < Rg.nasce && l > 45) { this.nasce(q); break } } if (this.stato === 'via') return }
    this.t += dt; const m = this.L.reduce((s, p) => min(s, p.D = hypot(d.x - p.x, d.z - p.z)), 1e9), libero = k.puoToccare && !d.caduta; if (m > Rg.sparisce || (!buio && m > 60)) return this.via()
    if (this.stato === 'gioca' && m < Rg.vede && k.interagisce) { this.stato = 'corre'; this.t = 0; for (const p of this.L) { p.fa = 'corre'; p.t = 0 } if (!A?.record?.piccoli) A?.avviso?.('Piccoli yeti! Prendili', 'info', 2600); this.risata(this.L[0], 1.4); vivo.manda('piccoli', { stato: 'corre', x: this.L[0].x, z: this.L[0].z }) }
    else if (this.stato === 'corre' && (this.t > Rg.dura || !k.puoToccare)) { this.tuffo(); if (this.presi) this.tregua = 90 }
    else if ((this.stato === 'festa' && this.t > 9) || (this.stato === 'tuffo' && this.t > 2.2)) return this.via()
    const fx = sin(d.rotta), fz = -cos(d.rotta), rx = cos(d.rotta), rz = sin(d.rotta), o = camera?.position ?? d
    for (const p of this.L) {
      p.t += dt; p.tt += dt; const C = p.C, me = atan2(d.x - p.x, d.z - p.z); let verso = null, vuole = 0, posa = 'fermo', fase = 0, e = 1
      if (p.fa === 'gioca') { // si tirano palle di neve, si rotolano, saltellano
        const q = this.L[(p.i + 1) % 3], g = (p.tt * 0.42 + p.i * 0.37) % 1; verso = atan2(q.x - p.x, q.z - p.z); if (g < 0.36) { posa = 'lancia'; fase = g / 0.36 * 0.9; if (fase > 0.56 && !p.tiro && !p.dato) { p.dato = true; this.tira(p, q.x, q.z, 0.6) } } else { p.dato = false; if (g > 0.72) { posa = 'petto'; fase = (g - 0.72) / 0.28; p.h = 0.22 * abs(sin(fase * PI * 3)) } }
      } else if (p.fa === 'corre') { // davanti a te, larghi quanto serve per farsi inseguire
        const stanco = liscio(p.fiato, p.fiato + 7, p.t), av = 11 - 8 * stanco, largo = p.lato * (4 - 1.5 * stanco) + 2.6 * (1 - 0.6 * stanco) * sin(p.tt * 1.15 + p.i * 2.1), tx = d.x + fx * av + rx * largo, tz = d.z + fz * av + rz * largo, a = tx - p.x, b = tz - p.z, l = hypot(a, b); posa = 'corre'
        if (d.v < 2.5 && p.D < 14 && p.t > 1.5) { verso = me; posa = 'fermo'; const g = (p.tt * 0.5 + p.i * 0.33) % 1; if (g < 0.5) { posa = 'lancia'; fase = g * 1.8; if (fase > 0.56 && !p.tiro && !p.dato) { p.dato = true; this.tira(p, d.x, d.z, 1.1) } } else p.dato = false } // se ti fermi, ti stuzzicano a palle di neve
        else { verso = atan2(a, b); vuole = min(l * 1.6, max(5, d.v * (1.25 - 0.55 * stanco) + 3 - 2.5 * stanco)) }
        if (libero && p.D < Rg.prende && p.t > 1.2) this.preso(p, d); if ((p.ride -= dt) < 0) { p.ride = 3 + 4 * random(); this.risata(p) }
      } else if (p.fa === 'preso') { posa = 'ruzzola'; fase = lim(p.t / 0.8, 0, 1); p.v *= exp(-dt * 1.8); if (p.t > 1.8) { posa = 'seduto'; verso = me } vuole = p.v }
      else if (p.fa === 'festa') { verso = me; const q = max(0, p.t); posa = q % 2.4 < 1.5 ? 'petto' : 'ruggisce'; fase = (q % 2.4) / 1.5 % 1; p.h = 0.30 * abs(sin(q * 5 + p.i)); if (this.t > 8.4) { p.fa = 'tuffo'; p.t = -0.1 * p.i } }
      else if (p.fa === 'tuffo') { const q = max(0, p.t); posa = 'balzo'; fase = lim(q / 0.5, 0.1, 0.9); p.h = q < 0.5 ? 0.8 * sin(q / 0.5 * PI) : -2.2 * (q - 0.5); if (q > 0.5 && !p.giu) { p.giu = true; this.sbuffo(p.x, p.z, 0.7, 1.2) } if (q > 1.1) C.g.visible = false }
      if (p.fa !== 'tuffo') p.giu = false; if (p.fa === 'corre' || p.fa === 'preso' || (p.fa === 'gioca' && posa !== 'petto')) p.h *= exp(-dt * 8)
      if (verso !== null) p.rotta += lim(giro(verso - p.rotta), -7 * dt, 7 * dt); p.v += lim(vuole - p.v, -14 * dt, 16 * dt)
      if (p.v > 0.05) { let x = p.x + sin(p.rotta) * p.v * dt, z = p.z + cos(p.rotta) * p.v * dt; if (M.urto(x, z)) { p.lato = -p.lato || 1; const s = p.rotta + 1.3 * p.lato; x = p.x + sin(s) * p.v * dt; z = p.z + cos(s) * p.v * dt; if (M.urto(x, z)) { x = p.x; z = p.z; p.v *= 0.6 } } p.x = x; p.z = z; if (posa === 'corre') { p.f += dt * (5 + p.v * 1.25); fase = p.f; const b = Math.floor(p.f / PI); if (b !== p.passo) { p.passo = b; if (p.D < 40) this.sbuffo(p.x, p.z, 0.16, 0.35) } } }
      const y = M.altezza(p.x, p.z), s = sin(p.rotta), c = cos(p.rotta), pende = atan2(M.altezza(p.x + s * 0.5, p.z + c * 0.5) - M.altezza(p.x - s * 0.5, p.z - c * 0.5), 1); p.y = y + p.h; C.g.position.set(p.x, p.y, p.z); C.g.rotation.set(-pende * 0.7, p.rotta, 0)
      C.posa(posa, fase, e, p.tt); C.anima(dt, posa === 'corre' ? 18 : 13, p.v, k.notte ?? 0); C.lontano(hypot(o.x - p.x, o.z - p.z) * 1.6)
      const T = p.tiro; if (T) { T.t += dt; const q = p.palla.position; q.set(T.x + T.vx * T.t, T.y + T.vy * T.t - 4.9 * T.t * T.t, T.z + T.vz * T.t); if (T.t >= T.T) { p.tiro = null; p.palla.visible = false; R.neve?.tonfo?.(q.x, q.y, q.z, 0.2, 0.5, 0, 0) } }
    }
  }
  butta() { this.zitto?.(); for (const p of this.L) { p.C.butta(); p.palla.removeFromParent() } this.sfera?.dispose(); this.bianco?.dispose(); this.L = [] }
}
