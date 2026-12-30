// Il pugno di chi scia in pista. +x è la sinistra della persona.
// Il manico sale obliquo dal mignolo all'indice. L'asse della mano non
// coincide con quello dell'avambraccio, né il centro con un osso.
import { Matrix4, Quaternion, Vector3 } from 'three'
import { INDICE, POSTO } from './persone-corpo.js'
import { scansaCorpo } from './asta-libera.js'

const V = () => new Vector3()
const piano = new Matrix4(), neutro = new Quaternion(), torsione = new Quaternion(), locale = new Quaternion()
const ponte = V(), dietro = V(), finale = V()
const spalla = V(), gomito = V(), polso = V(), guida = V(), braccio = V()
const asse = V(), palmo = V(), dita = V(), orto = V(), appoggio = V()
const angolo = .46, si = Math.sin(angolo), co = Math.cos(angolo)
// Quote sul guanto di mani-gente lungo medio, normale del palmo e
// direzione mignolo-indice. Misure a riposo, prima della scala del corpo.
const lungo = .08775, dentro = .040125, alto = -.0045
const avanti = lungo * co - alto * si, su = lungo * si + alto * co
const distanza = 1.113 // centro impugnatura → puntale
const limite = (x, a, b) => Math.min(b, Math.max(a, x))
const spessore = (k, scala) => dentro * scala + .016 * (k - scala)

// Angoli di Posa.presa in gradi, calibrati con la superficie del guanto
// della gente e il profilo di PRESE.bastone. Il pollice si oppone alle dita.
const chiusa = [-13,51,49, 10,56,48, 14,53,48, 3,56,46, 3,1,-3,4, 28,4,-20,-4,7]
const lati = ['L', 'R']

// Con le dita serrate il polso descrive una sfera attorno al puntale
// fisso. La quota si può quindi trovare prima di risolvere il gomito.
export function raggioPresa(k, scala) {
  return Math.hypot(distanza * k - su * scala, avanti * scala, spessore(k, scala))
}

function riferimento(l) {
  return {
    mano: INDICE[l + '_Hand'], gomito: INDICE[l + '_Forearm'], spalla: INDICE[l + '_UpperArm'],
    centro: V(), rotazione: new Quaternion(), punta: V(), vola: 0,
  }
}
function orienta(s) {
  orto.copy(braccio).addScaledVector(asse, -braccio.dot(asse)).normalize()
  palmo.crossVectors(orto, asse).multiplyScalar(s)
}

function inclina() {
  const d = braccio.dot(asse)
  const t = limite(d, -.083, .835)
  if (t !== d) {
    asse.addScaledVector(braccio,-d)
    if (asse.lengthSq() < 1e-10) {
      asse.set(0,0,-1)
      if (Math.abs(braccio.z)>.9) asse.set(0,1,0)
      asse.addScaledVector(braccio,-braccio.dot(asse))
    }
    asse.normalize()
    asse.multiplyScalar(Math.sqrt(1-t*t)).addScaledVector(braccio,t)
  }
}

// Scompone la rotazione relativa in flessione e rotazione attorno
// all'osso. La pronazione appartiene all'avambraccio. Il gomito resta
// una cerniera, la rotazione dell'omero avviene sulla spalla.
export function trasferisci(P, genitore, figlio, w = 1) {
  const j = figlio*4, i = genitore*4
  locale.fromArray(P.q,j)
  ponte.fromArray(P.r,figlio*3).sub(dietro.fromArray(P.r,genitore*3)).normalize()
  const t = ponte.x*locale.x + ponte.y*locale.y + ponte.z*locale.z
  torsione.set(ponte.x*t,ponte.y*t,ponte.z*t,locale.w).normalize()
  if (w < 1) torsione.slerp(neutro,1-w)
  locale.premultiply(torsione.conjugate()).normalize().toArray(P.q,j)
  locale.fromArray(P.q,i).multiply(torsione.conjugate()).normalize().toArray(P.q,i)
}

