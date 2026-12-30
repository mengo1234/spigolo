// Chi ha la maschera piena e quando. Tutti nascono con la leggera; la piena (0,8 MB da scaricare, circa 100 MB sulla scheda) la prende chi è vicino, dal più vicino, due alla volta, e la lascia chi si allontana.
export const MASCHERE = { prende: 12, lascia: 25, insieme: 2, riprova: 20, quante: 5 /* al massimo: si vedono solo sotto i tre metri e mezzo, e attorno al fuoco sono in quattordici */, pazienza: 10 }
export class Maschere {
  /** compila: chi prepara i programmi prima di mostrarla. solo: vero sul telefono, che da vicino prende la maschera piccola (0,18 MB da scaricare, circa 7 sulla scheda). */
  constructor(compila, solo = false) { this.compila = compila; this.solo = solo; this.mano = new Set(); this.t = this.fila = 0 }
  /** L: [{ corpo, d }] i corpi già nati, d in metri da chi guarda. nascono: ne arriva ancora qualcuno da qui vicino, e i corpi leggeri vengono prima. */
  passo(L, dt, nascono = false) {
    this.t += dt; this.fila = nascono ? this.fila + dt : 0; for (const { corpo, d } of L) if (corpo.chiesta && d > MASCHERE.lascia) { corpo.chiesta = false; corpo.leggera() }
    if (nascono && this.fila < MASCHERE.pazienza /* se uno non riesce a nascere gli altri non aspettano per sempre */ || this.mano.size >= MASCHERE.insieme) return; let v = null; for (const q of L) if (!q.corpo.chiesta && q.d < MASCHERE.prende && !(q.corpo.dopo > this.t) && (!v || q.d < v.d)) v = q; if (!v) return
    const con = L.filter((q) => q.corpo.chiesta); if (con.length >= MASCHERE.quante) { const u = con.reduce((a, b) => (b.d > a.d ? b : a)); if (u.d < v.d + 2 || this.mano.has(u.corpo)) return; u.corpo.chiesta = false; u.corpo.leggera() }
    const c = v.corpo; c.chiesta = true; this.mano.add(c); c.piena(this.compila, this.solo).catch(() => { c.chiesta = false; c.dopo = this.t + MASCHERE.riprova }).finally(() => this.mano.delete(c)) // senza rete resta la leggera, e si riprova
  }
}
