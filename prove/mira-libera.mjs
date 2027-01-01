// La mira libera: il colpo va al centro dello schermo, su ogni pendenza, e nessuno sposta lo sguardo al posto tuo. node prove/mira-libera.mjs
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import './giocatore-nodo.mjs'
globalThis.innerWidth = 1280; globalThis.innerHeight = 720; Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null, setItem() {} }, configurable: true })
const { mondo } = await import('./a-terra-nodo.mjs'), { Armi, ARMI } = await import('../src/armi.js'), { Group } = await import('three'), no = () => {}, GR = 57.3
const fuori = (pos, mira, q) => mira.clone().sub(pos).normalize().angleTo(q.clone().sub(pos).normalize()) * GR
let peggio = 0
for (const id of ['pistola', 'caccia', 'pompa', 'mitraglietta']) for (const pend of [-.6, -.3, 0, .3, .6]) for (const lato of [0, .4]) { // a piedi
  const { a, d, ped, giro, scena } = mondo(id, pend, lato), pos = new Vector3(), mira = new Vector3(); await a.gruppo.userData.pronto; Object.assign(scena, { pos: new Vector3(), mira: new Vector3(), c: { near: .2, updateProjectionMatrix: no } })
  d.regia = (p, m) => { p.set(0, 3, 4); m.set(0, 1, -4); a.regia(d, p, m); pos.copy(p); mira.copy(m) }; giro(.4); a.comando({ che: 'mira', giu: true, dx: 0, dy: 0, gx: 0, gy: 0, svelta: true }); giro(1)
  for (const [gx, gy] of [[0, 0], [.6, .15], [-1.4, -.2], [.3, .1]]) { ped.yaw += gx; a.comando({ che: 'mira', giu: true, dx: 0, dy: 0, gx, gy, svelta: true }); const su = a.punta.G.su; giro(.5); assert(Math.abs(a.punta.G.su - su - gy) < 1e-6 && Math.abs(a.punta.G.yaw - ped.yaw) < 1e-9, 'lo sguardo si muove solo di quanto lo muovi'); if (a.mirato?.tipo === 'neve') { const q = new Vector3(a.mirato.x, a.mirato.y, a.mirato.z), l = q.distanceTo(pos), g = fuori(pos, mira, q); if (l > 4) { peggio = Math.max(peggio, g); assert(g < 1.2, `${id} pendio ${pend}/${lato}: ${g.toFixed(2)}° dal centro a ${l.toFixed(0)} m`) } } }
  a.gruppo.removeFromParent()
}
console.log('ok  a piedi, 40 pendii: il colpo arriva al centro dello schermo, al peggio', peggio.toFixed(2) + '°')
// un bersaglio accanto al mirino non attira la canna; sotto il mirino viene preso, anche in salita e in discesa e di sbieco
for (const pend of [-.5, -.25, 0, .25, .5]) for (const dist of [8, 25, 55]) {
  const { a, d, S, ped, giro, scena, suolo } = mondo('caccia', pend), pos = new Vector3(), mira = new Vector3(); await a.gruppo.userData.pronto; Object.assign(scena, { pos: new Vector3(), mira: new Vector3(), c: { near: .2, updateProjectionMatrix: no } }); d.regia = (p, m) => { p.set(0, 3, 4); m.set(0, 1, -4); a.regia(d, p, m); pos.copy(p); mira.copy(m) }
  const q = { vivo: true, g: { visible: true }, x: 0, z: -dist, y: suolo.altezza(0, -dist), yaw: 0, giu: 0, ruolo: 'scia' }; S.gente.lista.push(q); giro(.3); a.comando({ che: 'mira', giu: true, dx: 0, dy: 0, gx: 0, gy: 0, svelta: true }); giro(.6)
  const punta = (x, y, z) => { for (let k = 0; k < 40; k++) { const w = new Vector3(x, y, z).sub(pos).normalize(), s = a.punta.verso, gx = Math.atan2(w.x, -w.z) - Math.atan2(s.x, -s.z), gy = Math.asin(w.y) - Math.asin(s.y); ped.yaw += gx; a.comando({ che: 'mira', giu: true, dx: 0, dy: 0, gx, gy, svelta: true }); giro(1 / 60) } giro(.2) }
  punta(q.x, q.y + 1.2, q.z); assert(a.mirato?.tipo === 'gente' && a.mirato.chi === q, `pendio ${pend}, ${dist} m: puntato in pieno si prende (${a.mirato?.tipo})`)
  punta(q.x + 1.1, q.y + 1.2, q.z); const v = a.punta.verso.clone(); giro(.5); assert(a.mirato?.tipo !== 'gente', 'accanto non si prende'); assert(v.angleTo(a.punta.verso) < 1e-6, 'nessuno tira la mira verso il bersaglio'); a.gruppo.removeFromParent()
}
{ // un bambino fra la canna e il punto: niente colpo
  const { a, S, ped, giro, scena } = mondo('caccia', 0); await a.gruppo.userData.pronto; Object.assign(scena, { pos: new Vector3(), mira: new Vector3(), c: { near: .2, updateProjectionMatrix: no } }); let spari = 0; a.spara = () => spari++; S.gente.lista.push({ vivo: true, bimbo: true, g: { visible: true }, x: 0, z: -4, y: 0, giu: 0 }); giro(.3)
  for (const x of [0, .3, -.3]) { ped.yaw = x * .2; a.comando({ che: 'mira', giu: true, dx: 0, dy: 0, gx: 0, gy: 0, svelta: true }); giro(.6); a.comando({ che: 'spara', giu: true }); giro(.4); a.comando({ che: 'spara', giu: false }) } assert(!spari && a.mirato.fermo, 'bambino davanti: non si spara'); a.gruppo.removeFromParent() }
