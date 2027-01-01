// Le mani e i pezzi dell'arma durante la ricarica: dai momenti di ricarica-armi.js escono due file di posti (mano sinistra, mano destra) e quanto è mosso ogni pezzo.
// Il modello, se li ha, porta userData.pezzi = { nome: Object3D col perno nell'origine } e userData.mosse = { nome: { p, r } } (dove va il pezzo quando è tutto mosso). Se mancano si usano i POSTI di qui.
import * as THREE from 'three'
import { gomito } from './arma-corpo.js'
import { POLSO } from './mani-addosso.js'
import { muovi } from './armi-modelli.js'
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), v3 = (a) => new THREE.Vector3(...a), UNO = V(1, 1, 1)
const morbido = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x) }

/** Coordinate dell'arma: canna verso −z, origine nel pugno destro. porta: dove finisce la cosa; da: da dove ci arriva (se il modello ha `mosse` valgono le sue); asse: il verso della cosa in mano; leva: dove si prende il pezzo che si tira (la corsa la fa il pezzo). */
export const POSTI = {
  pompa: { porta: [0, .025, -.158], da: [0, -.022, -.108], asse: [0, 0, -1], leva: [0, .017, -.38], pezzoLeva: 'pompa', tiene: 'munizione', presaLeva: 'canna' },
  caccia: { porta: [0, .056, -.085], da: [.02, .09, -.04], asse: [0, 0, -1], leva: [.056, .018, .046], pezzoLeva: 'otturatore', tiene: 'munizione', presaLeva: 'pomello' },
  doppietta: { porta: [0, .059, -.071], da: [0, .118, .015], asse: [0, -.565, -.825], tiene: 'munizione' },
  pistola: { asse: [0, 1, -.19], leva: [0, .06, .026], pezzoLeva: 'otturatore', tiene: 'caricatore', presaLeva: 'carrello' },
  biathlon: { asse: [0, 1, 0], leva: [.043, .062, .014], pezzoLeva: 'otturatore', tiene: 'caricatore', presaLeva: 'pomello' },
  cecchino: { asse: [0, 1, 0], leva: [.053, .0225, .038], pezzoLeva: 'otturatore', tiene: 'caricatore', presaLeva: 'pomello' },
  mitraglietta: { asse: [0, 1, -.06], leva: [-.034, .061, -.06], pezzoLeva: 'otturatore', tiene: 'caricatore', presaLeva: 'pomello' },
  neve: { porta: [0, .225, .075], da: [0, .35, .05], asse: [0, 1, 0], leva: [0, .272, -.07], pezzoLeva: 'tamburo', tiene: 'munizione', presaLeva: 'pomello', presa: 'pallaNeve' },
  vernice: { asse: [0, 1, 0], tiene: 'serbatoio', scende: .09 },
}
const PRESE_COSE = { munizione: 'cartuccia', caricatore: 'caricatore', serbatoio: 'bottiglia' }, presaDi = (P) => P.presa ?? PRESE_COSE[P.tiene]

