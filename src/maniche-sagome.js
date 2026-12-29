import { caricoDorso, taglioManica } from './abiti-npc-moto.js'
// Sagome della folla, in metri prima della scala del personaggio.
// Le quote numeriche restano comuni alle bande di braccio() e all'atlante.
import { Vector3, Quaternion } from 'three'

const tagliPerLivello = [
  [0, .07, .14, .19, .24, .31, .40, .47, .54, .58, .66, .76, .82, .87, 1],
  [0, .075, .16, .24, .31, .44, .54, .58, .66, .87, 1],
  [0, .085, .24, .31, .44, .54, .66, .87, 1],
]
const profilo = [
  // quota, raggio laterale e profondità
  [0,.017,.021], [.07,.060,.062], [.12,.070,.078], [.14,.073,.080],
  [.19,.075,.081], [.24,.074,.079], [.31,.070,.073], [.40,.065,.067],
  [.47,.059,.062], [.54,.056,.059], [.58,.056,.059], [.66,.057,.060],
  [.76,.055,.058], [.82,.053,.056], [.87,.046,.048], [1,.035,.037],
]
const sat = x => Math.min(1, Math.max(0,x))

export function manicaSagoma(J,C,i,lod,tab) {
  const lato = i ? -1 : 1, tagli = tagliPerLivello[lod], lati = [9,6,4][lod]
  const spalla = J.spalle[i], gomito = J.gomiti[i], mano = J.mani[i]
  const fuori = J.sx.clone().multiplyScalar(lato)
  const omero = gomito.clone().sub(spalla), avambraccio = mano.clone().sub(gomito)
  const lungo = omero.length(), corto = avambraccio.length()
  omero.normalize()
  avambraccio.normalize()
  const cosGomito = omero.dot(avambraccio)
  const flessione = sat((1 - cosGomito) * .72)
  const calo = -omero.dot(J.su)
  const curvaSpalla = J.assB ? lato*caricoDorso(J) : 0
  const tiro = sat(.32+.68*omero.dot(J.fr))
  const taglia = C.largo > 1 ? 1.03 : C.donna ? .94 : 1

  // Il primo bordo scompare sotto il carré, anche sul busto a sei lati.
  // La calotta segue la clavicola prima di prendere la direzione dell'omero.
  const incrocio = sat((.34-omero.dot(fuori))*1.6)
  const compenso = .40*incrocio + [.04,.14,.56][lod]
  const radice = spalla.clone().addScaledVector(fuori,-.094+.012*incrocio).addScaledVector(J.su,.004)
  radice.addScaledVector(J.fr,-.056*omero.dot(J.fr)*incrocio).addScaledVector(J.su,-.018*incrocio)
  const colmo = spalla.clone().addScaledVector(fuori,-.026+.024*incrocio).addScaledVector(J.su,.034*(1-incrocio)).addScaledVector(omero,.040+.020*incrocio)
  const fine = mano.clone().addScaledVector(avambraccio,-.044)
  const curva = Math.min(.115, .085 + .03 * flessione, lungo*.44, corto*.55)
  const angolo = omero.angleTo(avambraccio)
  const arretramento = curva * Math.tan(angolo*.25)
  const raggio = curva / Math.max(1e-6,Math.tan(angolo*.5))
  const normale = avambraccio.clone().addScaledVector(omero,-omero.dot(avambraccio)).normalize()
  // In forte flessione l'arco si allontana dall'osso. La sezione a
  // quattro lati richiede più margine sulla diagonale fra i vertici.
  const sostegno = lod===2 ? 1.26 : .74 + .28*flessione*flessione
  const prima = gomito.clone().addScaledVector(omero,-curva)
  const dopo = gomito.clone().addScaledVector(avambraccio,curva)
  const controllo = prima.clone().addScaledVector(omero,-(lungo-curva)*.46)
  const inizio = .54 - curva/.64, uscita = .54 + curva/.64
  function punto(t) {
    if (t < inizio) {
      const u = t/inizio, v = 1-u
      return radice.clone().multiplyScalar(v*v*v).addScaledVector(colmo,3*v*v*u)
        .addScaledVector(controllo,3*v*u*u).addScaledVector(prima,u*u*u)
    }
    if (t < uscita) {
      const u = (t-inizio)/(uscita-inizio)
      if (angolo < .0001) return prima.clone().lerp(dopo,u)
      const a = u*angolo
      return prima.clone().addScaledVector(omero,raggio*Math.sin(a)).addScaledVector(normale,raggio*(1-Math.cos(a)))
    }
    // A quota 1 il tessuto è sotto il manicotto del guanto, lungo il suo asse.
    return dopo.clone().lerp(fine,(t-uscita)/(1-uscita))
  }

  // Trasporto della cucitura fra anelli. La tangente è la stessa di tubo().
  // Evita la rotazione di mezzo giro quando il braccio è aperto di lato.
  const centri = new Map(), sezioni = new Map()
  function centro(t) {
    let v = centri.get(t)
    if (!v) { v = punto(t); centri.set(t,v) }
    return v
  }
  const rot = new Quaternion(), asseGomito = new Vector3().crossVectors(omero,avambraccio).normalize()
  let direzione = fuori, asse = J.su.clone().multiplyScalar(lato)
  for (const t of tagli) {
    const tangente = new Vector3().subVectors(centro(Math.min(1,t+.04)),centro(Math.max(0,t-.04))).normalize()
    asse = asse.clone().applyQuaternion(rot.setFromUnitVectors(direzione,tangente))
    direzione = tangente
    const interno = new Vector3().crossVectors(asseGomito,tangente).normalize()
    const fronte = new Vector3().crossVectors(asse,tangente)
    const [x,z] = tab(profilo,t)
    const piuma = C.piuma && t > .05 && t < .85 ? .055 + .043*Math.sin(12*Math.PI*t) : 0
    const scala = 1 + (taglia*(1+piuma)-1)*sat((.87-t)/.10)
    const delta = spalla.clone().sub(centro(t))
    // Profilo con pendenza nulla alla punta e alle due estremità.
    const cupola = sat(1 - ((t-.54)/.185)**2)
    // La stoffa che scorre lungo l'avambraccio si raccoglie prima
    // del polsino. Identica sezione di contatto con il guanto.
    const raccolta = t===.76 ? .0038 : t===.82 ? -.0018 : t===.66 ? -.001 : 0
    const risvolto = raccolta * (.28+.72*flessione) * (C.piuma ? 1.25 : 1)
    // Nel braccio che rientra sotto la spalla scarica la prima piega.
    // Con il gomito chiuso riduci la trazione sul lato interno del passo.
    const agio = t===.19 ? .14*sat((incrocio-.6)*5)*sat((calo-.7)*8)
      : t===.47 ? .12*sat((-cosGomito-.6)*6) : 0
    const carico = taglioManica(t,tiro,flessione,curvaSpalla,C.piuma,lod) * (1-agio)
    sezioni.set(t,{ carico, risvolto, teso:cupola*cupola, sx:delta.dot(asse), sz:delta.dot(fronte), asse, x:x*scala, z:z*scala, a:interno.dot(asse), b:interno.dot(fronte) })
  }
  // Il carré scende dal collo. Abbassa il colmo della calotta
  // e accompagna la discesa lungo l'omero, solo sul quadrante superiore.
  // La correzione sfuma se il braccio è sollevato o passa davanti al petto.
  // Con il braccio lungo il fianco gli anelli alti si avvicinano
  // quando si interpola verso il segnale con le braccia sollevate.
  const disteso = sat((calo-.78)/.16)
  // Anche il ritorno della mano verso il petto tende il carré.
  const rientro = sat((-avambraccio.dot(fuori)-.21)/.1)
  const appoggio = sat(calo*2) * (1 - .66*Math.max(disteso,rientro)) * (1-incrocio) * (C.piuma ? .6 : 1)
  function posa(t,a,v,c) {
    if (!appoggio || !t || t>=.24) return
    const h = (v.x-c.x)*J.su.x + (v.y-c.y)*J.su.y + (v.z-c.z)*J.su.z
    const peso = sat(h/.055)
    const quota = t<.1 ? .009 : t<=.16 ? .011 : .005
    v.addScaledVector(J.su,-quota*appoggio*peso*peso)
  }
  const assi = t => sezioni.get(t).asse
  function raggi(t,a) {
    const q = sezioni.get(t)
    const piega = q.a*Math.cos(a) + q.b*Math.sin(a)
    const dentro = Math.max(0,piega), fuori = Math.max(0,-piega)
    const rilievo = arretramento*q.teso*fuori*sostegno
    const limite = t>=inizio && t<=uscita ? .60*raggio/Math.max(.001,dentro) : Infinity
    // La stoffa si raccoglie sui lati della piega interna quando il braccio si chiude.
    const piegato = flessione*dentro
    // Lungo la piega il tessuto scorre verso il polso da una parte
    // e verso il bicipite dall'altra. Il dorso del gomito resta teso.
    const trasversale = lato*(q.a*Math.sin(a)-q.b*Math.cos(a))
    const inclinazione = trasversale * (C.piuma ? .003 : .005)
    const cresta = t===.47 ? .003 + inclinazione :
      t===.58 ? .003 - inclinazione : t===.66 ? .35*inclinazione : 0
    // La trazione cambia lo spessore lungo la piega, senza una seconda
    // inclinazione laterale che sbilancerebbe il dorso e la cresta del gomito.
    const grinza = q.carico*(.40+.40*dentro) + q.risvolto*(.45+.55*dentro) + piegato*(cresta - .012*q.teso*dentro)
    const calotta = t>0 && t<.40 ? Math.max(0, q.sx*Math.cos(a) + q.sz*Math.sin(a)) : 0
    const spessore = Math.min(.036,calotta*compenso)*sat((.40-t)/.22)
    const bordo = t===1 && lod===2 ? .93 : 1
    return [Math.min(limite,(q.x+rilievo+grinza+spessore)*bordo),Math.min(limite,(q.z+rilievo+grinza+spessore)*bordo)]
  }
  return { tagli, lati, centro, assi, posa, giro:i ? -Math.PI : 0, raggi }
}
