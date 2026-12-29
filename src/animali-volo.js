// Il corpo di un uccello: ali a tre ossa che battono o planano, coda che si apre, zampe che si raccolgono. Si disegna come i quadrupedi:
// stessa tabella d'ossa, altri movimenti. Non crea memoria mentre vola.
import { N_OSSA, OSSO, limita, liscio, terna, per } from './animali-corpo.js'
import { SPECIE } from './animali-specie.js'
const A9 = new Float32Array(9), K = OSSO

export class OssaturaAli {
  constructor(giunti, S) { this.S = S; const r = this.r = new Float32Array(N_OSSA * 3); for (const [n, i] of Object.entries(K)) if (giunti[n]) r.set(giunti[n], i * 3); this.muso = Float32Array.from(giunti.muso); this.alto = -giunti.piedePS[1]; this.anca = this.alto; this.gambe = [] }
}
export class Volatile {
  constructor(ossatura, scala = 1) {
    this.O = ossatura; this.k = scala; this.R = new Float32Array(N_OSSA * 9); this.P = new Float32Array(N_OSSA * 3); this.muso = new Float32Array(3)
    this.x = this.y = this.z = this.rotta = this.becca = this.rollio = 0; this.w = Math.random() * 6; this.t = Math.random() * 50
    this.strizza = 0; this.apertura = -1
    this.batte = 0; this.aperte = 1; this.zampe = 0; this.gYaw = 0; this.gSu = 0; this.coda = 0; this.diedro = 0.1; this.indietro = 0; this.collo = 1; this.corna = 1; this.v = 0
  }
  posa(x, z, rotta, y = 0) { this.x = x; this.y = y; this.z = z; this.rotta = rotta; this.aggiorna(0); this.apertura = -1 }
  /** becca: naso in su (+); rollio: ala sinistra in su (+). batte: 0 plana … 1 batte forte. */
  aggiorna(dt) {
    const { O, R, P, k } = this, S = O.S, r = O.r; this.t += dt; this.w = (this.w + dt * (S.battito ?? 3) * 6.2832 * (0.75 + 0.35 * this.batte)) % 6.283185307
    // In atterraggio la simulazione chiude le ali in un fotogramma.
    // Fai rientrare polso, gomito e spalla in un quarto di secondo.
    const ap = limita(this.aperte, 0, 1)
    const aperte = this.apertura = !dt || this.apertura < 0 ? ap : Math.max(ap, this.apertura - dt * 4)
    const piega = 1 - aperte, posato = this.zampe * piega, beccata = posato * liscio(.05, .86, -this.becca)
    const china = (1 - posato) * -this.becca + .51 * beccata - .14 * posato * liscio(-.08, .12, this.becca)
    // Il gracchio si inclina attorno alle anche, senza trascinare le dita.
    terna(R, 0, this.rotta, china, this.rollio)
    const ky = r[K.femoreS * 3 + 1], kz = r[K.femoreS * 3 + 2], si = Math.sin(china), co = 1 - Math.cos(china)
    const sposta = (co * kz - si * ky) * k * posato
    P[0] = this.x + sposta * Math.sin(this.rotta)
    P[1] = this.y + (co * ky + si * kz) * k * posato
    P[2] = this.z + sposta * Math.cos(this.rotta)
    const osso = (i, q, ry, rx, rz, s) => { terna(A9, 0, ry, rx, rz); per(R, i * 9, R, q * 9, A9, 0); const p = q * 9, dx = (r[i * 3] - r[q * 3]) * k, dy = (r[i * 3 + 1] - r[q * 3 + 1]) * k, dz = (r[i * 3 + 2] - r[q * 3 + 2]) * k; P[i * 3] = P[q * 3] + R[p] * dx + R[p + 3] * dy + R[p + 6] * dz; P[i * 3 + 1] = P[q * 3 + 1] + R[p + 1] * dx + R[p + 4] * dy + R[p + 7] * dz; P[i * 3 + 2] = P[q * 3 + 2] + R[p + 2] * dx + R[p + 5] * dy + R[p + 8] * dz; if (s !== 1) for (let j = 0; j < 9; j++) R[i * 9 + j] *= s }
    for (let i = 1; i < 31; i++) osso(i, 0, 0, 0, 0, 1)
    // In volo lo sguardo rimane sul bersaglio. A terra il collo porta
    // il becco alla neve e la mandibola si chiude subito prima del contatto.
    // Animali.vola porta il comando dell'aquila fra 0 e .8. Ai due
    // estremi annulla la pendenza dell'ampiezza, senza ritardare la fase.
    const aquila = S === SPECIE.aquila, w = this.w
    const b = aquila && this.batte <= .8 ? .8 * liscio(0, .8, this.batte) : this.batte
    const amp = b * (S.ampiezza ?? .75), su = Math.sin(w), velocita = Math.cos(w)
    const spinta = velocita * b
    let risale = Math.max(0, spinta)
    // Fra -.5 e .5 raccorda la piega del polso e del gomito con
    // velocità e accelerazione continue anche all'inversione dell'ala.
    if (aquila && Math.abs(velocita) < .5) {
      const u = velocita + .5
      risale = b * u * u * u * (1 - .5 * u)
    }
    const ritardo = Math.sin(w - .55), mano = Math.sin(w - 1.15)
    const trema = (1 - b) * .015 * Math.sin(this.t * 7.3)
    const cerca = (this.t * .31) % 1
    this.strizza = liscio(.942, .965, cerca) * liscio(1, .967, cerca)
    const sguardo = this.gYaw * (1 - beccata), mento = .085 * posato * Math.max(0, 1 - Math.abs(beccata - .73) * 4)
    osso(K.collo1, 0, sguardo * .45, -.4 * (this.gSu + china * (1 - beccata)) + .325 * beccata, -this.rollio * .35, 1)
    osso(K.testa, K.collo1, sguardo * .55, -.60 * this.gSu - .45 * china * (1 - beccata) - .035 * beccata, -this.rollio * .45, 1)
    osso(K.mascella, K.testa, 0, mento, 0, 1)
    osso(K.corna, K.testa, 0, 0, 0, 1)

    // Le timoniere esterne si allargano in frenata e si accostano
    // nella picchiata. In virata il timone asseconda il rollio.
    const freno = this.coda * aperte, ventaglio = .32 * freno - .22 * piega - .21 * this.indietro + .05 * Math.abs(this.rollio)
    osso(K.coda1, 0, -.09 * this.rollio, -.18 * freno - .04 * spinta - .05 * beccata, -this.rollio * .35, 1)
    osso(K.coda2, K.coda1, -ventaglio, 0, 0, 1)
    osso(K.coda3, K.coda1, ventaglio, 0, 0, 1)
    const estesa = liscio(.03, .86, aperte), raccolta = 1 - liscio(.16, .68, aperte)
    for (let l = 0; l < 2; l++) {
      const d = l ? -1 : 1, o = l ? K.scapolaD : K.scapolaS
      const alza = .82 * Math.sin(piega * Math.PI) + .21 * freno
      const radice = this.diedro + alza + amp * su * estesa + d * (trema + this.rollio * .054)
      osso(o, 0, d * (this.indietro * .35 + .26 * risale + piega * .98), -.20 * spinta + .05, d * radice, estesa)
      osso(o + 1, o, d * (-this.indietro * .75 - .50 * risale - piega * 1.82), 0, d * (-this.diedro * .5 + amp * .42 * ritardo - .10 * b), 1)
      osso(o + 2, o + 1, d * (this.indietro * .95 + .68 * risale + piega * 1.96), .18 * spinta, d * (this.diedro * .55 + amp * .55 * mano + .05), 1)
      osso(l ? K.metaAD : K.metaAS, 0, d * piega * (1 - raccolta) * .25, 0, 0, raccolta)
      // Le zampe si ripiegano sotto il ventre, senza ridurre la taglia
      // delle dita. Prima si raccoglie il tarso e poi la coscia.
      const anca = l ? K.femoreD : K.femoreS, stretta = 1 - this.zampe
      osso(anca, 0, 0, 1.46 * stretta - this.zampe * china, 0, 1)
      osso(anca + 1, anca, 0, .66 * stretta, 0, 1)
      osso(anca + 3, anca + 1, 0, -1.68 * stretta, 0, 1)
    }
    const q = K.testa * 9, m = O.muso, i = K.testa * 3, dx = (m[0] - r[i]) * k, dy = (m[1] - r[i + 1]) * k, dz = (m[2] - r[i + 2]) * k; this.muso[0] = P[i] + R[q] * dx + R[q + 3] * dy + R[q + 6] * dz; this.muso[1] = P[i + 1] + R[q + 1] * dx + R[q + 4] * dy + R[q + 7] * dz; this.muso[2] = P[i + 2] + R[q + 2] * dx + R[q + 5] * dy + R[q + 8] * dz
  }
  scrivi(out, da, ox, oy, oz) {
    const { R, P, k } = this, r = this.O.r
    for (let i = 0; i < 31; i++) { const o = i * 9, q = i * 3, w = da + i * 12, a = r[q], b = r[q + 1], c = r[q + 2]; for (let j = 0; j < 3; j++) { const m0 = R[o + j] * k, m1 = R[o + 3 + j] * k, m2 = R[o + 6 + j] * k; out[w + j * 4] = m0; out[w + j * 4 + 1] = m1; out[w + j * 4 + 2] = m2; out[w + j * 4 + 3] = P[q + j] - (j === 0 ? ox : j === 1 ? oy : oz) - m0 * a - m1 * b - m2 * c } }
  }
}
export { limita }
