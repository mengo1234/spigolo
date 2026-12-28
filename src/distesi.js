// Le quote delle estremità sono espresse nel riferimento della persona.
// Il piede dell'IK parte dalla suola: per sollevare la punta senza
// accorciare la gamba compensiamo il braccio fra suola e caviglia.
const DEG = 180 / Math.PI
function talloni(c, B, apertura, avanti, sopra, punta) {
  const T = c.T, h = c.posa.L.caviglia, dz = h * Math.sin(punta / DEG)
  const alfa = Math.asin((Math.tan(apertura) - .12) / .8)
  const larghezza = .09 + Math.sin(apertura) * avanti - Math.sin(alfa) * dz
  c.avanti = Math.cos(apertura) * avanti - Math.cos(alfa) * dz
  c.piediSu = sopra - h * Math.cos(punta / DEG)
  c.punte = punta
  T[B.aperti] = alfa * DEG
  T[B.largo] = larghezza - .105
  // La posa di seduta pianta normalmente i piedi una volta sola. Qui
  // invece seguono il gesto anche dopo il primo quadro.
  if (!c.era || c.seduta) return
  const co = Math.cos(c.giro), si = Math.sin(c.giro)
  for (let i = 0; i < 2; i++) {
    const f = c.piedi[i], s = i ? -1 : 1
    f.x = f.x1 = c.x + (si * c.avanti + co * s * larghezza) * c.k
    f.z = f.z1 = c.z + (co * c.avanti - si * s * larghezza) * c.k
    f.g = f.g1 = c.giro + s * alfa
    f.y = f.y1 = c.y + c.piediSu * c.k
  }
}

export function sdraio(c, t, m, B) {
  c.riposo()
  c.siede = 1
  const T = c.T, L = c.posa.L, quota = (m.quota ?? .22) / c.k, nuca = m.fa === 'nuca'
  const fiato = Math.sin(t * 1.53 + c.s), guarda = Math.sin(t * .37 + c.s)
  T[B.by] = quota + (nuca ? .197 : .171) - L.bacino
  T[B.bz] = -.005
  T[B.brx] = -52
  T[B.sx] = (nuca ? -18 : -28) + .38 * fiato
  T[B.tx] = (nuca ? 16 : 12) + 2 * guarda
  T[B.ty] = 8 * Math.sin(t * .23 + c.s)
  T[B.occhi] = .86 + .08 * guarda
  T[B.sorriso] = .3
  talloni(c, B, .085, (L.coscia + L.stinco) * .956 - .005, quota + .17, -53)
  for (let i = 0; i < 2; i++) {
    const s = i ? -1 : 1
    if (nuca) {
      c.mano(i, s * .10, 1.69, -.09)
      c.palmo(i, -s * .8, .22, -.2, 0, .1, 1)
      c.gomito(i, s, .32, .55)
    } else {
      c.mano(i, s * .10, 1.08 + s * .03, .19 + .004 * fiato)
      c.palmo(i, -s * .9, .06, -.15, 0, -.77, -.63)
      c.gomito(i, s * .42, -.85, -.16)
    }
    c.dita(i, .3, .2)
  }
}

export function angelo(c, t, m, B) {
  c.riposo()
  c.siede = 1
  const T = c.T, L = c.posa.L, co = Math.cos(c.giro), si = Math.sin(c.giro)
  const base = (c.terra(c.x, c.z) - c.y) / c.k
  const schiena = (c.terra(c.x - si * .65 * c.k, c.z - co * .65 * c.k) - c.y) / c.k
  const pendio = Math.atan((base - schiena) / .65) * DEG
  const fase = t * 2.6 + c.s, u = .5 + .5 * Math.sin(fase)
  T[B.by] = base + .13 - L.bacino
  T[B.brx] = -90 + pendio
  T[B.sx] = -57 + pendio * .5 + .32 * Math.sin(t * 1.4)
  T[B.tx] = 10
  T[B.sorriso] = 1
  T[B.bocca] = .35 + .15 * Math.sin(t * 1.4)
  T[B.occhi] = .25
  const angolo = .075 + .35 * (.5 + .5 * Math.sin(fase - .36))
  talloni(c, B, angolo, (L.coscia + L.stinco) * .992, base + .143, -78)
  for (let i = 0; i < 2; i++) {
    const s = i ? -1 : 1, a = .42 + 1.93 * u + .035 * s * Math.cos(fase)
    const r = (L.braccio + L.avambraccio) * .95
    const x = s * (.20 + r * Math.sin(a)), z = -.51 + r * Math.cos(a)
    const y = (c.terra(c.x + (co * x + si * z) * c.k, c.z + (co * z - si * x) * c.k) - c.y) / c.k
    c.mano(i, x, y + .035, z, 1)
    c.gomito(i, s * Math.cos(a), -.24, -Math.sin(a))
    c.palmo(i, s * Math.sin(a),  .29, Math.cos(a), 0, -1, 0)
    c.dita(i, .08, .1)
  }
}
