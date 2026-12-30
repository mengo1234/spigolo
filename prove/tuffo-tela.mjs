// La striscia del tuffo senza browser: il giocatore vero (sci o tavola), fisica e camera del gioco, disegnato a triangoli qui in Node. Serve a vedere la posa in pochi secondi, non la luce.
// Con MISURA=1 non disegna: dice quanto passano lontani gli sci da gambe, busto e testa, e se si incrociano.
//   node prove/tuffo-tela.mjs <file.png> <sci|tavola> <scena> [ogni] [da] [quanti]   scena: pancia, testa, frena, destra, tutto
import { tu } from './giocatore-nodo.mjs'
import * as THREE from 'three'
import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'
const { DiscesaLibera } = await import('../src/libero.js')
const { misura } = await import('../src/comandi.js')
const { Anima } = await import('../src/anima.js')
const { equilibra } = await import('../src/vita.js')
const { posaCaduta, corica } = await import('../src/caduta.js')
const { bracciaTavola, inTavola } = await import('../src/tavola-scena.js')
const { giraTuffo, posaTuffo } = await import('../src/tuffo.js')

const [, , file, attrezzo = 'sci', scena = 'tutto', ogni = 0.1, da = 1, quanti = 24] = process.argv
const LEVA = { pancia: () => [0, 0], testa: (t) => [0, t > 2.4 ? 1 : 0], frena: (t) => [0, t > 2.4 ? -1 : 0], destra: (t) => [t > 2.4 ? 1 : 0, 0], tutto: (t) => [0, t > 2.2 && t < 4.4 ? 1 : t > 4.4 && t < 6 ? -1 : 0] }[scena]
const alto = scena === 'tutto' ? 230 : 120, altezza = (x, z) => (z > 0 ? alto + z * 0.25 : z > -4 ? alto + alto * z / 4 : (z + 4) * 0.3)
const M = { altezza, normale: () => new THREE.Vector3(0, 1, 0.3).normalize(), urto: () => null, gelo: () => 0, min: [-3000, -6000], max: [3000, 900], piste: { vicina: (x, z, o = {}) => Object.assign(o, { margine: 5, tx: 0, tz: -1, lat: 0, w: 60 }) }, scena: null }
const d = new DiscesaLibera(M); d.metti(0, 3, 0); Object.assign(d, { trattieni: false, attrezzo, guardia: 'regular', v: 11, cade: true, immune: 0, aiuto: 0 })
const S = { tu, ap: M, mondo: M, anima: new Anima(), t: 0, d }; S.anima.gioco = true; if (attrezzo !== 'tavola') tu.tavola3d?.metti(false)
const Z = +(process.env.GRANDE ?? 1), W = 190 * Z, H = 230 * Z, celle = []
function disegna(lato) {
  const P = new Float32Array(W * H).fill(1e9), C = new Uint8Array(W * H * 3).fill(205), v = new THREE.Vector3(), c = new THREE.PerspectiveCamera(30, W / H, 0.1, 60), b = tu.gruppo.localToWorld(new THREE.Vector3(0, 0.86, 0)), fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta)
  c.position.copy(b); if (lato) c.position.add(new THREE.Vector3(-fz * 4.9, 0.2, fx * 4.9)); else c.position.add(new THREE.Vector3(-fx * 4.4, 2.2, -fz * 4.4)); c.lookAt(b); c.updateMatrixWorld(); const luce = new THREE.Vector3(0.4, 0.8, 0.45).normalize()
  tu.gruppo.traverseVisible((m) => {
    if (!m.isMesh || m.isSprite || !m.geometry.attributes.position) return; const mats = [m.material].flat(); m.tinta ??= new THREE.Color().setHSL((m.id * 0.37) % 1, 0.7, 0.5); if (mats[0].transparent && mats[0].opacity < 0.3 || mats[0].visible === false) return
    m.skeleton?.update(); const n = m.geometry.attributes.position.count, Q = new Float32Array(n * 3), A = new Float32Array(n * 3), ix = m.geometry.index, col = m.tinta
    for (let i = 0; i < n; i++) { m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld); A.set([v.x, v.y, v.z], i * 3); v.project(c); Q.set([(v.x + 1) * W / 2, (1 - v.y) * H / 2, v.z], i * 3) }
    const N = ix ? ix.count : n, e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), R = m.geometry.drawRange, fine = Math.min(N, R.start + R.count)
    for (let t = R.start; t + 2 < fine; t += 3) {
      const [i, j, k] = [0, 1, 2].map((q) => 3 * (ix ? ix.getX(t + q) : t + q)), x0 = Q[i], y0 = Q[i + 1], x1 = Q[j], y1 = Q[j + 1], x2 = Q[k], y2 = Q[k + 1], area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (!area || !isFinite(area)) continue
      e1.set(A[j] - A[i], A[j + 1] - A[i + 1], A[j + 2] - A[i + 2]); e2.set(A[k] - A[i], A[k + 1] - A[i + 1], A[k + 2] - A[i + 2]); const l = 0.45 + 0.55 * Math.abs(e1.cross(e2).normalize().dot(luce))
      for (let y = Math.max(0, Math.floor(Math.min(y0, y1, y2))); y <= Math.min(H - 1, Math.max(y0, y1, y2)); y++) for (let x = Math.max(0, Math.floor(Math.min(x0, x1, x2))); x <= Math.min(W - 1, Math.max(x0, x1, x2)); x++) {
        const X = x + 0.5, Y = y + 0.5, u = ((x1 - X) * (y2 - Y) - (x2 - X) * (y1 - Y)) / area, w = ((x2 - X) * (y0 - Y) - (x0 - X) * (y2 - Y)) / area, s = 1 - u - w; if (u < 0 || w < 0 || s < 0) continue
        const z = u * Q[i + 2] + w * Q[j + 2] + s * Q[k + 2], p = y * W + x; if (z >= P[p] || z < -1) continue; P[p] = z; C[p * 3] = 255 * Math.sqrt(col.r) * l; C[p * 3 + 1] = 255 * Math.sqrt(col.g) * l; C[p * 3 + 2] = 255 * Math.sqrt(col.b) * l
      }
    }
  }); return C
}
if (attrezzo === 'tavola') { (await import('../src/tavola-scena.js')).posaDi(S); await new Promise((r) => setTimeout(r, 1500)) }
const osso = {}; tu.gruppo.traverse((o) => { if (o.isBone) osso[o.name.trim()] = o })
const minimo = {}, A = new THREE.Vector3(), B = new THREE.Vector3(), Q = new THREE.Vector3(), tratto = new THREE.Line3()
/** Centimetri fra la superficie degli sci e i cilindri di gambe, busto e testa: sotto zero ci passano dentro. */
function misuraSci() {
  const corpo = []; for (const l of ['L', 'R']) corpo.push([`${l}_Calf`, `${l}_Foot`, 0.07, l], [`${l}_Thigh`, `${l}_Calf`, 0.085, l]); corpo.push(['Pelvis', 'Neck', 0.15], ['Neck', 'Head', 0.1])
  const cento = [[], []]
  tu.piedi.forEach((P, i) => P.userData.sci.traverse((m) => { if (!m.isMesh || !m.visible) return; const n = m.geometry.attributes.position.count; for (let v = 0; v < n; v += 3) {
    m.getVertexPosition(v, Q).applyMatrix4(m.matrixWorld); cento[i].push(Q.clone())
    for (const [a, b, r, l] of corpo) { osso[a].getWorldPosition(A); osso[b].getWorldPosition(B); if (b.endsWith('Foot')) B.lerp(A, 0.4); tratto.set(A, B); tratto.closestPointToPoint(Q, true, A); const cm = (A.distanceTo(Q) - r) * 100, k = `${b}`; if (!(minimo[k]?.cm < cm)) minimo[k] = { cm, aria: d.aria.toFixed(2), sci: i ? 'destro' : 'sinistro' } } } }))
  const fianco = new THREE.Vector3(1, 0, 0).applyQuaternion(tu.gruppo.quaternion); let sin = -1e9, des = 1e9; for (const q of cento[0]) sin = Math.max(sin, q.dot(fianco)); for (const q of cento[1]) des = Math.min(des, q.dot(fianco)); const cm = (des - sin) * 100; if (!(minimo.fraGliSci?.cm < cm)) minimo.fraGliSci = { cm, aria: d.aria.toFixed(2) }
}
const dt = 1 / 60; let prossimo = +da
for (let t = 0; celle.length < quanti * 2 && t < 20; t += dt) {
  const [x, y] = d.aria ? LEVA(d.aria) : [0, 0], m = misura({ x, y }, d, { t: t * 1000, carica: 0 }); d.passo(m, dt); S.t += dt; d.eventi.length = 0
  const posa = { leva: true, spigolo: 0, piega: m.piegaS, angolazione: m.angolazione ?? 0, bustoAvanti: m.bustoAvanti, giroSpalle: 0, avanti: 0, base: m.base, braccia: m.braccia, testaG: m.testaGiro ?? 0 }, p = { ...S.anima.passo(posa, d, dt), spigolo: 0, rotta: 0, spazza: 0 }; equilibra(S, d, p, posa, dt); const sue = p.braccia; if (attrezzo === 'tavola') bracciaTavola(p, posa, sue)
  const T = inTavola(S, d, d.tuffo ? posaTuffo(p, d) : p, posa, dt); if (!T) tu.applica(posaCaduta(posaTuffo(p, d), d.caduta)); tu.colloca(d.x, d.z, M, d.rotta, d.y - (d.affondo ?? 0)); if (!T) corica(tu.gruppo, d.caduta); giraTuffo(tu.gruppo, d, dt); tu.gruppo.updateMatrixWorld(true)
  if (d.aria >= prossimo || (!d.aria && t > 2 && t >= prossimo)) { prossimo += +ogni; if (process.env.MISURA) { if (d.tuffo && !d.caduta) misuraSci(); celle.push(1, 1); continue } celle.push(disegna(true), disegna(false)); if (process.env.DICE) console.log(t.toFixed(2), 'aria', d.aria.toFixed(2), 'vy', d.vy.toFixed(1), 'testa', d.tuffo?.testa.toFixed(2), 'piedi', d.tuffo?.piedi.toFixed(2), d.caduta ? 'caduta' : '') }
}
if (process.env.MISURA) { console.log(scena, Object.entries(minimo).map(([k, v]) => `${k} ${v.cm.toFixed(1)} cm (${v.aria} s)`).join(' · ')); process.exit() }
const n = celle.length / 2, col = Math.min(12, n), righe = Math.ceil(n / col) * 2, w = W * col, h = H * righe, raw = Buffer.alloc((w * 3 + 1) * h, 255)
celle.forEach((C, q) => { const i = q >> 1, x = (i % col) * W, y = ((i / col | 0) * 2 + (q & 1)) * H; for (let r = 0; r < H; r++) Buffer.from(C.buffer, r * W * 3, W * 3).copy(raw, (y + r) * (w * 3 + 1) + 1 + x * 3) }); for (let r = 0; r < h; r++) raw[r * (w * 3 + 1)] = 0
const crc = (b) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xedb88320 : 0) } return ~c >>> 0 }, pezzo = (t, b) => { const q = Buffer.concat([Buffer.from(t), b]), l = Buffer.alloc(4), z = Buffer.alloc(4); l.writeUInt32BE(b.length); z.writeUInt32BE(crc(q)); return Buffer.concat([l, q, z]) }, I = Buffer.alloc(13); I.writeUInt32BE(w, 0); I.writeUInt32BE(h, 4); I[8] = 8; I[9] = 2
writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), pezzo('IHDR', I), pezzo('IDAT', deflateSync(raw)), pezzo('IEND', Buffer.alloc(0))])); console.log(file, w, h); process.exit()
