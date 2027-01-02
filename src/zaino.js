// Lo zaino: si vede sulle spalle, tiene poche cose, e una mano ci pesca dentro la merenda mentre gli sci continuano ad andare.
import * as THREE from 'three'
import { CIBI, POSTI, posti, boccone } from './dispensa.js'
import { modello, morsicato } from './cibi.js'
import { VisoMio } from './viso-mio.js'
import { limita } from './corpo.js'

const sfuma = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
// il braccio destro, dalla spalla: x a destra, y in su, z avanti
const BOCCA = [[0.22, -0.42, 0.88], [-0.62, 0.78, -0.06]], DAVANTI = [[0.32, -0.66, 0.68], [-0.35, 0.42, 0.84]], DI_FIANCO = [[0.57, -0.46, 0.59], [-0.12, 0.94, 0.26]] // fra un morso e l'altro sta di fianco: da dietro si vede cosa mangi
const ARCO = 3.2, MORSO = 0.92, FUORI = [[0.9, 0.35, 0.3], [0.25, 1, 0.1]] // fra davanti e dietro la mano passa in alto, accanto all'orecchio
// da dove si morde: il punto della cosa che arriva alle labbra (cala a ogni morso), e come sta la mano allora
const PUNTA = { panino: (k) => [-0.066 + 0.1 * k, 0.034, 0], stecca: (k) => [0, 0.007, -0.086 + 0.085 * k], barretta: (k) => [0, 0.0095, -0.058 + 0.06 * k], thermos: () => [0, 0.2438, 0] }

export class Zaino {
  constructor(fiato) { this.fiato = fiato; this.mano = new THREE.Group(); this.mano.visible = false; this.pezzi = new Map(); this.ora = null; this.cime = null; this.pieno = -1 }
  // Anche il primo banco può montare il viso, prima di qualsiasi merenda.
  // Segui il giocatore attuale senza conservare il viso del precedente.
  get viso() { return this.tu?.viso }
  get dentro() { return this.fiato.v.zaino }
  get quanti() { return posti(this.dentro) }

  /** Tira fuori quello che serve. Torna l'id, o null se è vuoto o hai già le mani occupate. */
  apri(voglio = null) { if (this.ora || this.viso?.altrove) return null; const id = voglio && this.dentro[voglio] ? voglio : boccone(this.dentro, this.fiato.energia); if (!id) return null; this.fiato.togli(id); this.molla = null; this.ora = { id, t: 0, v: (this.tu?.chi?.difretta ? 1.32 : 0.95) * (0.94 + 0.12 * Math.random()), mastica: 1, aspetta: 0, dura: 1.25 + CIBI[id].secondi, morsi: 0 }; this.ora.tot = Math.max(1, Math.ceil((this.ora.dura - 1.8) / MORSO)); if (this.tu) (this.tu.viso ??= new VisoMio(this.tu)).comincia(); return id }
  /** Interrotto (caduta, scena): quello che avevi in mano torna nello zaino. */
  lascia() { if (this.ora && this.peso > 0.02 && !this.tu?.chi?.caduta) this.molla = { O: this.ora, k: this.peso }; if (this.ora && this.ora.t < 1.25 && this.quanti < POSTI) this.fiato.metti(this.ora.id); else if (this.ora) this.fiato.consuma(this.ora.id); if (this.ora && !this.viso?.altrove) this.viso?.finisce(); this.ora = null; this.mano.visible = false }

