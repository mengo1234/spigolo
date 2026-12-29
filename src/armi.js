// Le armi del giocatore: si trovano nei cubi, stanno sulla schiena, si imbracciano con tutte e due le mani e sparano davvero.
// Qui ci sono la presa, la mira aiutata, il raggio del colpo e tutto quello che si vede quando parte. Suoni: armi-suoni.js.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { bossolo, modello, vampa } from './armi-modelli.js'
import { GRANELLO, NUVOLA } from './spruzzi.js'
import { vivo } from './vivo.js'
import { Mirino } from './mirino.js'
import { STRATI } from './disegni-misure.js'
import { CHIARORE, FORO, LAMINA, NEBBIA, SCHEGGIA, SCINTILLA, TRACCIA, VAPORE } from './spari.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), R = Math.PI / 180
const liscio = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const caso = (a, b) => a + Math.random() * (b - a), VUOTO = new Map(), TASS = 160

/** pallini = quanti ne partono; sparso = quanto si aprono; forza = quanto butta indietro chi è colpito; calcio = rinculo. */
export const ARMI = {
  pistola: { nome:'Pistola',colpi:9,peso:0,cadenza:.38,pallini:1,sparso:.009,forza:.56,calcio:.49,lontano:68,bossolo:'bossolo',zoom:5,fumo:.45 },
  caccia: { nome: 'Fucile da caccia', colpi: 5, peso: 0.035, cadenza: 1.25, pallini: 1, sparso: 0.0015, forza: 1.25, calcio: 1, lontano: 320, bossolo: 'bossolo', zoom: 13, fumo: 1 },
  doppietta: { nome: 'Doppietta', colpi: 6, peso: 0.035, cadenza: 0.42, canne: 2, ricarica: 1.6, pallini: 9, sparso: 0.04, forza: 1.5, calcio: 1.35, lontano: 60, bossolo: 'cartuccia', zoom: 7, fumo: 1.7 },
  biathlon: { nome: 'Carabina da biathlon', colpi: 10, peso: 0.035, cadenza: 0.55, pallini: 1, sparso: 0.0006, forza: 0.6, calcio: 0.32, lontano: 260, bossolo: 'bossolo', zoom: 17, fumo: 0.35 },
  neve: { nome: 'Sparaneve', colpi: 14, peso: 0.045, cadenza: 0.3, palle: true, forza: 1, calcio: 0.5, lontano: 60, zoom: 6, fumo: 0 },
}
/** Chi non si mira e non si colpisce mai. */
export const protetto = (n) => !!(n.bimbo || n.bambino || n.ruolo === 'allievo' || n.ruolo === 'maestro')
/** Gli animali che si possono colpire qui attorno: { x, z, petto (quota), rif }. I cani no. */
export function* bestie(mondo, x, z, r) { const A = mondo.animali; if (A) for (const L of [A.vivi, A.uccelli]) for (const b of L) if (b.vivo && !b.nascosto && b.nome !== 'cane' && Math.hypot(b.x - x, b.z - z) < r) yield { x: b.x, z: b.z, petto: b.C ? b.y + b.C.O.anca * b.k * 0.9 : b.y, rif: b } }
/** Che cosa salta via da un muro, secondo di che è fatto: colore, quanto è lunga la scheggia, larghezza del foro, scintille. */
const LEGNO = { c: [0.66, 0.50, 0.33], fine: 0.2, foro: 0.034 }, PIETRA = { c: [0.70, 0.68, 0.65], fine: 0.75, foro: 0.055, polvere: 1.5 }, FERRO = { c: [0.55, 0.57, 0.60], fine: 0.5, foro: 0.024, faville: 12 }, STOFFA = { c: [0.80, 0.78, 0.74], fine: 0.6, foro: 0.02 }
const MATERIE = { [STRATI.legno]: LEGNO, [STRATI.scandole]: LEGNO, [STRATI.trave]: LEGNO, [STRATI.testa]: LEGNO, [STRATI.pietra]: PIETRA, [STRATI.conci]: PIETRA, [STRATI.sasso]: PIETRA, [STRATI.intonaco]: { ...PIETRA, c: [0.88, 0.86, 0.82] }, [STRATI.tinta]: LEGNO, [STRATI.metallo]: FERRO, [STRATI.drappo]: STOFFA, [STRATI.tessuto]: STOFFA }
const FARINA = [0.93, 0.96, 1], FUMO = [0.84, 0.85, 0.88]
const PARTI = (q) => (q > 0.86 ? 'testa' : q > 0.5 ? 'busto' : 'gamba')

/** Dove una retta incontra un cilindro in piedi: la distanza, o −1. */
export function cilindro(ox, oy, oz, dx, dy, dz, x, y, z, r, alto) {
  const px = ox - x, pz = oz - z, a = dx * dx + dz * dz; if (a < 1e-6) return -1
  const b = px * dx + pz * dz, c = px * px + pz * pz - r * r, D = b * b - a * c; if (D < 0) return -1
  const t = (-b - Math.sqrt(D)) / a, q = oy + dy * t - y; return t > 0 && q > -0.05 && q < alto ? t : -1
}

export class Armi {
  constructor({ mondo, suoni }) {
    Object.assign(this, { M: mondo, suoni, zaino: [], arma: null, k: 0, premuto: false, dx: 0, dy: 0, sx: 0, sy: 0, attesa: 0, rinculo: 0, rinculoV: 0, voglia: 0, fiato: 1, mirato: null, t: 0, L: [], modelli: {}, dir: V(0, 0, -1), q: new THREE.Quaternion(), prepara: 0, vicini: [], uso: 'arma' })
    this.T = [0, 1].map(() => ({ k: 0, p: V(), asse: V(0, 1, 0), polo: V() })); this.bocca = V(); this.versoLocale = V(0, 0, -1)
  }
  /** La prima volta che serve: mirino, vampa, bossoli. */
  crea(scena) {
    if (this.pronto) return; this.pronto = true; this.scena = scena
    this.vampa = vampa()
    this.mirino = new Mirino(); scena.add(this.mirino)
    this.bossoli = Array.from({ length: 6 }, (_, i) => { const g = new THREE.Group(), a = bossolo('bossolo'), b = bossolo('cartuccia'); g.add(a, b); g.visible = false; scena.add(g); return { g, a, b, t: 9, v: V(), w: V(), i } }); this.bk = 0
  }
  modello(id) { return (this.modelli[id] ??= modello(id)) }

