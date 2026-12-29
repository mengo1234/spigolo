// Le mani e i pezzi dell'arma durante la ricarica: dai momenti di ricarica-armi.js escono due file di posti (mano sinistra, mano destra) e quanto è mosso ogni pezzo.
// Il modello, se li ha, porta userData.pezzi = { nome: Object3D col perno nell'origine } e userData.mosse = { nome: { p, r } } (dove va il pezzo quando è tutto mosso). Se mancano si usano i POSTI di qui.
import * as THREE from 'three'
import { POLSO } from './mani-addosso.js'
import { bossolo } from './armi-modelli.js'
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), v3 = (a) => new THREE.Vector3(...a), UNO = V(1, 1, 1)
const morbido = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x) }

/** Coordinate dell'arma: canna verso −z, origine nel pugno destro. porta: dove entra la munizione; da: da dove ci arriva; asse: il verso della cosa in mano; leva: dove si prende il pezzo che si tira; corsa: quanto. */
export const POSTI = {
  pompa: { porta: [0, .026, -.158], da: [0, -.024, -.108], asse: [0, 0, -1], avanti: [0, .017, -.38], leva: [0, .017, -.38], corsa: [0, 0, .082], tiene: 'munizione', presaLeva: 'canna' },
  caccia: { porta: [0, .072, -.07], da: [0, .125, -.05], asse: [0, 0, -1], leva: [.05, .044, .004], corsa: [0, .014, .07], tiene: 'munizione', presaLeva: 'pomello' },
  doppietta: { porta: [0, .051, -.12], da: [0, .1, -.05], asse: [0, -.58, -.81], tiene: 'munizione', due: true },
  pistola: { porta: [0, -.03, .012], da: [0, -.15, .03], asse: [0, 1, -.12], leva: [0, .062, .03], corsa: [0, 0, .034], tiene: 'caricatore', presaLeva: 'carrello' },
  biathlon: { porta: [0, .004, -.125], da: [0, -.1, -.115], asse: [0, 1, 0], leva: [.03, .056, .01], corsa: [0, 0, .05], tiene: 'caricatore', presaLeva: 'pomello' },
  mitraglietta: { porta: [0, -.02, -.115], da: [0, -.16, -.11], asse: [0, 1, 0], avanti: [0, .012, -.215], leva: [-.022, .066, -.11], corsa: [0, 0, .055], tiene: 'caricatore', presaLeva: 'pomello' },
  neve: { porta: [0, .13, -.06], da: [0, .22, -.02], asse: [0, 1, 0], leva: [0, .15, -.06], corsa: [-.05, .03, 0], tiene: 'neve', presaLeva: 'pomello' },
  vernice: { porta: [0, .125, -.07], da: [0, .24, -.05], asse: [0, 1, 0], avanti: [0, .004, -.21], tiene: 'serbatoio' },
}
const PRESE_COSE = { munizione: 'cartuccia', caricatore: 'caricatore', neve: 'pallaNeve', serbatoio: 'bottiglia' }

