// I rami che si spezzano: ogni albero ha i suoi più bassi numerati uno per uno (attributo `ramo`, src/alberi.js), e qui si decide quale cede.
// I rametti secchi sotto la chioma si spezzano con niente. Quelli verdi si piegano e tornano (src/palchi.js); se li prendi vicino al tronco e vai forte cedono per gradi:
// prima scricchiolano e perdono qualche scheggia, poi si strappano e restano appesi alle fibre contro il fusto, più forte ancora volano via. Quello appeso, se lo riprendi, si stacca.
// Al posto del ramo resta il moncone col legno chiaro; il ramo vola via intero (src/schegge.js), con aghi, corteccia e schegge (src/minuzie.js).
import * as THREE from 'three'
import { PIEGHEVOLE } from './neve-rami.js'
import { nudo, potato } from './boschetto.js'

const tra = (a, b) => a + (b - a) * Math.random(), limita = (v, a, b) => Math.min(b, Math.max(a, v)), caso = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }
const P = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), PASSO = 24
/** Metri al secondo che spezzano un ramo verde: u dove lo prendi (0 al tronco, 1 in punta), r il suo raggio alla base in metri. In punta si piega e scappa, vicino al tronco no. */
export const cede = (u, r) => (3.6 + 11.5 * u) * limita(r / 0.034, 0.75, 1.5)
/** Quelli secchi: basta camminarci dentro. */
export const CEDE_SECCO = 1.3

