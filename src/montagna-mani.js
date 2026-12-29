// Quello che chi gioca fa col corpo negli eventi della montagna, senza toccare la posa degli altri: le mani che stringono davvero la cassa e la fune,
// e lo sguardo che si alza un poco quando passa l'aereo o scende il telo. Si aggancia a d.vesti e a d.regia, come le armi (azione.js) e il palco (palco.js).
import * as THREE from 'three'
import { CASSA } from './aereo-forme.js'
import { cielo, inVista, OCCHIATA } from './aereo-evento.js'
import { limita, liscio } from './aereo-volo.js'
import { PRESE } from './prese.js'
const { sin, cos, hypot, abs, max, min, PI } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const ORLO = 0.994, ASSE = 0.018, BRACCIO = 0.545, TEMPO = { aereo: 5, telo: 5 } // altezza dell'orlo della cassa · quanto arriva la mano dalla spalla · secondi in cui lo sguardo aiuta, per ogni passaggio
/** L'asse della cassa nella mano: 26 mm di legno, il taglio contro il palmo, le quattro dita che scendono dentro e il pollice fuori, di fronte. */
PRESE.orlo ??= { forma: (x, y, z) => { const p = abs(x + 0.15) - 0.146, q = abs(y) - 0.196, s = abs(z) - 0.009; return hypot(max(p, 0), max(q, 0), max(s, 0)) + min(0, max(p, q, s)) - 0.004 }, posto: [0, 0, 0.001], pollice: [-0.035, 0.02, 0.022] }
/** La fune: due centimetri e mezzo di canapa, le dita si chiudono tutte attorno. */
PRESE.fune ??= { forma: (x, y, z) => hypot(x, max(0, abs(y) - 0.2), z) - 0.013, posto: [-0.0022, 0, -0.0015] }
const Q = new THREE.Quaternion(), M4 = new THREE.Matrix4(), SU = V(0, 1, 0), X1 = V(), Y1 = V(), Z1 = V(), S1 = V(), D1 = V()

/** Dove ci si mette per aprire: di fianco al lato più vicino, gli sci paralleli alla cassa. giro: rotation.y della cassa. Torna { x, z, rotta, lato }: lato 1 se la cassa resta a destra. */
export function accanto(p, giro, d, fuori = 0.44) {
  const c = cos(giro), s = sin(giro), dx = d.x - p.x, dz = d.z - p.z, lx = dx * c - dz * s, lz = dx * s + dz * c, W = CASSA[0] / 2, T = CASSA[2] / 2, diX = abs(lx) / W > abs(lz) / T
  const ax = diX ? (lx < 0 ? -1 : 1) * (W + fuori) : limita(lx, -0.25, 0.25), az = diX ? limita(lz, -0.2, 0.2) : (lz < 0 ? -1 : 1) * (T + fuori), nx = diX ? Math.sign(ax) : 0, nz = diX ? 0 : Math.sign(az)
  const x = p.x + ax * c + az * s, z = p.z - ax * s + az * c, wx = nx * c + nz * s, wz = -nx * s + nz * c // la normale del lato, nel mondo
  let rotta = Math.atan2(-wz, -wx); const r0 = d.rotta ?? 0; if (cos(rotta - r0) < 0) rotta += PI; return { x, z, rotta, lato: cos(rotta) * -wx + sin(rotta) * -wz > 0 ? 1 : -1, nx: wx, nz: wz, mezzo: diX ? W : T }
}

