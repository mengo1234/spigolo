// Gli strati continui della discesa: vento, neve, lamina, raschio, fresca e cassa della tavola.
// Un giro di tre secondi che si ripete l'orecchio lo impara subito. Qui ogni strato pesca pezzi di rumore da punti a caso
// di una traccia di sei secondi, a velocità appena diverse, e li sfuma uno nell'altro: non torna mai uguale.
import { aBlocchi } from './eco.js'
const TAU = Math.PI * 2, fra = (a, b) => a + (b - a) * Math.random(), limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), liscio = (x) => { x = limita(x); return x * x * (3 - 2 * x) }
const SALE = Float32Array.from({ length: 33 }, (_, i) => Math.sin(i / 32 * Math.PI / 2)), SCENDE = SALE.slice().reverse() // a potenza costante: l'incrocio non si sente
const SUONA = 0.0006

/** Un numero morbido e irregolare fra -1 e 1: niente onde periodiche. */
const caso = new Float32Array(1024).map(() => Math.random() * 2 - 1)
function mosso(x) { const i = Math.floor(x), u = x - i; return caso[i & 1023] + (caso[(i + 1) & 1023] - caso[i & 1023]) * u * u * (3 - 2 * u) }

// aria e strappi escono sempre da un filtro sotto i 6 kHz: a 24 kHz si preparano in metà tempo e metà memoria
function traccia(c, secondi, R, riempi) { const b = c.createBuffer(1, Math.round(R * secondi), R); riempi(b.getChannelData(0), R); return b }
function pareggia(d, rms) { let e = 0; for (const x of d) e += x * x; const k = rms / Math.sqrt(e / d.length); for (let i = 0; i < d.length; i++) d[i] *= k }
/** Aria: tanti bassi, pochi alti, e il soffio che si gonfia e si sgonfia. */
const aria = (d, R) => { let p = 0, q = 0; const a = 1 - Math.exp(-TAU * 140 / R), b = 1 - Math.exp(-TAU * 900 / R); for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; p += (w - p) * a; q += (w - q) * b; d[i] = p * 7 + q * 2.2 + w * 0.12 } pareggia(d, 0.2) }
/** Neve battuta sotto la soletta: un fruscio fine fatto di cristalli, fitti e piccoli, ognuno con un attacco breve ma non secco. */
const cristalli = (d, R) => { let e = 0, su = 0, m = 1, y = 0; const cala = Math.exp(-1 / (R * 0.0016)), sale = 1 - Math.exp(-1 / (R * 0.0003)); for (let i = 0; i < d.length; i++) { if (Math.random() < 900 / R) su += 0.25 + 1.1 * Math.random() ** 3; su *= cala; e += (su - e) * sale; if (Math.random() < 30 / R) y = fra(0.75, 1.25); m += (y - m) * 0.002; d[i] = (Math.random() * 2 - 1) * (0.42 + e) * m } pareggia(d, 0.2) }
/** Lamina che gratta: strappi irregolari che si attaccano e si staccano, da 35 a 90 al secondo a velocità media. */
const strappi = (d, R) => { let resta = 0, forza = 0, e = 0, su = 0; const sale = 1 - Math.exp(-1 / (R * 0.0007)), cala = Math.exp(-1 / (R * 0.011)); for (let i = 0; i < d.length; i++) { if (resta-- <= 0) { resta = R / fra(35, 90); forza = 0.35 + 1.1 * Math.random() ** 2; su = forza } su *= cala; e += (su - e) * sale; d[i] = (Math.random() * 2 - 1) * (0.22 + e) } pareggia(d, 0.2) }

class Strato {
  constructor(c, traccia, filtri, uscita, lato = 0) {
    Object.assign(this, { c, traccia, passo: 1, fino: -1, vive: [], livello: 0 })
    this.f = filtri.map(([tipo, hz, Q]) => { const k = c.createBiquadFilter(); k.type = tipo; k.frequency.value = hz; k.Q.value = Q; return aBlocchi(k) }); this.k = this.f[0]
    this.g = c.createGain(); this.g.gain.value = 0; [...this.f, this.g].reduce((a, b) => a.connect(b))
    if (lato) { const p = c.createStereoPanner(); p.pan.value = lato; this.g.connect(p).connect(uscita) } else this.g.connect(uscita)
  }
  /** x volume, k quanto in fretta, passo: la velocità della traccia (gli strappi si infittiscono con gli sci). */
  vai(x, k = 0.06, passo = 1) {
    const t = this.c.currentTime, prima = this.livello; if (x < SUONA && prima < SUONA) return // muto e resta muto: nessun comando all'audio
    if (Math.abs(x - prima) > 0.012 * prima || x < SUONA) { this.livello = x; this.g.gain.setTargetAtTime(x, t, k) } // sotto un decimo di dB non si sente
    if (Math.abs(passo - this.passo) > 0.02) { this.passo = passo; for (const q of this.vive) q.s.playbackRate.setTargetAtTime(passo * q.suo, t, 0.08) }
    if (x > SUONA && t > this.fino - 0.35) this.pezzo(t)
  }
  pezzo(t) {
    const { c } = this, spento = t >= this.fino, sfuma = spento ? 0.008 : fra(0.22, 0.34), da = spento ? t : Math.max(t, this.fino - 0.34), dura = fra(1.5, 3), suo = fra(0.94, 1.06), s = c.createBufferSource(), g = c.createGain(), q = { s, suo }
    s.buffer = this.traccia; s.loop = true; s.playbackRate.value = this.passo * suo; g.gain.value = 0; g.gain.setValueCurveAtTime(SALE, da, sfuma); g.gain.setValueCurveAtTime(SCENDE, da + dura - 0.34, 0.33)
    s.connect(g).connect(this.k); s.start(da, Math.random() * (this.traccia.duration - 0.1)); s.stop(da + dura); this.fino = da + dura
    this.vive.push(q); s.onended = () => { s.disconnect(); g.disconnect(); const i = this.vive.indexOf(q); if (i >= 0) this.vive.splice(i, 1) }
  }
}

