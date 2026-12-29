// Il cielo di Racines aperta: l'ora del giorno, il tempo che fa, le nuvole che passano, la luna. Da qui escono tutti i numeri
// della luce (src/luce.js), calcolati dall'aria vera (src/aria.js), così sole, ombre, foschia e neve vanno sempre d'accordo.
//   mondo.cielo.ora(17.5, 60)          → arriva alle 17:30 in un minuto; senza numeri dice che ora è
//   mondo.cielo.meteo('nevicata', 40)  → sereno · variabile · velato · coperto · nevicata · bufera · schiarita · nebbia; senza nome dice che tempo fa
import * as THREE from 'three'
import { LUCE, GLSL_CIELO, GLSL_NUBI } from './luce.js'
import { ASPETTO, TEMPO, seCambia } from './aspetto.js'
import { W, H, cieloDi, solePieno, cuboDi, soleAlle, lunaAlle, liscio } from './aria.js'
import { OmbraMonti } from './ombre-lontane.js'
import { tramaCielo } from './cielo-trame.js'
import { Nuvole } from './nuvole.js'
import { Nevicata } from './nevicata.js'
import { passoLumi } from './lumi.js'
import { Fronte, NOMI, SCHIARITA, TETTO, CORRE, LUNGA, fra } from './fronte.js'
import { FronteVista } from './fronte-vista.js'

// nubi: quanto cielo coprono i cumuli · veli: cirri · grigio: strato uniforme · foschia: metri a cui l'aria si mangia due terzi del colore
// valle: lo stesso, per il velo in fondovalle · neve: fiocchi che cadono · vento: folate e pennacchi sulle creste
// Sono il tempo di fondo, uguale per tutti. La bufera e la nebbia invece stanno in un posto: arrivano, hanno un sopra e un sotto (src/fronte.js). `mare`: la nebbia in valle, col sereno sopra
export const TEMPI = {
  sereno: { nubi: 0.16, veli: 0.62, grigio: 0, foschia: 260e3, valle: 60e3, neve: 0, vento: 0.8 },
  variabile: { nubi: 0.42, veli: 0.70, grigio: 0.03, foschia: 170e3, valle: 40e3, neve: 0, vento: 1 },
  velato: { nubi: 0.12, veli: 1, grigio: 0.3, foschia: 90e3, valle: 26e3, neve: 0, vento: 0.7 },
  coperto: { nubi: 0.72, veli: 0.5, grigio: 0.85, foschia: 17e3, valle: 9e3, neve: 0.12, vento: 0.9 },
  nevicata: { nubi: 0.8, veli: 0, grigio: 1, foschia: 1500, valle: 2600, neve: 0.7, vento: 0.8 },
  bufera: { nubi: 0.9, veli: 0, grigio: 1, foschia: 240, valle: 900, neve: 1, vento: 2.6 },
  nebbia: { nubi: 0.12, veli: 0.5, grigio: 0, foschia: 200e3, valle: 60e3, neve: 0, vento: 0.35, mare: 1, tetto: TETTO },
  schiarita: SCHIARITA,
}
for (const T of Object.values(TEMPI)) { T.mare ??= 0; T.tetto ??= TETTO }
const RITMO = 0.16 / 60 // ore al secondo, mentre si gioca: un'ora ogni sei minuti, dalla pista liscia del mattino alle gobbe del pomeriggio in tre quarti d'ora
const FORZA = 5.2, BILANCIA = [1.104, 1.182, 1.306] // il sole fuori dall'aria, e il bianco della macchina da presa: fisso, così la sera resta calda
const ESPOSTA = 0.96, NEVE = 0.8, lum = (c) => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722
const mescola = (a, b, t) => a + (b - a) * t
const GUARDA = [[0, 0.4], [25, 0.35], [70, 0.25]] // dove guarda l'occhio per abituarsi: metri davanti, quanto conta

