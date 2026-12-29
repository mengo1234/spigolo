// Il Bivio della Ghiandaia: non una via, una rete. Tre linee dentro lo stesso bosco che si dividono, si incrociano e si ritrovano.
// Tutto si misura su una spina di mezzo (s metri dall'ingresso, l metri a sinistra): ogni linea è uno scostamento f(s) da lì, col suo profilo di neve.
//   morbida   gobbette da pompare, nessun salto                         tecnica   curve in sponda, due dossi e un salto che si può evitare
//   nascosta  si stacca dalla morbida: nessun cartello, solo penne azzurre
// Tre campanacci, uno per zona: per suonarli tutti in una discesa bisogna cambiare linea. Il larice in fondo alla radura accende un lume per ognuno.
// Qui ci sono la forma e le regole; quello che si vede sta in src/bivio-arredo.js.
import { TESORI } from './progressi.js'

const limita = (v, a, b) => Math.min(b, Math.max(a, v)), liscio = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** Da punti [s, valore] a una curva morbida, ferma sui punti. */
const curva = (P) => (s) => { if (s <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (s < P[i][0]) { const [a, v] = P[i - 1], [b, w] = P[i], t = (s - a) / (b - a); return v + (w - v) * t * t * (3 - 2 * t) } return P.at(-1)[1] }
const sopra = (a, b, c, d) => (s) => liscio(a, b, s) * (1 - liscio(c, d, s))

/** Le misure del bivio, tutte in metri dall'ingresso. */
export const BIVIO = {
  salto: { labbro: 200, rincorsa: 12, alto: 0.95, lato: 2.6, cade: 1.6 }, basso: -2.6, // la via piega a sinistra: la rampa sta all'interno, così chi vola largo atterra in mezzo. il salto sta su mezza via, il passaggio basso sull'altra metà
  larghi: [172, 240], radura: [262, 330], larice: 314, penne: [62, 104], cartello: [54, 0], naso: 50, mangiatoia: [294, -16], catasta: [317, 16], // la radura è vissuta: il guardiacaccia ci porta il fieno e ci lascia la legna
  dossi: [[84, 0.42], [102, 0.42]],
  campane: [{ ramo: 'nascosta', s: 110, l: 0, f: 523 }, { ramo: 'tecnica', s: 232, l: 0, f: 659 }, { s: 298, l: 11.5, f: 784 }],
  rara: { ramo: 'nascosta', s: 122, id: 'bivio:rara' },
  tratti: [[66, 118], [160, 246], [330, 420]],
}
const oscilla = sopra(158, 172, 178, 190), onda = (a, b, k) => sopra(a, a + 14, b - 14, b), S1 = onda(62, 120), S3 = onda(330, 372)
const FORMA = {
  morbida: { da: 0, a: 9999, f: curva([[20, 0], [64, -10], [102, -10], [162, 10], [236, 10], [276, 5], [322, 5.5], [350, 8.5], [364, 8.5], [416, -8.5], [420, -8.5], [456, 0]]), rilievo: (s) => 0.17 * Math.sin(s / 2.55) * (sopra(66, 76, 108, 118)(s) + sopra(162, 172, 232, 244)(s) + sopra(350, 356, 408, 418)(s)) },
  tecnica: { da: 0, a: 9999, f: (() => { const b = curva([[20, 0], [64, 10], [102, 10], [162, -10], [236, -10], [276, -5], [322, -5.5], [350, -8.5], [364, -8.5], [416, 8.5], [420, 8.5], [456, 0]]); return (s) => b(s) + 1.5 * Math.sin((s - 62) / 7.2) * S1(s) + 0.9 * Math.sin((s - 330) / 7) * S3(s) })(), rilievo: (s, d) => BIVIO.dossi.reduce((q, [c, h]) => q + (s > c - 9 && s < c + 0.8 ? h * (s < c ? ((s - c + 9) / 9) ** 1.6 : 1 - (s - c) / 0.8) * liscio(-2.6, -1.2, d) : 0), 0) }, // sul lato destro si passa rasoterra
  nascosta: { da: 60, a: 164, f: curva([[60, -9.8], [100, -25.5], [118, -25.5], [162, -10]]), rilievo: () => 0 },
}

/** La classe nasce dentro percorsi-segreti.js, che le passa la via normale: così nessuno dei due file aspetta l'altro. */
export function creaRete(Via) {
  return class Rete extends Via {
    constructor(dati, quota) {
      super(dati, quota); this.rete = true; const n = this.n
      this.rami = Object.entries(FORMA).map(([id, F]) => {
        const R = { id, ...F, a: Math.min(F.a, this.lunga) }, X = [], Z = [], Q = [], C = []
        for (let i = 0; i <= n; i++) { const p = this.posto(i * 2, R.f(i * 2)); X.push(p.x); Z.push(p.z); Q.push(quota(p.x, p.z)); C.push(limita((quota(p.x + p.tz * 7, p.z - p.tx * 7) - quota(p.x - p.tz * 7, p.z + p.tx * 7)) / 14, -0.3, 0.3)) }
        for (let k = 0; k < 60; k++) for (const V of [Q, C]) { let prima = V[0]; for (let i = 1; i < n; i++) { const q = V[i]; V[i] = (prima + 2 * q + V[i + 1]) / 4; prima = q } }
        const D = X.map((_, i) => { const a = Math.max(0, i - 1), b = Math.min(n, i + 1), x = X[b] - X[a], z = Z[b] - Z[a], m = Math.hypot(x, z) || 1; return [x / m, z / m] })
        const K = D.map((_, i) => { const [a, b] = D[Math.max(0, i - 3)], [d, e] = D[Math.min(n, i + 3)]; return Math.asin(limita(a * e - b * d, -1, 1)) / 12 })
        return Object.assign(R, { X, Z, Q, C, K, D })
      })
      // dove due linee si avvicinano la neve è la stessa: agli incroci si arriva alla stessa quota, senza scalini
      for (const V of ['Q', 'C']) { const nuove = this.rami.map((R) => R[V].map((q, i) => { let W = 0, H = 0; for (const O of this.rami) { if (i * 2 < O.da || i * 2 > O.a) continue; const w = 1 - liscio(1.5, 13, Math.abs(R.f(i * 2) - O.f(i * 2))); W += w; H += w * O[V][i] } return W ? H / W : q })); this.rami.forEach((R, k) => { R[V] = nuove[k] }) }
      for (const { Q } of this.rami) { for (let k = 0; k < 6; k++) { let prima = Q[0]; for (let i = 1; i < n; i++) { const q = Q[i]; Q[i] = (prima + 2 * q + Q[i + 1]) / 4; prima = q } } for (let i = 1; i <= n; i++) Q[i] = Math.min(Q[i], Q[i - 1] - 0.18) }
      this.ramo = Object.fromEntries(this.rami.map((R) => [R.id, R])); this.raggio += 30
      this.sgomberi = [[BIVIO.larice, 0, 6], [...BIVIO.cartello, 3.2], [49.5, 0, 4.4], [44, 0, 3.6] /* davanti alle frecce niente abeti: si devono leggere arrivando */, [...BIVIO.mangiatoia, 4], [...BIVIO.catasta, 4]] // dove c'è qualcosa in piedi fra due linee
    }
    /** Metà larghezza in più: attorno al salto, nella radura. */
    largo(id, s) { return (id === 'tecnica' ? 2.7 * sopra(BIVIO.larghi[0], BIVIO.larghi[0] + 14, BIVIO.larghi[1] - 12, BIVIO.larghi[1])(s) : 0) + 7.5 * sopra(BIVIO.radura[0], BIVIO.radura[0] + 18, BIVIO.radura[1] - 16, BIVIO.radura[1])(s) }
    attivi(s) { return this.rami.filter((R) => s >= R.da && s <= R.a) }
    /** Quanto sei fuori dalla neve buona: 0 dentro una linea qualsiasi, poi i metri dal suo bordo. */
    scarto(s, l) { let d = 1e9; for (const R of this.rami) if (s >= R.da && s <= R.a) d = Math.min(d, Math.max(0, Math.abs(l - R.f(s)) - this.largo(R.id, s))); return d }
    /** Una spalla di neve fra due linee vicine: da lontano si legge un solco che gira, non un pendio aperto. */
    spalla(s, l) { const a = this.scarto(s, l); if (a < 3.9 || a > 14) return 0; const F = this.attivi(s).map((R) => R.f(s)); return l < Math.min(...F) || l > Math.max(...F) ? 0 : 0.6 * liscio(3.9, 6.4, a) * (1 - liscio(8.5, 14, a)) * sopra(42, 56, 424, 440)(s) * (1 - sopra(244, 262, 330, 370)(s)) } // la radura resta aperta: niente spalla in mezzo
    /** Gli alberi che mancano: isole fitte fra una linea e l'altra, dove non passa nessuno; ai lati il bosco vero basta. [x, z, altezza, specie] */
    piantati(gia = []) {
      const A = [], caso = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) }
      for (let i = 0; i * 2.9 < this.lunga - 24; i++) for (let j = -15; j <= 15; j++) {
        const s = 4 + i * 2.9 + 2 * caso(i, j), l = j * 2.9 + 2 * caso(j + 40, i), a = this.scarto(s, l); if (s < BIVIO.naso || a < 5.7 || a > 13 || this.pulito(s, l)) continue
        const F = this.attivi(s).map((R) => R.f(s)), dentro = l > Math.min(...F) && l < Math.max(...F); if (!dentro || caso(i + 7, j + 3) > 0.97) continue
        const p = this.posto(s, l); if ([...gia, ...A].some((q) => Math.hypot(q[0] - p.x, q[1] - p.z) < 2.3)) continue
        const g = caso(j, i + 11); A.push([p.x, p.z, a < 7.2 ? 5 + 7 * g : 10 + 11 * g, caso(i + 3, j + 9) > 0.86 ? 1 : 0]) }
      // il bosco si apre a poco a poco: larici giovani sull'orlo della radura, mai sulla neve buona
      for (const [s, l, h] of [[268, -15.5, 4.2], [272, 15, 3.4], [281, -17, 6.2], [284, 17.5, 5.1], [305, -17.5, 3.6], [309, -15.6, 5.4], [326, 15.5, 4.4], [330, -14.5, 6]]) { const p = this.posto(s, l); if (this.scarto(s, l) > 1.6 && !this.pulito(s, l) && ![...gia, ...A].some((q) => Math.hypot(q[0] - p.x, q[1] - p.z) < 2)) A.push([p.x, p.z, h, 1]) }
      return A
    }
    pulito(s, l) { return this.sgomberi.some(([a, b, r]) => Math.hypot(s - a, l - b) < r) }
    profilo(R, s, d) {
      const u = limita(s / 2, 0, this.n), i = Math.min(this.n - 1, u | 0), t = u - i, m = (V) => V[i] + (V[i + 1] - V[i]) * t
      const conca = R.id === 'tecnica' ? sopra(158, 172, 206, 224)(s) : 0 // attorno al salto la neve porta da sola nel passaggio basso, anche chi frena a spazzaneve
      let q = m(R.Q) + conca * (0.045 * limita(d - BIVIO.basso, -4, 9) - 0.38 * Math.exp(-(((d - BIVIO.basso) / 1.7) ** 2)) + 0.6 * liscio(-4.2, -7, d)) + (R.id === 'tecnica' ? 0.45 - 0.37 * sopra(160, 178, 226, 246)(s) : 0.45) * m(R.C) * limita(d, -9, 9) + limita(m(R.K) * d * (R.id === 'tecnica' ? 6 - 6 * conca : 3.5), -0.8, 0.8) + R.rilievo(s, d)
      if (R.id === 'tecnica') { const J = BIVIO.salto, x = s - J.labbro; if (x > -J.rincorsa && x < J.cade) q += J.alto * (x < 0 ? (1 + x / J.rincorsa) ** 2 : 1 - x / J.cade) * liscio(-0.9, 1.3, d) }
      return q
    }
    fondo(s, l) {
      let W = 0, H = 0; const aperta = sopra(248, 270, 322, 344)(s) // nella radura i due profili sfumano piano uno nell'altro, senza una costa in mezzo
      for (const R of this.rami) { if (s < R.da || s > R.a) continue
        const d = l - R.f(s), a = Math.max(0.6, Math.abs(d) - 0.6 * this.largo(R.id, s) * (1 - aperta)), w = (R.id === 'nascosta' ? liscio(R.da, R.da + 10, s) * (1 - liscio(R.a - 10, R.a, s)) : 1) / a ** (4 - 2.8 * aperta)
        if (w > 0) { W += w; H += w * this.profilo(R, s, d) } }
      return H / W
    }
    /** Un punto su una linea: d metri a sinistra della linea stessa, con la direzione della linea. */
    su(id, s, d = 0) { const R = this.ramo[id], p = this.posto(s, R.f(s) + d), a = this.posto(s - 1, R.f(s - 1)), b = this.posto(s + 1, R.f(s + 1)), m = Math.hypot(b.x - a.x, b.z - a.z) || 1; return { x: p.x, z: p.z, tx: (b.x - a.x) / m, tz: (b.z - a.z) / m } }

    /** Con gli sci piatti segui la linea su cui sei; se curvi, quella verso cui vai. Di suo è la morbida: le altre si scelgono. */
    guida(x, z, rotta, e, v) {
      const q = this.posto(e.s), fx = Math.sin(rotta), fz = -Math.cos(rotta), dritto = fx * q.tx + fz * q.tz; if (dritto < 0.1) return null
      const lato = fx * q.tz - fz * q.tx, avanti = 6 + v * 0.2, l = e.l + limita(lato / dritto, -1, 1) * avanti
      let scelto = null, D = 1e9
      for (const R of this.attivi(e.s + 2)) { const d = Math.max(0, Math.abs(l - R.f(Math.min(R.a, e.s + avanti))) - 0.5 * this.largo(R.id, e.s)) - (R.id === this.scelta ? 3 : 0) - (R.id === 'morbida' ? 0.4 : 0); if (d < D) { D = d; scelto = R } }
      if (!scelto) return null; this.scelta = scelto.id
      const s = Math.min(this.lunga + 6, e.s + 5 + v * 0.5), d = e.l - scelto.f(e.s); let tieni = limita(d * 0.3, -1, 1)
      if (scelto.id === 'tecnica') { const k = sopra(BIVIO.larghi[0], BIVIO.larghi[0] + 12, BIVIO.salto.labbro + 12, BIVIO.larghi[1])(s); tieni += ((l - scelto.f(Math.min(scelto.a, e.s + avanti)) > (v < 9 ? 3 : 0.6) ? BIVIO.salto.lato : BIVIO.basso) - tieni) * k } // sul salto o di fianco: scegli tu entrando; di suo il passaggio basso, e ancora di più se arrivi troppo piano per volare
      const larga = this.largo('morbida', s); if (larga > 1) tieni = limita(d * 0.85, -larga, larga) // nella radura vai dove vuoi
      let L = scelto.f(s) + tieni; if (s > BIVIO.larice - 30 && s < BIVIO.larice + 5 && Math.abs(L) < 3.8) L = 3.8 * (Math.sign(e.l) || 1) // attorno al larice, da una parte o dall'altra
      const a = this.posto(s, L); return Math.atan2(a.x - x, z - a.z)
    }
  }
}

