// Un attore 3D ripreso da una finta fotocamera: sostituisce getUserMedia. Gli angoli veri sono noti.
import * as THREE from 'three'
import { Sciatore, BRACCIA } from '../src/sciatore.js'
const W = 1280, H = 720, tela = document.createElement('canvas'); tela.width = W; tela.height = H
const r = new THREE.WebGLRenderer({ canvas: tela, antialias: true, preserveDrawingBuffer: true }); r.toneMapping = THREE.NeutralToneMapping
const s = new THREE.Scene(); s.background = new THREE.Color(0xb9ada0)
const pav = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ color: 0x7a5a3c })); pav.rotation.x = -Math.PI / 2; s.add(pav)
const muro = new THREE.Mesh(new THREE.PlaneGeometry(9, 5), new THREE.MeshStandardMaterial({ color: 0xcfc6ba })); muro.position.set(0, 2, 2.2); muro.rotation.y = Math.PI; s.add(muro)
s.add(new THREE.HemisphereLight(0xffffff, 0x887766, 2.2)); const l = new THREE.DirectionalLight(0xffffff, 2); l.position.set(2, 3, -3); s.add(l)
const a = new Sciatore('tu'); s.add(a.gruppo); for (const o of [...a.bastoni, a.zaino]) o.visible = false; for (const p of a.piedi) p.children.forEach((c, i) => { if (i === 0 || i > 4) c.visible = false })
const cam = new THREE.PerspectiveCamera(44, W / H, 0.1, 20); cam.position.set(0, 0.95, -3); cam.lookAt(0, 0.88, 0)
const GIU = { sopraS: [-0.2, -0.98, 0.02], sottoS: [-0.05, -0.99, 0.1], sopraD: [0.2, -0.98, 0.02], sottoD: [0.05, -0.99, 0.1] }
export const POSE = { dritto: { piega: 4, spigolo: 0, angolazione: 0, bustoAvanti: 2, avanti: 0, base: 1, braccia: BRACCIA }, sci: { piega: 54, spigolo: 0, angolazione: 0, bustoAvanti: 27, avanti: 0, base: 1, braccia: BRACCIA } }
let ora = structuredClone(POSE.dritto), meta = ora
const verso = (o, m, k) => { for (const q in m) { if (typeof m[q] === 'number') o[q] = (o[q] ?? 0) + (m[q] - (o[q] ?? 0)) * k; else if (q === 'braccia') for (const z in m[q]) for (let i = 0; i < 3; i++) o[q][z][i] += (m[q][z][i] - o[q][z][i]) * k } }
const ang = (p, q, t) => p.clone().sub(q).angleTo(t.clone().sub(q)) * 180 / Math.PI
// Testa scoperta: di fronte il modello usa molto il viso, e in casa non porti casco e maschera.
a.testa.children.forEach((o, i) => { if (i) o.visible = false })
{ const M = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }), pal = (r, x, y, z, c, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 16), M(c)); o.position.set(x, y, z); o.scale.set(sx, sy, sz); a.testa.add(o) }
  pal(0.108, 0, 0.03, 0.02, 0x2a1a10, 0.9, 1, 1); for (const l of [-1, 1]) { pal(0.012, l * 0.034, 0.012, -0.09, 0xffffff, 1.4, 0.8, 0.6); pal(0.007, l * 0.034, 0.012, -0.099, 0x1a1008); pal(0.012, l * 0.036, 0.034, -0.088, 0x2a1a10, 1.8, 0.35, 0.6); pal(0.02, l * 0.09, 0, 0.01, 0xd9a583, 0.5, 1.3, 1) }
  pal(0.014, 0, -0.018, -0.1, 0xcf9672, 0.8, 1.5, 1); pal(0.02, 0, -0.054, -0.083, 0xa8483c, 1.3, 0.35, 0.5) }