// Da fermi, appoggiati ai bastoncini, le due mani arrivavano a incrociarsi: un pomo entrava nell'altro guanto.
// Ogni polso si scosta di metà di quanto manca, lungo la linea delle spalle. Con le mani già larghe, o una alta e una bassa, non fa niente.
const LARGHE = .28, FIANCO = .28
function affianca(o,s,m) {
  const { P, X } = o, q = m === 9 ? 12 : 9
  dietro.fromArray(P.P,o.prese[0].spalla*3).sub(ponte.fromArray(P.P,o.prese[1].spalla*3)).setY(0).normalize()
  ponte.fromArray(X,q).divideScalar(P.scala).sub(polso).negate()
  const divise = s*ponte.dot(dietro), storte = ponte.addScaledVector(dietro,-s*divise).length()
  const manca = (LARGHE-divise)*limite((.40-storte)/.12,0,1)
  if (manca > 0) polso.addScaledVector(dietro,s*manca/2)
  // e il pugno non striscia sul fianco della giacca quando si spinge
  dietro.fromArray(P.P,INDICE.Pelvis*3); ponte.fromArray(P.P,INDICE.Spine2*3).sub(dietro)
  dietro.addScaledVector(ponte,limite(appoggio.subVectors(polso,dietro).dot(ponte)/ponte.lengthSq(),0,1)).sub(polso).negate()
  const lontano = dietro.length()
  if (lontano < FIANCO && lontano > .02) polso.addScaledVector(dietro,(FIANCO-lontano)/lontano)
}

// Dopo avere risolto l'IK usiamo l'avambraccio reale anche quando la meta
// del polso era oltre la lunghezza del braccio. Le dita e il manico usano
// lo stesso riferimento. Il fermo in testa al bastone guarda il polso.
export function impugnaPista(o,n,i) {
  const { P, X, k } = o
  if (n.giu || n.azione || n.ossuto || !o.aste || X[74+i] < .999) {
    if (o.prese) o.prese[i].attiva = false
    return false
  }
  o.prese ??= lati.map(riferimento)
  const g = o.prese[i], l = lati[i], s = i ? -1 : 1, m = 9+3*i
  const scala = P.scala
  spalla.fromArray(P.P,g.spalla*3)
  polso.fromArray(X,m).divideScalar(scala)
  guida.fromArray(X,m+6).divideScalar(scala).addScaledVector(spalla,-.5).addScaledVector(polso,-.5)
  if (n.forma === 'ferma') affianca(o,s,m)
  const estensione = P.L.braccio + P.L.avambraccio, raggiungi = spalla.distanceTo(polso)/estensione
  if (raggiungi > .94 && !o.passo?.presa) {
    polso.lerpVectors(spalla,polso,(.995 - .055*Math.exp((.94-raggiungi)/.055))/raggiungi)
  }
  P.mano(l,polso.x,polso.y,polso.z,guida.x,guida.y,guida.z)
  polso.fromArray(P.P,g.mano*3).multiplyScalar(scala)
  gomito.fromArray(P.P,g.gomito*3).multiplyScalar(scala)
  braccio.subVectors(polso,gomito).normalize()
  asse.fromArray(X,65+3*i).normalize().negate()
  inclina()

  const a = avanti * scala, b = su * scala, h = spessore(k,scala)
  const presa = o.passo?.presa || 0
  if (presa) {
    // Le due componenti trasversali del polso cambiano insieme all'asse.
    // Per ogni passaggio l'errore si riduce di un fattore circa dieci.
    const punta = o.passo.punta[i]
    appoggio.copy(asse)
    for (let j = 0; j < 4; j++) {
      orienta(s)
      asse.subVectors(polso,punta).addScaledVector(orto,a).addScaledVector(palmo,h).normalize()
    }
    asse.lerp(appoggio,1-presa).normalize()
  }
  // L'inerzia della punta assorbe le inversioni rapide del polso.
  // Durante la battuta comanda invece il punto fisso sulla neve.
  if (g.attiva && !presa && o.dt>0 && o.dt<=.2) {
    // A braccio alzato la punta passa vicino all'avambraccio: più svelta di così il polso e l'omero si avvitano (prove/cambio-presa.mjs).
    const tratto = 6.2*o.dt
    for (let j=0;j<3;j++) {
      orienta(s)
      finale.copy(polso).addScaledVector(orto,a).addScaledVector(palmo,h).addScaledVector(asse,b-distanza*k)
      const d = finale.distanceTo(g.punta)
      if (d < tratto) break
      asse.addScaledVector(finale.sub(g.punta),(1-tratto/d)/(distanza*k-b)).normalize()
    }
  }
  // Chi scende tiene il puntale una spanna sopra la neve: lo tocca solo quando pianta. Da fermo ci si appoggia.
  g.vola += ((n.stato==='scia' && (n.vc ?? 0)>2 ? 1 : 0)-g.vola)*Math.min(1,(o.dt || 0)*6)
  const sopra = .015 + .015*presa - .06*g.vola*(1-presa)
  // Dopo l'inerzia e prima della neve: l'asta gira attorno alla gamba, mai dentro.
  for (let giro = 0; giro < 3; giro++) {
    orienta(s); finale.copy(polso).addScaledVector(orto,a).addScaledVector(asse,b).addScaledVector(palmo,h)
    const g = scansaCorpo(asse,finale,s,distanza*k,P)
    if (giro && !g) break
    for (let j = 0; j < 4; j++) {
      orienta(s)
      const y = (polso.y + a*orto.y + h*palmo.y + (n.alto || 0) + sopra) / (distanza*k-b)
      if (asse.y <= y) break
      if (Math.hypot(asse.x,asse.z)<1e-6) asse.z = 1
      const f = Math.sqrt(Math.max(0,1-y*y)) / Math.hypot(asse.x,asse.z)
      asse.set(asse.x*f,y,asse.z*f)
    }
  }
  // Girando attorno alla gamba la punta resta svelta come una punta vera, senza scatti da un fotogramma all'altro.
  if (g.attiva && !presa && o.dt>0 && o.dt<=.2) {
    const tratto = 8.4*o.dt
    for (let j=0;j<3;j++) {
      orienta(s)
      finale.copy(polso).addScaledVector(orto,a).addScaledVector(palmo,h).addScaledVector(asse,b-distanza*k)
      const d = finale.distanceTo(g.punta)
      if (d < tratto) break
      asse.addScaledVector(finale.sub(g.punta),(1-tratto/d)/(distanza*k-b)).normalize()
    }
  }
  orienta(s)
  dita.copy(orto).multiplyScalar(co).addScaledVector(asse,si)
  P.palmo(l,dita.x,dita.y,dita.z,palmo.x,palmo.y,palmo.z)
  trasferisci(P,g.gomito,g.mano)
  trasferisci(P,g.spalla,g.gomito)
  P.presa(l,chiusa)
  g.centro.copy(polso).addScaledVector(orto,a).addScaledVector(asse,b).addScaledVector(palmo,h)
  g.punta.copy(g.centro).addScaledVector(asse,-distanza*k)
  g.rotazione.setFromRotationMatrix(piano.makeBasis(palmo.multiplyScalar(s),asse,orto.negate()))
  g.attiva = true
  return true
}

