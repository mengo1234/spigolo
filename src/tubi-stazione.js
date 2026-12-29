// La tubisteria delle stazioni: tubi con le curve ad arco vero, a gomito liscio o a spicchi saldati, flange con la guarnizione e i bulloni,
// cordoni di saldatura, collari a due metà, piastre coi tirafondi. Ogni tubo dichiara dove comincia e dove finisce («capi»): le prove lo controllano.
// Tutto finisce nella materia comune della stazione (materia.js): nessun disegno in più, conta solo il numero di triangoli.
import * as THREE from 'three'
import { qualita } from './qualita.js'

const PI = Math.PI, V = (p) => new THREE.Vector3(...p)
const SU = new THREE.Vector3(0, 1, 0), LUNGO = new THREE.Vector3(0, 0, 1), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4()
/** Le sezioni piene e la bulloneria minuta solo dove il telefono le regge. */
export const fine = () => !['leggera', 'media'].includes(qualita.nome)
const T = (k, c) => ({ k, c })
/** Le materie dei ferri: lo zinco è opaco e a fiori, l'acciaio dei dadi più liscio e chiaro, la gomma e la plastica non hanno metallo. */
export const FERRI = { zinco: T('metallo', 0xaeb6bc), dado: T('metallo', 0xd3d8dc), saldatura: T('metallo', 0x7e868d), gomma: T('opaco', 0x16191d), plastica: T('opaco', 0x4a5057), malta: T('cemento', 0x8c8b85) }

/** L'asse di un tubo: gli spigoli diventano archi di raggio R. Torna i punti e, per ognuno, quanta strada è fatta. `spicchi`: in quanti pezzi si taglia un gomito a 90°. */
export function asse(punti, R, spicchi) {
  const P = punti.map(V), Q = [P[0]]
  for (let i = 1; i + 1 < P.length; i++) {
    const a = P[i - 1].clone().sub(P[i]), b = P[i + 1].clone().sub(P[i]), la = a.length(), lb = b.length(); a.divideScalar(la); b.divideScalar(lb)
    const piega = PI - Math.acos(Math.max(-1, Math.min(1, a.dot(b)))); if (piega < 0.02) { Q.push(P[i]); continue }
    const t = Math.min(R * Math.tan(piega / 2), la * (i > 1 ? 0.499 : 0.98), lb * (i + 2 < P.length ? 0.499 : 0.98)), r = t / Math.tan(piega / 2)
    const centro = P[i].clone().addScaledVector(a.clone().add(b).normalize(), Math.hypot(r, t)), A = P[i].clone().addScaledVector(a, t), u = A.clone().sub(centro), v = a.clone().negate(), n = Math.max(2, Math.round(spicchi * piega / (PI / 2)))
    for (let k = 0; k <= n; k++) { const g = piega * k / n; Q.push(centro.clone().addScaledVector(u, Math.cos(g)).addScaledVector(v, r * Math.sin(g))) }
  }
  Q.push(P.at(-1)); const L = [Q[0]]; for (const q of Q) if (q.distanceTo(L.at(-1)) > 1e-4) L.push(q)
  const s = [0]; for (let i = 1; i < L.length; i++) s.push(s[i - 1] + L[i].distanceTo(L[i - 1]))
  return { Q: L, s, lungo: s.at(-1) }
}
/** Il punto a `d` metri dall'inizio, con la direzione. */
export function lungoAsse({ Q, s }, d) { let i = 1; while (i < Q.length - 1 && s[i] < d) i++; const t = Q[i].clone().sub(Q[i - 1]).normalize(); return { p: Q[i - 1].clone().addScaledVector(t, d - s[i - 1]), t } }

