// Ultimo intervento sui punti dei soli sciatori di CorpiPista, dopo stile e peso, prima delle ossa.
// +x è la sinistra della persona, +z la punta degli sci. Niente modifiche a traiettoria o velocità.
import { Euler, Quaternion, Vector3 } from 'three'
import { preparaArco } from './angolazione-sci.js'
import { sarto } from './folla.js'
import { raggioPresa } from './presa-pista.js'

export const RIENTRO = .375 // termina prima dello stacco, dopo .38 s di carica
const giro = new Euler(), q = new Quaternion(), r = new Quaternion(), v = new Vector3()
const raggio = new Vector3(), polso = new Vector3()
const limita = (x, a, b) => Math.min(b, Math.max(a, x))
function sale(a, b, x) {
  const u = limita((x - a) / (b - a), 0, 1)
  return u * u * (3 - 2 * u)
}
const verso = (x, y, w) => x + (y - x) * w

export function passoPista(o, X, n, dt) {
  let s = o.passo
  if (s) s.presa = 0
  // La sosta si decide ancora in corsa, a decine di metri dal bordo.
  // Anche prima di un salto lento le gambe devono finire l'ultima spinta.
  const carica = n.salto && n.stato === 'scia' && !n.salto.via && n.salto.t > 0 && n.salto.t < .38 && s?.w > .001
  const chiude = !n.tavola && s?.rientro < RIENTRO && (carica || ((n.stato === 'arriva' || n.stato === 'frena') && !n.salto))
  if ((!chiude && (n.stato !== 'scia' || n.salto)) || n.giu || n.alto || n.azione || n.ossuto || dt <= 0 || dt > .25) {
    if (s) {
      // Rilascia l'angolazione durante la preparazione alla sosta o allo stacco.
      const esce = !n.giu && !n.alto && !n.azione && !n.ossuto && dt > 0 && (n.stato === 'arriva' || n.salto)
      s.arco = esce && s.arco ? Math.max(0, s.arco - dt * 5) : 0
      s.w = 0; s.curva = 0; s.piantato = false; s.rientro = RIENTRO
    }
    return
  }
  const c = limita(n.curva || 0, -1, 1), vel = n.vc ?? 0
  if (!s) s = o.passo = {
    w: 0, curva: c, raggio: raggioPresa(o.k,o.P.scala), fase: (n.i * .618034) % 1, presa: 0, piantato: false,
    terra: [new Vector3(), new Vector3()], punta: [new Vector3(), new Vector3()],
  }
  const k = o.k, mix = sale(.35, 1, o.mix), ritmo = n.ritmo ?? 1
  const libero = 1 - sale(0, .6, Math.max(n.plow || 0, n.frenata || 0, n.sbilancia || 0, n.molla || 0))
  // La discesa lungo gli sci si ricava dalla posa già allineata al pendio, senza interrogare il terreno.
  const discesa = -v.set(0, 0, 1).applyQuaternion(n.g.quaternion).y
  const piano = (1 - sale(.025, .115, discesa)) * (1 - sale(3.9, 6.4, vel))
  const spinta = n.tavola || n.liv === 0 || n.aiuta ? 0 : Math.max(n.spinta || 0, piano)
  const obiettivo = spinta * sale(.45, 1.8, vel) * (1 - sale(5.5, 7.5, vel)) * (1 - sale(.18, .64, Math.abs(c))) * libero
  let residuo = 1
  if (chiude) {
    if (!s.rientro) s.ultima = s.w
    s.rientro += dt
    residuo = 1 - sale(0, RIENTRO, s.rientro)
    s.w = s.ultima * residuo
  } else {
    s.rientro = 0
    s.w = verso(s.w, obiettivo, 1 - Math.exp(-dt * (obiettivo > s.w ? 8 : 13)))
  }
  const w = mix * s.w, gesto = 1 - sale(0, .45, o.stile?.w || 0)
  // Il busto controbilancia la pressione sulla gamba esterna. Lo sguardo anticipa l'inversione
  // di circa un decimo di secondo, salvo quando l'NPC guarda qualcuno o fa un gesto.
  s.curva = verso(s.curva, c, 1 - Math.exp(-dt * 10))
  const forza = residuo * mix * libero * (1 - w) * sale(.8, 5, vel)
  if (chiude) s.arco = Math.max(0, (s.arco || 0) - dt * 5)
  else preparaArco(s, n, forza * gesto * (1 - spinta), dt)
  const carico = forza * (n.liv === 2 ? 1 : .72) * s.curva
  const cerca = gesto * (1 - sale(.01, .38, Math.abs(n.sguardo || 0)))
  const guarda = -.24 * limita(c + (c - s.curva) * 1.4, -1, 1) * forza * cerca
  q.setFromEuler(giro.set(0, guarda, -.065 * carico))
  r.fromArray(X, 41).normalize().premultiply(q).toArray(X, 41)
  X[1] -= .035 * k * carico ** 2
  X[3] += .075 * carico
  X[6] += guarda * .22
  for (let i = 0; i < 2; i++) {
    const l = i ? -1 : 1, m = 9 + i * 3, gomito = 15 + i * 3, ginocchio = 21 + i * 3, manico = 59 + i * 3
    const d = .04 * carico * l * k * gesto
    X[m + 1] += d; X[m + 2] += d * 1.4
    X[gomito + 1] += d * .72; X[gomito + 2] += d * .55
    X[manico + 1] += d; X[manico + 2] += d * 1.4
    if (!n.tavola) { X[ginocchio] -= .045 * carico * k; X[ginocchio + 2] += .042 * carico * l * k }
  }
  if (w < .001 || n.tavola || n.liv === 0) { s.piantato = false; return }

  // Una falcata per lato. Sul piano l'appoggio si allarga, lo sci scarico rientra sollevato.
  const frequenza = (.62 + .076 * Math.min(7, vel)) * (.8 + .2 * ritmo)
  // Nella chiusura del passo si smette di spingere e si richiamano i piedi.
  // Altrimenti la falcata continua a pieno ritmo contro il rientro del bacino.
  const spingi = chiude ? 1 - .48 * sale(0, .24, s.rientro - dt * .5) : 1
  s.fase = (s.fase + dt * frequenza * spingi) % 1
  const peso = Math.sin(2 * Math.PI * s.fase), raccolto = peso * peso
  X[0] = verso(X[0], k * .125 * peso, w)
  X[1] = verso(X[1], k * (.915 - .075 * raccolto), w)
  X[2] = verso(X[2], k * (-.025 - .048 * raccolto), w)
  X[3] = verso(X[3], .07 * peso, w)
  X[5] = verso(X[5], .39 + .12 * raccolto, w)
  X[6] = verso(X[6], -.10 * peso, w)
  for (let i = 0; i < 2; i++) {
    const l = i ? -1 : 1, p = (s.fase + i * .5) % 1
    const fuori = sale(.02, .54, p) - sale(.58, .98, p), volo = sale(.54, .74, p) - sale(.75, .99, p)
    const sci = 45 + i * 3, scarpa = 27 + i * 3, ginocchio = 21 + i * 3
    const apri = .072 + .115 * fuori
    q.fromArray(X, 51 + i * 4).normalize().slerp(r.setFromEuler(giro.set(-.03 * volo, l * apri, .14 * l * fuori, 'YXZ')), w)
    q.toArray(X, 51 + i * 4); q.toArray(X, 33 + i * 4)
    X[sci] = verso(X[sci], l * k * (.119 + .216 * fuori), w)
    X[sci + 1] = verso(X[sci + 1], k * (.012 + .008 * fuori + .084 * volo), w)
    X[sci + 2] = verso(X[sci + 2], k * (.12 - .31 * fuori), w)
    v.set(0, k * sarto.SUOLA, 0).applyQuaternion(q)
    X[scarpa] = X[sci] + v.x; X[scarpa + 1] = X[sci + 1] + v.y; X[scarpa + 2] = X[sci + 2] + v.z
    X[ginocchio] = verso(X[ginocchio], l * k * (.155 + .14 * fuori), w)
    X[ginocchio + 2] = verso(X[ginocchio + 2], k * (.34 - .28 * fuori), w)
  }
  if (gesto * w < .001 || X[74] < .9 || X[75] < .9) { s.piantato = false; return }
  bastoni(s, X, n, k, w * gesto, frequenza)
}

