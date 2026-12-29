// La gente del paese e dei sentieri sul mondo vero, senza browser e senza grafica: la usa gente-viva.mjs (paese, sentieri). Strade, traffico, biglietteria e copioni sono quelli del gioco.
import * as THREE from 'three'
import { K, monta, orologio, semina, usa, avanza } from './banco-festa.mjs'
const { mondoVero } = await import(new URL('./mondo-vero.mjs', process.env.SRC ? new URL('../prove/', 'file://' + process.env.SRC.replace(/\/?$/, '/')) : import.meta.url))
const { Paese, tracciati } = await usa('paese.js'), { Traffico } = await usa('traffico.js'), { GentePaese } = await usa('gente-paese.js'), { GenteSentieri } = await usa('gente-sentieri.js'), { qualita } = await usa('qualita.js')
void K; void Paese; let mondo
/** quale: paese | sentieri. Chi gioca sta fermo in un punto da cui si vede la gente. */
export async function gente(quale) {
  semina(11); mondo ??= await mondoVero(); mondo.scena ??= new THREE.Scene(); qualita.ora.paese = 34; qualita.ora.sentieri = 20
  const m = monta(), N = mondo.persone = m.P; let G, X, Z, passa, t = 0
  if (quale === 'paese') {
    const vie = tracciati().map(({ p, largo }) => ({ p, largo, y: p.map(([x, z]) => mondo.altezza(x, z)), ok: p.map(() => true) })), macchine = { urto: () => null, muovi() {}, nuova: (s, come) => ({ modello: { largo: 1.8, lungo: 4.4 }, moto: [0, 0, 0, 0], m: new THREE.Matrix4(), ...come }), aggiungi() {} }
    const paese = { mondo, vieStese: vie, parchi: [], spiazzi: [[262, -1350, 90, 30, 0]], macchine, traffico: new Traffico(vie, (x, z, y) => y) }
    G = new GentePaese(paese); [X, Z] = [262, -1338]; passa = (t) => { const L = G.passa(t, X, Z); try { paese.traffico.muovi(t, X, Z, macchine, 'ultra', L) } catch (e) { if (!paese.rotto) console.log('[traffico]', e.message, e.stack.split('\n')[1]); paese.rotto = true } }
  } else {
    const casa = mondo.case.find((c) => c.n.includes('Kalcher')); mondo.costruisciCasa(casa); GenteSentieri.prototype.pestato = function * () {}; mondo.sciatori = { lista: [] }
    G = new GenteSentieri({ mondo }); [X, Z] = [casa.p[0] + 25, casa.p[1] + 25]; passa = (t) => G.passa(t, X, Z)
  }
  for (let i = 0; i < 2e5 && !G.gruppo; i++) passa(t += 1 / 60)
  if (!G.gruppo) throw new Error('la gente non nasce: ' + quale)
  const g = G.gruppo; g.calma = 1e3; for (const p of g.gente) p.m.attende = false
  const cam = new THREE.PerspectiveCamera(75, 16 / 9, .1, 900), y = mondo.altezza(X, Z), eroe = new THREE.Vector3(X, y, Z); cam.position.set(X, y + 1.7, Z); cam.lookAt(X, y + 1, Z - 20); cam.updateMatrixWorld(true); cam.matrixAutoUpdate = false; for (const k of [8, 9, 10]) cam.matrixWorld.elements[k] = 0 // nessuno è alle spalle: tutti si muovono a ogni quadro
  return { G, g, P: N, passo(dt) { avanza(dt); passa(t += dt); N.passo(dt, cam, eroe) } }
}
void orologio