/** La pelle di un tubo: ogni tratto è un cilindro tagliato sul piano di mezzo fra i due, così la sezione non si strozza in curva. netto: spicchi di lamiera con lo spigolo vivo. */
export function pelle({ Q }, r, lati, netto = false) {
  const pos = [], nor = [], idx = [], N = Q.length, D = Q.slice(1).map((q, i) => q.clone().sub(Q[i]).normalize()), a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3(), m = new THREE.Vector3(), p = new THREE.Vector3()
  a.set(Math.abs(D[0].y) > 0.9 ? 1 : 0, Math.abs(D[0].y) > 0.9 ? 0 : 1, 0); a.addScaledVector(D[0], -a.dot(D[0])).normalize()
  const A = [a.clone()]; for (let i = 1; i < D.length; i++) A.push(A[i - 1].clone().addScaledVector(D[i], -A[i - 1].dot(D[i])).normalize())
  const riga = (i, d, da) => { // l'anello del punto i, visto dal tratto d
    m.copy(D[Math.max(0, i - 1)]).add(D[Math.min(D.length - 1, i)]).normalize(); a.copy(A[d]); b.crossVectors(D[d], a)
    for (let k = 0; k <= lati; k++) { const g = k / lati * 2 * PI; n.set(0, 0, 0).addScaledVector(a, Math.cos(g)).addScaledVector(b, Math.sin(g)); p.copy(n).multiplyScalar(r); p.addScaledVector(D[d], -p.dot(m) / D[d].dot(m)).add(Q[i]); pos.push(p.x, p.y, p.z); if (!netto && i && i < N - 1) n.addScaledVector(m, -n.dot(m)).normalize(); nor.push(n.x, n.y, n.z) } return da
  }
  for (let i = 0, base = 0; i + 1 < N; i++) {
    if (netto || !i) riga(i, i); riga(i + 1, i); const q = netto ? i * 2 * (lati + 1) : base, w = q + lati + 1; base = w
    for (let k = 0; k < lati; k++) idx.push(q + k, q + k + 1, w + k, w + k, q + k + 1, w + k + 1)
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); g.type = 'TorusGeometry'; return g // «TorusGeometry»: senza spigoli da consumare (spigoli.js)
}
/** Un pezzo tornito lungo z: profilo [raggio, z]. */
const tornio = (p, lati) => new THREE.LatheGeometry(p.map(([r, z]) => new THREE.Vector2(Math.max(r, 0), z)), lati).rotateX(PI / 2)
/** Un dado esagonale con la rondella, che guarda +z. Lontano dagli occhi basta l'esagono. */
const dado = (r) => (fine() ? tornio([[r * 1.45, 0], [r * 1.45, r * 0.3], [r, r * 0.3], [r, r * 1.2], [0, r * 1.4]], 6) : tornio([[r, 0], [r, r * 1.2], [0, r * 1.2]], 6))

export class Tubi {
  /** `grossi`: anche da lontano; altrimenti solo entro la distanza delle minuterie. */
  constructor(C) { this.C = C; this.casse = new Map(); this.lista = (C.G.userData.tubi ??= []) }
  metti(g, m, { grosso = false, ombra = true } = {}) { const k = m.k + m.c + grosso + ombra; if (!this.casse.has(k)) this.casse.set(k, { m, grosso, ombra, g: [] }); this.casse.get(k).g.push([g]); return g }
  /** Porta un pezzo costruito attorno a z nel punto p, con z lungo t (e `giro` attorno a t). */
  posa(g, p, t, giro = 0) { _q.setFromUnitVectors(LUNGO, t); if (giro) _q.multiply(new THREE.Quaternion().setFromAxisAngle(LUNGO, giro)); return g.applyMatrix4(_m.compose(p, _q, new THREE.Vector3(1, 1, 1))) }
  chiudi() { for (const { m, grosso, ombra, g } of this.casse.values()) this.C.add(g, m, ombra, !grosso); this.casse.clear() }