  /** Dal cubo: o capita un'arma, o niente (e allora il cubo dà le sue solite cose). `tira` serve alle prove. */
  trova(altri = [], tira = Math.random()) {
    const C = [...Object.entries(ARMI), ...altri]; for (const [id, o] of C) if ((tira -= o.peso) < 0) return id
    return null
  }
  dai(id, altra=false, colpi=ARMI[id].colpi) {
    const vecchia=!altra && this.zaino.find(a=>a.id===id)
    const a=vecchia || {id}
    if (!vecchia) this.zaino.push(a)
    a.colpi=colpi;a.canna=0
    this.equipaggia(a)
    return ARMI[id]
  }
  equipaggia(a) {
    if(!this.zaino.includes(a) || a.colpi<=0)return
    if(this.arma?.colpi<=0 && this.arma!==a) {
      const i=this.zaino.indexOf(this.arma)
      if(i>=0)this.zaino.splice(i,1)
    }
    this.riponi()
    this.arma=a;this.attesa=.4;this.uso='arma'
    const g=this.modello(a.id)
    g.visible=true;this.spari?.scalda();this.sangue?.scalda()
    if(!ARMI[a.id].palle&&this.vampa){g.add(this.vampa);this.vampa.position.copy(g.userData.bocca??V(0,.056,-.75));this.vampa.visible=true} // spenta non disegna niente, ma è già pronta per il primo colpo
    this.gruppo=g;this.suSchiena=1;this.mostra?.()
  }
  riponi() {
    if(this.gruppo){this.gruppo.removeFromParent();this.gruppo.visible=false}
    this.arma=this.gruppo=this.mirato=null
    if(this.mirino)this.mirino.visible=false
    this.k=this.kk=this.voglia=this.trattieni=this.scarica=this.rinculo=this.rinculoV=0
    this.premuto=this.grilletto=false
  }
  esaurita() {
    const i=this.zaino.indexOf(this.arma)
    if(i>=0)this.zaino.splice(i,1)
    if(this.zaino.length)this.equipaggia(this.zaino[i]??this.zaino[0])
    else this.via()
  }
  via() { this.zaino.length=0;this.riponi();this.mostra?.() }

  comando({ che, giu, dx, dy, svelta }) {
    if (che === 'mira') { this.premuto = !!giu; this.svelta = !!svelta; // dalle levette il mirino è già dove lo vuoi: niente rincorsa
      if (giu) { if (dx !== undefined) this.dx = limita(dx, -1, 1); if (dy !== undefined) this.dy = limita(dy, -1, 1); this.lascia = false } else this.lascia = true } // lasciata la mira, il punto resta finché il colpo chiesto non è partito
    else if (che === 'spara') { if (giu) { this.grilletto = true; this.voglia = 1.1 } else this.grilletto = false }
  }
  get miraOra() { return !!this.arma && this.uso === 'arma' && (this.premuto || this.voglia > 0 || this.trattieni > 0) }

  /** Chi c'è da colpire qui intorno (gli oggetti si riusano). */
  bersagli(S, carabinieri) {
    const L = this.L; let n = 0; const d = S.d
    const metti = (tipo, o, x, y, z, r, alto, vietato) => { const q = L[n] ?? (L[n] = {}); q.tipo = tipo; q.o = o; q.x = x; q.y = y; q.z = z; q.r = r; q.alto = alto; q.vietato = vietato; n++ }
    for (const p of S.gente?.lista ?? []) if (p.vivo && p.g.visible && Math.abs(p.x - d.x) < 230 && Math.abs(p.z - d.z) < 230) { const terra = p.azione?.terra || (p.giu > 0.3 && p.giu < 2.3); if (terra && !protetto(p)) continue; metti('gente', p, p.x, p.y, p.z, 0.34, (terra ? 0.6 : p.azione?.alto ?? (p.fai === 'seduto' ? 1 : 1.78)) * (p.bimbo ? 0.73 : 1), protetto(p)) }
    for (const c of carabinieri ?? []) if (c.vivo && !c.terra) metti('carabiniere', c, c.x, c.y, c.z, c.raggio ?? 0.36, c.alto ?? 1.8, false)
    for (const p of S.R?.extra.sorprese.pupazzi ?? []) if (!p.rotto && Math.abs(p.x - d.x) < 120 && Math.abs(p.z - d.z) < 120) metti('pupazzo', p, p.x, this.M.altezza(p.x, p.z), p.z, 0.55, 1.7, false)
    for (const q of S.R?.extra.giochi.cubi?.lista ?? []) if (!q.rotto && Math.abs(q.x - d.x) < 120 && Math.abs(q.z - d.z) < 120) metti('cubo', q, q.x, q.y + 0.45, q.z, 0.6, 1.25, false)
    for (const g of this.M.persone?.gruppi ?? []) if (g.pronto) for (const { rif: p } of g.gente) if (p.bambino && p.stato !== 'via' && Math.hypot(p.x - d.x, p.z - d.z) < 230) metti('bimbo', p, p.x, p.y, p.z, 0.32, p.alto, true) // ai rifugi: persone.mira li salta, qui fermano il colpo
    L.length = n; return L
  }
  /** Il primo tronco sulla retta, entro `max`. */
  tronco(o, v, max) {
    const M = this.M, F = M.foreste, visti = this.visti ??= new Set(), l = Math.hypot(v.x, v.z) || 1; visti.clear(); let meglio = max, x = 0, z = 0, alto = 0, base = 0
    for (let t = 0; t <= max; t += 38) {
      const k = Math.floor((o.z + v.z * t - M.min[1]) / TASS) * 100 + Math.floor((o.x + v.x * t - M.min[0]) / TASS); if (visti.has(k)) continue; visti.add(k)
      const f = F.get(k); if (!f) continue
      for (let i = 0; i < f.length; i += 5) { const px = f[i] - o.x, pz = f[i + 2] - o.z, a = (px * v.x + pz * v.z) / l; if (a < 0.5 || a / l > meglio) continue; const e = Math.abs(px * v.z - pz * v.x) / l; if (e < 0.2) { const h = o.y + v.y * a / l - f[i + 1]; if (h > -0.5 && h < f[i + 3] * 0.8) { meglio = a / l; x = f[i]; z = f[i + 2]; alto = f[i + 3]; base = f[i + 1] } } }
    }
    return meglio < max ? { t: meglio, x, z, alto, base } : null
  }
  /** Tutto quello che ferma un colpo. `preciso` guarda anche i muri (solo quando si spara). */
  raggio(o, v, max, preciso) {
    let t = max, tipo = null, chi = null, tr = this.tronco(o, v, Math.min(max, 170)); if (tr) { t = tr.t; tipo = 'albero'; chi = tr }
    for (let s = 1, y; s < t; s += Math.max(0.8, s * 0.035)) {
      const x = o.x + v.x * s, z = o.z + v.z * s; y = o.y + v.y * s; const h = this.M.altezza(x, z)
      if (y < h) { t = s - Math.max(0, h - y) * 0.8; tipo = 'neve'; chi = null; break }
      if (preciso && s < 130 && y < h + 7) { const F = this.M.foreste; this.M.foreste = VUOTO; const q = this.M.urto(x, z); this.M.foreste = F; if (q) { t = s; tipo = 'muro'; chi = q; break } }
    }
    let ferma = null // un bambino sulla traiettoria: non si spara proprio, nemmeno sopra la testa
    for (const q of this.L) { const s = cilindro(o.x, o.y, o.z, v.x, v.y, v.z, q.x, q.y, q.z, q.vietato ? q.r + 0.9 : q.r, q.alto + (q.vietato ? 4 : 0)); if (s < 0 || s > t + (q.vietato ? 5 : 0)) continue; if (q.vietato) { if (!ferma || s < ferma.t) ferma = { t: s } } else { t = s; tipo = q.tipo; chi = q.o; this.quota01 = limita((o.y + v.y * s - q.y) / q.alto, 0, 1) } }
    const A = this.M.animali?.mira?.(o.x, o.y, o.z, v.x, v.y, v.z, t); if (A && A.dist < t) { t = A.dist; tipo = 'animale'; chi = A.rif; this.dove = A.parte }
    const P = this.M.persone?.mira?.(o.x, o.y, o.z, v.x, v.y, v.z, t); if (P && P.t < t && protetto(P.rif)) ferma = { t: P.t }; else if (P && P.t < t) { t = P.t; tipo = 'festa'; chi = P.rif; this.quota01 = limita((P.y - P.rif.y) / (P.rif.alto || 1.7), 0, 1) }
    return { tipo, chi, t, x: o.x + v.x * t, y: o.y + v.y * t, z: o.z + v.z * t, fermo: !!ferma && ferma.t < t + 5 }
  }

