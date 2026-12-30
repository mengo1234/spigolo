// La neve sugli attrezzi nello studio: si carica dentro prove/tute-attrezzi.html (window.S). La usa prove/spigolo-neve-attrezzi.mjs.
import * as THREE from 'three'
import { NeveAttrezzi, perScheda } from '/src/neve-attrezzi.js'
import { Manto } from '/src/neve-manto.js'
import { cadute, zonaNelMondo } from '/src/neve-cadute.js'
import { Zolle } from '/src/zolle.js'
import { Spruzzi } from '/src/spruzzi.js'
import { Stacco, grattaVia, vestiStacco } from '/src/stacco.js'
import { Sgancio } from '/src/sgancio.js'
import { inStacco } from '/src/stacco.js'
import { Gelo } from '/src/gelo.js'
import { Gocce } from '/src/schizzi-lago.js'
import { OrmeScarponi } from '/src/passi-neve.js'
import * as Forme from '/src/attrezzi-grafiche.js'
const S = window.S, FREDDO = { gradi: -7, sole: 0.1, duro: 0.3 }
const va = (f, s, o, h = 1 / 30) => { for (let t = 0; t < s - 1e-6; t += h) f(h, { ...FREDDO, ...(typeof o === 'function' ? o(t) : o) }) }
const curve = (n) => (f) => va(f, n * 2.2, (t) => ({ v: 12, spigolo: 46 * Math.sin(t / 2.2 * Math.PI), fresca: 0.12, affondo: 0.02 }))
const fresca = (f) => va(f, 14, (t) => ({ v: 8, spigolo: 22 * Math.sin(t * 1.3), fresca: 0.95, affondo: 0.24, duro: 0 }))
/** Le storie: ognuna parte pulita e ci arriva con gli stessi conti del gioco. */
export const STORIE = {
  pulito: () => {}, curve: curve(10), fresca, caduta: (f) => { fresca(f); va(f, 2.5, { v: 3, caduto: true, fresca: 0.8 }) },
  corsa: (f) => { fresca(f); va(f, 60, (t) => ({ v: 17, spigolo: 20 * Math.sin(t * 1.2), duro: 0.6 })) },
  rifugio: (f) => { fresca(f); va(f, 25, { v: 0, dentro: 1, gradi: 18 }) }, crosta: (f) => { va(f, 6, { v: 8, fresca: 0.9, affondo: 0.2, gradi: 1, sole: 0.6 }); va(f, 2, { v: 3, acqua: 1 }); va(f, 90, { v: 2, gradi: -12, sole: 0 }) } }
const vecchio = (A, storia) => { const q = { pulito: 0, curve: 0.08, fresca: 0.7, caduta: 0.8, corsa: 0, rifugio: 0.3, crosta: 0.5 }[storia], b = storia === 'rifugio' ? 1 : 0; for (const m of [...A.mats, ...A.matsB, ...A.matsS]) { const U = m.userData.U; U.uPezzoN.value = 0; U.uSciolta.value = b; U.uNeve.value = 0.2 + 0.5 * q } for (const m of A.matsS) m.userData.U.uNeve.value = q > 0.15 ? 0.8 + 0.42 * Math.min(1, (q - 0.15) / 0.75) : 0.08 + 0.82 * q; for (const m of A.manti) m.m.visible = false }
const nuovo = (A) => { A.mats.concat(A.matsB, A.matsS).forEach((m) => { m.userData.U.uPezzoN.value = A.matsB.includes(m) ? 7 : A.matsS.includes(m) ? 5 : 1; m.userData.U.uSciolta.value = 0 }) }
S.nevica = async (storia, prima = false, posa = {}) => { const sc = await S.tu(posa), A = sc.attrezzi; nuovo(A); A.nevi = new NeveAttrezzi(); STORIE[storia]((h, o) => A.nevi.passo(h, o)); A.nevi.cadute.length = 0; perScheda(A.nevi, A.mat.userData.U); for (const m of A.manti) m.passo(A.nevi); if (prima) vecchio(A, storia); return A.nevi.piedi.map((P) => [...P.q].map((v) => +v.toFixed(2))) }
/** Il punto dello sci o dello scarpone, nel mondo. avanti: metri verso la punta. */
S.sulloSci = (i, avanti, y, x = 0) => { const P = S.sc.piedi[i]; S.sc.gruppo.updateMatrixWorld(true); return P.localToWorld(new THREE.Vector3(x, y, -avanti)).toArray() }
S.tavolaNeve = async (storia) => { const nv = new NeveAttrezzi(); STORIE[storia]((h, o) => nv.passo(h, { ...o, tavola: true })); const U = [], metti = (m, pezzo, piede) => { const u = m.material.userData.U; u.uPezzoN.value = pezzo; u.uPiede.value = piede; perScheda(nv, u); U.push(u) }
  const T = await S.pezzo('t-cresta'); metti(T, 3, 0); T.morphTargetInfluences ??= [0, 0, 0]; const M = new Manto(T, -1); M.forma('studio-t', Forme.formaTavola('t-cresta'), true); M.passo(nv)
  for (const [i, z, ry] of [[0, 0.26, -Math.PI / 2 - 0.2], [1, -0.26, -Math.PI / 2 + 0.2]]) { const a = await S.pezzo('attacco', { lato: i ? 1 : -1, z, ry, y: 0.012 }); metti(a, 4, i); const s = await S.pezzo('m-duna', { lato: i ? 1 : -1, z, ry, y: 0.0355, indossato: false }); metti(s, 5, i) } }
