// Dopo andatura di posa-piedi.js, prima di pugni, zaino e gesti.
// Il centro dell'orma rimane quello del passo vero, anche nelle curve.
// F.p dà la caviglia del rig, non il bordo inferiore dello scarpone.
import { Matrix4, Quaternion, Vector3 } from 'three'
import { SUOLA_SCI } from './scarponi.js'

const limita = (x, a, b) => Math.min(b, Math.max(a, x))
const S = (a, b, x) => { const t = limita((x-a)/(b-a), 0, 1); return t*t*(3-2*t) }
const X = new Vector3(1, 0, 0), asse = new Vector3(), su = new Vector3(), dietro = new Vector3()
const mat = new Matrix4(), q = new Quaternion(), punto = new Vector3(), leva = new Vector3()
const caviglia = .13, tallone = .055 // stessi riferimenti di Sciatore.applica

// Inviluppo del battistrada in scarponi.js, dal tacco alla punta.
// (z, y), rispetto al piano di appoggio. Sul morbido contano anche i tacchetti.
const SCI = [[.169, .004], [.166, .0016], [.1633, .00098], [.1607, .00059], [.158, .0004], [.14, 0], [-.1317, 0], [-.145, .0008], [-.1595, .00132], [-.172, .0022], [-.1775, .00296], [-.183, .0042], [-.186, .0052]]
const TAVOLA = [[.135, .01], [.132, .0065], [.122, .004], [.116, -.00035], [-.145, -.00035], [-.15, .0045], [-.17, .0095], [-.176, .0145]]

function appoggia(F, i, o, pedone, duro, angolo, alza) {
  const f = pedone.passi.p[i], eta = f.r-o.rotta, c = Math.cos(eta), s = Math.sin(eta)
  const p = F.p[i], sc = F.sc[i], h = pedone.sottoPiede ?? pedone.neve, a = .095*Math.cos(f.r), b = .095*Math.sin(f.r)
  // andatura ha già preso la pendenza longitudinale per il piede a terra.
  const y = p[1]-(o.suola ?? caviglia-SUOLA_SCI)-f.su
  const dx = limita((h(f.x+a, f.z+b)-h(f.x-a, f.z-b))/.19, -.48, .48)
  const avanti = f.giu ? Math.asin(sc[1])-f.becco : limita((h(f.x+b, f.z-a)-h(f.x-b, f.z+a))/.19, -.6, .6)
  su.set(-dx*c-avanti*s, 1, -dx*s+avanti*c).normalize()
  dietro.set(-s, -avanti, c).normalize()
  asse.crossVectors(su, dietro).normalize()
  const rot = F.fissi[i].setFromRotationMatrix(mat.makeBasis(asse, su, dietro))

  // La suola ruota sui tasselli più bassi del tacco o della punta.
  // L’arco del battistrada evita di lasciare luce sotto le estremità.
  const sin = Math.sin(angolo), cos = Math.cos(angolo)
  const forma = duro ? SCI : TAVOLA, perno = angolo < 0 ? (duro ? -.166 : -.145) : (duro ? .154 : .116)
  let quota = -Infinity
  for (let j = 0; j < forma.length; j++) quota = Math.max(quota, forma[j][0]*sin-forma[j][1]*cos)
  const braccio = caviglia-(duro ? SUOLA_SCI : 0)
  leva.set(0, braccio, tallone-perno).applyQuaternion(q.setFromAxisAngle(X, angolo))
  leva.y += quota-perno*sin
  leva.z += perno
  leva.applyQuaternion(rot)
  punto.set(p[0]+s*tallone, y+alza, p[2]-c*tallone).add(leva).toArray(p)
  rot.multiply(q)
  punto.set(0, 0, -1).applyQuaternion(rot).toArray(sc)
  // Polo del ginocchio nello stesso piano dello scarpone, con la coscia
  // leggermente aperta quando bisogna estrarre il piede dalla neve.
  const gi = F.gi[i]
  gi[0] = s+(i ? 1 : -1)*(.034+.12*alza)
  gi[1] = .19+.23*alza
  gi[2] = -c
}

/** Accorcia la falcata nelle condizioni dove il gambale arriverebbe a
 *  fine corsa. Più passi nello stesso tempo reale. La previsione delle
 *  nuove impronte usa la velocità rapportata al tempo del ciclo. */
export function avanzaScarponi(pedone, dt, o, tocca, cadenza, aTerraPer, legno = !!(pedone.dentro || pedone.sulLegno)) {
  const d = pedone.d, v = o.v, corsa = S(2.4, 3.8, v)
  const gelo = legno ? 0 : d.gelo ?? 0, fresca = legno ? 0 : d.fresca ?? 0
  const duro = d.attrezzo !== 'tavola'
  o.rigido = duro
  // Lo scarpone da sci non piega la caviglia: il passo è corto. Di corsa si
  // allunga solo quanto basta per non frullare i piedi.
  const passo = (duro ? .36 : .419)-.062*gelo-(duro ? .02 : .046)*fresca+(duro ? .038 : .041)*corsa
  const ritmo = Math.max(1, v*cadenza(v)*aTerraPer(v)/(2*passo))
  if (ritmo === 1) return pedone.passi.passo(dt, o, tocca)
  const previsione = pedone.previsionePasso ??= {}
  Object.assign(previsione, o)
  previsione.vx /= ritmo
  previsione.vz /= ritmo
  previsione.w = (o.w ?? 0)/ritmo
  return pedone.passi.passo(dt*ritmo, previsione, tocca)
}

