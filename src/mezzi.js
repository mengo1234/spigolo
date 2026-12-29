import {cestaAlpina,assetto} from './equipaggiamento-mezzi.js'
// La motoslitta e l'elicottero dei carabinieri: il modello (vicino e leggero da lontano), quello che si muove, la neve che alzano, le luci.
import * as THREE from 'three'
import { materiali, modello } from './armi-modelli.js'
import { scrivi } from './scritte-mezzi.js'
import { Trasmissione } from './meccanica-motoslitta.js'
import { Ricerca, sciaRotore } from './ricerca-elicottero.js'

const SU = new THREE.Vector3(0, 1, 0), N = new THREE.Vector3(), A = new THREE.Quaternion(), B = new THREE.Quaternion(), caso = (a, b) => a + Math.random() * (b - a)
const doppio = (id, da, esercito) => { const l = new THREE.LOD(); l.addLevel(scrivi(id, modello(id, 'mezzi'), esercito), 0); l.addLevel(scrivi(`${id}_lontano`, modello(`${id}_lontano`, 'mezzi'), esercito), da); return l }
/** Un alone di luce: costa niente e non fa ricompilare i materiali come una lampada vera. */
let alone = null
function luce(colore, dim) { if (!alone) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); alone = new THREE.CanvasTexture(c) } const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: alone, color: colore, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.scale.setScalar(dim); return s }

/** Il buio stretto sotto lo scafo: le ombre del sole basso cadono lontano, è questo che la appoggia sulla neve. */
let buioSotto; const sotto = () => {
  if (!buioSotto) { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 64, 128); x.filter = 'blur(6px)'; x.fillStyle = '#fff'; x.fillRect(20, 16, 24, 74); for (const k of [8, 48]) x.fillRect(k, 84, 8, 26); const t = new THREE.CanvasTexture(c); buioSotto = [new THREE.PlaneGeometry(1.5, 3.7).rotateX(-Math.PI / 2).rotateY(Math.PI), new THREE.MeshBasicMaterial({ color: 0x14264a, alphaMap: t, transparent: true, opacity: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -6 })] }
  const o = new THREE.Mesh(...buioSotto); o.position.y = 0.045; o.renderOrder = 2; return o
}

