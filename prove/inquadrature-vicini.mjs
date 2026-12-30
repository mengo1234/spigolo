// Due a un passo l'uno dall'altro (i Krampus parlano così): di spalla zaino e casco non coprono chi parla, e in due si vede in faccia chi parla anche se si gira. node prove/inquadrature-vicini.mjs
import * as THREE from 'three'
import { inquadra } from '../src/inquadrature.js'
let no = 0; const dico = (si, che) => { if (!si) no++; console.log(si ? '✓' : '✗ NO', che) }
for (const [nome, aspect] of [['orizzontale', 16 / 9], ['in piedi', 9 / 19]]) for (const l of [.9, 1.2, 2, 3]) for (const giro of [0, 1.1, 2.4, 4]) for (const piano of ['spalla', 'due']) for (const muso of piano === 'due' ? [0, 1.6, Math.PI] : [0]) {
  const s = Math.sin(giro), c = Math.cos(giro), F = V3(s * l, 1.62, c * l), T = V3(0, 1.6, 0), g = giro + Math.PI + muso, verso = V3(Math.sin(g), 0, Math.cos(g)), C = { chi: { id: 'vroni' }, x: F.x, z: F.z }
  // il petto dei Krampus arrivava come posto nel mondo e non come direzione: la camera non deve cascarci
  const attori = new Map([['vroni', { chi: C.chi, pronto: true, s: { gruppo: { visible: true } }, occhio: (v) => v.copy(F), fronte: (v) => v.copy(verso), petto: (v) => v.set(900, 1.3, -400) }]]), tu = { occhio: (v) => v.copy(T), fronte: (v) => v.set(s, 0, c), petto: (v) => v.set(s, 0, c) }
  const D = { persone: { vroni: C }, chi: 'vroni', riga: { chi: 'vroni', testo: 'Allora', dura: 9, t: 0 }, cambi: 1 }, R = { t: 0, lato: 1, montaggio: { passo: () => ({ chi: 'vroni', piano, stretto: 0, n: 1 }) } }, cam = new THREE.PerspectiveCamera(34, aspect, .1, 900)
  for (let k = 0; k < 30; k++) inquadra(R, cam, D, { attori }, { altezza: () => 0, urto: () => null, segni: { qui: [] } }, tu, 1 / 60)
  const p = cam.position, a = F.clone().sub(p), b = T.clone().sub(p), angolo = Math.abs(Math.atan2(a.x * b.z - a.z * b.x, a.x * b.x + a.z * b.z)), lontano = Math.hypot(b.x, b.z), largo = Math.asin(Math.min(1, .27 / lontano)) + .11 / Math.hypot(a.x, a.z), q = F.clone().project(cam), visto = -(a.x * verso.x + a.z * verso.z) / Math.hypot(a.x, a.z), t = `${nome} ${piano} a ${l} m, giro ${giro}, muso ${muso.toFixed(1)}`
  if (piano === 'spalla' && !(angolo > largo && Math.abs(q.x) < .85 && Math.abs(q.y) < .9)) dico(false, `${t}: coperto (${angolo.toFixed(2)} rad, ne servono ${largo.toFixed(2)}; nel quadro ${q.x.toFixed(2)} ${q.y.toFixed(2)})`)
  if (piano === 'due' && !(visto > -.1 && Math.abs(q.x) < .95)) dico(false, `${t}: di nuca (${visto.toFixed(2)}, ${q.x.toFixed(2)})`)
}
function V3(x, y, z) { return new THREE.Vector3(x, y, z) }
console.log(no ? 'NON passa' : 'tutto passa'); process.exit(no ? 1 : 0)
