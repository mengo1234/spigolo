// Gesti in corsa sulle pose di stile-pista. Le coordinate sono quelle
// degli sciatori di CorpiPista, in metri. Il lato destro è x negativo.
import { Euler, Quaternion, Vector3 } from 'three'
import { raccogliTavola, serraTavola } from './presa-tavola-pista.js'
import { sarto } from './folla.js'
import { stringe } from './in-mano.js'
import { piantaInCurva, puntaleAlto } from './pianta-pista.js'

const q = new Quaternion(), r = new Quaternion(), angolo = new Euler()
const v = new Vector3(), suola = new Vector3()
const interpola = (a, b, w) => a + (b - a) * w
function morbido(a, b, t) {
  const x = Math.max(0, Math.min(1, (t - a) / (b - a)))
  return x * x * (3 - 2 * x)
}
function ruota(X, x, y, z) {
  q.setFromEuler(angolo.set(x, y, z, 'YXZ'))
  r.fromArray(X, 41).normalize().premultiply(q).toArray(X, 41)
}
function asta(X, i, w, x, y, z) {
  const j = 65 + i * 3
  v.set(interpola(X[j], x, w), interpola(X[j + 1], y, w), interpola(X[j + 2], z, w)).normalize().toArray(X, j)
}
function sposta(X, i, x, y, z) {
  const p = i * 3
  X[9 + p] += x; X[10 + p] += y; X[11 + p] += z
  X[15 + p] += x * .58; X[16 + p] += y * .50; X[17 + p] += z * .42
  if (X[74 + i]) {
    X[59 + p] += x; X[60 + p] += y; X[61 + p] += z
  }
}

// L'occhio sceglie la direzione prima del braccio. Lo sciatore si bilancia
// spostando il bacino dalla parte opposta. L'asta segue il polso in ritardo.
export function gestoInPista(o, X, n) {
  o.presaTavola = 0
  if (n.giu || n.azione || n.ossuto || n.stato !== 'scia') { if (o.pianta) o.pianta.fase = '', o.pianta.quanto = 0; return }
  const S = o.stile, G = S?.ultimo
  if (!n.tavola && n.liv > 0 && !n.salto && !(S?.w > .01) && !(o.passo?.w > .05)) puntaleAlto(X, o, n)
  if (!n.tavola) piantaInCurva(o, X, n, n.liv > 0 && o.mix > .98 && !n.salto && !n.gesto && !(S?.w > .05) && !(o.passo?.w > .05) && !(n.sbilico?.w > .3))
  const mix = morbido(.3, 1, o.mix)
  const w = mix * (S?.w ?? 0)
  if (G && w > .01) {
    const t = G.t, nome = G.nome, i = nome === 'indicaS' ? 0 : 1, l = i ? -1 : 1
    const ritmo = .91 + .18 * ((n.i * .618034) % 1)
    const s = t * ritmo
    const k = o.k * w
    const alza = morbido(0, .35, t)
    let svolta = 0, inclinazione = 0, ampiezza = 0, indietro = .5
    if (nome === 'indicaS' || nome === 'indicaD') {
      svolta = l * .55
      const stendi = morbido(.06, .34, t)
      sposta(X, i, l * k * (.06 * stendi - .08), .08 * k * stendi, .115 * k)
      sposta(X, 1 - i, -.055 * l * k, -.08 * k, .13 * k)
      ampiezza = .34
      indietro = .62
    } else if (nome === 'saluta') {
      const cenno = Math.sin(9 * s) * (1 - .34 * morbido(.75, 1.8, t))
      svolta = -.22
      inclinazione = .085 * Math.sin(s * 5.2)
      sposta(X, 1, -.073 * k * cenno, .032 * k * Math.cos(9 * s), -.085 * k)
      sposta(X, 0, .05 * k, -.08 * k, .045 * k)
      ampiezza = .42 + .17 * Math.sin(9 * s - 1.1)
    } else if (nome === 'alt' || nome === 'pollice' || nome === 'pugno') {
      const colpo = Math.sin(s * 13) * Math.exp(-1.35 * t)
      const ferma = nome === 'alt', protesta = nome === 'pugno'
      svolta = ferma ? -.17 : -.09
      inclinazione = (protesta ? -.11 : .14) * Math.sin(s * 7) * (1 - morbido(.45, 1.3, t))
      X[1] -= k * (ferma ? .072 : .032) * alza
      sposta(X, 1, -.045 * k, (ferma ? .16 : .085 + .11 * colpo) * k, (ferma ? .05 : -.07 + .075 * colpo) * k)
      sposta(X, 0, .08 * k, -.09 * k, -.035 * k)
      ampiezza = .26 + .08 * colpo
    } else if (nome === 'esulta' || nome === 'sbraccia') {
      const grida = nome === 'esulta'
      for (let j = 0; j < 2; j++) {
        const lato = j ? -1 : 1, onda = Math.sin((s - .11 * j) * (grida ? 8 : 10))
        sposta(X, j, lato * k * (grida ? .08 : .04), k * (.075 * onda - (grida ? 0 : .055)), k * .08 * onda)
        asta(X, j, w, lato * (.36 + .10 * onda), -.67, -.62)
      }
      if (!grida) {
        const bilico = Math.sin(s * 9.5) * w
        X[0] += o.k * .065 * bilico
        X[1] -= k * .076
        X[3] -= .115 * bilico
        ruota(X, .08 * w, 0, .12 * bilico)
      }
    }
    if (svolta) {
      const preparazione = morbido(0, .18, t) * (1 - morbido(G.dura - .34, G.dura, t)) * mix
      const libero = 1 - morbido(.05, .55, Math.abs(n.sguardo ?? 0))
      ruota(X, inclinazione * w, svolta * preparazione * libero, .055 * w * l)
      X[6] += svolta * .37 * w
      X[0] -= .046 * k * l
      asta(X, i, w, l * ampiezza, -.82, -indietro)
    }
  }
  if (n.salto && mix > 0) inVolo(o, X, n, mix)
}

