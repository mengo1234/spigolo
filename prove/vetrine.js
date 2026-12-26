// Vetrine per il banco di prove/oggetti.mjs: le cose che non sono una maglia sola (monete, cubi, pedane), messe in fila sulla neve.
import * as THREE from 'three'
import { Monete } from '../src/monete.js'

const O = new THREE.Object3D(), posa = (x, y, z, giro = 0) => { O.position.set(x, y, z); O.rotation.set(0, giro, 0); O.updateMatrix(); return O.matrix }
export const monete = (scena) => {
  const M = new Monete(scena, 40); M.inizia(1.2); for (const [i, a] of [0.15, 0.9, 1.45, 2.6].entries()) M.metti(posa((i - 1.5) * 0.85, 0.9, 0, a), 5); for (const [i, a] of [0.15, 0.9, 1.45, 2.6].entries()) M.metti(posa((i - 1.5) * 0.85, 0.9, -3, a), 90); M.finisci()
}
/** Lo scoppio a quattro istanti (uno per colonna) e in quattro colori. */
export const scoppi = (scena, quando = 0.2) => { const M = new Monete(scena, 4); M.uTu.value.set(0, 1, 0); M.inizia(5); for (let i = 0; i < 4; i++) M.scoppia((i - 1.5) * 2.4, 0.3, 0, i * 2); M.uT.value = 5 + quando; M.finisci() }
export const premi = async (scena) => {
  const P = await import('../src/premi.js'), { sostanza } = await import('../src/sostanze.js'), uno = (g, m, x, y, z, giro = 0) => { const o = new THREE.InstancedMesh(g, m, 1); o.setMatrixAt(0, posa(x, y, z, giro)); o.castShadow = o.receiveShadow = true; scena.add(o); return o }
  const s = new THREE.Mesh(P.formaStella(), sostanza({ forte: 1.8 })); s.position.set(-2.6, 1.15, 0); s.rotation.set(0.55, 0.4, 0); s.castShadow = true; scena.add(s)
  uno(P.formaPacco(), sostanza(), 0, 1.0, 0, 0.5); const g = uno(P.formaGhiaccio(), P.materialeGhiaccio(), 0, 1.0, 0, 0.5); g.castShadow = false; g.renderOrder = 2
  const t = new THREE.Group(); t.position.set(2.4, 0, 0); t.rotation.y = 0.2; for (const [f, d] of P.formaPupazzo()) { const m = new THREE.Mesh(f, sostanza()); m.position.set(...d); m.castShadow = m.receiveShadow = true; t.add(m) } scena.add(t)
}
/** Il vento della spinta attorno a uno sciatore fermo nell'origine che guarda verso -z: `quando` sono i secondi dalla spinta. */
export const vento = async (scena, quando = 0.25) => { const { Pedane } = await import('../src/pedane.js'), P = new Pedane({ scena, altezza: () => 0, posti: [{ x: 0, z: 6, tx: 0, tz: -1 }] }), d = { x: 0, y: 0, z: 0, v: 18, rotta: 0, gradi: 0 }; P.vedi({ x: 1e9, z: 0 }); P.spingi(d, 9); for (let t = 0; t < +quando; t += 0.02) P.passo(0.02, d) }
export const pedana = async (scena) => { const { Pedane } = await import('../src/pedane.js'); new Pedane({ scena, altezza: () => 0, posti: [{ x: 0, z: 0, tx: 0, tz: 1 }] }).vedi({ x: 0, z: 0 }) }
/** Paline di pista (blu, rossa, nera; destre e sinistre; dritte, piegate, a terra) e una porta da gara appena toccata. */
export const pali = async (scena) => {
  const { Paline } = await import('../src/bordi.js'), { PorteGara } = await import('../src/porte-gara.js'), l = ['blu', 'rossa', 'nera', 'rossa', 'blu'].map((c, i) => ({ x: (i - 2) * 0.9, z: 0, c, destro: i % 2 === 0 })), P = new Paline(scena, () => 0, l, [], null)
  l[3].colpo = { ax: 0.8, az: 0.6, a: 0.42 }; l[4].colpo = { ax: 0.5, az: 0.86, a: 1.47 }; P.aggiorna(0, 2)
  const G = new PorteGara(scena, () => 0); G.pianta(0, -3, 0, '#c8161d'); const q = G.pianta(2.6, -3.4, 0, '#1450b4'); q.piega.set([0.15, 0.5, 0.05, 0.2]); G.S.passo?.(0, 0)
}