/** Da una sequenza alle chiavi: per ogni mano [t, posto], per ogni pezzo [t, quanto 0–1], e quando la mano ha davvero qualcosa. */
export function chiavi(S, id) {
  const P = POSTI[id], mani = { S: [[0, 'avanti']], D: [[0, 'pugno']] }, pezzi = {}, tiene = [], vola = []; let ha = null
  const pezzo = (n, t, k) => (pezzi[n] ??= [[0, 0]]).push([t, k]), prendi = (t, che) => { ha = { da: t, a: Infinity, che }; tiene.push(ha) }, lascia = (t) => { if (ha) { ha.a = t; ha = null } }
  for (const x of S.momenti) { const t = (u) => x.t + u * x.dura, M = mani[x.mano]
    if (x.nome === 'stacca') { M.push([t(.55), 'dentro'], [t(1), 'da']); prendi(t(.6), 'vecchio') }
    else if (x.nome === 'butta') { if (x.pezzo === 'munizione') vola.push([t(.1), 'munizione']); else { M.push([t(.35), 'da']); if (ha) vola.push([t(.35), x.pezzo]); lascia(t(.35)) } }
    else if (x.nome === 'prende') { M.push([t(.62), 'tasca'], [t(.8), 'tasca']); lascia(t(.55)); prendi(t(.7), 'nuovo') }
    else if (x.nome === 'infila') { M.push([t(.62), 'da'], [t(.95), 'dentro']); lascia(t(.95)) }
    else if (x.pezzo === 'canne') { pezzo('canne', t(x.nome === 'apre' ? .15 : .1), x.nome === 'apre' ? 0 : 1); pezzo('canne', t(x.nome === 'apre' ? .85 : .7), x.nome === 'apre' ? 1 : 0); if (x.nome === 'chiude') mani.S.push([t(.12), 'avanti'], [t(1), 'avanti']) }
    else if (x.nome === 'arma') { if (x.mano === 'D') M.push([t(0), 'pugno']); M.push([t(.28), 'leva0'], [t(.6), 'leva1'], [t(.94), 'leva0']); pezzo(x.pezzo, t(.28), 0); pezzo(x.pezzo, t(.6), 1); pezzo(x.pezzo, t(x.pezzo === 'pompa' ? .94 : .72), 0); if (x.mano === 'D') M.push([t(1), 'pugno']) }
    else if (x.nome === 'apre') { if (x.mano === 'D') M.push([t(0), 'pugno']); M.push([t(.38), 'leva0'], [t(.7), 'leva1']); if (x.mano === 'D') M.push([t(1), S.ciclo ? 'leva1' : 'pugno']); pezzo(x.pezzo, t(.38), 0); pezzo(x.pezzo, t(.7), 1) }
    else if (x.nome === 'chiude') { M.push([t(.36), 'leva1'], [t(.7), 'leva0']); if (x.mano === 'D') M.push([t(1), 'pugno']); pezzo(x.pezzo, t(.36), 1); pezzo(x.pezzo, t(.7), 0) }
    else if (x.nome === 'torna') { mani.S.push([t(1), 'avanti']); mani.D.push([t(1), 'pugno']) } }
  return { mani, pezzi, tiene, vola, P }
}
/** Fra due chiavi: [prima, dopo, quanto 0–1]. */
export function fra(L, t) { let i = 0; while (i < L.length - 1 && t >= L[i + 1][0]) i++; const a = L[i], b = L[i + 1]; return b ? [a[1], b[1], morbido((t - a[0]) / (b[0] - a[0] || 1))] : [a[1], a[1], 0] }
export const quanto = (L, t) => { if (!L) return 0; const [a, b, u] = fra(L, t); return a + (b - a) * u }

const M1 = new THREE.Matrix4(), Qr = new THREE.Quaternion(), GIU = V(0, 1, 0)
/** La mano su una cosa tonda può arrivarci da ogni parte: qui si sceglie una volta sola il giro che lascia il polso più dritto, e resta quello. */
function giroComodo(tu, i, nome, M, spalla, polo) {
  let meglio = 0, voto = 1e9
  for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, H = tu.dita.per(i, nome, M1.copy(M).multiply(new THREE.Matrix4().makeRotationY(a))), w = V(POLSO.x * (i ? 1 : -1), POLSO.y, POLSO.z).applyQuaternion(H.q).add(H.p), d = w.clone().sub(spalla), l = Math.min(.52, d.length()), h = Math.sqrt(Math.max(0, .285 ** 2 - (l / 2) ** 2)); d.normalize(); const n = polo.clone().addScaledVector(d, -polo.dot(d)).normalize(), go = spalla.clone().addScaledVector(d, l / 2).addScaledVector(n, h), fo = w.sub(go).normalize(), av = V(0, 0, -1).applyQuaternion(H.q), q = av.angleTo(fo); if (q < voto) { voto = q; meglio = a } }
  return meglio
}