// Condizioni di ripresa: corpo (altezza, larghezza), distanza, giro, luce, grana, mosso, vestiti larghi, gente che passa dietro, telefono in piedi.
let K = {}, altro = null, larghi = null
const foto = document.createElement('canvas'), fx = foto.getContext('2d', { willReadFrequently: false }), luci = s.children.filter((o) => o.isLight).map((o) => [o, o.intensity]), grana = document.createElement('canvas'); grana.width = grana.height = 512
{ const x = grana.getContext('2d'), im = x.createImageData(512, 512); let seme = 7; const caso = () => (seme = (seme * 16807) % 2147483647) / 2147483647; for (let i = 0; i < im.data.length; i += 4) { const v = 255 * caso(); im.data[i] = v; im.data[i + 1] = 255 * caso() * 0.3 + v * 0.7; im.data[i + 2] = 255 * caso() * 0.4 + v * 0.6; im.data[i + 3] = 255 } x.putImageData(im, 0, 0) }
function condizioni(q = {}) {
  K = q; const v = q.verticale; r.setSize(v ? H : W, v ? W : H, false); cam.aspect = v ? H / W : W / H; cam.fov = v ? 62 : 44
  const alto = q.alto ?? 0.95; cam.position.set(0, alto, -(q.dist ?? 3)); cam.lookAt(0, q.mira ?? alto - 0.07, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld()
  a.gruppo.scale.set((q.altezza ?? 1) * (q.largo ?? 1), q.altezza ?? 1, q.altezza ?? 1); a.gruppo.rotation.y = (q.giro ?? 0) * Math.PI / 180; a.gruppo.position.set(0, 0, 0)
  for (const [o, i] of luci) o.intensity = i * (q.luce ?? 1)
  if (q.dietro && !altro) { altro = new Sciatore('maestro'); s.add(altro.gruppo); for (const o of [...altro.bastoni, altro.zaino]) o.visible = false } if (altro) altro.gruppo.visible = !!q.dietro
  if (q.vestiti && !larghi) { larghi = new THREE.Group(); a.gruppo.add(larghi); const m = new THREE.MeshStandardMaterial({ color: 0x4a5262, roughness: 0.95 }); for (let i = 0; i < 5; i++) larghi.add(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20, 1), m)) } if (larghi) larghi.visible = !!q.vestiti
}
/** Pantaloni e giacca larghi: tubi di stoffa più grossi delle gambe, che oscillano un poco. */
function vesti(t) {
  if (!K.vestiti) return
  const p = a.punti, su = new THREE.Vector3(0, 1, 0), tubo = (i, x, y, rx, rz) => { const m = larghi.children[i], d = y.clone().sub(x); m.position.copy(x).add(y).multiplyScalar(0.5); m.position.x += 0.015 * Math.sin(t * 9 + i * 2); m.quaternion.setFromUnitVectors(su, d.clone().normalize()); m.scale.set(rx, d.length() * 1.08, rz) }
  for (const i of [0, 1]) { tubo(i, p.ginocchia[i], p.ank[i], 0.115, 0.13); tubo(2 + i, p.cav[i], p.ginocchia[i], 0.115, 0.12) }
  tubo(4, p.anche.clone().add(new THREE.Vector3(0, -0.16, 0)), p.petto, 0.25, 0.19)
}
function scatta(t) {
  if (K.dietro) { const u = (t * 0.9) % 6; altro.gruppo.position.set(u - 3, 0, 1.5); altro.gruppo.rotation.y = -Math.PI / 2; altro.applica({ ...POSE.dritto, piega: 12 + 10 * Math.sin(t * 7) }) }
  a.applica(ora); vesti(t); r.render(s, cam)
}
/** L'immagine come la dà una fotocamera vera: buia, granulosa, mossa. */
function fotografa() {
  if (!K.grana && !K.mosso) return tela
  if (foto.width !== tela.width || foto.height !== tela.height) { foto.width = tela.width; foto.height = tela.height; fx.drawImage(tela, 0, 0) }
  fx.globalCompositeOperation = 'source-over'; fx.globalAlpha = 1 - (K.mosso ?? 0); fx.drawImage(tela, 0, 0); fx.globalAlpha = 1
  if (K.grana) { fx.globalCompositeOperation = 'overlay'; fx.globalAlpha = K.grana; const dx = Math.random() * 512, dy = Math.random() * 512; for (let x = -dx; x < foto.width; x += 512) for (let y = -dy; y < foto.height; y += 512) fx.drawImage(grana, x, y); fx.globalAlpha = 1 }
  return foto
}
let P0 = null
const proi = (i) => { const q = (v) => { const z = v.clone(); a.gruppo.localToWorld(z); z.project(cam); return new THREE.Vector2(z.x * W / H, z.y) }; return q(a.punti.ank[i]).distanceTo(q(a.punti.cav[i])) }
window.attore = { // salto vero dell'attore (alto in metri) e scatto immediato di posa, per le prove del gioco
  salta(h = 0.22, sec = 0.45) { const t0 = performance.now(), f = () => { const k = (performance.now() - t0) / 1000 / sec; a.gruppo.position.y = k < 1 ? h * 4 * k * (1 - k) : 0; if (k < 1) setTimeout(f, 8) }; f() },
  subito(p, t = performance.now() / 1000) { meta = { ...structuredClone(POSE.sci), giroSpalle: 0, ...p }; if (p.x !== undefined) a.gruppo.position.x = p.x; if (p.y !== undefined) a.gruppo.position.y = p.y; if (p.z !== undefined) a.gruppo.position.z = p.z; if (p.giro !== undefined) a.gruppo.rotation.y = p.giro * Math.PI / 180; ora = structuredClone(meta); scatta(t) },
  condizioni, fotografa, punti: () => a.punti, corpo: a, cam,
  proiezione() { const v = [proi(0), proi(1)]; P0 ??= P0; return P0 ? v.map((x, i) => (x / P0[i]).toFixed(3)).join(' ') : '' }, segna() { P0 = [proi(0), proi(1)] }, tela, POSE, posa(p) { meta = { ...structuredClone(POSE.sci), giroSpalle: 0, ...p } }, copione: null, profilo(v) { a.gruppo.rotation.y = v ? Math.PI / 2 : 0 }, gira(g, pende = 0) { a.gruppo.rotation.order = 'YXZ'; a.gruppo.rotation.y = g * Math.PI / 180; a.gruppo.rotation.x = -pende * Math.PI / 180 },
  vero() { const p = a.punti, g = (v) => Math.atan2(v.x, v.y) * 180 / Math.PI, c = p.cav[0].clone().add(p.cav[1]).multiplyScalar(0.5), su = p.petto.clone().sub(p.anche), dir = (x, y) => { const v = y.clone().sub(x).normalize(); return [v.x, v.y, -v.z] }, sp = (i) => (a.atleta?.braccia?.[i]?.spalla ?? p.gomiti[i])
    return { piegaS: 180 - ang(p.ank[0], p.ginocchia[0], p.cav[0]), piegaD: 180 - ang(p.ank[1], p.ginocchia[1], p.cav[1]), gambe: g(p.anche.clone().sub(c)), busto: g(su), bustoAvanti: Math.atan2(-su.z, su.y) * 180 / Math.PI,
      ancaS: 180 - ang(p.petto.clone().add(p.ank[0]).sub(p.anche), p.ank[0], p.ginocchia[0]), ancaD: 180 - ang(p.petto.clone().add(p.ank[1]).sub(p.anche), p.ank[1], p.ginocchia[1]), carico: carico(p), sottoS: dir(p.gomiti[0], p.manine[0]), sottoD: dir(p.gomiti[1], p.manine[1]) } } }