/** Un pezzo che si stacca: fresca, poi una corsa con il cambio di spigolo. Torna i fotogrammi. */
S.stacca = async (n = 8, passo = 0.07, lato = 620) => {
  await S.nevica('fresca'); const sc = S.sc, A = sc.attrezzi, neve = A.neve; A.neve = () => {}; S.scuro?.(true) // applica() da fermi rimetterebbe la neve del ritratto
  const sp = S.sp ??= new Spruzzi(S.scena, new THREE.Vector3(0.5, 0.7, 0.4), 1200), Z = S.zo ??= new Zolle(S.scena, () => 0, 460, { sp }), v = 9, F = []; let z = 5, t = 0; const h = 1 / 60
  const uno = () => { t += h; z -= v * h; const s = 32 * Math.cos(Math.min(1, Math.max(0, (t - 0.2) / 0.4)) * Math.PI); sc.applica({ ...S.posaIdeale(s), rotta: 0, tempo: undefined }); sc.colloca(0, z, { altezza: () => 0, normale: () => new THREE.Vector3(0, 1, 0) }, 0); sc.gruppo.updateMatrixWorld(true); A.nevica(h, { ...FREDDO, v, spigolo: s }); cadute(A.nevi, { sp, zolle: Z }, (i, q, p) => zonaNelMondo(sc.piedi[i], q, p), 0, -v, () => 0); Z.aggiorna(h); sp.aggiorna(h, S.c.position) }
  while (t < 0.3) uno(); for (let k = 0; k < n; k++) { while (t < 0.3 + (k + 1) * passo) uno(); const m = [0, 0.10, z + 0.45]; F.push(S.foto(S.giro(m, 122, 24, 1.75), m, 42, lato, lato, 0.8).jpeg) } A.neve = neve; S.scuro?.(false); return F }
/** Rimettersi gli sci con la neve pigiata sotto la suola: stessi conti e stessa posa del gioco (stacco.js), fotogrammi a intervalli uguali. */
S.grattata = async (n = 16, passo = 0.16, lato = 520) => {
  await S.nevica('curve'); S.scuro(true); const sc = S.sc, A = sc.attrezzi, neve = A.neve; A.neve = () => {}; for (const P of A.nevi.piedi) P.q[5] = 0.75
  const K = new Stacco(-1), scena = { tu: sc, t: 0 }, d = { x: 0, z: 0, v: 0, rotta: 0, spigolo: 0, mondo: { urto: () => false }, verticale() {} }, sp = S.sp ??= new Spruzzi(S.scena, new THREE.Vector3(0.5, 0.7, 0.4), 1200), Z = S.zo ??= new Zolle(S.scena, () => 0, 460, { sp }), F = [], h = 1 / 60; let t = 0
  while (K.u > 0.56) K.passo(h, d)
  const uno = () => { t += h; scena.t = t; K.suole = A.nevi.piedi.map((P) => P.q[5]); K.passo(h, d); grattaVia(K, A.nevi); vestiStacco(scena, K.u, null, 1, K); sc.gruppo.updateMatrixWorld(true); A.nevica(h, { ...FREDDO, v: 0 }); cadute(A.nevi, { sp, zolle: Z }, (i, q, p) => zonaNelMondo(sc.piedi[i], q, p), 0, 0, () => 0); Z.aggiorna(h); sp.aggiorna(h, S.c.position) }
  for (let k = 0; k < n; k++) { while (t < (k + 1) * passo) uno(); const m = [0.02, 0.22, 0]; F.push([`${t.toFixed(2)} s · u ${K.u.toFixed(2)} · ${(K.gratta ?? [0, 0]).map((v) => v.toFixed(1)).join(' ')}`, S.foto(S.giro(m, 62, 12, 1.9), m, 42, lato, lato, 0.8).jpeg]) } A.neve = neve; S.scuro(false); return F }
