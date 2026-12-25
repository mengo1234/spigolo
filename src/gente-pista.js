// Gli altri sciatori: seguono le piste ognuno al suo livello, ti schivano se possono, e se li centri cadono e protestano.
// Ogni tanto si fermano sul bordo, dove spiana: a chiacchierare, a riprendere fiato, a sistemarsi lo scarpone, il principiante
// seduto nella neve. Mai sul ripido e mai in mezzo alla pista. C'è anche la scuola sci, in fila dietro il maestro.
import * as THREE from 'three'
import { folla, materialeGente, CADUTA_ALTRI, FERMO } from './folla.js'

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
const ORDINE_PLOW = 13 // il bersaglio dello spazzaneve fra le mosse di chi scia

export function fumetto(testo) {
  const c = document.createElement('canvas'); c.width = 640; c.height = 130; const x = c.getContext('2d')
  x.font = '700 46px "Barlow Condensed", sans-serif'; const w = Math.min(616, x.measureText(testo).width + 56), a = (640 - w) / 2
  x.fillStyle = '#fff'; x.strokeStyle = '#10233c'; x.lineWidth = 5; x.beginPath(); x.roundRect(a, 6, w, 84, 26); x.fill(); x.stroke()
  x.beginPath(); x.moveTo(306, 87); x.lineTo(320, 122); x.lineTo(346, 87); x.fill(); x.stroke(); x.fillRect(309, 80, 34, 9)
  x.fillStyle = '#10233c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(testo, 320, 50, 590)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false, depthTest: false, sizeAttenuation: false })); s.scale.set(0.42, 0.085, 1); s.renderOrder = 9
  return s
}
const FUMETTI = new Map() // le frasi sono poche: una texture per frase, per sempre
/** Un fumetto sopra la testa di n, per `secondi`. */
function dice(n, testo, secondi = 3, alto = 2.35) {
  let f = FUMETTI.get(testo); if (!f) FUMETTI.set(testo, (f = fumetto(testo)))
  if (!n.fum) { n.fum = new THREE.Sprite(f.material); n.fum.scale.copy(f.scale); n.fum.renderOrder = 9; n.g.add(n.fum) }
  n.fum.material = f.material; n.fum.position.y = alto; n.fum.visible = true; n.parla = secondi
}

