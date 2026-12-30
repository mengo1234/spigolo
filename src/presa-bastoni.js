// Il gomito e il polso misurati sono fissi. Si può ruotare il pugno intorno
// all'avambraccio e fletterlo verso il mignolo o il pollice, entro due limiti.
import { Vector3 } from 'three'
import { POLSO } from './mani-addosso.js'
import { versoFuori, giraAttorno, volta } from './scansa.js'

const x = new Vector3(), giu = new Vector3()
const limita = (v, a, b) => Math.max(a, Math.min(b, v))
const MIN = -0.61, MAX = 0.49
const MIN_S = Math.sin(MIN), MAX_S = Math.sin(MAX)

const p = new Vector3(), r = new Vector3(), centro = new Vector3()
// Tangenza esterna all'inviluppo della gamba. La parabola sovrastima
// il cerchio vicino al bordo, senza discontinuità all'ingresso del contatto.
function libera(gamba, punta, lato, automatici) {
  let ruota = 0
  for (let j=0; j<=8; j++) {
    if (j<=4) p.lerpVectors(gamba.anca,gamba.ginocchio,j/4)
    else p.lerpVectors(gamba.ginocchio,gamba.caviglia,(j-4)/4)
    r.subVectors(p,centro)
    const t = r.dot(punta)
    if (t <= (automatici ? .02 : .12) || t > 1.26) continue
    const u = lato*r.dot(x), h = r.lengthSq() - t*t - u*u
    const R = .150 - j*.0025
    // Quando il pugno sfila accanto alla coscia, la leva utile del
    // puntale si accorcia. Il vincolo si esaurisce gradualmente al guanto.
    const k = automatici ? limita((t-.02)/.20,0,1) : 1
    ruota = Math.max(ruota, (u + R - h/(2*R)) / t * k*k*(3-2*k))
  }
  return Math.min(.72,ruota)
}

// Il puntale può toccare la neve con l'asta avanti oppure dietro.
// Nella remata scegliamo il ramo dietro anche quando il polso arriva
// a fine corsa. Per passare al lato del ginocchio, il pugno può ancora
// ruotare intorno all'avambraccio. Nessuna memoria delle pose precedenti.
function appoggio(h,a,b,piega,punta,v,lato,dx,dz,tratto,polso,quota) {
  const r = Math.sqrt(a*a+b*b) || 1
  // Vicino alla verticale raccorda lo stacco con una parabola tangente
  // ai due rami. Il puntale può sollevarsi, mai affondare nella neve.
  const fascia = .045, margine = Math.max(0, fascia - Math.abs(h - r)) ** 2 / (4 * fascia)
  const fondo = Math.atan2(b,a), scarto = Math.acos(limita((h - margine) / r, -1, 1))
  const dietro = limita(fondo-scarto,MIN,MAX)
  const altezza = h-a*Math.cos(piega)-b*Math.sin(piega)
  piega += (dietro-piega)*Math.max(punta,limita(1-altezza/.035,0,1))

  // Altezza della punta rispetto alla neve dopo una rotazione di angolo f:
  // base + A cos(f) + B sin(f). Lo zero esterno libera il puntale dalla neve.
  const s = Math.sin(piega), c = Math.cos(piega), lungo = tratto*c+dz*s
  const base = polso.y-quota+(tratto*s-dz*c)*v.y
  const A = dx*x.y+lungo*giu.y, B = lato*(lungo*x.y-dx*giu.y)
  const raggio = Math.sqrt(A*A+B*B), minimo = base-raggio
  if (minimo<.025 && base+A<.10 && A<0) {
    const esterno = Math.acos(limita(base/raggio,-1,1))-Math.atan2(B,-A)
    if (esterno>0) {
      const f = lato*esterno*limita(1-minimo/.025,0,1)
      giu.multiplyScalar(Math.cos(f)).addScaledVector(x,Math.sin(f))
      x.crossVectors(giu,v)
    }
  }
  return piega
}

export function orientaBastone(i, polso, v, asta, posto, lunga, appeso, punta, uovo, gamba, automatici=false, quota=.03) {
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
    const h = polso.y + dx*x.y - quota + 2*appeso
    const a = dz*v.y - tratto*giu.y, b = -tratto*v.y - dz*giu.y
    if (automatici && !appeso) piega = appoggio(h,a,b,piega,punta,v,lato,dx,dz,tratto,polso,quota)
    else if (punta || h < a*Math.cos(piega) + b*Math.sin(piega)) {
      const fondo = Math.atan2(b,a), scarto = Math.acos(limita(h / (Math.sqrt(a*a+b*b) || 1), -1, 1))
      const meno = fondo - scarto, piu = fondo + scarto
      const tocca = piu > MAX || (meno >= MIN && piega <= fondo) ? meno : piu
      piega += (limita(tocca, MIN, MAX) - piega) * (h < a*Math.cos(piega) + b*Math.sin(piega) ? 1 : punta)
    }
    const c = Math.cos(piega), s = Math.sin(piega)
    asta.copy(giu).multiplyScalar(c).addScaledVector(v,s)
    if (n===2 || appeso || x.x<.10) break
    centro.copy(polso).addScaledVector(x,dx).addScaledVector(giu,dz*s).addScaledVector(v,-dz*c)
    const q = libera(gamba,asta,lato,automatici) * limita((x.x - .10)*1.72, 0, 1)
    if (q<.001) break
    giu.addScaledVector(x,lato*q/c).normalize()
    x.crossVectors(giu,v)
  }
  // Per ultima la giacca: a uovo in curva il busto si sposta sopra l'asta. Qui gira solo il bastone nel pugno.
  if (automatici && !appeso && gamba.petto && versoFuori(asta,gamba.fuori)) {
    centro.copy(polso).addScaledVector(x,dx).addScaledVector(giu,dz*Math.sin(piega)).addScaledVector(v,-dz*Math.cos(piega))
    let gira = 0
    for (let j=0; j<=6; j++) gira = giraAttorno(p.lerpVectors(gamba.anca,gamba.petto,j/6),centro,tratto,.215,gira)
    volta(asta,Math.min(.6,gira))
  }
  return asta
}
