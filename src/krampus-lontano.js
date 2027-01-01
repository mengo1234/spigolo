// Il villaggio dei Krampus visto da fuori, già pronto in un file da due megabyte (lo fa strumenti/krampus-lontano.mjs dai pezzi veri): ha le stesse pareti e le stesse tinte, senza quello che da fuori
// non si vede. Compare subito, in pochi disegni; e finché un pezzo vero non è montato, al suo posto c'è la sua copia di qui.
import * as THREE from 'three'
import { vestito } from './fabbrica.js'
import { compilaPrima } from './ombre.js'
import { fumo } from './disegni.js'
import { fiamme } from './fiamme.js'
import { FORME, STANZE, coppia, ombraSola, davanti } from './krampus-maglie.js'

/** Da qui la copia più magra; e da qui niente ombra, vetri e veli di neve smossa: sono sotto il punto. */
const REMOTA = 115
export const NIENTE = 150
const ALTA = 2.3, PIANI = new Set(['piazza', 'sentieri', 'varco', 'imbocco']), MIO = { breccia: true, senzaUrto: true, fino: true, mio: true }

/** Il file, aperto: chi lo chiede due volte riceve lo stesso. */
let chiesto = null
export const chiedi = (dove = `${import.meta.env.BASE_URL}krampus/lontano.dat`) => (chiesto ??= (async () => {
  const r = await fetch(dove); if (!r.ok) throw new Error('krampus: manca ' + dove); const b = new Uint8Array(await r.arrayBuffer())
  return b[0] === 0x1f && b[1] === 0x8b ? new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : b // certi server lo aprono da sé
})().catch((e) => { chiesto = null; throw e }))