export class Motoslitta {
  constructor(scena, altezza, esercito=false) {
    this.scena = scena; this.altezza = altezza; this.g = new THREE.Group(); this.telaio = new THREE.Group(); this.corpo = doppio('motoslitta', 14, esercito); this.corpo.rotation.y = Math.PI; this.telaio.add(this.corpo); this.telaio.userData.senzaPiede = true /* si muove: ferma un attimo, la neve le si alzava attorno a ogni appoggio e copriva i pattini */; this.g.add(this.telaio); scena.add(this.g); this.piega = 0; this.salto = 0; this.g.add(sotto())
    this.trasmissione = new Trasmissione()
    this.corpo.levels[0].object.userData.pronto.then(g => this.trasmissione.monta(g), () => {})
    this.blu = luce(0x3a6bff, 1.5); this.blu.position.set(-0.17, 1.32, -1.26); this.faro = luce(0xfff3d6, 0.16); this.faro.position.set(0, 0.5, 1.25); this.telaio.add(this.blu, this.faro)
  }
  /** Cingolo e pattini posano sulla neve: rollio e beccheggio sono piccoli, si sporge chi guida. x, z e yaw di chi guida (avanti = +z del gruppo, come la gente in pista). */
  passo(dt, u, sp) {
    const g = this.g, H = this.altezza, s = Math.sin(u.yaw), c = Math.cos(u.yaw), y = (H(u.x + s * 1.1, u.z + c * 1.1) + H(u.x - s * 1.1, u.z - c * 1.1)) / 2; this.t = (this.t ?? 0) + dt
    N.set(H(u.x - 1, u.z) - H(u.x + 1, u.z), 2, H(u.x, u.z - 1) - H(u.x, u.z + 1)).normalize(); const y0 = Math.min(y, H(u.x, u.z) + 0.03); let su = 0; for (const a of [-0.5, 0.5]) for (const b of [0.5, 0.85, 1.15]) { const dx = a * c + b * s, dz = b * c - a * s; su = Math.max(su, H(u.x + dx, u.z + dz) - y0 + (N.x * dx + N.z * dz) / N.y) } // dove il terreno sale sotto i pattini si alza anche lei: nella neve resta la chiglia
    g.position.set(u.x, y0 + Math.min(su, 0.12) - 0.008, u.z); g.quaternion.copy(A.setFromUnitVectors(SU, N).multiply(B.setFromAxisAngle(SU, u.yaw)))
    this.piega += (-(u.curva ?? 0) * 0.035 - this.piega) * Math.min(1, dt * 6); const v = u.v ?? 0; this.telaio.rotation.z = this.piega; this.telaio.rotation.x = -Math.min(0.012, Math.max(-0.01, (v - (this.v0 ?? v)) * 0.02)) + 0.004 * Math.sin(this.t * 31) * Math.min(1, v / 8); this.v0 = (this.v0 ?? v) + (v - (this.v0 ?? v)) * Math.min(1, dt * 5); this.telaio.position.y = 0.006 * Math.sin(this.t * 23) * Math.min(1, v / 8)
    if (this.corpo.levels[0].object.visible) this.trasmissione.passo(dt,v,u.curva ?? 0)
    const l = (this.t * 2.6) % 1; this.blu.material.opacity = l < 0.12 || (l > 0.2 && l < 0.32) ? 1 : 0.08
    if (sp && v > 2) for (let k = 0; k < Math.min(5, v * 0.3); k++) { const q = Math.random(); sp.lancia(u.x - s * 1.5 + c * caso(-0.2, 0.2), y + 0.1, u.z - c * 1.5 - s * caso(-0.2, 0.2), -s * v * 0.35 + caso(-0.8, 0.8), caso(1.2, 3.6), -c * v * 0.35 + caso(-0.8, 0.8), q < 0.6 ? 0.045 : 0.5, q < 0.6 ? 0 : 1) }
    this.orme?.passa(this, 0, u.x - s * 0.2, u.z - c * 0.2, s, c)
    this.g.visible = true
  }
  togli() { this.trasmissione.togli(); this.scena.remove(this.g) }
}

