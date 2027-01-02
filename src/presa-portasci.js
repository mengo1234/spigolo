// La folla cammina per fotogrammi precalcolati. Nel breve passaggio tra
// l'anta e la spalla risolviamo solo la manica e il guanto della destra.
import { Matrix4, Quaternion, Vector3 } from 'three'
import { IMPUGNATURA } from './presa-in-spalla.js'
import { officina, piega2 } from './folla.js'

const { braccio, guanto } = officina.PARTE
const locale = new Matrix4(), termine = new Matrix4(), destro = new Vector3()
const attacco = new Vector3(), gomito = new Vector3(), mano = new Vector3(), mira = new Vector3()
const u = new Vector3(), v = new Vector3(), polo = new Vector3(-.5, -1, .5)
const sopra = new Quaternion(), sotto = new Quaternion()
const rotazione = new Quaternion(), torsione = new Quaternion()
const polso = new Quaternion(), lamina = new Quaternion(), riposo = new Quaternion()
const daSpalla = officina.euler(.22, -.04, 0).invert()
const asse = new Vector3(), ruotato = new Vector3(), giro = new Matrix4()
const COLMO = .075 // dove comincia la spalla, sulla stoffa: lo stesso anello del corpo da lontano
const p = new Vector3(), n = new Vector3(), dp = new Vector3(), dn = new Vector3()

function aggiorna(a, inizio, fine, appendi = false) {
  if (!appendi) a.clearUpdateRanges()
  a.addUpdateRange(inizio * 3, (fine + 1 - inizio) * 3)
  a.needsUpdate = true
}

// L'attaccatura nascosta nel busto resta ferma; dal colmo della spalla in giù
// la manica segue il braccio. `t` corre lungo la stoffa, dalla spalla al polso.
const segueSpalla = (t, colmo) => Math.max(0, Math.min(1, t / colmo))

// La sagoma di riferimento resta identica per tutte le distanze. Solo
// la seconda superficie visibile da vicino ha bisogno dei pesi aggiuntivi.
export function manicaDestra(g, colmo = COLMO) {
  const z = g.userData.zone, uv = g.attributes.uv
  const destra = t => t >> 6 === officina.PARTE.imbottito && (t & 32)
  const inizio = z.findIndex(destra), fine = z.findLastIndex(destra)
  if (inizio < 0) return
  const pesi = new Float32Array(fine - inizio + 1), spalla = new Float32Array(pesi.length)
  const da = uv.getY(inizio), a = uv.getY(z.findIndex(t => destra(t) && (t & 31) > 4) - 1)
  for (let i = inizio; i <= fine; i++) {
    const t = (z[i] & 31) > 4 ? 1 : .92 * (uv.getY(i) - da) / (a - da)
    const k = Math.max(0, Math.min(1, (t - .33) / .34))
    pesi[i - inizio] = k * k * (3 - 2 * k)
    spalla[i - inizio] = segueSpalla(t, colmo)
  }
  const ditaDa = z.findIndex(t => destra(t) && (t & 31) >= 9 && (t & 31) <= 12)
  return { inizio, fine, pesi, spalla, ditaDa, base: g.attributes,
    posizioni: g.attributes.position.array.subarray(inizio * 3, (fine + 1) * 3),
    normali: g.attributes.normal.array.subarray(inizio * 3, (fine + 1) * 3) }
}

function ripristina({ inizio, fine, posizioni, normali }, attiva, appendi = false) {
  attiva.position.array.set(posizioni, inizio * 3)
  attiva.normal.array.set(normali, inizio * 3)
  aggiorna(attiva.position, inizio, fine, appendi)
  aggiorna(attiva.normal, inizio, fine, appendi)
}