console.log('ok  bambino davanti alla canna: il colpo non parte')
console.log('ok  da 8 a 55 metri, in salita e in discesa: chi sta sotto il mirino si prende, chi sta accanto no')
{ // sugli sci: si curva e la mira resta ferma nel mondo; sulle gobbe pure
  const suolo = { altezza: (x, z) => .3 * z + .35 * Math.sin(z * .9), foreste: new Map(), min: [0, 0], urto: () => null }, d = { attrezzo: 'sci', x: 0, z: 0, s: 0, v: 9, rotta: 0, spigolo: 0, giro: 0 }, S = { d, gente: { lista: [] } }, scena = { tu: { gruppo: new Group() } }, a = new Armi({ mondo: suolo, suoni: { sparo: no, momento: no } }); a.crea(new Group()); a.mirino.metti = a.mirino.passo = no; a.dai('mitraglietta'); await a.gruppo.userData.pronto; const dt = 1 / 60
  const passo = (r = 0) => { d.rotta += r * dt; d.x += Math.sin(d.rotta) * d.v * dt; d.z -= Math.cos(d.rotta) * d.v * dt; d.y = suolo.altezza(d.x, d.z); a.passo(S, dt, scena, null) }; for (let k = 0; k < 30; k++) passo(); a.comando({ che: 'mira', giu: true, dx: 0, dy: 0, gx: 0, gy: 0, svelta: true }); for (let k = 0; k < 90; k++) passo()
  const v = a.punta.verso.clone(); let max = 0, scatto = 0, era = v.clone(); for (let k = 0; k < 240; k++) { passo(Math.sin(k / 40) * .65); const s = a.punta.verso; max = Math.max(max, Math.abs(Math.atan2(s.x, -s.z) - Math.atan2(v.x, -v.z)) * GR); scatto = Math.max(scatto, s.angleTo(era) * GR); era = s.clone() }
  assert(max < .5, `curvando la mira gira di ${max.toFixed(1)}°`); assert(scatto < .25, `sulle gobbe salta di ${scatto.toFixed(2)}° a fotogramma`); console.log('ok  sugli sci in curva e sulle gobbe la mira resta ferma:', max.toFixed(2) + '°,', scatto.toFixed(2) + '° al fotogramma')
}
console.log('Mira libera: tutto a posto'); process.exit(0)