// Il guanto semplificato perde il cuscinetto sotto il mignolo. Ripristina
// solo il lato interno del palmo, prima di mandare la maglia alla scheda.
// La posizione del polso, le falangi e l'asta restano uguali nei due livelli.
export function imbottisciPresa(G,P) {
  const { position, ossa4, pesi4, chi } = G.attributes
  for (const l of lati) {
    const indice = INDICE[l+'_Hand']
    polso.fromArray(P.r,indice*3)
    dita.fromArray(P.M[l].d)
    palmo.fromArray(P.M[l].n)
    for (let j=0; j<position.count; j++) {
      if (ossa4.array[j*4]!==indice || pesi4.getX(j)<.5 || chi.array[j*4]<POSTO.guanti || chi.array[j*4]>=POSTO.cappuccio) continue
      ponte.fromBufferAttribute(position,j).sub(polso)
      const distanza = ponte.dot(dita)
      const lato = limite((ponte.dot(palmo)-.009)/.012,0,1)
      const zona = limite((distanza-.025)/.03,0,1)*limite((.10-distanza)/.026,0,1)
      const w = zona*lato
      if (w>0) {
        ponte.add(polso).addScaledVector(palmo,.00555*w).addScaledVector(dita,.003*w)
        position.setXYZ(j,ponte.x,ponte.y,ponte.z)
      }
    }
  }
}