/** La sinistra quando sorregge, per chi non ha un'astina: p il centro di quello che stringe, asse il suo verso, gira quanto gira attorno (radianti). */
export const SORREGGE = {
  pistola: { presa: 'bottiglia', p: [-.004, -.1, .006], asse: [0, 1, -.2], gira: 0 },
  mitraglietta: { presa: 'caricatore', p: [0, -.075, -.114], asse: [0, 1, -.06], gira: .25 }, // il caricatore fa da impugnatura davanti: mano bassa, lontana dalla bocca della canna e dal viso
  neve: { presa: 'caricatore', p: [0, -.047, -.25], asse: [0, 1, 0], gira: -1.2 }, // un pugno chiuso sul pomello di gomma, non il palmo aperto sotto il tubo
  vernice: { presa: 'caricatore', p: [0, -.04, -.292], asse: [0, 1, 0], gira: .3 },
}
const Ms = new THREE.Matrix4()
export function sorregge(id, tu, g) {
  const S = SORREGGE[id]; if (!S) return null
  const q = g.quaternion.clone().multiply(new THREE.Quaternion().setFromUnitVectors(GIU, v3(S.asse).normalize())).multiply(new THREE.Quaternion().setFromAxisAngle(GIU, S.gira))
  return { ...tu.dita.per(0, S.presa, Ms.compose(v3(S.p).applyQuaternion(g.quaternion).add(g.position), q, UNO), { p: V(), q: new THREE.Quaternion() }), presa: S.presa }
}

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
    else if (x.nome === 'arma' && x.pezzo === 'pompa') { M.push([t(.2), 'leva0'], [t(.44), 'leva1'], [t(.58), 'leva1'], [t(.88), 'leva0']); pezzo('pompa', t(.2), 0); pezzo('pompa', t(.44), 1); pezzo('pompa', t(.58), 1); pezzo('pompa', t(.88), 0) } // uno strappo secco, un attimo fermi in fondo, e in avanti con forza
    else if (x.nome === 'arma') { if (x.mano === 'D') M.push([t(0), 'pugno']); M.push([t(.28), 'leva0'], [t(.6), 'leva1'], [t(.94), 'leva0']); pezzo(x.pezzo, t(.28), 0); pezzo(x.pezzo, t(.6), 1); pezzo(x.pezzo, t(.72), 0); if (x.mano === 'D') M.push([t(1), 'pugno']) }
    else if (x.nome === 'apre') { if (x.mano === 'D') M.push([t(0), 'pugno']); M.push([t(.38), 'leva0'], [t(.7), 'leva1']); if (x.mano === 'D') M.push([t(1), S.ciclo ? 'leva1' : 'pugno']); pezzo(x.pezzo, t(.38), 0); pezzo(x.pezzo, t(.7), 1) }
    else if (x.nome === 'chiude') { const era = M.at(-1)[1]; if (era === 'pugno' || era === 'avanti') M.push([t(0), era]); /* fin lì la mano resta dov'era, non ci striscia per tutta la ricarica */ M.push([t(.36), 'leva1'], [t(.7), 'leva0']); if (x.mano === 'D') M.push([t(1), 'pugno']); pezzo(x.pezzo, t(.36), 1); pezzo(x.pezzo, t(.7), 0) }
    else if (x.nome === 'torna') { mani.S.push([t(1), 'avanti']); mani.D.push([t(1), 'pugno']) } }
  return { mani, pezzi, tiene, vola, P }
}
/** Fra due chiavi: [prima, dopo, quanto 0–1]. */
export function fra(L, t) { let i = 0; while (i < L.length - 1 && t >= L[i + 1][0]) i++; const a = L[i], b = L[i + 1]; return b ? [a[1], b[1], morbido((t - a[0]) / (b[0] - a[0] || 1))] : [a[1], a[1], 0] }
export const quanto = (L, t) => { if (!L) return 0; const [a, b, u] = fra(L, t); return a + (b - a) * u }

const M1 = new THREE.Matrix4(), Qr = new THREE.Quaternion(), GIU = V(0, 1, 0)
/** La mano su una cosa tonda può arrivarci da ogni parte: qui si sceglie una volta sola il giro che lascia il polso più dritto, e resta quello. */
function giroComodo(tu, i, nome, M, spalla, polo, g, C) {
  let meglio = 0, voto = 1e9, base = 0
  for (let k = 0; k < 14; k++) { // dodici giri larghi, poi i due vicini al migliore: questo conto cade tutto in un quadro
    if (k === 12) { base = meglio } const a = k < 12 ? k / 6 * Math.PI : base + (k === 12 ? -1 : 1) * Math.PI / 12, H = tu.dita.per(i, nome, M1.copy(M).multiply(new THREE.Matrix4().makeRotationY(a))), w = V(POLSO.x * (i ? 1 : -1), POLSO.y, POLSO.z).applyQuaternion(H.q).add(H.p), lungo = Math.max(0, w.distanceTo(spalla) - .56) * 9; if (lungo >= voto) continue; const m = { tetto: voto - lungo }
    gomito(spalla, w, polo.clone(), g, C.punti ?? [], C.corpo, m, 1, w.clone().sub(H.p).normalize()); const q = m.costo + lungo; if (q < voto) { voto = q; meglio = a } }
  return meglio
}