export class RamiRotti {
  /** U: src/urti.js; trucioli: src/minuzie.js. */
  constructor(U, minuzie) { this.U = U; this.Z = minuzie; this.C = U.M.boschi?.carico; if (this.C) this.C.rami = this; this.conti = { secchi: 0, verdi: 0 } }
  lista(tipo) { return this.C.stampi[tipo]?.geometry.userData.rami }
  /** Il punto u del ramo R dell'albero all'indirizzo o. */
  punto(o, R, u, su = P) {
    const b = this.C.B.vicini[0], r = R.r + R.L * u, y = R.y + R.L * (R.su * u - R.giu * (R.lineare ? u : u * u) + R.punta * u * u * u), x = Math.cos(R.a) * r, z = Math.sin(R.a) * r
    return su.set(b[o] * x + b[o + 4] * y + b[o + 8] * z + b[o + 12], b[o + 1] * x + b[o + 5] * y + b[o + 9] * z + b[o + 13], b[o + 2] * x + b[o + 6] * y + b[o + 10] * z + b[o + 14])
  }
  /** Chi scia è andato da (x0, z0) a dove sta adesso: i rami che trova sulla strada. */
  passa(d, x0, z0, ux, uz, su) {
    const C = this.C, qui = C?.attorno; if (!qui?.length || d.v < 1) return; let persa = 0
    for (const a of qui) {
      if (a.h < PIEGHEVOLE || Math.abs(a.x - d.x) > 3.6 || Math.abs(a.z - d.z) > 3.6) continue; const b = C.B.vicini[0], tipo = b[a.o + 16], L = this.lista(tipo); if (!L || b[a.o + 17] !== a.x) continue
      const piede = this.U.h(d.x, d.z) + su, via = C.stati.get(C.chiave(a.x, a.z))?.via ?? 0, grosso = Math.hypot(b[a.o], b[a.o + 2]); let rotti = 0; const spoglio = nudo(b[a.o + 22])
      for (let k = 1; k < L.length && rotti < 3; k++) {
        const R = L[k], pende = (((C.stati.get(C.chiave(a.x, a.z))?.appesi ?? 0) >> (k - 1)) & 1) === 1; if (!R || ((via >> (k - 1)) & 1 && !pende) || (!R.secco && potato(R.y * a.h, R.a, spoglio))) continue; let u = -1
        if (pende) { this.punto(a.o, R, 0.15); if (d.v > 2.5 && P.y > piede - 0.2 && P.y - R.L * grosso < piede + 1.6 && this.U.passa(P.x, P.z, x0, z0, d) < 0.45) { rotti++; persa += 12; this.stacca(a.o, k, ux, uz, d.v) } continue }
        for (let i = 0; i < 9; i++) { const t = 0.06 + i * 0.115; this.punto(a.o, R, t); if (P.y > piede + 0.15 && P.y < piede + (d.accucciato ? 1.2 : 1.75) && this.U.passa(P.x, P.z, x0, z0, d) < (R.secco ? 0.32 : 0.38)) { u = t; break } }
        if (u < 0) continue; const r = R.R * grosso; const quanto = d.v / (R.secco ? CEDE_SECCO : cede(u, r) * (0.8 + 0.5 * caso(a.x + k, a.z))); if (quanto < 1) { if (!R.secco && quanto > 0.72 && u < 0.6) this.scricchiola(a, k, R, ux, uz, d.v); continue }
        persa += (R.secco ? 6 : 45 + 1.4e6 * Math.min(0.055, r) ** 3) * (quanto < 1.35 ? 0.7 : 1); rotti++; this.rompi(a.o, k, ux, uz, d.v, !R.secco && quanto < 1.35)
      }
    }
    if (persa) { const v = d.v; d.v = Math.sqrt(Math.max(1, v * v - 2 * persa / 85)); d.scossa = Math.max(d.scossa ?? 0, limita(0.03 + (v - d.v) * 0.5, 0, 0.35)) }
  }
  /** Le fibre cominciano a cedere, ma il ramo tiene: uno scricchiolio e due schegge, una volta sola per passaggio. */
  scricchiola(a, k, R, ux, uz, v) {
    const s = this.C.scheda(a.o), q = s.scricchia ??= {}, t = this.C.t; if (t - (q[k] ?? -9) < 1.5) return; q[k] = t; this.punto(a.o, R, 0.12)
    for (let i = 0; i < 3; i++) this.Z.lancia(i ? 'scorza' : 'scheggia', P.x, P.y, P.z, ux * tra(0, 1) + tra(-0.6, 0.6), tra(0.1, 1), uz * tra(0, 1) + tra(-0.6, 0.6), tra(0.02, 0.05), 1); this.schiocca(0.3, true, this.U.lontano(s.x, s.z))
  }
  /** Quello appeso si stacca del tutto e cade dov'era. */
  stacca(o, k, ux, uz, v) { const s = this.C.scheda(o); s.appesi &= ~(1 << (k - 1)); s.via &= ~(1 << (k - 1)); return this.rompi(o, k, ux, uz, v, false, true) }
  /** Il ramo k dell'albero all'indirizzo o si spezza, spinto verso (ux, uz) da chi va a v. appeso: si strappa ma resta attaccato alle fibre; giu: pendeva già. */
  rompi(o, k, ux, uz, v, appeso = false, giu = false) {
    const C = this.C, U = this.U, m = this.Z, s = C.scheda(o), b = C.B.vicini[0], R = this.lista(s.tipo)?.[k]; if (!R || s.rotto || ((s.via ?? 0) >> (k - 1)) & 1) return false
    s.via = (s.via ?? 0) | 1 << (k - 1); s.cambiato = true; this.conti[R.secco ? 'secchi' : 'verdi']++
    const grosso = Math.hypot(b[o], b[o + 2]), L = R.L * grosso * 0.92, A = this.punto(o, R, 0.10, new THREE.Vector3()), B = this.punto(o, R, 1, new THREE.Vector3()), neve = b[o + 19] ?? 1
    if (giu) { B.set(A.x + (B.x - A.x) * 0.42, A.y - L * 0.88, A.z + (B.z - A.z) * 0.42) }
    X.subVectors(B, A).normalize(); Z.crossVectors(X, Y.set(0, 1, 0)).normalize(); Y.crossVectors(Z, X); Q.setFromRotationMatrix(M.makeBasis(X, Y, Z)); const cx = (A.x + B.x) / 2, cy = (A.y + B.y) / 2, cz = (A.z + B.z) / 2, vx = ux * v * tra(0.35, 0.6), vz = uz * v * tra(0.35, 0.6)
    const nome = R.secco ? 'stecco' : R.ciuffi ? 'ramoCiuffo' : R.nudo ? 'ramoNudo' : 'ramo', c = neve * tra(0.92, 1.08), col = '#' + new THREE.Color(c, c, c).getHexString(), w = R.secco ? L : L * limita(1.15 - L * 0.08, 0.8, 1.1)
    if (appeso) { s.appesi = (s.appesi ?? 0) | 1 << (k - 1); C.palchi.strappa(s, k, (X.x * uz - X.z * ux) * Math.min(4, v * 0.35)) }
    const p = appeso ? null : U.schegge.lancia(nome, cx, cy, cz, vx + tra(-0.6, 0.6), tra(0.4, 1.4) + v * 0.05, vz + tra(-0.6, 0.6), { colore: col, scala: [L, w, w], q: [Q.x, Q.y, Q.z, Q.w], gira: R.secco ? 1 : 0.35, massa: R.secco ? 0.08 + L * 0.1 : 0.5 + 0.55 * L * L })
    if (p && !R.secco) p.c.w = [-uz * v * 0.10 + tra(-0.6, 0.6), (X.x * uz - X.z * ux > 0 ? -1 : 1) * v * 0.22, ux * v * 0.10 + tra(-0.6, 0.6)] // la punta resta indietro: gira attorno a dove l'hai preso
    // dove si è strappato: schegge chiare e corteccia; lungo il ramo, gli aghi
    const lancia = (tipo, n, u0, u1, g0, g1, f) => { for (let i = 0; i < n; i++) { this.punto(o, R, tra(u0, u1)); m.lancia(tipo, P.x + tra(-0.1, 0.1), P.y + tra(-0.08, 0.08), P.z + tra(-0.1, 0.1), ux * v * f * tra(0.2, 1) + tra(-1.1, 1.1), tra(0.2, 2), uz * v * f * tra(0.2, 1) + tra(-1.1, 1.1), tra(g0, g1), tipo === 'aghi' && R.nudo ? 1.5 : 1) } }
    lancia('scheggia', R.secco ? 1 : appeso ? 4 : giu ? 2 : 6, 0.05, 0.14, 0.03, R.secco ? 0.05 : 0.11, 0.4); lancia('scorza', R.secco ? 1 : 4, 0, 0.3, 0.02, 0.06, 0.35); if (!R.secco && !R.nudo) lancia('aghi', (giu ? 4 : 10) + Math.min(12, v) | 0, 0.2, 1, 0.05, 0.13, 0.55)
    if (!R.secco) { const a = Math.floor((R.a / 6.2831853 + 1) % 1 * 4) % 4; C.scarica(s, 0, a, 0.5, v * 0.4, ux, uz) }
    this.schiocca(R.secco ? 0.35 + 0.3 * caso(k, s.x) : limita(0.5 + R.R * grosso * 7, 0.5, 1), R.secco, U.lontano(s.x, s.z)); return true
  }
  /** Il tronco preso in pieno (o uno scoppio): la scossa stacca i rametti secchi, e se è forte davvero qualche ramo verde dalla parte del colpo. Lo chiama src/neve-rami.js. */
  botta(s, E, dx, dz, v) {
    if (s.h < PIEGHEVOLE || E < 700) return; const o = s.io * PASSO, b = this.C.B.vicini[0], L = b[o + 17] === s.x ? this.lista(s.tipo) : null; if (!L) return; let n = Math.min(4, E / 1300) | 0, grossi = E > 5200 ? 1 + (E > 9000) : 0
    for (let i = 1; i < L.length && n + grossi > 0; i++) { const R = L[i]; if (!R || ((s.via ?? 0) >> (i - 1)) & 1 || caso(i, s.x + E) < 0.35 || (!R.secco && potato(R.y * s.h, R.a, nudo(b[o + 22])))) continue; if (R.secco ? n <= 0 : grossi <= 0) continue; if (!R.secco) { this.punto(o, R, 1); if ((P.x - s.x) * dx + (P.z - s.z) * dz > 0) continue } if (this.rompi(o, i, dx, dz, Math.max(2, v * 0.5))) R.secco ? n-- : grossi-- }
    const r = 0.013 * s.h, x = s.x - dx * r, z = s.z - dz * r, y = this.U.h(x, z); for (let i = Math.min(14, 3 + E / 600) | 0; i > 0; i--) this.Z.lancia('scorza', x + tra(-0.15, 0.15), y + tra(0.5, 1.4), z + tra(-0.15, 0.15), -dx * tra(0.5, 2.5) + tra(-1, 1), tra(0, 2), -dz * tra(0.5, 2.5) + tra(-1, 1), tra(0.025, 0.09))
  }
  /** Lo schiocco: secco e alto per i rametti, uno strappo lungo per i rami vivi. */
  schiocca(forza, secco, lontano) {
    const s = this.U.suono; if (!s?.c) return; const k = forza / (1 + lontano / 14), t = 0.9 + Math.random() * 0.25
    s.soffio(s.grani, 'highpass', (secco ? 3300 : 2100) * t, 0.55 * k, 0.045); s.nota((secco ? 980 : 430) * t, 0.03, 0.12 * k)
    if (!secco) { s.nota(190 * t, 0.10, 0.14 * k); for (let i = 1; i < 4; i++) setTimeout(() => s.soffio(s.grani, 'bandpass', 1700 * tra(0.8, 1.3), 0.34 * k / i, 0.05), i * tra(22, 48)) }
  }
}
