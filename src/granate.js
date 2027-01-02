// Quello che si lancia: la granata, la granata di neve e la scatola di botti. Arco di prova, rimbalzi e rotolate sul pendio, miccia,
// scoppio con la colonna di neve, cratere, onda che butta giù tutto e, dove il pendio è carico, una piccola valanga.
import * as THREE from 'three'
import { materiaNeve, pallaPigiata } from './palle-neve.js'
import { limita } from './corpo.js'
import { PRESE } from './prese.js'
import { gela, modello } from './armi-modelli.js'
import { cadi } from './caduta.js'
import { bestie } from './armi.js'
import { Gesti } from './gesti.js'
import { FUMO, FUOCO, SCINTILLA, Fumo } from './fumo.js'
import { GRANELLO, NUVOLA } from './spruzzi.js'
import { Cortina, CORTINA } from './cortina.js'
import { accecaAgenti, copronoGliOcchi, Occhi, preso } from './abbaglio.js'
import { LampoAccecante } from './lampo-accecante.js'
import { Pozza, vicinoAiPiccoli } from './pozza-fuoco.js'
import { attacca, mezzoToccato, scatti, segue, VENTOSA } from './ventosa.js'
import { colpetto, palo } from './palo.js'
import { vivo } from './vivo.js'
import { lanciaInPista, tempi } from './lancio-pista.js'
import { lancia } from './lancio.js'
import { liscio, misto } from './posa-piedi.js'
import { Lancio, ORE, posto, scavalca } from './lancio-vivo.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), caso = (a, b) => a + Math.random() * (b - a)
const PRESA = { granata: 'granata', granataNeve: 'bomba', botti: 'scatola', fumogena: 'granata', accecante: 'granata', incendiaria: 'fiasca', appiccicosa: 'disco', granataVernice: 'granata' } // src/prese.js
// La fiasca si stringe in basso e sporge oltre l'indice con spalla, collo e tappo; il disco si tiene per l'orlo, a palmo pieno: cupola e spie guardano fuori.
const PANCIA = [[-0.056, 0.017], [-0.046, 0.0262], [-0.033, 0.0322], [-0.017, 0.0352], [0, 0.034], [0.013, 0.0292], [0.024, 0.0222], [0.041, 0.0132], [0.062, 0.0146]]
Object.assign(PRESE, {
  fiasca: { forma: (x, y, z) => { let i = 0; while (i < PANCIA.length - 2 && PANCIA[i + 1][0] < y) i++; const [a, r] = PANCIA[i], [b, q] = PANCIA[i + 1], k = Math.min(1, Math.max(0, (y - a) / (b - a))); return Math.max((Math.hypot(x, z) - r - (q - r) * k) * 0.9, -0.056 - y, y - 0.062) }, posto: [-0.0262, 0.032, -0.0235] },
  disco: { forma: (x, y, z) => { const a = Math.hypot(x, z) - 0.0405, b = Math.abs(y) - 0.0135; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(0, Math.max(a, b)) }, posto: [-0.0315, 0.026, -0.03], assi: [[0, 1, 0], [-0.78, 0, 0.625], [0.625, 0, 0.78]], riposo: [40, 40, 24] },
})
export const LANCI = {
  granata: { nome: 'Granata', quante: 2, peso: 0.03, miccia: 2.6, raggio: 7.5 },
  granataNeve: { nome: 'Bomba di neve', quante: 3, peso: 0.04, miccia: 1.9, raggio: 7 },
  // peso 0: non esce dai cubi. Le altre le ha accese Fabio il 30 dicembre 2026
  fumogena: { nome: 'Fumogena', quante: 2, peso: 0.03, miccia: 1.5, raggio: 6, fumo: true },
  accecante: { nome: 'Accecante', quante: 2, peso: 0.03, miccia: 1.4, raggio: 8 },
  incendiaria: { nome: 'Incendiaria', quante: 2, peso: 0.025, miccia: 9, raggio: 3 },
  appiccicosa: { nome: 'Appiccicosa', quante: 2, peso: 0.025, miccia: 12, raggio: 5.5 },
  granataVernice: { nome: 'Granata di vernice', quante: 3, peso: 0, miccia: 12, raggio: 4, tinta: 0xe0246c }, // peso 0 finché la vernice non è su main e vista in partita (poi 0.03)
  botti: { nome: 'Scatola di botti', quante: 1, peso: 0.04, miccia: 2.2, raggio: 2.5 },
}
const G = 9.81, POSTO = new THREE.Matrix4()
/** In piedi con la cosa in mano: davanti alla pancia, il gomito piegato, non penzoloni. */
const regge = (F, k) => { const a = F.a[1]; misto(F.m[1], [0.24, a + 0.16, -0.26], k); misto(F.g[1], [0.7, -0.6, 0.3], k) }

/** Un passo di volo, rimbalzo e rotolata sul terreno. Torna vero se ha toccato. Serve anche all'arco di prova e alle prove. */
export function vola(q, dt, altezza) {
  q.vy -= G * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt
  const e = 0.25, h = altezza(q.x, q.z) + q.r; if (q.y >= h) return false
  let nx = altezza(q.x - e, q.z) - altezza(q.x + e, q.z), ny = 2 * e, nz = altezza(q.x, q.z - e) - altezza(q.x, q.z + e); const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l
  q.y = h; const vn = q.vx * nx + q.vy * ny + q.vz * nz; if (vn < 0) { const k = 1 + (vn < -1.6 ? q.molla ?? 0.32 : 0); q.vx -= k * vn * nx; q.vy -= k * vn * ny; q.vz -= k * vn * nz }
  const f = Math.exp(-dt * (vn < -1.6 ? 14 : q.attrito ?? 2.2)); q.vx *= f; q.vz *= f; q.vy *= f; return vn < -1.2 // sulla neve rotola: sul ripido continua piano
}

