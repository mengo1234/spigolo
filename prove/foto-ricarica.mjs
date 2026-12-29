// Le armi in mano, a strisce, da due lati, senza browser: node prove/foto-ricarica.mjs <foglio.png> <arma> [piedi|sci|tavola] [ricarica|mezza|colpo|cambio] [vicino]
// Disegna in Node maglie e posa vere del gioco; luce e colori sono semplici. Due righe: da davanti a destra, da davanti a sinistra.
import { Vector3, Group } from 'three'
import { tu, posaIdeale } from './giocatore-nodo.mjs'
import { maglie, png, quadro, rgb } from './disegna-nodo.mjs'
const { Armi, ARMI } = await import('../src/armi.js'), { modello } = await import('../src/armi-modelli.js'), { Anima } = await import('../src/anima.js'), { misura } = await import('../src/comandi.js'), { BRACCIA: B } = await import('../src/sciatore.js'), { Pedone } = await import('../src/a-piedi.js')
const [foglio, id = 'pompa', modo = 'piedi', cosa = 'ricarica', vicino] = process.argv.slice(2), dt = 1 / 60, no = () => {}, w = 330, h = 330, n = +(process.env.N ?? 9)
const mondo = { altezza: () => 0, normale: () => new Vector3(0, 1, 0) }
const A = rgb('#f08a12'), Bl = rgb('#1c3a5e'), N = rgb('#24272d'), PE = rgb('#d9a583'), R = rgb('#c8202c'), G = rgb('#8a929c'), Y = rgb('#e8b820'), C = { noce: '#7a4a26', betulla: '#c39a63', ottone: '#d1a03a', rosso: '#d02020', acciaio: '#c3c9cf', argento: '#c9c5b8', vernice: '#1596a8', giallo: '#f5b51c', bianco_v: '#e9edf0', neve: '#f5f9ff', cuoio: '#6b3c1c' }
const dArma = (o) => { for (let q = o; q; q = q.parent) if (q.userData.arma) return true; return false }
const chiaro = (c) => c && Array.from(c, (q) => Math.min(1.6, (q + .05) * 1.9)), tinta = (o) => { const c = tinta0(o); return typeof c === 'function' ? (i) => chiaro(c(i)) : chiaro(c) }, tinta0 = (o) => { if (dArma(o)) { const c = o.material.color; return rgb(C[o.name] ?? (o.name ? '#3b4048' : '#' + c.getHexString())) } const a = o.geometry.attributes; if (a.mano) { const t = o.skeleton.bones.map((b) => /head|neck|testa|collo/i.test(b.name)), S = a.skinIndex, P = a.skinWeight; return (i) => { let q = 0; for (let c = 0; c < 4; c++) if (t[S.getComponent(i, c)]) q += P.getComponent(i, c); return q > .5 ? PE : null } } return a.disegno ? Bl : a.tipo ? A : a.strato ? (o.isSkinnedMesh ? R : Y) : a.cuci || a.grana ? N : G }
const S = { d: { attrezzo: modo === 'tavola' ? 'tavola' : 'sci', x: 0, z: 0, y: 0, s: 0, v: modo === 'piedi' ? 0 : 11, vy: 0, rotta: 0, spigolo: 0, gradi: 15, raccolto: 0, racchette: { forza: 0, moto: 0, rema: 0, passi: 0, ritmo: 0 } } }, d = S.d
const armi = new Armi({ altezza: () => 0, foreste: new Map(), min: [0, 0], urto: () => null }); Object.assign(armi, { M: { altezza: () => 0, foreste: new Map(), min: [0, 0], urto: () => null }, raggio: () => ({ tipo: null, x: 0, y: 1, z: -50, t: 50 }), scena: new Group(), suoni: { sparo: no, neve: no, momento: (a, m) => detti.push(m), cade: (q) => detti.push('terra:' + q) } }); const detti = []
armi.mirino = { visible: false, position: new Vector3(), metti: no, passo: no, preso: no }; armi.spara = function (S, sc, o, v, A) { this.arma.dentro = Math.min(this.arma.dentro, this.arma.colpi) - 1; this.arma.colpi--; this.attesa = A.cadenza; this.tirato = .13; this.rinculoV += 15 * A.calcio; this.spintaV += 5.5 * A.calcio; const c = K(id); if (c) this.maneggio.parte(c, id, this.gruppo) }
const { ciclo: K } = await import('../src/ricarica-armi.js'); armi.espelli = no; armi.effetti = no; armi.cade = (q) => detti.push('cade:' + q); armi.bersagli = no; armi.aiuta = no; armi.scuote = no
if (!ARMI[id].provvisoria) { const g = armi.modello(id); await g.userData.pronto; await null }
if (cosa === 'cambio') { const g = modello('caccia'); await g.userData.pronto; armi.modelli.caccia = g; armi.dai('caccia') }
armi.dai(id); for (const k in armi.modelli) armi.modelli[k].userData.arma = true
const cosaMia = armi.maneggio.cosa.bind(armi.maneggio); armi.maneggio.cosa = (g) => { const o = cosaMia(g); o.userData.arma = true; return o }
const righe = [[150, .12], [215, .12]], F = new Uint8Array(w * n * h * 2 * 3), W = w * n
const scatta = (k) => righe.forEach(([az, su], r) => { const a = tu.punti.petto.clone(); tu.gruppo.updateMatrixWorld(true); a.y += vicino ? -.05 : -.02; const q = az * Math.PI / 180, l = vicino ? 1.35 : 2.2, da = a.clone().add(new Vector3(Math.sin(q), su, Math.cos(q)).multiplyScalar(l)), Q = quadro(maglie(tu.gruppo, tinta), { da, a, w, h, pend: 0 }); for (let y = 0; y < h; y++) F.set(Q.subarray(y * w * 3, (y + 1) * w * 3), ((r * h + y) * W + k * w) * 3) })
const scena = { tu, t: 0, fxAp: { zolle: { aggiorna: no }, sp: { lancia: no } }, allarga: no, inquadra: no, molleggia: no, scuoti: no }, a = new Anima(); a.gioco = true; let ped, tav; if (modo === 'tavola') { const { Posa } = await import('../src/tavola-posa.js'); tav = new Posa(tu); if (process.env.GOOFY) d.guardia = 'goofy' }
if (modo === 'piedi') { ped = new Pedone({ altezza: () => 0, urto: () => null, piste: { vicina: () => ({ margine: 12 }) }, gelo: () => 0 }, { d }); ped.scendi() }
const vesti = (p) => { armi.vesti(p); return p }
let lx = 0, k = 0, via = null, dura = 2; const quando = []
for (let f = 0; f < 60 * 14 && k < n; f++) { const t = f * dt; scena.t = t
  if (f === 60) { if (cosa === 'ricarica') { armi.arma.dentro = 0; armi.arma.colpi = ARMI[id].colpi - ARMI[id].dentro } if (cosa === 'mezza') { armi.arma.dentro = Math.max(1, Math.floor(ARMI[id].dentro / 2)); armi.carica() } if (cosa === 'colpo') armi.comando({ che: 'mira', giu: true, dx: 0, dy: 0 }); if (cosa === 'cambio') armi.equipaggia(armi.zaino[0]) }
  if (cosa === 'colpo' && f === 130) armi.comando({ che: 'spara', giu: true }); if (cosa === 'colpo' && f === 132) armi.comando({ che: 'spara', giu: false })
  armi.passo(S, dt, scena, null)
  if (via === null && ((cosa === 'ricarica' || cosa === 'mezza') ? armi.ric : f === (cosa === 'colpo' ? 126 : 60))) { via = f; dura = armi.ric ? armi.ric.S.durata + .75 : cosa === 'colpo' ? .9 : 1.5 }
  if (ped) { ped.passo({ passo: { x: 0, y: process.env.CAMMINA ? .7 : 0 } }, dt); d.vesti ??= vesti; ped.disegna(scena, dt) }
  else if (tav) { d.spigolo = Math.sin(t * 1.6) * 28; const p = vesti({ ...posaIdeale(d.spigolo), braccia: B, tempo: t }); tav.applica(p, d, dt); tu.colloca(0, 0, mondo, 0); tu.gruppo.rotation.y = 0 }
  else { lx += ((Math.sin(t * 2) > 0 ? 1 : -1) * .8 - lx) * (1 - Math.exp(-dt * 6)); const m = misura({ x: lx, y: 0 }, d, { t }); d.spigolo += (m.gambe * 1.4 - d.spigolo) * .1; tu.applica({ ...vesti(a.passo({ leva: true, spigolo: d.spigolo, piega: (m.piegaS + m.piegaD) / 2, angolazione: m.angolazione, bustoAvanti: m.bustoAvanti, giroSpalle: 0, avanti: 0, base: 1, braccia: B }, d, dt)), rotta: 0 }); tu.colloca(0, 0, mondo, 0) }
  if (via !== null && f >= via + 60 * (+(process.env.DA ?? 0) + (+(process.env.A ?? dura) - +(process.env.DA ?? 0)) * k / (n - 1))) { quando.push(((f - via) * dt).toFixed(2) + (armi.ric ? ':' + (armi.maneggio.S.momenti.findLast((x) => x.t <= armi.maneggio.t)?.nome ?? '') : '')); scatta(k++) }
}
console.log(id, modo, cosa, quando.join('  ')); console.log('  momenti', detti.join(' '), '· dentro', armi.arma?.dentro, 'di', armi.arma?.colpi); png(foglio, F, W, h * 2); process.exit(0)