export class ArmaInMano {
  constructor() { this.giri = new Map(); this.cose = {} }
  /** Comincia una sequenza (ricarica o ciclo). */
  parte(S, id, g) { this.S = S; this.id = id; this.g = g; this.K = chiavi(S, id); this.t = 0; this.prima = -1; this.volati = 0 }
  finisce() { this.S = null; for (const k in this.cose) this.cose[k].visible = false; this.fermi() }
  fermi() { const U = this.g?.userData; if (!U?.pezzi) return; for (const n in U.pezzi) this.muovi(n, 0); if (U.pezzi.caricatore) U.pezzi.caricatore.visible = true; if (U.pezzi.serbatoio) U.pezzi.serbatoio.visible = true }
  muovi(n, k) { const U = this.g.userData, o = U.pezzi?.[n], m = U.mosse?.[n]; if (!o) return; const b = o.userData.casa ??= o.position.clone(); o.position.copy(b); o.rotation.set(0, 0, 0); if (!m) return; if (m.p) o.position.addScaledVector(v3(m.p), k); if (m.r) o.rotation.set(m.r[0] * k, m.r[1] * k, m.r[2] * k) }
  /** La cosa che sta nella mano sinistra: il pezzo vero del modello se c'è, se no una provvisoria. */
  cosa(g) {
    const che = this.K.P.tiene, U = g.userData, chiave = this.id + che + (U.pezzi?.[che] ? 1 : 0); let o = this.cose[chiave]
    if (!o) { const vero = U.pezzi?.[che]; if (vero) { o = new THREE.Group(); const c = vero.clone(); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.visible = true; o.add(c); o.userData.vero = true } else if (che === 'munizione') { o = new THREE.Group(); for (const s of this.K.P.due ? [-1, 1] : [0]) { const b = bossolo(this.id === 'caccia' ? 'bossolo' : 'cartuccia'); b.position.x = s * .0112; o.add(b) } } else o = provvisoria(che, this.id); this.cose[chiave] = o; g.parent?.add(o) }
    for (const k in this.cose) if (this.cose[k] !== o) this.cose[k].visible = false
    if (o.parent !== g.parent) g.parent?.add(o); return o
  }
  /** Dove sta un posto adesso, nello spazio di chi scia: matrice della cosa stretta e nome della presa. */
  posto(nome, g, C) {
    const P = this.K?.P ?? POSTI[C.id], U = g.userData, U2 = U.mosse?.[P.tiene]
    if (nome === 'avanti') return { avanti: true }
    if (nome === 'pugno') return { pugno: true }
    const cosa = PRESE_COSE[P.tiene], lungo = (a) => new THREE.Quaternion().setFromUnitVectors(GIU, v3(a).normalize()), nel = (p, q, presa) => ({ M: new THREE.Matrix4().compose(v3(p).applyQuaternion(g.quaternion).add(g.position), g.quaternion.clone().multiply(q), UNO), presa })
    if (nome === 'tasca') return { M: new THREE.Matrix4().compose(C.petto.clone().addScaledVector(C.assS, -.175).addScaledVector(C.su, -.36).addScaledVector(C.fronte, .13), new THREE.Quaternion().setFromUnitVectors(GIU, C.fronte.clone().multiplyScalar(.8).addScaledVector(C.su, .6).normalize()), UNO), presa: cosa }
    if (nome === 'dentro') return nel(U2?.porta ?? P.porta, lungo(P.asse), cosa)
    if (nome === 'da') return nel(U2?.da ?? P.da, lungo(P.asse), cosa)
    const k = nome === 'leva1' ? 1 : 0, m = U.mosse?.[P.presaLeva === 'canna' ? 'pompa' : 'otturatore']?.p ?? P.corsa, L = v3(P.leva).addScaledVector(v3(m), k)
    return P.presaLeva === 'canna' ? { avanti: true, sposta: v3(m).multiplyScalar(k) } : nel(L.toArray(), P.presaLeva === 'carrello' ? lungo([0, 0, -1]) : lungo(this.id === 'caccia' ? [1, -.5, 0] : [1, 0, 0]), P.presaLeva)
  }
  /** Scrive in T le due mani. C: { petto, assS, su, fronte, id }; avanti(sposta) dà la mano sull'astina, pugno() quella sull'impugnatura. */
  mani(T, tu, g, C, avanti, pugno) {
    if (!this.S) return; const t = this.t
    for (const [i, h] of ['S', 'D'].entries()) {
      const [a, b, u] = fra(this.K.mani[h], t), A = this.mano(a, i, tu, g, C, avanti, pugno), B = a === b ? A : this.mano(b, i, tu, g, C, avanti, pugno); if (!A.q || !B.q) continue
      const p = A.p.clone().lerp(B.p, u), q = A.q.clone().slerp(B.q, u), corsa = A.p.distanceTo(B.p); if (a !== b && corsa > .14) p.addScaledVector(C.fronte, Math.sin(Math.PI * u) * Math.min(.05, corsa * .16)) // passa davanti alla giacca, non dentro
      T[i].p.copy(p); (T[i].q ??= new THREE.Quaternion()).copy(q); T[i].presa = (u < .5 ? A : B).presa
    }
    this.pezziOra(g, tu, T)
  }
  mano(nome, i, tu, g, C, avanti, pugno) {
    const P = this.posto(nome, g, C); if (P.avanti) return { ...avanti(P.sposta), presa: 'canna' }; if (P.pugno) return { ...pugno(), presa: 'guardia' }
    const l = i ? 1 : -1, polo = C.assS.clone().multiplyScalar(l * .55).addScaledVector(C.su, -1), chiave = `${this.id}${nome}${i}`; let a = this.giri.get(chiave)
    if (a === undefined) { a = giroComodo(tu, i, P.presa, P.M, C.petto.clone().addScaledVector(C.assS, l * .172), polo); this.giri.set(chiave, a) }
    const H = tu.dita.per(i, P.presa, P.M.multiply(new THREE.Matrix4().makeRotationY(a))); return { p: H.p.clone(), q: H.q.clone(), presa: P.presa }
  }
  pezziOra(g, tu, T) {
    const U = g.userData, t = this.t, che = this.K.P.tiene; for (const n in this.K.pezzi) this.muovi(n, quanto(this.K.pezzi[n], t))
    const ha = this.K.tiene.find((q) => t >= q.da && t < q.a), o = this.cosa(g); o.visible = !!ha
    if (ha) { const H = new THREE.Matrix4().compose(T[0].p, T[0].q, UNO), P = tu.dita.posto(0, PRESE_COSE[che]); if (P) H.multiply(P); H.decompose(o.position, o.quaternion, o.scale); const nome = fra(this.K.mani.S, t)[1], a = this.giri.get(`${this.id}${nome}0`) ?? 0; o.quaternion.multiply(Qr.setFromAxisAngle(GIU, -a)); if (o.userData.vero && che !== 'munizione') o.quaternion.multiply(new THREE.Quaternion().setFromUnitVectors(GIU, v3(this.K.P.asse).normalize()).invert()); else if (o.userData.vero) o.quaternion.multiply(new THREE.Quaternion().setFromUnitVectors(V(0, 0, -1), GIU)) }
    const f = U.pezzi?.[che]; if (f && che !== 'munizione') { const primo = this.K.tiene[0], ultimo = this.K.tiene.at(-1); f.visible = !primo || t < primo.da || t >= ultimo.a } else if (f) f.visible = false
  }
  /** Avanza e dice che cosa è caduto in questo passo. */
  passo(dt) { this.prima = this.t === 0 && this.prima < 0 ? -1 : this.t; this.t += dt; const L = []; while (this.volati < this.K.vola.length && this.t >= this.K.vola[this.volati][0]) L.push(this.K.vola[this.volati++][1]); return L }
}

