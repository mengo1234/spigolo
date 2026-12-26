// Grab tra i due piedi sul lato delle punte. Nello spazio della tavola
// la punta dello scarpone è +x e il piede destro è a +z, anche in switch.
import { Quaternion, Vector3 } from 'three'
import { INDICE } from './persone-corpo.js'
import { taglio } from './attrezzi-forme.js'
import { formaTavola } from './attrezzi-grafiche.js'
import { sceltaGente } from './attrezzi-gente.js'
import { trasferisci } from './presa-pista.js'

const q = new Quaternion(), punto = new Vector3(), centro = new Vector3()
const a = new Vector3(), b = new Vector3(), s = new Quaternion(), t = new Quaternion()
const dita = [15,70,29, 24,57,30, 16,57,29, -6,61,21, 2,1,0,-1, 55,-10,4,28,26]
const riposo = new Float32Array(60)

function muovi(X, i, w, x, y, z, posizione = true) {
  punto.set(x,y,z).applyQuaternion(q)
  if (posizione) punto.add(centro)
  X[i] += (punto.x-X[i])*w
  X[i+1] += (punto.y-X[i+1])*w
  X[i+2] += (punto.z-X[i+2])*w
}

export function raccogliTavola(o, n, corpo, mano) {
  const { X, P } = o, k = P.scala
  const bordo = o.bordo ??= taglio(formaTavola(sceltaGente(n.i*5+2,o.C.bimbo).tavola),0)
  o.presaTavola = mano
  q.fromArray(X,79).normalize()
  // I piedi restano negli attacchi, la tavola si solleva solo in volo.
  X[77] += .20*k*corpo
  centro.fromArray(X,76)
  muovi(X,0,corpo,-.17*k,.36*k,-.045*k)
  muovi(X,3,corpo,.93,.375,-.12,false)
  muovi(X,6,corpo,.45,-.86,.10,false)
  muovi(X,71,corpo,0,0,-1,false)
  // Prima si oltrepassa il ginocchio, poi si chiude il pollice sul dorso.
  const arco = 4*mano*(1-mano)
  muovi(X,12,mano,bordo.w+(.026+.14*arco)*k,bordo.sp*.5+(.088+.035*arco)*k,-.18*arco*k)
  muovi(X,18,mano,.44*k,.30*k,.01*k)
}

export function serraTavola(o) {
  const { X, P, presaTavola: w } = o
  q.fromArray(X,79).normalize()
  a.set(0,-1,0).applyQuaternion(q)
  b.set(-1,0,0).applyQuaternion(q)
  P.palmo('R',a.x,a.y,a.z,b.x,b.y,b.z,w)
  trasferisci(P,INDICE.R_Forearm,INDICE.R_Hand,w)
  trasferisci(P,INDICE.R_UpperArm,INDICE.R_Forearm,w)
  const F = P.M.R.f
  let j = 0
  for (const {i} of F) s.fromArray(P.q,i*4).toArray(riposo,j++*4)
  P.presa('R',dita)
  j=0
  for (const {i} of F) s.fromArray(riposo,j++*4).slerp(t.fromArray(P.q,i*4),w).toArray(P.q,i*4)
}
