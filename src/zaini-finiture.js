// Accessori cuciti sulla maglia dello zaino. Tutti usano lo stesso Sarto,
// le stesse coordinate in metri e la stessa coppia di forme vuoto/pieno.
import { Vector3, Matrix4 } from 'three'
const V = (x, y, z) => new Vector3(x, y, z)
const asse = (p, n, su) => {
  const z = n.clone().normalize(), x = su.clone().cross(z).normalize()
  return new Matrix4().makeBasis(x, z.clone().cross(x), z).setPosition(p)
}

// Un solo stampo smussato a otto lati. I lati corti passano dalle
// pareti al piano esterno, il retro è chiuso anche guardando di taglio.
function stampo(B, M, x, y, z, a, b, d, r) {
  const P = V(), g = B.g, primo = B.P.length / 3
  const profilo = [[1,1,1],[1,1,0],[-1,1,0],[-1,1,1],[-1,-1,1],[-1,-1,0],[1,-1,0],[1,-1,1]]
  const t = Math.min(d * .32, r * .55)
  B.g = 1
  B.tela(8, 2, (u, v) => {
    const [sx, sy, k] = profilo[Math.round(8 * u) % 8], e = v === 1 ? t : 0
    P.set(x + sx * (a / 2 - r * (1 - k) - e), y + sy * (b / 2 - r * k - e), z + (v === .5 ? d / 2 - t : d * (v - .5))).applyMatrix4(M)
    return [P.x, P.y, P.z]
  }, { giro: true, metri: [2 * (a + b), d], ombra: (u, v) => .70 + .30 * v })
  B.g = g
  for (let k = 1; k < 7; k++) {
    B.I.push(primo, primo + k + 1, primo + k, primo + 18, primo + 18 + k, primo + 19 + k)
  }
}

// Stesso vincolo per i due lati del connettore, anche sulla giacca
// quando il torace si piega. Sulla cintura il fermo scatta in orizzontale.
export function innesto(B, p, n, su, w, colore, pesi, passante = false) {
  const M = asse(p.clone().addScaledVector(n, passante ? .0038 : .0053), n, su)
  const telaio = '#222931', leva = '#414852'
  const f = (c, x, y, z, larg, alto, prof, smusso) => {
    B.con(c, 2, { pesi })
    stampo(B, M, x * w, y * w, z, larg * w, alto * w, prof, smusso)
  }
  if (passante) {
    for (const lato of [-1, 1]) {
      f(telaio, 0, lato * .33, 0, 1.28, .155, .0043, .0011)
      f(telaio, lato * .588, 0, 0, .14, .72, .0044, .0011)
    }
    f(leva, 0, 0, .0008, 1.18, .16, .0048, .0012)
    return
  }
  // Il nastro gira sui traversini lasciando libera la gola fra le alette.
  for (const lato of [-1, 1]) {
    f(telaio, 0, lato * .995, -.001, 1.27, .16, .0056, .0014)
    for (const s of [-1, 1]) f(telaio, s * .574, lato * .81, -.001, .145, .44, .0056, .0012)
  }
  f(colore, 0, .302, 0, 1.36, .815, .008, .0031)
  f(telaio, 0, -.54, -.0007, 1.26, .29, .006, .0019)
  f(leva, 0, -.236, -.0007, .45, .57, .0054, .0017)
  for (const s of [-1, 1]) f(leva, s * .562, -.234, -.0002, .218, .405, .0064, .0018)
  for (const x of [-.24, 0, .24]) f(colore, x, .345, .0042, .078, .36, .001, .00046)
}

