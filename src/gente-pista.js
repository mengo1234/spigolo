// Gli altri sciatori: seguono le piste ognuno al suo livello, ti schivano se possono, e se li centri cadono e protestano.
// Ogni tanto si fermano sul bordo, dove spiana: a chiacchierare, a riprendere fiato, a sistemarsi lo scarpone, il principiante
// seduto nella neve. Mai sul ripido e mai in mezzo alla pista. C'è anche la scuola sci, in fila dietro il maestro.
import { vivo } from './vivo.js'
import { qualita } from './qualita.js'
import * as THREE from 'three'
import { folla, CADUTA_ALTRI, FERMO } from './folla.js'
import { CorpiPista } from './corpi-pista.js'
import { Cervello, CARATTERI, carattereDi } from './cervello.js'

const PROTESTE = ['Ehi! Ma guarda dove vai!', 'Sei matto?! Vai piano!', 'Ero davanti io: la precedenza è mia!', 'Ma dai, il mio ginocchio!', 'La pista è larga, eh!', 'Al rifugio offri tu, capito?']
const PROTESTE_BIMBI = ['Maestrooo!', 'Uffa, mi ero quasi alzato!', 'Lo dico alla mamma!']
const BATTUTE = ['Ancora una e poi rifugio!', 'Ho le gambe di legno…', 'Ma l’hai visto quello?', 'Che neve oggi!', 'Aspettiamo gli altri', 'Dov’è la Manuela?', 'Io da qui non scendo più', 'Foto! Foto!']
const BATTUTE_SEDUTO = ['Resto qui, grazie', 'Chi ha messo la neve per terra?', 'Cinque minuti e riparto', 'Non ridete!']
const SCUOLA = ['Pizza! Pizza!', 'Tutti dietro di me!', 'Spazzaneve, bravi!', 'Curvaaa… così!']
const liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const verso = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
const fra = (a, b) => a + Math.random() * (b - a)
const uno = (l) => l[Math.random() * l.length | 0]
const SU = new THREE.Vector3(0, 1, 0), NORMALE = new THREE.Vector3(), QA = new THREE.Quaternion(), QB = new THREE.Quaternion()
const PIU_RIPIDO = Math.tan(9.5 * Math.PI / 180), PIU_RIPIDO_INTORNO = Math.tan(11 * Math.PI / 180)
const DA_FERMI = 12, BAMBINI = 4 // posti in più per i gruppi fermi, e gli allievi della scuola
// i bersagli fra le mosse di chi scia (vedi mosseSci in folla.js)
const M = { destra: 0, sinistra: 1, uovo: 2, protesta: 9, puntaS: 11, puntaD: 12, plow: 13, condD: 14, condS: 15, alto: 16, busD: 17, busS: 18, plowD: 19, plowS: 20, frenaD: 21, frenaS: 22 }
/** Le cadute degli altri: [secondi, mossa] di folla.js, quanti giri su se stesso, ruzzoloni, quanto scivola lontano e per quanto. */
const CADUTE = {
  mulinello: { passi: CADUTA_ALTRI.map((t, i) => [t, 3 + i]), giri: 1, via: 1, dura: 1 },
  faccia: { passi: [[0.34, 23], [0.9, 24], [1.75, 25], [2.55, 8]], giri: 0, via: 0.6, dura: 0.75 },
  schiena: { passi: [[0.34, 26], [0.85, 27], [1.7, 6], [2.05, 7], [2.55, 8]], giri: 0.5, via: 1.7, dura: 1.5 },
  rotola: { passi: CADUTA_ALTRI.map((t, i) => [t, 3 + i]), giri: 0.25, rotoli: 1, via: 1.25, dura: 1.2 },
  trottola: { passi: [[0.3, 26], [0.8, 27], [1.7, 6], [2.05, 7], [2.55, 8]], giri: 1.5, via: 1.4, dura: 1.4 },
}
let ultime = [] // le cadute appena viste: la prossima sarà un'altra
const QUANTE_FERMO = Object.keys(FERMO).length

export function fumetto(testo) {
  const c = document.createElement('canvas'); c.width = 640; c.height = 130; const x = c.getContext('2d')
  x.font = '700 46px "Barlow Condensed", sans-serif'; const w = Math.min(616, x.measureText(testo).width + 56), a = (640 - w) / 2
  x.fillStyle = '#fff'; x.strokeStyle = '#10233c'; x.lineWidth = 5; x.beginPath(); x.roundRect(a, 6, w, 84, 26); x.fill(); x.stroke()
  x.beginPath(); x.moveTo(306, 87); x.lineTo(320, 122); x.lineTo(346, 87); x.fill(); x.stroke(); x.fillRect(309, 80, 34, 9)
  x.fillStyle = '#10233c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(testo, 320, 50, 590)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false, depthTest: true, sizeAttenuation: false })); s.scale.set(0.42, 0.085, 1); s.renderOrder = 9
  return s
}
const FUMETTI = new Map() // le frasi sono poche: una texture per frase, per sempre
/** Un fumetto sopra la testa di n, per `secondi`. */
export function dice(n, testo, secondi = 3, alto = 2.35) {
  let f = FUMETTI.get(testo); if (!f) FUMETTI.set(testo, (f = fumetto(testo)))
  if (!n.fum) { n.fum = new THREE.Sprite(f.material); n.fum.scale.copy(f.scale); n.fum.renderOrder = 9; n.g.add(n.fum) }
  n.fum.material = f.material; n.fum.position.y = alto; n.fum.visible = true; n.parla = secondi
  vivo.manda('fumetto', { n, testo })
}