/** Dai byte alle geometrie, un po' per volta. L: i pezzi com'è la neve adesso ({ id, y }): se è cambiata di qualche centimetro, ogni pezzo si posa su quella. Torna { pezzi, tipi: { muratura: { g, G, R } … } }. */
export function* leggi(B, L, O) {
  if (String.fromCharCode(...B.subarray(0, 4)) !== 'KRL1') throw new Error('krampus: file del villaggio non valido')
  const n = new DataView(B.buffer, B.byteOffset).getUint32(4, true), testa = JSON.parse(new TextDecoder().decode(B.subarray(8, 8 + n))), tipi = {}, FETTA = 8000; let u = 8 + n
  const posa = testa.pezzi.map((p) => { const q = L.find((q) => q.id === p.id); return [p.x - O.x, (q?.y ?? p.y) - O.y, p.z - O.z] })
  for (const [nome, t] of Object.entries(testa.tipi)) {
    const N = t.punti, P = new Float32Array(N * 3), U = new Float32Array(N * 2), M = new Int8Array(N * 4), C = new Uint8Array(N * 4), S = new Uint8Array(N * 4), chi = new Uint8Array(N)
    const corto = function* (A, w, j, scala) { let era = 0; for (let i = 0; i < N; i++) { const z = B[u + i] | (B[u + N + i] << 8); era = ((era + ((z >> 1) ^ -(z & 1))) << 16) >> 16; A[i * w + j] = era * scala; if (i % FETTA === FETTA - 1) yield } u += N * 2; yield }
    const byte = function* (A, w, j) { let era = 0; for (let i = 0; i < N; i++) { era = (era + B[u + i]) & 255; A[i * w + j] = era } u += N; if (j & 1) yield }
    for (const j of [0, 1, 2]) yield* corto(P, 3, j, t.mp); for (const j of [0, 1]) yield* corto(U, 2, j, t.mu); for (const j of [0, 1, 2]) yield* byte(M, 4, j); for (const j of [0, 1, 2, 3]) yield* byte(C, 4, j); for (const j of [0, 1]) yield* byte(S, 4, j); yield* byte(chi, 1, 0)
    const n = t.guscio + t.remota, I = new Uint32Array(n); for (let i = 0, alto = 0; i < n; i++) { const v = I[i] = alto - (B[u + i] | (B[u + n + i] << 8) | (B[u + 2 * n + i] << 16)); if (v === alto) alto++; if (i % FETTA === FETTA - 1) yield } u += n * 3
    const scatole = testa.pezzi.map(() => new THREE.Box3()), v = new THREE.Vector3(); for (let i = 0; i < N; i++) { const [x, y, z] = posa[chi[i]]; scatole[chi[i]].expandByPoint(v.set((P[i * 3] += x), (P[i * 3 + 1] += y), (P[i * 3 + 2] += z))); if (i % FETTA === FETTA - 1) yield }
    const g = new THREE.BufferGeometry(), D = new THREE.InterleavedBuffer(S, 4); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(M, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('color', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('strato', new THREE.InterleavedBufferAttribute(D, 1, 0)); g.setAttribute('ao', new THREE.InterleavedBufferAttribute(D, 1, 1, true)); g.setIndex(new THREE.BufferAttribute(I, 1))
    tipi[nome] = { g, G: t.g, R: t.r.map(([a, n]) => [t.guscio + a, n]), scatole }; yield
  }
  return { pezzi: testa.pezzi, tipi }
}
/** Un tratto della geometria comune: gli stessi punti, altri triangoli. */
function tratto(t, da, quanti, box) { const h = new THREE.BufferGeometry(); for (const a in t.g.attributes) h.setAttribute(a, t.g.attributes[a]); h.setIndex(t.g.index); h.setDrawRange(da, quanti); h.boundingBox = box; h.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); return h }
const insieme = (V, chi) => { const Q = chi.map((n) => V[n]).filter((q) => q[1]); return Q.length ? [Q[0][0], Q.at(-1)[0] + Q.at(-1)[1] - Q[0][0]] : [0, 0] } // i pezzi di un posto sono in fila
/** I fumi (o le fiamme) di più pezzi in un disegno: si piegano da sé partendo dal posto nel mondo, basta spostare la radice. */
function pennacchi(fa, L) {
  const F = L.map(([p, P]) => [fa(P).geometry, p]), g = new THREE.BufferGeometry(), o = fa(L[0][1]), I = []; let b = 0
  for (const a in F[0][0].attributes) { const w = F[0][0].attributes[a].itemSize, V = []; for (const [h, p] of F) { const X = h.attributes[a].array, c = Math.cos(p.giro), s = Math.sin(p.giro); if (a === 'position') for (let i = 0; i < X.length; i += 3) V.push(c * X[i] + s * X[i + 2] + p.x, X[i + 1] + p.y, c * X[i + 2] - s * X[i] + p.z); else for (const v of X) V.push(v) } g.setAttribute(a, new THREE.Float32BufferAttribute(V, w)) }
  for (const [h] of F) { for (const i of h.index.array) I.push(b + i); b += h.attributes.position.count; h.dispose() } g.setIndex(I); g.computeBoundingSphere(); g.boundingSphere.radius += 9; o.geometry.dispose(); o.geometry = g; return o
}
/** Tutto il villaggio da fuori. L: i pezzi del gioco { id, x, y, z, giro }. Torna { G, passo(x, z, stato), pezzo(id) }. */
export function* lontano(B, L, vesti = vestito) {
  const O = new THREE.Vector3(212, L[0].y, 1306), { pezzi, tipi } = yield* leggi(B, L, O), di = new Map(L.map((p) => [p.id, p])), G = new THREE.Group(), POSTI = [], SOLI = new Map(); G.name = 'krampus-lontano'; G.userData = { mio: true }
  const veste = {}; for (const nome in tipi) { const [m, prima] = vesti(nome); veste[nome] = [nome === 'muratura' ? coppia(m)[1] : m, prima] }
  const maglia = (nome, da, quanti, box) => { const o = new THREE.Mesh(tratto(tipi[nome], da, quanti, box), veste[nome][0]); o.name = 'krampus-lontano'; o.position.copy(O); o.receiveShadow = true; o.renderOrder = -3.1 /* dopo i pezzi veri vicini (krampus-maglie.js), prima della neve */; o.raycast = () => {}; o.userData = { ...MIO, tipo: nome }; if (veste[nome][1]) o.onBeforeRender = veste[nome][1]; o.visible = false; return o }
  const scatola = (nome, chi) => chi.reduce((b, n) => (tipi[nome].scatole[n].isEmpty() ? b : b.union(tipi[nome].scatole[n])), new THREE.Box3()), fuma = (chi, fuoco) => chi.map((n) => [di.get(pezzi[n].id), (pezzi[n].fumi ?? []).filter((q) => !!q[3] === fuoco)]).filter(([p, F]) => p && F.length)
  for (const k of [0, 1, 2, 3]) {
    const chi = pezzi.flatMap((p, n) => (p.posto === k ? [n] : [])); if (!chi.length) continue; const T = tipi.muratura, box = scatola('muratura', chi), dove = box.clone().translate(O), [a, n] = insieme(T.G, chi), [ra, rn] = insieme(T.R, chi), m = maglia('muratura', a, n, box), altri = [], aria = []
    const o = ombraSola(tratto(T, 0, 0, box), () => (m.remoto ? [ra, rn] : [a, n])); let acceso = true; Object.defineProperty(o, 'visible', { get: () => acceso && davanti(dove), set(v) { acceso = v } }); m.add(o)
    for (const nome in tipi) if (nome !== 'muratura') { const [a, n] = insieme(tipi[nome].G, chi); if (n) altri.push(maglia(nome, a, n, scatola(nome, chi))) }
    for (const [fa, fuoco] of [[fumo, false], [fiamme, true]]) { const F = fuma(chi, fuoco); if (F.length) { const o = pennacchi(fa, F); o.visible = false; o.raycast = () => {}; Object.assign(o.userData, MIO); aria.push(o) } } yield
    POSTI.push({ m, o, altri, aria, dove, id: chi.map((n) => pezzi[n].id), acceso: false, lungi: 0, da(d) { m.remoto = d > REMOTA - (m.remoto ? 4 : 0); o.visible = d < NIENTE; m.geometry.setDrawRange(...(m.remoto ? [ra, rn] : [a, n])) } }); G.add(m, ...altri, ...aria)
  }
  const tutti = pezzi.map((_, n) => n), UNO = maglia('muratura', ...insieme(tipi.muratura.R, tutti), scatola('muratura', tutti)); G.add(UNO); yield
  // i programmi prima di mostrarlo, senza fermare il gioco
  { let pronto = false; const fine = () => { pronto = true }, limite = performance.now() + 4000; compilaPrima(G).then(fine, fine); while (!pronto && performance.now() < limite) yield 'attesa' }
  /** La copia di un pezzo solo, per quando si è già vicini e il pezzo vero non c'è ancora. Ha i suoi muri: chi cammina (calpestio.js) guarda i figli del villaggio qui attorno, accesi o no.
   *  Dentro la copia è vuota, perciò finché manca la casa vera la stanza è chiusa: una scatola che non si vede, col pavimento alla sua quota. */
  for (const [n, q] of pezzi.entries()) {
    const p = di.get(q.id); if (!p) continue; const S = new THREE.Group(); S.name = 'copia'; S.position.set(p.x, p.y, p.z); S.visible = false; S.userData = { mio: true, breccia: true, copia: q.id }; const metti = (o) => { o.position.sub(S.position); S.add(o); return o }
    for (const nome in tipi) { const [a, c] = tipi[nome].G[n]; if (!c || nome === 'pesta' /* da vicino la neve pestata della copia è una macchia piatta: meglio la neve liscia finché non arriva quella vera */) continue; const o = metti(maglia(nome, 0, c, tipi[nome].scatole[n])); o.geometry.setIndex(new THREE.BufferAttribute(tipi[nome].g.index.array.subarray(a, a + c), 1)); o.visible = true; o.castShadow = nome === 'muratura' && !PIANI.has(q.id); delete o.userData.senzaUrto }
    const c = STANZE.find((c) => c.id === q.id); if (c) { const g = c.w && !c.tonda ? new THREE.BoxGeometry(c.w, ALTA, c.d) : new THREE.CylinderGeometry(c.r ?? c.w / 2, c.r ?? c.w / 2, ALTA, 16); const o = new THREE.Mesh(g, veste.muratura[0]); o.name = 'chiusa'; o.position.set(0, ALTA / 2, 0); o.rotation.y = p.giro; o.visible = false; o.userData = { mio: true, breccia: true }; S.add(o) }
    for (const [fa, fuoco] of [[fumo, false], [fiamme, true]]) { const F = fuma([n], fuoco); if (F.length) { const o = metti(pennacchi(fa, F)); Object.assign(o.userData, MIO) } } SOLI.set(q.id, S); if (n % 8 === 7) yield
  }
  return { G, POSTI, copie: [...SOLI.values()], get via() { return UNO.visible }, /** Il pezzo vero è arrivato. */ togli(id) { SOLI.get(id)?.removeFromParent(); SOLI.delete(id) },
    /** (x, z) di chi guarda. rotto(id): quel pezzo non è più come nel file; vero(id): il pezzo vero è montato. Torna quali posti si disegnano da qui: un insieme di pezzi da spegnere, o 'tutti'. */
    passo(x, z, vicino, rotto, vero) {
      const buoni = !pezzi.some((p) => rotto(p.id)), via = vicino && FORME.fusi && buoni && pezzi.every((p) => Math.hypot(x - p.x, z - p.z) > NIENTE + (UNO.visible ? 0 : 6)) /* da ogni pezzo: i salti stanno lontani dal paese */, spenti = new Set(); UNO.visible = via
      for (const f of POSTI) { const b = f.dove; f.lungi = Math.hypot(Math.max(b.min.x - x, 0, x - b.max.x), Math.max(b.min.z - z, 0, z - b.max.z)); f.acceso = vicino && FORME.fusi && f.lungi > (f.acceso ? 28 : 30) && (buoni || !f.id.some(rotto)); f.m.visible = f.acceso && !via; f.da(f.lungi); for (const o of f.altri) o.visible = f.acceso && !via && f.lungi < NIENTE; for (const o of f.aria) o.visible = f.acceso && f.lungi < 300
        for (const id of f.id) { if (f.acceso || via) spenti.add(id); const S = SOLI.get(id); if (S) S.visible = vicino && !via && !f.acceso && !vero(id) } }
      return spenti
    } }
}
