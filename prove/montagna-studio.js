// Studio dei pezzi della montagna: la persona vera, la cosa che tiene in mano e un pendio di neve. Si apre con prove/montagna-studio.mjs
import * as THREE from 'three'
import '../src/luce.js'
import { metti } from '../src/qualita.js'
import { Sciatore, posaIdeale } from '../src/sciatore.js'
import { Anima } from '../src/anima.js'
import { luceStudio, SOLE } from './luce-studio.js'
import { apriOfficina } from '../src/aereo-officina.js'
import { Mani } from '../src/montagna-mani.js'
import { Mongolfiera, Fune, PALLONE } from '../src/montagna-mongolfiera.js'
window.onerror = (m, f, r, c, e) => { window.rotto ??= String(e?.stack ?? m).slice(0, 900) }; window.onunhandledrejection = (e) => { window.rotto ??= String(e.reason?.stack ?? e.reason).slice(0, 900) }
metti('ultra'); apriOfficina()
const V = (...a) => new THREE.Vector3(...a), { sin, cos, hypot, PI, min, max } = Math, PENDE = +(new URLSearchParams(location.search).get('pende') ?? 0.14) // quanto scende il pendio, metri per metro
window.FOGLI = []; window.PEZZI = {}
export const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; document.body.append(r.domElement)
export const scena = new THREE.Scene(), { sole, volta } = luceStudio({ scena, r }); volta.renderOrder = -1e4; // il cielo finto non guarda la profondità: prima di tutto
 sole.shadow.mapSize.set(2048, 2048); sole.shadow.bias = -0.0001; sole.shadow.normalBias = 0.004
export const M = { altezza: (x, z) => PENDE * z, grezza: (x, z) => PENDE * z, normale: () => V(0, 1, -PENDE).normalize(), impianti: [], coperto: () => 0, urto: () => null, piste: { vicina: () => ({ nulla: true }) }, min: [-1e5, -1e5], max: [1e5, 1e5], cielo: { sole: SOLE, h: 11, notte: 0, nome: 'sereno', T: { grigio: 0, vento: 0.5 } } }
const g = new THREE.PlaneGeometry(4000, 4000, 80, 80).rotateX(-PI / 2), grana = document.createElement('canvas'); grana.width = grana.height = 512; { const x = grana.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { const k = 90 + Math.random() * 76 | 0; x.fillStyle = `rgba(${k},${k},${k},.5)`; x.fillRect(Math.random() * 512, Math.random() * 512, 1 + Math.random() * 3, 1 + Math.random() * 2) } }
const tg = new THREE.CanvasTexture(grana); tg.wrapS = tg.wrapT = THREE.RepeatWrapping; tg.repeat.set(2000, 2000); export const neve = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xeaf2ff, roughness: 0.82, bumpMap: tg, bumpScale: 1.2 })); neve.receiveShadow = true; neve.rotation.x = -Math.atan(PENDE); scena.add(neve)
export const tu = new Sciatore('tu'); await tu.pronto; tu.dettaglio(0); scena.add(tu.gruppo); for (let i = 0; i < 200 && !tu.dita?.pronte; i++) await new Promise((f) => setTimeout(f, 50))
export const cam = new THREE.PerspectiveCamera(40, 1, 0.02, 900)
/** Uno scatto: camera da `da` verso `a`, raggio dell'ombra attorno al soggetto. */
export function scatto(da, a, { fov = 38, w = 420, h = 420, raggio = 3, centro = a } = {}) {
  r.setPixelRatio(1); r.setSize(w, h, false); cam.aspect = w / h; cam.fov = fov; cam.position.copy(da); cam.lookAt(a); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); volta.position.copy(cam.position); neve.position.set(Math.round(centro.x / 2) * 2, 0, Math.round(centro.z / 2) * 2); neve.position.y = PENDE * neve.position.z
  sole.position.copy(centro).addScaledVector(SOLE, 90); sole.target.position.copy(centro); sole.target.updateMatrixWorld(); Object.assign(sole.shadow.camera, { left: -raggio, right: raggio, top: raggio, bottom: -raggio, near: 1, far: 260 }); sole.shadow.camera.updateProjectionMatrix(); r.render(scena, cam); return r.domElement
}
/** Un foglio a griglia: righe di viste, colonne di momenti. */
export class Foglio { constructor(nome, col, rig, w = 420, h = 420) { this.c = document.createElement('canvas'); this.c.width = col * w; this.c.height = rig * h; Object.assign(this, { w, h }); this.x = this.c.getContext('2d'); FOGLI.push([nome, this.c]) } metti(i, j, tela, testo = '') { const { x, w, h } = this; x.drawImage(tela, i * w, j * h, w, h); if (testo) { x.font = '600 15px sans-serif'; x.fillStyle = '#000a'; x.fillRect(i * w, j * h, x.measureText(testo).width + 12, 22); x.fillStyle = '#fff'; x.fillText(testo, i * w + 6, j * h + 16) } } }
export const persona = () => ({ x: 0, z: 0, y: null, v: 7, vy: 0, rotta: 0, spigolo: 0, gradi: 8, aria: 0, caduta: null, vesti() {}, regia() {} })
/** La posa di chi scia, come in scena.scorri. */
export function posa(d, anima, dt) { const p = { ...anima.passo(posaIdeale(0), d, dt), spigolo: 0, rotta: 0, spazza: 0 }; d.vesti(p); tu.applica(p); tu.colloca(d.x, d.z, M, d.rotta, M.altezza(d.x, d.z)); tu.gruppo.updateMatrixWorld(true); return p }
/** Rispetto a chi scia: avanti, a destra, su. */
export const presso = (d, av, la, su) => V(d.x + sin(d.rotta) * av + cos(d.rotta) * la, M.altezza(d.x, d.z) + su, d.z - cos(d.rotta) * av + sin(d.rotta) * la)