/** Dove cade il baricentro fra i due piedi, rispetto all'asse delle gambe: 0 = tutto sul sinistro, 1 = tutto sul destro. */
function carico(p) {
  const m = (x, y, k) => x.clone().lerp(y, k), q = [[0.081, p.testa], [0.497, m(p.anche, p.petto, 0.5)], ...[0, 1].flatMap((i) => [[0.028, m(p.petto, p.gomiti[i], 0.5)], [0.022, m(p.gomiti[i], p.manine[i], 0.5)], [0.1, m(p.ank[i], p.ginocchia[i], 0.433)], [0.061, m(p.ginocchia[i], p.cav[i], 0.606)]])], b = new THREE.Vector3()
  for (const [k, v] of q) b.addScaledVector(v, k)
  const c = m(p.cav[0], p.cav[1], 0.5), t = Math.atan2(p.anche.x - c.x, p.anche.y - c.y)
  return Math.min(1, Math.max(0, 0.5 + ((b.x - c.x) * Math.cos(t) - (b.y - c.y) * Math.sin(t)) / Math.max(0.05, p.cav[1].x - p.cav[0].x)))
}
setInterval(() => { if (attore.copione) attore.posa(attore.copione()); if (attore.fermo) return; verso(ora, meta, 0.2); scatta(performance.now() / 1000) }, 33)

navigator.mediaDevices.getUserMedia = async () => tela.captureStream(30)