/** Pedone.passi mantiene le orme. Il rig usa i due orientamenti fissi già
 *  previsti per la tavola. In volo e in caduta tornano i suoi vincoli originali.
 *  appoggio è la parte a terra del ciclo, da aTerraPer(v) di posa-piedi.js. */
export function passoScarponi(F, pedone, o, appoggio, legno = !!(pedone.dentro || pedone.sulLegno)) {
  const d = pedone.d
  if (pedone.volo || d.caduta) { F.fissi = pedone.rilascioPasso = null; return }
  F.fissi = pedone.orientamentoPasso ??= [new Quaternion(), new Quaternion()]
  const duro = d.attrezzo !== 'tavola', w = S(.14, .68, o.v), corre = S(1.9, 3.1, o.v)
  const fondo = legno ? 0 : limita(d.affondo ?? 0, 0, .55)
  const fresca = legno ? 0 : limita(Math.max(d.fresca ?? 0, S(.02, .18, fondo)), 0, 1)
  const gelo = legno ? 0 : limita(d.gelo ?? 0, 0, 1)*(1-fresca)
  const slitta = legno ? 0 : (pedone.slitta ?? 0)
  const passi = pedone.passi, lato = -Math.cos(2*Math.PI*(passi.fase-appoggio*.5))
  const passo = w*(1-(o.guardia ?? 0)*.8)
  const prima = F.a[1]
  F.a[0] += passo*lato*(.019+.019*fresca-.008*gelo)
  F.a[1] -= passo*(.018*fresca+.036*gelo+.008*Number(legno))+.024*slitta
  const trasporto = .034*passo*S(.8, 1.55, o.v)*(1-corre)*Math.sin(4*Math.PI*(passi.fase+.025))
  F.a[0] -= trasporto*(Math.cos(o.rotta)*o.vx+Math.sin(o.rotta)*o.vz)/Math.max(.14, o.v)
  F.a[2] += passo*(.019*gelo-.014*fresca)+trasporto*(Math.sin(o.rotta)*o.vx-Math.cos(o.rotta)*o.vz)/Math.max(.14, o.v)
  F.su[2] -= passo*(.065*fresca+.03*gelo)
  if (duro) {
    // Il peso va tutto sopra lo scarpone che regge: bacino di lato, busto che
    // lo segue, spalle che restano indietro. Si sale sulla gamba quasi dritta
    // e si ricade pesanti sull'altra.
    const piano = passo*(1-.55*corre)*(1-.5*gelo), botta = passi.p.reduce((k, f, i) => {
      const u = (passi.fase+.5*i)%1/appoggio
      return u < 1 ? Math.max(k, S(0, .09, u)*(1-S(.09, .42, u))) : k
    }, 0)
    F.a[0] += piano*lato*.021
    F.a[1] += piano*(.016+.014*(1-fresca)*Math.cos(4*Math.PI*(passi.fase-appoggio*.5)))+.03*passo*corre-passo*(1-.7*fresca)*botta*(.007+.006*corre)
    F.su[0] += piano*lato*.062
    F.su[2] -= passo*(.022+.016*botta+.03*corre)
    F.fr[0] += piano*Math.sin(2*Math.PI*passi.fase)*.1
    F.te[0] += passo*botta*2.2
  }
  const ritorno = pedone.rilascioPasso ??= { t : o.t, peso : 0, piedi : [{}, {}] }
  const dt = o.t-ritorno.t
  let tetto = Infinity
  for (let i = 0; i < 2; i++) {
    const f = passi.p[i], u = (passi.fase+.5*i)%1
    const t = limita((u-appoggio)/(1-appoggio), 0, 1), carico = limita(u/appoggio, 0, 1)
    // Nell'ultimo terzo del passo la spinta fa perno sulla punta. Nel
    // rientro la punta torna alta prima del contatto del tallone.
    const uscita = duro ? .27+.05*corre : .37+.15*corre, arrivo = (duro ? .2-.07*fresca : .18)*(1-(duro ? .45 : .84)*corre)
    const solleva = uscita+(duro ? .1+.15*corre : (.18+.21*corre)*.86)
    const sostegno = arrivo*(1-S(0, duro ? .3 : .204, carico))-uscita*S(.59, 1, carico)
    const volo = -uscita-(solleva-uscita)*S(0, .27, t)+(solleva+arrivo)*S(.27, .91, t)
    let angolo = (f.giu ? sostegno : volo)*(1-.62*gelo-.38*fresca)*(legno ? .85 : 1)
    angolo = w*angolo+(1-w)*f.becco*(duro ? .58 : .93)
    const rientro = Math.sin(Math.PI*t)
    // L'origine del personaggio è già abbassata di fondo. Recupera la
    // profondità una sola volta e scarica il peso nella nuova impronta.
    const passoAlto = (duro ? .074+.1*corre : .072+.151*corre)*(1-.46*gelo)*(legno ? .81 : 1)
    const luce = (passoAlto+fondo+.024*fresca)*rientro**1.36
    const impronta = fondo*(.29*(1-S(0, .23, carico))+.11*S(.79, 1, carico))
    // Sopra il ginocchio si trascina la punta nella neve, senza
    // pretendere di farla passare sempre sopra la superficie.
    const recupero = Math.min(.40, luce+fondo*(.11+.18*S(0, 1, t))*(1-rientro))
    // Nel recupero lo scarpone esce prima di tacco. Se girasse sempre
    // sul puntale salirebbe anche la caviglia, chiudendo troppo il ginocchio.
    const estrai = f.giu ? 0 : w*(1-.5*gelo)*(duro ? 1 : .86)*S(0, .365, t)*(1-S(.375, .815, t))
    const afferra = estrai*(.035+.56*S(.01, .29, fondo)+.19*S(.25, .43, fondo)+(duro ? .19 : .23)*corre)
    angolo = Math.max(-1.09, angolo-afferra)
    let alza = Math.max(0, w*(f.giu ? impronta : recupero)+(1-w)*f.su-.201*afferra)
    // Se ci si ferma proprio a metà passo Passi avvia un piccolo passo
    // sul posto ripartendo da quota zero. Il piede già in aria scende
    // verso il nuovo appoggio. Restano istantanei il carico e la guida.
    const prec = ritorno.piedi[i]
    if (w < 1 && dt > 0 && dt < .12 && prec.angolo!=null) {
      const gira = (2.7+7*w)*dt, sale = (.46+2.2*fondo+2.7*w)*dt
      angolo = limita(angolo, prec.angolo-gira, prec.angolo+gira)
      if (!f.giu || f.su > 0) alza = limita(alza, prec.alza-sale, prec.alza+sale)
    }
    prec.angolo = angolo
    prec.alza = alza
    // La gamba rigida non passa sotto il bacino: gira un po' larga.
    if (duro && !f.giu) F.p[i][0] += (i ? 1 : -1)*w*(.03+.03*fresca)*rientro
    appoggia(F, i, o, pedone, duro, angolo, alza)
    const p = F.p[i], x = p[0]-F.a[0]-(i ? .095 : -.095), z = p[2]-F.a[2]
    tetto = Math.min(tetto, p[1]+Math.sqrt(Math.max(.18, .855**2-x*x-z*z)))
  }
  // Ammorbidisce il passaggio fra il sostegno di una gamba e dell'altra.
  const diff = F.a[1]-tetto
  const carico = (diff+Math.hypot(diff, .035+.02*w))*.5
  // Il bacino scende in qualche centesimo, non di colpo quando il tallone
  // tocca. Le ginocchia restano quel tanto piegate che copre il ritardo.
  const cede = ritorno.peso, segue = carico+.005*passo
  ritorno.peso = dt < 0 || dt > .12 || !w ? segue : segue > cede ? Math.max(cede+(segue-cede)*(1-Math.exp(-dt*24)), diff) : Math.max(segue, cede*Math.exp(-dt*(duro ? 8 : 11)))
  ritorno.t = o.t
  F.a[1] -= w*ritorno.peso
  for (let i = 0; i < 2; i++) {
    F.m[i][1] += F.a[1]-prima
    const l = i ? 1 : -1, libera = 1-(o.guardia ?? 0)
    F.m[i][0] += l*(.042*gelo*passo+.075*slitta)*libera
    if (duro) { // braccia un po' aperte: quella dalla parte che si alleggerisce fa da contrappeso
      const apre = passo*libera*(.034+.03*Math.max(0, -lato*l)+.02*corre)
      F.m[i][0] += l*apre
      F.m[i][1] += .35*apre
      F.g[i][0] += l*apre*3
      // Il braccio opposto alla gamba va avanti e sale, l'altro passa dietro
      // l'anca: il passo è corto, ma le spalle lavorano per tirarsi dietro
      // i gambali. Di corsa il ritmo ce l'ha già il passo vero.
      const falcata = limita((F.p[1][2]-F.p[0][2])/.5, -1.15, 1.15)*l, va = passo*libera*(1-.72*corre)*(1-.35*gelo)
      F.m[i][2] += va*(-.03-.125*falcata)
      F.m[i][1] += va*(.055*Math.max(0, falcata)+.012)
      F.m[i][0] -= l*va*.045*Math.max(0, falcata)
      F.g[i][2] += va*.5*Math.max(0, falcata)
    }
  }
}
