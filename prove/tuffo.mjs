// Il tuffo dall'alto, in Node: quando parte, quanto si va forte, quanto sono morbidi i passaggi, come si atterra. Fisica vera, sci e tavola, 30 e 60 fotogrammi.
process.on('unhandledRejection', (e) => { if (!/BASE_URL/.test(e?.message)) throw e }) // gli atleti si caricano solo nel browser
import assert from 'node:assert/strict'
import { DiscesaLibera } from '../src/libero.js'
import { misura } from '../src/comandi.js'
import { posaTuffo, assetto, inquadraTuffo, infilato, vediChiCade, TUFFO } from '../src/tuffo.js'
import * as THREE from 'three'

/** Un prato in cima, un precipizio di `alto` metri, sotto un pendio dolce. */
function mondo(alto, fresca = 0) {
  const altezza = (x, z) => (z > 0 ? alto + z * 0.25 : z > -4 ? alto + (alto * z) / 4 : (z + 4) * 0.3)
  return { altezza, fresca, min: [-3000, -6000], max: [3000, 900], urto: () => null, gelo: () => 0, piste: { vicina: (x, z, o = {}) => Object.assign(o, { margine: fresca ? -20 : 5, tx: 0, tz: -1, lat: 0, w: 60 }) } }
}
function cade({ alto = 200, attrezzo = 'sci', dt = 1 / 60, leva = () => [0, 0], fresca = 0, v = 11, max = 30 } = {}) {
  const M = mondo(alto, fresca), d = new DiscesaLibera(M); d.metti(0, 6, 0); d.trattieni = false; d.attrezzo = attrezzo; d.guardia = 'regular'; d.v = v; d.cade = true; d.immune = 0; d.aiuto = 0
  const F = [], E = []; let terra = null
  for (let t = 0; t < max; t += dt) {
    const T = d.tuffo, a = d.aria, [x, y] = leva(T, d), m = misura({ x: a ? x : 0, y: a ? y : 0 }, d, { t: t * 1000, carica: 0 })
    const vy = d.vy; d.passo(m, dt); for (const e of d.eventi.splice(0)) E.push(e.tipo)
    if (d.aria) F.push({ t, aria: d.aria, vy: d.vy, a: (d.vy - vy) / dt, x: d.x, v: d.v, rotta: d.rotta, h: d.y - M.altezza(d.x, d.z), T: d.tuffo && { ...d.tuffo }, ass: d.tuffo ? assetto(d.tuffo) : 0 })
    else if (a > 0.5) { terra = { vy, caduta: d.caduta && { ...d.caduta }, tuffo: d.tuffo, forza: d.caduta?.B?.forza }; break }
  }
  return { F, E, terra, d }
}
let massimo = 0 // secondi per rialzarsi dopo un arrivo di testa: la durata cambia da caduta a caduta
const giu = (r) => -r.F.findLast((f) => f.h > 60).vy, dico = (...a) => console.log('·', ...a)