export class PresaPaio {
  constructor(g) {
    // Il secondo braccio è il destro. Ogni anello della manica ha una
    // coordinata tessile costante lungo la circonferenza, compresa la cucitura.
    const z = g.userData.zone, uv = g.attributes.uv
    const ultimo = z.findLastIndex(t => t >> 6 === braccio)
    const fine = z.findLastIndex(t => t >> 6 === guanto)
    let inizio = ultimo
    while (inizio && z[inizio - 1] >> 6 === braccio) inizio--
    // A dettaglio 1 la sfera del pugno ha 4 anelli di 7 vertici: da lì si
    // misura il palmo. La manica può avere quanti anelli da 7 vuole, i pesi
    // vengono dalla stoffa. Se cambia il pugno, rimane la posa di camminata.
    const manica = ultimo + 1 - inizio
    if (fine - ultimo !== 63 || manica < 98 || manica % 7) return
    this.inizio = inizio
    this.fine = fine
    const pesi = this.pesi = new Float32Array(fine - inizio + 1), spalla = this.spalla = new Float32Array(pesi.length)
    const da = uv.getY(inizio), a = uv.getY(ultimo), colmo = (uv.getY(inizio + 1) - da) / (a - da)
    for (let i = inizio; i <= fine; i++) {
      const t = i > ultimo ? 1 : (uv.getY(i) - da) / (a - da)
      const k = Math.max(0, Math.min(1, (t - .33) / .34))
      pesi[i - inizio] = k * k * (3 - 2 * k)
      spalla[i - inizio] = segueSpalla(t, colmo)
    }
    this.base = g.attributes
    this.posizioni = g.attributes.position.array.subarray(inizio * 3, (fine + 1) * 3)
    this.normali = g.attributes.normal.array.subarray(inizio * 3, (fine + 1) * 3)
  }

  libera() {
    if (!this.attiva) return
    ripristina(this, this.attiva)
    if (this.manica) ripristina(this.manica, this.attiva, true)
    this.manica = null
    this.attiva = null
  }

  segui(o, sci, k, peso, spalla) {
    if (!this.pesi || !peso || k >= 1) return
    const { inizio, fine } = this
    this.attiva = o.geometry.attributes
    this.manica = o.geometry.userData.manica
    // Centri dell'attacco della manica e del guanto nella posa interpolata.
    // Il primo anello è nascosto nel busto, il secondo sta già 4 cm lungo
    // l'omero (maniche-sagome.js): la spalla è fra i due, vicino al secondo.
    o.getVertexPosition(inizio, attacco).lerp(o.getVertexPosition(inizio + 6, u), .5)
    o.getVertexPosition(inizio + 1, mira).lerp(o.getVertexPosition(inizio + 7, u), .5)
    attacco.lerp(mira, .7)
    o.getVertexPosition(fine - 27, mano).lerp(o.getVertexPosition(fine, u), .5)
    gomito.copy(mano).addScaledVector(u.sub(mano), -.302 / .062)

    // Avvicina il palmo alla faccia esterna del paio, tra gli attacchi.
    // Alla fine torna gradualmente alla presa già modellata sulla spalla.
    if (!k) o.updateMatrix()
    locale.copy(o.matrix).invert().multiply(sci)
    const t = Math.max(0, (k - .65) / .35)
    const w = t * t * (3 - 2 * t)
    mira.copy(IMPUGNATURA)
    if (w) {
      termine.copy(spalla).invert().multiply(o.matrix)
      mira.lerp(destro.copy(mano).applyMatrix4(termine), w)
    }
    mira.applyMatrix4(locale).lerp(mano, 1 - peso)
    polo.set(-.5, -1, .5).lerp(u.subVectors(gomito, attacco).normalize(), 1 - peso * (1 - w))
    const { mezzo, fine: pugno } = piega2(attacco, mira, attacco.distanceTo(gomito), gomito.distanceTo(mano), polo)
    { const g = o.pugno ??= { p: new Vector3() }; g.p.copy(pugno); g.peso = peso; g.quando = o.quandoPresa } // la figura della pista tiene il paio con la stessa mano: gente-impianti.js
    sopra.setFromUnitVectors(u.subVectors(gomito, attacco).normalize(), v.subVectors(mezzo, attacco).normalize())
    sotto.setFromUnitVectors(u.subVectors(mano, gomito).normalize(), v.subVectors(pugno, mezzo).normalize())

    // A mano chiusa l'asse della presa continua a seguire la lamina anche
    // se cambia il piano del gomito. Limite morbido al polso e nessun salto
    // fra i due versi di rotazione quando il paio è ancora verticale.
    lamina.setFromRotationMatrix(giro.extractRotation(locale)).multiply(daSpalla)
    // La pronazione può accompagnare la rotazione degli sci senza flettere
    // il polso. Proiettiamo la parte vettoriale del quaternione sul radio.
    asse.subVectors(mano, gomito).normalize()
    rotazione.copy(sotto).invert().multiply(lamina)
    const proiezione = rotazione.x * asse.x + rotazione.y * asse.y + rotazione.z * asse.z
    const ruota = 2 * rotazione.w * proiezione
    torsione.setFromAxisAngle(asse, ruota * peso)
    polso.multiplyQuaternions(sotto, torsione)
    const angolo = polso.angleTo(lamina)
    const segui = Math.max(0, Math.min(1, (Math.PI - angolo) / 1.1))
    polso.rotateTowards(lamina, .65 * peso * segui * segui * (3 - 2 * segui))
    // Le falangi scavalcano il fianco. Restano nel riferimento degli sci
    // dal contatto al rilascio, mentre il palmo asseconda la torsione.
    // Il riferimento fisso evita che il lato corto del giro si inverta
    // quando la mano e il paio sono ancora in avvicinamento.
    lamina.slerp(riposo, 1 - peso)
    // Sulla soglia il corpo recupera la statura intera prima del paio.
    // Le falangi seguono lo spessore corrente degli sci in spazio locale.
    this.scalaDita = 1 + peso * (u.setFromMatrixColumn(locale, 0).length() - 1)
    this.piega(o, this, pugno, false)
    if (this.manica) this.piega(o, this.manica, pugno, true)
  }