export class Cielo {
  constructor(ap, sole) {
    this.nevicata = ap.nevicata = new Nevicata(ap); this.ap = ap; this.sole = sole; this.h = 10; this.nome = 'sereno'; this.B = { ...TEMPI.sereno }; this.T = { ...TEMPI.sereno }; this.fronte = new Fronte(); this.finoA = 16.1; this.qui = [0, 100, 0]; this.versoOra = null; this.versoTempo = null
    this.auto = true; this.prossimo = 200 + 200 * Math.random() // da solo il tempo cambia ogni qualche minuto; chi racconta una storia mette auto = false
    this.grezzo = new Float32Array(W * H * 4); this.pronto = new Float32Array(W * H * 4)
    const t = this.tela = new THREE.DataTexture(new Uint16Array(W * H * 4).fill(15360), W, H, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter
    LUCE.uCieloT.value = t; LUCE.uSoleV.value = sole
    const trame = tramaCielo(); LUCE.uNubi.value = trame; LUCE.uNubiDove.value.set(3100, 700, 2300, 1 / 15500); LUCE.uPolvere.value = ap.paesaggio.U.uRumore.value
    this.vS = new THREE.Vector3(); this.vL = new THREE.Vector3(); this.fotoVerso = new THREE.Vector3(); this.scorso = 0
    { const P = ap.paesaggio; this.monti = new OmbraMonti((x, z) => P.quotaLontana(x, z), P.L0, P.LP * (P.LW - 1)); this.catene = new OmbraMonti(P.quotaFuori(), -60000, 120000, P.ombreFuori, 40) } this.tempo = 0; this.passata = -1e9; this.volta(); this.finito = true; this.subito(); this.via = seCambia(() => this.applica())
  }

  // ───────── I comandi
  ora(h, secondi = 0) {
    if (h === undefined) return this.h
    h = ((h % 24) + 24) % 24
    if (!(secondi > 0)) { this.h = h; this.versoOra = null; this.subito(); return this }
    let d = h - this.h; if (d < -3) d += 24; else if (d > 21) d -= 24 // si va avanti, passando dalla notte; indietro solo per un ritocco
    this.versoOra = { da: this.h, d, t: 0, s: secondi }; return this
  }
  meteo(nome, secondi = 0) {
    if (nome === undefined) return this.fronte.nome(this.qui[0], this.qui[2]) ?? this.nome
    if (!TEMPI[nome]) { console.warn('cielo: tempo sconosciuto', nome); return this }
    this.nome = nome; this.prossimo = 420; const F = this.fronte, [x, , z] = this.qui
    if (nome === 'bufera') { // si fa venire un fronte, e resta finché non si sceglie altro
      const d = secondi > 0 ? Math.min(F.dista(x, z), Math.max(2500, secondi * CORRE)) : -LUNGA / 2; F.parte({ lontano: d, tieni: true, x, z }); this.versoTempo = null; if (!(secondi > 0)) this.subito(); return this
    }
    const da = F.attivo ? { ...this.T, mare: F.passata(x, z) > 0 ? this.T.mare : 0 } : { ...this.B }; F.smetti()
    if (!(secondi > 0)) { this.B = { ...TEMPI[nome] }; this.versoTempo = null; this.subito(); return this }
    this.B = { ...da }; this.versoTempo = { da, a: TEMPI[nome], t: 0, s: secondi }; return this
  }
  /** Tutto pronto adesso, senza aspettare i fotogrammi. */
  * ombreMonti(sole) { yield* this.monti.calcola(sole); yield* this.catene.calcola(sole) }
  subito() { this.fronte.tempo(this.B, ...this.qui, this.T); this.astri(); this.lavoro = this.rifai(); while (!this.lavoro.next().done); this.lavoro = null; this.applica(); for (const _ of this.ombreMonti(this.sole)); this.mLavoro = null; this.riflessi(true) }

  /** Notte adesso, con la luna dove serve a chi racconta (null: dov'è davvero). Da fare su uno stacco: le ombre delle montagne arrivano nei fotogrammi dopo. */
  notteCon(h, luna) { this.lunaFissa = luna; this.h = h; this.versoOra = null; this.astri(); this.lavoro = this.rifai(); while (!this.lavoro.next().done); this.lavoro = null; this.applica(); this.riflessi(true) }

  // ───────── Ogni fotogramma
  aggiorna(t, camera, x, y, z) {
    const dt = Math.min(0.1, Math.max(0, t - this.tempo)); this.tempo = t; const F = this.fronte, c = camera.position; this.qui[0] = c.x; this.qui[1] = c.y; this.qui[2] = c.z; const corre = !!(this.versoOra || this.versoTempo)
    if (this.versoOra) { const q = this.versoOra; q.t += dt; const k = Math.min(1, q.t / q.s); this.h = (q.da + q.d * k + 24) % 24; if (k >= 1) this.versoOra = null } else if (this.auto && this.h > 7 && this.h < 17.2) this.h += dt * (F.dentro(x, z) > 0.98 && !F.tieni ? Math.max(RITMO, (this.finoA - this.h) / Math.max(4, F.finisce(x, z) / F.fretta)) : RITMO) // una bufera dura ore: sotto le nubi il sole cammina, e la schiarita arriva bassa e dorata
    // il pomeriggio scorre piano; la notte non arriva da sola
    if (this.scelto !== TEMPO.scelto && this.auto) { const c = this.scelto = TEMPO.scelto; if (c && c !== this.nome) this.meteo(c, 14); else if (!c) this.prossimo = 20 } // il tasto «Tempo» della cartina
    if (this.versoTempo) { const q = this.versoTempo; q.t += dt; const k = liscio(0, 1, q.t / q.s); for (const n of NOMI) this.B[n] = fra(n, q.da[n], q.a[n], k); if (q.t >= q.s) this.versoTempo = null }
    else if (this.auto && !TEMPO.scelto && !F.attivo && (this.prossimo -= dt) < 0) { // la bufera non si estrae a sorte: è un fronte che si vede arrivare, e lascia dietro la schiarita
      const r = Math.random(); if (this.nome !== 'schiarita' && r < 0.4) this.perturba(); else { this.meteo(this.nome === 'schiarita' ? (r < 0.6 ? 'sereno' : 'variabile') : r < 0.55 ? 'sereno' : r < 0.72 ? 'variabile' : r < 0.80 ? 'velato' : r < 0.90 && this.h < 13 ? 'nebbia' : 'nevicata', 90); this.prossimo = 240 + 200 * Math.random() } }
    if (F.dentro(x, z) < 0.5) this.finoA = this.h < 12 ? this.h + 2 : Math.max(this.h, 16.1)
    if (F.passo(dt, x, z)) { F.smetti(); this.nome = 'schiarita'; this.B = { ...TEMPI.schiarita }; this.prossimo = 150 + 120 * Math.random() }
    F.tempo(this.B, c.x, c.y, c.z, this.T); this.aria()
    LUCE.uGrigio.value = this.T.grigio; this.nevicata.passo(dt, this.T, Math.max(0, this.vS.y) * (1 - this.T.grigio))
    // la carta del cielo si rifà una riga per volta; quando è pronta cambia tutto insieme
    if (!this.lavoro && t - this.passata > (corre ? 0 : 6)) { this.passata = t; this.astri(); this.lavoro = this.rifai() }
    if (this.lavoro) for (let k = 0; k < (corre ? 5 : 1) && this.lavoro; k++) if (this.lavoro.next().done) { this.lavoro = null; this.applica(); this.riflessi() }
    if (!this.lavoro && !corre) this.ritocca(t)
    if (!this.mLavoro && ASPETTO.ombraMonti > 0 && this.monti.verso.dot(this.sole) < (corre ? 0.9999 : 0.99997)) this.mLavoro = this.ombreMonti(this.sole.clone())
    if (this.mLavoro?.next().done) this.mLavoro = null
    const v = LUCE.uNubiDove.value, w = 5 + 4 * this.T.vento; v.x += dt * w * 0.8; v.y -= dt * w * 0.6
    LUCE.uPresa.value.z = Math.max(0, Math.round(ASPETTO.grana * 5)) + (t * 7 % 1) // la grana si muove, come nella pellicola
    this.vm.uniforms.uTempo.value = t; this.ap.volta.position.copy(camera.position); this.nuvole.aggiorna(t, camera, this.T, this.sole, v, LUCE.uNubiDove.value.z, F); this.vista.aggiorna(camera, F, this.T)
    this.abitua(dt, camera, x, y, z)
    if (LUCE.uGiorno.value.w > 0.01 && (this.conta = (this.conta ?? 0) + 1) % 20 === 1) this.lumi(x, z)
    passoLumi(dt, camera)
  }

  /** Ne fa partire una vera, da lontano: si vede arrivare, passa, lascia la schiarita (src/fronte.js). */
  perturba(lontano) { this.fronte.parte({ lontano, x: this.qui[0], z: this.qui[2] }); return this }
  /** Il fronte e la quota cambiano il tempo di continuo: la luce si rifà solo quando la differenza si vedrebbe, e senza ricalcolare l'aria. Dopo un salto di posto tutta insieme. */
  ritocca(t) {
    const T = this.T, k = this.fatto ??= {}, quanto = Math.abs(T.grigio - k.grigio) * 3 + Math.abs(T.nubi - k.nubi) + Math.abs(T.veli - k.veli) + Math.abs(Math.log(T.foschia / k.foschia)) * 0.06
    if (!(quanto > 0.05) || (quanto < 0.6 && t - (this.ritoccata ?? -9) < 0.12)) return; this.ritoccata = t; this.applica(); this.riflessi(); this.passata = Math.min(this.passata, t - 4)
  }
  /** Quanto e dove l'aria nasconde. Col mare di nebbia il velo di valle diventa basso e fitto: sfuma l'attacco fra il pelo e i pendii. */
  aria() { const T = this.T, m = liscio(0, 0.5, T.mare); LUCE.uAria.value.set(1 / T.foschia, mescola(1 / T.valle, mescola(1 / 1100, 1 / 260, T.sotto ?? 0), m), mescola(210, 20, m), mescola(-560, T.tetto, m)) }

  /** Quanto il punto sta all'ombra di una nuvola, 0-1: gli stessi conti di `ombreGrandi` in luce.js. */
  ombraNuvola(x, y, z) {
    const Q = LUCE.uNubiQ.value, D = LUCE.uNubiDove.value, t = LUCE.uNubi.value.image, S = this.sole; if (!(Q.z > 0) || !t?.data || S.y < 0.02) return 0
    const n = t.width, h = (D.z - y) / Math.max(S.y, 0.12), u = (x + S.x * h + D.x) * D.w, v = (z + S.z * h + D.y) * D.w, leggi = (a, b, c) => t.data[(Math.floor((b - Math.floor(b)) * n) * n + Math.floor((a - Math.floor(a)) * n)) * 4 + c] / 255
    const a = leggi(u, v, 0), b = LUCE.uFine.value > 1.5 ? leggi((0.37 * u - 0.93 * v) * 0.43 + 0.37, (0.93 * u + 0.37 * v) * 0.43 + 0.37, 1) : a
    return Q.z * liscio(Q.x, Q.y, a * 0.68 + b * 0.32)
  }
  /** L'occhio si abitua: all'ombra di un versante, sotto una nuvola o nel bosco fitto si apre un po', al sole si richiude. Come una macchina fotografica: in un paio di secondi. */
  abitua(dt, camera, x, y, z) {
    const e = camera.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1, vx = -e[8] / l, vz = -e[10] / l; let o = 0
    for (const [d, p] of GUARDA) { const a = x + vx * d, b = z + vz * d, q = d ? this.ap.altezza(a, b) : y; o += p * Math.max(this.monti.ombraIn(a, q, b), this.ombraNuvola(a, q, b), 0.42 * Math.max(0, this.ap.coperto(a, b))) }
    const mira = 1 + 0.42 * o * (1 - this.T.grigio) * (1 - this.notte), lontano = Math.hypot(x - (this.occhioX ?? 1e9), z - (this.occhioZ ?? 0)) > 60; this.occhioX = x; this.occhioZ = z
    this.occhio = lontano ? mira : this.occhio + (mira - this.occhio) * (1 - Math.exp(-dt * (mira > this.occhio ? 0.9 : 1.8)))
  }

  /** Dove stanno sole e luna, e chi dei due fa luce. */
  astri() {
    const S = soleAlle(this.h, this.vS), L = this.lunaFissa ? this.vL.copy(this.lunaFissa) : lunaAlle(this.h, this.vL); this.notte = 1 - liscio(-0.17, -0.02, S.y)
    this.luna = liscio(0.11, 0.17, -S.y) * liscio(0.03, 0.2, L.y); const q = Math.hypot(S.x, S.z) || 1; this.az = [S.x / q, S.z / q]
    if (S.y > -0.10) { this.sole.copy(S); if (S.y < 0.02) { this.sole.y = 0.02; this.sole.normalize() } } else { this.sole.copy(L); this.sole.y = Math.max(0.12, L.y); this.sole.normalize() } // si danno il cambio quando non fa luce nessuno dei due
  }
  * rifai() { yield* cieloDi(Math.max(-0.35, this.vS.y), 0.9 + 1.6 * (1 - liscio(9e3, 9e4, this.T.foschia)), this.grezzo) }

  /** Dalla carta grezza ai numeri della luce. */
  applica() {
    const T = this.T, seno = this.vS.y, S = solePieno(seno).map((v, i) => v * BILANCIA[i] * FORZA), n = this.notte, G = T.grigio, g = this.grezzo, p = this.pronto, d = this.tela.image.data
    const luna = [0.21, 0.27, 0.38].map((v) => v * this.luna), su = Math.max(0, seno)
    // lo strato grigio lascia passare un terzo della luce e la sparge: più chiaro in alto che all'orizzonte
    let alto = 0; for (let i = 0; i < 3; i++) alto += (S[i] * su + luna[i] * 0.6) * 0.34 / 3
    const chiaro = (alto + 0.42 * FORZA * 0.16 * liscio(-0.2, 0.1, seno) + 0.02 * n) / Math.PI
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const k = (j * W + i) * 4, y = (j / (H - 1)) ** 2, a = [0, 1, 2].map((c) => g[k + c] * BILANCIA[c] * FORZA), l = lum(a), ng = 0.55 + 0.75 * (1 - Math.sqrt(y))
      for (let c = 0; c < 3; c++) {
        let v = mescola(a[c], l, 0.16) + [0.0060, 0.0105, 0.0235][c] * n * ng * (0.35 + 0.65 * this.luna)   // l'azzurro pieno della formula, un poco smorzato: l'aria vera ha polvere e vapore
        v = mescola(v, chiaro * [0.965, 0.995, 1.05][c] * (1.05 + 0.25 * y) , G * 0.97); p[k + c] = v; d[k + c] = THREE.DataUtils.toHalfFloat(v)
      }
      p[k + 3] = 1; d[k + 3] = 15360
    }
    this.tela.needsUpdate = true; LUCE.uSoleA.value.set(...this.az)
    // il sole (o la luna): lo strato grigio lo spegne, i veli lo ammorbidiscono
    const resta = (1 - G) ** 1.5 * (1 - 0.18 * T.veli), D = seno > -0.1 ? S.map((v) => v * resta) : luna.map((v) => v * resta); this.diretta = D
    const luce = this.ap.sole, M = Math.max(1e-4, ...D); luce.color.setRGB(D[0] / M, D[1] / M, D[2] / M); luce.intensity = M > 1e-3 ? M : 0
    // la luce dal cielo sulle sei facce, con le montagne innevate che stanno sull'orizzonte e rimandano il sole
    const C = cuboDi(p, ...this.az), piano = this.sole.y, terra = [0, 1, 2].map((c) => D[c] * piano + C[2][c])
    for (let f = 0; f < 6; f++) { const o = f === 2 ? 0.05 : f === 3 ? 0 : 0.10, e = [0, 1, 2].map((c) => C[f][c] + terra[c] * NEVE * o), l = lum(e); LUCE.uCubo.value[f].set(...e.map((v) => mescola(v, l, 0.07))) }
    LUCE.uRimbalzo.value.set(...terra.map((v, c) => v * NEVE * 0.58 * [1, 0.985, 0.97][c]))
    const E = lum(terra), rif = this.rif ??= E, r = Math.max(1e-3, E / rif), espo = Math.min(3.4, Math.max(0.98, r ** -0.70)); this.esposizione = ESPOSTA * espo
    const vista = r * espo // quanto pare luminosa la neve rispetto al primo pomeriggio
    LUCE.uGiorno.value.set(vista / espo, mescola(0.4, 1.5, liscio(0.25, 0.8, n)), vista / espo, liscio(0.25, 0.85, n))
    const tinta = terra.map((v) => v / Math.max(1e-4, E)), chi = Math.min(1.05, vista ** 0.48); LUCE.uNeveLuce.value.set(...tinta.map((v) => chi * mescola(1, Math.min(1.3, v) ** 0.45, 0.6)))
    LUCE.uRay.value.set(5.0e-6, 10.6e-6, 23.5e-6)
    this.aria(); Object.assign(this.fatto ??= {}, { grigio: T.grigio, nubi: T.nubi, veli: T.veli, foschia: T.foschia }) // il velo sta in fondo alla valle: a 600 m di dislivello è già sottile
    const q = T.nubi, soglia = mescola(0.70, 0.36, q); LUCE.uNubiQ.value.set(soglia, soglia + 0.10, ASPETTO.nubi && ASPETTO.ombraNubi && seno > 0.03 ? ASPETTO.ombraNubi * 0.80 * (1 - G) * liscio(0.05, 0.16, q) : 0, 0)
    LUCE.uMontiDove.value.z = ASPETTO.ombraMonti
    const e = LUCE.uPresa.value; e.x = 1; e.y = ASPETTO.vignetta; e.w = 1.08
    const u = this.vm.uniforms; u.uSoleC.value.set(...D); u.uDisco.value = seno > -0.1 ? (1 - G) ** 3 : 0; u.uLunaV.value.copy(this.vL); u.uStelle.value = n * n * (1 - G) * (1 - 0.7 * T.veli); u.uVeli.value = T.veli * (1 - G); u.uSoleVero.value.copy(this.vS)
  }