export class Mani {
  constructor(R) { this.R = R; this.k = 0; this.T = [0, 1].map(() => ({ k: 0, p: V(), asse: V(0, 1, 0), polo: V(), presa: 'sbarra', q: null })); this.mira = [V(), V()]; this.asse = [V(), V()]; this.verso = [0, 1].map(() => new THREE.Quaternion()); this.alza = this.gira = 0; this.resta = { ...TEMPO }; this.stretta = [0, 0]; this.dove = V() }
  /** Una volta sola per chi scia: dopo, d.vesti e d.regia passano anche di qui. I segni degli altri si copiano, se no ci si avvolgerebbe a vicenda all'infinito. */
  aggancia(d) {
    if (d.vesti && !d.vesti.montagna) { const prima = d.vesti; d.vesti = Object.assign((p) => { prima(p); this.vesti(p) }, prima, { montagna: true }) }
    if (d.regia && !d.regia.montagna) { const prima = d.regia; d.regia = Object.assign((pos, mira) => { prima(pos, mira); this.sguardo(pos, mira) }, prima, { montagna: true }) }
  }
  passo(dt, k) {
    const d = k.d; this.d = d; this.aggancia(d); this.nuovo = true; this.scelta = this.scegli(k); this.k = limita(this.k + (this.scelta ? 3.2 : -4) * dt, 0, 1); if (this.scelta) this.che = this.scelta; this.guarda(dt, k)
  }
  scegli(k) {
    const { R } = this, d = k.d; if (d.trick || d.caduta || !k.puoToccare) return null; const B = R.mongolfiera; if (B.tiene && B.fune) return 'fune'; if (!k.interagisce) return null
    const E = R.aereo.E, p = E.pacco; if (!p?.terra || !(E.stato === 'posato' && E.preso > 0 || E.stato === 'aperto' && E.t < 20 && ['tu', 'insieme'].includes(E.chi))) return null; return (d.v ?? 0) < 1.3 && hypot(d.x - p.x, d.z - p.z) < 1.5 ? 'cassa' : null
  }
  /** I due punti da stringere, nel mondo. Sulla cassa l'orlo dal lato di chi apre (la mano segue il coperchio finché si alza); sulla fune un pugno davanti all'altro. */
  punti(tu) {
    const { mira: M, asse: A } = this, d = this.d, g = tu.gruppo; g.getWorldQuaternion(Q)
    if (this.che === 'fune') { const F = this.R.mongolfiera.fune, P = F?.P; if (P) { const n = F.tengo ? min(P.length - 3, Math.ceil(F.tengo) * 3) : P.length - 3, m = max(0, n - (F.tengo ? 9 : 3)); D1.set(P[m] - P[n], P[m + 1] - P[n + 1], P[m + 2] - P[n + 2]).normalize().applyQuaternion(Q.clone().invert()); D1.z = min(D1.z, -0.35); D1.y = limita(D1.y, -0.3, 0.75); D1.normalize(); this.dir ??= D1.clone(); this.dir.lerp(D1, 0.12).normalize() } if (!this.dir) return false
      M[1].set(0.17, 1.08, -0.30); M[0].copy(M[1]).addScaledVector(this.dir, 0.24); for (const i of [0, 1]) { g.localToWorld(M[i]); A[i].copy(this.dir).applyQuaternion(Q) } return true }
    const s = this.R.aereo.scena, p = this.R.aereo.E.pacco; if (!s.corpo || !p) return false; const a = accanto(p, p.giro ?? 0, d), fx = sin(a.rotta), fz = -cos(a.rotta), lungo = limita((d.x - p.x) * fx + (d.z - p.z) * fz, -0.12, 0.12), fuori = a.mezzo
    const su = (s.alza ?? 0) < 0.22 ? 0.55 * sin(PI * s.alza) : 0 // il coperchio parte sotto le dita
    for (const i of [0, 1]) { const l = lungo + ((i ? 1 : -1) === a.lato ? 0.04 : 0.30); M[i].set(p.x + a.nx * (fuori - ASSE) + fx * l, s.corpo.position.y + s.g.position.y + ORLO + 0.0045 + su, p.z + a.nz * (fuori - ASSE) + fz * l); /* il polso resta fuori e un poco più alto, le nocche guardano dentro */ Z1.set(a.nx, 0.16, a.nz).normalize(); X1.copy(SU).addScaledVector(Z1, -Z1.y).normalize(); if (!i) X1.negate(); this.verso[i].setFromRotationMatrix(M4.makeBasis(X1, Y1.crossVectors(Z1, X1), Z1)); A[i].set(fx, 0, fz); if ((i ? 1 : -1) !== a.lato) A[i].negate() } this.lato = a.lato; return true
  }
  vesti(p) {
    const K = this.k; if (K < 0.01 || !this.che || p.caduto) { this.stretta[0] = this.stretta[1] = 0; if (K < 0.01) this.dir = null; return } const w = liscio(0, 1, K), fune = this.che === 'fune', prima = p.tiene
    if (fune) { const t = this.R.mongolfiera.tesa ?? 0; p.bustoAvanti = (p.bustoAvanti ?? 10) - (4 + 9 * t) * w; p.piega = (p.piega ?? 30) + 8 * t * w } else { p.bustoAvanti = (p.bustoAvanti ?? 10) + 13 * w; p.giroSpalle = (p.giroSpalle ?? 0) + 26 * (this.lato ?? 1) * w; p.testaG = (p.testaG ?? 0) + 24 * (this.lato ?? 1) * w; p.testaS = (p.testaS ?? 0) - 12 * w }
    p.mani = [0, 1].map((i) => (this.stretta[i] > 0.3 ? (fune ? 'fune' : 'orlo') : p.mani?.[i])); if (!p.mani[0] && !p.mani[1]) delete p.mani
    p.tiene = (tu, petto, assS, ...altro) => {
      this.tu = tu; const d9 = this.d; this.la = [d9.x, d9.y ?? this.R.M?.altezza?.(d9.x, d9.z) ?? 0, d9.z]; const P = prima?.(tu, petto, assS, ...altro); if (!this.punti(tu)) return P ?? this.T.map((t) => ({ ...t, k: 0 })); tu.gruppo.getWorldQuaternion(Q)
      if (fune) for (let g = 0; g < 4; g++) for (const i of [0, 1]) { D1.copy(this.mira[i]); tu.gruppo.worldToLocal(D1); S1.copy(petto).addScaledVector(assS, (i ? 1 : -1) * 0.172); D1.sub(S1); const L = D1.length(), via = L - BRACCIO * 0.94; if (via > 0) { D1.multiplyScalar(-via / L).applyQuaternion(Q); this.mira[0].add(D1); this.mira[1].add(D1) } } // troppo lontana: la fune si tira verso di sé, tutt'e due i pugni insieme
      Q.invert()
      return [0, 1].map((i) => {
        if (P?.[i]?.k > 0.05) return P[i]; const t = this.T[i], l = i ? 1 : -1; t.p.copy(this.mira[i]); tu.gruppo.worldToLocal(t.p); t.asse.copy(this.asse[i]).applyQuaternion(Q); t.presa = fune ? 'fune' : 'orlo'; t.q = fune ? null : (t.giro ??= new THREE.Quaternion()).copy(Q).multiply(this.verso[i]); S1.copy(petto).addScaledVector(assS, l * 0.172); D1.copy(t.p).sub(S1); const L = D1.length()
        const arriva = fune ? 1 : 1 - liscio(BRACCIO + 0.05, BRACCIO + 0.13, L); if (L > BRACCIO) t.p.copy(S1).addScaledVector(D1, BRACCIO / L); t.k = w * arriva; t.manca = max(0, L - BRACCIO); t.polo.set(l * 0.75, -0.7, 0.35); this.stretta[i] = t.k; return t
      })
    }
  }
  /** Dove passa davvero la fune nel pugno i, adesso: la mano di chi scia com'era disegnata, portata dov'è lui in questo fotogramma. Torna { p, asse } o null. */
  pugno(i, o) {
    const { tu, d, la } = this; if (!(this.k > 0.4) || this.che !== 'fune' || !la || !(this.stretta[i] > 0.4)) return null; const m = tu.guanti?.[i]?.mano, P = tu.dita?.posto?.(i, 'fune'); if (!m || !P) return null
    M4.multiplyMatrices(m.matrixWorld, P); o.p.setFromMatrixPosition(M4); o.p.x += d.x - la[0]; o.p.y += (d.y ?? this.R.M.altezza(d.x, d.z)) - la[1]; o.p.z += d.z - la[2]; o.asse.setFromMatrixColumn(M4, 1).normalize(); return Number.isFinite(o.p.x) ? o : null
  }
  /** Che cosa c'è da vedere in cielo, e se chi scia può permettersi di alzare lo sguardo. */
  guarda(dt, k) {
    const E = this.R.aereo.E, d = k.d, M = this.R.M; if (E.id !== this.id) { this.id = E.id; this.resta = { ...TEMPO } } let vuole = 0, lato = 0; const p = E.pacco, w = E.volo, c = (che, x, y, z) => { if (this.resta[che] <= 0 || !inVista(M, d, x, y, z)) return false; const y0 = (d.y ?? M.grezza(d.x, d.z)) + 2.2, e = (y - y0) / (hypot(x - d.x, z - d.z) || 1); this.resta[che] -= dt; vuole = limita(e - (cielo(M, d) - 0.10), 0, OCCHIATA); const g = Math.atan2(x - d.x, d.z - z) - (d.rotta ?? 0), a = Math.atan2(sin(g), cos(g)); lato = Math.sign(a) * limita(abs(a) - 0.36, 0, 0.17); return true }
    if (k.interagisce && (d.v ?? 0) < 17 && !d.trick && !d.piedi) { if (!(p && !p.terra && p.telo > 0.4 && c('telo', p.x, p.y + 7, p.z)) && E.vola && E.s > -300 && E.s < 260 && hypot(w.x - d.x, w.z - d.z) < 520) c('aereo', w.x, w.y, w.z) }
    this.alza += (vuole - this.alza) * (1 - Math.exp(-dt * (vuole > this.alza ? 1.7 : 1.1))); if (this.alza < 1e-4) this.alza = 0; this.gira += (lato - this.gira) * (1 - Math.exp(-dt * 1.4)); if (abs(this.gira) < 1e-4) this.gira = 0
  }
  sguardo(pos, mira) { this.R.tunnel?.sguardo(pos, mira); if (!this.nuovo || !this.alza && !this.gira) return; this.nuovo = false; const x = mira.x - pos.x, z = mira.z - pos.z, c = cos(this.gira), s = sin(this.gira); mira.y += this.alza * hypot(x, z); mira.x = pos.x + x * c - z * s; mira.z = pos.z + x * s + z * c }
}
