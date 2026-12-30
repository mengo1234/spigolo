// Le leve della neve in discesa per prove/fluido45.mjs (NUOVE=neve45.js): che cosa pesa nel materiale della neve e quanto si ridisegna sopra.
// Ogni variante è il materiale vero con un pezzo del programma tolto: i numeri dicono quanto costa quel pezzo, l'immagine può cambiare.
import * as THREE from 'three'
import { VARIANTI, cambiato } from '/prove/neve-varianti.js'
const dormi = (ms) => new Promise((f) => setTimeout(f, ms))
// nel gioco si cucinano solo queste: con diciannove insieme la preparazione dura tre minuti, e la pagina si è ricaricata. Le altre si provano in prove/neve-materiale.mjs
const SOLO = ['gemella', 'ghiaccio di prima']
const mats = new Map(), esito = {}
const variante = (M, nome, cambia) => { const m = M.materialeNeve(), prima = m.onBeforeCompile; m.defines = { ...m.defines, ['LEVA_' + mats.size]: 1 }; m.onBeforeCompile = function (s, r) { prima.call(this, s, r); const manca = []; s.fragmentShader = cambiato(s.fragmentShader, cambia, manca); esito[nome] = manca.length ? 'NON TROVATI ' + manca.join(' | ') : 'ok' }; mats.set(nome, m); return m }
const metti = (M, m) => { const era = M.matNeve, L = [...M.gruppoNeve.children], ord = L.map((o) => o.renderOrder); M.matNeve = m; for (const o of L) { o.material = m; o.renderOrder = -0.001 } return () => { M.matNeve = era; L.forEach((o, i) => { o.material = era; o.renderOrder = ord[i] }) } } // il materiale nuovo ha un numero più alto: senza l'ordine a mano finirebbe dopo tutte le cose piene, e costa 2-5 ms
const P = new THREE.Vector3()
/** La neve dopo tutte le cose piene, e prima i tasselli vicini. */
const inFondo = (M, occhio, solo) => () => { const L = [...M.gruppoNeve.children], era = L.map((o) => o.renderOrder); for (const o of L) { P.copy(o.geometry.boundingSphere.center); const d = Math.max(0, P.distanceTo(occhio.position) - o.geometry.boundingSphere.radius); o.renderOrder = (solo ? -0.1 : 0.5) + d * 1e-5 } return () => L.forEach((o, i) => { o.renderOrder = era[i] }) }

globalThis.__preparaLeve = async (S) => {
  const M = S.ap, G = S.guardia, t0 = performance.now(), tempi = {}
  for (const nome of SOLO) { const c = VARIANTI[nome]; const torna = metti(M, variante(M, nome, c)); S.ritrae(); torna() } // tutti in fila, si cucinano insieme
  let giri = 0; do { S.ritrae(); G.passo(4); await dormi(60); G.finisci(4) } while (!G.libera && ++giri < 1500); tempi.cottura = Math.round(performance.now() - t0); tempi.restano = G.fila.length + G.corso.length
  for (const [nome, m] of mats) { const torna = metti(M, m); let k = 0; do { S.ritrae(); G.passo(4); await dormi(30); G.finisci(4) } while (!G.libera && ++k < 200); torna(); if (k > 1) tempi[nome] = k }
  // chi si disegna fra le cose piene senza scrivere la profondità: se viene prima della neve, la neve lo cancella
  const veli = {}; M.scena.traverseVisible((o) => { const m = [o.material].flat()[0]; if (m && !m.transparent && m.depthWrite === false) { const k = `${o.name || o.type} ${m.type} ordine ${o.renderOrder}`; veli[k] = (veli[k] ?? 0) + 1 } })
  const L = M.gruppoNeve.children, per = {}; for (const o of L) if (o.visible) per[o.userData.n] = (per[o.userData.n] ?? 0) + 1
  return { esito, tempi, veli, tasselli: per, secondi: Math.round((performance.now() - t0) / 1000), testi: {}, inPiu: ['gemella', 'senza neve', 'neve solo vertici', 'neve senza ombra', 'primo vertice'] }
}
globalThis.__leveNuove = (S) => {
  const M = S.ap, occhio = S.c, r = {}
  for (const [k, m] of mats) r[k] = () => metti(M, m)
  r['neve in fondo'] = inFondo(M, occhio, false); r['neve dai vicini'] = inFondo(M, occhio, true)
  // chi dà i valori «flat» al triangolo: il primo vertice (come Direct3D) o l'ultimo (come WebGL, e allora il browser rifà gli indici)
  { const e = S.r.getContext().getExtension('WEBGL_provoking_vertex'); if (e) r['primo vertice'] = () => { e.provokingVertexWEBGL(e.FIRST_VERTEX_CONVENTION_WEBGL); return () => e.provokingVertexWEBGL(e.LAST_VERTEX_CONVENTION_WEBGL) } }
  // la parte della neve che non è materiale: disegnata tutta ma con un punto solo colorato (restano vertici e chiamate), e colorata senza leggere l'ombra (nel programma è un numero, non un programma nuovo)
  r['neve solo vertici'] = () => { const G = S.r.getContext(), L = M.gruppoNeve.children.map((o) => [o, o.onBeforeRender, o.onAfterRender]); for (const [o, a, b] of L) { o.onBeforeRender = function (...q) { a.apply(this, q); G.enable(G.SCISSOR_TEST); G.scissor(0, 0, 1, 1) }; o.onAfterRender = function (...q) { G.disable(G.SCISSOR_TEST); b.apply(this, q) } } return () => { for (const [o, a, b] of L) { o.onBeforeRender = a; o.onAfterRender = b } } }
  r['neve senza ombra'] = () => { const L = M.gruppoNeve.children.filter((o) => o.receiveShadow); for (const o of L) o.receiveShadow = false; S.guardia.pronti(L); return () => { for (const o of L) o.receiveShadow = true } }
  // il resto del mondo, per la classifica: il primo piano della scena a cui appartiene ogni cosa
  const nascondi = (f) => () => { const v = M.scena.children.filter((o) => o.visible && f(o)); for (const o of v) o.visible = false; return () => { for (const o of v) o.visible = true } }
  r['senza chi scia'] = nascondi((o) => { let q = S.tu.gruppo; while (q.parent && q.parent !== M.scena) q = q.parent; return o === q })
  r['senza trasparenti'] = () => { const v = []; M.scena.traverseVisible((o) => { if ((o.isMesh || o.isPoints || o.isSprite) && [o.material].flat().every((m) => m?.transparent)) v.push(o) }); for (const o of v) o.visible = false; return () => { for (const o of v) o.visible = true } }
  r['senza cose piene'] = nascondi((o) => o !== M.gruppoNeve && o !== M.volta) // tutto tranne neve e cielo
  r['solo passate'] = nascondi(() => true) // scena vuota: restano finitura, unione dei campioni e ombre vuote
  return r
}
