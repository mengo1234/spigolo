// Il fronte: una perturbazione che sta in un posto e si muove. Nasce a ponente, avanza alla velocità sua, passa sopra la montagna, se ne va a levante.
// Da qui esce il tempo di OGNI punto: x, z dicono se è già arrivata, la quota quanto picchia. Prima il tempo era uno solo per tutti.
//   fronte.parte({ lontano: 15000 })     ne fa partire una da 15 km · tieni: si ferma sopra di noi (il tempo scelto a mano, le prove)
//   fronte.tempo(B, x, y, z, T)          i numeri del tempo in quel punto; B è il tempo di fondo (cielo.js, TEMPI)
//   fronte.dista(x, z)                   metri che mancano al suo arrivo lì; negativi quando ci sei dentro · fronte.passata(x, z): metri dalla sua coda, positivi quando è finita
// E il mare di nebbia: `mare` 0..1 quanto ce n'è, `tetto` la quota del pelo. Sotto non si vede, sopra è sereno. Niente three qui: si prova da riga di comando.
const limita = (v, a, b) => Math.min(b, Math.max(a, v)), liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, mescola = (a, b, t) => a + (b - a) * t
export const VERSO = [0.8, -0.6], CORRE = 90, LUNGA = 18000, LONTANA = 15000, SCIOLTA = 14000 // da dove tira il vento (vento.js) · metri al secondo: 32 km/h, col giorno che qui scorre dieci volte più svelto · quant'è spessa · da dove si vede · quando è lontana di là
export const TETTO = -70 // il pelo della nebbia: il paese sta a −500, i rifugi di mezzo a +25, le cime a +340
export const NOMI = ['nubi', 'veli', 'grigio', 'foschia', 'valle', 'neve', 'vento', 'mare', 'tetto']
/** «Quanto si vede» si mescola per ordini di grandezza, il resto dritto. */
export const fra = (n, a, b, t) => (n === 'foschia' || n === 'valle' ? Math.exp(mescola(Math.log(a), Math.log(b), t)) : mescola(a, b, t))
const verso = (T, A, t) => { if (t > 0) for (const n of NOMI) if (A[n] !== undefined && T[n] !== undefined) T[n] = fra(n, T[n], A[n], t); return T }

const VELI = { nubi: 0.3, veli: 1, grigio: 0.34, foschia: 80e3, valle: 26e3, vento: 0.7 } // prima arrivano i veli, col sole lattiginoso e l'aria ferma
const PIOMBO = { nubi: 0.8, veli: 0.2, grigio: 0.86, foschia: 14e3, valle: 9e3, neve: 0.08, vento: 1.35 } // poi il cielo di piombo e le prime folate
const BASSA = { nubi: 0.9, veli: 0, grigio: 1, foschia: 700, valle: 1400, neve: 0.75, vento: 1.45 }, ALTA = { nubi: 0.9, veli: 0, grigio: 1, foschia: 62, valle: 900, neve: 1, vento: 2.9 } // in paese nevica forte; in cresta non si vede la punta degli sci degli altri
export const SCHIARITA = { nubi: 0.34, veli: 0.42, grigio: 0, foschia: 300e3, valle: 60e3, neve: 0, vento: 0.95, mare: 1, tetto: TETTO } // aria lavata, brandelli di nubi, e il mare di nebbia rimasto in valle
const DENTRO = { nubi: 0.5, veli: 0, grigio: 0.93, foschia: 85, valle: 500, neve: 0, vento: 0.15 }

/** Il pelo del mare non è piatto: onde larghe e lente. Gli stessi conti nello shader (fronte-vista.js, ONDE). */
export const onde = (x, z, t) => 9 * Math.sin(x * 0.0061 + z * 0.0023 + t * 0.045) + 6 * Math.sin(x * -0.0047 + z * 0.0089 - t * 0.06) + 3.5 * Math.sin(x * 0.017 + z * 0.013 + t * 0.09)