/** Un modello tutto d'un pezzo che si deve aprire: i triangoli davanti al perno diventano le canne. Gli attributi restano gli stessi, si divide solo l'elenco dei triangoli. */
export function apribile(g, perno = [0, .03, -.105], gira = -.62) {
  if (g.userData.pezzi?.canne) return g; const canne = new THREE.Group(); canne.position.set(...perno)
  for (const o of [...g.children]) { const I = o.geometry?.index, P = o.geometry?.attributes.position; if (!I) continue; const A = [], B = []; for (let i = 0; i < I.count; i += 3) { const a = I.getX(i), b = I.getX(i + 1), c = I.getX(i + 2); ((P.getZ(a) + P.getZ(b) + P.getZ(c)) / 3 < perno[2] ? A : B).push(a, b, c) }
    if (!A.length) continue; const con = (L) => { const q = new THREE.BufferGeometry(); for (const n in o.geometry.attributes) q.setAttribute(n, o.geometry.attributes[n]); q.setIndex(L); return q }, m = new THREE.Mesh(con(A), o.material); m.name = o.name; m.castShadow = m.receiveShadow = true; m.userData.condivisa = true; m.position.set(-perno[0], -perno[1], -perno[2]); canne.add(m); if (B.length) o.geometry = con(B); else o.removeFromParent() }
  g.add(canne); (g.userData.pezzi ??= {}).canne = canne; (g.userData.mosse ??= {}).canne = { r: [gira, 0, 0] }; return g
}