function inVolo(o, X, n, mix) {
  const S = n.salto
  const u = (S.t - .38) / (.62 * S.su)
  if (n.tavola && S.posa === 'afferra') {
    const corpo = mix*morbido(0,.35,u)*(1-morbido(.64,1,u))
    const mano = mix*morbido(-.26,.34,u)*(1-morbido(.64,1.44,u))
    if (mano) raccogliTavola(o,n,corpo,mano)
  }
  const raccogli = S.posa === 'afferra' && !n.tavola
  // Allarga il puntale prima dello stacco, anche in uscita di curva.
  if (raccogli) asta(X, 1, .53 * mix * morbido(-.42,-.08,u) * (1-morbido(.07,.34,u)), -.52, -.55, -.74)
  // Al rilascio passa all'esterno della lamina prima di raddrizzare il busto.
  // Tiene il puntale indietro finché il carico non è tornato sullo sci.
  if (raccogli && u > .62) {
    const apri = mix * morbido(.62, .83, u) * (1 - morbido(1.38, 1.635, u))
    // Dopo la presa il gomito torna accanto al busto. La mano scavalca
    // il bordo davanti al ginocchio e non si capovolge dietro la coscia.
    sposta(X, 1, (-.49 * o.k - X[12])*apri, (.62 * o.k - X[13])*apri, (.36 * o.k - X[14])*apri)
    X[18] = interpola(X[18], -.52 * o.k, apri)
    X[19] = interpola(X[19], .72 * o.k, apri)
    X[20] = interpola(X[20], .14 * o.k, apri)
    asta(X, 1, apri, -.34, -.22, -.90)
  }
  if (!(u > 0 && u < 1)) return
  const w = mix * morbido(0, .34, u) * (1 - morbido(.62, 1, u))
  // Anticipa la rotazione in stacco e cerca l'atterraggio prima dei piedi.
  const anticipo = S.giro * (.42 - .63 * morbido(.32, .88, u))
  ruota(X, w * (raccogli ? .24 : .13), anticipo * w, S.giro * .10 * w)
  X[6] += anticipo * .45 * w
  if (n.tavola) return
  const k = o.k
  for (let i = 0; i < 2; i++) {
    const l = i ? -1 : 1, sci = 45 + i * 3, scarpa = 27 + i * 3
    const alto = raccogli && i === 1
    const sfalsa = .5 + .5 * Math.sin(5.1 * u - i * .8)
    // Lo scarpone si sposta rigidamente con lo sci, attorno all'attacco.
    q.fromArray(X, 51 + i * 4).normalize()
    r.setFromEuler(angolo.set(alto ? -.25 : -.06 - .056 * sfalsa, l * .055, l * .092, 'YXZ'))
    q.slerp(r, w)
    q.toArray(X, 51 + i * 4); q.toArray(X, 33 + i * 4)
    X[sci] = interpola(X[sci], l * k * (alto ? .265 : .22), w)
    X[sci + 1] = interpola(X[sci + 1], k * (alto ? .27 : .08 + .048 * sfalsa), w)
    X[sci + 2] = interpola(X[sci + 2], k * (alto ? -.03 : -.095 * l), w)
    suola.set(0, k * sarto.SUOLA, 0).applyQuaternion(q)
    X[scarpa] = X[sci] + suola.x
    X[scarpa + 1] = X[sci + 1] + suola.y
    X[scarpa + 2] = X[sci + 2] + suola.z
    X[21 + i * 3] = interpola(X[21 + i * 3], k * l * .29, w)
    X[23 + i * 3] = interpola(X[23 + i * 3], k * .39, w)
    asta(X, i, w, l * .32, alto ? -.06 : -.56, -.88)
  }
  X[1] = interpola(X[1], k * (raccogli ? .58 : .72), w)
  if (raccogli) {
    X[0] = interpola(X[0], -.085 * k, w)
    X[2] = interpola(X[2], -.09 * k, w)
    X[3] = interpola(X[3], -.17, w)
    X[4] = interpola(X[4], .57, w)
    X[5] = interpola(X[5], .80, w)
    // La destra va sul bordo esterno, appena davanti all'attacco.
    v.set(-.120 * k, .066 * k, .355 * o.P.scala).applyQuaternion(q)
    sposta(X, 1, (X[48] + v.x - X[12]) * w, (X[49] + v.y - X[13]) * w, (X[50] + v.z - X[14]) * w)
    X[18] = interpola(X[18], -.48 * k, w)
    X[19] = interpola(X[19], .72 * k, w)
    X[20] = interpola(X[20], .27 * k, w)
  }
}