export class AltriSciatori {
  /** percorsi: [{ p: s => [x, z], lunga, w }] in discesa.
   *  soste (solo nel mondo aperto): { vicina(x, z), libero(x, z), evita: [[x, z, r]] } — dove ci si può fermare. */
  constructor({ scena, altezza, percorsi, quanti = 12, soste = null }) {
    Object.assign(this, { scena, altezza, percorsi, quanti, soste, lista: [], posti: [], gruppi: [], pronti: false, t: 0, attesaGruppi: 0 })
    this.campioni = []
    percorsi.forEach((q, i) => { for (let s = 0; s < q.lunga - 20; s += 14) { const [x, z] = q.p(s); this.campioni.push([x, z, i, s]) } })
    folla().then((F) => F.muoviti().then(async () => {
      if (this.chiusa) return
      if (soste) { this.cercaPosti(); await F.fermati() }
      if (this.chiusa) return
      this.F = F; this.crea(); this.pronti = true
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
      const maglie = [0, 1, 2].map((livello) => { const o = new THREE.Mesh(this.F.animata(i, livello, corpo), materialeGente); o.castShadow = true; o.userData.condivisa = true; return o })
      const lod = new THREE.LOD(); maglie.forEach((o, k) => lod.addLevel(o, [0, 16, 60][k])); tronco.add(lod)
      g.add(tronco); g.visible = false; this.scena.add(g)
      const C = this.F.corporatura(i, corpo)
      this.lista.push({
        g, corpo: tronco, maglie, i, vero: corpo, forma: 'scia', tavola: !!C.tavola, bimbo: !!C.bimbo,
        ruolo: i < this.quanti ? 'scia' : i < this.quanti + DA_FERMI ? 'gruppo' : i === this.quanti + DA_FERMI ? 'maestro' : 'allievo',
        stato: 'scia', vivo: false, giu: 0, q: null, pesi: new Float32Array(10), t: 0,
      })
    }
    this.allievi = this.lista.filter((n) => n.ruolo === 'allievo')
  }

  /** La maglia di chi scia o quella di chi è fermo: stessa persona, mosse diverse. */
  vestiForma(n, forma) {
    if (n.forma === forma) return
    n.forma = forma
    n.maglie.forEach((o, k) => { o.geometry = forma === 'ferma' ? this.F.ferma(n.i, k, n.vero) : this.F.animata(n.i, k, n.vero); o.updateMorphTargets() })
  }

  pesi(n, w) { for (const o of [n.maglie[1], n.maglie[2]]) o.morphTargetInfluences.splice(0, w.length, ...w) }

  /** La posa di chi scia: in curva (`curva` + a destra), caduto (`giu` secondi) o in piedi che protesta.
   *  `punta` (−1 sinistra, +1 destra) pianta il bastone fra una curva e l'altra; `plow` = spazzaneve; `uovo` = raccolto. */
  muovi(n, curva, punta = 0, plow = 0, uovo = n.basso ?? 0) {
    const w = n.maglie[0].morphTargetInfluences, F = CADUTA_ALTRI.length, P = 3 + F; w.fill(0)
    const t = n.giu
    if (!t) {
      w[0] = Math.max(0, curva); w[1] = Math.max(0, -curva); w[2] = uovo * Math.max(0, 1 - Math.abs(curva)); w[P + 2] = Math.max(0, -punta); w[P + 3] = Math.max(0, punta)
      w[ORDINE_PLOW] = plow
    } else if (t < CADUTA_ALTRI[F - 1]) { // fra un fotogramma e l'altro della caduta
      let i = 0; while (i < F - 1 && t > CADUTA_ALTRI[i]) i++
      const u = (t - (i ? CADUTA_ALTRI[i - 1] : 0)) / (CADUTA_ALTRI[i] - (i ? CADUTA_ALTRI[i - 1] : 0))
      w[3 + i] = u; if (i) w[2 + i] = 1 - u
    } else { // in piedi, scuote il bastone
      const su = liscio(2.55, 2.95, t), torna = liscio(7.9, 8.5, t), agita = 0.5 + 0.5 * Math.sin(t * 9), k = su * (1 - torna)
      w[2 + F] = (1 - su); w[P] = k * (1 - agita); w[P + 1] = k * agita
    }
    this.pesi(n, w)
  }

  /** Le mosse di chi è fermo: i pesi vanno morbidi verso quello che sta facendo. */
  muoviFermo(n, dt) {
    const T = n.pesi, t = this.t + n.i * 7.3, F = FERMO, v = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    const batte = (per, parte) => ((t / per) % 1 < parte ? 1 : 0)
    if (n.stato === 'parte') {
      if (n.t < 1.1) v[n.lato > 0 ? F.destra : F.sinistra] = 1 // prima di partire si guarda a monte
      else v[F.spinta] = 0.65 + 0.35 * Math.sin((n.t - 1.1) * 9)
    } else if (n.fai === 'chiacchiera') {
      if (batte(7.5, 0.45)) { const a = 0.5 + 0.5 * Math.sin(t * 2.3); v[F.parla] = a; v[F.indica] = (1 - a) * 0.8 } else { v[F.appoggiato] = 0.25 + 0.2 * Math.sin(t * 0.7); v[n.testa > 0 ? F.sinistra : F.destra] = 0.45 + 0.25 * Math.sin(t * 1.1) }
      if (batte(17, 0.06)) { v.fill(0); v[F.saluta] = 0.85 + 0.15 * Math.sin(t * 9) }
    } else if (n.fai === 'guarda') {
      const a = Math.sin(t * 0.45); v[F.sinistra] = liscio(0.3, 0.9, a); v[F.destra] = liscio(0.3, 0.9, -a); v[F.appoggiato] = 0.12 + 0.08 * Math.sin(t * 1.4)
    } else if (n.fai === 'riposa') v[F.appoggiato] = 0.86 + 0.08 * Math.sin(t * 2.6) // il fiatone
    else if (n.fai === 'allaccia') { if (batte(11, 0.62)) v[F.allaccia] = 1; else v[F.parla] = 0.15 } else if (n.fai === 'seduto') { v[F.seduto] = 0.96 + 0.04 * Math.sin(t * 1.7) }
    const k = Math.min(1, dt * 5), w = n.maglie[0].morphTargetInfluences
    for (let i = 1; i < 10; i++) w[i - 1] = T[i] += (v[i] - T[i]) * k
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
    if (!c) return false
    const [x, z, q, s] = c
    if (this.lista.some((o) => o.vivo && Math.hypot(o.x - x, o.z - z) < 7)) return false
    const P = this.percorsi[q]
    this.libera(n); this.parte(n, q, s, this.livello(n))
    Object.assign(n, { x, z, blend: 0, scarto: 0, vc: n.v })
    return true
  }

  livello(n) {
    if (n.ruolo === 'maestro') return 1
    if (n.bimbo || n.ruolo === 'allievo') return 0
    const c = Math.random()
    return c < 0.22 ? 0 : c < 0.72 ? 1 : 2
  }

  /** Il carattere di chi scia: velocità, ampiezza e ritmo delle curve. */
  parte(n, q, s, liv) {
    const P = this.percorsi[q]
    this.vestiForma(n, 'scia')
    const v = liv === 0 ? fra(2.6, 4) : liv === 1 ? fra(5, 7.8) : fra(8.6, 11.8)
    const amp = P.w * (liv === 0 ? fra(0.2, 0.3) : liv === 1 ? fra(0.13, 0.23) : fra(0.09, 0.17))
    const onda = liv === 0 ? fra(34, 48) : liv === 1 ? fra(24, 36) : fra(20, 30)
    Object.assign(n, { vivo: true, stato: 'scia', q: P, qi: q, s, liv, v, amp, onda, fase: Math.random() * 6.28, giu: 0, protesta: 0, t: 0, visto: null, basso: liv === 2 ? 0.55 : liv === 1 && n.i % 3 === 0 ? 0.3 : 0 })
    if (n.ruolo === 'maestro') Object.assign(n, { v: 3.3, amp: P.w * 0.24, onda: 34, basso: 0 })
    n.corpo.scale.x = 1; if (n.fum) n.fum.visible = false
  }

  libera(n) { if (n.posto?.preso === n) n.posto.preso = null; n.posto = null; n.gruppo = null } // il posto di un gruppo lo libera il gruppo
  spegni(n) { this.libera(n); n.vivo = false; n.g.visible = false; n.giu = 0 }

  /** Dove sta, di traverso alla pista, chi è arrivato a `s`. */
  lat(n, s) {
    const onda = n.amp * Math.sin(s * 6.283 / n.onda + n.fase) + n.scarto
    return n.blend > 0 ? onda + (n.latoPosto - onda) * n.blend : onda
  }
  dove(n, s) {
    const [ax, az] = n.q.p(s), [bx, bz] = n.q.p(s + 2), L = Math.hypot(bx - ax, bz - az) || 1, tx = (bx - ax) / L, tz = (bz - az) / L, l = this.lat(n, s)
    return [ax + tz * l, az - tx * l, tx, tz]
  }

  /** Appoggiato al terreno, girato di `yaw`. */
  posa(n, x, z, yaw) {
    const y = this.altezza(x, z)
    n.g.position.set(x, y + 0.035, z) // un filo sopra: la neve disegnata è a quadretti e coprirebbe gli sci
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

  fermati(n, x, z, yaw, fai) {
    this.vestiForma(n, 'ferma')
    Object.assign(n, { stato: 'fermo', fai, vc: 0, t: 0 })
    n.pesi.fill(0); this.posa(n, x, z, yaw); n.pesi[fai === 'seduto' ? FERMO.seduto : 0] = 1
    this.muoviFermo(n, 1)
  }

  turni(dt, d) {
    if (!this.soste) return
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
    this.allievi.forEach((n, k) => { this.parte(n, m.qi, Math.max(0, m.s - 3.2 * (k + 1)), 0); Object.assign(n, { capo: m, dietro: 3.2 * (k + 1), blend: 0, scarto: 0, vc: m.v, x: m.x, z: m.z }) })
  }

  /** d: { x, z, y, rotta, a } dove sei. Restituisce lo sciatore centrato in questo istante, se c'è. */
  passo(dt, d) {
    if (!this.pronti) return null
    let colpito = null; const primo = !this.nati
    this.t += dt
    this.turni(dt, d)
    if (this.soste) this.scuola(d, primo)
    for (const n of this.lista) {
      if (!n.vivo) { if (n.ruolo === 'scia' && this.semina(n, d, d.rotta, primo)) this.nati = true; else { n.g.visible = false; continue } }
      const dist = Math.hypot(d.x - n.x, d.z - n.z)
      if (n.parla > 0 && (n.parla -= dt) <= 0 && n.fum) n.fum.visible = false
      if (n.giu) this.caduto(n, dt, d)
      else if (n.stato === 'fermo' || n.stato === 'parte') this.sta(n, dt, d, dist)
      else this.scia(n, dt, d, dist)
      if (!n.vivo) continue
      n.g.visible = dist < 260
      // l'ombra solo a chi è vicino: lontano non si vede e costa
      const ombra = dist < 45
      if (n.ombra !== ombra) { n.ombra = ombra; for (const o of n.maglie) o.castShadow = ombra }
      if (!n.giu && !n.tregua && dist < (n.fai === 'seduto' && n.stato === 'fermo' ? 1.0 : 1.15) && Math.abs((d.y ?? n.y) - n.y) < 1.4 && !d.a) colpito = n
    }
    return colpito
  }

  /** Fermo a bordo pista: qualche parola, e al momento giusto si riparte. */
  sta(n, dt, d, dist) {
    n.tregua = Math.max(0, (n.tregua ?? 0) - dt); n.t += dt
    if (dist > 290) { if (n.ruolo === 'scia') this.spegni(n); return }
    if (n.stato === 'parte') {
      const aValle = Math.atan2(n.posto?.tx ?? 0, n.posto?.tz ?? 1)
      if (n.t > 1.1) this.posa(n, n.x, n.z, n.yaw + verso(n.yaw, aValle) * Math.min(1, dt * 3.5))
      if (n.t > 2.1) { // si va: dal bordo si rientra piano sulla linea delle curve
        const posto = n.posto, s = posto?.s ?? n.s, x = n.x, z = n.z
        this.libera(n); this.parte(n, n.qi, s, n.liv)
        const [ax, az] = n.q.p(s), [bx, bz] = n.q.p(s + 2), L = Math.hypot(bx - ax, bz - az) || 1
        Object.assign(n, { blend: 1, latoPosto: (x - ax) * (bz - az) / L - (z - az) * (bx - ax) / L, scarto: 0, vc: 1, x, z, lasciato: posto })
        return
      }
    } else {
      if (dist < 24 && !n.parla && Math.random() < dt * (n.fai === 'seduto' ? 0.16 : 0.045)) dice(n, uno(n.fai === 'seduto' ? BATTUTE_SEDUTO : BATTUTE), 2.6, n.fai === 'seduto' ? 1.5 : 2.3)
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
          this.fermati(n, x, z, yaw, n.liv === 0 && Math.random() < 0.45 ? 'seduto' : uno(['guarda', 'riposa', 'riposa', 'allaccia']))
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
    // se sei fermo davanti a loro provano a passarti di fianco
    const avanti = dx * tx + dz * tz, fianco = dx * tz - dz * tx, lat = this.lat(n, n.s)
    if (avanti > 0 && avanti < 9 && Math.abs(fianco) < 2.2 && (d.v ?? 0) < n.vc) n.scarto += (fianco > 0 ? -1 : 1) * dt * 3.5
    else n.scarto *= 1 - Math.min(1, dt * 0.6)
    n.vc += (cede - n.vc) * Math.min(1, dt * (cede < n.vc ? 2.4 : 0.9))
    n.s += n.vc * dt
    const [bx, bz] = this.dove(n, n.s + 1.2)
    let yaw = Math.atan2(bx - x, bz - z)
    const k = 6.283 / n.onda, mordente = [0.14, 0.42, 0.56][n.liv]
    let rollio = -Math.cos(n.s * k + n.fase) * Math.min(mordente, n.amp * k * n.v * 0.07) * (1 - n.blend * 0.8)
    if (meta) { // l'arresto: sci di traverso, lamine nella neve, piegati indietro
      const p = n.posto, alCentro = Math.atan2(-p.tz * p.lato, p.tx * p.lato)
      if (n.liv > 0) { yaw += verso(yaw, alCentro) * meta * 0.92; rollio = -p.lato * 0.42 * Math.sin(Math.min(1, meta * 1.2) * Math.PI * 0.6) }
    }
    n.tregua = Math.max(0, (n.tregua ?? 0) - dt)
    n.x = x; n.z = z; n.yaw = yaw
    const y = this.altezza(x, z); n.y = y
    n.g.position.set(x, y, z); n.g.rotation.set(0, yaw, 0)
    // inclinato come il pendio, poi in curva
    n.corpo.rotation.set(-Math.atan(su) * Math.max(0, Math.cos(verso(yaw, Math.atan2(tx, tz)))), 0, 0, 'YXZ')
    if (dist < 140) { // alla fine di una curva si punta il bastone dalla parte della prossima
      const curva = rollio / 0.42, punta = n.liv > 0 && !meta ? Math.max(0, 1 - Math.abs(curva) / 0.45) * Math.sign(Math.sin(n.s * k + n.fase)) : 0
      this.muovi(n, curva, punta, plow, meta ? meta * 0.5 : n.basso * (n.liv === 2 ? liscio(0.3, 0.12, discesa) : 1))
    }
    if (n.ruolo === 'maestro' && dist < 30 && !n.parla && Math.random() < dt * 0.3) dice(n, uno(SCUOLA), 2.4)
    if (dist > 290 || n.s > P.lunga - 6) { this.spegni(n); if (n.ruolo === 'maestro') for (const a of this.allievi) this.spegni(a) }
  }

  /** Centrato: gira su se stesso, scivola, si rialza, protesta, e poi torna a fare quello che faceva. */
  caduto(n, dt, d) {
    n.giu += dt; let yaw = n.yawGiu
    if (n.giu < 1) { n.x += n.fx * (1 - n.giu) ** 2 * dt; n.z += n.fz * (1 - n.giu) ** 2 * dt } // scivola un poco
    const x = n.x, z = n.z
    if (n.giu < 2.6) yaw += n.lato * Math.PI * 2 * (1 - (1 - Math.min(1, n.giu / 1.25)) ** 2.2) // e gira su se stesso
    else if (n.giu < 8.5) { // di nuovo in piedi: ti guarda e protesta
      const a = Math.atan2(d.x - x, d.z - z); yaw += verso(yaw, a) * liscio(2.6, 3.1, n.giu)
      if (!n.protesta && n.giu > 2.8) { n.protesta = 1; const testo = uno(n.bimbo || n.ruolo === 'allievo' ? PROTESTE_BIMBI : PROTESTE); dice(n, testo, 5.4); this.detto = testo }
    } else {
      n.giu = 0; n.protesta = 0; n.corpo.scale.x = 1; if (n.fum) n.fum.visible = false; n.tregua = 3
      if (n.prima) { this.fermati(n, x, z, n.yawGiu, n.prima); n.prima = null }
      else if (n.stato === 'scia') { const [ax, az, tx, tz] = this.dove(n, n.s); n.scarto += (x - ax) * tz - (z - az) * tx } // riparte da dove è finito
      return
    }
    n.yaw = yaw; const y = this.altezza(x, z); n.y = y
    n.g.position.set(x, y, z); n.g.rotation.set(0, yaw, 0); n.corpo.rotation.set(0, 0, 0)
    this.muovi(n, 0)
  }

  /** Cade a un paio di metri da te, così poi non ti resta addosso. */
  butta(n, lato, x, z) {
    const dx = n.x - x, dz = n.z - z, l = Math.hypot(dx, dz) || 1
    const fermo = n.stato === 'fermo' || n.stato === 'parte', yaw = n.yaw ?? 0, v = fermo ? 0.6 : (n.vc ?? n.v) * 0.5
    n.prima = fermo ? n.fai : null
    if (n.stato === 'arriva' || n.stato === 'frena') { this.libera(n); n.stato = 'scia' }
    this.vestiForma(n, 'scia')
    Object.assign(n, { yawGiu: yaw, fx: fermo ? dx / l * v : Math.sin(yaw) * v, fz: fermo ? dz / l * v : Math.cos(yaw) * v })
    n.x = x + dx / l * 2.4; n.z = z + dz / l * 2.4; n.giu = 0.001; n.lato = lato; n.protesta = 0; n.corpo.scale.x = lato // la caduta, specchiata
  }
  togli() { for (const n of this.lista) this.scena.remove(n.g); this.lista = []; this.pronti = false; this.F = null; this.chiusa = true }
}
