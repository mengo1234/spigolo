// Posate in mano. Le distanze sono locali a Corpo (in metri prima della scala).
import { AZIONI, B, liscio, vaga } from './movimenti.js'

const punto = { x: 0, y: 0, z: 0 }
const interpola = (a, b, q) => a + (b - a) * q
const fase = (u, a, b, c, d) => liscio(a, b, u) * (1 - liscio(c, d, u))

// Inverti Persone.presa per puntare la posata, lasciando a Corpo le molle e i gomiti.
// X punta lungo il manico, Z esce dal palmo. Origine a 150 mm dal polso e 22 dal palmo.
// Il centro dei rebbi è a (+111,0,+2.4) mm, la lama termina a +128 mm.
function punta(c, mano, x, y, z, dx, dy, dz, nx, ny, nz) {
  const d = 1 / Math.hypot(dx, dy, dz)
  dx *= d; dy *= d; dz *= d
  const p = dx * nx + dy * ny + dz * nz
  nx -= p * dx; ny -= p * dy; nz -= p * dz
  const n = 1 / Math.hypot(nx, ny, nz)
  nx *= n; ny *= n; nz *= n
  // Il manico è tra indice e medio. Y punta verso il pollice, con segno opposto sulle due mani.
  const pollice = mano ? -.011 : .011
  x -= pollice * (ny * dz - nz * dy)
  y -= pollice * (nz * dx - nx * dz)
  z -= pollice * (nx * dy - ny * dx)
  const lungo = mano ? .261 : .278, fuori = mano ? .0244 : .022
  c.mano(mano, x - lungo * dx - fuori * nx, y - lungo * dy - fuori * ny, z - lungo * dz - fuori * nz, 1)
  c.palmo(mano, dx, dy, dz, nx, ny, nz)
}