function pallone(alta = PALLONE.alta) {
  const R = { M, scena, A: { mano: (i) => tu.punti.manine && tu.gruppo.localToWorld(tu.punti.manine[i].clone()) }, manda() {}, neve: null, caso: () => 0.4, soffio: () => [0.8, 0, -1.2], gente: () => false, aereo: { E: { id: 0, volo: {} }, luoghi: { finito: true, lista: [] } } }, d = persona(), k = R.k = { d, puoToccare: true, interagisce: true }, e = R.mongolfiera = new Mongolfiera(R); R.mani = new Mani(R)
  const T = { P: [[0, -14], [0, -600]], L: [0, 586], lunga: 586 }; Object.assign(e, { via: null, T, r: { x: 0, z: -600 }, u: 0, v: PALLONE.v, h: alta, stato: 'passa', t: 0, tiene: false, tesa: 0, tenuta: 0, lascia: 0, fuoco: 0, soffia: 2, caldo: 0, sgonfia: 0, dondola: 0, vd: 0, prese: 0, giro: 0.6, sacchi: 2, fermo: 0 }); e.metti(); e.fune = new Fune(PALLONE.nodi, PALLONE.fune); e.fune.posa(e.x, e.y + 0.4, e.z, 0, -1, M.altezza); return { R, d, k, e }
}
/** Quanto la fune disegnata passa lontano dal pugno: millimetri. */
function fuori(R, e) { const A = e.cavo.geometry.attributes.position.array, o = [0, 1].map((i) => { const m = tu.guanti[i].mano, P = tu.dita.posto(i, 'fune'); if (!P) return -1; const c = V().setFromMatrixPosition(new THREE.Matrix4().multiplyMatrices(m.matrixWorld, P)); let b = 1e9; for (let k = 0; k < A.length; k += 24) { let x = 0, y = 0, z = 0; for (let j = 0; j < 8; j++) { x += A[k + j * 3] / 8; y += A[k + j * 3 + 1] / 8; z += A[k + j * 3 + 2] / 8 } b = min(b, hypot(x - c.x, y - c.y, z - c.z)) } return Math.round(b * 1000) }); return o }
PEZZI.fune = async () => {
  const { R, d, k, e } = pallone(), an = new Anima(); an.gioco = true; e.crea(); const c0 = e.fune.capo(); d.x = c0.x + 0.6; d.z = c0.z + 1.5; const note = {}
  let t = 0; const dt = 1 / 60, passo = (strattone = 0) => { const lungo = d.z - e.z; d.v = e.tiene ? max(0, min(10, e.v + (lungo - 15) * 0.6 - strattone)) : 8; if (!e.tiene) d.x += (e.fune.capo().x - d.x) * 0.05; d.z -= d.v * dt; e.passo(dt, k); e.disegna(dt, cam); R.mani.passo(dt, k); posa(d, an, dt); t += dt }
  const F = new Foglio('fune-striscia', 6, 3, 340, 380), D = new Foglio('fune-dita', 3, 2, 620, 520), momenti = [0.15, 0.45, 0.8, 1.6, 2.6, 3.6]; d.x += 40; for (let i = 0; i < 300; i++) { passo(); const c = e.fune.capo(); d.z = c.z + 1.5 } d.x = e.fune.capo().x + 0.6; for (let i = 0; i < 900 && !e.tiene; i++) passo(); note.presaDopo = +t.toFixed(2); const t0 = t
  for (const [i, m] of momenti.entries()) {
    while (t - t0 < m) passo(i >= 4 ? 1.6 : 0); note[m] = { fuori: fuori(R, e), tesa: +e.tesa.toFixed(2), tiene: e.tiene, stretta: R.mani.stretta.map((v) => +v.toFixed(2)) }
    F.metti(i, 0, scatto(presso(d, -4.9, 0.4, 2.1), presso(d, 6, 0, 1.6), { w: 340, h: 380, fov: 52, raggio: 7, centro: presso(d, 0, 0, 1) }), `da dietro ${m} s`); F.metti(i, 1, scatto(presso(d, 1.6, 3, 1.5), presso(d, 0.1, 0, 0.95), { w: 340, h: 380 }), 'di lato'); F.metti(i, 2, scatto(presso(d, 1.9, -1.6, 1.4), presso(d, 0.2, 0, 1.05), { w: 340, h: 380, fov: 36 }), 'davanti')
    if (i === 3 || i === 5) { const j = i === 3 ? 0 : 1, q = [0, 1].map((n) => tu.guanti[n].mano.getWorldPosition(V())), c = q[0].clone().add(q[1]).multiplyScalar(0.5), da = (av, la, su) => c.clone().add(presso(d, av, la, su)).sub(presso(d, 0, 0, 0)); [[0.42, 0.42, 0.2], [0.35, -0.45, 0.25], [0.1, 0.05, 0.62]].forEach((v, n) => D.metti(n, j, scatto(da(...v), c, { w: 620, h: 520, fov: 40, raggio: 1.3 }), ['destra', 'sinistra', 'da sopra'][n] + ` ${m} s`)) }
  }
  const L = new Foglio('fune-intera', 1, 1, 1200, 700); L.metti(0, 0, scatto(presso(d, 6, 17, 5), presso(d, 7, 0, 3.4), { w: 1200, h: 700, fov: 48, raggio: 16 }), 'fune tesa e coda'); e.chiudi(); return note
}
PEZZI.ombra = async () => {
  const F = new Foglio('ombra', 4, 1, 460, 420), note = {}, { R, d, k, e } = pallone(); e.crea(); tu.gruppo.visible = false; for (const [i, h] of [22, 12.5, 6, 2.4].entries()) { e.h = h; e.metti(); e.fune.posa(e.x, e.y + 0.4, e.z, 0, -1, M.altezza); e.disegna(1 / 60, cam); const o = V(e.x, 0, e.z), c = V(e.x - 4, M.altezza(e.x, e.z), e.z - 4); cam.position.copy(o); e.suNeve(cam); note[h] = +e.ombra.mat.opacity.toFixed(2); const B = e.ombra.m.position.clone(), W = c.clone().lerp(B, 0.5), l = 0.55 + c.distanceTo(B) / 60; note['ombra ' + h] = [B.x - e.x, B.z - e.z].map(Math.round); F.metti(i, 0, scatto(W.clone().add(V(34, 30, 52).multiplyScalar(l)), W.clone().add(V(0, 5, 0)), { w: 460, h: 420, fov: 52, raggio: 40, centro: B }), `cesto a ${h} m`) } tu.gruppo.visible = true; e.chiudi(); return note
}
window.pronto = true
/** Quanto pesano questi oggetti sulla scheda grafica: stessa vista con e senza, alternate, mediana dei millisecondi. */
export async function peso(cose, da, a, { fov = 60, w = 1920, h = 1080, raggio = 12, giri = 60 } = {}) {
  const gl = r.getContext(), X = gl.getExtension('EXT_disjoint_timer_query_webgl2'); if (!X) return 'niente orologio'; const T = [[], []], prima = cose.map((o) => o.visible), mediana = (L) => L.sort((p, q) => p - q)[L.length >> 1] ?? NaN
  scatto(da, a, { fov, w, h, raggio }); const chiede = async (n) => { cose.forEach((o, i) => { o.visible = n ? prima[i] : false }); const q = gl.createQuery(); gl.beginQuery(X.TIME_ELAPSED_EXT, q); r.render(scena, cam); gl.endQuery(X.TIME_ELAPSED_EXT); let ok = false; for (let i = 0; i < 200 && !ok; i++) { await new Promise((s) => setTimeout(s, 2)); ok = gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE) } if (ok && !gl.getParameter(X.GPU_DISJOINT_EXT)) T[n].push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q) }
  for (let i = 0; i < giri; i++) { await chiede(i & 1); await chiede(1 - (i & 1)) } cose.forEach((o, i) => { o.visible = prima[i] }); const s = mediana(T[0]), c = mediana(T[1]); return { senza: +s.toFixed(2), con: +c.toFixed(2), pesa: +(c - s).toFixed(2) }
}