const sta = (scena, o, x = 0, y = 0, z = 0, giro = 0) => { o.position.set(x, y, z); o.rotation.y = giro; o.traverse((q) => { q.castShadow = q.receiveShadow = true }); scena.add(o); return o }
/** Un'arma o una cosa da lanciare, in aria a un metro e mezzo: nome come in public/armi. */
export const arma = async (scena, nome = 'caccia', scala = 1) => { const { modello } = await import('../src/armi-modelli.js'), g = modello(nome); await g.userData.pronto; sta(scena, g, 0, 1.5, 0, Math.PI / 2).scale.setScalar(+scala) }
/** Un mezzo dei carabinieri sulla neve: motoslitta, elicottero (e le versioni _lontano). */
export const mezzo = async (scena, nome = 'motoslitta', y = 0) => { const { modello } = await import('../src/armi-modelli.js'), g = modello(nome, 'mezzi'); await g.userData.pronto; sta(scena, g, 0, +y, 0) }
/** Una seggiola intera (sedile a mezzo metro da terra) con morsa, sedili, barra, cupola: nome dell'impianto. su = 1 alza la barra e la cupola. */
export const seggiola = async (scena, nome = 'Enzian', posti = 6, su = 0) => {
  const V = await import('../src/veicoli.js'), s = V.seggiola(+posti, nome), m = V.materialiVeicoli(), g = new THREE.Group(), T = (geo, mat) => { const o = new THREE.Mesh(geo, mat); g.add(o); return o }, morsa = s.semplice ? V.morsaFissa() : V.morsa()
  morsa.setAttribute('apre', new THREE.BufferAttribute(new Float32Array(morsa.attributes.position.count), 1)); T(morsa, m.morsa); T(s.telaio, m.ferro); T(s.sedili, m.sedile); const b = T(s.barra, m.ferro); b.matrixAutoUpdate = false; V.barraMossa(b.matrix, +su); s.numero.setAttribute('cella', new THREE.BufferAttribute(new Float32Array(s.numero.attributes.position.count).fill(6), 1)); T(s.numero, m.numeri)
  if (s.vetro) { const A = new THREE.Matrix4(), cu = [T(s.bordo, m.sedile), T(s.vetro, m.cupola(s.stile))]; const { cupolaMondo } = await import('../src/impianti.js'); for (const c of cu) { c.matrixAutoUpdate = false; cupolaMondo(c.matrix, new THREE.Matrix4(), A, +su) } cu[1].renderOrder = 3 }
  sta(scena, g, 0, 4, 0); if (s.vetro) g.children.at(-1).castShadow = false
}
export const cabina = async (scena) => {
  const V = await import('../src/veicoli.js'), s = V.cabina(), m = V.materialiVeicoli(), g = new THREE.Group(), T = (geo, mat) => { const o = new THREE.Mesh(geo, mat); g.add(o); return o }, morsa = V.morsa(), t = V.targaCabina(), v = V.vetroCabina()
  morsa.setAttribute('apre', new THREE.BufferAttribute(new Float32Array(morsa.attributes.position.count), 1)); T(morsa, m.morsa); T(s.ferro, m.ferro); T(s.guscio, m.scocca); T(s.nero, m.sedile); for (const a of s.ante) T(a, m.scocca); s.numero.setAttribute('cella', new THREE.BufferAttribute(new Float32Array(s.numero.attributes.position.count).fill(6), 1)); T(s.numero, m.numeri)
  const n = g.children.length; sta(scena, g, 0, 4, 0); for (const [q, w] of [[s.vetro, v], ...s.vetriAnte.map((q) => [q, v]), [t.g, t.m]]) { const o = new THREE.Mesh(q, w); o.renderOrder = 3; g.add(o) }
}
/** Il pilone in piedi, e la sua testa. */
export const pilone = async (scena, giu = 0) => {
  const I = await import('../src/impianti.js'), G = I.geometrie(), M = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.55, roughness: 0.45 }), P = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, color: 0xc4421c }), N = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })
  const g = new THREE.Group(); g.add(new THREE.Mesh(G.fusto, M), new THREE.Mesh(G.materasso, P), new THREE.Mesh(G.neve, N)); const t = new THREE.Mesh(+giu ? G.testaGiu : G.testa, M); t.position.y = 12.6; g.add(t); sta(scena, g)
}
/** Cose del bosco: abete:0, larice, cembro, alberello, cespuglio, ceppo, caduto, zolla. */
export const bosco = async (scena, nome = 'abete', k = 0, scala = 1) => {
  const { FORME_BOSCO: F, materialeBosco } = await import('../src/alberi.js'), geo = nome === 'abete' ? F.abete(+k, false) : F[nome](false), o = new THREE.InstancedMesh(geo, materialeBosco(), 1); o.setMatrixAt(0, new THREE.Matrix4().makeScale(+scala, +scala, +scala)); o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3).fill(1), 3); geo.setAttribute('pendio', new THREE.InstancedBufferAttribute(new Float32Array(2), 2)); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; scena.add(o); await new Promise((r) => setTimeout(r, 1500))
}
/** La rete di protezione, la corda con le fiamme e tre astine dello snowpark. */
export const reti = async (scena) => {
  const { recinto, cordone } = await import('/src/recinti.js'), { astina } = await import('/src/parco-neve.js'), { Banco } = await import('/src/banco.js')
  scena.add(recinto([[-5, -2], [0, -2.4], [5, -2]], { scena }), cordone([[-5, 1], [0, 1.2], [5, 1]], { scena })); const B = new Banco(2); astina(B, -2, 2.6, '#c8285a'); astina(B, 0, 2.6, '#1c5fb8', 1.15, -1); scena.add(B.maglia())
}
/** Quello che si tiene in mano dai cubi «?»: palla, pallone, tazza, cristallo dello yeti. */
export const inMano = async (scena) => { const { Cubi } = await import('../src/cubi.js'), C = new Cubi({ scena, altezza: () => 0, posti: [], gente: () => [] }); Object.values(C.mani).forEach((m, i) => { m.visible = true; m.position.set((i - 1.5) * 0.55, 1, 0) }) }
/** Le marche inventate sugli oggetti di pista: podio col fondale, vele, materassi e transenne, coi caratteri veri. */
export const marche = async (scena) => {
  await (await import('../src/marche.js')).caratteri(); const A = await import('../src/archi.js'), { velaMarca } = await import('../src/stampe-marche.js'), { Banco } = await import('../src/banco.js'), B = new Banco(2), tutto = (g) => { for (const _ of g); }
  tutto(A.podio(B, 0, 1, Math.PI)); for (const [i, id] of ['toroseduto', 'scivolino', 'kappao', 'bufera'].entries()) A.bandiera(B, [(i < 2 ? -5.4 : 2.6) + (i % 2) * 2.2, 0], { alto: 4.2, verso: 1, zona: velaMarca(id) })
  tutto(A.materassi(B, [[-9, 5], [-9, -3]])); tutto(A.transenne(B, [[-6, 7], [6, 7]])); scena.add(B.maglia())
}
/** Un mezzo montato a pezzi mobili (mezzi-visti.js): tipo slitta/gatto, sterzo −1 … 1, lama in metri, rollio e beccheggio in radianti. */
export const guidato = async (scena, tipo = 'sportiva0', sterzo = 0, lama = 0, rollio = 0, becco = 0, grado = 2) => {
  const { MezzoVisto, prepara } = await import('../src/mezzi-visti.js'), m = new MezzoVisto(scena, prepara(tipo, '4', +grado))
  m.segui({ x: 0, y: 0, z: 0, rotta: 0, rollio: +rollio, becco: +becco, sterzo: +sterzo, molla: 0, cingolo: 0.03, giri: [0.05, 0.12], aria: false, pattina: 0 }); if (m.tipo === 'gatto') m.alza(+lama)
}