M.protestaB = 10 // l'altro braccio alzato
export class AltriSciatori {
  /** percorsi: [{ p: s => [x, z], lunga, w }] in discesa.
   *  soste (solo nel mondo aperto): { vicina(x, z), libero(x, z), evita: [[x, z, r]] } — dove ci si può fermare. */
  constructor({ scena, altezza, percorsi, quanti = 12, soste = null, persone = undefined, scie = () => null }) {
    Object.assign(this, { scena, altezza, percorsi, quanti, soste, scie, lista: [], posti: [], gruppi: [], pronti: false, t: 0, attesaGruppi: 0 })
    this.campioni = []; this.corpi = new CorpiPista({ persone }) // da vicino la gente ha un corpo vero
    this.mente = new Cervello(this, dice) // chi vede, chi sente, chi decide: src/cervello.js
    percorsi.forEach((q, i) => { for (let s = 0; s < q.lunga - 20; s += 14) { const [x, z] = q.p(s); this.campioni.push([x, z, i, s]) } })
    folla().then((F) => F.muoviti().then(async () => {
      if (this.chiusa) return
      this.F = F; this.crea(); this.pronti = true // chi scia compare subito; chi si ferma appena sono pronte le sue mosse
      if (!soste) return
      await F.fermati()
      if (this.chiusa) return
      this.cercaPosti(); this.fermiPronti = true
    })).catch((e) => console.warn('[sciatori]', e))
  }

  pendenza(x, z, e = 2) { return Math.hypot(this.altezza(x + e, z) - this.altezza(x - e, z), this.altezza(x, z + e) - this.altezza(x, z - e)) / (2 * e) }

  /** I posti dove aspettare: appena dentro il bordo, in piano (anche poco prima e poco dopo), lontani dagli ostacoli. */
  cercaPosti() {
    const { vicina, libero = () => true, evita = [] } = this.soste
    this.percorsi.forEach((q, i) => {
      for (let s = 24; s < q.lunga - 40; s += 9) {
        const [x0, z0] = q.p(s), [x1, z1] = q.p(s + 3), L = Math.hypot(x1 - x0, z1 - z0) || 1, tx = (x1 - x0) / L, tz = (z1 - z0) / L
        for (const lato of [-1, 1]) {
          const lat = lato * (q.w / 2 - 1.4), x = x0 + tz * lat, z = z0 - tx * lat
          if (this.posti.some((o) => Math.abs(o.x - x) < 26 && Math.abs(o.z - z) < 26)) continue
          const m = vicina(x, z).margine
          if (m < 0.2 || m > 3.5) continue // dentro un'altra pista, o fuori
          if ([-2.5, 0, 2.5].some((d) => this.pendenza(x + tx * d, z + tz * d) > PIU_RIPIDO) || !libero(x, z) || evita.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) continue
          let ripido = 0
          for (const d of [-9, -4, 4, 9]) { const px = x + tx * d, pz = z + tz * d; ripido += this.pendenza(px, pz) / 4 }
          if (ripido > PIU_RIPIDO_INTORNO) continue
          this.posti.push({ x, z, q: i, s, lato, lat, tx, tz, preso: null })
        }
      }
    })
  }

  crea() {
    const totale = this.quanti + (this.soste ? DA_FERMI + 1 + BAMBINI : 0)
    for (let i = 0; i < totale; i++) {
      const scolaro = i > this.quanti + DA_FERMI, corpo = scolaro ? 6 : undefined
      const g = new THREE.Group(), tronco = new THREE.Group()
      // una maglia sola (con sci e bastoni, o la tavola) che si muove fra le pose; più è lontano, più è leggera
      const maglie = [0, 1, 2].map((livello) => { const o = new THREE.Mesh(...this.F.figura(i, livello, corpo)); o.castShadow = true; o.userData.condivisa = true; return o })
      const lod = new THREE.LOD(); maglie.forEach((o, k) => lod.addLevel(o, [0, 16, 60][k])); tronco.add(lod)
      g.add(tronco); g.visible = false; this.scena.add(g)
      const C = this.F.corporatura(i, corpo)
      this.lista.push({
        g, corpo: tronco, maglie, i, taglia: corpo, forma: 'scia', tavola: !!C.tavola, bimbo: !!C.bimbo,
        ruolo: i < this.quanti ? 'scia' : i < this.quanti + DA_FERMI ? 'gruppo' : i === this.quanti + DA_FERMI ? 'maestro' : 'allievo',
        stato: 'scia', vivo: false, giu: 0, q: null, pesi: new Float32Array(QUANTE_FERMO), t: 0, ritmo: 0.78 + ((i * 0.618) % 1) * 0.5,
      })
    }
    this.allievi = this.lista.filter((n) => n.ruolo === 'allievo')
    this.corpi.scalda(this.lista.map((n) => [n.i, this.F.corporatura(n.i, n.taglia)])).catch((e) => console.warn('[corpi in pista]', e))
  }

  /** La maglia di chi scia o quella di chi è fermo: stessa persona, mosse diverse. */
  vestiForma(n, forma) {
    if (n.forma === forma) return
    n.forma = forma; if (n.corpo.rotation.z) { n.corpo.rotation.z = 0; n.corpo.position.set(0, 0, 0) } // interrotto a metà di un ruzzolone
    n.maglie.forEach((o, k) => { o.geometry = this.F.figura(n.i, k, n.taglia, this.forme?.[forma] ?? forma === 'ferma')[0]; o.updateMorphTargets() })
  }

  pesi(n, w) { for (const o of [n.maglie[1], n.maglie[2]]) o.morphTargetInfluences.splice(0, w.length, ...w) }