  /** Quello che vedono vetri, ghiaccio e metallo: una foto del cielo, rifatta solo quando è cambiato davvero. */
  riflessi(forza) {
    const e = LUCE.uGiorno.value.x, chiave = this.T.grigio * 3 + this.T.nubi
    if (!forza && this.fotoVerso.dot(this.sole) > 0.996 && Math.abs(chiave - this.fotoChiave) < 0.3 && Math.abs(Math.log(e / this.fotoLuce)) < 0.25) return
    this.fotoVerso.copy(this.sole); this.fotoChiave = chiave; this.fotoLuce = e
    const ap = this.ap, s = this.fotoScena ??= new THREE.Scene()
    if (!this.fotoTerra) { this.fotoTerra = new THREE.Mesh(new THREE.CircleGeometry(55, 24), new THREE.MeshBasicMaterial({ fog: false })); this.fotoTerra.rotation.x = -Math.PI / 2; this.fotoTerra.position.y = -2; this.fotoVolta = new THREE.Mesh(ap.volta.geometry, this.vm); this.fotoVolta.frustumCulled = false; s.add(this.fotoTerra, this.fotoVolta) }
    this.fotoVolta.material = this.vm; const D = this.diretta, c = LUCE.uCubo.value[2]; this.fotoTerra.material.color.setRGB((D[0] * this.sole.y * 0.7 + c.x) * NEVE / Math.PI, (D[1] * this.sole.y * 0.7 + c.y) * NEVE / Math.PI, (D[2] * this.sole.y * 0.7 + c.z) * NEVE / Math.PI)
    this.vm.uniforms.uFoto.value = 1; const pm = this.pm ??= new THREE.PMREMGenerator(ap.r), rt = pm.fromScene(s, 0.02); this.vm.uniforms.uFoto.value = 0
    this.fotoRt?.dispose(); this.fotoRt = rt; ap.scena.environment = rt.texture; ap.scena.environmentIntensity = 1
  }
  /** Di notte la luce calda delle finestre arriva sulla neve attorno ai rifugi più vicini. */
  lumi(x, z) {
    const l = (this.ap.case ?? []).map((c) => [Math.hypot(c.p[0] - x, c.p[1] - z), c]).filter(([d, c]) => d < 420 && c.o).sort((a, b) => a[0] - b[0])
    LUCE.uCase.value.forEach((v, i) => { const c = l[i]?.[1]; if (c) v.set(c.p[0], this.ap.altezza(c.p[0], c.p[1]) + 3.2, c.p[1], 11); else v.w = 0 })
  }