/** Zolle e sassolini di neve posati in fila, da briciola a blocco: da guardare a un passo. */
export const sassolini = async (scena) => {
  const { Zolle } = await import('../src/zolle.js'), Z = new Zolle(scena, () => 0, 160); let i = 0
  for (const [r, n] of [[0.012, 34], [0.025, 22], [0.045, 14], [0.08, 8], [0.14, 4]]) for (let k = 0; k < n; k++) { const u = (k + 0.5) / n; Z.lancia((u - 0.5) * 1.5 + 0.02 * Math.sin(k * 7), r * 0.4, (i - 2) * 0.24 + 0.05 * Math.sin(k * 5), 0, 0, 0, r, 1e6); Z.s[Z.i * 13 + 12] = 1 } void i++
  let g = 0; for (let k = 1; k <= 82; k++) { const f = [34, 56, 70, 78, 82].findIndex((q) => k <= q); Z.s[k * 13 + 2] = (f - 2) * 0.27 + 0.05 * Math.sin(k * 5); g++ } void g
  Z.aggiorna(0.2); Z.aggiorna(0.02)
}
/** Il getto del cannone sparaneve da solo, a regime. */
export const getto = async (scena) => {
  const { Getto } = await import('../src/getto.js'), T = await import('three'), { ventola } = await import('../src/cannoni.js'); void ventola; const via = []; let v = [17, 9, 0], p = [0, 2.6, 0]; const sole = new T.Vector3(0.4, 0.6, 0.6).normalize()
  while (via.length < 90 && p[1] > 0) { const q = Math.exp(-0.55 * 0.06); v = [v[0] * q, v[1] * q - 3.4 * 0.06, 0]; p = p.map((e, i) => e + v[i] * 0.06); via.push([...p, ...v]) }
  const G = new Getto(scena, sole); for (let i = 0; i < 120; i++) G.segui(new T.Vector3(0, 2.6, 0), via, via.length, 0.06, 1, 0.05)
}
/** Il ghiaccio del lago appena rotto da un mezzo. */
export const buco = async (scena) => {
  const { Peso } = await import('../src/peso.js'), T = await import('three'), P = new Peso({ M: { paesaggio: { livello: 0.12 }, scena } }); const g = new T.Mesh(new T.CircleGeometry(7, 40).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x7fb4c4, roughness: 0.25 })); g.position.y = 0.11; scena.add(g); P.buco(0, 0, 2)
}
/** Un mezzo che brucia da `t` secondi; scoppiato = 1: dopo lo scoppio. Passa dagli stessi conti del gioco (src/danni.js). */
export const incendio = async (scena, tipo = 'sportiva0', t = 5, scoppiato = 0) => {
  const { MezzoVisto, prepara } = await import('../src/mezzi-visti.js'), { Danni } = await import('../src/danni.js'), T = await import('three'), v = new MezzoVisto(scena, prepara(tipo, '4', 2)), q = { T: v.T, visto: v, vita: 0.1, f: { x: 0, y: 0, z: 0, rotta: 0, rollio: 0, becco: 0, sterzo: 0, molla: 0, cingolo: 0, giri: [0, 0], vx: 0, vz: 0, ribalta() {} } }
  v.segui(q.f); if (v.tipo === 'gatto') v.alza(0.2); const M = { scena, altezza: () => 0, urti: null }, G = { M, lista: [q], T: { h: () => 0 }, S: { d: { x: 5, z: 5 } }, ora: 0 }, D = new Danni(G), S = G.S, A = {}
  const { ARIA_VIVA } = await import('../src/spruzzi.js'); ARIA_VIVA.x = 3.4; ARIA_VIVA.z = 1.2
  Object.defineProperty(D, 'fumo', { value: { lancia() {} } }); D.accendi(q); const f = D.fuochi[0]; f.dura = 1e9; const via = (s) => { for (let i = 0; i < s * 30; i++) D.passo(1 / 30, S, A) }; via(+t)
  if (+scoppiato) { D.scoppia(f); D.fuochi.splice(D.fuochi.indexOf(f), 1); via(+scoppiato) }
}
/** Boccali e borracce nei vari posti: a istanze dritti, inclinati e mezzi vuoti, poi quello della locanda, la borraccia chiusa e aperta. */
export const bevute = async (scena) => {
  const { Cose } = await import('../src/persone-cose.js'), { modello, riempi } = await import('../src/cibi.js'), { Matrix4, Vector3, Quaternion, Euler } = await import('three'), C = new Cose(scena, 8)
  for (const [x, z, pieno, lontano] of [[-0.42, 0, 1], [-0.28, 0.55, 1], [-0.13, 0, 0.45], [0, -0.6, 0.6], [-0.56, 0, 1, true]]) C.metti(C.prendi('boccale'), new Matrix4().compose(new Vector3(x, 0.8, 0), new Quaternion().setFromEuler(new Euler(0, 0.6, z)), new Vector3(1, 1, x === -0.28 ? -1 : 1)), pieno, !!lontano)
  const b = modello('birra'), c = modello('thermos'), d = modello('thermos'); riempi(b, 0.7); d.userData.accanto.visible = false; b.position.set(0.16, 0.738, 0); c.position.set(0.31, 0.7, 0); d.position.set(0.44, 0.72, 0); d.rotation.z = 0.5; scena.add(b, c, d); await new Promise((r) => setTimeout(r, 600)) }
