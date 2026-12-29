// Gomiti e spalle del giocatore visti da vicino, a strisce di fotogrammi, senza browser: node prove/foto-gomiti.mjs <foglio.png> [secca,uovo,salto,spinta,cammina,corre,parla]
import { Vector3 } from 'three'
import { tu, posaIdeale } from './giocatore-nodo.mjs'
import { maglie, png, quadro, rgb } from './disegna-nodo.mjs'
const { Anima } = await import('../src/anima.js')
const { misura } = await import('../src/comandi.js')
const { BRACCIA: B } = await import('../src/sciatore.js')
const { Pedone } = await import('../src/a-piedi.js')
const { Tuo } = await import('../src/gesti-vivi.js')
const [foglio, quali] = process.argv.slice(2), casi = (quali ?? 'secca,uovo,salto,spinta,cammina,corre,parla').split(','), w = 300, h = 340, n = 8, dt = 1 / 60, no = () => {}, mondo = { altezza: () => 0, normale: () => new Vector3(0, 1, 0) }
const A = rgb('#f08a12'), Bl = rgb('#1c3a5e'), N = rgb('#24272d'), PE = rgb('#d9a583'), R = rgb('#c8202c'), G = rgb('#8a929c'), Y = rgb('#e8b820')
const tinta = (o) => { const a = o.geometry.attributes; if (a.mano) { const t = o.skeleton.bones.map((b) => /head|neck|testa|collo/i.test(b.name)), S = a.skinIndex, P = a.skinWeight; return (i) => { let q = 0; for (let c = 0; c < 4; c++) if (t[S.getComponent(i, c)]) q += P.getComponent(i, c); return q > .5 ? PE : null } } return a.disegno ? Bl : a.tipo ? A : a.strato ? (o.isSkinnedMesh ? R : Y) : a.cuci || a.grana ? N : G }
const F = new Uint8Array(w * n * h * casi.length * 3), W = w * n
const scatta = (r, k, az = 35, dove) => { const a = dove ?? tu.punti.petto.clone(), q = az * Math.PI / 180, Q = quadro(maglie(tu.gruppo, tinta), { da: a.clone().add(new Vector3(Math.sin(q), .22, Math.cos(q)).multiplyScalar(2.1)), a, w, h, pend: 0 }); for (let y = 0; y < h; y++) F.set(Q.subarray(y * w * 3, (y + 1) * w * 3), ((r * h + y) * W + k * w) * 3) }
casi.forEach((caso, r) => { let k = 0
  if (caso === 'cammina' || caso === 'corre') { const d = { attrezzo: 'sci', x: 0, z: 0, rotta: 0 }, scena = { tu, t: 0, fxAp: { zolle: { aggiorna: no }, sp: { lancia: no } }, allarga: no, inquadra: no, molleggia: no, scuoti: no }, p = new Pedone({ altezza: () => 0, urto: () => null, piste: { vicina: () => ({ margine: 12 }) }, gelo: () => 0 }, { d }); p.scendi()
    for (let f = 0; k < n; f++) { scena.t = f * dt; p.passo({ passo: { x: 0, y: caso === 'corre' ? 1 : .7, corri: caso === 'corre' } }, dt); p.disegna(scena, dt); if (f >= 90 && f % 6 === 0) scatta(r, k++, 120, new Vector3(d.x, 1.2, d.z)) } return }
  if (caso === 'parla') { const g = new Tuo('milo', false); for (let f = 0; k < n; f++) { const p = g.posa({ ...posaIdeale(0), braccia: B }, 1, dt, { detto: 'Ma sei fuori di testa? Io da lì non ci passo!', voce: .5 }); p.tempo = f * dt; tu.applica(p); tu.colloca(0, 0, mondo, 0); if (f > 60 && f % 30 === 0) scatta(r, k++, 160) } return }
  const a = new Anima(), d = { v: caso === 'spinta' ? 3 : 12, vy: 0, spigolo: 0, attrezzo: 'sci', gradi: 15, raccolto: 0, y: 0, x: 0, s: 0, racchette: { forza: 0, moto: 0, rema: 0, passi: 0, ritmo: 0 } }; let lx = 0; a.gioco = true
  for (let f = 0; k < n; f++) { const t = f * dt; lx += ((caso === 'secca' ? (Math.sin(t * 2) > 0 ? 1 : -1) : 0) - lx) * (1 - Math.exp(-dt * 9)); const m = misura({ x: lx, y: caso === 'uovo' ? 1 : 0 }, d, { t }); d.spigolo += (m.gambe * 1.5 - d.spigolo) * .1; if (caso === 'uovo') d.raccolto = Math.min(1, Math.max(0, t - 1.2))
    if (caso === 'spinta') { const S = d.racchette, u = (t / .9) % 1; if (u < S.rema) { S.passi++; S.forza = 0 } if (u > .24 && S.rema <= .24) S.forza = 1; S.forza *= Math.exp(-dt * 5); S.rema = Math.max(1e-4, u) }
    if (caso === 'salto') { const q = t % 2, y = q > .8 ? q - .8 : 0; d.aria = y; d.y = y ? 4.9 * y * (1.2 - y) : 0; d.vy = y ? 5.9 - 9.8 * y : 0; d.terreno = () => 0 }
    tu.applica({ ...a.passo({ leva: true, spigolo: d.spigolo, piega: (m.piegaS + m.piegaD) / 2, angolazione: m.angolazione, bustoAvanti: m.bustoAvanti, giroSpalle: 0, avanti: 0, base: 1, braccia: B }, d, dt), rotta: 0 }); tu.colloca(0, 0, mondo, 0); if (f >= 84 && f % (caso === 'salto' ? 12 : 9) === 0) scatta(r, k++, caso === 'spinta' ? 70 : 150) }
})
png(foglio, F, W, h * casi.length); process.exit(0)
