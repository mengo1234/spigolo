// Che cosa manca a uno, adesso, e quindi che cosa va a fare: lo strato comune di chi vive nel gioco (paese, sentieri, e ogni gruppo nuovo). Tutto locale.
// I bisogni salgono coi minuti e con quello che c'è attorno; ogni posto offre di toglierne qualcuno; si sceglie quello che vale di più, contando la strada da fare
// e quello che si è già fatto. Nessuna lista in ordine: finita una cosa si guarda di nuovo come si sta.
//
// Per un gruppo nuovo (un villaggio, una compagnia) bastano tre righe:
//   p.bisogni ??= new Bisogni(p.seme, { fame: 1.3, compagnia: .6 })          // i gusti: 1 = come tutti; anche bisogni suoi, col tempo in secondi in `tempi`
//   p.bisogni.passa(t, ambiente(mondo, { rumore }))                          // quando si deve decidere, non a ogni fotogramma
//   const o = p.bisogni.scegli([{ nome: 'forno', toglie: { fame: 1 }, metri: 40, passi: [...] }, …]) ; … ; p.bisogni.fatto(o)
// Il corpo non va toccato: chi decide dà solo una meta o un'azione, e il passaggio da un gesto all'altro lo fa la Mente (intenzioni.js: strada() per chi ha un copione).

/** Secondi perché un bisogno passi da 0 a 1 in una persona qualunque. */
export const TEMPI = { freddo: 300, fame: 620, stanco: 420, curioso: 170, compagnia: 260, via: 900 }
const caso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }, lim = (x, a, b) => Math.min(b, Math.max(a, x))

/** Che aria tira: ora, freddo, neve che cade, rumore. Quello che manca vale come una bella mattina. */
export function ambiente(mondo, piu = {}) {
  const C = mondo?.cielo, h = C?.h ?? 10, T = C?.T, neve = lim((T?.neve ?? 0) * 1.3, 0, 1), vento = lim((T?.vento ?? 0) * .8, 0, 1)
  return { h, neve, vento, gelo: lim(.55 + .5 * neve + .3 * vento + (h < 9.5 || h > 16 ? .45 : 0), 0, 1.8), pranzo: Math.exp(-(((h - 12.7) / 1.1) ** 2)), sera: lim((h - 15.2) / 1.6, 0, 1), rumore: 0, ...piu }
}

export class Bisogni {
  constructor(seme, gusti = {}, tempi = TEMPI) { this.seme = seme; this.n = 0; this.t = null; this.tempi = tempi; this.gusti = gusti; this.v = {}; this.fatti = []; let i = 0; for (const k in tempi) this.v[k] = .15 + .75 * caso(seme * 1.7 + ++i * 5.3); this.v.via = .1 * caso(seme) }
  dado(a = 0, b = 1) { return a + (b - a) * caso(this.seme * 3.3 + ++this.n * 1.61) }
  gusto(k) { return (this.gusti[k] ?? 1) * (.7 + .6 * caso(this.seme * 2.9 + k.length * 7 + k.charCodeAt(0))) }
  /** Il tempo passato dall'ultima volta che ci si è pensato, tutto insieme. */
  passa(t, A) {
    const dt = this.t === null ? 0 : Math.max(0, t - this.t); this.t = t; const come = { freddo: A.gelo, fame: .5 + 1.6 * A.pranzo, via: 1 + 5 * A.sera, compagnia: 1 + .3 * A.rumore, curioso: 1 - .5 * A.neve }
    for (const k in this.tempi) this.v[k] = lim(this.v[k] + dt / this.tempi[k] * this.gusto(k) * (come[k] ?? 1), 0, 1.4); this.A = A; return this
  }
  succede(k, quanto) { this.v[k] = lim((this.v[k] ?? 0) + quanto, 0, 1.4) } // un rumore, un amico che passa, una caduta: arriva da fuori
  /** Offerte: { nome, toglie: { bisogno: 0..1 }, metri, peso } → la migliore, o null se niente vale la strada. */
  scegli(L, soglia = .12) {
    let m = null, voto = soglia; for (const o of L) { let s = 0; for (const k in o.toglie) s += o.toglie[k] * (this.v[k] ?? 0) ** 1.5; const i = this.fatti.lastIndexOf(o.nome), da = i < 0 ? 9 : this.fatti.length - i; s = s * (o.peso ?? 1) * (da > 4 ? 1 : .12 + .2 * (da - 1)) - (o.metri ?? 0) / 260; s *= this.dado(.86, 1.14); if (s > voto) { voto = s; m = o } } return m
  }
  /** Fatta: quel bisogno passa, e per un po' non viene più in mente. */
  fatto(o) { if (!o) return; for (const k in o.toglie) this.v[k] = Math.max(0, (this.v[k] ?? 0) - o.toglie[k]); this.fatti.push(o.nome); if (this.fatti.length > 8) this.fatti.shift() }
}
