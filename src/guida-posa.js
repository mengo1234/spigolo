// Chi guida, visto da fuori: seduto in sella con le mani sul manubrio, o nella cabina del gatto. E la camera dietro al mezzo.
// Le misure sono quelle dei modelli (guardano +z, x a sinistra); lo sciatore guarda −z, quindi x e z cambiano segno.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { SEDILE } from './gatti.js'
import { REGOLE_GUIDA } from './guidare.js'
import { Guida, sulManubrio } from './presa-volante.js'
import { GIRO_GATTO, LEVA, VOLANTE } from './cabina-gatto.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), sfuma = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const GIRA = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI), Q = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), SU = V(0, 1, 0), A = V(), B = V(), C = V(), I = new THREE.Quaternion(), DOVE = V(), GIRO = new THREE.Quaternion(), E = new THREE.Euler()
/** Dove stanno le cose su ogni mezzo, in metri. y: dove poggiano i piedi; dentro e fuori: i capi della manopola sinistra (slitte.js, macchine.js); perno del manubrio. */
export const POSTI = {
  slitta: { y: 0.34, z: 0.02, sede: { y: 0.56, z: 0.74 }, perno: [0, 1.0, 0.07], dentro: [0.285, 1.122, -0.04], fuori: [0.41, 1.09, -0.12], busto: 22, base: 1.45, larghi: 0.12 },
  gatto: { y: SEDILE[1] - 0.46, z: SEDILE[2] + 0.46, sede: { y: 0.465, z: 0.46 }, busto: -5, base: 0.9, larghi: 0 },
}
/** Gli sci restano sul mezzo: di fianco alla sella, le punte avanti. Sul gatto stanno nel portasci dietro. */
function sciLegati(tu, P, gatto, w) {
  for (const i of [0, 1]) { const F = tu.piedi[i], sci = F.userData.sci; if (!sci) continue; sci.visible = !(gatto && w > 0.6); I.copy(F.quaternion).invert()
    A.set(i ? 0.43 : -0.43, 0.26, 0.55).lerp(B.set(0.2 + i * 0.095, 1.44, -0.16), 1 - w); Q.setFromEuler(E.set(-0.3 * (1 - w) + 0.04 * w, 0.06 * (1 - w), (i ? -1 : 1) * 1.35 * w)); sci.quaternion.copy(I).multiply(Q); sci.position.copy(A.sub(F.position).applyQuaternion(I)) }
}
/** La leva segue la lama: avanti mentre scende, indietro mentre sale, un filo di lato in curva; e trema col motore. */
function muoviLeva(q, L, dt, t) {
  const b = q.lama ?? 0, v = dt > 0 ? limita((b - (L.prima ?? b)) / dt, -1, 1) : 0; L.prima = b; const k = 1 - Math.exp(-dt * 11)
  L.a += (-v * 0.13 - L.a) * k; L.b += (-(q.f.sterzo ?? 0) * 0.035 + 0.0015 * Math.sin(t * 61) - L.b) * k
}
export function posaMezzo(G, sc, dt, posaIdeale) {
  const q = G.q, f = q.f, tu = sc.tu, d = sc.d, gatto = q.T.di === 'gatto', P = POSTI[q.T.di], R = REGOLE_GUIDA; tu.chi = d; sc.saliva = false; sc.trAp.ult = null
  q.visto.segui(f, dt); if (gatto) G.lama.mostra(q, dt)
  if (gatto && G.salita.attiva) { const p = { ...posaIdeale(0), rotta: 0, spigolo: 0, angolazione: 0, bustoAvanti: P.busto, giroSpalle: 0, base: P.base, larghi: [0, 0], scalzo: 1, passi: [0, 0], piega: 98, sede: { w: 1, y: P.sede.y, z: P.sede.z, appesi: false }, sparisce: [1, 1], tempo: sc.t, vento: 0 }
    return G.salita.posa(sc, dt, p, P.y, P.z, (p, k) => { if (!tu.dita?.pronte) return; const g = q.guida ??= new Guida({ ...VOLANTE }, { leva: { ...LEVA, a: 0, b: 0 }, posto: 94 }); muoviLeva(q, g.leva, dt, sc.t); g.passo(dt, 0); p.tiene = (t, petto, assS, su) => g.posa(t, petto, assS, su, k, (v) => { v.y -= P.y; v.z += P.z }) }) }
  if (!gatto && G.salita.attiva) { const p = { ...posaIdeale(0), rotta: 0, spigolo: 0, angolazione: 0, bustoAvanti: P.busto, giroSpalle: 0, base: P.base, larghi: [P.larghi, P.larghi], scalzo: 1, passi: [0, 0], piega: 98, sede: { w: 1, y: P.sede.y, z: P.sede.z, appesi: false }, sparisce: [1, 1], tempo: sc.t, vento: 0 }
    return G.salita.posa(sc, dt, p, P.y, P.z, (p, k) => { if (tu.dita?.pronte) p.tiene = (t, petto, assS, su) => sulManubrio(t, P, 0, petto, assS, su, k, (v) => { v.y -= P.y; v.z += P.z }) }) }
  const w = G.fase === 'raddrizza' ? 0 : G.fase === 'sale' ? sfuma(0, 1, G.t / R.sale) : G.fase === 'scende' ? 1 - sfuma(0, 1, G.t / R.scende) : 1, siede = sfuma(0.45, 1, w), lato = -G.lato // il lato della rotta: + a destra; nel modello x va a sinistra
  const corpo = q.visto.telaio; corpo.updateWorldMatrix(true, false)
  // la strada: da terra alla pedana (sul gatto prima si monta sul cingolo), poi in sella
  A.set(0, P.y, P.z).applyMatrix4(corpo.matrixWorld)
  if (w < 1) { B.set(lato * (gatto ? 2.75 : 1.05), 0, gatto ? 0.6 : 0.05).applyMatrix4(corpo.matrixWorld); B.y = Math.max(B.y, G.T.h(B.x, B.z)); if (gatto) { C.set(lato * 1.45, 1.12, 0.6).applyMatrix4(corpo.matrixWorld); if (w < 0.5) A.copy(B).lerp(C, w * 2); else A.lerpVectors(C, B.copy(A), w * 2 - 1) } else { A.lerpVectors(B, C.copy(A), w); A.y += 0.22 * Math.sin(Math.PI * w) } }
  corpo.getWorldQuaternion(Q).multiply(GIRA); if (w < 1) { Q1.setFromAxisAngle(SU, -f.rotta - lato * -1.2 * (1 - w)); Q.slerp(Q1, 1 - w) }
  DOVE.copy(A); GIRO.copy(Q) // A e Q servono anche alle mani e agli sci
  const v = f.v, curva = f.sterzo * limita(Math.abs(v) / 6, 0, 1), gira = gatto ? -f.sterzo * GIRO_GATTO : -q.visto.sterzo * 1.15, trema = 0.4 * Math.sin(sc.t * 47) * limita(Math.abs(v) / 14, 0, 1), sforzo = gatto ? 0 : limita((f.pattina ?? 0) * 10 + (f.aria ? 14 : 0), 0, 16)
  const p = { ...posaIdeale(0), rotta: 0, spigolo: 0, angolazione: gatto ? 0 : curva * 17, bustoAvanti: 14 + (P.busto + sforzo - 14) * siede + trema, giroSpalle: gatto ? 0 : curva * 8, base: 1 + (P.base - 1) * siede, larghi: [P.larghi * siede, P.larghi * siede], scalzo: 1, passi: [0, 0], piega: 26 + 72 * siede - (f.aria && !gatto ? 26 : 0) - Math.abs(f.molla) * 60, sede: { w: siede * (f.aria && !gatto ? 0.55 : 1), y: P.sede.y, z: P.sede.z, appesi: false }, sparisce: [1, 1], tempo: sc.t, vento: limita(Math.abs(v) / 18, 0, 1) }
  if (tu.dita?.pronte && siede > 0.02) { const casa = (v) => { v.y -= P.y; v.z += P.z } // il corpo ha l'origine sulla pedana
    if (gatto) { const g = q.guida ??= new Guida({ ...VOLANTE }, { leva: { ...LEVA, a: 0, b: 0 }, posto: 94 }); muoviLeva(q, g.leva, dt, sc.t); g.passo(dt, gira); p.tiene = (t, petto, assS, su) => g.posa(t, petto, assS, su, siede, casa) } else p.tiene = (t, petto, assS, su) => sulManubrio(t, P, gira, petto, assS, su, siede, casa) }
  tu.gruppo.rotation.order = 'XYZ'; tu.applica(p); if (q.sci && G.salita.tavola) { G.salita.q = q; G.salita.posaTavola(tu, null, P.y, P.z, 1, q.sci) } else if (gatto && q.sci) G.salita.sci(tu, null, P.y, P.z, 1, q.sci); else if (!gatto && !q.sci && G.fase === 'guida') { /* salito a piedi: gli sci sono rimasti dove li aveva lasciati */ G.M.pedone?.spoglia?.(tu, true) } else sciLegati(tu, P, gatto, w); tu.gruppo.position.copy(DOVE); tu.gruppo.quaternion.copy(GIRO); tu.gruppo.updateMatrixWorld(); tu.gruppo.visible = true; sc.posaPrima = tu.posa
}
export function inquadraMezzo(G, sc, dt) {
  if (G.salita.attiva) return G.salita.inquadra(sc, dt)
  const q = G.q, f = q.f, M = sc.ap, gatto = q.T.di === 'gatto', v = Math.hypot(f.vx, f.vz), va = v > 2 && !gatto ? Math.atan2(f.vx, -f.vz) : f.rotta, d1 = Math.atan2(Math.sin(va - f.rotta), Math.cos(va - f.rotta)), vai = Math.abs(d1) < 1.6 ? f.rotta + d1 * 0.6 : f.rotta
  if (sc.salta) sc.yaw = f.rotta; sc.yaw += Math.atan2(Math.sin(vai - sc.yaw), Math.cos(vai - sc.yaw)) * (1 - Math.exp(-dt * (gatto ? 1.9 : 3.2)))
  const s = Math.sin(sc.yaw), c = -Math.cos(sc.yaw), k = sc.verticale ? 1.18 : 1, die = (gatto ? 9.8 : 5.3 + 0.03 * v) * k, alt = (gatto ? 4.7 : 2.0) * k, suolo = M.altezza(f.x, f.z), av = (M.altezza(f.x + s * 14, f.z + c * 14) - suolo) / 14
  sc.pendio = sc.salta || sc.pendio === undefined ? av : sc.pendio + (av - sc.pendio) * (1 - Math.exp(-dt * 2)); const m = limita(sc.pendio, -0.6, 0.35), px = f.x - s * die, pz = f.z - c * die, y = f.y - (f.sotto ?? 0) * 0.5
  const pos = V(px, Math.max(y - die * m * 0.62 + alt, M.altezza(px, pz) + 1.2), pz), mira = V(f.x + s * (gatto ? 4 : 4.5), y + 4.5 * m + (gatto ? 1.0 : 0.95), f.z + c * (gatto ? 4 : 4.5)); sc.allarga(dt, v * (gatto ? 1 : 0.9)); const giu = sc.molleggia(dt); sc.fissa = !!sc.d.ripresa?.(pos, mira)
  sc.inquadra(pos, mira, dt, 9, limita(f.lato * 0.006, -0.05, 0.05)); const t = sc.t, b = (gatto ? 0.006 : 0.0025) + v * 0.0005; sc.c.position.y += giu + b * Math.sin(t * (gatto ? 63 : 97)); sc.c.position.x += b * 0.6 * Math.sin(t * 71 + 1); if (!sc.fissa) sc.libera?.applica(sc.c, V(f.x, y + (gatto ? 1.8 : 1.1), f.z), (a, z) => M.altezza(a, z))
}