  /** La posa di chi scia: in curva (`curva` + a destra), caduto (`giu` secondi) o in piedi che protesta.
   *  `punta` (−1 sinistra, +1 destra) pianta il bastone; `plow` = spazzaneve; `uovo` = raccolto. `altro` aggiunge i fondamentali
   *  in più, per nome come in M (conduzione, distensione, busto, frenata). */
  muovi(n, curva, punta = 0, plow = 0, uovo = n.basso ?? 0, altro = null) {
    const w = n.maglie[0].morphTargetInfluences, F = CADUTA_ALTRI.length; w.fill(0)
    const t = n.giu
    if (!t) {
      w[M.destra] = Math.max(0, curva); w[M.sinistra] = Math.max(0, -curva); w[M.uovo] = uovo * Math.max(0, 1 - Math.abs(curva)); w[M.puntaS] = Math.max(0, -punta); w[M.puntaD] = Math.max(0, punta)
      w[M.plow] = plow
      if (altro) for (const k in altro) w[M[k]] = altro[k]
    } else if (t < CADUTA_ALTRI[F - 1]) { // fra un fotogramma e l'altro della caduta
      const L = (n.cade ?? CADUTE.mulinello).passi; let i = 0; while (i < L.length - 1 && t > L[i][0]) i++
      const da = i ? L[i - 1][0] : 0, u = liscio(0, 1, (t - da) / (L[i][0] - da)); w[L[i][1]] = u; if (i) w[L[i - 1][1]] = 1 - u
    } else { // in piedi, scuote il bastone
      const su = liscio(2.55, 2.95, t), torna = liscio(7.9, 8.5, t), agita = 0.5 + 0.5 * Math.sin(t * 9), k = su * (1 - torna)
      w[2 + F] = (1 - su); w[M.protesta] = k * (1 - agita); w[M.protesta + 1] = k * agita
    }
    this.pesi(n, w)
  }

  /** Le mosse di chi è fermo: i pesi vanno morbidi verso quello che sta facendo. Ognuno ha il suo ritmo: nessuno è la copia di un altro. */
  muoviFermo(n, dt) {
    const T = n.pesi, t = this.t * n.ritmo + n.i * 7.3, F = FERMO, v = new Array(QUANTE_FERMO).fill(0)
    const batte = (per, parte) => ((t / per) % 1 < parte ? 1 : 0)
    if (n.stato === 'parte') {
      if (n.t < 1.1) v[n.lato > 0 ? F.destra : F.sinistra] = 1 // prima di partire si guarda a monte
      else { const via = liscio(1.55, 2.05, n.t); v[F.spinta] = (0.65 + 0.35 * Math.sin((n.t - 1.1) * 9)) * (1 - via); v[F.via] = via }
    } else if (n.fai === 'chiacchiera') {
      if (batte(7.5, 0.45)) { const a = 0.5 + 0.5 * Math.sin(t * 2.3); v[F.parla] = a; v[F.indica] = (1 - a) * 0.8 } else { v[F.appoggiato] = 0.18 + 0.14 * Math.sin(t * 0.7); v[n.testa > 0 ? F.sinistra : F.destra] = 0.45 + 0.25 * Math.sin(t * 1.1) }
      if (batte(17, 0.06)) { v.fill(0); v[F.saluta] = 0.85 + 0.15 * Math.sin(t * 9) }
    } else if (n.fai === 'guarda') {
      const a = Math.sin(t * 0.45); v[F.sinistra] = liscio(0.3, 0.9, a); v[F.destra] = liscio(0.3, 0.9, -a); v[F.appoggiato] = 0.1 + 0.07 * Math.sin(t * 1.4)
    } else if (n.fai === 'riposa') { // il fiatone sui bastoni, poi ci si tira su e si guarda giù
      if (batte(9, 0.62)) v[F.appoggiato] = 0.82 + 0.14 * Math.sin(t * 2.6)
      else v[n.testa > 0 ? F.sinistra : F.destra] = liscio(-0.2, 0.8, Math.sin(t * 0.9)) * 0.9
    }
    else if (n.fai === 'allaccia') { if (batte(11, 0.62)) { v[F.allaccia] = 0.94 + 0.06 * Math.sin(t * 7) } else v[F.parla] = 0.15 } else if (n.fai === 'seduto') { v[F.seduto] = 0.93 + 0.07 * Math.sin(t * 1.7); v[F.saluta] = batte(13, 0.1) * 0.18 }
    if (n.stato === 'fermo' && n.fai !== 'seduto' && n.fai !== 'allaccia') { // il peso va da una gamba all'altra, e il fiato
      const p = Math.sin(t * 0.53), q = 1 - v.reduce((a, b) => a + b, 0) * 0.5
      v[F.pesoS] = liscio(0.15, 0.85, p) * 0.75 * q; v[F.pesoD] = liscio(0.15, 0.85, -p) * 0.75 * q; v[F.appoggiato] += 0.035 * Math.sin(t * 1.9)
    }
    const k = Math.min(1, dt * 5), w = n.maglie[0].morphTargetInfluences
    for (let i = 1; i < QUANTE_FERMO; i++) w[i - 1] = T[i] += (v[i] - T[i]) * k
    this.pesi(n, w)
  }

  /** Un punto della pista davanti (o dietro) a te, fra `min` e `max` metri, per farci nascere qualcuno. */
  punto(d, rotta, min, max) {
    const fx = Math.sin(rotta), fz = -Math.cos(rotta), buoni = []
    for (const c of this.campioni) { const dx = c[0] - d.x, dz = c[1] - d.z, l = Math.hypot(dx, dz); if (l < min || l > max) continue; if (min > 40 && dx * fx + dz * fz < 0 && l < 110) continue; buoni.push(c) }
    if (!buoni.length) return null
    const davanti = buoni.filter((c) => (c[0] - d.x) * fx + (c[1] - d.z) * fz > 0), scelta = davanti.length && Math.random() < 0.8 ? davanti : buoni
    return scelta[Math.random() * scelta.length | 0]
  }