/** L'onda dello scoppio: un velo tondo che sfuma da tutte e due le parti e sta coricato sul pendio. */
function anello() { const g = new THREE.RingGeometry(0.5, 1, 72, 6).rotateX(-Math.PI / 2), p = g.attributes.position, c = new Float32Array(p.count * 4).fill(1); for (let i = 0; i < p.count; i++) { const r = (Math.hypot(p.getX(i), p.getZ(i)) - 0.5) / 0.5; c[i * 4 + 3] = r * r * Math.min(1, (1 - r) * 4) * 1.6 } g.setAttribute('color', new THREE.BufferAttribute(c, 4)); return g }
export class Granate {
  constructor({ mondo, suoni }) { Object.assign(this, { M: mondo, suoni, ho: null, volo: [], palle: [], gesti: new Gesti(), leve: [], pozze: [], botti: [], slavine: [], crateri: [], t: 0, gesto: new Lancio(), dopo: 9, premuto: false, dx: 0, dy: 0, k: 0 }); this.alt = (x, z) => mondo.altezza(x, z); vivo.su('rifugio', (e) => { this.alCaldo = !!e.dentro }) }
  crea(scena, scena3) {
    if (this.pronto) return; this.pronto = true; this.scena = scena; this.fumo = new Fumo(scena); this.cortina = new Cortina(scena, this.alt)
    this.punti = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, toneMapped: false, depthTest: true }), 30); this.punti.frustumCulled = false; this.punti.count = 0; scena.add(this.punti)
    this.cerchio = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff7a45, transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); this.cerchio.visible = false; scena.add(this.cerchio)
    this.nevi = new THREE.InstancedMesh(pallaPigiata(0.7), materiaNeve(), 12); this.nevi.frustumCulled = false; this.nevi.count = 0; this.nevi.castShadow = true; scena.add(this.nevi)
    this.lampo = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffe2a8, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); this.lampo.visible = false; this.lampoT = 9; scena.add(this.lampo); this.bianco = new LampoAccecante(scena)
    this.onda = new THREE.Mesh(anello(), new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); this.onda.visible = false; scena.add(this.onda); this.o = new THREE.Object3D()
  }
  trova(id) { this.ho = { id, n: LANCI[id].quante }; this.gesti.azzera(); modello(id); this.suoni.prepara?.(id); this.mostra?.(); return LANCI[id] }
  via() { this.ho = null; this.gesto.smetti(); if (this.inMano) this.inMano.visible = false; if (this.punti) { this.punti.count = 0; this.cerchio.visible = false } this.mostra?.() }
  comando({ che, giu, dx, dy }, attivo) {
    if (che === 'mira') { this.premuto = !!giu && attivo; if (dx !== undefined) this.dx = limita(dx, -1, 1); if (dy !== undefined) this.dy = limita(dy, -1, 1) } else if (che === 'spara' && giu && attivo && this.ho) this.lancio = true
  }
  /** La mano che lancia e la velocità: avanti e in su, con la tua velocità addosso. Se non stai mirando e davanti c'è un muro, si tira più alto. */
  tiro(d, mano, davanti = Infinity) { const a = d.rotta + this.dx * 0.95, [forte, su] = scavalca(11.5 + 4.5 * this.dy, 5.4 + 2.2 * this.dy, davanti), x = Math.sin(a), z = -Math.cos(a); return { x: mano.x, y: mano.y, z: mano.z, vx: x * forte + Math.sin(d.rotta) * d.v, vy: su + (d.vy ?? 0) * 0.5, vz: z * forte - Math.cos(d.rotta) * d.v, r: 0.05 } }
  /** Il braccio di chi lancia con il joystick: carica dietro la testa e frusta avanti. */
  /** A corpo già messo la granata torna fra le dita: nel lancio la mano fa anche 20 cm a fotogramma. La chiama cubi.js. */
  rimetti(T) { const g = this.inMano; if (g && this.gesto.attivo && this.gesto.partita) g.visible = false /* appena partita vola quella vera: se ne vedevano due */; if (g?.visible && this.ho && g.parent === T.gruppo) { T.dita.dove(1, PRESA[this.ho.id], POSTO); g.position.setFromMatrixPosition(POSTO); g.quaternion.setFromRotationMatrix(POSTO) } }
  vesti(p) {
    if (this.via01 > 0) p.sparisce = [p.sparisce?.[0] ?? 0, Math.max(p.sparisce?.[1] ?? 0, this.via01)]; const L = this.gesto, O = L.attivo ? L.ore : ORE[p.scalzo ? 'piedi' : 'sci'], u = Math.max(L.u ?? 0, L.partita ? 0 : O.carico * this.k), tiene = this.inMano?.visible && this.ho
    if (tiene) p.mani = [p.mani?.[0], PRESA[this.ho.id]]; else if (L.partita && L.u < O.parte + 0.06) p.mani = [p.mani?.[0], 'tesa']
    if (p.scalzo) { if (u > 0 || tiene) { const prima = p.inPiedi; p.inPiedi = (F) => { prima?.(F); if (u > 0) { const m = F.m[1].slice(), g = F.g[1].slice(), k = L.torna ? liscio(0, O.carico, u) : 1; lancia(F, u, L); if (k < 1) { misto(F.m[1], m, 1 - k); misto(F.g[1], g, 1 - k) } } else this.porta01 > 0 && regge(F, this.porta01) } } return } // a piedi il corpo intero: lancio.js
    lanciaInPista(p, this.chi ?? {}, tempi(u, L)) // il corpo intero: lancio-pista.js
  }

  passo(S, dt, scena, az, manoLibera) {
    this.t += dt; this.dopo += dt; const L = this.gesto; this.via01 = limita((this.via01 ?? 0) + (this.ho && manoLibera || L.attivo ? dt : -dt) / 0.24, 0, 1); this.porta01 = limita((this.porta01 ?? 0) + (this.inMano?.visible && this.ho ? dt : -dt) / 0.3, 0, 1); // la racchetta di quella mano
    const d = this.chi = S.d, h = this.ho, mano = az.mano?.(1), O = h && LANCI[h.id]
    if (h?.id === 'fumogena') this.cortina?.scalda(scena?.guardia, scena?.scenaAp); else if (h?.id === 'accecante') this.bianco?.scalda(scena?.guardia, scena?.scenaAp)
    const mira = !!h && this.premuto && !d.caduta && !d.trick; this.k = limita(this.k + (mira ? dt / 0.2 : -dt / 0.25), 0, 1)
    if (h && mano) {
      const g = this.inMano?.userData.id === h.id ? this.inMano : (this.inMano && (this.inMano.visible = false), this.inMano = this.miei?.[h.id] ?? ((this.miei ??= {})[h.id] = modello(h.id), this.miei[h.id].userData.id = h.id, scena.tu.gruppo.add(this.miei[h.id]), this.miei[h.id]))
      g.visible = manoLibera && !d.caduta && !(L.attivo && L.partita) && this.dopo > 0.3; /* la prossima si prende a gesto finito */ if (g.parent !== scena.tu.gruppo) scena.tu.gruppo.add(g); scena.tu.dita.dove(1, PRESA[h.id], POSTO); POSTO.decompose(g.position, g.quaternion, g.scale) // stretta fra le dita
      if (!d.caduta && !d.trick && manoLibera) { const e = this.gesti.leggi(S.m, 'lancio'); if (e) { this.lancio = true; this.dx = this.dy = 0 } }
      this.sicura(g, dt)
      if (this.lancio && !d.caduta && !d.trick && !L.carica && !(L.attivo && L.partita)) { this.lancio = false; this.attorno = posto((x, z) => this.M.urto(x, z), d.x, d.z, d.rotta, d.rotta + this.dx * 0.95); L.parti({ fretta: !!S.R?.extra?.inGiro?.svelto?.(), piedi: !!d.piedi, dietro: this.attorno.dietro, da: ORE[d.piedi ? 'piedi' : 'sci'].carico * this.k }); this.mirava = this.k > 0.3 } // chi stava già mirando è già carico
    } else this.lancio = false
    if (L.carica && (d.caduta || d.trick || !h || !manoLibera)) { if (d.caduta) L.tronca(); else L.smetti() } else if (d.caduta && L.attivo) L.tronca() // chi cade o viene preso mentre carica la tiene in mano
    if (L.passo(dt) && h && mano) { const q = this.tiro(d, this.libera(d, mano), this.mirava ? Infinity : this.attorno.davanti); this.butta(h.id, q); if (--h.n <= 0) this.via(); else this.mostra?.() }
    if (L.attivo) this.dopo = 0
    // l'arco: dove va e dove si ferma
    if (this.pronto) { const vedi = this.k > 0.3 && h && mano; this.punti.count = 0; this.cerchio.visible = !!vedi; if (vedi) { const q = this.tiro(d, this.libera(d, this.lascia(d))); let n = 0, giu = 0; for (let i = 0; i < 90 && n < 30; i++) { if (i % 2) this.rimbalza(q) /* anche l'arco sa dei muri */; if (vola(q, 1 / 45, this.alt) && ++giu === 1) { const c = this.cerchio; c.position.set(q.x, q.y + 0.12, q.z); c.scale.setScalar(O.raggio * 0.55); c.quaternion.setFromUnitVectors(V(0, 1, 0), V(this.alt(q.x - 1, q.z) - this.alt(q.x + 1, q.z), 2, this.alt(q.x, q.z - 1) - this.alt(q.x, q.z + 1)).normalize()); break } if (i % 3 === 0 && i > 5) { this.o.position.set(q.x, q.y, q.z); this.o.rotation.set(0, 0, 0); this.o.scale.setScalar(1 - n * 0.015); this.o.updateMatrix(); this.punti.setMatrixAt(n++, this.o.matrix) } } this.punti.count = n; this.punti.instanceMatrix.needsUpdate = true } }
    // in volo
    for (let i = this.volo.length - 1; i >= 0; i--) {
      const q = this.volo[i]; q.t += dt; if (q.id === 'incendiaria' || q.id === 'appiccicosa' || q.id === 'granataVernice') { this.tocca(S, scena, az, q, dt, i); continue } for (let k = 0; k < 2; k++) if (vola(q, dt / 2, this.alt)) { this.sbuffo(scena, q.x, q.y, q.z, 5); this.suoni.rimbalzo?.('neve', Math.hypot(d.x - q.x, d.z - q.z), az.panico?.pan?.(q) ?? 0, 1); if (q.id === 'botti') q.attrito = 7 }
      this.rimbalza(q)
      const v = Math.hypot(q.vx, q.vz); q.g.position.set(q.x, q.y, q.z); this.scattaLeva(q, dt); if (LANCI[q.id].fumo) { this.fuma(S, q, dt, v, i); continue } if (q.id !== 'botti' || q.t < 0.8) { q.g.rotation.x += v * dt * (q.id === 'botti' ? 0.5 : 5); q.g.rotation.y = Math.atan2(q.vx, q.vz) } else { q.g.rotation.x += -Math.sin(q.g.rotation.x) * dt * 9; q.g.rotation.z = 0 }
      if (q.id !== 'granataNeve' && Math.random() < dt * 26) this.fumo.lancia(FUMO, q.x, q.y + 0.06, q.z, caso(-0.2, 0.2), 0.5, caso(-0.2, 0.2), 0.05, 0.6, 0.75)
      if (q.t > q.miccia) { this.volo.splice(i, 1); q.g.visible = false; q.g.removeFromParent(); if (q.id === 'botti') this.accendi(q); else if (q.id === 'accecante') this.lampeggia(S, scena, az, q); else this.scoppia(S, scena, az, q.x, q.y, q.z, q.id) }
    }
    gela(dt, this.M.cielo?.h, this.M.nevicata?.addosso ?? 0, this.alCaldo, Math.min(1, (S.d.v ?? 0) / 25)); this.leveInGiro(dt); this.ardono(S, dt, az); this.nevica(S, dt, scena, az); this.festaDiBotti(S, dt, az); this.scivola(S, dt, scena, az)
  }
  /** Lampo, onda e fumo si spengono sempre, anche se sei su un mezzo o dentro una scena. */
  sfuma(dt) {
    if (this.pronto) { this.fumo.passo(dt); this.cortina.passo(dt); this.bianco.passo(dt); this.occhi?.passo(dt) }
    if (this.lampo?.visible) { this.lampoT += dt; const u = this.lampoT / 0.13; this.lampo.scale.setScalar(this.lampoR * (0.35 + u)); this.lampo.material.opacity = Math.max(0, 1 - u) * 0.9; if (u > 1) this.lampo.visible = false }
    if (this.onda?.visible) { this.ondaT += dt; const u = this.ondaT / 0.42, r = this.lampoR * (0.6 + 4.2 * u ** 0.6); this.onda.scale.set(r, 1, r); this.onda.material.opacity = 0.34 * Math.max(0, 1 - u); if (u > 1) this.onda.visible = false }
  }
  /** Contro un muro o un tronco torna indietro con poca forza. */
  rimbalza(q) { const M = q.y < this.alt(q.x, q.z) + 3 && this.M.urto(q.x, q.z); if (!M) q.urtato = 0; else if (!q.urtato) { const a = q.x - M[0], b = q.z - M[1], l = Math.hypot(a, b) || 1, vn = (q.vx * a + q.vz * b) / l; if (vn < 0) { q.vx -= 1.4 * vn * a / l; q.vz -= 1.4 * vn * b / l } q.urtato = 1 } }
  /** Dove la mano lascerà la cosa: l'arco parte da lì, non dal braccio carico dietro. */
  lascia(d) { const [r, h, f] = d.piedi ? [0.2, 1.72, 0.4] : d.attrezzo === 'tavola' ? [0.5, 1.9, 0.5] : [0.45, 1.95, 0.6], s = Math.sin(d.rotta), c = Math.cos(d.rotta); return V(d.x + c * r + s * f, (d.y ?? this.alt(d.x, d.z)) + h, d.z + s * r - c * f) }
  /** Da dove parte: la mano, ma se la mano è finita oltre un muro si torna verso il petto. */
  libera(d, m) { for (let k = 0; k < 1; k += 0.25) { const x = m.x + (d.x - m.x) * k, z = m.z + (d.z - m.z) * k; if (!this.M.urto(x, z)) return V(x, m.y, z) } return V(d.x, m.y, d.z) }
  butta(id, q) { const g = modello(id); this.scena.add(g); g.visible = true; if (!g.userData.pezzi?.leva && g.userData.pezzi?.spina) g.userData.pezzi.spina.visible = false; g.position.set(q.x, q.y, q.z); Object.assign(q, { id, g, t: 0, miccia: LANCI[id].miccia, r: id === 'granata' ? 0.036 : id === 'botti' ? 0.02 : id === 'fumogena' ? 0.032 : id === 'accecante' ? 0.027 : id === 'incendiaria' || id === 'granataVernice' ? 0.034 : id === 'appiccicosa' ? 0.018 : 0.058, molla: id === 'granataNeve' ? 0.1 : 0.32 }); this.volo.push(q); return q }
  /** In mano: caricando il lancio la spina si sfila, la leva resta ferma sotto le dita. Se ci ripensi, torna. */
  sicura(g, dt) { const s = g.userData.pezzi?.spina; if (!s) return; const prima = g.userData.sfilata ?? 0, v = (g.userData.sfilata = limita((g.userData.sfilata ?? 0) + (this.k > 0.5 ? dt / 0.22 : -dt / 0.3), 0, 1)); if (prima < 0.5 && v >= 0.5) this.suoni.spoletta?.(); s.position.z = 0.030 * v; s.rotation.z = 0.5 * v; s.visible = v < 0.98 }
  /** Appena fuori dalla mano la leva scatta, gira sulla cerniera e vola via per conto suo. */
  scattaLeva(q, dt) {
    const P = q.g.userData.pezzi, l = P?.leva; if (!l || q.senzaLeva) return; P.spina.visible = false; if (!l.rotation.z) this.suoni.leva?.(); l.rotation.z -= dt * 26; if (l.rotation.z > -1.9) return; q.senzaLeva = true
    const w = l.getWorldPosition(V()), r = l.getWorldQuaternion(new THREE.Quaternion()); this.scena.attach(l); l.position.copy(w); l.quaternion.copy(r); this.leve.push({ g: l, x: w.x, y: w.y, z: w.z, vx: q.vx * 0.55 + caso(-1.2, 1.2), vy: q.vy * 0.5 + 2.2, vz: q.vz * 0.55 + caso(-1.2, 1.2), r: 0.006, molla: 0.15, attrito: 9, giro: caso(14, 22), t: 0 }); if (this.leve.length > 6) this.leve.shift().g.removeFromParent()
  }
  leveInGiro(dt) { for (let i = this.leve.length - 1; i >= 0; i--) { const q = this.leve[i]; q.t += dt; if (q.t > 25) { q.g.removeFromParent(); this.leve.splice(i, 1); continue } if (q.ferma) continue; const tocca = vola(q, dt, this.alt), v = Math.hypot(q.vx, q.vy, q.vz); q.g.position.set(q.x, q.y, q.z); if (tocca) q.giro *= 0.4; q.g.rotateZ(q.giro * dt); q.giro *= Math.exp(-dt * (q.t > 0.6 ? 3 : 0.4)); if (q.t > 1 && v < 0.25) q.ferma = true } }
  /** La lattina: in aria capriola, sulla neve rotola sul fianco lungo il pendio, sfiata dai fori, poi resta lì spenta e annerita. */
  fuma(S, q, dt, v, i) {
    const suolo = q.y - this.alt(q.x, q.z) < q.r + 0.04, a = (q.asse ??= V(1, 0, 0)), Q = q.g.quaternion
    if (!suolo) { q.g.rotateX(dt * 9); q.g.rotateZ(dt * 3) } else { if (v > 0.15) a.set(-q.vz / v, 0, q.vx / v); const su = V(0, 1, 0).applyQuaternion(Q); if (su.dot(a) < 0) a.negate(); Q.premultiply(new THREE.Quaternion().setFromUnitVectors(su, su.clone().lerp(a, Math.min(1, dt * 9)).normalize())); Q.premultiply(new THREE.Quaternion().setFromAxisAngle(V(q.vz, 0, -q.vx).normalize(), v * dt / q.r)) }
    const t = q.t - q.miccia; if (t < 0) return; const lon = Math.hypot(S.d.x - q.x, S.d.z - q.z), forza = t > CORTINA.dura ? 0 : Math.min(1, t * 3) * Math.min(1, (CORTINA.dura - t) / 1.5); if (!q.accesa) { q.accesa = true; if (!this.suoni.soffia && lon < 60) this.suoni.sibilo(0) } if (forza || !q.zitta) { this.suoni.soffia?.(q, forza, lon, 0); q.zitta = !forza }
    if (t < CORTINA.dura) { const b = V(0, 1, 0).applyQuaternion(Q), l = Math.hypot(b.x, b.z) || 1; this.cortina.soffia(q, dt, b.x / l, b.z / l, forza); q.vx -= b.x * dt * 0.5; q.vz -= b.z * dt * 0.5 } // il soffio la spinge appena
    else if (t > CORTINA.dura + 14) { q.g.removeFromParent(); this.volo.splice(i, 1) }
  }
  sbuffo(scena, x, y, z, n) { for (let k = 0; k < n; k++) scena.fxAp.sp.lancia(x, y, z, caso(-1.5, 1.5), caso(0.8, 2.6), caso(-1.5, 1.5), k % 3 ? 0.03 : 0.14, k % 3 ? GRANELLO : NUVOLA, y - 0.05) }

  /** Quelle che non rimbalzano: la fiasca e la palla di vernice si rompono al primo tocco, l'appiccicosa resta dove arriva. */
  tocca(S, scena, az, q, dt, i) {
    const d = S.d, dist = Math.hypot(d.x - q.x, d.z - q.z), pan = az.panico?.pan?.(q) ?? 0; let fermo = false
    if (!q.presa) {
      const vx = q.vx, vz = q.vz; for (let k = 0; k < 4 && !fermo; k++) { const y0 = q.y; q.vy -= G * dt / 4; q.x += q.vx * dt / 4; q.y += q.vy * dt / 4; q.z += q.vz * dt / 4; const h = this.alt(q.x, q.z); fermo = q.y <= h + q.r || (q.y < h + 3 && !!this.M.urto(q.x, q.z)); if (fermo && y0 > h) q.y = Math.max(q.y, h + q.r * 0.6) }
      const m = q.t > 0.12 ? mezzoToccato(this.M.mezzi?.lista, q) : null; fermo ||= !!m; q.g.rotation.x += dt * (q.id === 'appiccicosa' ? 3 : 7); q.g.rotation.y += dt * 5
      if (fermo && q.id === 'incendiaria') { this.volo.splice(i, 1); q.g.removeFromParent(); this.rompiFiasca(S, scena, az, q, vx, vz, dist, pan); return }
      if (fermo && q.id === 'granataVernice') { this.volo.splice(i, 1); q.g.removeFromParent(); this.rompiVernice(S, scena, az, q, vx, vz, m, dist, pan); return }
      if (fermo) { attacca(q, m); q.fatti = 0; this.suoni.attacca?.(dist, pan); this.sbuffo(scena, q.x, q.y, q.z, m ? 0 : 6); const e = 0.4, n = m || q.y > this.alt(q.x, q.z) + 0.2 ? V(-vx, 1, -vz).normalize() : V(this.alt(q.x - e, q.z) - this.alt(q.x + e, q.z), 2 * e, this.alt(q.x, q.z - e) - this.alt(q.x, q.z + e)).normalize(); q.g.quaternion.setFromUnitVectors(V(0, 1, 0), n) }
    } else { segue(q); const t = q.t - q.t0, n = scatti(t); if (n > q.fatti) { q.fatti = n; q.luce = 0.09; this.suoni.conta?.(dist, pan) } q.luce = (q.luce ?? 0) - dt; if (q.luce > 0) this.fumo.lancia(SCINTILLA, q.x, q.y + 0.03, q.z, 0, 0, 0, 0.05, 0.05, 1, 0.12, 0.08); if (t > VENTOSA.conta) { this.volo.splice(i, 1); q.g.removeFromParent(); this.scoppia(S, scena, az, q.x, q.y, q.z, q.id); return } }
    q.g.position.set(q.x, q.y, q.z); if (q.t > LANCI[q.id].miccia) { this.volo.splice(i, 1); q.g.removeFromParent() }
  }
  /** La gomma cede e la vernice va avanti col lancio. Le macchie le fa vernice-gioco.js: azione.js mette qui `vernice`; se non c'è, si sente e basta. */
  rompiVernice(S, scena, az, q, vx, vz, mezzo, dist, pan) {
    const L = az.armi?.bersagli(S, az.carabinieri?.lista) ?? [], neve = !mezzo && q.y < this.alt(q.x, q.z) + 0.2; if (neve) this.sbuffo(scena, q.x, q.y, q.z, 8)
    this.suoni.spiaccica?.(neve ? 'neve' : 'legno', dist, pan); if (vicinoAiPiccoli(L, q.x, q.z)) return // bambini, allievi e maestri vicini: si affloscia nella neve, nessuna goccia
    this.vernice?.({ x: q.x, y: q.y, z: q.z, vx, vz, colore: LANCI.granataVernice.tinta, raggio: LANCI.granataVernice.raggio })
  }
  rompiFiasca(S, scena, az, q, vx, vz, dist, pan) {
    const F = this.fumo, L = az.armi?.bersagli(S, az.carabinieri?.lista) ?? []; for (let k = 0; k < 16; k++) scena.fxAp.sp.lancia(q.x, q.y + 0.1, q.z, vx * 0.2 + caso(-2.5, 2.5), caso(1, 4), vz * 0.2 + caso(-2.5, 2.5), caso(0.02, 0.05), GRANELLO, q.y - 0.05)
    if (vicinoAiPiccoli(L, q.x, q.z)) { for (let k = 0; k < 10; k++) F.lancia(FUMO, q.x, q.y + 0.15, q.z, caso(-0.6, 0.6), caso(0.4, 1.2), caso(-0.6, 0.6), caso(0.25, 0.5), caso(1, 2), 0.7, 0.72, 0.76); return } // bambini vicini: la neve la spegne prima che prenda
    const p = new Pozza(q.x, q.y, q.z, vx, vz, this.alt); this.pozze.push(p); for (let k = 0; k < 26; k++) { const a = Math.random() * 6.283, r = caso(1, 5); F.lancia(FUOCO, q.x, q.y + 0.2, q.z, Math.cos(a) * r + vx * 0.25, caso(0.8, 4), Math.sin(a) * r + vz * 0.25, caso(0.3, 0.8), caso(0.25, 0.6), 1, 0.52, 0.13) }
    this.suoni.brucia?.(p, 1, dist, pan); vivo.manda('paura', { x: q.x, z: q.z, r: 45, perche: 'botto' }); vivo.manda('reato', { tipo: 'sparo', x: q.x, z: q.z, gravita: 2 })
  }
  /** Le pozze accese: si allargano, colano, scaldano chi ci passa. */
  ardono(S, dt, az) {
    if (!this.pozze.length) return; const d = S.d, L = az.armi?.bersagli(S, az.carabinieri?.lista) ?? [], inc = this.M.mezzi?.danni?.inc
    for (let i = this.pozze.length - 1; i >= 0; i--) {
      const p = this.pozze[i], c = p.F[0]; p.passo(dt); const l = Math.hypot(c.x - d.x, c.z - d.z), forza = Math.max(...p.F.map((f) => f.forza)); if (p.F.some((f) => vicinoAiPiccoli(L, f.x, f.z, 6))) p.spegni()
      if (p.finita) { this.suoni.brucia?.(p, 0, l, 0); this.pozze.splice(i, 1); continue } this.suoni.brucia?.(p, forza, l, az.panico?.pan?.(c) ?? 0)
      if (inc) p.disegna(inc, dt, l); else for (const f of p.F) if (Math.random() < dt * 24 * f.forza) this.fumo.lancia(FUOCO, f.x + caso(-f.r, f.r), f.y + 0.1, f.z + caso(-f.r, f.r), caso(-0.2, 0.2), caso(1, 2.4), caso(-0.2, 0.2), caso(0.25, 0.55), caso(0.3, 0.6), 1, 0.52, 0.13)
      for (const q of L) if (!q.vietato && (q.tipo === 'gente' || q.tipo === 'carabiniere') && !p.presi.has(q.o) && p.brucia(q.x, q.y, q.z)) { p.presi.add(q.o); const vx = q.x - c.x, vz = q.z - c.z, n = Math.hypot(vx, vz) || 1; az.travolto(S, q.tipo, q.o, { x: q.x, y: q.y + 0.6, z: q.z, vx: vx / n * 2.4, vy: 1, vz: vz / n * 2.4, come: 'palla', forza: 0.6, k: 0.3 }) }
      if (!d.caduta && (p.scotta = (p.scotta ?? 0) - dt) < 0 && p.brucia(d.x, d.y ?? this.alt(d.x, d.z), d.z)) { p.scotta = 0.9; az.ferite = limita((az.ferite ?? 0) + 0.16, 0, 1); az.dolore = 1; d.scossa = Math.min(1.2, (d.scossa ?? 0) + 0.4); d.v *= 0.85 }
    }
  }
  /** L'accecante: un lampo, una rosa di scintille, il fischio. Non butta giù nessuno e non ferisce. */
  lampeggia(S, scena, az, q) {
    const l = { x: q.x, y: q.y + 0.15, z: q.z }, d = S.d, c = scena.c, F = this.fumo, dir = c.getWorldDirection(V()), k = preso(l, c.position.x, c.position.y, c.position.z, dir.x, dir.z), n = V(l.x, l.y, l.z).project(c), davanti = n.z < 1 && Math.abs(n.x) < 1.2, dist = Math.hypot(d.x - q.x, d.z - q.z)
    { const h = (a, b) => this.alt(l.x + a, l.z + b); this.bianco.parte(l.x, l.y + 0.2, l.z, (h(2, 0) - h(-2, 0)) / 4, (h(0, 2) - h(0, -2)) / 4) }
    for (let i = 0; i < 70; i++) { const u = caso(-0.1, 1), a = Math.random() * 6.283, w = Math.sqrt(1 - u * u), v = caso(6, 17); F.lancia(SCINTILLA, l.x, l.y, l.z, Math.cos(a) * w * v, u * v, Math.sin(a) * w * v, caso(0.04, 0.09), caso(0.18, 0.55), 1, 0.97, 0.9) }
    { const inc = this.M.mezzi?.danni?.inc_, caldo = inc?.caldo; for (let i = 0; i < 16; i++) { const a = i * 2.4 + Math.random(), v = caso(0.4, 1.8), g = caso(0.4, 0.55); if (caldo) inc.sbuffo(l.x + Math.cos(a) * 0.15, l.y + caso(0.1, 0.5), l.z + Math.sin(a) * 0.15, Math.cos(a) * v, caso(0.5, 1.9), Math.sin(a) * v, caso(0.18, 0.35), caso(0.9, 1.7), caso(2.2, 4.6), caso(0.2, 0.3), caso(0.4, 0.62)); else F.lancia(FUMO, l.x, l.y + 0.2, l.z, Math.cos(a) * v, caso(0.6, 2), Math.sin(a) * v, caso(0.4, 0.9), caso(1.6, 3), g, g, g * 1.03, 0.05) } } // il fumo grigio che resta
    this.sbuffo(scena, l.x, l.y, l.z, 22); (this.occhi ??= new Occhi()).colpo(k, davanti ? n.x * 0.5 + 0.5 : 0.5, davanti ? 0.5 - n.y * 0.5 : 0.5); if (this.suoni.acceca) this.suoni.acceca(dist, az.panico?.pan?.(q) ?? 0, k); else { this.suoni.scoppietta(dist * 0.4); if (k > 0.2) this.suoni.ovatta(k) }
    accecaAgenti(az.carabinieri?.caccia, l); copronoGliOcchi(az.armi?.bersagli(S, az.carabinieri?.lista) ?? [], l); vivo.manda('paura', { x: q.x, z: q.z, r: 30, perche: 'botto' })
  }

  /** Lo scoppio. `az` è l'azione: sa chi c'è intorno e come farlo cadere. */
  scoppia(S, scena, az, x, y, z, id) {
    this.crea(this.M.scena, this.M.scena) // un mezzo può scoppiare prima che qualcuno abbia lanciato niente
    const neve = id === 'granataNeve', R0 = LANCI[id].raggio, sp = scena.fxAp.sp, d = S.d, nevoso = this.M.brecce?.attorno?.(x, y, z) ?? 1,  dist = Math.hypot(d.x - x, (d.y ?? y) - y, d.z - z), F = this.fumo
    if (neve) this.suoni.neve(); else this.suoni.botto(dist); if (!neve) { this.lampo.position.set(x, y + 0.4, z); this.lampoR = 1.5; this.lampoT = 0; this.lampo.visible = !this.M.mezzi?.danni?.inc_?.caldo }
    this.onda.position.set(x, y + 0.35, z); { const h = (a, b) => this.M.altezza(x + a, z + b); this.onda.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(h(-3, 0) - h(3, 0), 6, h(0, -3) - h(0, 3)).normalize()) }  this.lampoR = 1.5; this.ondaT = 0; this.onda.visible = true
    for (let k = 0; k < 150 * nevoso; k++) { const a = Math.random() * 6.283, q = Math.random() ** 0.7, su = caso(5, neve ? 9 : 19) * (1 - q * 0.62), r = q * caso(3, neve ? 9 : 7); sp.lancia(x + Math.cos(a) * 0.4, y + 0.1, z + Math.sin(a) * 0.4, Math.cos(a) * r, su, Math.sin(a) * r, k % 3 ? caso(0.03, 0.09) : caso(0.5, 1.25), k % 3 ? GRANELLO : NUVOLA, y - 0.1, 1) }
    for (let k = 0; k < 36 * nevoso; k++) { const a = k / 36 * 6.283, r = caso(7, 12); sp.lancia(x + Math.cos(a), y + 0.15, z + Math.sin(a), Math.cos(a) * r, caso(0.4, 1.8), Math.sin(a) * r, caso(0.35, 0.8), NUVOLA, y - 0.1, 0.9) }
    const inc = neve || this.senzaSegno ? null : this.M.mezzi?.danni?.inc; if (inc) inc.scoppio(x, y, z, 0.85) // la palla di fuoco e il fumo nero sono quelli dei mezzi: src/incendio.js
    if (!neve) {
      if (!inc && !this.senzaSegno) {
      // prima la palla di fuoco, che si gonfia e sale; il fumo nasce dentro di lei un attimo dopo e la copre
      for (let k = 0; k < 26; k++) { const a = Math.random() * 6.283, u = caso(0, 1), r = caso(2, 9) * (1 - u * 0.6); F.lancia(FUOCO, x + Math.cos(a) * 0.3, y + 0.4 + u * 0.5, z + Math.sin(a) * 0.3, Math.cos(a) * r, 1 + u * 9, Math.sin(a) * r, caso(0.7, 1.5), caso(0.28, 0.62), 1, 0.52, 0.13) }
      for (let k = 0; k < 30; k++) { const a = Math.random() * 6.283, r = caso(0.3, 3), g = caso(0.13, 0.36), h = caso(0, 1); F.lancia(FUMO, x + Math.cos(a) * 0.8, y + 0.6 + h * 1.8, z + Math.sin(a) * 0.8, Math.cos(a) * r, caso(2, 6), Math.sin(a) * r, caso(0.8, 1.7), caso(2, 4.4), g * 1.04, g, g * 0.98, caso(0.12, 0.4)) }
      }
      for (let k = 0; k < 44; k++) { const a = Math.random() * 6.283, r = caso(3, 15); F.lancia(SCINTILLA, x, y + 0.3, z, Math.cos(a) * r, caso(2, 11), Math.sin(a) * r, caso(0.07, 0.15), caso(0.4, 1.1), 1, 0.6, 0.2) }
      if (!this.senzaSegno && !inc?.scopre(x, y, z, 1) && nevoso === 1) this.cratere(x, z, 1.9) // chi brucia lascia il suo segno: src/incendio.js
    }
    d.scossa = Math.min(1.6, (d.scossa ?? 0) + (neve ? 0.4 : 1.6) / (1 + dist / 9)); if (!neve && dist < 16) this.suoni.ovatta(1 - dist / 16)
    // la spinta: più vicino, più forte; chi ha un muro in mezzo la sente meno
    const colpisci = (tipo, o, px, py, pz) => { const ax = px - x, az2 = pz - z, l = Math.hypot(ax, az2), k = 1 - l / R0; if (k <= 0 || Math.abs(py - y) > 5) return; const f = (neve ? 3.4 : 8.5) * (0.35 + 0.65 * k), ux = ax / (l || 1), uz = az2 / (l || 1); az.travolto(S, tipo, o, { x: px, y: py + 0.9, z: pz, vx: ux * f, vy: (neve ? 1.6 : 4.6) * k + 1, vz: uz * f, come: neve ? 'palla' : 'botto', forza: 0.5 + k, k }) }
    for (const q of az.armi?.bersagli(S, az.carabinieri?.lista) ?? []) if (!q.vietato && q.tipo !== 'cubo') colpisci(q.tipo, q.o, q.x, q.y, q.z); else if (q.tipo === 'cubo' && Math.hypot(q.x - x, q.z - z) < R0 * 0.6) az.armi.rompi('cubo', q.o, V(q.x - x, 0, q.z - z).normalize())
    for (const p of this.M.persone?.vicine?.(x, z, R0, []) ?? []) colpisci('festa', p, p.x, p.y, p.z); for (const p of [...bestie(this.M, x, z, R0)]) colpisci('animale', p.rif, p.x, p.petto - 0.9, p.z)
    for (const q of this.M.segni?.qui ?? []) { const l = Math.hypot(q.x - x, q.z - z); if (l < R0 * 1.2 && !q.via) { const f = 26 * (1 - l / R0 / 1.3) / Math.max(l, 0.2); colpetto(q.colpo ??= palo(), (q.x - x) * f, (q.z - z) * f); this.M.segni.piegate.add(q) } }
    az.armi?.scrollaRami({ x, z }, scena, neve ? 0.4 : 1.6); this.M.boschi?.carico.vampata?.(x, z, neve ? 3 : 9, neve ? 900 : 9000); this.M.urti?.scoppio(x, z, R0, neve ? 4 : 17); if (!neve) { this.M.brecce?.scoppio(x, y + 0.15, z); this.M.crolli?.colpo(x, y, z) } this.M.persone?.sfuse?.scoppio(x, y, z, R0, neve ? 4 : 13)
    if (dist < R0 * 0.75 && !d.caduta) { d.immune = 0; const era = d.v; if (cadi(d, neve ? 'valanga' : 'botto', (d.x - x) * Math.cos(d.rotta) + (d.z - z) * Math.sin(d.rotta) > 0 ? 1 : -1)) { d.v = Math.max(era, 7); if (!neve) az.ferito?.(S, 0.3 * (1 - dist / R0), x, z) } }
    vivo.manda('botto', { x, y, z, r: R0, forza: neve ? 0.4 : 1, tipo: id }); vivo.manda('paura', { x, z, r: neve ? 18 : 130, perche: 'botto' }); if (!neve) vivo.manda('reato', { tipo: 'sparo', x, z, gravita: 2 })
    this.stacca(x, y, z, neve ? 0.25 : 1)
  }
  /** Il segno sulla neve: buca annerita, raggiera, bordo rialzato in luce e in ombra. */
  cratere(x, z, r) {
    if (!this.tela) { const L = 256, c = document.createElement('canvas'); c.width = c.height = L; const g = c.getContext('2d'), I = g.createImageData(L, L), h = (n) => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v) }, rum = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), p = (i, j) => h(i * 1.31 + j * 7.77 + 0.5); return (p(i, j) * (1 - a) + p(i + 1, j) * a) * (1 - b) + (p(i, j + 1) * (1 - a) + p(i + 1, j + 1) * a) * b }
      for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) { const u = i / L * 2 - 1, v = j / L * 2 - 1, a = Math.atan2(v, u), q = Math.hypot(u, v), X = Math.cos(a), Y = Math.sin(a), grana = rum(u * 9, v * 9) * 0.6 + rum(u * 23, v * 23) * 0.4
        // la raggiera non è una stella: lingue larghe e strette, ognuna lunga a modo suo, sfrangiate dalla grana
        const lingue = rum(X * 2.3 + 5, Y * 2.3 + 5) * 0.5 + rum(X * 7 + 9, Y * 7) * 0.32 + rum(X * 19, Y * 19 + 4) * 0.18, fin = 0.42 + 0.6 * lingue + (grana - 0.5) * 0.16, orlo = 0.36 + 0.09 * (rum(X * 3, Y * 3 + 8) - 0.5) + 0.05 * (grana - 0.5), buca = 1 - THREE.MathUtils.smoothstep(q, orlo * 0.45, orlo)
        const sporco = (1 - THREE.MathUtils.smoothstep(q, fin * 0.35, fin)) * (0.35 + 0.65 * THREE.MathUtils.smoothstep(lingue + grana * 0.4, 0.45, 0.95)), zolle = q > orlo ? THREE.MathUtils.smoothstep(rum(u * 31 + 3, v * 31), 0.74, 0.8) * (1 - q) * 0.9 : 0, n = h(i * 13 + j * 777) * 0.12, luce = Math.exp(-(((q - orlo - 0.03) / 0.07) ** 2)) * (u * -0.56 + v * 0.68) / (q || 1), dentro = buca * (u * 0.5 - v * 0.55) * 0.8
        const k = (0.5 + luce * 0.34 + dentro * 0.4) * (1 - 0.6 * sporco - 0.15 * buca) * (1 - n * sporco) * (1 - zolle * 0.7); const f = q > 0.96 ? 0 : 1 - THREE.MathUtils.smoothstep(q, 0.8, 0.96), w = 0.5 + (k - 0.5) * f, o = (j * L + i) * 4; I.data[o] = w * 255; I.data[o + 1] = (w - sporco * f * 0.01) * 255; I.data[o + 2] = Math.min(255, (w + 0.012 * (1 - sporco) * f * buca) * 255); I.data[o + 3] = 255 }
      g.putImageData(I, 0, 0); this.tela = new THREE.CanvasTexture(c); this.matC = new THREE.MeshBasicMaterial({ map: this.tela, transparent: true, depthWrite: false, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }); this.tela.colorSpace = THREE.NoColorSpace; this.matC.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <colorspace_fragment>', '') } }
    let m = this.crateri.length >= 8 ? this.crateri.shift() : null; if (!m) { m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2, 14, 14).rotateX(-Math.PI / 2), this.matC); m.renderOrder = 2; this.scena.add(m) } this.crateri.push(m)
    const p = m.geometry.attributes.position, q = this.quota ?? this.alt, y0 = q(x, z); m.position.set(x, y0, z); for (let i = 0; i < p.count; i++) { const a = -1 + 2 * (i % 15) / 14, b = -1 + 2 * Math.floor(i / 15) / 14; p.setXYZ(i, a * r * 1.5, q(x + a * r * 1.5, z + b * r * 1.5) - y0 + 0.02, b * r * 1.5) } p.needsUpdate = true; m.geometry.computeBoundingSphere()
  }

  // ───────── Le palle dello sparaneve
  palla(q) { if (this.palle.length < 12) this.palle.push({ ...q, r: 0.13, t: 0 }) }
  nevica(S, dt, scena, az) {
    if (!this.pronto) return; const P = this.palle
    for (let i = P.length - 1; i >= 0; i--) {
      const q = P[i]; q.t += dt; let fine = q.t > 4
      if (Math.random() < dt * 70) scena.fxAp?.sp.lancia(q.x, q.y, q.z, q.vx * 0.25 + caso(-0.4, 0.4), q.vy * 0.2 + caso(-0.3, 0.5), q.vz * 0.25 + caso(-0.4, 0.4), caso(0.012, 0.03), GRANELLO, this.alt(q.x, q.z)) // perde farina per strada
      for (let k = 0; k < 4 && !fine; k++) { const h = dt / 4, x0 = q.x, y0 = q.y, z0 = q.z; q.vy -= G * h; q.x += q.vx * h; q.y += q.vy * h; q.z += q.vz * h
        for (const b of az.armi.bersagli(S, az.carabinieri?.lista)) if (!b.vietato && !(this.corpoVero && b.tipo === 'gente') && Math.hypot(b.x - q.x, b.z - q.z) < b.r + 0.24 && q.y > b.y - 0.1 && q.y < b.y + b.alto + 0.15) { fine = true; const l = Math.hypot(q.vx, q.vz) || 1; if (b.tipo === 'cubo' || b.tipo === 'pupazzo') az.armi.rompi(b.tipo, b.o, V(q.vx / l, 0, q.vz / l)); else az.travolto(S, b.tipo, b.o, { x: q.x, y: q.y, z: q.z, vx: q.vx / l * 3.2, vy: 1, vz: q.vz / l * 3.2, come: 'palla', forza: 0.7, k: 0.5 }); break }
        if (!fine && !this.corpoVero) { const p = this.M.persone?.mira?.(x0, y0, z0, (q.x - x0) / (Math.hypot(q.x - x0, q.y - y0, q.z - z0) || 1), (q.y - y0) / (Math.hypot(q.x - x0, q.y - y0, q.z - z0) || 1), (q.z - z0) / (Math.hypot(q.x - x0, q.y - y0, q.z - z0) || 1), Math.hypot(q.x - x0, q.y - y0, q.z - z0) + 0.2); if (p) { fine = true; az.travolto(S, 'festa', p.rif, { x: q.x, y: q.y, z: q.z, vx: q.vx * 0.1, vy: 1, vz: q.vz * 0.1, come: 'palla', forza: 0.7, k: 0.5 }) } }
        if (!fine) { const b = this.M.krampusVicino?.(q.x, q.z, 0.45); if (b && q.y > b.y - 0.1 && q.y < b.y + b.alto + 0.1) { fine = true; if (!vicinoAiPiccoli(az.armi.bersagli(S, az.carabinieri?.lista), q.x, q.z)) { const l = Math.hypot(q.vx, q.vz) || 1; vivo.manda('krampus:colpisci', { id: b.id, x: q.x, z: q.z, r: 0.6, danno: 6, arma: 'palla', botta: { che: 'palla', dove: q.y > b.y + b.alto * 0.78 ? 'testa' : q.y > b.y + b.alto * 0.45 ? 'petto' : 'coscia', x: q.vx / l, z: q.vz / l, da: { x: x0, y: y0, z: z0 }, a: { x: q.x + q.vx / l * 0.3, y: q.y, z: q.z + q.vz / l * 0.3 }, forza: 0.5 } }) } } }
        if (!fine && (q.y < this.alt(q.x, q.z) || (k === 0 && q.y < this.alt(q.x, q.z) + 4 && this.M.urto(q.x, q.z)))) fine = true }
      if (fine) { this.sbuffo(scena, q.x, q.y + 0.05, q.z, 16); this.suoni.colpito(0.5 / (1 + Math.hypot(S.d.x - q.x, S.d.z - q.z) / 20)); P.splice(i, 1) }
    }
    const o = this.o; P.forEach((q, i) => { o.position.set(q.x, q.y, q.z); o.rotation.set(q.t * 9, q.t * 7, 0); o.scale.setScalar(Math.min(q.r, 0.078 + 0.22 * q.t)); o.updateMatrix(); this.nevi.setMatrixAt(i, o.matrix) }); this.nevi.count = P.length; if (P.length) this.nevi.instanceMatrix.needsUpdate = true
  }

  // ───────── La scatola di botti: fontane e razzi per sei secondi
  accendi(q) { this.scena.add(q.g); q.g.visible = true; q.g.rotation.set(0, q.g.rotation.y, 0); this.botti.push({ ...q, t: 0, prossimo: 0.2 }); vivo.manda('botto', { x: q.x, y: q.y, z: q.z, r: 2.5, forza: 0.1, tipo: 'botti' }) }
  festaDiBotti(S, dt, az) {
    const TINTE = [[1, 0.25, 0.2], [0.3, 0.6, 1], [0.35, 1, 0.45], [1, 0.8, 0.25], [1, 0.35, 0.85]], F = this.fumo
    for (let i = this.botti.length - 1; i >= 0; i--) {
      const b = this.botti[i]; b.t += dt; const dist = Math.hypot(S.d.x - b.x, S.d.z - b.z)
      if (b.t < 6.5) { for (let k = 0; k < dt * 110; k++) F.lancia(SCINTILLA, b.x + caso(-0.1, 0.1), b.y + 0.2, b.z + caso(-0.1, 0.1), caso(-0.9, 0.9), caso(3.5, 6.5), caso(-0.9, 0.9), 0.09, caso(0.4, 0.8), 1, 0.75, 0.35); if ((b.prossimo -= dt) < 0) { b.prossimo = caso(0.35, 0.7); (b.razzi ??= []).push({ x: b.x, y: b.y + 0.3, z: b.z, vx: caso(-3, 3), vy: caso(14, 18), vz: caso(-3, 3), t: 0, c: TINTE[Math.random() * 5 | 0] }); this.suoni.sibilo(0) } }
      for (const r of b.razzi ?? []) { if (r.t < 0) continue; r.t += dt; r.vy -= 9 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt; F.lancia(SCINTILLA, r.x, r.y, r.z, 0, -1, 0, 0.09, 0.35, 1, 0.7, 0.3); if (r.t > 1.15) { r.t = -1; this.suoni.scoppietta(dist); for (let k = 0; k < 64; k++) { const u = caso(-1, 1), a = Math.random() * 6.283, w = Math.sqrt(1 - u * u), v = caso(6.5, 8.5); F.lancia(SCINTILLA, r.x, r.y, r.z, Math.cos(a) * w * v, u * v, Math.sin(a) * w * v, 0.3, caso(1, 1.7), ...r.c) } } }
      if (b.t > 9) { b.g.removeFromParent(); this.botti.splice(i, 1) }
    }
  }

  // ───────── La valanghetta: solo fuori dal battuto, sul ripido, dopo un botto vero
  stacca(x, y, z, forza) {
    const e = 4, gx = (this.alt(x + e, z) - this.alt(x - e, z)) / (2 * e), gz = (this.alt(x, z + e) - this.alt(x, z - e)) / (2 * e), p = Math.hypot(gx, gz); if (p < 0.5 || forza < 0.5 || this.slavine.length || this.M.piste.vicina(x, z, this.pv ??= {}).margine > -4) return false
    this.slavine.push({ x, z, vx: -gx / p * 4, vz: -gz / p * 4, t: 0, largo: 5, presi: new Set() }); return true
  }
  scivola(S, dt, scena, az) {
    const sp = scena.fxAp.sp, d = S.d
    for (let i = this.slavine.length - 1; i >= 0; i--) {
      const s = this.slavine[i], e = 3; s.t += dt; const gx = (this.alt(s.x + e, s.z) - this.alt(s.x - e, s.z)) / (2 * e), gz = (this.alt(s.x, s.z + e) - this.alt(s.x, s.z - e)) / (2 * e), f = Math.exp(-dt * 0.42); s.vx = (s.vx - gx * 11 * dt) * f; s.vz = (s.vz - gz * 11 * dt) * f; s.x += s.vx * dt; s.z += s.vz * dt; s.largo = Math.min(16, 5 + s.t * 2.2); const v = Math.hypot(s.vx, s.vz), ux = s.vx / (v || 1), uz = s.vz / (v || 1)
      for (let k = 0; k < dt * 130; k++) { const l = caso(-1, 1) * s.largo / 2, b = caso(0, 7), x = s.x - uz * l - ux * b, z = s.z + ux * l - uz * b, y = this.alt(x, z); sp.lancia(x, y + 0.2, z, s.vx * caso(0.6, 1.1), caso(0.8, 3.2), s.vz * caso(0.6, 1.1), k % 3 ? caso(0.6, 1.3) : 0.08, k % 3 ? NUVOLA : GRANELLO, y - 0.1, 1) }
      const dentro = (x, z) => { const ax = x - s.x, bz = z - s.z, l = ax * ux + bz * uz, t = Math.abs(ax * uz - bz * ux); return l < 2 && l > -7 && t < s.largo / 2 }
      for (const q of az.armi.bersagli(S, az.carabinieri?.lista)) if (!q.vietato && q.tipo !== 'cubo' && !s.presi.has(q.o) && dentro(q.x, q.z)) { s.presi.add(q.o); az.travolto(S, q.tipo, q.o, { x: q.x, y: q.y + 0.6, z: q.z, vx: s.vx, vy: 1.5, vz: s.vz, come: 'palla', forza: 1, k: 0.6 }) }
      if (!s.presi.has(d) && dentro(d.x, d.z) && !d.caduta) { s.presi.add(d); if (cadi(d, 'valanga')) d.v = Math.max(d.v, v) }
      d.scossa = Math.max(d.scossa ?? 0, 0.5 / (1 + Math.hypot(d.x - s.x, d.z - s.z) / 18)); if (s.t > 9 || (s.t > 1.5 && v < 2.5)) this.slavine.splice(i, 1)
    }
  }
}