  /** Un tubo dall'inizio alla fine. capi: [come comincia, come finisce], ognuno 'terra' (entra nel cemento o nella neve), 'dentro' (entra in un altro pezzo),
   *  'saldato' (muore contro un altro pezzo, col cordone) o 'tappo' (chiuso da un tappo suo: solo per chi è tenuto da `regge`). */
  tubo(nome, punti, r, { m = FERRI.zinco, R = r * 3, lati = fine() ? 16 : 10, spicchi = null, capi = ['dentro', 'dentro'], regge = null, grosso = false, ombra = true } = {}) {
    const E = asse(punti, R, spicchi ?? (fine() ? 7 : 4)), g = pelle(E, r, lati, !!spicchi); this.metti(g, m, { grosso, ombra }); this.lista.push({ nome, r, punti: E.Q.map((q) => q.toArray()), capi, regge, spicchi: !!spicchi })
    capi.forEach((c, k) => { const p = k ? E.Q.at(-1) : E.Q[0], t = (k ? E.Q.at(-1).clone().sub(E.Q.at(-2)) : E.Q[0].clone().sub(E.Q[1])).normalize()
      if (c === 'tappo') this.metti(this.posa(tornio([[r * 1.06, -r * 0.5], [r * 1.06, r * 0.12], [r * 0.8, r * 0.42], [0, r * 0.5]], lati), p, t), FERRI.gomma, { grosso, ombra: false })
      else if (c === 'saldato') this.cordone(p.clone().addScaledVector(t, -r * 0.12), t, r) })
    if (spicchi) for (let i = 1; i + 1 < E.Q.length; i++) { const a = E.Q[i].clone().sub(E.Q[i - 1]).normalize(), b = E.Q[i + 1].clone().sub(E.Q[i]).normalize(); if (a.dot(b) < 0.9999) this.cordone(E.Q[i], a.add(b).normalize(), r * 1.002, m) } // la giunzione aggraffata fra uno spicchio e l'altro
    return E
  }
  /** Il cordone di saldatura: un anello basso e irregolare attorno al tubo. */
  cordone(p, t, r, m = FERRI.saldatura) { const w = Math.min(0.012, r * 0.16), n = r > 0.2 ? (fine() ? 32 : 18) : fine() ? 14 : 9, g = new THREE.TorusGeometry(r, w, fine() ? 4 : 3, n), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const e = 1 + 0.012 * Math.sin(i * 2.7) * Math.min(1, 0.08 / r); q.setXYZ(i, q.getX(i) * e, q.getY(i) * e, q.getZ(i)) } this.metti(this.posa(g, p, t), m, { ombra: false }) }
  /** Due flange affacciate con la guarnizione in mezzo e n bulloni che le passano. */
  flangia(p, t, r, { n = 8, orlo = Math.max(0.028, r * 0.2), sp = Math.max(0.01, r * 0.05), m = FERRI.zinco, grosso = false } = {}) {
    const lati = fine() ? 28 : 14, R = r + orlo, gu = sp * 0.35, b = Math.min(0.016, orlo * 0.26)
    for (const s of [-1, 1]) this.metti(this.posa(tornio(s > 0 ? [[r * 0.98, gu], [R - 0.003, gu], [R, gu + 0.003], [R, gu + sp - 0.003], [R - 0.003, gu + sp], [r * 0.98, gu + sp]] : [[r * 0.98, -gu - sp], [R - 0.003, -gu - sp], [R, -gu - sp + 0.003], [R, -gu - 0.003], [R - 0.003, -gu], [r * 0.98, -gu]], lati), p, t), m, { grosso })
    this.metti(this.posa(tornio([[R - 0.006, -gu], [R - 0.006, gu]], lati), p, t), FERRI.gomma, { ombra: false })
    for (let k = 0; k < n; k++) for (const s of fine() ? [-1, 1] : [1]) { const a = (k + 0.5) / n * 2 * PI, g = dado(b); if (s < 0) g.rotateX(PI); g.translate(Math.cos(a) * (r + orlo * 0.52), Math.sin(a) * (r + orlo * 0.52), s * (gu + sp)); this.metti(this.posa(g, p, t), FERRI.dado, { ombra: false }) }
    for (const s of [-1, 1]) this.cordone(p.clone().addScaledVector(t, s * (gu + sp)), t, r)
  }
  /** Il collare a due metà che stringe un tubo; `verso`: da che parte stanno le orecchie coi bulloni. */
  collare(p, t, r, { w = Math.max(0.03, r * 0.35), sp = 0.005, m = FERRI.zinco, verso = null, gomma = false } = {}) {
    const lati = r > 0.2 ? (fine() ? 32 : 18) : fine() ? 20 : 10, e = (gomma ? 0.003 : 0.0008) + r * (1 / Math.cos(PI / lati) - 1), g0 = r * (1 / Math.cos(PI / lati) - 1) // il poligono sta tutto fuori dal tubo
    if (gomma) this.metti(this.posa(tornio([[r + g0, -w * 0.62], [r + e + sp * 0.5, -w * 0.62], [r + e + sp * 0.5, w * 0.62], [r + g0, w * 0.62]], lati), p, t), FERRI.gomma, { ombra: false })
    this.metti(this.posa(tornio([[r + e, -w / 2], [r + e + sp, -w / 2], [r + e + sp, w / 2], [r + e, w / 2]], lati), p, t), m)
    if (!verso) return; const o = V(verso); o.addScaledVector(t, -o.dot(t)).normalize(); const l = new THREE.Vector3().crossVectors(t, o), M = new THREE.Matrix4().makeBasis(o, l, t)
    for (const s of [-1, 1]) for (const f of [-1, 1]) this.metti(new THREE.BoxGeometry(0.026, 0.005, w).applyMatrix4(M).translate(...p.clone().addScaledVector(o, s * (r + e + sp + 0.011)).addScaledVector(l, f * 0.0045).toArray()), m, { ombra: false })
    for (const s of [-1, 1]) this.metti(dado(0.0055).applyMatrix4(new THREE.Matrix4().makeBasis(t, o, l)).translate(...p.clone().addScaledVector(o, s * (r + e + sp + 0.013)).addScaledVector(l, 0.007).toArray()), FERRI.dado, { ombra: false })
  }
  /** Una piastra d'appoggio imbullonata al cemento, a quota y: letto di malta, tirafondi con dado, fazzoletti saldati al palo. */
  piastra(x, y, z, r, { lato = r * 2 + 0.2, n = 4, fazzoletti = 4, tonda = false, m = FERRI.zinco, sp = 0.018, grosso = false } = {}) {
    const q = lato / 2, giu = V([x, y, z]), malta = tonda ? tornio([[q * 1.08, 0], [q * 1.02, 0.02], [0, 0.02]], fine() ? 28 : 14).rotateX(-PI / 2) : new THREE.BoxGeometry(lato * 1.08, 0.02, lato * 1.08).translate(0, 0.01, 0)
    this.metti(malta.translate(...giu.toArray()), FERRI.malta, { ombra: false }); const p = tonda ? tornio([[q, 0], [q, sp], [r * 0.5, sp]], fine() ? 28 : 14).rotateX(-PI / 2) : new THREE.BoxGeometry(lato, sp, lato).translate(0, sp / 2, 0)
    this.metti(p.translate(x, y + 0.02, z), m, { grosso }); const su = y + 0.02 + sp, b = Math.min(0.018, lato * 0.032)
    for (let k = 0; k < n; k++) { const a = (k + 0.5) / n * 2 * PI, d = tonda ? q - b * 2.6 : (q - b * 2.6) * Math.SQRT2; this.metti(dado(b).rotateX(-PI / 2).translate(x + Math.cos(a) * d, su, z + Math.sin(a) * d), FERRI.dado, { ombra: false }) }
    const f = q - r - b * 1.2; if (f > 0.02 && fine()) for (let k = 0; k < fazzoletti; k++) { const a = k / fazzoletti * 2 * PI, h = Math.min(0.24, f * 1.6), g = new THREE.ExtrudeGeometry(new THREE.Shape([[0, 0], [f, 0], [f, 0.02], [0.015, h], [0, h]].map((c) => new THREE.Vector2(...c))), { depth: 0.01, bevelEnabled: false }).translate(r * 0.985, 0, -0.005).rotateY(a); this.metti(g.translate(x, su, z), m, { ombra: false }) }
    this.cordone(V([x, su + 0.003, z]), SU, r); return su
  }
  /** Una guaina di plastica o un tubo sottile lungo un muro o un palo, con le graffe ogni `ogni` metri. verso: dove sta il muro. */
  guaina(nome, punti, r, { ogni = 0.7, verso = null, m = FERRI.zinco, capi = ['terra', 'dentro'], R = r * 5 } = {}) {
    const E = this.tubo(nome, punti, r, { m, R, lati: fine() ? 10 : 7, capi, ombra: false }), o = verso && V(verso)
    for (let d = ogni * 0.5; o && d < E.lungo - 0.05; d += ogni) { const { p, t } = lungoAsse(E, d); if (Math.abs(t.dot(o)) > 0.3) continue; const l = new THREE.Vector3().crossVectors(o, t), M = new THREE.Matrix4().makeBasis(l, o, t)
      this.metti(this.posa(tornio([[r + 0.0006, -0.011], [r + 0.0032, -0.011], [r + 0.0032, 0.011], [r + 0.0006, 0.011]], fine() ? 10 : 7), p, t), FERRI.dado, { ombra: false }); this.metti(new THREE.BoxGeometry(r * 2 + 0.045, 0.0025, 0.022).applyMatrix4(M).translate(...p.clone().addScaledVector(o, r - 0.0005).toArray()), FERRI.dado, { ombra: false }) }
    return E
  }
  /** Il pressacavo: un dado grosso con la ghiera dove un tubo entra in una scatola. t guarda fuori dalla scatola. */
  pressacavo(p, t, r) { this.metti(this.posa(tornio([[r * 1.75, -0.002], [r * 1.75, r * 0.9], [r * 1.4, r], [r * 1.35, r * 1.9], [r * 1.02, r * 2.1]], 6), p, t), FERRI.plastica, { ombra: false }) }
}