// Spinta simultanea una volta per ciclo. Il punto d'appoggio resta sulla neve mentre la
// persona lo supera. A fine spinta i polsi si distendono e le aste tornano in avanti in aria.
function bastoni(s, X, n, k, w, frequenza) {
  const p = (s.fase + (n.i % 2) * .5) % 1, g = n.g
  const tratto = limita(n.vc / frequenza, 2.4, 6.5)
  const t = (p - .11) * tratto, spingi = sale(-.12, .84, t) - sale(.54, .96, p)
  const contatto = sale(-.25, 0, t) * (1 - sale(.48, .82, t))
  const pianta = t >= 0 && t < .82
  q.copy(g.quaternion).invert()
  s.presa = w * contatto
  for (let i = 0; i < 2; i++) {
    const l = i ? -1 : 1, m = 9 + i * 3, punta = s.punta[i]
    punta.set(.5 * l * k, -.03, .2 - t)
    if (pianta) {
      if (!s.piantato) s.terra[i].copy(punta).applyQuaternion(g.quaternion).add(g.position)
      punta.copy(s.terra[i]).sub(g.position).applyQuaternion(q)
    }
    const x = l * (.315 + .042 * spingi) * k, z = (.49 - .415 * spingi) * k
    const ex = l * .39 * k, ey = (.94 - .065 * spingi) * k, ez = (.15 - .405 * spingi) * k
    const y = punta.y + Math.sqrt(Math.max(.28*k*k, s.raggio*s.raggio - (x-punta.x)**2 - (z-punta.z)**2))
    const h = verso((1.13 - .23 * spingi + .09 * Math.sin(2 * Math.PI * p)) * k, y, contatto)
    X[m] = verso(X[m], x, w); X[m + 1] = verso(X[m + 1], h, w); X[m + 2] = verso(X[m + 2], z, w)
    X[m + 6] = verso(X[m + 6], ex, w)
    X[m + 7] = verso(X[m + 7], ey, w)
    X[m + 8] = verso(X[m + 8], ez, w)
    for (let j = 0; j < 3; j++) X[59 + i * 3 + j] = X[m + j]
    v.set(l * .19, -.77 + .26 * spingi, -.51 - .39 * spingi).normalize()
    v.lerp(raggio.copy(punta).sub(polso.fromArray(X, m)).normalize(), contatto).normalize()
    polso.fromArray(X, 65 + i * 3).normalize().lerp(v, w).normalize().toArray(X, 65 + i * 3)
  }
  s.piantato = pianta
}

// Il vero punto di presa è fra il palmo e le dita, qualche centimetro oltre il polso.
export function appoggioBastone(o, i, presa, direzione) {
  const s = o.passo
  if (!s?.presa) return
  direzione.lerp(v.copy(s.punta[i]).sub(presa).normalize(), s.presa).normalize()
}
