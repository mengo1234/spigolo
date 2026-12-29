// La locomozione decide passi e appoggi. Solo busto, viso e braccia
// reagiscono al pericolo, nello spazio locale del passante.
export function guardati(p,r,dt,B,x,z) {
  const c=p.corpo,T=c.T
  r.t=(r.t??0)+dt
  const t=r.t, k=Math.min(1,t/.12), corsa=Math.min(1,Math.hypot(c.vx,c.vz)/2.4)
  const a=Math.atan2(r.x-x,r.z-z)-c.giro
  const richiamo=Math.max(0,Math.sin(t*2.08+p.seme))**6
  const vista=k*(r.arrivato?.84:Math.max(1-corsa,.12+.68*richiamo))
  const lato=Math.sin(a), sguardo=Math.atan2(lato,Math.cos(a))
  // Evita salti di 110° quando la minaccia passa alle spalle.
  const angolo=Math.min(55,Math.max(-55,sguardo*57.3))
  r.testa=(r.testa??0)+(angolo*vista-(r.testa??0))*(-Math.expm1(-dt*6))
  T[B.ty]+=r.testa
  T[B.sy]+=r.testa*.26
  T[B.gx]+=Math.min(18,Math.max(-18,angolo*vista-r.testa))
  const sobbalzo=k*Math.exp(-Math.max(0,t-.11)*4.7)
  T[B.sx]+=7*corsa+13*sobbalzo
  T[B.tx]-=4*corsa+7*sobbalzo
  T[B.spL]+=12*sobbalzo
  T[B.spR]+=15*sobbalzo
  T[B.sorriso]=0
  T[B.stupore]=.23+.72*sobbalzo
  T[B.bocca]=.14+.27*sobbalzo+.08*corsa*Math.sin(t*8)
  if(p.d.sci) return
  // Protegge la tempia e riapre il braccio prima del passo di corsa.
  const w=sobbalzo*(1-corsa)
  if(w<.001)return
  const i=r.mano??=(lato<0?1:0), o=i?B.R:B.L
  T[o]+=((i?-.203:.203)-T[o])*w
  T[o+1]+=(1.54-T[o+1])*w
  T[o+2]+=(.26-T[o+2])*w
}