export function gestoTavola(c, t, m) {
  AZIONI.siede(c, t, m)
  const { T, k, s } = c
  // Dopo il rientro la prima azione è incidere, mai un boccone già in volo.
  const durata = 6.2 + .14 * s
  const base = m.daTavola == null ? t / durata + s : (t - m.daTavola - 1.28) / durata
  const tempo = base + .022 * Math.sin(t * .81 + s)
  const M = c.mente
  let giro = Math.floor(tempo), u = tempo - giro
  if (M) {
    // Un boccone quando ne ha voglia. Fra due bocconi mastica, posa i polsi, ascolta e parla. Ogni tanto smette per un po'.
    const q = M.giri.boccone, lunga = q && q.n % 4 === 3
    if (m.daTavola != null && q && q.da < m.daTavola + 1.28) q.da = m.daTavola + 1.28
    u = M.giro('boccone', t, 6.9, .995, lunga ? 12 : 1, lunga ? 26 : 8.5)
    giro = M.giri.boccone.n; M.boccone = u < .7
  }
  m.fasePasto = u
  const pinza = fase(u, .018, .105, .29, .38)
  const taglia = fase(u, .07, .14, .256, .319)
  const alza = fase(u, .293, .462, .537, .709)
  const avvicina = fase(u, .25, .425, .548, .69)
  const morde = fase(u, .423, .474, .516, .556)
  const mastica = fase(u, .546, .61, .836, .934)
  const guarda = fase(u, .622, .724, .882, .989)
  const ritmo = Math.sin(t * (9.4 + .21 * s) + .43 * Math.sin(t * 3 + s))
  const lato = Math.sin(giro * 2.9 + s)
  const taglio = Math.sin((u - .14) * (lato > 0 ? 93 : 119)) * taglia

  // Il tavolo da birra e quello largo hanno lo stesso servizio, a 21 cm dalla mezzeria.
  const tav = (m.tavolo ?? .783) / k
  const centro = m.centro ? c.locale(punto, m.centro.x, m.centro.y, m.centro.z).z * k : .76
  const piatto = Math.max(.32, Math.min(.55, centro - .21)) / k

  // Piccolo anticipo dello sguardo. La nuca segue il boccone, poi il vicino di fronte.
  T[B.sx] = 9 + 9 * pinza + 12 * avvicina + 1.2 * vaga(t, s) - 4 * guarda
  T[B.sy] = 3 * taglia - 3 * avvicina + 4 * guarda * lato
  T[B.sz] *= 1 - .75 * avvicina
  T[B.brz] *= 1 - .84 * avvicina
  T[B.bry] *= 1 - .84 * avvicina
  T[B.bx] *= 1 - .84 * avvicina
  T[B.spL] += 2 * taglia + .9 * taglio
  T[B.spR] += 5 * alza
  T[B.tx] = 21 - 15 * avvicina - 25 * guarda + 1.5 * taglia + mastica * ritmo
  T[B.ty] = -4 - 5 * avvicina + (7 + 24 * lato) * guarda
  T[B.tz] += 4 * avvicina + 2 * guarda * lato
  T[B.gy] = 13 - 9 * avvicina - 14 * guarda
  T[B.gx] = 3 * taglia - 6 * alza + 8 * lato * fase(u, .59, .66, .84, .93)
  T[B.bocca] = .66 * morde + mastica * (.102 + .095 * ritmo)
  T[B.sorriso] = .08 + guarda * (.29 + .14 * lato)
  T[B.occhi] = Math.max(T[B.occhi], .31 * morde)
  if (M && u > .8) {
    // finito il boccone la testa si alza verso chi parla, e si racconta anche con la bocca mezza piena
    const libero = liscio(.8, .97, u)
    T[B.tx] -= 13 * libero * liscio(-.35, .25, vaga(t * .37, s + 2))
    T[B.gy] *= 1 - .6 * libero
    T[B.bocca] = Math.max(T[B.bocca], .30 * M.voce * Math.abs(Math.sin(t * 8.1 + s) * Math.sin(t * 5.3)), .05 * libero * (1 + ritmo) * liscio(0, .4, vaga(t * .5, s)))
    T[B.sorriso] = Math.max(T[B.sorriso], .8 * M.rido)
  }
  T[B.broncio] = .21 * taglia

  // La sinistra incide avanti e indietro accanto alla forchetta, poi si sposta di lato.
  punta(c, 0, interpola(.106, -.005, taglia) / k, tav + interpola(.073 + .009 * vaga(t, s), .009, taglia),
    piatto + (.025 * taglia + .036 * taglio - .017) / k,
    -.52 + .06 * taglio, -.36 - .10 * taglia, .73, -1, -.14, -.25)
  c.dita(0, .72 + .09 * taglia, .74)
  c.gomito(0, 1, -.62, -.32)

  // Il bersaglio si muove col viso già risolto dal quadro precedente. Alla comparsa
  // (prima di avere ossa in posa) parti dalla quota della seduta e dall'altezza del busto.
  let x = -.02, y = (m.quota ?? .472) / k + .71, z = .24
  if (alza && !c.nuovo) {
    c.posa.punto(punto, 'Labbro')
    c.locale(punto, punto.x, punto.y, punto.z)
    x = punto.x; y = punto.y; z = punto.z + .003
  }
  const arco = 4 * alza * (1 - alza)
  punta(c, 1, interpola((-.085 + .047 * pinza) / k, x, alza) - .027 * arco,
    interpola(tav + .101 - .074 * pinza + .015 * guarda * vaga(t * 2, s), y, alza),
    interpola(piatto + .012 / k, z, alza) + (.07 - .06 * liscio(.32, .55, piatto * k)) * arco,
    .62 + .18 * alza + .18 * arco, -.52 + .95 * alza, .60 - .87 * alza,
    .17, -1, -.24)
  c.dita(1, .72 + .08 * pinza + .035 * alza, .72)
  c.gomito(1, -1, -.62, -.27 + 1.55 * alza)
}