/** I tronchi che reggono un campanaccio: due ai lati della linea; nella radura uno solo, dalla parte del bosco, così in mezzo non c'è niente. */
export const pali = (c) => (c.ramo ? [-1, 1] : [1]), largoPalo = (c) => (c.ramo === 'tecnica' ? 6.4 : 4.6)
/** Tutto quello contro cui si può sbattere: [s, l, raggio]. Lo leggono il gioco e le prove. */
export const intralci = (V) => [...BIVIO.campane.flatMap((c) => pali(c).map((q) => [c.s, (c.ramo ? V.ramo[c.ramo].f(c.s) : 0) + c.l, 0.75, q * largoPalo(c), c.ramo])), [BIVIO.larice, 0, 1.6], [...BIVIO.cartello, 0.7], [...BIVIO.mangiatoia, 1.5], [...BIVIO.catasta, 1.5], ...[1, -1].map((q) => [BIVIO.salto.labbro - 13, V.ramo.tecnica.f(BIVIO.salto.labbro - 13), 0.6, q * 7.4, 'tecnica'])]
  .map(([s, l, r, d = 0, ramo]) => { const p = ramo ? V.su(ramo, s) : V.posto(s, l); return [p.x + p.tz * d, p.z - p.tx * d, r] })
/** Le monete: [s, l, alto]. Un arco invita allo stacco, uno premia la curva in sponda, le file stanno nel fondo delle gobbette. */
export function monete(V) {
  const M = [], su = (id, s, d, alto) => M.push([s, V.ramo[id].f(s) + d, alto]), J = BIVIO.salto
  for (let s = 72; s <= 104; s += 8) su('morbida', s, 0, 0.9)
  for (let s = 176; s <= 228; s += 8) if (s < 200 || s > 206) su('morbida', s, 0, 0.9)
  for (let k = 0; k < 5; k++) su('tecnica', 66 + k * 3.4, -0.9, 0.9) // il fuori della prima sponda
  for (const [ds, alto] of [[-9, 0.9], [-5, 0.9], [2.5, 2.7], [5, 2.95], [7.5, 2.9]]) su('tecnica', J.labbro + ds, J.lato, alto) // il primo invita al labbro, l'arco si prende solo in volo
  for (let k = 0; k < 4; k++) su('tecnica', J.labbro - 6 + k * 5, BIVIO.basso, 0.9) // chi passa sotto non resta a mani vuote
  for (let k = 0; k < 4; k++) su('nascosta', 96 + k * 5, 0, 0.9)
  for (let s = 360; s <= 408; s += 8) { su('morbida', s, 0, 0.9); if (Math.abs(s - 390) > 12) su('tecnica', s, s < 380 ? 1.4 : 0, 0.9) }
  return M
}

