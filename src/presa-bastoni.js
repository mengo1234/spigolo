// Il gomito e il polso misurati sono fissi. Si può ruotare il pugno intorno
// all'avambraccio e fletterlo verso il mignolo o il pollice, entro due limiti.
import { Vector3 } from 'three'
import { POLSO } from './mani-addosso.js'

const x = new Vector3(), giu = new Vector3()
const limita = (v, a, b) => Math.max(a, Math.min(b, v))
const MIN = -0.61, MAX = 0.49
const MIN_S = Math.sin(MIN), MAX_S = Math.sin(MAX)

const p = new Vector3(), r = new Vector3(), centro = new Vector3()
// Tangenza esterna all'inviluppo della gamba. La parabola sovrastima
// il cerchio vicino al bordo, senza discontinuità all'ingresso del contatto.
function libera(gamba, punta, lato) {
  let ruota = 0
  for (let j=0; j<=8; j++) {
    if (j<=4) p.lerpVectors(gamba.anca,gamba.ginocchio,j/4)
    else p.lerpVectors(gamba.ginocchio,gamba.caviglia,(j-4)/4)
    r.subVectors(p,centro)
    const t = r.dot(punta)
    if (t <= .12 || t > 1.26) continue
    const u = lato*r.dot(x), h = r.lengthSq() - t*t - u*u
    const R = .150 - j*.0025
    ruota = Math.max(ruota, (u + R - h/(2*R)) / t)
  }
  return Math.min(.72,ruota)
}

export function orientaBastone(i, polso, v, asta, posto, lunga, appeso, punta, uovo, gamba) {
  // Trasporto il dorso dal braccio avanti a quello misurato. Nel ritorno
  // dietro il fianco uso l'asse trasversale, anche se il braccio va indietro
  // esattamente parallelo al bastone. Così il pugno non si capovolge.
  const k = limita((.78 - v.z) / .32, 0, 1)
  const f = -v.x * k / Math.max(.22, 1 - v.z)
  x.set(1 + v.x*f, v.y*f, v.x*k).addScaledVector(v, -v.x*(1-k)).normalize()
  giu.crossVectors(v, x)
  const dot = asta.dot(v)
  // Quando ci si raccoglie i pollici vanno in avanti e i puntali passano
  // all'esterno delle ginocchia. Ruoto solo se le mani si avvicinano.
  const lato = i ? 1 : -1
  const chiuso = uovo * limita((-lato * v.x - .05) / .34, 0, 1)
  const rot = Math.atan2(asta.dot(x), Math.max(.19 + .27*dot*dot, asta.dot(giu))) * (1 - chiuso) +
    lato * chiuso * (1.2 * (1 - chiuso) - 1.32 * chiuso * chiuso)
  const cr = Math.cos(rot), sr = Math.sin(rot)
  giu.multiplyScalar(cr).addScaledVector(x, sr)
  x.crossVectors(giu, v)
  // A pugni riuniti il manico si inclina all'esterno per non tornare
  // verso la giacca mentre i gomiti passano davanti al petto.
  const tuck = limita((chiuso - .65) / .20, 0, 1)
  let piega = Math.asin(limita(dot*(1-tuck) + MIN_S*tuck, MIN_S, MAX_S))
  // La quota della punta dipende dalla presa vera, decentrata nel guanto.
  // Con la torsione fissata è h - r cos(piega - fondo). Cerco il contatto
  // solo durante l'appoggio e lascio andare la punta se non ci arriva.
  const e = posto?.elements
  const dx = (e?.[12] ?? 0) - (i ? POLSO.x : -POLSO.x)
  const dz = (e?.[14] ?? 0) - POLSO.z, tratto = lunga - (e?.[13] ?? 0)
  for (let n=0; n<3; n++) {
    const h = polso.y + dx*x.y - .03 + 2*appeso
    const a = dz*v.y - tratto*giu.y, b = -tratto*v.y - dz*giu.y
    if (punta || h < a*Math.cos(piega) + b*Math.sin(piega)) {
      const fondo = Math.atan2(b,a), scarto = Math.acos(limita(h / (Math.sqrt(a*a+b*b) || 1), -1, 1))
      const meno = fondo - scarto, piu = fondo + scarto
      const tocca = piu > MAX || (meno >= MIN && piega <= fondo) ? meno : piu
      piega += (limita(tocca, MIN, MAX) - piega) * (h < a*Math.cos(piega) + b*Math.sin(piega) ? 1 : punta)
    }
    const c = Math.cos(piega), s = Math.sin(piega)
    asta.copy(giu).multiplyScalar(c).addScaledVector(v,s)
    if (n===2 || appeso || x.x<.10) break
    centro.copy(polso).addScaledVector(x,dx).addScaledVector(giu,dz*s).addScaledVector(v,-dz*c)
    const q = libera(gamba,asta,lato) * limita((x.x - .10)*1.72, 0, 1)
    if (q<.001) break
    giu.addScaledVector(x,lato*q/c).normalize()
    x.crossVectors(giu,v)
  }
  return asta
}