export class ArmaInMano {
  constructor() { this.giri = new Map(); this.cose = {} }
  /** Comincia una sequenza (ricarica o ciclo). */
  parte(S, id, g) { this.S = S; this.id = id; this.g = g; this.K = chiavi(S, id); this.t = 0; this.prima = -1; this.volati = 0 }
  finisce() { this.S = null; for (const k in this.cose) this.cose[k].visible = false; this.fermi() }
  fermi() { const P = this.g?.userData.pezzi; if (!P) return; for (const n in P) if (n !== 'corpo') this.muovi(n, 0); if (P.munizione) P.munizione.visible = false; if (P.caricatore) P.caricatore.visible = true; if (P.serbatoio) P.serbatoio.visible = true }
  /** Il pezzo n mosso di k (0 a posto, 1 in fondo): le corse stanno nel file del modello. */
  muovi(n, k) { muovi(this.g, n, k); if (n === 'pompa') muovi(this.g, 'otturatore', k) }
  /** Il punto del pezzo che va nella mano; `scende`: la presa della bottiglia si conta dal fondo, non da metà. */
  presa(U, n) { const a = (U.presaCaricatore ?? U.pezzi[n].userData.casa).clone(); a.y -= this.K.P.scende ?? 0; return a }
  /** Il punto dove si stringe la cosa, nelle coordinate dell'arma; e quanto si sfila. */
  stretta(U) { const P = this.K.P, n = P.tiene, q = U.mosse?.[n]; if (n !== 'munizione') { const a = this.presa(U, n), p = q?.p ?? [0, -.1, 0]; return { dentro: a.toArray(), da: [a.x + p[0] * .62, a.y + p[1] * .62, a.z + p[2]] } } return { dentro: P.porta, da: P.da } }
  /** La cosa che sta nella mano sinistra: una copia del pezzo vero, col punto della presa nell'origine. */
  cosa(g) {
    const n = this.K.P.tiene, U = g.userData, vero = U.pezzi?.[n]; let o = this.cose[this.id]
    if (!o && vero) { o = this.cose[this.id] = new THREE.Group(); const c = vero.clone(true); c.rotation.set(0, 0, 0); c.visible = true; if (n === 'munizione' || !U.presaCaricatore) c.position.set(0, 0, 0); else c.position.copy(vero.userData.casa).sub(this.presa(U, n)); o.add(c) }
    for (const k in this.cose) if (this.cose[k] !== o) this.cose[k].visible = false
    if (o && o.parent !== g.parent) g.parent?.add(o); return o
  }
  /** Dove sta un posto adesso, nello spazio di chi scia: matrice della cosa stretta e nome della presa. */
  posto(nome, g, C) {
    const P = this.K.P, U = g.userData
    if (nome === 'avanti') return { avanti: true }
    if (nome === 'pugno') return { pugno: true }
    const cosa = presaDi(P), lungo = (a) => new THREE.Quaternion().setFromUnitVectors(GIU, v3(a).normalize()), nel = (p, q, presa) => ({ M: new THREE.Matrix4().compose(v3(p).applyQuaternion(g.quaternion).add(g.position), g.quaternion.clone().multiply(q), UNO), presa })
    if (nome === 'tasca') return { M: new THREE.Matrix4().compose(C.petto.clone().addScaledVector(C.assS, -.19 - .23 * (C.corpo.steso ?? 0)).addScaledVector(C.su, -.36 + .60 * (C.corpo.steso ?? 0)).addScaledVector(C.fronte, (.19 + C.corpo.onda.z * .2) * (1 - (C.corpo.steso ?? 0))) /* da sdraiati la tasca è sotto la pancia: il caricatore pronto sta di fianco alla spalla */, new THREE.Quaternion().setFromUnitVectors(GIU, C.fronte.clone().multiplyScalar(.8).addScaledVector(C.su, .6).normalize()), UNO), presa: cosa }
    if (nome === 'dentro') return nel(this.stretta(U).dentro, lungo(P.asse), cosa)
    if (nome === 'da') return nel(this.stretta(U).da, lungo(P.asse), cosa)
    const k = nome === 'leva1' ? 1 : 0, o = U.pezzi[P.pezzoLeva], L = v3(P.leva).sub(o.userData.casa); muovi(g, P.pezzoLeva, k); L.applyQuaternion(o.quaternion).add(o.position) // la leva sta dove la porta il pezzo
    return P.presaLeva === 'canna' ? { avanti: true, sposta: L.sub(v3(P.leva)) } : nel(L.toArray(), P.presaLeva === 'carrello' ? lungo([0, 0, -1]) : lungo(this.id === 'caccia' || this.id === 'cecchino' ? [1, -.5, 0] : [1, 0, 0]), P.presaLeva)
  }
  /** Scrive in T le due mani. C: { petto, assS, su, fronte, id }; avanti(sposta) dà la mano sull'astina, pugno() quella sull'impugnatura. */
  mani(T, tu, g, C, avanti, pugno) {
    if (!this.S) return; const t = this.t
    for (const [i, h] of ['S', 'D'].entries()) {
      const [a, b, u] = fra(this.K.mani[h], t), A = this.mano(a, i, tu, g, C, avanti, pugno), B = a === b ? A : this.mano(b, i, tu, g, C, avanti, pugno); if (!A.q || !B.q) continue
      const p = A.p.clone().lerp(B.p, u), q = A.q.clone().slerp(B.q, u), corsa = A.p.distanceTo(B.p); if (a !== b && corsa > .14) p.addScaledVector(C.fronte, Math.sin(Math.PI * u) * Math.min(.05, corsa * .16)) // passa davanti alla giacca, non dentro
      if (i && a !== b && (a === 'pugno' || b === 'pugno')) p.addScaledVector(V(1, 0, 0).applyQuaternion(g.quaternion), Math.sin(Math.PI * u) * .05) // dall'impugnatura alla leva e ritorno: attorno al calcio
      if (a !== b && !i && b === 'avanti' && corsa > .14) p.addScaledVector(V(-1, 0, 0).applyQuaternion(g.quaternion), Math.sin(Math.PI * u) * (this.id === 'neve' ? .13 : .04)) // e torna sull'astina girando di fianco all'arma
      T[i].p.copy(p); (T[i].q ??= new THREE.Quaternion()).copy(q); T[i].presa = (u < .5 ? A : B).presa
    }
    this.pezziOra(g, tu, T)
  }
  mano(nome, i, tu, g, C, avanti, pugno) {
    const P = this.posto(nome, g, C); if (P.avanti) return { presa: 'canna', ...avanti(P.sposta) }; if (P.pugno) return { ...pugno(), presa: 'guardia' }
    const l = i ? 1 : -1, polo = C.assS.clone().multiplyScalar(l * .55).addScaledVector(C.su, -1), chiave = `${this.id}${nome.replace(/[01]$/, '')}${i}` /* la leva avanti e indietro si tiene con la stessa mano */; let a = this.giri.get(chiave)
    if (a === undefined) { a = giroComodo(tu, i, P.presa, P.M, C.petto.clone().addScaledVector(C.assS, C.corpo.s[i].x).addScaledVector(C.su, C.corpo.s[i].y).addScaledVector(C.fronte, C.corpo.s[i].z), polo, g, C); this.giri.set(chiave, a) }
    const H = tu.dita.per(i, P.presa, P.M.multiply(new THREE.Matrix4().makeRotationY(a))); return { p: H.p.clone(), q: H.q.clone(), presa: P.presa }
  }
  pezziOra(g, tu, T) {
    const U = g.userData, t = this.t, che = this.K.P.tiene; for (const n in this.K.pezzi) this.muovi(n, quanto(this.K.pezzi[n], t))
    const ha = this.K.tiene.find((q) => t >= q.da && t < q.a), o = this.cosa(g); if (o) o.visible = !!ha
    if (ha && o) { const H = new THREE.Matrix4().compose(T[0].p, T[0].q, UNO), P = tu.dita.posto(0, presaDi(this.K.P)); if (P) H.multiply(P); H.decompose(o.position, o.quaternion, o.scale); const nome = fra(this.K.mani.S, t)[1], a = this.giri.get(`${this.id}${nome}0`) ?? 0; o.quaternion.multiply(Qr.setFromAxisAngle(GIU, -a)).multiply(Qr.setFromUnitVectors(GIU, v3(this.K.P.asse).normalize()).invert()); if (che === 'munizione' && this.K.P.asse[2] < 0) o.quaternion.multiply(Qr.setFromUnitVectors(V(0, 0, -1), v3(this.K.P.asse).normalize())) }
    const f = U.pezzi?.[che]; if (f && che !== 'munizione') { const primo = this.K.tiene[0], ultimo = this.K.tiene.at(-1); f.visible = !primo || t < primo.da || t >= ultimo.a } else if (f) f.visible = false
  }
  /** Avanza e dice che cosa è caduto in questo passo. */
  passo(dt) { this.prima = this.t === 0 && this.prima < 0 ? -1 : this.t; this.t += dt; const L = []; while (this.volati < this.K.vola.length && this.t >= this.K.vola[this.volati][0]) L.push(this.K.vola[this.volati++][1]); return L }
}