for (const attrezzo of ['sci', 'tavola']) for (const dt of [1 / 60, 1 / 30]) {
  const dove = `${attrezzo} a ${Math.round(1 / dt)}`
  // i salti di sempre non cambiano
  for (const alto of [2, 5, 9, 13]) { const r = cade({ alto, attrezzo, dt }); assert(!r.E.includes('tuffo'), `${dove}: un salto di ${alto} m non è un tuffo`); for (const f of r.F) assert(Math.abs(f.a + 9.81) < 0.02, `${dove}: nei salti normali si cade come prima`) }
  { // lungo una parete di 60 gradi la neve resta a pochi metri, ma si precipita: è un tuffo
    const k = Math.tan(60 * Math.PI / 180), M = { ...mondo(0), altezza: (x, z) => (z > 0 ? 0 : z > -90 ? z * k : -90 * k + (z + 90) * 0.4) }, d = new DiscesaLibera(M); d.metti(0, 4, 0); Object.assign(d, { trattieni: false, attrezzo, guardia: 'regular', v: 15, cade: true }); let da = 0
    for (let t = 0; t < 8 && !da; t += dt) { d.passo(misura({ x: 0, y: 0 }, d, { t: t * 1000, carica: 0 }), dt); if (d.tuffo) da = d.aria } assert(da > 1.2 && da < 1.9, `${dove}: lungo una parete il tuffo parte (${da})`)
  }
  // salti grandi veri: da un dente in piano, con tutta la spinta, su un pendio di 20 e 25 gradi
  for (const [v, gradi] of [[12, 20], [16, 20], [16, 25]]) {
    const k = Math.tan(gradi * Math.PI / 180), M = { ...mondo(0), altezza: (x, z) => (z > 0 ? 0 : z * k) }, d = new DiscesaLibera(M); d.metti(0, 4, 0); Object.assign(d, { trattieni: false, attrezzo, guardia: 'regular', v, cade: true }); let alto = 0, aria = 0
    for (let t = 0; t < 6; t += dt) { if (!d.aria && !aria && d.z < 0.6) d.spinta = 6.4; d.passo(misura({ x: 0, y: d.aria ? 1 : 0 }, d, { t: t * 1000, carica: 0 }), dt); if (d.aria) { aria = Math.max(aria, d.aria); alto = Math.max(alto, d.y - M.altezza(d.x, d.z)) } else if (aria > 0.5) break; assert(!d.tuffo, `${dove}: un salto grande (${v} m/s, ${gradi}°, ${aria.toFixed(1)} s, ${alto.toFixed(0)} m) non è un tuffo`) }
    if (dt < 0.02) dico(dove, `salto grande a ${v} m/s su ${gradi}°:`, aria.toFixed(1), 's in aria,', alto.toFixed(1), 'm sopra la neve, nessun tuffo')
  }
  const calmo = cade({ alto: 420, attrezzo, dt }), testa = cade({ alto: 420, attrezzo, dt, leva: () => [0, 1] }), aperto = cade({ alto: 420, attrezzo, dt, leva: () => [0, -1] })
  for (const r of [calmo, testa, aperto]) { assert(r.E.includes('tuffo') && r.terra, `${dove}: dal precipizio si va in tuffo e si arriva`); const f = r.F.find((q) => q.T); assert(f.aria >= TUFFO.aria && f.h >= TUFFO.sotto - 2, `${dove}: parte tardi e alto`) }
  const [c, t, a] = [calmo, testa, aperto].map(giu); dico(dove, 'a 60 m dalla neve: pancia', c.toFixed(1), 'testa', t.toFixed(1), 'aperto', a.toFixed(1), 'm/s')
  assert(c > 29 && c < 36 && t > 50 && t < 63 && a > 21 && a < 28, `${dove}: velocità fuori misura`)
  // passaggi morbidi: né il corpo né la velocità scattano, anche cambiando idea di colpo
  const cambi = cade({ alto: 420, attrezzo, dt, leva: (T) => (!T ? [0, 0] : [Math.sin(T.t * 1.1) > 0 ? 1 : -1, Math.floor(T.t / 1.6) % 2 ? -1 : 1]) }); let giro = 0, strappo = 0, acc = 0
  for (let i = 2; i < cambi.F.length; i++) { const [p, q, s] = cambi.F.slice(i - 2, i + 1); giro = Math.max(giro, Math.abs(s.ass - q.ass) / dt); acc = Math.max(acc, Math.abs(s.ass - 2 * q.ass + p.ass) / dt / dt); strappo = Math.max(strappo, Math.abs(s.a - q.a) / dt) }
  dico(dove, 'cambi di colpo: il corpo gira al massimo', giro.toFixed(0), '°/s,', acc.toFixed(0), '°/s², strappo', strappo.toFixed(0), 'm/s³'); assert(giro < 250 && acc < 2600 && strappo < 90, `${dove}: passaggi bruschi`)
  // di lato
  const [d, s] = [1, -1].map((k) => cade({ alto: 420, attrezzo, dt, leva: () => [k, 0] }).F.at(-1)); assert(d.x > 25 && s.x < -25 && Math.abs(d.x + s.x) < 2, `${dove}: destra e sinistra spostano uguale (${d.x.toFixed(1)}, ${s.x.toFixed(1)})`)
  // atterraggio
  assert(testa.terra.caduta?.causa === 'atterraggio' && testa.terra.caduta.grave > 0.9, `${dove}: di testa va male`)
  const ultimo = calmo.F.at(-1); assert(ultimo.T.piedi > 0.8 && Math.abs(ultimo.ass) < 16, `${dove}: a pancia, prima della neve tornano sotto le gambe (${ultimo.T.piedi.toFixed(2)}, ${ultimo.ass.toFixed(0)}°)`)
  const lascia = cade({ alto: 420, attrezzo, dt, leva: (T) => [0, T && T.manca > 2.2 ? 1 : 0] }); assert(lascia.F.at(-1).T.piedi > 0.6, `${dove}: chi lascia in tempo si raddrizza`)
  const fonda = cade({ alto: 420, attrezzo, dt, fresca: 1, leva: () => [0, 1] }); assert(fonda.terra.caduta && fonda.terra.caduta.grave > 0.75 && fonda.terra.caduta.grave <= testa.terra.caduta.grave, `${dove}: la neve fonda attutisce poco`)
  dico(dove, 'da 420 m: a pancia', calmo.terra.caduta ? 'cade, forza ' + calmo.terra.forza?.toFixed(2) : 'in piedi', '· di testa forza', testa.terra.forza?.toFixed(2), '· di testa nella fonda', fonda.terra.forza?.toFixed(2))
  // la caduta si riprende: dopo, il tuffo non resta appeso
  const q = cade({ alto: 60, attrezzo, dt, leva: () => [0, 1] }).d; let dopo = 0; while ((q.caduta || q.aria || q.tuffo) && dopo < 25) { q.passo(null, dt); dopo += dt } assert(dopo < 25 && !q.tuffo, `${dove}: dopo si torna a sciare`); massimo = Math.max(massimo, dopo)
}
// i campi che legge il parapendio, e un mezzo che si apre in aria chiude il tuffo
{
  const M = mondo(420), d = new DiscesaLibera(M); d.metti(0, 6, 0); Object.assign(d, { trattieni: false, attrezzo: 'sci', v: 11, cade: true }); const visti = new Set(); let t = 0
  for (; t < 6; t += 1 / 60) { d.passo(misura({ x: 0, y: d.aria > 3.5 ? -1 : d.aria > 1.8 ? 1 : 0 }, d, { t: t * 1000, carica: 0 }), 1 / 60); const T = d.tuffo; if (!T) continue; visti.add(T.stato); assert(T.manca > 0 && T.velocita > 0 && T.assetto <= 0 && T.assetto > -181) }
  assert.deepEqual([...visti], ['pancia', 'testa', 'pancia', 'aperto'].filter((q, i, a) => a.indexOf(q) === i)); d.mezzo = {}; d.passo(null, 1 / 60); assert.equal(d.tuffo, null)
}
// la posa: niente salti fra un fotogramma e l'altro, numeri sempre buoni
{
  const r = cade({ alto: 420, leva: (T) => (T ? [Math.sin(T.t * 2), Math.sin(T.t)] : [0, 0]) }), p0 = { piega: 40, bustoAvanti: 20, base: 1, braccia: { sopraS: [-0.5, -0.8, 0.3], sottoS: [-0.3, 0, 0.95], sopraD: [0.5, -0.8, 0.3], sottoD: [0.3, 0, 0.95] } }; let prima = null, max = 0; for (const n in p0.braccia) p0.braccia[n] = p0.braccia[n].map((v, i, a) => v / Math.hypot(...a))
  for (const f of r.F) { if (!f.T) continue; const p = posaTuffo({ ...p0, tempo: f.t }, { tuffo: f.T, vy: f.vy }); for (const n in p.braccia) { assert(Math.abs(Math.hypot(...p.braccia[n]) - 1) < 1e-6); if (prima) max = Math.max(max, Math.hypot(...p.braccia[n].map((v, i) => v - prima.braccia[n][i])) * 60) } prima = p }
  dico('le braccia si muovono al massimo di', max.toFixed(1), 'lunghezze al secondo'); assert(max < 9)
  // vita: di testa nessun fotogramma resta uguale al precedente per mezzo secondo, e due tuffi non sono mai uguali
  const di = () => { const r = cade({ alto: 420, leva: () => [0, 1] }), P = []; r.F.forEach((f, i) => { if (f.T?.testa > 0.95 && f.T.piedi < 0.05) { const p = posaTuffo({ ...p0, tempo: f.t }, { tuffo: f.T, vy: f.vy }); P.push([...Object.values(p.braccia).flat(), p.piega / 40, p.giroSpalle / 40, p.testaG / 40, p.testaS / 40]) } }); return P }
  const lontani = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])), uno = di(), due = di(); let fermo = 0, peggio = 9, diversi = 0, sci = 0
  for (let i = 30; i < uno.length; i++) { let m = 0; for (let j = i - 30; j < i; j++) m = Math.max(m, lontani(uno[i], uno[j])); peggio = Math.min(peggio, m); if (lontani(uno[i], uno[i - 1]) < 1e-4) fermo++ }
  for (const altro of [due, di(), di()]) { const n = Math.min(uno.length, altro.length); let s = 0; for (let i = 0; i < n; i++) s += lontani(uno[i], altro[i]) / n; diversi = Math.max(diversi, s) } // la sorte ogni tanto ne dà due simili: conta il più diverso di tre
  dico('di testa, in mezzo secondo la posa cambia almeno di', peggio.toFixed(2), '· fra due tuffi', diversi.toFixed(2)); assert(uno.length > 60 && !fermo && peggio > 0.05 && diversi > 0.15, 'di testa sembra una statua')
  // la camera: continua anche lei. A pancia dietro; di testa di lato e più bassa, dalla parte libera
  for (const chiuso of [0, 1, -1]) {
    const T = { ...r.F.find((f) => f.T?.testa > 0.5).T, k: 1, testa: 0, piedi: 0, lato: 0, manca: 4, da: 0, seme: 0 }, d = { tuffo: T, vy: -35, mondo: { altezza: () => -100, urto: (x) => (chiuso && Math.sign(x) === chiuso && Math.abs(x) > 1 ? {} : null) } }
    if (chiuso) d.mondo.altezza = () => -4 // vicino a terra gli ostacoli contano
    const p = new THREE.Vector3(), m = new THREE.Vector3(); let prima = null, max = 0, alta = 0; for (let i = 0; i < 240; i++) { T.testa = Math.min(1, i / 50); p.set(0, 1.9, 4.9); m.set(0, 1, -5); inquadraTuffo(d, 0, 0, 0, 0, p, m); if (!i) alta = p.y; if (prima) max = Math.max(max, prima.distanceTo(p) * 60); prima = p.clone() }
    const resta = (a) => 35 / 60 * (1 - a) / a, f = 1 - Math.exp(-9 / 60); p.y += resta(f * 1.6); alta += resta(f * 1.6); m.y += resta(f * 2.2) // in partita la camera insegue e resta indietro di tanto
    const verso = m.clone().sub(p).normalize(), corpo = new THREE.Vector3(0, 0.86, 0).sub(p).normalize(), terra = new THREE.Vector3(0, -40, 0).sub(p).normalize()
    dico('camera di testa', chiuso ? 'con un ostacolo a ' + (chiuso > 0 ? 'destra' : 'sinistra') : 'libera', ': x', p.x.toFixed(1), 'scende di', (alta - p.y).toFixed(1), 'm, si muove a', max.toFixed(1), 'm/s · corpo a', (verso.angleTo(corpo) * 57.3).toFixed(0) + '° dal centro, guarda in giù di', (-Math.asin(verso.y) * 57.3).toFixed(0) + '°')
    assert(Math.abs(p.x) > 3 && alta - p.y > 0.8 && max < 11 && (!chiuso || Math.sign(p.x) === -chiuso)); assert(verso.angleTo(corpo) < 0.3, 'il corpo resta nel quadro'); assert(verso.y < -0.25, 'si guarda in giù, verso l\'arrivo')
  }
  // chi arriva di testa nella neve fonda ci resta infilato, sulla pista no
  for (const fresca of [1, 0]) { const { d } = cade({ alto: 60, fresca, leva: () => [0, 1] }); let sotto = 0, t = 0, v = 0; const g = new THREE.Group(); while (d.caduta && t < 1.4) { d.passo(null, 1 / 60); t += 1 / 60; if (!d.caduta) break; const q = infilato(d); sotto = Math.max(sotto, q.sotto); if (t > 0.3 && t < 0.9) v = Math.max(v, d.v) } dico(fresca ? 'nella fonda' : 'sulla pista', 'resta infilato', sotto.toFixed(2), 'm, a', v.toFixed(1), 'm/s'); assert(fresca ? sotto > 0.7 && v < 1.5 : sotto === 0) }
  // a terra contro un masso: se copre la persona la camera le gira attorno, se no resta dov'è; e quando si riparte torna dietro
  for (const [nome, masso, gira] of [['dietro', [0, 2.2], true], ['davanti', [0, -2.2], false], ['nessuno', [90, 90], false]]) {
    const cima = (x, z) => (Math.hypot(x - masso[0], z - masso[1]) < 1.7 ? 3.5 : -Infinity), M = { altezza: () => 0, paesaggio: { sagome: { cima } } }, d = { caduta: {}, v: 0 }, p = new THREE.Vector3(), m = new THREE.Vector3(); let prima = null, max = 0
    const passa = () => { p.set(0, 1.9, 4.9); m.set(0, 1, -5); vediChiCade(d, M, 0, 0, 0, 0, p, m, 1 / 60); if (prima) max = Math.max(max, prima.distanceTo(p) * 60); prima = p.clone() }
    for (let i = 0; i < 180; i++) passa(); const q = p.clone(); let coperto = false; for (let t = 0.1; t < 1; t += 0.05) if (cima(q.x * t, q.z * t) > 0.55 + (q.y - 0.55) * t) coperto = true
    d.caduta = null; d.v = 6; for (let i = 0; i < 300; i++) passa()
    dico('a terra, masso', nome + ': camera a', q.toArray().map((v) => v.toFixed(1)).join(' '), '· si muove al massimo a', max.toFixed(1), 'm/s'); assert(!coperto && (Math.abs(q.x) > 1) === gira && max < 14); assert(Math.abs(p.x) < 0.05 && !d.vistaCaduta, 'poi torna dietro')
  }
  // massi di ogni misura, da ogni lato, uno o due, in piano e in pendio: si vedono almeno tre punti del corpo su cinque
  {
    let male = [], n = 0
    const PT = [[0.8,0],[0.35,0],[0.5,0.55],[0.5,-0.55],[0.2,0.3]]
    for (const pend of [0, 0.35, 0.7]) for (const R of [1.2, 1.7, 2.5]) for (const alt of [1.2, 2, 3.5]) for (let g = 0; g < 12; g++) for (const due of [false, true]) {
      const a = g * Math.PI / 6, C = [[Math.sin(a) * (R + 0.6), Math.cos(a) * (R + 0.6)]]; if (due) C.push([Math.sin(a + 1.9) * (R + 0.8), Math.cos(a + 1.9) * (R + 0.8)])
      const altezza = (x, z) => z * pend, cima = (x, z) => { let h = -Infinity; for (const c of C) if (Math.hypot(x - c[0], z - c[1]) < R) h = Math.max(h, c[1] * pend + alt); return h }
      const M = { altezza, paesaggio: { sagome: { cima } } }, d = { caduta: {}, v: 0 }, p = new THREE.Vector3(), m = new THREE.Vector3()
      for (let i = 0; i < 180; i++) { p.set(0, 1.9, 4.9); p.y = Math.max(p.y, altezza(0, 4.9) + 1.3, cima(0, 4.9) + 1.3); m.set(0, 1, -5); vediChiCade(d, M, 0, 0, 0, 0, p, m, 1 / 60) }
      let v = 0; for (const [su, lato] of PT) { const D = Math.hypot(p.x, p.z), x0 = -p.z / D * lato, z0 = p.x / D * lato; let ok = 1; for (let i = 1; i < 60; i++) { const t = i / 60, X = x0 + (p.x - x0) * t, Z = z0 + (p.z - z0) * t; if (Math.max(altezza(X, Z), cima(X, Z)) > su + (p.y - su) * t) ok = 0 } v += ok }
      const dentro = Math.max(altezza(p.x, p.z), cima(p.x, p.z)) > p.y; n++
      if (v < 3 || dentro) male.push({ pend, R, alt, g, due, v, dentro, p: p.toArray().map(q => +q.toFixed(1)) })
    }
    dico('a terra fra i massi:', n, 'casi, coperti', male.length); assert(n > 600 && !male.length, JSON.stringify(male[0]))
  }
  // la camera del resto del volo
  const pos = new THREE.Vector3(), mira = new THREE.Vector3(); let P = null, salto = 0; for (const f of r.F) { pos.set(0, 1.9, 4.9); mira.set(0, 1, -5); if (!f.T) continue; inquadraTuffo({ tuffo: f.T, vy: f.vy }, 0, 0, 0, 0, pos, mira); if (P) salto = Math.max(salto, pos.distanceTo(P) * 60); P = pos.clone(); assert(pos.z > 3) } dico('la camera rispetto a chi cade si sposta al massimo di', salto.toFixed(1), 'm/s'); assert(salto < 9)
}
dico('dopo un arrivo di testa si riparte al massimo in', massimo.toFixed(1), 's'); console.log('tuffo: tutto a posto'); process.exit(0)
