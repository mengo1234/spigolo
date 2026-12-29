// Braccia, polsi e mani del giocatore mentre compra, accende e fuma: corpo vero montato in Node, partiture intere. Il polso non si piega più di un polso, la mano non scatta, la canna sta alle labbra.
//   node prove/sballo-polsi.mjs [-v]
import { tu } from './giocatore-nodo.mjs'
import * as THREE from 'three'
const { Fumata, partituraFumo, partituraScambio, battuta } = await import('../src/fumata.js'), { Canna } = await import('../src/canna.js'), { VisoMio } = await import('../src/viso-mio.js')
const V = (x, y, z) => new THREE.Vector3(x, y, z), R = 180 / Math.PI, parla = process.argv.includes('-v'); let male = 0; const no = (t) => { if (male++ < 99) console.log('✗', t) }
// quanto un polso va da sé: su e giù (dorso/palmo) e di lato (pollice/mignolo), in gradi; un polso vero arriva a circa 75 e 45
const PIEGA = 70, LATO = 45, SCATTO = 1500, F = new Fumata(), V0 = tu.viso ??= new VisoMio(tu); V0.comincia()
const { posaIdeale } = await import('../src/sciatore.js'), base = () => ({ ...posaIdeale(0), piega: 12, bustoAvanti: 6, uovo: 0 }), caso = () => 0.5, dt = 1 / 60
for (const [nome, P] of [['scambio', partituraScambio()], ['scambio-sinistra', partituraScambio()], ['fuma', partituraFumo({ tiri: 3, caso })]]) {
  F.azzera(); F.comincia(P); const peggio = {}, prima = [null, null], canna = new Canna(); let vicina = Infinity
  while (F.attiva) {
    for (const e of F.passo(dt)) if (e.che === 'nude') tu.dita.nude(!!e.dato)
    if (!F.attiva) break; const l = nome === 'scambio' ? 0.707 : -0.707; F.K.punto = (i) => (i ? V(l * 0.45 + 0.15, 1.19, -0.707 * 0.45) : V(l * 0.44 - 0.14, 1.17, -0.707 * 0.44)) // lui sta a quarantacinque gradi, dall'una o dall'altra parte: come in accosta() e punti()
    ; tu.applica(F.posa(base())); tu.gruppo.updateMatrixWorld(true); V0.passo(dt); F.segui(tu, { canna: canna.gruppo })
    if (F.k < 0.98) { prima[0] = prima[1] = null; continue }
    for (const i of [0, 1]) { const m = tu.dita.pezzi[i].mano, a = tu.atleta.braccia[i], v = a.polso.clone().sub(a.gomito).normalize().applyQuaternion(m.quaternion.clone().invert()), lato = Math.asin(v.y) * R, piega = Math.atan2(v.x, -v.z) * R, B = battuta(P.mani[i], F.t), dove = B.a === B.b || B.u > 0.97 ? B.b : B.u < 0.03 ? B.a : `${B.a}→${B.b}`, w = prima[i] ? m.quaternion.angleTo(prima[i].q) * R / dt : 0, gomito = 180 - a.gomito.clone().sub(a.spalla).angleTo(a.polso.clone().sub(a.gomito)) * R, staccata = a.polso.distanceTo(tu.guanti[i].polso.position); prima[i] = { q: m.quaternion.clone() }
      const c = `${i ? 'destra' : 'sinistra'} ${dove}`, q = (peggio[c] ??= { t: F.t, piega: 0, lato: 0, scatto: 0, gomito: 180, staccata: 0 }); for (const [k, n] of [['piega', piega], ['lato', lato], ['scatto', w], ['staccata', staccata]]) if (Math.abs(n) > Math.abs(q[k])) q[k] = n; q.gomito = Math.min(q.gomito, gomito) }
    if (F.stato.canna === 'labbra') vicina = Math.min(vicina, F.scarto(tu, canna.gruppo))
  }
  for (const [c, q] of Object.entries(peggio)) { const brutto = Math.abs(q.piega) > PIEGA || Math.abs(q.lato) > LATO || q.scatto > SCATTO || q.staccata > 0.03, r = `${nome} ${q.t.toFixed(1)} s · ${c}: piega ${q.piega.toFixed(0)}°, di lato ${q.lato.toFixed(0)}°, gira ${q.scatto.toFixed(0)}°/s, gomito ${q.gomito.toFixed(0)}°, polso staccato ${(q.staccata * 1000).toFixed(0)} mm`; if (brutto) no(r); else if (parla) console.log('  ', r) }
  if (parla) console.log(nome, 'canna-labbra', vicina)
}
console.log(male ? `${male} errori` : 'polsi: tutto bene'); process.exit(male ? 1 : 0)