  /** Mette uno sciatore in un punto non troppo vicino, meglio se davanti a te. */
  semina(n, d, rotta, primo) {
    const c = this.punto(d, rotta, primo ? 18 : 55, 230)
    if (!c || this.chiusa?.(c[0], c[1])) return false // la pista della gara è chiusa
    const [x, z, q, s] = c
    if (this.lista.some((o) => o.vivo && Math.hypot(o.x - x, o.z - z) < 7)) return false
    const P = this.percorsi[q]
    this.libera(n); this.parte(n, q, s, this.livello(n))
    Object.assign(n, { x, z, blend: 0, scarto: 0, vc: n.v })
    return true
  }

  livello(n) {
    if (n.ruolo === 'maestro') return 1
    return CARATTERI[carattereDi(n)].liv // ognuno scia sempre come sa
  }

  /** Il carattere di chi scia: velocità, ampiezza e ritmo delle curve. */
  parte(n, q, s, liv) {
    const P = this.percorsi[q]
    this.vestiForma(n, 'scia'); n.azione = null
    const v = liv === 0 ? fra(2.6, 4) : liv === 1 ? fra(5, 7.8) : fra(8.6, 11.8)
    const amp = P.w * (liv === 0 ? fra(0.2, 0.3) : liv === 1 ? fra(0.13, 0.23) : fra(0.09, 0.17))
    const onda = liv === 0 ? fra(34, 48) : liv === 1 ? fra(24, 36) : fra(20, 30)
    Object.assign(n, { vivo: true, stato: 'scia', fermo: false, q: P, qi: q, s, liv, v, amp, onda, fase: Math.random() * 6.28, giu: 0, protesta: 0, t: 0, visto: null, basso: liv === 2 ? 0.55 : liv === 1 && n.i % 3 === 0 ? 0.3 : 0 })
    const C = CARATTERI[carattereDi(n)]; this.mente.sveglia(n); if (C.liv === liv) Object.assign(n, { v: fra(...C.v), amp: Math.min(P.w * 0.32, amp * C.ampia), onda: onda * C.corta, basso: n.tipo === 'velocista' ? 0.95 : n.basso })
    if (n.ruolo === 'maestro') Object.assign(n, { v: 3.3, amp: P.w * 0.24, onda: 34, basso: 0 })
    n.di = n.v
    n.corpo.scale.x = 1; if (n.fum) n.fum.visible = false
  }

  libera(n) { if (n.posto?.preso === n) n.posto.preso = null; n.posto = null; n.gruppo = null } // il posto di un gruppo lo libera il gruppo
  spegni(n) { n.azione = null; this.corpi.svesti(n); this.libera(n); n.vivo = false; n.g.visible = false; n.giu = 0; n.corpo.rotation.z = 0 }

  /** Dove sta, di traverso alla pista, chi è arrivato a `s`. */
  lat(n, s) {
    const onda = n.amp * Math.sin(s * 6.283 / n.onda + n.fase) + n.scarto
    return n.blend > 0 ? onda + (n.latoPosto - onda) * n.blend : onda
  }
  dove(n, s) {
    const [ax, az] = n.q.p(s), [bx, bz] = n.q.p(s + 2), L = Math.hypot(bx - ax, bz - az) || 1, tx = (bx - ax) / L, tz = (bz - az) / L, l = this.lat(n, s)
    return [ax + tz * l, az - tx * l, tx, tz]
  }

  /** Appoggiato al terreno, girato di `yaw`: sci sulla neve anche di traverso al pendio. */
  posa(n, x, z, yaw, su = 0.035) {
    const y = this.altezza(x, z)
    n.g.position.set(x, y + su, z) // un filo sopra: la neve disegnata è a quadretti e coprirebbe gli sci
    NORMALE.set(this.altezza(x - 0.8, z) - this.altezza(x + 0.8, z), 1.6, this.altezza(x, z - 0.8) - this.altezza(x, z + 0.8)).normalize()
    n.g.quaternion.copy(QA.setFromUnitVectors(SU, NORMALE).multiply(QB.setFromAxisAngle(SU, yaw)))
    n.corpo.rotation.set(0, 0, 0)
    n.x = x; n.z = z; n.y = y; n.yaw = yaw
  }

