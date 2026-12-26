// I quadri sopra gli sportelli: la cartina e il tabellone degli impianti sono gli stessi della pista, disegnati coi dati veri del gioco;
// accanto le dieci regole dello sciatore e come si usa la tessera. Stanno tutti nella tela delle stampe: una maglia sola in più.
import * as THREE from 'three'
import { tipografia } from './sostanze.js'
import { stampeStazione } from './cartelli.js'
import { SALA } from './biglietteria.js'

const font = (px, peso = 700) => `${peso} ${px}px "Barlow Condensed", "Arial Narrow", sans-serif`
/** Dove stanno, dal bordo sinistro della nicchia: centro, larghezza, altezza del foglio. La cornice la mette biglietteria.js. */
export const QUADRI = [['fis', 0.60, 1.05, 1.5], ['tessera', 1.78, 1.05, 1.5], ['cartina', 3.64, 2.42, 1.5], ['led', 5.92, 1.71, 1.5]], ALTO_QUADRI = 3.17

const FIS = [['Rispetta gli altri', 'Rücksicht nehmen'], ['Controlla la velocità', 'Tempo beherrschen'], ['Chi è a monte sceglie', 'Fahrspur wählen'], ['Sorpassa con spazio', 'Mit Abstand überholen'], ['Guarda prima di partire', 'Vor dem Start schauen'],
  ['Fermati solo ai bordi', 'Am Rand anhalten'], ['A piedi lungo il bordo', 'Am Rand aufsteigen'], ['Segui i segnali', 'Zeichen beachten'], ['Presta soccorso', 'Hilfe leisten'], ['Dai le generalità', 'Ausweispflicht']]
const foglio = (x, w, h, tinta, a, b) => { x.fillStyle = '#f5f6f3'; x.fillRect(0, 0, w, h); x.fillStyle = tinta; x.fillRect(0, 0, w, 66); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = font(36, 800); x.fillText(a, 18, 25, w - 36); x.font = font(21, 600); x.fillText(b, 18, 51, w - 36) }
const fis = () => tipografia().zona('quadroFis', 364, 520, (x, w, h) => {
  foglio(x, w, h, '#1450b4', 'Le 10 regole in pista', 'Die 10 Pistenregeln')
  FIS.forEach(([a, b], k) => { const y = 92 + k * 43.5; if (k % 2) { x.fillStyle = '#e6eaee'; x.fillRect(8, y - 21, w - 16, 43) } x.fillStyle = '#1450b4'; x.beginPath(); x.arc(32, y, 15, 0, 7); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = font(21, 800); x.fillText(k + 1, 32, y + 1); x.textAlign = 'left'; x.fillStyle = '#17212e'; x.font = font(23); x.fillText(a, 58, y - 8, w - 72); x.fillStyle = '#5a6672'; x.font = font(17, 500); x.fillText(b, 58, y + 11, w - 72) })
})
const tessera = () => tipografia().zona('quadroTessera', 364, 520, (x, w, h) => {
  foglio(x, w, h, '#b3282a', 'La tua tessera', 'Dein Skipass')
  const scena = (k, a, b, segno) => { const y = 80 + k * 144; x.fillStyle = '#e3e9ee'; x.beginPath(); x.roundRect(14, y, 130, 130, 10); x.fill(); x.save(); x.translate(79, y + 65); segno(); x.restore(); x.fillStyle = '#b3282a'; x.font = font(44, 800); x.textAlign = 'left'; x.fillText(k + 1, 158, y + 30); x.fillStyle = '#17212e'; x.font = font(25); a.forEach((t, i) => x.fillText(t, 158, y + 60 + i * 23, w - 168)); x.fillStyle = '#5a6672'; x.font = font(18, 500); x.fillText(b, 158, y + 114, w - 168) }
  const carta = (a, b, g) => { x.save(); x.translate(a, b); x.rotate(g); x.fillStyle = '#1450b4'; x.beginPath(); x.roundRect(-30, -19, 60, 38, 5); x.fill(); x.fillStyle = '#fff'; x.fillRect(-23, -10, 26, 5); x.fillRect(-23, -1, 38, 4); x.fillStyle = '#ffc83a'; x.fillRect(12, 6, 11, 8); x.restore() }
  scena(0, ['In tasca a sinistra', 'da sola'], 'In die linke Tasche', () => { x.fillStyle = '#c4392f'; x.beginPath(); x.moveTo(-30, -44); x.lineTo(30, -44); x.lineTo(44, 48); x.lineTo(-44, 48); x.fill(); x.strokeStyle = '#7d1f1a'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, -44); x.lineTo(0, 48); x.stroke(); carta(20, 8, -0.2) })
  scena(1, ['Passa vicino', 'al lettore'], 'Nah am Leser vorbei', () => { x.fillStyle = '#59636e'; x.fillRect(16, -46, 26, 96); x.fillStyle = '#25c05c'; x.beginPath(); x.arc(29, -28, 7, 0, 7); x.fill(); x.strokeStyle = '#1450b4'; x.lineWidth = 4; for (const r of [14, 24, 34]) { x.beginPath(); x.arc(14, 6, r, 2.5, 3.8); x.stroke() } carta(-34, 8, 0.15) })
  scena(2, ['Verde: spingi', 'e scia'], 'Grün: los geht’s', () => { x.fillStyle = '#25a052'; x.beginPath(); x.arc(0, 0, 46, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 12; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(-22, 2); x.lineTo(-6, 20); x.lineTo(24, -16); x.stroke() })
})

let materia
export function montaQuadri(G, c, mondo) {
  const S = stampeStazione((x, z) => mondo.altezza(x, z), mondo.M.piste, mondo.impianti), zone = { fis: fis(), tessera: tessera(), cartina: S.mappa, led: S.led }, a = (SALA.xs + SALA.x1) / 2 - 0.7 - (SALA.x1 - SALA.xs - 2.6) / 2, z = SALA.muro + 0.099, P = [], U = [], N = [], I = []
  for (const [nome, u, w, h] of QUADRI) { const q = zone[nome], b = P.length / 3; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(a + u + i * w / 2, ALTO_QUADRI + j * h / 2, z); N.push(0, 0, 1); U.push(i < 0 ? q.u0 : q.u1, j < 0 ? q.v0 : q.v1) } I.push(b, b + 1, b + 2, b, b + 2, b + 3) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I)
  const m = tipografia().mappa, o = new THREE.Mesh(g, materia ??= new THREE.MeshStandardMaterial({ map: m, roughness: 0.42, emissiveMap: m, emissive: 0xffffff, emissiveIntensity: 0.16 }))
  o.name = 'Quadri della biglietteria'; o.receiveShadow = true; o.position.set(c.x, c.y, c.z); o.rotation.y = c.giro; G.add(o)
}
