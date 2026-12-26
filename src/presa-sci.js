// La coppia di sci appaiati per la soletta. La mano destra prende il bordo
// davanti agli attacchi, la sinistra rimane libera di puntare il bastone.
import { Vector3, Quaternion, Matrix4, MathUtils } from 'three'
import { taglio } from './attrezzi-forme.js'
import { chiudi } from './mani.js'

const V = (...v) => new Vector3(...v)
const Q = () => new Quaternion()
const lim = MathUtils.smoothstep
const X = V(1,0,0), Y = V(0,1,0), Z = V(0,0,1)
const collo = Q().setFromAxisAngle(X,-Math.PI/2)
const assi = [-1,1].map(s=>Q().setFromRotationMatrix(new Matrix4().makeBasis(V(0,0,-s),V(s,0,0),V(0,-1,0))))
const prese = new WeakMap()

class Coppia {
  constructor() {
    this.centro = V()
    this.delta = V()
    this.giro = Q()
    this.orientamento = Q()
    this.inv = Q()
    this.destra = { k:0, p:V(), q:Q(), polo:V(), sci:true }
    this.mani = [{ k:0 }, this.destra]
    this.tiene = (tu, petto, asse) => {
      const t = this.destra, h = this.su, r = this.giro
      // Il bordo si posa sulla spalla fra puntale e talloniera. Con gli
      // sci larghi la presa è più alta e il carico arretra leggermente.
      this.centro.set(.29, .066, -.105).lerp(this.delta.copy(petto).addScaledVector(asse,.224).addScaledVector(Y,.207),h)
      const solleva = Math.sin(Math.PI * h)
      this.centro.z += this.indietro * h + .105 * solleva
      this.centro.y += .10 * solleva
      // Prima oltrepassa lo scarpone destro. Distribuisce la pronazione
      // su tutta la salita, senza girare i freni prima che si incastrino.
      const fase = Math.max(0, (h - .12) / .88)
      const rollio = .75 * fase + .25 * lim(fase,0,1)
      const arco = Math.sin(Math.PI * rollio)
      this.centro.x += .236 * (1 - lim(h,.10,.49)) + .30 * arco
      t.q.setFromAxisAngle(X,-.22*h).multiply(r.setFromAxisAngle(Z,3.03*rollio)).multiply(collo)
      t.p.copy(this.delta.set(this.dx, this.d, this.largo - .014)).applyQuaternion(t.q).add(this.centro)
      // Il gomito passa fuori e indietro. Se seguisse solo il palmo,
      // attraverserebbe l'asse spalla-polso invertendo il piano del braccio.
      t.polo.set(0,0,.30).applyQuaternion(t.q)
      t.polo.x += .08 - .062 * h + .38 * arco
      t.polo.z += .14 * (1 - lim(h,.1,.4)) + .22 * arco
      // Accompagna col polso senza cambiare il punto già raggiunto.
      t.q.multiply(r.setFromAxisAngle(X,.43 * arco))
      return this.mani
    }
  }
  misura(tu) {
    const F = tu.attrezzi.F, tipo = tu.dita.tipo
    if (this.forma === F && this.tipo === tipo) return
    this.forma = F
    this.tipo = tipo
    this.d = Math.min(.38, F.avanti * .48)
    const {w,sp} = taglio(F, -this.d)
    this.largo = w
    // La leva laterale dei pin sporge più della ganascia alpina.
    this.indietro = .085 + .53 * (w - .038) - (F.attacco === 'alpinismo' ? .005 : 0)
    const dx = this.dx = sp + (tipo === 'guanto' ? .005 : .001)
    const dita = chiudi((x,y,z)=>Math.max(Math.abs(x+dx)-sp, z-.014, .014-2*w-z), {tipo})
    if (tipo === 'guanto') {
      dita[0] += 3
      dita[3] += 3
      dita[6] += 3
      dita[9] -= 5
    }
    this.destra.presa = dita
  }
  // Il vincolo vive nel sistema del busto, gli sci sono figli dei piedi.
  // La matrice inversa toglie il movimento dei passi, anche in salita.
  porta(tu,i,rotazione=this.accosta) {
    const t = this.destra, P = tu.piedi[i], sci = P.userData.sci
    const I = this.inv.copy(P.quaternion).invert()
    const mano = tu.guanti[1].mano, peso = lim(t.k,.85,1)
    const giro = this.orientamento.copy(t.q).slerp(mano.quaternion,peso)
    const c = this.delta.set(-this.dx,-this.d,.014-this.largo).applyQuaternion(giro)
    c.addScaledVector(t.p,1-peso).addScaledVector(mano.position,peso)
    c.sub(P.position).applyQuaternion(I)
    sci.position.lerp(c,this.accosta)
    sci.quaternion.slerp(this.giro.copy(I).multiply(giro).multiply(assi[i]),rotazione)
    const m = P.userData.lama.morphTargetInfluences
    m[0] *= 1 - this.accosta
    m[1] *= 1 - this.accosta
  }
}

export function reggiSci(tu, posa, su, quanto, accosta) {
  if (!tu.dita?.pronte || !quanto) return null
  let c = prese.get(tu)
  if (!c) { c = new Coppia(); prese.set(tu,c) }
  c.misura(tu)
  c.su = su
  c.accosta = accosta
  c.destra.k = quanto
  posa.tiene = c.tiene
  return c
}