  /** Torna 'morso' a ogni boccone e { finito: id } alla fine. */
  passo(dt, tu) {
    this.addosso(tu)
    // Al banco solo ManiBanco guida il viso. La racchetta continua a rientrare.
    const O = this.ora, Y = this.viso?.altrove ? null : this.viso
    if (Y && (O || !Y.fermo)) Y.passo(dt)
    this.dt = (this.dt ?? 0) + dt; this.sparita = limita((this.sparita ?? 0) + (O ? dt : -dt) / 0.24, 0, 1); if (!O) return null // la racchetta di quella mano: via mentre si mangia, di nuovo in pugno appena finito
    O.t += this.avanza(O, dt, tu); if (this.mano.parent !== tu.gruppo) tu.gruppo.add(this.mano)
    if (O.t > 0.5 && !O.fuori) { O.fuori = true; this.mostra(O.id) }
    { const f = (O.t - 1.3) / MORSO, u = f - Math.floor(f), beve = O.id === 'thermos'; Y?.fai(O.t < 1.02 || O.t > O.dura - 0.25 ? null : O.morsi < O.tot && (u > 0.72 || f < 0) ? 'apre' : u < 0.12 && O.t < O.dura - 0.5 ? (beve ? 'beve' : 'apre') : beve && u < 0.4 ? 'beve' : 'mastica') }
    this.cercaK = 0; if (O.t >= O.dura) { this.ora = null; this.mano.visible = false; Y?.finisce(); this.fiato.consuma(O.id); return { finito: O.id } }
    const n = Math.floor((O.t - 1.3) / MORSO); if (O.t > 1.3 && n >= O.morsi && O.t < O.dura - 0.5) { O.morsi = n + 1; O.mastica = 0.8 + 0.45 * Math.random(); O.k = O.morsi / O.tot; morsicato(this.pezzi.get(O.id), O.k * 0.97); return 'morso' }
    return null
  }
  /** Con lo zaino aperto passo() non gira (il gioco aspetta), ma il braccio che ci fruga sì. */
  tempo(dt) { this.dt = (this.dt ?? 0) + dt }
  /** Quanto va avanti il gesto: il suo ritmo, ma la merenda esce quando la mano è davvero nello zaino, e in aria o in piega forte si aspetta a mordere. */
  avanza(O, dt, tu) {
    let u = dt * O.v; const d = tu.chi, f = O.t - 1.3
    if (O.t < 0.5 && O.t + u >= 0.5 && O.aspetta < 0.45 && !this.arrivata(tu)) { O.aspetta += dt; return Math.max(0, 0.499 - O.t) }
    if (f > 0 && O.t < O.dura - 0.5) { u *= O.mastica; const via = 0.5 + 0.5 * Math.cos((f / MORSO) * Math.PI * 2) < 0.4; if (via && d && (d.aria || Math.abs(d.spigolo ?? 0) > 38) && O.aspetta < 4) { O.aspetta += dt; u = 0 } } return u
  }
  arrivata(tu) { const Z = tu.zaino, m = tu.punti?.manine?.[1]; return !Z?.mano || !m || tu.gruppo.worldToLocal(Z.mano.getWorldPosition(V)).distanceTo(m) < 0.16 }
  mostra(id) { let m = this.pezzi.get(id); if (!m) { this.pezzi.set(id, (m = modello(id))); this.mano.add(m) } for (const [k, q] of this.pezzi) q.visible = k === id; morsicato(m, 0); this.mano.scale.setScalar(1); this.mano.visible = true }