  /** Prima che il corpo prenda la posa: spalle, testa e braccia di chi mira. Chiamata da scena.js attraverso azione.js. */
  vesti(p) {
    const k = this.kk ?? 0; p.tiene = this.gruppo ? (...a) => this.tieni(p, ...a) : null; if (!k) return
    const yaw = this.sx / R, m = (a, b) => a + (b - a) * k, via = liscio(0, 0.4, k); p.sparisce = [Math.max(via, p.sparisce?.[0] ?? 0), Math.max(via, p.sparisce?.[1] ?? 0)] // mirando le racchette rientrano nel pugno, e rispuntano dopo
    const colpo = Math.max(0, this.rinculo) // il rinculo lo prende il busto: la spalla va indietro col calcio, non il calcio dentro la spalla
    p.giroSpalle = m(p.giroSpalle ?? 0, -34 - yaw * 0.62 - 19 * colpo); p.testaG = m(p.testaG ?? 0, yaw * 0.95 - 4); p.testaS = m(p.testaS ?? 0, -this.sy / R * 0.8 + 9); p.testaL = m(p.testaL ?? 0, this.gruppo?.userData.grossa ? 6 : 24); p.uovo = (p.uovo ?? 0) * (1 - k); p.spinge = 0; p.bustoAvanti = m(p.bustoAvanti ?? 30, (this.gruppo?.userData.grossa ? 24 : 32) - 9 * colpo); p.punta = null
  }
  /** Quanto sta dietro il petto un'arma appesa: contro la giacca, o sopra lo zaino che hai adesso (il punto dove lui lega gli sci). */
  fondo(tu, petto, fronte) {
    const l = tu.zaino?.visible && tu.zaino.legati; let vuole = 0.255; if (l) { l.updateWorldMatrix(true, false); const q = tu.gruppo.worldToLocal(l.getWorldPosition(this.vz ??= V())).sub(petto); vuole = limita(-q.dot(fronte) + 0.02, 0.255, 0.5) } else if (tu.zaino?.visible) vuole = 0.385
    this.indietro = this.indietro === undefined ? vuole : this.indietro + (vuole - this.indietro) * 0.12; return this.indietro
  }
  /** Dentro la posa: mette l'arma sulla schiena o alla spalla e dice alle mani dove stringere. Coordinate dello sciatore. */
  tieni(p, tu, petto, assS, su, fronte) {
    const g = this.gruppo, U = g.userData, kk = this.kk; if (g.parent !== tu.gruppo) tu.gruppo.add(g)
    // sulla schiena: di traverso, la canna oltre la spalla sinistra, di piatto contro la giacca
    const canna = su.clone().multiplyScalar(0.9).addScaledVector(assS, -0.43).normalize(), dietro = fronte.clone().negate(), z = canna.clone().negate(), x = dietro.clone().addScaledVector(z, -dietro.dot(z)).normalize(), y = V().crossVectors(z, x)
    if (!U.grossa) { const c = Math.cos(1.05), k = Math.sin(1.05), x0 = x.clone(); x.multiplyScalar(c).addScaledVector(y, -k); y.multiplyScalar(c).addScaledVector(x0, k) } // girata sotto: la cinghia passa verso la schiena, non per aria
    const qS = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)), pS = petto.clone().addScaledVector(su, -0.17).addScaledVector(assS, 0.085).addScaledVector(fronte, -this.fondo(tu, petto, fronte) - (U.grossa ? 0.055 : 0))
    // alla spalla: il calcio nell'incavo, la canna dove guardi
    const qM = this.qLocale, indietro = V(0, 0, 1).applyQuaternion(qM), spalla = U.grossa ? petto.clone().addScaledVector(assS, 0.15).addScaledVector(su, 0.02).addScaledVector(fronte, 0.1) : petto.clone().addScaledVector(assS, 0.252).addScaledVector(su, 0.172).addScaledVector(indietro, -0.052) // il calcio si ferma sulla giacca, davanti alla spalla vera; preso dal petto, che è fermo: la spalla sale col braccio e i due si inseguirebbero
    const pM = spalla.clone().sub(U.calcio ? U.calcio.clone().applyQuaternion(qM) : V()).addScaledVector(indietro, this.rinculo * 0.042)
    if(this.arma.id==='pistola')pM.copy(petto).addScaledVector(assS,.065).addScaledVector(su,.095).addScaledVector(indietro,-.49+.035*this.rinculo)
    // dalla schiena alla spalla passa di fianco, non attraverso il corpo
    const u = liscio(0.3, 1, kk), giro = Math.sin(Math.PI * u); g.quaternion.copy(qS).slerp(qM, u); g.position.copy(pS).lerp(pM, u).addScaledVector(assS, 0.24 * giro).addScaledVector(fronte, 0.05 * giro)
    const T = this.T, q = g.quaternion, su3 = V(0, 1, 0).applyQuaternion(q)
    T[1].k = liscio(0.3, 0.68, kk); T[1].p.copy(g.position); // la mano prende l'arma quando arriva al fianco: dietro la schiena una spalla non ci va, e la giacca si strappava
    T[1].asse.copy(su3).addScaledVector(V(0, 0, 1).applyQuaternion(q), -0.28).normalize(); T[1].polo.copy(assS).multiplyScalar(0.5).addScaledVector(su, -1)
    T[0].k = liscio(0.5, 0.95, kk); this.sotto ??= new THREE.Matrix4().makeBasis(V(-0.5, 0.866, 0), V(0, 0, -1), V(-0.866, -0.5, 0)); T[0].q ??= new THREE.Quaternion() // il palmo sotto l'astina, le dita su per il fianco, il pollice dall'altra parte
    if (tu.dita?.pronte) tu.dita.per(0, 'canna', new THREE.Matrix4().compose(V(0, 0.015, 0).add(U.avanti ?? (this.arma.id==='pistola'?V(-.039,-.014,-.023):V(0, 0, -0.22))).applyQuaternion(q).add(g.position), q, V(1, 1, 1)).multiply(this.sotto), T[0]); T[0].polo.copy(su).multiplyScalar(-1).addScaledVector(assS, -0.35)
    return T
  }

  /** Un passo: comandi → mira → colpi. `scena` è la Scena di main. */
  passo(S, dt, scena, carabinieri) {
    this.t += dt; const d = S.d; this.attesa -= dt; this.voglia = Math.max(0, this.voglia - dt); this.trattieni = Math.max(0, (this.trattieni ?? 0) - dt); if (this.lascia && this.voglia <= 0 && this.trattieni <= 0.45) { this.lascia = false; this.dx = this.dy = 0 } this.effetti(dt)
    const A = this.arma && ARMI[this.arma.id]
    const puo = A && !d.caduta && !d.trick && !this.bloccate, mira = puo && this.miraOra
    this.k = limita(this.k + (mira ? dt / (this.svelta ? 0.24 : 0.4) : -dt / (this.svelta ? 0.32 : 0.5)), 0, 1); this.kk = liscio(0, 1, this.k)
    this.rinculoV += (-260 * this.rinculo - 23 * this.rinculoV) * dt; this.rinculo += this.rinculoV * dt; this.scuote(d, dt)
    this.fiato = limita(this.fiato + (mira ? -dt / 7 : dt / 5), 0, 1) // il rallentatore è una riserva: finita quella si mira a tempo pieno
    const f = this.svelta && this.k > 0.3 ? 1 - Math.exp(-dt * 45) : Math.min(1, dt * 11); this.sx += ((mira ? this.dx * 0.98 : 0) - this.sx) * f; this.sy += ((mira ? this.dy * 0.44 : 0) - this.sy) * f
    if (!this.gruppo) return
    // la direzione: rotta + scostamento, e in verticale segue il pendio davanti (altrimenti in discesa si mira sempre in cielo)
    const y0 = d.y ?? this.M.altezza(d.x, d.z), yaw = d.rotta + this.sx, fx = Math.sin(yaw), fz = -Math.cos(yaw), lungo = 26, pend = Math.atan2(this.M.altezza(d.x + fx * lungo, d.z + fz * lungo) - y0, lungo) * 0.92; this.pend = (this.pend ?? pend) + (pend - (this.pend ?? pend)) * Math.min(1, dt * 4)
    const alza = this.pend + this.sy, v = this.dir.set(fx * Math.cos(alza), Math.sin(alza), fz * Math.cos(alza)), o = this.occhio ??= V(); o.set(d.x + fx * 0.3, y0 + 1.42, d.z + fz * 0.3)
    if (this.k > 0.02) {
      this.bersagli(S, carabinieri); this.aiuta(o, v, S, dt)
      this.respiro = 0.0035 * (1 + limita(d.v / 14, 0, 1.6)) * (1 - 0.7 * (this.aiutoK ?? 0)) /* a 70 metri il respiro intero sposta di 25 cm: mirando giusto si mancava */; v.x += fz * Math.sin(this.t * 1.7) * this.respiro; v.y += Math.sin(this.t * 2.3 + 1) * this.respiro; v.z -= fx * Math.sin(this.t * 1.7) * this.respiro; v.normalize()
      if ((this.pari = !this.pari) || !this.mirato) this.mirato = this.raggio(o, v, A?.lontano ?? 100, false)
    } else this.mirato = null
    // nello spazio dello sciatore (l'inclinazione è quella del quadro prima)
    const inv = (this.inv ??= new THREE.Quaternion()).copy(scena.tu.gruppo.quaternion).invert(), l = this.versoLocale.copy(v).applyQuaternion(inv), su = V(0, 1, 0).applyQuaternion(inv), z = l.clone().negate(), x = V().crossVectors(su, z).normalize()
    this.qLocale = this.q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, V().crossVectors(z, x), z)); if (this.rinculo) this.q.multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), this.rinculo * 0.2))
    const m = this.mirino, q = this.mirato, tutto = A?.canne && !this.arma?.canna ? A.ricarica : A?.cadenza ?? 1; m.visible = !!q && this.k > 0.01
    if (m.visible) { m.position.set(q.x, q.y, q.z).lerp(o, 0.02); const vivo = q.tipo && !['neve', 'albero', 'muro'].includes(q.tipo); m.metti({ k: liscio(0.45, 0.9, this.k), apre: (A?.pallini > 1 ? 0.26 : 0.10) + 0.10 * limita(d.v / 16, 0, 1) + 0.34 * Math.max(0, this.rinculo) + 0.30 * (1 - this.kk) - 0.04 * (this.aiutoK ?? 0), carica: this.colpoN && this.attesa > 0 ? limita(1 - this.attesa / tutto, 0, 0.999) : 1, modo: q.fermo ? 2 : A?.pallini > 1 ? 1 : 0, chi: q.fermo ? 'vietato' : vivo ? 'nemico' : 'libero' }, dt) }
    if (puo && this.arma.colpi > 0 && this.voglia > 0 && this.k > 0.86 && this.attesa <= 0) { this.voglia = this.grilletto && A.palle ? 0.4 : 0; this.trattieni = 0.8; if (!this.mirato?.fermo) this.spara(S, scena, o, v, A) }
  }
  /** Aiuto gentile: entro pochi gradi la canna scivola verso chi stai mirando; mai verso un bambino. */
  aiuta(o, v, S, dt) {
    let meglio = null, voto = 0.17; const prova = (x, y, z, tipo) => { const ax = x - o.x, ay = y - o.y, az = z - o.z, l = Math.hypot(ax, ay, az); if (l < 2.5 || l > 150) return; const c = (ax * v.x + az * v.z) / Math.hypot(ax, az) / Math.hypot(v.x, v.z), fianco = Math.acos(limita(c, -1, 1)), alto = Math.abs(Math.asin(ay / l) - Math.asin(v.y)); if (c < 0.9 || alto > 0.3) return; const q = Math.hypot(fianco, alto * 0.45) + (tipo === 'pupazzo' || tipo === 'cubo' ? 0.045 : 0); if (q < voto) { voto = q; meglio = [ax / l, ay / l, az / l] } }
    for (const q of this.L) if (!q.vietato) prova(q.x, q.y + q.alto * 0.62, q.z, q.tipo)
    for (const q of bestie(this.M, o.x, o.z, 120)) prova(q.x, q.petto, q.z, 'animale')
    this.lista ??= []; this.lista.length = 0; for (const q of this.M.persone?.vicine?.(o.x, o.z, 90, this.lista) ?? []) if (!protetto(q)) prova(q.x, q.y + q.alto * 0.62, q.z, 'festa')
    const w = meglio ? 0.94 * (1 - liscio(0.075, 0.17, voto)) : 0; this.aiutoK = (this.aiutoK ?? 0) + (w - (this.aiutoK ?? 0)) * Math.min(1, dt * 12); if (meglio) this.versoAiuto = meglio
    if (this.aiutoK > 0.01 && this.versoAiuto && meglio) { v.x += (meglio[0] - v.x) * this.aiutoK; v.y += (meglio[1] - v.y) * this.aiutoK; v.z += (meglio[2] - v.z) * this.aiutoK; v.normalize() }
  }

  /** La botta alla camera: su e indietro di scatto, un filo di lato, poi torna. La legge scena.js (scuoti), dopo che l'inquadratura si è fermata. */
  scuote(d, dt) {
    const B = this.botta ??= { su: 0, gira: 0, dietro: 0, vs: 0, vg: 0, vd: 0 }; if (!B.vs && !B.su && !B.dietro) { d.botta = null; return }
    for (let n = Math.ceil(dt / 0.008), h = dt / n; n--;) { B.vs += (-420 * B.su - 27 * B.vs) * h; B.su += B.vs * h; B.vg += (-520 * B.gira - 20 * B.vg) * h; B.gira += B.vg * h; B.vd += (-300 * B.dietro - 25 * B.vd) * h; B.dietro += B.vd * h }
    if (Math.abs(B.su) + Math.abs(B.gira) + Math.abs(B.dietro) < 2e-4 && Math.abs(B.vs) + Math.abs(B.vd) < 4e-3) B.su = B.gira = B.dietro = B.vs = B.vg = B.vd = 0; d.botta = B
  }
  /** Quello che si vede alla bocca: vampa, faville, fumo caldo, il chiarore sulla neve. */
  fiammata(bocca, v, vx, vz, A) {
    const K = this.spari; this.vampa.userData.accendi((0.40 + 0.2 * A.calcio) * caso(0.88, 1.14)); this.fuma = 0.5 + 0.75 * A.fumo; if (!K) return
    const M = this.M, e = 0.5, y = M.altezza(bocca.x, bocca.z), x = bocca.x + v.x * 0.5, z = bocca.z + v.z * 0.5, c = 0.55 + 0.45 * A.calcio
    K.lancia(CHIARORE, x, M.altezza(x, z), z, (M.altezza(x + e, z) - M.altezza(x - e, z)) / (2 * e), 0, (M.altezza(x, z + e) - M.altezza(x, z - e)) / (2 * e), 2.6 * c, 0.085, [1, 0.66, 0.30], limita(1.5 - (bocca.y - y) * 0.4, 0.1, 1) * c)
    for (let k = K.quanti(12 * A.fumo); k--;) { const s = caso(4, 17); K.lancia(SCINTILLA, bocca.x, bocca.y, bocca.z, v.x * s + vx + caso(-1, 1) * s * 0.16, v.y * s + caso(-1, 1) * s * 0.16, v.z * s + vz + caso(-1, 1) * s * 0.16, caso(0.0013, 0.003), caso(0.05, 0.22), [1, 0.66, 0.32], 0.85, { attrito: 6, peso: 6 }) }
    for (let k = K.quanti(9 * A.fumo + 3); k--;) { const s = caso(1.5, 11), l = 0.12; K.lancia(NEBBIA, bocca.x + v.x * 0.12, bocca.y + v.y * 0.12, bocca.z + v.z * 0.12, v.x * s + vx * 0.9 + caso(-1, 1) * s * l, v.y * s + caso(-0.2, 0.6), v.z * s + vz * 0.9 + caso(-1, 1) * s * l, caso(0.05, 0.085) * (0.8 + 0.3 * A.fumo), caso(0.45, 1.25), FUMO, 0.5, { attrito: 5, cresce: 4.2, peso: -0.35 }) }
  }
  /** Il punto vero su un muro: { x, y, z, n, m } — la superficie dell'edificio che il colpo incontra, non il passo a tentoni del raggio. */
  sulMuro(o, w, q) {
    const B = this.M.brecce; if (!B?.vicini) return null; let meglio = null, voto = 1.7
    for (const E of B.vicini(q.x, q.z, 1.5)) {
      const O = o.clone().applyMatrix4(E.inv), D = w.clone().transformDirection(E.inv), c = V(q.x, q.y, q.z).applyMatrix4(E.inv)
      for (const s of B.superfici(E, c, 1.7, D)) { const g = s.n.dot(D), t = (s.piano - s.n.dot(O)) / g, l = Math.abs(t - q.t); if (l > voto || t < 0) continue; const p = O.clone().addScaledVector(D, t); if (p.distanceTo(s.p) > 1.3) continue; voto = l; meglio = { p: p.applyMatrix4(E.R.matrixWorld), n: s.n.clone().transformDirection(E.R.matrixWorld), m: MATERIE[s.strato], vetro: s.strato === 'vetro' } }
    }
    return meglio && { x: meglio.p.x, y: meglio.p.y, z: meglio.p.z, n: meglio.n, m: meglio.m, vetro: meglio.vetro }
  }
  /** Schegge, polvere e foro dove il colpo batte su qualcosa di duro. k: 1 una palla, meno un pallino. */
  sbrecca(p, n, w, m, k, foro = true) {
    const K = this.spari; if (!K || !m) return; const lancia = (tipo, da, a, largo, su, dim, dura, c, op, o) => { const s = caso(da, a); K.lancia(tipo, p.x + n.x * 0.02, p.y + n.y * 0.02, p.z + n.z * 0.02, n.x * s - w.x * s * 0.25 + caso(-largo, largo), n.y * s + su + caso(-largo, largo), n.z * s - w.z * s * 0.25 + caso(-largo, largo), dim, dura, c, op, o) }, P = m.polvere ?? 0.8
    if (foro && m.foro) K.lancia(FORO, p.x, p.y, p.z, n.x, n.y, n.z, m.foro * (0.55 + 0.45 * k) * 1.9, 90, m.c, 1)
    for (let i = K.quanti(2 * k); i--;) lancia(LAMINA, 1, 1, 0.3, 0.1, 0.13 * P * (0.6 + 0.4 * k), caso(0.22, 0.34), m.c, 0.75, { lungo: caso(0.4, 0.8) * (0.5 + 0.5 * k), peso: 3 })
    for (let i = K.quanti(5 * k * P); i--;) lancia(NEBBIA, 0.4, 3.4, 0.5, 0.1, caso(0.05, 0.09) * P, caso(0.5, 1.3), m.c.map((q) => q * 0.5 + 0.42), 0.5, { attrito: 4, cresce: 3.6, peso: 0.3 })
    for (let i = K.quanti(13 * k); i--;) lancia(SCHEGGIA, 1.5, 6.5, 1.3, caso(0, 1.5), caso(0.005, m === LEGNO ? 0.026 : 0.014), caso(0.6, 1.3), m.c, 1, { peso: 9.81, attrito: 0.5, cresce: m.fine, lungo: caso(6, 20) })
    for (let i = K.quanti((m.faville ?? (P > 1 ? 3 : 0)) * k); i--;) lancia(SCINTILLA, 4, 15, 3, 0.5, caso(0.0025, 0.005), caso(0.12, 0.4), [1, 0.66, 0.26], 1, { peso: 9.81, attrito: 1.5 })
  }
  /** Un colpo nella neve: il getto che sale e ricade, la farina, qualche zolla e il buco che resta. */
  inNeve(q, w, scena, k) {
    const K = this.spari, sp = scena.fxAp.sp, fx = scena.fxAp; for (let j = 0; j < 4 + 14 * k; j++) sp.lancia(q.x, q.y + 0.03, q.z, caso(-1, 1) * 1.5 - w.x * 1.5, caso(1.5, 5.8) * (0.6 + 0.4 * k), caso(-1, 1) * 1.5 - w.z * 1.5, j % 4 ? caso(0.018, 0.045) : caso(0.12, 0.3), j % 4 ? GRANELLO : NUVOLA, q.y - 0.05)
    if (k > 0.6) { for (let j = 0; j < 4; j++) fx.zolle?.lancia(q.x, q.y + 0.05, q.z, caso(-1.6, 1.6) - w.x, caso(1.6, 3.6), caso(-1.6, 1.6) - w.z, caso(0.018, 0.045)); const l = Math.hypot(w.x, w.z) || 1, I = fx.impronta; if (I) { I.premi(q.x - w.x / l * 0.05, q.y + 0.03, q.z - w.z / l * 0.05, q.x + w.x / l * 0.09, q.y - 0.015, q.z + w.z / l * 0.09, 0.065, 0.02, 0.13); I.aggiorna() } }
    if (!K) return; const c = FARINA
    for (let j = K.quanti(4 * k); j--;) K.lancia(LAMINA, q.x, q.y - 0.02, q.z, -w.x * 0.45 + caso(-0.34, 0.34), 1, -w.z * 0.45 + caso(-0.34, 0.34), caso(0.15, 0.26) * (0.6 + 0.4 * k), caso(0.38, 0.6), c, 0.95, { lungo: caso(0.7, 1.45) * (0.45 + 0.55 * k), peso: caso(5, 9) })
    for (let j = K.quanti(5 * k); j--;) K.lancia(NEBBIA, q.x, q.y + 0.06, q.z, caso(-0.8, 0.8) - w.x, caso(0.5, 3), caso(-0.8, 0.8) - w.z, caso(0.09, 0.15) * (0.6 + 0.4 * k), caso(0.7, 1.5), c, 0.55, { attrito: 3.2, cresce: 3.4, peso: 0.8 })
  }

  spara(S, scena, o, v, A) {
    const id = this.arma.id, sp = scena.fxAp.sp, d = S.d, U = this.gruppo.userData, bocca = this.bocca.copy(U.bocca ?? V(0, 0.05, -0.8)); if (U.doppia) bocca.x += (this.arma.canna ? 1 : -1) * U.doppia; this.gruppo.localToWorld(bocca)
    this.arma.colpi--; this.arma.canna = (this.arma.canna + 1) % (A.canne ?? 1); const ricarica = A.canne && !this.arma.canna; this.attesa = ricarica ? A.ricarica : A.cadenza; this.colpoN = (this.colpoN ?? 0) + 1
    this.rinculoV += 15 * A.calcio; { const B = this.botta; B.vs += 0.62 * A.calcio; B.vd += 1.9 * A.calcio; B.vg += caso(0.16, 0.34) * A.calcio * (Math.random() < 0.5 ? -1 : 1) } d.scossa = Math.min(1, (d.scossa ?? 0) + 0.32 * A.calcio); d.v *= 1 - 0.02 * A.calcio
    const vx = Math.sin(d.rotta) * d.v, vz = -Math.cos(d.rotta) * d.v
    if (A.palle) {
      this.suoni.neve(); const q = this.mirato, l = Math.min(60, q?.t ?? 30), vel = 34, t = l / vel; this.palla?.({ x: bocca.x, y: bocca.y, z: bocca.z, vx: v.x * vel + vx * 0.3, vy: v.y * vel + 4.9 * t, vz: v.z * vel + vz * 0.3 })
      for (let k = 0; k < 16; k++) sp.lancia(bocca.x, bocca.y, bocca.z, v.x * caso(3, 11) + vx + caso(-1, 1), v.y * 6 + caso(-0.6, 1.2), v.z * caso(3, 11) + vz + caso(-1, 1), k % 3 ? caso(0.03, 0.06) : caso(0.14, 0.3), k % 3 ? GRANELLO : NUVOLA, bocca.y - 3)
    } else {
      this.suoni.sparo(id); if (A.bossolo) this.suoni.ricarica(ricarica ? 'doppietta' : id === 'doppietta' ? null : id)
      this.gruppo.add(this.vampa); this.vampa.position.copy(U.bocca ?? V(0, 0.056, -0.75)); if (U.doppia) this.vampa.position.x = this.gruppo.worldToLocal(bocca.clone()).x; this.vampa.visible = true; this.fiammata(bocca, v, vx, vz, A)
      if (A.bossolo && (!A.canne || ricarica)) for (let k = 0; k < (A.canne ?? 1); k++) this.espelli(A.bossolo, U, v, vx, vz, ricarica ? 0.45 : 0.16)
      for (let i = 0; i < A.pallini; i++) { const w = v.clone(); if (A.sparso) { const a = Math.random() * 6.283, r = A.sparso * Math.sqrt(Math.random()), x = V(-v.z, 0, v.x).normalize(), y = V().crossVectors(x, v); w.addScaledVector(x, Math.cos(a) * r).addScaledVector(y, Math.sin(a) * r).normalize() } this.arriva(S, scena, o, w, A, i, bocca) }
      this.chiudi(S, scena, A, v)
    }
    vivo.manda('sparo', { x: bocca.x, y: bocca.y, z: bocca.z, dx: v.x, dy: v.y, dz: v.z, da: 'tu', calcio: A.calcio }); vivo.manda('paura', { x: d.x, z: d.z, r: A.palle ? 14 : id === 'biathlon' ? 55 : 85, perche: 'sparo' }); if (!A.palle) vivo.manda('reato', { tipo: 'sparo', x: d.x, z: d.z, gravita: 1 })
    this.scrollaRami(o, scena, A.palle ? 0 : 0.6 + 0.4 * A.calcio); if (this.arma && this.arma.colpi <= 0) this.scarica = 1.1; this.mostra?.()
  }
  /** Un pallino arriva: si segna chi è stato preso (con la doppietta più pallini fanno un colpo solo, più forte). */
  arriva(S, scena, o, w, A, i, bocca) {
    const q = this.raggio(o, w, A.lontano, i < 3); if (q.fermo) return; this.M.persone?.sfuse?.trafigge(o, w, q.t + 0.2); const sp = scena.fxAp.sp, K = this.spari, k = A.pallini > 1 ? 0.34 : 0.55 + 0.45 * A.calcio
    if (K) { // il tracciante corre dalla canna al bersaglio; la scia d'aria resta un attimo
      const X = q.x - bocca.x, Y = q.y - bocca.y, Z = q.z - bocca.z, l = Math.hypot(X, Y, Z); if (l > 1.5) { const uno = A.pallini === 1; K.lancia(TRACCIA, bocca.x, bocca.y, bocca.z, X, Y, Z, uno ? 0.0062 : 0.003, limita(l / 520, 0.045, 0.16), [1, 0.80, 0.52], uno ? 0.6 : 0.32, { lungo: Math.min(uno ? 6 : 2.5, l * 0.4) }); if (i === 0) K.lancia(VAPORE, bocca.x, bocca.y, bocca.z, X, Y, Z, uno ? 0.016 : 0.012, 0.5, [0.80, 0.84, 0.90], 0.42) }
    }
    if (['gente', 'festa', 'carabiniere', 'animale'].includes(q.tipo)) { const p = this.presi ??= new Map(), c = p.get(q.chi) ?? { ...q, n: 0, dir: w.clone(), quota: this.quota01 ?? 0.6 }; c.n++; p.set(q.chi, c); return }
    if (q.tipo === 'neve') this.inNeve(q, w, scena, k)
    else if (q.tipo === 'albero') { if (i < 2) this.suoni.legno(1 / (1 + q.t / 30)); this.scrolla(q.chi, scena, 1.4); const l = Math.hypot(w.x, w.z) || 1, n = { x: -w.x / l, y: 0, z: -w.z / l }; this.sbrecca({ x: q.x + n.x * 0.15, y: q.y, z: q.z + n.z * 0.15 }, n, w, LEGNO, k, false) }
    else if (q.tipo === 'muro') { const P = i < 4 ? this.sulMuro(o, w, q) : null, p = P ?? { x: q.x - w.x * 0.8, y: q.y, z: q.z - w.z * 0.8, n: { x: -w.x, y: 0, z: -w.z }, m: LEGNO }; this.M.nevicata?.scuoti?.(p.x, p.z, { base: p.y - 0.4, alto: 0.8, largo: 0.35, forza: 0.45 }); if (i < 2) this.suoni.legno(0.8 / (1 + q.t / 30)); if (!P?.vetro) this.sbrecca(p, p.n, w, p.m ?? LEGNO, k, !!P) }
    else if (q.tipo === 'pupazzo' || q.tipo === 'cubo') this.rompi?.(q.tipo, q.chi, w)
  }
  chiudi(S, scena, A, v) { for (const [chi, c] of this.presi ?? []) this.preso?.(c.tipo, chi, { x: c.x, y: c.y, z: c.z, dir: c.dir, forza: A.forza * (A.pallini > 1 ? limita(0.45 + c.n * 0.16, 0.5, 1.5) : 1), parte: PARTI(c.quota), rosa: A.pallini > 1, quota: c.quota, dist: c.t }); if (this.presi?.size) { let forte = false; for (const [chi, c] of this.presi) forte ||= c.quota > 0.86 || chi.azione?.male === 2; this.segna(forte) } this.presi?.clear() }
  /** Preso: le tacche attorno al mirino (rosse se è grave) e il tempo che si ferma un istante. */
  segna(forte) { this.mirino?.preso(forte); this.preso01 = forte ? 2 : 1; this.fermo = forte ? 0.022 : 0.012 }

  /** La neve sui rami vicini cade quando passa lo schiocco. */
  scrollaRami(o, scena, forza) {
    if (!forza) return; const M = this.M, k0 = Math.floor((o.z - M.min[1]) / TASS) * 100 + Math.floor((o.x - M.min[0]) / TASS), f = M.foreste.get(k0), V0 = this.vicini; V0.length = 0; if (!f) return
    for (let i = 0; i < f.length; i += 5) { const l = Math.hypot(f[i] - o.x, f[i + 2] - o.z); if (l < 32) V0.push([l, f[i], f[i + 2], f[i + 3]]) }
    if (M.boschi?.carico) return void M.boschi.carico.scuoti(o.x, 0, o.z, 32, 420 * forza * forza, 7, null) // la neve vera sui rami: src/neve-rami.js
    V0.sort((a, b) => a[0] - b[0]); for (const [l, x, z, alto] of V0.slice(0, 7)) this.scrolla({ x, z, alto, attesa: l / 340 }, scena, forza * (1 - l / 45))
  }
  scrolla(q, scena, forza) { const s = this.M.boschi?.carico.trova(q.x, q.z); if (s) return void this.M.boschi.carico.colpo(s, 900 * forza * forza, 0, 0, 0); const sp = scena.fxAp.sp, y = this.M.altezza(q.x, q.z), h = Math.min(q.alto ?? 9, 15); for (let k = 0; k < 14 * forza; k++) { const u = caso(0.25, 0.85), a = Math.random() * 6.283, r = (1 - u) * h * 0.24 * caso(0.6, 1.1); sp.lancia(q.x + Math.cos(a) * r, y + h * u, q.z + Math.sin(a) * r, caso(-0.3, 0.3), caso(-0.9, 0), caso(-0.3, 0.3), k % 3 ? caso(0.03, 0.07) : caso(0.3, 0.75), k % 3 ? GRANELLO : NUVOLA, y) } }
  espelli(tipo, U, v, vx, vz, quando) {
    const b = this.bossoli[this.bk++ % this.bossoli.length], p = (U.espelle ?? V(0.02, 0.06, -0.05)).clone(); this.gruppo.localToWorld(p); const x = V(-v.z, 0, v.x).normalize()
    b.a.visible = tipo === 'bossolo'; b.b.visible = !b.a.visible; b.g.position.copy(p); b.v.set(vx, caso(2, 2.8), vz).addScaledVector(x, caso(1.4, 2.4)).addScaledVector(v, -0.5); b.w.set(caso(-20, 20), caso(-20, 20), caso(-20, 20)); b.t = -quando; b.p = p; b.suona = true; b.g.visible = false; b.fuori = () => { p.copy(U.espelle ?? V()); this.gruppo?.localToWorld(p); b.g.position.copy(p) }
  }
  effetti(dt) {
    if (!this.pronto) return
    this.vampa.userData.passo(dt); this.fermo = Math.max(0, (this.fermo ?? 0) - dt)
    this.mirino.passo(dt)
    if (this.fuma > 0 && this.gruppo && this.spari) { this.fuma -= dt; if ((this.sbuffa = (this.sbuffa ?? 0) - dt) < 0) { this.sbuffa = 0.055; const b = this.gruppo.localToWorld((this.bf ??= V()).copy(this.vampa.position)); this.spari.lancia(NEBBIA, b.x, b.y, b.z, caso(-0.12, 0.12), caso(0.25, 0.5), caso(-0.12, 0.12), 0.018, caso(0.9, 1.7), FUMO, 0.30 * Math.min(1, this.fuma + 0.25), { attrito: 1.2, cresce: 6, peso: -0.25 }) } } // il filo di fumo che resta alla canna
    for (const b of this.bossoli) { if (b.t > 6) { b.g.visible = false; continue } const prima = b.t; b.t += dt; if (b.t < 0) continue; if (prima < 0) { b.fuori(); b.g.visible = true } if (b.fermo && b.t > 0.2) continue; b.fermo = false; b.v.y -= 9.81 * dt; b.g.position.addScaledVector(b.v, dt); b.g.rotation.x += b.w.x * dt; b.g.rotation.y += b.w.y * dt; b.g.rotation.z += b.w.z * dt; const h = this.M.altezza(b.g.position.x, b.g.position.z) + 0.008; if (b.g.position.y < h && b.t > 0.1) { b.g.position.y = h; b.fermo = true; if (b.suona) { b.suona = false } } }
    if (this.scarica && (this.scarica -= dt) <= 0) { this.scarica = 0; if (this.arma && this.arma.colpi <= 0) this.esaurita() } // scarica: la lasci cadere
  }
  /** La camera sopra la spalla destra mentre miri. */
  regia(d, pos, mira) {
    const k = this.kk ?? 0; if (k < 0.01 || !this.gruppo) return; const v = this.dir, l = Math.hypot(v.x, v.z) || 1, fx = v.x / l, fz = v.z / l, y0 = d.y ?? this.M.altezza(d.x, d.z)
    const lato = limita(0.62 + 0.42 * innerWidth / innerHeight, 0.78, 1.25), px = d.x - fx * 2.5 - fz * lato, pz = d.z - fz * 2.5 + fx * lato, py = Math.max(y0 + 1.72 - v.y * 2.3, this.M.altezza(px, pz) + 0.9)
    pos.x += (px - pos.x) * k; pos.y += (py - pos.y) * k; pos.z += (pz - pos.z) * k; mira.x += (px + v.x * 9 - mira.x) * k; mira.y += (py + v.y * 9 - 0.12 - mira.y) * k; mira.z += (pz + v.z * 9 - mira.z) * k
  }
  get zoom() { return this.gruppo ? (ARMI[this.arma?.id]?.zoom ?? 6) * (this.kk ?? 0) : 0 }
  /** Per il tasto del fuoco: { carica 0..1, preda, fermo }, o null se non hai un'arma da fuoco in uso. */
  get fuoco() { if (!this.arma || this.uso !== 'arma' || this.bloccate) return null; const A = ARMI[this.arma.id], q = this.k > 0.4 ? this.mirato : null, F = this.F ??= {}; F.carica = this.colpoN && this.attesa > 0 ? limita(1 - this.attesa / (A.canne && !this.arma.canna ? A.ricarica : A.cadenza), 0, 0.95) : 1; F.fermo = !!q?.fermo; F.preda = !!q?.tipo && !['neve', 'albero', 'muro'].includes(q.tipo); return F }
  get lento() { return (1 - 0.38 * (this.kk ?? 0) * liscio(0, 0.15, this.fiato)) * (this.fermo > 0 ? 0.24 : 1) }
}