/** Le regole, senza disegno: le usano il gioco e le prove. */
export function cervello(V, campane = BIVIO.campane.map((c) => ({ ...c, l: (c.ramo ? V.ramo[c.ramo].f(c.s) : 0) + c.l })), rara = { ...V.su(BIVIO.rara.ramo, BIVIO.rara.s, -1.2), id: BIVIO.rara.id }) {
  let filate = 0, sporco = false, tratto = 0, prima = 0
  const quante = () => campane.filter((c) => c.presa).length
  return {
    inizio(A) { for (const c of campane) c.presa = false; filate = 0; tratto = 0; sporco = false; prima = A?.s ?? 0; V.scelta = 'morbida' },
    passo(dt, d, A, qui) {
      const out = []; if (!qui) return out
      for (const c of campane) if (!c.presa && !d.caduta && prima <= c.s && qui.s >= c.s && Math.abs(qui.l - c.l) < (c.ramo ? 4.6 + V.largo(c.ramo, c.s) * 0.6 : 4.6)) { c.presa = c.nuova = true; out.push({ tipo: 'nota', f: c.f }); if (quante() === campane.length) out.push({ tipo: 'balena' }) }
      if (!d.caduta && Math.hypot(d.x - rara.x, d.z - rara.z) < 1.9 && TESORI.prendi(rara.id)) out.push({ tipo: 'volpe' })
      // la discesa fluida: un tratto intero senza cadere, senza frenare e senza piantarsi vale, su qualunque linea e senza saltare
      const t = BIVIO.tratti[tratto]; if (t && qui.s >= t[0]) { if (d.caduta || d.v < 4.5 || Math.abs(d.derapata ?? 0) + (d.spazza ?? 0) > 0.3 || qui.a > V.P.mezza + 1.5) sporco = true; if (qui.s >= t[1]) { if (!sporco) { filate++; out.push({ tipo: 'spirito', n: filate * 2 }) } tratto++; sporco = false } }
      prima = qui.s; return out
    },
    gioco: () => [quante(), campane.length], fila: () => filate,
    scritta: () => (quante() ? `Campanacci ${quante()}/${campane.length}` : null),
  }
}