  /** Dove deve andare il braccio perché la mano entri nello zaino, sopra la spalla: due aste (omero, avambraccio col pugno) fino al punto `mano` di zaini.js.
      Si misura sul fotogramma prima. avanti: dove guarda il petto [x, z] nel disegno; torna le due direzioni come le vuole la posa. */
  dietro([fx, fz]) {
    const { tu } = this, A = tu?.atleta, Z = tu?.zaino; if (!A?.lun || !Z?.mano || !A.W?.R_Clavicle) return null
    const s = A.posto('R_UpperArm', 'R_Clavicle'), M = tu.gruppo.worldToLocal(Z.mano.getWorldPosition(V)), C = (this.manca ??= new THREE.Vector3()), dove = tu.punti?.manine?.[1]; if (this.quasi && dove) C.add(P1.copy(M).sub(dove).multiplyScalar(0.2)).clampLength(0, 0.26); else if (!this.quasi) C.multiplyScalar(0.9) // di traverso sulla tavola il braccio restava corto: si guarda dov'è la mano e si corregge
    const m = M.add(C).sub(s), a = A.lun.om, b = A.lun.av + 0.095, D = limita(m.length(), Math.abs(a - b) + 0.02, a + b - 0.01), n = m.clone().normalize()
    const k = (a * a + D * D - b * b) / (2 * D), h = Math.sqrt(Math.max(0, a * a - k * k)), g = new THREE.Vector3(-fz * 0.9 + fx * 0.25, 0.75, fx * 0.9 + fz * 0.25); g.addScaledVector(n, -g.dot(n)).normalize() // il gomito va in fuori e in su
    const o = n.clone().multiplyScalar(k).addScaledVector(g, h), v = n.multiplyScalar(D).sub(o), dir = (q) => { q.normalize(); return [-q.x * fz + q.z * fx, q.y, q.x * fx + q.z * fz] }
    return [dir(o), dir(v)]
  }
  /** Il braccio che pesca e porta alla bocca, sopra la posa che c'è. */
  posa(p, avanti = null) {
    const M = this.ora ? null : this.molla, O = this.ora ?? M?.O; this.peso = 0; if (this.sparita > 0) p.sparisce = [p.sparisce?.[0] ?? 0, Math.max(p.sparisce?.[1] ?? 0, sfuma(0, 1, this.sparita))]; if (!O) return this.fruga(p, avanti)
    if (M && (M.k -= (this.dt ?? 0.016) * 3.2) <= 0) { this.molla = null; return p } if (M) this.dt = 0 // lasciata a metà: il braccio torna giù da dove sta
    const t = O.t, k = (M ? sfuma(0, 1, M.k) : 1) * sfuma(0, 0.42, t) * (1 - sfuma(O.dura - 0.3, O.dura, t)), cerca = 1 - sfuma(0.55, 0.95, t), su = sfuma(0.9, 1.25, t), f = t - 1.3, morso = f > 0 ? 0.5 + 0.5 * Math.cos((f / MORSO) * Math.PI * 2) : 1
    this.quasi = !!avanti && cerca > 0.9 && k > 0.7; const r = (p.rotta ?? 0) * 0.65 * Math.PI / 180, DIETRO = (cerca > 0 && this.dietro(avanti ?? [-Math.sin(r), -Math.cos(r)])) || DAVANTI
    const verso = (i) => [0, 1, 2].map((j) => { const m = DI_FIANCO[i][j] + (BOCCA[i][j] - DI_FIANCO[i][j]) * morso, b = DAVANTI[i][j] + (m - DAVANTI[i][j]) * su; return b + (DIETRO[i][j] - b) * cerca + FUORI[i][j] * ARCO * cerca * (1 - cerca) })
    this.peso = k; p.braccia = { ...p.braccia }; for (const [i, n] of ['sopraD', 'sottoD'].entries()) { const q = verso(i); const g = ARCO * k * (1 - k) * cerca; p.braccia[n] = p.braccia[n].map((v, j) => v + (q[j] - v) * k + FUORI[i][j] * g) } // verso la schiena si passa di fianco, mai attraverso la spalla
    if (this.tu?.chi?.piedi) { p.braccia.sopraS = [-0.16, -0.97, 0.06]; p.braccia.sottoS = [-0.04, -0.94, 0.3] } // a piedi l'altro braccio sta giù, non avanti come con le racchette
    p.giroSpalle = (p.giroSpalle ?? 0) - 14 * cerca * k; p.testaS = (p.testaS ?? 0) + (O.id === 'thermos' ? 16 : 3) * su * morso * k; p.testaG = (p.testaG ?? 0) + 16 * cerca * k; p.uovo = (p.uovo ?? 0) * (1 - k); p.ciondola = [0, k]
    // in tavola col destro davanti la bocca starebbe sopra la spalla che porta il boccone, e il braccio non si piega tanto: ci si volta un po' verso il petto, come fa chiunque
    this.volta = avanti?.[0] < -0.3 ? su * k * (0.6 + 0.4 * morso) : 0; if (this.volta) p.testaG = (p.testaG ?? 0) + 90 * this.volta
    // dallo zaino in poi la mano la guida la merenda: il morso arriva alle labbra
    const prima = p.tiene, w = su * k; p.mani = [p.mani?.[0], t > 0.45 ? O.id : t > 0.2 ? 'tesa' : 'bastone']
    if (w > 0.001) p.tiene = (tu, petto, destra, alto, fronte) => [
      prima?.(tu, petto, destra, alto, fronte)?.[0] ?? NIENTE,
      this.stringe(tu, O, w, morso, avanti && destra, alto)
    ]
    return p
  }
  /** Fermi con lo zaino aperto: la mano ci sta dentro e fruga, la testa si gira un po' da quella parte; a zaino chiuso torna giù. */
  fruga(p, avanti) {
    const dt = Math.min(0.1, this.dt ?? 0.016), k0 = (this.cercaK = limita((this.cercaK ?? 0) + (this.guarda ? dt / 0.5 : -dt / 0.4), 0, 1)); this.dt = 0; if (!k0) return p; this.quasi = !!avanti && k0 > 0.85
    const k = sfuma(0, 1, k0), r = (p.rotta ?? 0) * 0.65 * Math.PI / 180, D = this.dietro(avanti ?? [-Math.sin(r), -Math.cos(r)]); if (!D) return p; const t = (this.cercaT = (this.cercaT ?? Math.random() * 9) + dt), g = ARCO * k * (1 - k), muove = [0.14 * Math.sin(t * 2.3) * Math.sin(t * 0.7), 0.2 * Math.max(0, Math.sin(t * 3.1 + Math.sin(t))), 0.1 * Math.sin(t * 1.9)]
    p.sparisce = [p.sparisce?.[0] ?? 0, Math.max(p.sparisce?.[1] ?? 0, k)]; p.braccia = { ...p.braccia }; for (const [i, n] of ['sopraD', 'sottoD'].entries()) p.braccia[n] = p.braccia[n].map((v, j) => v + (D[i][j] + i * muove[j] - v) * k + FUORI[i][j] * g)
    this.peso = k; p.giroSpalle = (p.giroSpalle ?? 0) - 12 * k; p.testaG = (p.testaG ?? 0) + (18 + 6 * Math.sin(t * 0.8)) * k; p.ciondola = [0, k]; p.mani = [p.mani?.[0], k > 0.5 ? 'sciolta' : 'tesa']; return p
  }
  /** Lo stesso a piedi, dove il corpo lo muove il fotogramma di chi cammina. La chiama cubi.js, a ogni disegno. */
  frugaAPiedi(p) {
    const Z = this.tu?.zaino, dt = Math.min(0.1, this.dt ?? 0.016); if (this.ora || !Z?.mano) return; this.dt = 0; const k0 = (this.cercaK = limita((this.cercaK ?? 0) + (this.guarda ? dt / 0.55 : -dt / 0.45), 0, 1)); if (!k0) return
    const k = sfuma(0, 1, k0), m = this.tu.gruppo.worldToLocal(Z.mano.getWorldPosition(new THREE.Vector3())), t = (this.cercaT = (this.cercaT ?? Math.random() * 9) + dt), g = 4 * k * (1 - k), prima = p.inPiedi; p.mani = [p.mani?.[0], k > 0.5 ? 'sciolta' : 'tesa']
    p.inPiedi = (F) => { prima?.(F); const q = [m.x + 0.05 * Math.sin(t * 2.3) * Math.sin(t * 0.7), m.y + 0.05 * Math.max(0, Math.sin(t * 3.1 + Math.sin(t))), m.z + 0.03 * Math.sin(t * 1.9)], su = [0.16, 0.18, 0]; F.m[1] = F.m[1].map((v, j) => v + (q[j] - v) * k + su[j] * g); F.g[1] = F.g[1].map((v, j) => v + ([0.75, 0.7, -0.1][j] - v) * k); F.te[1] += (16 + 6 * Math.sin(t * 0.8)) * k }
  }
  /** La mano con la merenda: davanti al petto, e alla bocca a ogni morso. */
  stringe(tu, O, k, morso, destra, su) {
    const dt = Math.min(0.2, this.dt ?? 0.016), H = (this.h ??= { p: new THREE.Vector3(), q: new THREE.Quaternion(), k: 0, polo: new THREE.Vector3(0.8, -0.75, 0.1), presa: '' }); this.dt = 0
    if (!tu.dita.pronte || !this.viso?.labbra(LAB)) return NIENTE
    // Risolviamo il braccio prima che lo scheletro venga aggiornato. In tavola
    // il bacino e le spalle sono solidali ma la testa può guardare di lato.
    // Manteniamo solo lo scarto locale testa-labbra del disegno precedente.
    const C = tu.posa?.caduto, A = tu.atleta, W = A?.W, tavola = destra && C?.libere && C.k === 1 && W?.Head
    if (tavola) {
      const L = A.legame, testa = tu.testa.quaternion
      const spalle = SP.setFromRotationMatrix(M1.makeBasis(destra, su, XX.crossVectors(destra, su)))
      LAB.sub(W.Head.p).applyQuaternion(INV.copy(W.Head.D).invert()).applyQuaternion(testa)
      LAB.add(V.fromArray(C.a)).addScaledVector(su, 0.02) // origine del bacino di Atleta.applica
      // Come in Atleta.applica il bacino è appena più verticale delle spalle.
      // Approssimiamo il centro della flessione con la seconda vertebra.
      const inclinazione = Math.atan2(0.05 * XX.y, 0.95 + 0.05 * su.y)
      LAB.add(V.copy(L.Spine1.p).sub(L.Pelvis.p).applyAxisAngle(ASSE, inclinazione).applyQuaternion(spalle))
      LAB.add(V.copy(L.Neck.p).sub(L.Spine1.p).applyQuaternion(spalle))
      LAB.add(V.copy(L.Head.p).sub(L.Neck.p).applyQuaternion(spalle.slerp(testa, 0.5)))
    }
    const beve = O.id === 'thermos', b = sfuma(0.15, 0.9, morso), alza = beve ? 0.95 * b : 0, T = tu.dita.posto(1, O.id) // il palmo guarda il viso; da bere la mano sta di fianco e piega
    if (beve) Q1.setFromEuler(EU.set(alza, 0.5, 0, 'XYZ')); else { const y = V.set(-0.3 * b - 0.1, 0.9 - 0.62 * b, 0.35 + 0.6 * b).normalize(), z = P1.set(0.75, -0.62, -0.1 + 0.2 * b).addScaledVector(y, -P1.dot(y)).normalize(); Q1.setFromRotationMatrix(M1.makeBasis(XX.crossVectors(y, z), y, z)) } // il morso esce dal pugno dalla parte del pollice, verso il viso
    const gira = tavola && this.volta ? -1.6 * this.volta : 0; if (gira) Q1.premultiply(Q2.setFromAxisAngle(ALTO, -gira)) // la mano segue il viso voltato
    const fine = V.set(...PUNTA[O.id](O.k ?? 0)).applyMatrix4(T).applyQuaternion(Q1); if (beve) { const y = XX.setFromMatrixColumn(T, 1).applyQuaternion(Q1).normalize(), z = y.z; fine.addScaledVector(y.multiplyScalar(-z).setZ(1 - z * z).normalize(), 0.0165) }
    P1.copy(LAB).sub(fine).add(XX.set(0.045, -0.15, -0.09).multiplyScalar(1 - b).applyAxisAngle(ALTO, -gira))
    // Smorza il movimento del boccone rispetto alle labbra. Il cambio di
    // lamina trascina insieme il viso e la mano, senza ritardo nella curva.
    if (tavola) {
      if (this.nuova === O && this.ultimaBocca) H.p.add(V.copy(LAB).sub(this.ultimaBocca))
      this.ultimaBocca ??= new THREE.Vector3()
      this.ultimaBocca.copy(LAB)
    } else this.ultimaBocca = null
    const w = this.nuova === O ? 1 - Math.exp(-dt * 16) : 1; this.nuova = O; H.p.lerp(P1, w); H.q.slerp(Q1, w); H.k = k; H.presa = O.id; return H
  }
  /** Dopo la posa: la merenda sta nella mano, come la mano la stringe. */
  segui(tu) {
    if (!this.mano.visible || !this.ora || !tu.dita?.pronte) return; const m = this.pezzi.get(this.ora.id); if (!m?.visible) return; const a = m.userData.accanto; if (a) a.visible = this.ora.t < 0.95 || this.ora.t > this.ora.dura - 0.3; tu.dita.dove(1, this.ora.id, M1); M1.decompose(this.mano.position, this.mano.quaternion, this.mano.scale)
  }

