// Il gomito e il polso misurati sono fissi. Si può ruotare il pugno intorno
// all'avambraccio e fletterlo verso il mignolo o il pollice, entro due limiti.
import { Vector3 } from 'three'
import { POLSO } from './mani-addosso.js'

const x = new Vector3(), giu = new Vector3()
const limita = (v, a, b) => Math.max(a, Math.min(b, v))
const MIN = -0.61, MAX = 0.49

export function orientaBastone(i, polso, v, asta, posto, lunga, appeso, punta, uovo) {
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
    lato * chiuso * (.2 * (1 - chiuso) - 1.8 * chiuso * chiuso)
  const cr = Math.cos(rot), sr = Math.sin(rot)
  giu.multiplyScalar(cr).addScaledVector(x, sr)
  x.crossVectors(giu, v)
  let piega = Math.asin(limita(dot, Math.sin(MIN), Math.sin(MAX)))
  // La quota della punta dipende dalla presa vera, decentrata nel guanto.
  // Con la torsione fissata è h - r cos(piega - fondo). Cerco il contatto
  // solo durante l'appoggio e lascio andare la punta se non ci arriva.
  const e = posto?.elements
  const dx = (e?.[12] ?? 0) - (i ? POLSO.x : -POLSO.x)
  const dz = (e?.[14] ?? 0) - POLSO.z, tratto = lunga - (e?.[13] ?? 0)
  const h = polso.y + dx*x.y - .03 + 2*appeso
  const a = dz*v.y - tratto*giu.y, b = -tratto*v.y - dz*giu.y
  if (punta || h < a*Math.cos(piega) + b*Math.sin(piega)) {
    const fondo = Math.atan2(b,a), scarto = Math.acos(limita(h / (Math.sqrt(a*a+b*b) || 1), -1, 1))
    const meno = fondo - scarto, piu = fondo + scarto
    const tocca = piu > MAX || (meno >= MIN && piega <= fondo) ? meno : piu
    piega += (limita(tocca, MIN, MAX) - piega) * (h < a*Math.cos(piega) + b*Math.sin(piega) ? 1 : punta)
  }
  return asta.copy(giu).multiplyScalar(Math.cos(piega)).addScaledVector(v, Math.sin(piega))
}