// La rete portacasco elastica chiude sulla tasca e sul fondo. Il bordo
// avvolge gli ultimi rombi, sempre sugli stessi punti della superficie.
export function reteCasco(B, sacco, tasca, tra, y0, vivo, nastri, pieno) {
  const m = Math.PI / 2, sin = t => Math.max(0, Math.sin(Math.PI * t))
  const rete = (u, v, e = 0) => {
    const x = 2 * u - 1
    const a = tra(m - .80, m + .80, .5 + x * (.44 + .06 * v))
    const y = y0 + .066 + v * .111 + .006 * sin(u) + .008 * x * x * (1 - v)
    const s = Math.min(1, Math.max(0, (v - .08) * 5.2))
    const spessore = .003 + Math.max(0, tasca(a, y)) * s
    const molla = sin(u) ** .64 * (.001 + .003 * v + (.012 + .004 * pieno) * sin(v) + .0013 * Math.sin(u * 40 + v * 9))
    return sacco(a, y, spessore + molla + e)
  }
  const N = Math.max(10, Math.round(30 * B.g)), K = Math.max(6, Math.round(16 * B.g))
  B.con('#292f36', 8).tela(N / B.g, K / B.g, rete, { metri: [.25, .115] })
  const bord = (f, n, w, c, altezza) => {
    const r = Array.from({ length: n + 1 }, (_, i) => {
      const [u, v] = f(i / n), p = V(...rete(u, v)), normale = V(...rete(u, v, .003)).sub(p).normalize()
      return { p, n: normale }
    })
    B.con(c, 1).nastro(r, w, altezza, { lati: B.lod ? 2 : 3, sotto: .0024 })
  }
  for (const lato of [0, 1]) bord(v => [lato, v], K, .011, nastri, .0037)
  bord(u => [u, 0], N, .013, nastri, .003)
  bord(u => [u, 1], N, .012, vivo, .0034)
  // Linguette di rinforzo sulle estremità dell'elastico.
  if (!B.lod) for (const lato of [0, 1]) {
    const p = V(...rete(lato, 1)), n = V(...rete(lato, 1, .003)).sub(p).normalize()
    const M = asse(p.clone().addScaledVector(n, .0032), n, V(0, 1, 0))
    B.con('#252c34', 5)
    stampo(B, M, 0, -.004, 0, .020, .025, .0045, .0038)
    B.con('#8c959f', 6)
    stampo(B, M, 0, -.002, .0023, .0066, .0066, .0018, .0018)
  }
}

// La coda del nastro passa di nuovo sopra il regolatore e si infila
// nell'elastico. Soltanto l'ultimo tratto resta libero di oscillare.
export function ritorno(B, c, colore) {
  const r = c.slice(2, 13).map(({ p, n }, i) => ({
    p: p.clone().addScaledVector(n, .0042 + .0045 * Math.exp(-.4 * i * i) + .008 * Math.max(0, i - 7) ** 2 / 9),
    n,
  }))
  const pesi = r.map(({ p }) => { const w = new Float32Array(32); B.G.su(p, 0, w); return w })
  B.con(colore, 1, { pesi }).nastro(r, .0205, t => t > .89 ? .003 : .0016,
    { lati: 3, sotto: .0012, libero: t => .35 * Math.max(0, (t - .7) / .3) })
  const q = r[6], t = r[7].p.clone().sub(r[5].p)
  B.con('#363e48', 5, { pesi: pesi[6] }).scatola(asse(q.p, q.n, t), [.0275, .012, .008], .0024)
}

// Tasca termoformata con la cerniera nella parte alta.
export function tascaVita(B, r, colore, nastro, vivo, vincolo) {
  const q = r[15], pesi = vincolo(q.p), M = asse(q.p, q.n, V(0, 1, 0))
  const p = V(), segno = t => Math.sign(t) * Math.abs(t) ** .54
  const guscio = (u, v) => {
    const t = u * Math.PI * 2, x = segno(Math.cos(t)), y = segno(Math.sin(t))
    const k = [1, 1.014, 1.005, .937, .802, .58, .26, .001][v]
    const z = [.004, .011, .017, .024, .031, .035, .0375, .038][v]
    return p.set(x * k * .050, y * k * .031 + x * .004, z - x * x * .0035).applyMatrix4(M).toArray()
  }
  const N = B.lod ? 16 : 32
  B.con(colore, 0, { pesi }).tela(N / B.g, 7 / B.g, (u, v) => guscio(u, Math.round(7 * v)),
    { giro: true, metri: [.279, .075], orlo: (u, v) => Math.abs(v - .43) * .065, ombra: (u, v) => .58 + Math.min(.42, v * .95) })
  if (B.lod > 1) return
  const n = V(0, 0, 1).transformDirection(M)
  const punti = Array.from({ length: 19 }, (_, i) => {
    const x = i / 9 - 1
    return { p: V(x * .042, .010 + .004 * x - .004 * x ** 4, .037 - .010 * x * x).applyMatrix4(M), n }
  })
  B.con(nastro, 3, { pesi }).nastro(punti, .010, .0017, { lati: 3, sotto: .003, metri: [.029, .089] })
  if (B.lod) return
  const riga = punti[2], Q = asse(riga.p, n, V(0, 1, 0))
  B.con('#9faab5', 6, { pesi })
  stampo(B, Q, 0, 0, .003, .012, .008, .0042, .002)
  B.con(vivo, 5, { pesi, libero: (u, v) => .13 * v })
  const tiretto = Array.from({ length: 6 }, (_, i) => ({ p: V(i * .002, -.004 * i, .005 + i * .0009).applyMatrix4(Q), n }))
  B.nastro(tiretto, t => .003 + .004 * t, .002, { lati: 2, sotto: .001 })
}

