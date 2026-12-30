// Gomiti e spalle in movimento, sullo scheletro vero e senza browser: node prove/giunture-pose.mjs [tu|cadute|piedi|gesti|gente] [--dice]
// Nelle cadute la soglia è più larga (12% dei quadri «al contrario», 20 m/s): sono i limiti misurati, non la perfezione. Per tutto il resto: zero quadri storti.
// Per ogni braccio, a ogni quadro: quanto è piegato il gomito (0 = dritto), da che parte (rotazione dell'omero: + verso la pancia, − in fuori; oltre i limiti di una spalla vera è «al contrario»),
// quanto in fretta si sposta il gomito rispetto al petto, e di quanto sale la spalla quando il braccio si alza.
import { Vector3, Quaternion } from 'three'
const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), G = 180 / Math.PI, quali = process.argv.slice(2).filter((a) => !a.startsWith('--')), dice = process.argv.includes('--dice'), vuole = (n) => !quali.length || quali.includes(n)
export const LIMITI = { dritto: 8, chiuso: 146, fuori: -105, dentro: 118, veloce: 9 }
/** S, E, W nel mondo; assi del petto: fuori (dalla parte del braccio), su, avanti. */
export function braccio(S, E, W, fuori, su, av) {
  const L = (v) => V(v.dot(fuori), v.dot(su), v.dot(av)).normalize(), o = L(E.clone().sub(S)), a = L(W.clone().sub(E)), piega = o.angleTo(a) * G, h = V().crossVectors(o, a), alto = Math.acos(Math.max(-1, Math.min(1, -o.y))) * G
  if (h.length() < .15 || o.y > .85) return { piega, alto, gira: null }
  const n = V(-1, 0, 0).applyQuaternion(new Quaternion().setFromUnitVectors(V(0, -1, 0), o)); h.normalize(); return { piega, alto, gira: -Math.atan2(o.dot(V().crossVectors(n, h)), n.dot(h)) * G }
}
export class Conta {
  constructor(nome) { this.nome = nome; this.n = 0; this.m = { minPiega: 999, dove1: '', maxPiega: 0, fuori: 0, dentro: 0, dove2: '', veloce: 0, dove3: '', dritti: 0, storti: 0 }; this.prima = {}; this.sale = {} }
  passo(lato, dt, S, E, W, fuori, su, av, centro, dove = '') {
    const r = braccio(S, E, W, fuori, su, av), m = this.m; this.n++; dove = `${lato ? 'D' : 'S'} ${dove}`
    if (r.piega < m.minPiega) { m.minPiega = r.piega; m.dove1 = dove } m.maxPiega = Math.max(m.maxPiega, r.piega); if (r.piega < LIMITI.dritto) m.dritti++
    if (r.gira !== null) { if (r.gira < m.fuori) { m.fuori = r.gira; if (r.gira < LIMITI.fuori) m.dove2 = dove } if (r.gira > m.dentro) { m.dentro = r.gira; if (r.gira > LIMITI.dentro) m.dove2 = dove } if (r.gira < LIMITI.fuori || r.gira > LIMITI.dentro) m.storti++ }
    const e = E.clone().sub(centro), q = V(e.dot(fuori), e.dot(su), e.dot(av)), p = this.prima[lato]; if (p && dt) { const v = p.distanceTo(q) / dt; if (v > m.veloce) { m.veloce = v; m.dove3 = dove } } this.prima[lato] = q
    const k = Math.min(5, Math.floor(r.alto / 30)), y = S.clone().sub(centro), s = this.sale[k] ??= [0, 0, 0]; s[0] += y.dot(su); s[1] += y.dot(fuori); s[2]++; return r
  }
  salta() { this.prima = {} }
  riga() { const m = this.m, n = this.n || 1; return { 'gomito min°': +m.minPiega.toFixed(0), dove: m.dove1, 'max°': +m.maxPiega.toFixed(0), 'dritti %': +(100 * m.dritti / n).toFixed(1), 'fuori°': +m.fuori.toFixed(0), 'dentro°': +m.dentro.toFixed(0), 'storti %': +(100 * m.storti / n).toFixed(1), dove2: m.dove2, 'gomito m/s': +m.veloce.toFixed(1), dove3: m.dove3 } }
}
const T = {}, SALE = {}, chiudi = (c) => { T[c.nome] = c.riga(); SALE[c.nome.split(',')[0]] ??= {}; for (const k in c.sale) { const s = SALE[c.nome.split(',')[0]][k] ??= [0, 0, 0]; c.sale[k].forEach((v, i) => (s[i] += v)) } }
let tu, B, posaIdeale
const chi = async () => { if (!tu) { ({ tu, posaIdeale } = await import('./giocatore-nodo.mjs')); ({ BRACCIA: B } = await import('../src/sciatore.js')) } }
const assi = () => { const P = tu.punti, x = P.assS.clone().normalize(), su = P.petto.clone().sub(P.anche); su.addScaledVector(x, -su.dot(x)).normalize(); return [x, su, V().crossVectors(su, x)] }
const guarda = (c, dt, dove) => { const [x, su, av] = assi(); for (const i of [0, 1]) { const b = tu.atleta.braccia[i]; c.passo(i, dt, b.spalla, b.gomito, b.polso, i ? x : x.clone().negate(), su, av, tu.punti.petto, dove); if (process.env.VEDI && dove.startsWith(process.env.VEDI)) { const L = (q) => { const X = i ? x : x.clone().negate(); return [q.dot(X), q.dot(su), q.dot(av)].map((k) => k.toFixed(2)).join(' ') }; console.log(dove, i ? 'D' : 'S', JSON.stringify(braccio(b.spalla, b.gomito, b.polso, i ? x : x.clone().negate(), su, av), (k, v) => typeof v === 'number' ? Math.round(v) : v), 'mano', L(b.polso.clone().sub(b.spalla)), 'gomito', L(b.gomito.clone().sub(b.spalla)), 'altezze', b.spalla.y.toFixed(2), b.gomito.y.toFixed(2), b.polso.y.toFixed(2), 'su', su.y.toFixed(1), 'av', av.y.toFixed(1)) } } }
const mondo = { altezza: () => 0, normale: () => V(0, 1, 0) }
if (vuole('tu')) {
  await chi(); const { Anima } = await import('../src/anima.js'), { misura } = await import('../src/comandi.js'), { Racchette } = await import('../src/racchette.js').catch(() => ({})), dt = 1 / 60
  const CASI = { dritto: [() => ({ x: 0, y: 0 })], serpentina: [(t) => ({ x: .9 * Math.sin(t * 2.6), y: 0 })], secca: [(t) => ({ x: Math.sin(t * 2) > 0 ? 1 : -1, y: 0 })], frena: [() => ({ x: 0, y: -.8 })], uovo: [() => ({ x: 0, y: 1 }), (t) => ({ uovo: Math.min(1, Math.max(0, Math.sin(t * 1.4) * 2)) })], piano: [() => ({ x: 0, y: .3 }), () => ({}), 2.5], spinta: [() => ({ x: 0, y: .5 }), () => ({ rema: 1 }), 3], salto: [() => ({ x: 0, y: 0 }), (t) => ({ aria: t % 2 > .8 ? t % 2 - .8 : 0 }), 12] }
  for (const [nome, [leva, altro = () => ({}), v0]] of Object.entries(CASI)) for (const v of v0 ? [v0] : [4, 12, 20]) {
    const c = new Conta(`tu, ${nome} ${v}`), a = new Anima(), d = { v, vy: 0, spigolo: 0, attrezzo: 'sci', gradi: 15, raccolto: 0, y: 0, x: 0, s: 0, racchette: { forza: 0, moto: 0, rema: 0, passi: 0, ritmo: 0 } }; a.gioco = true
    let lx = 0; for (let f = 0; f < 480; f++) { const t = f * dt, Q = leva(t), L = { x: (lx += (Q.x - lx) * (1 - Math.exp(-dt * 9))), y: Q.y }, A = altro(t), m = misura(L, d, { t, ...A }); d.spigolo += (m.gambe * 1.5 - d.spigolo) * .1; d.raccolto = A.uovo ?? 0
      if (A.rema) { const R = d.racchette, u = (t / .9) % 1; if (u < R.rema) { R.passi++; R.forza = 0 } if (u > .24 && R.rema <= .24) R.forza = 1; R.forza *= Math.exp(-dt * 5); R.rema = Math.max(1e-4, u) }
      if (nome === 'salto') { d.aria = A.aria; const w = A.aria; d.y = w ? 4.9 * w * (1.2 - w) : 0; d.vy = w ? 5.9 - 9.8 * w : 0; d.terreno = () => 0 }
      const p = { ...a.passo({ leva: true, spigolo: d.spigolo, piega: (m.piegaS + m.piegaD) / 2, angolazione: m.angolazione, bustoAvanti: m.bustoAvanti, giroSpalle: 0, avanti: 0, base: 1, braccia: B }, d, dt), rotta: 0, spazza: nome === 'frena' ? .7 : 0 }
      tu.applica(p); tu.colloca(0, 0, mondo, 0); if (f > 20) guarda(c, dt, t.toFixed(2)) }
    chiudi(c) }
}
if (vuole('cadute')) {
  await chi(); const { cadi, aTerra, posaCaduta } = await import('../src/caduta.js'), { MODI } = await import('./misura-cadute.mjs'), dt = 1 / 60
  let tempo = 0; for (const modo of MODI.filter((m) => !process.env.MODO || process.env.MODO.split(',').includes(m))) { tempo += 9; const c = new Conta('cadute, ' + modo)
    for (const [v, g, seme] of [[6, .15, 1], [12, .3, 2], [18, .45, 3]]) { const caso = Math.random; let s = seme * 7919; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647
      const M = { altezza: (x, z) => z * g, normale: () => V(0, 1, -g).normalize() }, d = { cade: true, v, rotta: 0, spigolo: 0, x: 0, z: 0, eventi: [], modo, fresca: .2, gelo: 0, mondo: M }; try { cadi(d, 'avanti', seme % 2 ? 1 : -1) } finally { Math.random = caso }
      c.salta(); tempo += 9; for (let j = 0; j < 1500 && d.caduta; j++) { aTerra(d, dt); if (!d.caduta) break; d.z -= d.v * dt; const p = posaCaduta(posaIdeale(0), d.caduta); p.tempo = (tempo += dt); tu.applica(p); tu.colloca(d.x, d.z, M, d.rotta); guarda(c, dt, `v${v} ${d.caduta.t.toFixed(2)}`) } }
    chiudi(c) }
}
if (vuole('piedi')) {
  await chi(); const { Pedone } = await import('../src/a-piedi.js'), no = () => {}, dt = 1 / 60, PROVE = { fermo: [[3, 0, 0]], cammina: [[3, 0, .7]], corre: [[3, 0, 1, 1]], gira: [[1, 0, .7], [1, .7, 0], [1, 0, -.7]], zigzag: [[.8, 0, 1], [.6, 1, .3], [.6, -1, .3], [.6, 1, .3]], ferma: [[1.4, 0, 1, 1], [1.2, 0, 0]] }
  for (const [nome, prova] of Object.entries(PROVE)) { const c = new Conta('a piedi, ' + nome), d = { attrezzo: 'sci', x: 0, z: 0, rotta: 0 }, scena = { tu, t: 0, fxAp: { zolle: { aggiorna: no }, sp: { lancia: no } }, allarga: no, inquadra: no, molleggia: no, scuoti: no }, p = new Pedone({ altezza: () => 0, urto: () => null, piste: { vicina: () => ({ margine: 12 }) }, gelo: () => 0 }, { d }); p.scendi(); let t = 0
    for (const [q, x, y, corri] of prova) for (let k = Math.round(q / dt); k > 0; k--) { t += dt; scena.t = t; p.passo({ passo: { x, y, corri: !!corri } }, dt); p.disegna(scena, dt); if (t > .3) guarda(c, dt, t.toFixed(2)) } chiudi(c) }
}
if (vuole('gesti')) { // il giocatore che parla e gesticola coi bastoni in pugno, e poi a mani libere
  await chi(); const { Tuo, INDOLI } = await import('../src/gesti-vivi.js'), dt = 1 / 60
  let seme = +(process.env.SEME ?? 1); Math.random = () => (seme = seme * 16807 % 2147483647) / 2147483647 // sempre gli stessi gesti, sempre lo stesso esito
  for (const id of Object.keys(INDOLI)) for (const bastoni of [true, false]) { const c = new Conta(`gesti, ${id}${bastoni ? ' coi bastoni' : ''}`), g = new Tuo(id, bastoni), frasi = ['Ma sei fuori di testa? Io da lì non ci passo, guarda che roba!', 'Tranquillo, fidati di me: prima giù piano, poi a destra e siamo arrivati.', 'Uno, due e tre. Capito? No? Va bene, te lo rispiego.']
    for (let f = 0; f < 6000; f++) { const t = f * dt, detto = frasi[Math.floor(t / 7) % 3]; const p = g.posa({ ...posaIdeale(0), braccia: B }, 1, dt, { detto: t % 7 < 5 ? detto : null, voce: t % 7 < 5 ? .5 : null }); p.tempo = t; tu.applica(p); tu.colloca(0, 0, mondo, 0); if (f > 30) guarda(c, dt, t.toFixed(1)) } chiudi(c) }
}
if (vuole('gente')) {
  const { sciatore } = await import('./figurante-pista.mjs'), { AltriSciatori } = await import('../src/gente-pista.js'), { arcoPista } = await import('./arco-pista.mjs'), { INDICE: I } = await import('../src/persone-corpo.js'), { GESTI } = await import('../src/gesti-pista.js').catch(() => ({})), A = AltriSciatori.prototype, dt = 1 / 30
  const LIV = { tranquillo: 1, prudente: 0, imbranato: 0, curioso: 1, testardo: 1, esperto: 2, garista: 2, velocista: 2, giocoliere: 2, bimbo: 1 }
  const leggi = (c, o, dove) => { const P = o.P, p = (s) => P.punto(V(), s), q = new Quaternion().fromArray(P.R, I.Spine2 * 4), x = V(1, 0, 0).applyQuaternion(q), su = V(0, 1, 0).applyQuaternion(q), av = V(0, 0, 1).applyQuaternion(q), C = p('Spine2'); for (const [i, l] of ['L', 'R'].entries()) c.passo(i, dt, p(l + '_UpperArm'), p(l + '_Forearm'), p(l + '_Hand'), i ? x.clone().negate() : x, su, av, C, dove) }
  for (const tav of [false, true]) for (const [tipo, liv] of Object.entries(LIV)) { if (tav && !['tranquillo', 'esperto'].includes(tipo)) continue; const c = new Conta(`gente, ${tipo}${tav ? ' tavola' : ''}`)
    for (const v of [3, 8, 13]) for (let i = 0; i < 4; i++) { const { o, n, vai } = sciatore(i * 7 + 3, liv, tav, tipo === 'bimbo' ? 'bimbo' : 'sciatore'); n.tipo = tipo; n.vc = v; n.maglie.push(...[0, 1].map(() => ({ morphTargetInfluences: [] }))); c.salta()
      for (let f = 0; f < 240; f++) { if (v > 5 && !tav) { const a = arcoPista(liv, f / 30 + i, .7); Object.assign(n, a.n, { vc: v, tipo }); A.muovi(n, ...a.mosse) } else A.muovi(n, 0, 0, liv === 0 ? .5 : 0, 0, {}); vai(dt); if (f > 20) leggi(c, o, `v${v} i${i} ${(f / 30).toFixed(1)}`) } }
    chiudi(c) }
}
console.table(T); console.log('Quanto sale la spalla (cm sopra il petto / in fuori) secondo quanto è alzato il braccio:')
console.table(Object.fromEntries(Object.entries(SALE).map(([k, o]) => [k, Object.fromEntries(Object.entries(o).map(([a, s]) => [`${a * 30}°`, `${(100 * s[0] / s[2]).toFixed(1)} / ${(100 * s[1] / s[2]).toFixed(1)}`]))])))
const male = Object.entries(T).filter(([k, r]) => r['gomito min°'] < LIMITI.dritto || r['storti %'] > (k.startsWith('cadute') ? 12 : 0) ||  r['max°'] > LIMITI.chiuso || r['gomito m/s'] > (k.startsWith('cadute') ? 20 : LIMITI.veloce)); console.log(male.length ? male.length + ' da guardare: ' + male.map(([k]) => k).join(' · ') : 'Gomiti e spalle: tutto giusto'); process.exit(male.length ? 1 : 0)