export class Elicottero {
  constructor(scena, altezza, esercito=false) {
    this.scena = scena; this.altezza = altezza; const g = this.g = new THREE.Group(), n = this.nave = new THREE.Group(); this.corpo = doppio('elicottero', 45, esercito); n.add(this.corpo); n.rotation.y = Math.PI; g.add(n); scena.add(g); this.t = 0; this.y = null; this.incl = new THREE.Vector2()
    this.rot = new THREE.Group(); this.rot.position.set(0, 2.92, 0.1); this.pale = doppio('rotore', 45); this.rot.add(this.pale); this.rotino = new THREE.Group(); this.rotino.position.set(0.2, 2.5, 5.24); this.rotino.add(modello('rotorino', 'mezzi')); n.add(this.rot, this.rotino)
    this.cesta=cestaAlpina()
    this.corpo.levels[0].object.add(this.cesta)
    this.ricerca = new Ricerca()
    this.corpo.levels[0].object.userData.pronto.then(g => this.ricerca.monta(g), () => {})
    this.disco = sciaRotore(false)
    this.discoT = sciaRotore(true)
    this.rot.add(this.disco)
    this.rotino.add(this.discoT)
    this.rosso = luce(0xff2a1c, 1.6); this.rosso.position.set(0, 2.75, 0.75); this.bianco = luce(0xffffff, 1.4); this.bianco.position.set(0, 3.2, 5.42); n.add(this.rosso, this.bianco)
    // il fascio del faro: un cono d'aria chiara e il tondo sulla neve
    const cono = new THREE.ConeGeometry(1, 1, 28, 1, true).translate(0, -0.5, 0); this.fascio = new THREE.Mesh(cono, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying float h; varying vec3 n, w; void main(){ h = -position.y; n = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.); w = normalize(p.xyz); gl_Position = projectionMatrix * p; }', fragmentShader: 'varying float h; varying vec3 n, w; void main(){ float f = pow(abs(dot(n, w)), 1.6); gl_FragColor = vec4(vec3(1., .97, .88) * f * (1. - h) * 0.085, 1.); }' })); this.tondo = luce(0xfff6dc, 9); this.tondo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: alone, color: 0xfff2cf, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); this.fascio.frustumCulled = this.tondo.frustumCulled = false; scena.add(this.fascio, this.tondo)
    materiali()
  }
  passo(dt, u, punto, sp, c0) {
    this.t += dt; const H = this.altezza; let suolo = -1e9; for (const [a, b] of [[0, 0], [14, 0], [-14, 0], [0, 14], [0, -14], [(u.vx ?? 0) * 1.4, (u.vz ?? 0) * 1.4]]) suolo = Math.max(suolo, H(u.x + a, u.z + b)); const y = Math.max(suolo + 21, H(punto.x, punto.z) + 24); this.y = this.y === null ? y + 25 : this.y + (y - this.y) * Math.min(1, dt * 0.7)
    // si inclina come accelera: muso giù per andare, di lato per virare
    assetto(this,u,dt)
    const g = this.g; g.position.set(u.x, this.y + 0.25 * Math.sin(this.t * 0.9), u.z); g.rotation.set(this.incl.x, u.yaw, this.incl.y + 0.012 * Math.sin(this.t * 1.7), 'YXZ'); this.rot.rotation.y += dt * 33; this.rotino.rotation.x += dt * 90
    this.rosso.material.opacity = (this.t * 1.2) % 1 < 0.14 ? 1 : 0.05; this.bianco.material.opacity = (this.t * 1.2 + 0.5) % 1 < 0.06 ? 1 : 0.02
    // il faro insegue il punto cercato, con un po' di ritardo
    this.m ??= new THREE.Vector3(punto.x, 0, punto.z); const w = u.vede ? 0 : 1, k = Math.min(1, dt * 2.6); this.m.x += (punto.x + w * 9 * Math.sin(this.t * 0.7) - this.m.x) * k; this.m.z += (punto.z + w * 9 * Math.cos(this.t * 0.53) - this.m.z) * k; this.m.y = H(this.m.x, this.m.z) + 0.1; const o = this.o ??= new THREE.Vector3(); this.ricerca.punta(this.nave, this.m, o); const v = N.subVectors(this.m, o), l = v.length(); this.fascio.position.copy(o); this.fascio.quaternion.setFromUnitVectors(SU, v.multiplyScalar(-1 / l)); this.fascio.scale.set(l * 0.085, l, l * 0.085); this.tondo.position.copy(this.m); this.tondo.scale.set(l * 0.3, 1, l * 0.3); N.set(H(this.m.x - 2, this.m.z) - H(this.m.x + 2, this.m.z), 4, H(this.m.x, this.m.z - 2) - H(this.m.x, this.m.z + 2)).normalize(); this.tondo.quaternion.setFromUnitVectors(SU, N); this.tondo.position.y += 0.25
    // il vento delle pale alza la neve
    const h = this.y - H(u.x, u.z); if (sp && h < 34) for (let q = 0; q < 3; q++) { const a = Math.random() * 6.28, r = caso(4, 11), x = u.x + Math.sin(a) * r, z = u.z + Math.cos(a) * r; if (!c0 || Math.hypot(x - c0.x, z - c0.z) > 9) sp.lancia(x, H(x, z) + 0.15, z, Math.sin(a) * 6, caso(0.3, 1.2), Math.cos(a) * 6, 0.45, 1) }
  }
  togli() {
    this.cesta.geometry.dispose();this.cesta.material.dispose()
    this.scena.remove(this.g, this.fascio, this.tondo)
    for (const o of [this.disco, this.discoT]) { o.geometry.dispose(); o.material.map.dispose(); o.material.dispose() }
  }
}