// Il guanto è già posizionato dall'IK. Limita la discesa del puntale
// all'altezza della neve, senza cambiare la lunghezza dell'asta o la presa.
export function liberaPunta(o, n, presa, d) {
  if (n.giu || n.stato !== 'scia' || n.azione || n.ossuto || o.passo?.presa > .01) return
  // Fra una piantata e l'altra il puntale viaggia sopra la neve, non ci striscia dentro.
  const alza = n.salto || o.stile?.w > .01 ? -.016 : .025
  const limite = Math.max(-1, (alza - (n.alto || 0) - presa.y) / (1.113 * o.k))
  if (d.y >= limite) return
  const h = Math.sqrt(Math.max(0, 1 - limite * limite))
  if (d.x * d.x + d.z * d.z < .0001) d.z = -.01
  const f = h / Math.hypot(d.x, d.z)
  d.set(d.x * f, limite, d.z * f)
}

// Per indicare si distende l'indice, lasciando medio, anulare e mignolo
// attorno all'impugnatura. Sulla tavola la mano è libera anche nel saluto.
export function ditaGesto(o, n, lato) {
  if (lato === 'R' && o.presaTavola) return serraTavola(o)
  const S = o.stile, tiene = n.stato !== 'scia' && !n.giu && !n.azione && S?.w > .25 && stringe(S.ultimo?.nome, lato)
  if (tiene) return o.P.dita(lato, tiene[0], tiene[1])
  if (!(S?.w > .01) || n.giu || n.stato !== 'scia' || n.azione || n.ossuto) return
  const nome = S.ultimo?.nome, P = o.P
  const w = S.w * morbido(.3, 1, o.mix)
  if (nome === 'indicaS' && lato === 'L' || nome === 'indicaD' && lato === 'R' || nome === 'pollice' && lato === 'R') {
    const dito = nome === 'pollice' ? 0 : 1
    r.identity()
    for (const f of P.M[lato].f) if (f.k === dito) {
      q.fromArray(P.q, f.i * 4).slerp(r, .94 * w).toArray(P.q, f.i * 4)
    }
  } else if (n.tavola && lato === 'R' && (nome === 'saluta' || nome === 'alt')) {
    P.dita(lato, .22 - .16 * w, .20 - .09 * w, .8 * w)
  }
}