S.costo = async () => { await S.nevica('fresca'); const A = S.sc.attrezzi, M = A.manti[0], P = A.nevi, q = P.piedi[0].q; let t = 0; for (let i = 0; i < 40; i++) { q[0] = 0.3 + 0.02 * (i & 1); const a = performance.now(); M.passo(P); if (i > 5) t += performance.now() - a } const gl = S.r.getContext(), px = new Uint8Array(4), giro = (on) => { for (const m of A.manti) m.m.visible = on; for (const m of [...A.mats, ...A.matsB, ...A.matsS]) m.userData.U.uPezzoN.value = on ? A.matsB.includes(m) ? 7 : A.matsS.includes(m) ? 5 : 1 : 0; const m = S.sulloSci(0, 0, 0.06), a = performance.now(); for (let i = 0; i < 12; i++) S.r.render(S.scena, S.c); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return (performance.now() - a) / 12 }
  const m = S.sulloSci(0, 0, 0.06); S.foto(S.giro(m, 215, 24, 1), m, 42, 1280, 720); const p = [], d = []; for (let i = 0; i < 8; i++) { const a = giro(false), b = giro(true); if (i > 1) { p.push(a); d.push(b) } } const med = (L) => L.sort((a, b) => a - b)[L.length >> 1]; return { mantoRifatto: t / 34, disegnoPrima: med(p), disegnoDopo: med(d), triManto: M.m.geometry.index.count / 3 } }

/** Rimettersi la tavola con la neve addosso: Sgancio vero, corpo vero. Torna i fotogrammi e le misure prese a ogni sessantesimo: mano fino alla pedana, scatti delle ossa, gamba più lunga. */
S.pulita = async (n = 20, lato = 480, az = 60, vicino = false) => {
  const sc = await S.tu(), A = sc.attrezzi, h = 1 / 60, su = new THREE.Vector3(0, 1, 0); S.scuro(true); nuovo(A); const N = A.nevi = new NeveAttrezzi(); N.passo(h, { sci: false }); for (const P of N.piedi) { P.q[5] = 0.75; P.q[2] = P.q[3] = 0.7 }
  const neve = A.neve; A.neve = () => {}; const d = { x: 0, z: 0, y: 0, v: 0, rotta: 0, spigolo: 0, attrezzo: 'tavola', guardia: 'regular', mondo: { urto: () => false }, verticale() {} }, sp = S.sp ??= new Spruzzi(S.scena, new THREE.Vector3(0.5, 0.7, 0.4), 1200), Z = S.zo ??= new Zolle(S.scena, () => 0, 460, { sp })
  sc.chi = d; sc.capoTavola ??= 't-cresta';
   const scena = { tu: sc, t: 0, d, ap: { altezza: () => 0, normale: () => su }, fxAp: { sp } }, K = new Sgancio(-1, d), F = [], D = [], p = { ...S.posaIdeale(0), rotta: 0 }, V = () => new THREE.Vector3(); let t = 0
  { const { posaDi } = await import('/src/tavola-scena.js'), T = posaDi(scena).T; T.metti(true); for (let k = 0; k < 400 && !(T.pronta && T.lama.geometry.index && T.attacchi.every((q) => q.geometry.index || q.geometry.attributes.position)); k++) await new Promise((r) => setTimeout(r, 25)); S.tavolaDi = T } // è la tavola di questa scena, e si carica da sé: si aspetta
  const ossa = []; sc.gruppo.traverse((o) => { if (o.isSkinnedMesh && o.skeleton.bones.length > ossa.length) ossa.splice(0, ossa.length, ...o.skeleton.bones) })
  const uno = () => { t += h; scena.t = t; const f = K.passo(h, d); inStacco(scena, K, p, h); sc.gruppo.updateMatrixWorld(true); A.nevica(h, { ...FREDDO, v: 0, tavola: true }); const T = sc.tavola3d; cadute(A.nevi, { sp, zolle: Z }, (i, q, u) => zonaNelMondo(T && q < 5 ? T.lama : sc.piedi[i], q, u, !!T, T && (q === 2 || q === 3) ? (i ? 0.26 : -0.26) : 0), 0, 0, () => 0); Z.aggiorna(h); sp.aggiorna(h, S.c.position)
    D.push({ u: K.u, r: K.punto('mani'), mano: sc.guanti[0].mano.getWorldPosition(V()).toArray(), lama: T?.gruppo.getWorldPosition(V()).toArray(), gamba: Math.max(...[0, 1].map((i) => sc.piedi[i].position.distanceTo(sc.punti.anche))), o: ossa.map((q) => q.getWorldPosition(V()).toArray()) }); return f }
  let fine = false; while (K.u > 0.93) fine = uno(); const da = t, tot = vicino ? 1.9 : 5.2; for (let k = 0; k < n; k++) { while (t < da + k * tot / n && !fine) fine = uno(); const m = vicino ? [0, 0.14, 0] : [0.2, 0.72, 0]; F.push([`${(t - da).toFixed(2)} s · u ${K.u.toFixed(2)} · ${['mani', 'davanti', 'dietro'].map((q) => K.punto(q).toFixed(1)).join(' ')}`, S.foto(S.giro(m, az, vicino ? 30 : 14, vicino ? 1.7 : 3.2), m, 38, lato, lato, 1.6).jpeg]) }
  while (!fine && t < 12) fine = uno(); let scatto = [0]; for (let k = 2; k < D.length; k++) for (let i = 0; i < ossa.length; i++) { const a = Math.hypot(...[0, 1, 2].map((j) => D[k].o[i][j] - 2 * D[k - 1].o[i][j] + D[k - 2].o[i][j])) * 3600; if (a > scatto[0]) scatto = [Math.round(a), ossa[i].name, +D[k].u.toFixed(3), +D[k].r.toFixed(2)] }
  const M = D.filter((q) => (q.r > 0.12 && q.r < 0.42) || (q.r > 0.62 && q.r < 0.9)), misure = { finisce: fine, secondi: +t.toFixed(2), scatto, gamba: +Math.max(...D.map((q) => q.gamba)).toFixed(2), manoAlta: [Math.min(...M.map((q) => q.mano[1])), Math.max(...M.map((q) => q.mano[1]))].map((v) => +v.toFixed(3)), manoZ: [Math.min(...M.map((q) => q.mano[2])), Math.max(...M.map((q) => q.mano[2]))].map((v) => +v.toFixed(2)), lama: D.find((q) => q.r > 0.3)?.lama?.map((v) => +v.toFixed(2)), neve: N.piedi.map((P) => [2, 3, 5].map((z) => +P.q[z].toFixed(2))) }
  A.neve = neve; S.scuro(false); S.tavolaDi.metti(false); S.tavolaDi.gruppo.visible = false; return { F, misure } }
