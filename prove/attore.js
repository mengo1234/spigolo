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
export const POSE = { dritto: { piega: 4, spigolo: 0, angolazione: 0, bustoAvanti: 2, avanti: 0, base: 1, braccia: GIU }, sci: { piega: 54, spigolo: 0, angolazione: 0, bustoAvanti: 27, avanti: 0, base: 1, braccia: BRACCIA } }
let ora = structuredClone(POSE.dritto), meta = ora
const verso = (o, m, k) => { for (const q in m) { if (typeof m[q] === 'number') o[q] = (o[q] ?? 0) + (m[q] - (o[q] ?? 0)) * k; else if (q === 'braccia') for (const z in m[q]) for (let i = 0; i < 3; i++) o[q][z][i] += (m[q][z][i] - o[q][z][i]) * k } }
const ang = (p, q, t) => p.clone().sub(q).angleTo(t.clone().sub(q)) * 180 / Math.PI
// Testa scoperta: di fronte il modello usa molto il viso, e in casa non porti casco e maschera.
a.testa.children.forEach((o, i) => { if (i) o.visible = false })
{ const M = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }), pal = (r, x, y, z, c, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 16), M(c)); o.position.set(x, y, z); o.scale.set(sx, sy, sz); a.testa.add(o) }
  pal(0.108, 0, 0.03, 0.02, 0x2a1a10, 0.9, 1, 1); for (const l of [-1, 1]) { pal(0.012, l * 0.034, 0.012, -0.09, 0xffffff, 1.4, 0.8, 0.6); pal(0.007, l * 0.034, 0.012, -0.099, 0x1a1008); pal(0.012, l * 0.036, 0.034, -0.088, 0x2a1a10, 1.8, 0.35, 0.6); pal(0.02, l * 0.09, 0, 0.01, 0xd9a583, 0.5, 1.3, 1) }
  pal(0.014, 0, -0.018, -0.1, 0xcf9672, 0.8, 1.5, 1); pal(0.02, 0, -0.054, -0.083, 0xa8483c, 1.3, 0.35, 0.5) }
let P0 = null
const proi = (i) => { const q = (v) => { const z = v.clone(); a.gruppo.localToWorld(z); z.project(cam); return new THREE.Vector2(z.x * W / H, z.y) }; return q(a.punti.ank[i]).distanceTo(q(a.punti.cav[i])) }
window.attore = { // salto vero dell'attore (alto in metri) e scatto immediato di posa, per le prove del gioco
  salta(h = 0.22, sec = 0.45) { const t0 = performance.now(), f = () => { const k = (performance.now() - t0) / 1000 / sec; a.gruppo.position.y = k < 1 ? h * 4 * k * (1 - k) : 0; if (k < 1) setTimeout(f, 8) }; f() },
  subito(p) { meta = { ...structuredClone(POSE.sci), giroSpalle: 0, ...p }; ora = structuredClone(meta); a.applica(ora); r.render(s, cam) },
  proiezione() { const v = [proi(0), proi(1)]; P0 ??= P0; return P0 ? v.map((x, i) => (x / P0[i]).toFixed(3)).join(' ') : '' }, segna() { P0 = [proi(0), proi(1)] }, tela, POSE, posa(p) { meta = { ...structuredClone(POSE.sci), giroSpalle: 0, ...p } }, copione: null, profilo(v) { a.gruppo.rotation.y = v ? Math.PI / 2 : 0 }, gira(g, pende = 0) { a.gruppo.rotation.order = 'YXZ'; a.gruppo.rotation.y = g * Math.PI / 180; a.gruppo.rotation.x = -pende * Math.PI / 180 },
  vero() { const p = a.punti, g = (v) => Math.atan2(v.x, v.y) * 180 / Math.PI, c = p.cav[0].clone().add(p.cav[1]).multiplyScalar(0.5); return { piegaS: 180 - ang(p.ank[0], p.ginocchia[0], p.cav[0]), piegaD: 180 - ang(p.ank[1], p.ginocchia[1], p.cav[1]), gambe: g(p.anche.clone().sub(c)), busto: g(p.petto.clone().sub(p.anche)) } } }
setInterval(() => { if (attore.copione) attore.posa(attore.copione()); verso(ora, meta, 0.2); a.applica(ora); r.render(s, cam) }, 33)
navigator.mediaDevices.getUserMedia = async () => tela.captureStream(30)