  volta() {
    const m = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, defines: { NUBI: 2 },
      uniforms: { uSole: { value: this.sole }, uTempo: { value: 0 }, uFoto: { value: 0 }, uSoleC: { value: new THREE.Vector3() }, uSoleVero: { value: new THREE.Vector3() }, uDisco: { value: 1 }, uLunaV: { value: new THREE.Vector3() }, uStelle: { value: 0 }, uVeli: { value: 0 }, ...Object.fromEntries(['uFine', 'uCieloT', 'uSoleV', 'uSoleA', 'uNubi', 'uNubiDove', 'uNubiQ', 'uCubo', 'uRay', 'uAria', 'uRimbalzo'].map((n) => [n, LUCE[n]])) },
      vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=(projectionMatrix*modelViewMatrix*vec4(position,1.)).xyww; }', // in fondo a tutto
      fragmentShader: /* glsl */`
      varying vec3 d; uniform vec3 uSole, uSoleC, uSoleVero, uLunaV, uCubo[6], uRay, uRimbalzo; uniform vec4 uAria; uniform float uTempo, uDisco, uStelle, uVeli, uFoto;
      ${GLSL_CIELO}
      ${GLSL_NUBI}
      float hh(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
      float quanto(float y, float h){ const float R=6.36e6; return sqrt(y*y*R*R+2.*R*h)-y*R; }   // quanta strada fino a uno strato alto h: la terra è tonda, le nuvole scendono dietro l'orizzonte
      void main(){
        vec3 r=normalize(d); float y=max(r.y,0.), s=max(dot(r,uSoleVero),0.);
        vec3 fondo=cieloVerso(r), c=fondo;
        c+=uSoleC*uDisco*(pow(s,14.)*.008+pow(s,120.)*.035+pow(s,900.)*.22+pow(s,9000.)*1.6);                       // l'alone: polvere e cristalli attorno al sole
        if(uStelle>.01 && r.y>.0){
          vec3 q=r*190., i=floor(q), f=fract(q)-.5; float h=hh(i); vec3 o=vec3(hh(i+7.),hh(i+13.),hh(i+29.))-.5;
          float st=step(.988,h)*exp(-dot(f-o*.6,f-o*.6)*60.)*(.35+2.6*pow(fract(h*917.),5.))*(.75+.25*sin(uTempo*3.+h*900.));
          c+=st*uStelle*mix(vec3(1.,.86,.7),vec3(.75,.86,1.),fract(h*331.))*.42*smoothstep(.0,.16,r.y);
          float l=dot(r,uLunaV), m=acos(clamp(l,-1.,1.));                                              // la luna, con i suoi mari
          if(m<.03){ vec3 a=normalize(cross(uLunaV,vec3(0.,1.,0.))), b=cross(a,uLunaV); vec2 p=vec2(dot(r,a),dot(r,b))/.0105; float bordo=1.-smoothstep(.93,1.,length(p)); float mari=smoothstep(.42,.62,texture2D(uNubi,p*.11+.2).g*.7+texture2D(uNubi,p*.31).a*.3); c=mix(c,vec3(.95,.93,.86)*(1.-.42*mari)*.62*uStelle+c*.4,bordo*uStelle); }
          c+=vec3(.55,.66,.85)*uStelle*(pow(max(l,0.),900.)*.05+pow(max(l,0.),60.)*.012);
        }
        float D=min(dot(r,uSole)*.5+.5,1.), avanti=.55+1.7*pow(D,10.)+2.8*pow(D,60.);                    // verso il sole le nuvole si accendono
        float visibilita=1.;
        #if NUBI > 0
        if(uVeli>.01 && y>.01){ // cirri: ciuffi e fibre a sette chilometri, sparsi, mai a raggiera
          float L=quanto(y,7000.); vec2 p=(r.xz*L+uNubiDove.xy*2.4)/52000.;
          vec2 pi=(texture2D(uNubi,p*.23+.13).rg-.5)*.10; float zona=smoothstep(.40,.74,texture2D(uNubi,p*.31+.55).g*.8+texture2D(uNubi,p*.9).r*.2+.12*uVeli);
          float f=texture2D(uNubi,p*mat2(.86,.5,-.5,.86)+pi).b, f2=texture2D(uNubi,p*mat2(.42,.21,-.10,.62)+pi*.7+.31).b, v=max(smoothstep(.36,.80,f)*zona*.8,smoothstep(.46,.86,f2)*smoothstep(.38,.66,texture2D(uNubi,p*.17+.21).g)*.62)+uVeli*uVeli*.32*smoothstep(.25,.6,texture2D(uNubi,p*.8+pi).r);
          float T=exp(-L*uRay.y*.55); c=mix(c,(uSoleC*.115*avanti+uCubo[2]*.20)*T+fondo*(1.-T),clamp(v*uVeli*1.1,0.,.86)*smoothstep(.01,.12,y));
        }
        // Tra i cumuli di orizzonte e lo zenit attraversiamo una colonna
        // di vapore. Stessa quota e deriva delle ombre proiettate sulla neve.
        float trasmissione=1., alta=smoothstep(.36,.66,y);
        if(alta>0.){
          float base=uNubiDove.z-cameraPosition.y;
          vec2 q=cameraPosition.xz+r.xz*quanto(y,base);
          vec2 vista=r.xz/y, luce=uSole.xz/max(uSole.y,.3), vento=uNubiDove.xy;
          // Il canale rosso contiene la struttura dei cumuli. La stessa
          // trama fornisce i tre tagli senza chiamare il filtro delle ombre.
          vec2 uv=(q+vento)*uNubiDove.w;
          float n=textureLod(uNubi,uv,1.5).r;
          float bordo=textureLod(uNubi,(q+vento*1.3)/2600.,0.).a-.5;
          float fondoNube=n+.14*bordo-uNubiQ.x;
          if(fondoNube>-.095){
            // La sommità si restringe. Due campioni obliqui danno
            // parallasse muovendo la testa, anche senza vento.
            float spessore=190.+340.*smoothstep(-.075,.23,fondoNube);
            vec2 cima=q+vista*spessore;
            float alto=textureLod(uNubi,(cima+vento)*uNubiDove.w,1.5).r-uNubiQ.x-.055;
            float mezzo=(fondoNube+alto)*.5+.02;
            if(uFine>1.5) mezzo=mix(mezzo,textureLod(uNubi,(mix(q,cima,.48)+vento)*uNubiDove.w,1.).r-uNubiQ.x+.01,.68);
            float trama=textureLod(uNubi,(q+vento*1.7)/800.,0.).a-.5;
            float massa=dot(vec3(.26,.5,.24),max(vec3(0.),vec3(fondoNube,mezzo,alto)+.048*trama));
            float tau=massa*(10.+3./y)*smoothstep(-.095,.035,fondoNube);
            trasmissione=mix(1.,exp(-tau),alta);
            float ombra=max(0.,textureLod(uNubi,uv+luce*spessore*.72*uNubiDove.w,1.5).r-uNubiQ.x);
            float diretto=exp(-6.2*ombra-4.1*massa);
            float orlo=exp(-tau*.72)*smoothstep(.0,.32,tau);
            vec3 diffusa=uCubo[2]*(.11+.12*diretto)+uRimbalzo*.085;
            vec3 sole=uSoleC*((.14+.86*diretto)*(.17*avanti+.06)+.09*orlo*avanti);
            c=mix(diffusa+sole,c,trasmissione);
            visibilita=trasmissione*trasmissione;
          }
        }
        #endif
        c+=uSoleC*uDisco*visibilita*smoothstep(.999962,.999985,s)*60.*(1.-step(.5,uFoto));                             // il disco: mezzo grado, come il vero
        if(uFoto>.5){ gl_FragColor=vec4(min(c,vec3(6.)),1.); return; }
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    })
    const v = this.ap.volta, vecchio = this.vm; this.vm = m; v.material = m; v.renderOrder = 1000; vecchio?.dispose()
    if (this.vista) this.vista.u.uSoleC = m.uniforms.uSoleC; else this.vista = new FronteVista(this.ap, m)
    if (this.nuvole) Object.assign(this.nuvole.u, { uSoleC: m.uniforms.uSoleC, uSoleVero: m.uniforms.uSoleVero }) // cielo rifatto: le nuvole seguono il sole nuovo
    else { this.nuvole = new Nuvole(m); this.ap.scena.add(this.nuvole.o) }
  }
}