  piega(o, { inizio, fine, pesi, spalla, base, ditaDa = -1 }, pugno, appendi) {
    const { attributes, morphAttributes } = o.geometry
    // Come nello shader di Three, prima il passo, poi la rotazione dei
    // due segmenti. Si carica solo la differenza, così il passo non raddoppia.
    const influenze = o.morphTargetInfluences
    for (let i = inizio; i <= fine; i++) {
      dp.set(0, 0, 0); dn.set(0, 0, 0)
      for (let j = 0; j < influenze.length; j++) if (influenze[j]) {
        dp.addScaledVector(u.fromBufferAttribute(morphAttributes.position[j], i), influenze[j])
        dn.addScaledVector(u.fromBufferAttribute(morphAttributes.normal[j], i), influenze[j])
      }
      const piega = pesi[i - inizio]
      p.fromBufferAttribute(base.position, i).add(dp)
      const segue = spalla[i - inizio]
      u.subVectors(p, attacco).applyQuaternion(sopra).add(attacco)
      if (segue < 1) u.lerp(p, 1 - segue)
      v.subVectors(p, mano)
      const dita = appendi && piega === 1 ? Math.max(0, Math.min(1, (v.dot(asse) + .062) / .046)) : 0
      const falange = ditaDa >= 0 && i >= ditaDa
      if (falange) v.applyQuaternion(lamina).multiplyScalar(this.scalaDita)
      else if (dita) {
        ruotato.copy(v).applyQuaternion(polso)
        v.applyQuaternion(sotto).lerp(ruotato, dita)
      } else v.applyQuaternion(sotto)
      v.add(pugno)
      p.copy(u.lerp(v, piega)).sub(dp)
      n.fromBufferAttribute(base.normal, i).add(dn)
      u.copy(n).applyQuaternion(sopra)
      if (segue < 1) u.lerp(n, 1 - segue)
      v.copy(n).applyQuaternion(falange ? lamina : sotto)
      if (dita && !falange) v.lerp(ruotato.copy(n).applyQuaternion(polso), dita)
      n.copy(u.lerp(v, piega)).normalize().sub(dn)
      attributes.position.setXYZ(i, p.x, p.y, p.z)
      attributes.normal.setXYZ(i, n.x, n.y, n.z)
    }
    aggiorna(attributes.position, inizio, fine, appendi)
    aggiorna(attributes.normal, inizio, fine, appendi)
  }
}