// ───────── Provvisori a blocchi: spariscono quando la chat oggetti consegna i modelli veri
const colori = {}, tinta = (c) => (colori[c] ??= new THREE.MeshStandardMaterial({ color: c, roughness: .55, metalness: .2 })), blocco = (g, m, dim, p) => { const o = new THREE.Mesh(new THREE.BoxGeometry(...dim), tinta(m)); o.position.set(...p); o.castShadow = true; g.add(o); return o }
export function provvisoria(che) { const g = new THREE.Group(); if (che === 'caricatore') blocco(g, 0x24272c, [.02, .1, .032], [0, 0, 0]); else if (che === 'neve') g.add(new THREE.Mesh(new THREE.SphereGeometry(.05, 14, 10), tinta(0xf2f6ff))); else blocco(g, 0xe2682a, [.07, .17, .07], [0, .07, 0]); return g }
export const PROVVISORI = {
  pompa() { const g = new THREE.Group(), S = .029, F = .056; blocco(g, 0x2c2f35, [.034, .06, .23], [0, .044, -.08]); blocco(g, 0x33373e, [.023, .023, .49], [0, F, -.44]); blocco(g, 0x33373e, [.026, .026, .4], [0, S, -.39]); blocco(g, 0x5d3a20, [.034, .044, .25], [0, .004, .16]); blocco(g, 0x5d3a20, [.032, .085, .036], [0, -.025, .02]).rotation.x = .35
    const pompa = new THREE.Group(), grilletto = new THREE.Group(); blocco(pompa, 0x7a4a26, [.042, .04, .15], [0, 0, 0]); pompa.position.set(0, S, -.38); blocco(grilletto, 0xb8bec6, [.007, .03, .006], [0, -.012, 0]); grilletto.position.set(0, .019, -.048); g.add(pompa, grilletto)
    g.userData = { bocca: V(0, F, -.684), calcio: V(0, -.004, .285), avanti: V(0, S - .012, -.38), espelle: V(.02, F, -.105), pezzi: { pompa, grilletto }, mosse: { pompa: { p: [0, 0, .082] }, grilletto: { r: [-.3, 0, 0] } } }; return g },
  mitraglietta() { const g = new THREE.Group(), F = .05; blocco(g, 0x2b2f36, [.036, .058, .27], [0, .045, -.09]); blocco(g, 0x3a3f47, [.018, .018, .12], [0, F, -.28]); blocco(g, 0x23262b, [.03, .085, .036], [0, -.028, .014]).rotation.x = .25; blocco(g, 0x23262b, [.03, .03, .08], [0, .01, -.215]); blocco(g, 0x3a3f47, [.012, .012, .2], [0, .055, .14]); blocco(g, 0x23262b, [.026, .09, .014], [0, .03, .245])
    const caricatore = new THREE.Group(), grilletto = new THREE.Group(), otturatore = new THREE.Group(); blocco(caricatore, 0x1c1f24, [.02, .13, .034], [0, -.03, 0]); caricatore.position.set(0, -.02, -.115); blocco(grilletto, 0xb8bec6, [.007, .026, .006], [0, -.01, 0]); grilletto.position.set(0, .014, -.046); blocco(otturatore, 0xb8bec6, [.016, .009, .012], [-.024, 0, 0]); otturatore.position.set(0, .066, -.11); g.add(caricatore, grilletto, otturatore)
    g.userData = { bocca: V(0, F, -.345), calcio: V(0, .02, .252), avanti: V(0, .01, -.215), espelle: V(.02, .055, -.09), pezzi: { caricatore, grilletto, otturatore }, mosse: { otturatore: { p: [0, 0, .055] }, grilletto: { r: [-.3, 0, 0] } } }; return g },
  vernice() { const g = new THREE.Group(), F = .055; blocco(g, 0xe9ecef, [.05, .062, .24], [0, .045, -.08]); blocco(g, 0x2f7fc4, [.032, .032, .2], [0, F, -.29]); blocco(g, 0x23262b, [.032, .088, .036], [0, -.03, .014]).rotation.x = .25; blocco(g, 0x23262b, [.034, .032, .08], [0, .008, -.21]); blocco(g, 0x2f7fc4, [.03, .06, .16], [0, .03, .17])
    const serbatoio = new THREE.Group(), grilletto = new THREE.Group(); blocco(serbatoio, 0xe2682a, [.075, .16, .075], [0, .06, 0]); serbatoio.position.set(0, .09, -.07); blocco(grilletto, 0xb8bec6, [.008, .03, .007], [0, -.012, 0]); grilletto.position.set(0, .016, -.046); g.add(serbatoio, grilletto)
    g.userData = { bocca: V(0, F, -.395), calcio: V(0, .02, .252), avanti: V(0, .004, -.21), espelle: V(0, .09, -.07), pezzi: { serbatoio, grilletto }, mosse: { grilletto: { r: [-.3, 0, 0] } } }; return g },
}