  // ───────── I gruppi fermi
  /** Un gruppetto già fermo in un posto libero, lontano abbastanza da non comparirti sotto il naso. */
  nuovoGruppo(d, primo) {
    const fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta)
    const buoni = this.posti.filter((p) => { if (p.preso) return false; const dx = p.x - d.x, dz = p.z - d.z, l = Math.hypot(dx, dz); return l > (primo ? 22 : 80) && l < 230 && (primo || dx * fx + dz * fz > 0 || l > 130) })
    if (!buoni.length) return
    const davanti = buoni.filter((p) => (p.x - d.x) * fx + (p.z - d.z) * fz > 0)
    const posto = uno(davanti.length && Math.random() < 0.85 ? davanti : buoni)
    if (this.gruppi.some((g) => Math.hypot(g.posto.x - posto.x, g.posto.z - posto.z) < 40)) return
    const caso = Math.random(), tipo = caso < 0.5 ? 'chiacchiere' : caso < 0.72 ? 'principiante' : 'solo'
    const quanti = tipo === 'chiacchiere' ? 2 + (Math.random() * 3 | 0) : tipo === 'principiante' ? 2 : 1
    const liberi = this.lista.filter((n) => n.ruolo === 'gruppo' && !n.vivo)
    if (liberi.length < quanti) return
    const gruppo = { posto, membri: [], scade: this.t + fra(22, 70) }
    posto.preso = gruppo
    for (let k = 0; k < quanti; k++) {
      const n = liberi.splice(Math.random() * liberi.length | 0, 1)[0], liv = tipo === 'principiante' && k === 0 ? 0 : this.livello(n)
      this.parte(n, posto.q, posto.s, liv)
      // in fila lungo il bordo, un po' sfalsati, voltati verso la pista e verso i compagni
      const lungo = (k - (quanti - 1) / 2) * 1.25 + fra(-0.15, 0.15), dentro = fra(-0.5, 0.35) - (k % 2) * 0.45
      const x = posto.x + posto.tx * lungo - posto.tz * posto.lato * dentro, z = posto.z + posto.tz * lungo + posto.tx * posto.lato * dentro
      const alCentro = Math.atan2(-posto.tz * posto.lato, posto.tx * posto.lato), aValle = Math.atan2(posto.tx, posto.tz)
      const vicini = Math.sign((quanti - 1) / 2 - k) // +1 = i compagni sono più a valle
      const yaw = n.tavola ? aValle + fra(-0.4, 0.4) : alCentro + verso(alCentro, aValle) * vicini * 0.32 + fra(-0.3, 0.3)
      const fai = tipo === 'principiante' ? (k === 0 ? 'seduto' : 'chiacchiera') : tipo === 'solo' ? uno(['guarda', 'riposa', 'allaccia']) : k && Math.random() < 0.2 ? uno(['riposa', 'guarda']) : 'chiacchiera'
      this.fermati(n, x, z, yaw, fai)
      Object.assign(n, { gruppo, posto, blend: 1, latoPosto: posto.lat, scarto: 0, lato: posto.lato, testa: (vicini || 1) * posto.lato })
      gruppo.membri.push(n)
    }
    this.gruppi.push(gruppo)
  }

  fermati(n, x, z, yaw, fai, frena = 0) {
    this.vestiForma(n, 'ferma')
    Object.assign(n, { stato: 'fermo', fai, vc: 0, vero: 0, fermo: true, t: 0 })
    n.pesi.fill(0); this.posa(n, x, z, yaw, n.tavola ? 0.065 : 0.035)
    if (frena) { n.pesi[frena] = 1; this.muoviFermo(n, 0.02) } // dalla frenata ci si raddrizza, senza scatti
    else { if (fai === 'seduto') n.pesi[FERMO.seduto] = 1; this.muoviFermo(n, 1) }
  }

  turni(dt, d) {
    if (!this.fermiPronti) return
    for (let i = this.gruppi.length - 1; i >= 0; i--) {
      const g = this.gruppi[i]
      g.membri = g.membri.filter((n) => n.gruppo === g && n.vivo)
      if (!g.membri.length) { if (g.posto.preso === g) g.posto.preso = null; this.gruppi.splice(i, 1); continue }
      if (Math.hypot(g.posto.x - d.x, g.posto.z - d.z) > 280) { for (const n of g.membri) this.spegni(n); continue }
      if (this.t > g.scade) g.membri.forEach((n, k) => { if (n.stato === 'fermo' && !n.giu && this.t > g.scade + k * fra(1.2, 2.4)) this.riparti(n) })
    }
    if ((this.attesaGruppi -= dt) < 0) {
      this.attesaGruppi = 1.5
      const vicini = this.gruppi.filter((g) => Math.hypot(g.posto.x - d.x, g.posto.z - d.z) < 230).length
      if (vicini < 3) this.nuovoGruppo(d, !this.hoGruppi)
      if (this.gruppi.length) this.hoGruppi = true
    }
  }

  riparti(n) { n.stato = 'parte'; n.t = 0; if (n.fum) n.fum.visible = false }

  // ───────── La scuola sci
  scuola(d, primo) {
    const m = this.lista.find((n) => n.ruolo === 'maestro')
    if (!m || m.vivo || !this.semina(m, d, d.rotta, primo)) return
    this.hoScuola = true
    this.allievi.forEach((n, k) => { this.parte(n, m.qi, Math.max(0, m.s - 3.2 * (k + 1)), 0); Object.assign(n, { capo: m, dietro: 3.2 * (k + 1), blend: 0, scarto: 0, vc: m.v, x: m.x, z: m.z }) })
  }

  /** d: { x, z, y, rotta, a } dove sei. Restituisce lo sciatore centrato in questo istante, se c'è. */
  passo(dt, d) {
    if (!this.pronti) return null
    let colpito = null; const primo = !this.nati
    this.t += dt; this.mente.passo(dt)
    this.turni(dt, d)
    if (this.fermiPronti) this.scuola(d, !this.hoScuola)
    for (const n of this.lista) {
      if (!n.vivo) { if (n.ruolo === 'scia' && this.semina(n, d, d.rotta, primo)) this.nati = true; else { n.g.visible = false; continue } }
      const dist = Math.hypot(d.x - n.x, d.z - n.z)
      if (n.parla > 0 && (n.parla -= dt) <= 0 && n.fum) n.fum.visible = false
      if (n.azione) this.azione(n, dt, d, dist) // spaventati e colpiti: src/panico.js
      else if (n.giu) this.caduto(n, dt, d)
      else if (n.stato === 'fermo' || n.stato === 'parte') this.sta(n, dt, d, dist)
      else this.scia(n, dt, d, dist)
      if (!n.vivo) continue
      n.g.visible = dist < 260 * qualita.ora.gente; if (n.alto && !n.giu) n.g.position.y += n.alto
      // l'ombra solo a chi è vicino: lontano non si vede e costa
      const ombra = dist < 45
      if (n.ombra !== ombra) { n.ombra = ombra; for (const o of n.maglie) o.castShadow = ombra }
      this.scie()?.segna(n, dt, n.x, n.z, n.yaw, { curva: n.giu ? 0 : n.curva, frena: n.giu ? 0.7 : n.stato === 'fermo' ? 0 : n.frenata, plow: n.giu ? 0 : n.plow, tavola: n.tavola, taglia: n.bimbo ? 0.7 : 1, dist, aria: !n.g.visible || n.alto > 0 }) // la sua scia nella neve
      this.corpi.veste(n, n.stoffa ??= this.F.corporatura(n.i, n.taglia), dist, dt)
      if (!n.giu && !n.tregua && dist < (n.fai === 'seduto' && n.stato === 'fermo' ? 1.15 : 1.45) && Math.abs((d.y ?? n.y) - n.y) < 1.7) colpito = n // anche in volo: dall'altezza dipende dove lo si prende (scontro-conti.js)
    }
    this.corpi.fine(); return colpito
  }

  /** Fermo a bordo pista: qualche parola, e al momento giusto si riparte. */
  sta(n, dt, d, dist) {
    n.tregua = Math.max(0, (n.tregua ?? 0) - dt); n.t += dt
    if (dist > 290) { if (n.ruolo === 'scia') this.spegni(n); return }
    if (n.stato === 'parte') {
      const aValle = Math.atan2(n.posto?.tx ?? 0, n.posto?.tz ?? 1)
      if (n.t > 1.1) this.posa(n, n.x, n.z, n.yaw + verso(n.yaw, aValle) * Math.min(1, dt * 3.5), n.tavola ? 0.065 : 0.035)
      if (n.t > 2.1) { // si va: dal bordo si rientra piano sulla linea delle curve
        const posto = n.posto, s = posto?.s ?? n.s, x = n.x, z = n.z
        this.libera(n); this.parte(n, n.qi, s, n.liv)
        const [ax, az] = n.q.p(s), [bx, bz] = n.q.p(s + 2), L = Math.hypot(bx - ax, bz - az) || 1
        Object.assign(n, { blend: 1, latoPosto: (x - ax) * (bz - az) / L - (z - az) * (bx - ax) / L, scarto: 0, vc: 1, x, z, lasciato: posto })
        return
      }
    } else {
      if (dist < 24 && !(n.parla > 0) && Math.random() < dt * (n.fai === 'seduto' ? 0.16 : 0.045)) dice(n, uno(n.fai === 'seduto' ? BATTUTE_SEDUTO : BATTUTE), 2.6, n.fai === 'seduto' ? 1.5 : 2.3)
      if (!n.gruppo && n.t > n.quanto) this.riparti(n)
    }
    if (dist < 150) this.muoviFermo(n, dt)
  }

  scia(n, dt, d, dist) {
    const P = n.q, [ax, az, tx, tz] = this.dove(n, n.s)
    let x = ax, z = az
    const dx = d.x - x, dz = d.z - z
    const su = (this.altezza(x + tx, z + tz) - this.altezza(x - tx, z - tz)) / 2, discesa = Math.max(0, -su)
    let cede = n.v * (n.liv === 0 ? 1 : 0.8 + Math.min(0.45, discesa * 1.5)), plow = n.liv === 0 ? 1 : 0, meta = 0
    if (n.blend > 0 && n.stato === 'scia') n.blend = Math.max(0, n.blend - dt * Math.max(0.12, n.vc / 26))

    // ogni tanto si decide di aspettare: un posto libero, in piano, più avanti sul proprio bordo
    if (this.soste && n.ruolo !== 'maestro' && n.ruolo !== 'allievo') {
      if (n.stato === 'scia') {
        const p = this.posti.find((p) => p.q === n.qi && !p.preso && p.s - n.s > 22 && p.s - n.s < 40)
        if (p && n.visto !== p) {
          n.visto = p
          if (p !== n.lasciato && Math.random() < [0.4, 0.22, 0.1][n.liv] && this.lista.filter((o) => o.vivo && !o.gruppo && o.posto).length < 4) { n.stato = 'arriva'; n.posto = p; p.preso = n; n.latoPosto = p.lat; n.scarto = 0; n.da = n.s }
        }
      }
      if (n.stato === 'arriva' || n.stato === 'frena') {
        const manca = n.posto.s - n.s
        n.blend = Math.max(n.blend, liscio(0, 1, (n.s - n.da) / Math.max(1, n.posto.s - n.da - 3)))
        cede = Math.min(cede, Math.max(0.9, Math.sqrt(Math.max(0, manca - 0.5) * 4.6)))
        if (n.liv === 0) plow = 1
        if (n.stato === 'arriva' && manca < 4.5) { n.stato = 'frena'; n.t = 0 }
        if (n.stato === 'frena') { n.t += dt; meta = liscio(0, 0.8, n.t) }
        if (n.stato === 'frena' && (manca < 0.6 || n.t > 1.6)) { // fermo: ci si gira verso la pista
          const p = n.posto, yaw = n.tavola ? Math.atan2(p.tx, p.tz) : Math.atan2(-p.tz * p.lato, p.tx * p.lato)
          this.fermati(n, x, z, yaw, Math.random() < (n.tavola ? 0.65 : n.liv === 0 ? 0.45 : 0) ? 'seduto' : uno(['guarda', 'riposa', 'riposa', 'allaccia']), p.lato > 0 ? FERMO.frenaD : FERMO.frenaS)
          n.lato = p.lato; n.quanto = fra(7, 26)
          return
        }
      }
    }
    // la scuola: gli allievi stanno nella scia del maestro, ognuno al suo posto in fila
    if (n.ruolo === 'allievo') {
      const m = n.capo
      if (!m.vivo) return this.spegni(n)
      Object.assign(n, { amp: m.amp, onda: m.onda, fase: m.fase + 0.22 * Math.sin(n.i * 2.3 + this.t * 0.4) })
      cede = m.giu ? 0 : Math.max(0, Math.min(5, m.vc + (m.s - n.dietro - n.s) * 0.8))
    }
    // ognuno guarda, prevede e decide a modo suo: si scansa, frena, sorpassa, saluta, o si impappina
    n.x = x; n.z = z; n.yaw ??= Math.atan2(tx, tz); const T = this.mente.pensa(n, dt, d, dist, tx, tz, this.lat(n, n.s), cede)
    if (!T) return // è caduto da solo
    cede = T.cede; plow = Math.max(plow, T.plow)
    if (n.di !== n.v) { n.di = n.v; n.vc = n.v } // chi gli cambia il passo da fuori (le prove delle palle di neve) lo vede subito
    n.vc += (cede - n.vc) * Math.min(1, dt * (cede < n.vc ? 2.4 : 0.9))
    n.s += n.vc * dt
    n.vero = n.vc
    const [bx, bz] = this.dove(n, n.s + 1.2)
    let yaw = Math.atan2(bx - x, bz - z) + T.devia + n.gira
    if (n.daYaw != null) { n.resto = verso(yaw, n.daYaw); n.daYaw = null }
    if (n.resto) { yaw += n.resto; n.resto *= 1 - Math.min(1, dt * 2.5); if (Math.abs(n.resto) < 0.01) n.resto = 0 }
    // la curva va con la curvatura della traiettoria (il seno): piena all'apice, piatta al cambio di spigolo
    const fase = n.s * 6.283 / n.onda + n.fase, forza = Math.min(1, n.amp * 6.283 / n.onda * n.v * [0.16, 0.2, 0.24][n.liv]) * (1 - n.blend * 0.8)
    const curva = Math.max(-1.1, Math.min(1.1, Math.sin(fase) * forza * Math.min(1, n.vc / 3) + T.curva))
    if (meta && n.liv > 0 && !n.tavola) { // l'arresto: sci di traverso, lamine nella neve, piegati indietro
      const p = n.posto, alCentro = Math.atan2(-p.tz * p.lato, p.tx * p.lato)
      yaw += verso(yaw, alCentro) * meta * 0.92
    }
    n.tregua = Math.max(0, (n.tregua ?? 0) - dt)
    this.posa(n, x, z, yaw, 0.03)
    n.curva = curva * (1 - meta); n.frenata = meta; n.plow = plow
    if (dist < 140) {
      const resta = 1 - meta, altro = {}
      let c = curva, punta = 0, uovo = n.basso * (n.liv === 2 ? liscio(0.3, 0.12, discesa) : 1)
      if (n.tavola) { // la tavola: punte a destra, talloni a sinistra, si distende nel cambio
        c = curva * resta; if (n.liv === 2) { altro.condD = Math.max(0, c); altro.condS = Math.max(0, -c); c = 0 }
        altro.alto = (1 - Math.abs(curva)) ** 2 * 0.6 * resta
      } else if (n.liv === 0) { // il principiante: a spazzaneve, col peso su uno sci per volta
        c = 0; altro.plowD = Math.max(0, curva) * resta; altro.plowS = Math.max(0, -curva) * resta; plow = Math.max(0, plow - Math.abs(curva) * resta)
      } else {
        c = curva * resta
        if (n.liv === 2) { altro.condD = Math.max(0, c); altro.condS = Math.max(0, -c); c = 0 }
        altro.alto = (1 - Math.abs(curva) / Math.max(0.3, forza)) ** 2 * (n.liv === 2 ? 0.45 : 0.75) * resta * forza
        // le spalle restano a valle mentre gli sci girano
        const devia = verso(Math.atan2(tx, tz), yaw), busto = Math.max(-1, Math.min(1, devia / 0.6)) * (n.liv === 2 ? 0.55 : 0.9) * resta
        altro.busD = Math.max(0, busto); altro.busS = Math.max(0, -busto)
        // il bastone si pianta un attimo prima di cambiare, dalla parte della curva che viene
        const f = fase + 0.4
        punta = Math.max(0, 1 - Math.abs(Math.sin(f)) / 0.45) * Math.sign(Math.cos(f)) * resta * Math.min(1, forza * 2)
      }
      if (n.spinta && !n.tavola) { const g = Math.sin(this.t * 7 + n.i); altro.condD = Math.max(altro.condD ?? 0, g * 0.5 * n.spinta); altro.condS = Math.max(altro.condS ?? 0, -g * 0.5 * n.spinta); uovo *= 1 - n.spinta } // a passo di pattinaggio, per prendere velocità
      if (n.aiuta > 0 && n.vc < 2 && n.liv > 0) altro.frenaD = Math.max(0, 1 - n.vc / 2)
      if (n.molla) uovo = Math.max(uovo, n.molla)
      if (n.gesto && !n.corpoVero && n.gesto.nome !== 'afferra') { const a = 0.5 + 0.5 * Math.sin(this.t * 9), g = 0.7 * Math.min(1, n.gesto.t * 5, Math.max(0, n.gesto.dura - n.gesto.t) * 4); altro.protesta = g * a; altro.protestaB = g * (1 - a) } // da lontano il braccio alzato è quello della figura leggera
      if (meta) { const p = n.posto; altro[p.lato > 0 ? 'frenaD' : 'frenaS'] = meta; uovo = 0; punta = 0; plow = n.liv === 0 ? plow : 0 }
      this.muovi(n, c, punta, plow, uovo, altro)
    }
    if (n.ruolo === 'maestro' && dist < 30 && !(n.parla > 0) && Math.random() < dt * 0.3) dice(n, uno(SCUOLA), 2.4)
    if (dist > 290 || n.s > P.lunga - 6) { this.spegni(n); if (n.ruolo === 'maestro') for (const a of this.allievi) this.spegni(a) }
  }

  /** Centrato: gira su se stesso, scivola, si rialza, protesta, e poi torna a fare quello che faceva. */
  caduto(n, dt, d) {
    n.giu += dt; let yaw = n.yawGiu
    const C = n.cade ?? CADUTE.mulinello, resta = 1 - n.giu / C.dura
    if (resta > 0) { n.x += n.fx * C.via * resta ** 2 * dt; n.z += n.fz * C.via * resta ** 2 * dt } // scivola un poco
    const R = C.rotoli ? liscio(0.3, 1.45, n.giu) : 0, ang = R * 6.2832 // i ruzzoloni sull'asse del corpo
    if (R > 0 && R < 1) { n.corpo.rotation.z = ang; n.corpo.position.set(0.17 * Math.sin(ang), 0.17 - 0.17 * Math.cos(ang) + 0.03 * Math.sin(Math.PI * R), 0) } else if (n.corpo.rotation.z) { n.corpo.rotation.z = 0; n.corpo.position.set(0, 0, 0) }
    const x = n.x, z = n.z
    if (n.giu < 2.6) yaw += n.lato * Math.PI * 2 * C.giri * (1 - (1 - Math.min(1, n.giu / 1.25)) ** 2.2) // e gira su se stesso
    else if (n.giu < 8.5) { // di nuovo in piedi: ti guarda e protesta
      const a = Math.atan2(d.x - x, d.z - z); yaw += verso(yaw, a) * liscio(2.6, 3.1, n.giu)
      if (!n.protesta && n.giu > 2.8) { n.protesta = 1; const testo = n.daSolo ?? uno(n.bimbo || n.ruolo === 'allievo' ? PROTESTE_BIMBI : PROTESTE); dice(n, testo, n.daSolo ? 3 : 5.4); if (!n.daSolo) this.detto = testo }
    } else {
      n.giu = 0; n.protesta = 0; n.daSolo = null; n.vs = 0; n.vc = Math.min(n.vc ?? 0, 1.5); n.corpo.scale.x = 1; if (n.fum) n.fum.visible = false; n.tregua = 3
      if (n.prima) { this.fermati(n, x, z, n.yawGiu, n.prima); n.prima = null }
      else if (n.stato === 'scia') { n.blend = 0; const [ax, az, tx, tz] = this.dove(n, n.s); n.scarto += (x - ax) * tz - (z - az) * tx; n.daYaw = n.yaw } // riparte da dove è finito, girandosi con calma
      return
    }
    this.posa(n, x, z, yaw, 0.03)
    this.muovi(n, 0)
  }

  /** Come cade: spinto da dietro va in avanti, preso da davanti finisce di schiena, di lato gira o rotola; mai come gli ultimi due. */
  comeCade(n, spinta, v) {
    const c = Math.cos(verso(n.yaw ?? 0, spinta)), P = c > 0.5 ? ['faccia', 'rotola', 'mulinello'] : c < -0.5 ? ['schiena', 'trottola', 'mulinello'] : ['mulinello', 'rotola', 'trottola', 'schiena']
    const L = P.filter((k) => !ultime.includes(k) && (v > 2 || k !== 'trottola')), k = uno(L.length ? L : P); ultime = [ultime.at(-1), k]; return CADUTE[k]
  }

  /** Cade a un paio di metri da te, così poi non ti resta addosso. */
  butta(n, lato, x, z) {
    n.azione = null; Object.assign(n, { daSolo: null, gesto: null, salto: null, alto: 0, gira: 0, molla: 0, vs: 0, as: 0, aiuta: 0 })
    const dx = n.x - x, dz = n.z - z, l = Math.hypot(dx, dz) || 1
    const fermo = n.stato === 'fermo' || n.stato === 'parte', yaw = n.yaw ?? 0, v = fermo ? 0.6 : (n.vc ?? n.v) * 0.5
    n.prima = fermo ? n.fai : null
    if (n.stato === 'arriva' || n.stato === 'frena') { this.libera(n); n.stato = 'scia' }
    this.vestiForma(n, 'scia')
    Object.assign(n, { yawGiu: yaw, fx: fermo ? dx / l * v : Math.sin(yaw) * v, fz: fermo ? dz / l * v : Math.cos(yaw) * v })
    n.x = x + dx / l * 2.4; n.z = z + dz / l * 2.4; n.giu = 0.001; n.lato = lato; n.cade = this.comeCade(n, Math.atan2(n.x - x, n.z - z), Math.hypot(n.fx, n.fz)); n.protesta = 0; n.corpo.scale.x = lato // la caduta, specchiata
  }
  togli() { this.corpi.togli(); for (const n of this.lista) { this.scena.remove(n.g); n.maglie[0].material.dispose() } this.lista = []; this.pronti = false; this.F = null; this.chiusa = true }
}