export class Fronte {
  constructor() { this.attivo = false; this.c = 0; this.t = 0; this.tieni = false; this.fretta = 1; this.T = {} }
  /** x, z: chi gioca, da cui si conta la distanza. */
  parte({ lontano = LONTANA, tieni = false, x = 0, z = 0 } = {}) { this.attivo = true; this.tieni = tieni; this.c = x * VERSO[0] + z * VERSO[1] - lontano; this.nato = lontano; return this }
  smetti() { this.attivo = this.tieni = false; return this }
  dista(x, z) { return this.attivo ? x * VERSO[0] + z * VERSO[1] - this.c : Infinity }
  passata(x, z) { return this.attivo ? -LUNGA - this.dista(x, z) : -Infinity }
  /** Secondi (di gioco) all'arrivo o alla fine lì; con chi aspetta al rifugio corrono di più. */
  arriva(x, z) { return this.dista(x, z) / CORRE }
  finisce(x, z) { return this.tieni ? Infinity : (this.dista(x, z) + LUNGA + 900) / CORRE }
  /** 0..1: quanto ci sei dentro. */
  dentro(x, z) { return this.attivo ? liscio(900, -500, this.dista(x, z)) * (1 - liscio(-700, 1500, this.passata(x, z))) : 0 }
  /** 0..1: la gente guarda il cielo e comincia a coprirsi prima che nevichi. */
  allarme(x, z) { return this.attivo ? liscio(4200, 1500, this.dista(x, z)) * (1 - liscio(-700, 1500, this.passata(x, z))) : 0 }

  /** Torna vero quando è passata del tutto. */
  passo(dt, x, z) {
    this.t += dt; if (!this.attivo) return false
    if (this.tieni && this.dista(x, z) < -LUNGA * 0.4) return false
    this.c += CORRE * this.fretta * dt; return this.passata(x, z) > SCIOLTA
  }

  /** Il tempo in un punto. Scrive in T e lo torna. Senza fronte e senza mare è il tempo di fondo, identico. */
  tempo(B, x, y, z, T = this.T) {
    for (const n of NOMI) T[n] = B[n] ?? (n === 'tetto' ? TETTO : 0)
    if (this.attivo) {
      const D = this.dista(x, z), R = this.passata(x, z), su = liscio(-350, 250, y)
      if (R < 1500) {
        verso(T, VELI, liscio(14000, 7000, D)); verso(T, PIOMBO, liscio(6500, 1400, D)); T.mare *= 1 - liscio(3000, 500, D) // il vento spazza la nebbia
        const k = liscio(900, -500, D); if (k > 0) { const S = this.S ??= {}; for (const n in ALTA) S[n] = fra(n, BASSA[n], ALTA[n], su); verso(T, S, k) }
      }
      if (R > -700) { const k = liscio(-700, 1500, R); verso(T, SCHIARITA, k); T.mare = liscio(1200, 6000, R) }
    }
    if (T.mare > 0.001) { const giu = T.tetto + onde(x, z, this.t) - y, k = liscio(-10, 24, giu) * T.mare; if (k > 0) { verso(T, DENTRO, k); T.grigio = mescola(T.grigio, 0.62, k * (1 - liscio(15, 90, giu))) } } // vicino al pelo la nebbia è piena di sole
    T.sotto = T.mare > 0.001 ? liscio(-10, 24, T.tetto + onde(x, z, this.t) - y) * T.mare : 0
    return T
  }
  /** Quanta neve porta e lascia il vento: di più dietro i dossi (sottovento), quasi niente dove batte. gx, gz: di quanto sale il terreno a ogni metro. */
  accumulo(gx, gz, soffiata) { const contro = gx * VERSO[0] + gz * VERSO[1]; return limita(1 - 2.6 * soffiata * contro, 0.3, 1.9) }
  /** Come si chiama il tempo lì, per chi ne parla (frasi.js); null: quello di fondo. */
  nome(x, z) { if (!this.attivo) return null; const R = this.passata(x, z), D = this.dista(x, z); return R > 300 ? 'schiarita' : D < 0 ? 'bufera' : D < 4500 ? 'coperto' : D < 11000 ? 'velato' : null }
}