/** Appena fuori dal lago, a piedi e fermi: coi conti veri di gelo.js. Fotogrammi ai secondi chiesti, da intero e da vicino, e le orme. */
S.zuppo = async (quando = [0.6, 4, 9, 30], lato = 640, viste = ['intero', 'manica', 'orme']) => {
  const sc = await S.tu({ scalzo: 1, sparisce: [1, 1] }), L = { gocce: new Gocce(S.scena), M: {} }, G = new Gelo(L), O = new OrmeScarponi(S.scena, new THREE.Vector3(0.5, 0.7, 0.4).normalize(), () => 0), d = { x: 0, z: 0, y: 0, v: 0, rotta: 0, piedi: {} }, scena = { tu: sc, r: S.r, fxAp: { scarponi: O, sp: { lancia() {} } } }, F = [], h = 1 / 60; sc.chi = d; L.gocce.m.visible = true
  for (const P of sc.piedi) P.userData.sci.visible = false; G.bagno = 1; for (let k = 0; k < 7; k++) O.metti(k & 1 ? 0.13 : -0.13, 0.3 + k * 0.42, 0, -1, 1, { umida: k < 5 ? 1 - k * 0.12 : 0 }); for (const P of sc.piedi) { const q = P.getWorldPosition(new THREE.Vector3()); O.metti(q.x, q.z, 0, -1, 1, { umida: 1 }) }
  S.foto([0, 1, 3], [0, 1, 0]); let t = 0; for (const q of quando) { while (t < q) { t += h; G.conti(h, { att: 0, sole: 0 }); if (q - t < 3) { G.addosso(scena, d, h); L.gocce.passo(h); sc.applica({ ...S.posaIdeale(0), rotta: 0, tempo: t, scalzo: 1, sparisce: [1, 1] }); sc.colloca(0, 0, { altezza: () => 0, normale: () => new THREE.Vector3(0, 1, 0) }, 0); sc.gruppo.updateMatrixWorld(true) } }
    for (const [n, m, az, al, D, c] of [['intero', [0, 0.95, 0], 150, 8, 3, 40], ['manica', [-0.25, 1.05, 0], 215, 8, 1.1, 40], ['zaino', [0, 1.2, 0.1], 335, 10, 1.5, 40], ['guanto', sc.punti.manine[0].toArray(), 190, 25, 0.55, 40], ['orme', [0, 0, 0.45], 150, 42, 1.8, 42]].filter(([n]) => viste.includes(n))) F.push([`${q} s · bagno ${G.bagno.toFixed(2)} brina ${G.brina.toFixed(2)} · ${n}`, S.foto(S.giro(m, az, al, D), m, c, lato, lato, 1.6).jpeg]) }
  return { F, misure: { gocce: G.cadute } } }