// Tubo isolato per la sacca idrica da escursione. La valvola piega
// verso il centro del torace. I collari trattengono il tubo al nastro.
export function idratazione(B, r, vivo, vincolo) {
  const L = r.length - 1
  const a = Math.round(L * .08), b = Math.round(L * .52)
  const guida = r.slice(a, b + 1).map(({ p, n }, i) => {
    const t = i / (b - a)
    const asse = r[a + i + 1].p.clone().sub(r[a + i - 1].p)
    const versoPetto = n.clone().cross(asse).normalize()
    const stacco = .017 + .002 * Math.sin(Math.PI * t) + .005 * t ** 5
    return { p: p.clone().addScaledVector(n, stacco).addScaledVector(versoPetto, .014), n }
  })
  const n = guida.at(-1).n, fine = guida.at(-1).p
  for (let i = 1; i <= 5; i++) {
    const t = i / 5
    guida.push({ p: fine.clone().add(V(.023 * t * t, -.025 * t, .016 * t)), n })
  }
  const lati = B.lod ? 5 : 8
  const tubo = (riga, raggio, colore, tipo, pesi) => {
    const ultimo = riga.length - 1
    const assi = riga.map(({ p, n }, i) => {
      const t = riga[Math.min(ultimo, i + 1)].p.clone().sub(riga[Math.max(0, i - 1)].p).normalize()
      const a = n.clone().cross(t).normalize(), b = t.clone().cross(a).normalize()
      return { p, a, b }
    })
    B.con(colore, tipo, { pesi }).tela(lati / B.g, ultimo / B.g, (u, v) => {
      const { p, a, b } = assi[Math.round(v * ultimo)], ang = u * 2 * Math.PI
      return p.clone().addScaledVector(a, raggio * Math.cos(ang)).addScaledVector(b, raggio * Math.sin(ang)).toArray()
    }, { giro: true, metri: [raggio * 6.28, ultimo * .011] })
  }
  tubo(guida, .005, '#526b80', 5, guida.map(({ p }) => vincolo(p)))
  if (B.lod === 0) for (const k of [.29, .71]) {
    const i = Math.round((b - a) * k), q = guida[i], su = guida[i + 1].p.clone().sub(guida[i - 1].p)
    const M = asse(q.p, q.n, su)
    B.con('#202933', 5, { pesi: vincolo(q.p) })
    stampo(B, M, 0, 0, 0, .018, .013, .014, .0026)
    B.con(vivo, 2, { pesi: vincolo(q.p) })
    stampo(B, M, 0, 0, .0072, .010, .003, .0013, .0008)
  }
  const p = guida.at(-1).p, t = V(.92, -.41, .15).normalize()
  const M = asse(p, n, t), pesi = vincolo(p)
  B.con(vivo, 5, { pesi })
  stampo(B, M, 0, .004, 0, .014, .014, .013, .0036)
  B.con('#27353f', 5, { pesi })
  stampo(B, M, 0, .0165, 0, .012, .015, .009, .0032)
}