export class StratiDiscesa {
  /** g: il canale degli effetti. */
  constructor(c, g) {
    this.c = c; this.strada = Math.random() * 500; this.prima = c.currentTime; this.carico = 0; this.danza = 0; this.detto = new Map(); this.sentito = -1; this.grattava = 0
    const A = traccia(c, 6, 24000, aria), C = traccia(c, 6, c.sampleRate, cristalli), S = traccia(c, 6, 24000, strappi), lato = this.lato = c.createStereoPanner(); lato.connect(g) // la lamina si sente dalla parte in cui curvi
    // due orecchie, due venti: ognuno con le sue raffiche
    this.vento = [-0.75, 0.75].map((p) => new Strato(c, A, [['lowpass', 400, 0.3]], g, p))
    this.fischio = new Strato(c, A, [['bandpass', 1100, 0.9], ['highpass', 500, 0]], g)
    this.neve = [-0.45, 0.45].map((p) => new Strato(c, C, [['highpass', 1500, 0], ['lowpass', 5200, 0]], g, p))
    this.lama = new Strato(c, C, [['bandpass', 3000, 1.5]], lato); this.corpo = new Strato(c, A, [['bandpass', 260, 0.7]], lato) // il filo che incide, e il peso che ci spingi dentro
    this.raschia = new Strato(c, S, [['bandpass', 1500, 0.7]], lato)
    // la fresca avvolge: il fruscio pieno in basso e la polvere che ricade, una per orecchio
    this.farina = [-0.4, 0.4].map((p) => new Strato(c, A, [['lowpass', 620, 0]], g, p)); this.pulviscolo = [-0.8, 0.8].map((p) => new Strato(c, C, [['bandpass', 3400, 0.4]], g, p))
    this.velluto = new Strato(c, S, [['bandpass', 400, 5]], g) // le righe del gatto sotto la soletta: a passo fisso, quindi cantano più alto quanto più corri
    this.vetro = new Strato(c, S, [['bandpass', 4300, 9]], lato); this.poltiglia = new Strato(c, C, [['bandpass', 760, 0.7]], g) // il ghiaccio che stride, e la neve bagnata del pomeriggio che trascina
    this.cassa = new Strato(c, S, [['bandpass', 230, 1.4], ['lowpass', 900, 0]], g) // la tavola è larga e vuota: quando gratta suona come una cassa
    this.tutti = [...this.vento, this.fischio, ...this.neve, this.lama, this.corpo, this.raschia, ...this.farina, ...this.pulviscolo, this.velluto, this.vetro, this.poltiglia, this.cassa]
  }
  /** brezza e folata 0..1: il tempo che fa. */
  passo(v, spigolo, sbando, d, brezza = 0, folata = 0) {
    const t = this.c.currentTime, dt = limita(t - this.prima, 0, 0.1); this.prima = t; this.strada += v * dt
    const q = Math.min(1, v / 18), Q = limita(v / 28), su = d?.aria ? 0 : 1, fr = d?.fresca ?? 0, gelo = d?.gelo ?? 0, T = d?.attrezzo === 'tavola' ? 1 : 0
    const gratta = limita(Math.max(sbando, Math.abs(d?.derapata ?? 0), 0.4 * (d?.spazza ?? 0))), e = Math.min(1, Math.abs(spigolo) / 55), inciso = liscio(e) * (1 - gratta), va = Math.min(1, v / 7)
    this.carico += (limita(v * Math.abs(d?.giro ?? 0) / 9.81, 0, 1.6) - this.carico) * (1 - Math.exp(-dt * 9)); const G = this.carico * su
    // fra una curva e l'altra gli sci si alleggeriscono e la neve tace per un attimo: è lì che nasce il ritmo della discesa
    this.danza += (e - this.danza) * (1 - Math.exp(-dt / 1.1)); const cambio = liscio(this.danza * 2.2) * (1 - liscio(e * 2.6)), zuppa = limita(d?.pesante ?? 0), liscia = (1 - fr) * (1 - gelo) * (1 - zuppa)
    // l'orecchio non segue 60 ritocchi al secondo: ne bastano una trentina, ma una sterzata si sente subito
    if (t - this.sentito < 0.024 && t >= this.sentito && Math.abs(gratta - this.grattava) < 0.08) return; this.sentito = t; this.grattava = gratta
    const s = this.strada, grana = 1 + 0.2 * mosso(s / 2.3) + 0.14 * mosso(s / 0.55 + 90) // la pista non è liscia: la trama la decide la strada fatta, non l'orologio
    const f = (p, x, k) => { const y = this.detto.get(p); if (y !== undefined && Math.abs(x - y) < (p === this.lato.pan ? 0.01 : 0.012 * y)) return; this.detto.set(p, x); p.setTargetAtTime(x, t, k) }, tono = (S, x, k) => { if (S.livello > SUONA) f(S.k.frequency, x, k) }
    this.vento.forEach((V, i) => {
      const r = 1 + (0.12 + 0.24 * Q) * mosso(t * 0.7 + i * 333) + (0.05 + 0.22 * Q) * mosso(t * (3 + 4 * Q) + i * 517) // l'aria sbatte sulle orecchie, più in fretta quando corri
      V.vai(((0.026 + 0.38 * Q ** 1.7) * (su ? 1 : 1.3) + 0.015 * brezza + 0.1 * folata) * r, 0.09); tono(V, (240 + 900 * Q + 260 * folata) * (0.7 + 0.3 * r), 0.12)
    })
    this.fischio.vai(0.16 * Q ** 2.4 * (1 + 0.35 * mosso(t * 1.3 + 40)), 0.15); tono(this.fischio, 900 + 900 * Q + 160 * mosso(t * 0.9 + 70), 0.2)
    const ritmo = 0.82 + 0.36 * q
    for (const N of this.neve) { N.vai(su * va * (0.066 + 0.15 * q) * (1 - 0.8 * fr) * (1 - 0.35 * gratta) * (1 - 0.45 * cambio) * (1 - 0.4 * zuppa) * (1 - 0.35 * gelo) * (1 - 0.6 * inciso) * grana, 0.03, ritmo); tono(N, ((T ? 600 : 750) + 750 * q + 1300 * gelo) * (1 - 0.35 * zuppa), 0.1) }
    this.lama.vai(su * inciso * va * (0.17 + 0.42 * q) * (0.65 + 0.45 * G) * (1 - 0.8 * fr) * grana, 0.04, ritmo); tono(this.lama, (T ? 1400 : 2700) + 1300 * e + 700 * q + 900 * gelo, 0.07)
    this.corpo.vai(su * inciso * va * 0.34 * G * (1 - 0.5 * fr), 0.07); tono(this.corpo, (T ? 150 : 200) + 90 * q + 60 * G, 0.1)
    this.raschia.vai(su * va * (gratta * (0.36 + 0.76 * q) + 0.24 * gelo * inciso) * (1 + 0.35 * gelo) * (1 - 0.8 * fr) * grana, 0.02, 0.6 + 0.75 * q); tono(this.raschia, (T ? 1350 - 520 * gratta : 2200 - 900 * gratta) * (1 + 0.6 * gelo), 0.07)
    this.velluto.vai(su * liscia * va * (0.035 + 0.075 * q) * (1 - gratta) * (1 - 0.5 * cambio) * grana, 0.05); tono(this.velluto, limita(v / 0.031, 120, 1100), 0.09) // una riga ogni tre centimetri
    this.vetro.vai(su * gelo * va * (0.05 + 0.3 * Math.max(gratta, inciso)) * grana, 0.02, 0.8 + 0.9 * q); tono(this.vetro, 3300 + 1500 * q + 500 * mosso(s / 1.7 + 30), 0.05)
    this.poltiglia.vai(su * zuppa * (1 - gelo) * va * (0.14 + 0.2 * q + 0.1 * G) * grana, 0.06, 0.5 + 0.2 * q); tono(this.poltiglia, 520 + 420 * q, 0.1)
    for (const F of this.farina) { F.vai(su * fr * va * (0.13 + 0.2 * q + 0.13 * G + 0.1 * limita(d?.affondo ?? 0)) * (1 + 0.8 * (grana - 1)) * 0.62, 0.08); tono(F, 340 + 520 * q, 0.1) } for (const F of this.pulviscolo) F.vai(su * fr * va * (0.05 + 0.13 * q + 0.07 * G) * (1 - 0.5 * zuppa) * grana, 0.08, 0.8)
    this.cassa.vai(T * su * va * (gratta * (0.36 + 0.66 * q) + 0.12 * q) * (1 - 0.8 * fr) * grana, 0.04, 0.6 + 0.6 * q); tono(this.cassa, 170 + 130 * q + 60 * e, 0.1)
    f(this.lato.pan, limita(spigolo / 90, -0.45, 0.45), 0.08)
  }
  ferma() { for (const s of this.tutti) { s.livello = 0; s.g.gain.setTargetAtTime(0, this.c.currentTime, 0.3) } }
}