  /** Lo zaino addosso è quello di zaini.js: gli si dice quanto è pieno e quando aprirsi. Il termos sta nella sua tasca di fianco. */
  addosso(tu) {
    this.tu = tu; tu.merenda = this; const Z = tu.zaino; if (!Z?.riempi) return; Z.visible = true // finché il corpo non è arrivato c'è solo una sagoma
    if (Z !== this.suo) { this.suo = Z; this.pieno = -1; this.eAperto = false; this.boccia = modello('thermos'); this.boccia.position.y = -0.13; Z.termos.add(this.boccia)
      // nell'altra tasca di fianco, a specchio, spunta la merenda
      const O = Z.pelle.skeleton, inv = O.boneInverses[O.bones.indexOf(Z.osso)].clone().multiply(Z.pelle.bindMatrix), nel = (o) => o.position.clone().applyMatrix4(inv.clone().invert()), q0 = nel(Z.termos); q0.x = 2 * nel(Z.legati).x - q0.x
      const T = this.tasca = new THREE.Group(); T.position.copy(q0.applyMatrix4(inv)); T.quaternion.copy(Z.termos.quaternion); T.scale.copy(Z.termos.scale); Z.osso.add(T)
      this.spunta = ['stecca', 'barretta', 'panino'].map((id) => { const G = new THREE.Group(), m = modello(id), B = new THREE.Box3().setFromObject(m), q = B.getSize(new THREE.Vector3()); m.position.sub(B.getCenter(new THREE.Vector3())); G.add(m); if (q.x > q.y && q.x > q.z) G.rotation.z = Math.PI / 2; else if (q.z > q.y) G.rotation.set(Math.PI / 2, 0, 0); const F = new THREE.Group(); F.add(G); F.rotation.y = Math.PI / 2; F.position.y = Math.max(q.x, q.y, q.z) / 2 - 0.11; F.userData.id = id; T.add(F); return F }) }
    if (this.pieno !== this.quanti) { this.pieno = this.quanti; Z.riempi(this.quanti / POSTI) } this.boccia.visible = !!this.dentro.thermos; const primo = this.spunta.find((q) => this.dentro[q.userData.id]); for (const q of this.spunta) q.visible = q === primo
    const su = !!this.guarda || !!this.ora && this.ora.t < 1.1; if (su !== this.eAperto) { this.eAperto = su; su ? Z.apri() : Z.chiudi() }
  }
}
const V = new THREE.Vector3(), LAB = new THREE.Vector3(), P1 = new THREE.Vector3(), Q1 = new THREE.Quaternion(), EU = new THREE.Euler(), M1 = new THREE.Matrix4(), NIENTE = { k: 0 }, XX = new THREE.Vector3()
const SP = new THREE.Quaternion(), INV = new THREE.Quaternion(), ASSE = new THREE.Vector3(1, 0, 0), ALTO = new THREE.Vector3(0, 1, 0), Q2 = new THREE.Quaternion()
