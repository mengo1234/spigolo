// Quello che si vede dei mezzi quando si muovono: la scocca, i ramponi che girano sul cingolo, le ruote, pattini e manubrio che sterzano, la lama che sale, la fresa.
// I pezzi vengono dagli stessi disegni dei mezzi fermi (macchine.js, slitte.js, gatti.js) e si preparano a fette quando ci si avvicina: al momento di salire sono già pronti.
import * as THREE from 'three'
import { Banco } from './banco.js'
import { Portiere, portiere } from './portiere-gatto.js'
import { cingolo } from './cingoli.js'
import { CINGOLO, gatto, LAMA, PUNTE, RUOTE, TINTE } from './gatti.js'
import { motoslitta } from './macchine.js'
import { NASTRO, slitta } from './slitte.js'
import { sostanza } from './sostanze.js'
import { compilaPrima } from './ombre.js'
import { carica, croste, lastra, PEZZI_NEVE } from './neve-mezzi.js'
import { limita } from './corpo.js'

const PATTINI = 0.56 // metà carreggiata degli sci delle motoslitte: la stessa in slitte.js, macchine.js e solchi-mezzi.js
const SLITTE = ['corpo', 'manubrio', 'pattino', 'costola'], GATTI = ['corpo', 'vetri', 'ruota', 'motrice', 'rullo', 'lama', 'fresa', 'costola']
const deiGatti = (tipo, tinta = TINTE[tipo], nome = 'Gatto delle nevi') => ({ di: 'gatto', tipo, nome, pezzi: tipo === 'navetta' ? GATTI.filter((p) => p !== 'fresa') : GATTI, nastro: cingolo(...CINGOLO.giro), passo: CINGOLO.giro[4], fa: (B, numero, p) => gatto(B, tipo, tinta, numero, p) })
const delleSlitte = (tipo, v, nome) => ({ di: 'slitta', tipo, nome, pezzi: SLITTE, nastro: cingolo(...NASTRO[tipo][0]), passo: NASTRO[tipo][0][4], fa: (B, numero, p) => slitta(B, tipo, v, p, numero) })
/** Tutti i mezzi che si possono guidare. I nomi sono quelli delle serie parcheggiate (arredo-pista.js, avventura.js). */
export const MEZZI = {
  motoslitta: { di: 'slitta', tipo: 'soccorso', nome: 'Motoslitta del soccorso', pezzi: SLITTE, nastro: cingolo(-1.15, 0.12, 0.015, 0.36, 0.075), passo: 0.075, fa: (B, numero, p) => motoslitta(B, undefined, p) },
  sportiva0: delleSlitte('sportiva', 0, 'Motoslitta sportiva'), sportiva1: delleSlitte('sportiva', 1, 'Motoslitta sportiva'), sportiva2: delleSlitte('sportiva', 2, 'Motoslitta sportiva'),
  montagna0: delleSlitte('montagna', 0, 'Motoslitta da montagna'), montagna1: delleSlitte('montagna', 1, 'Motoslitta da montagna'), montagna2: delleSlitte('montagna', 2, 'Motoslitta da montagna'),
  gatto0: deiGatti('pista'), gatto1: deiGatti('verricello', undefined, 'Gatto col verricello'), gatto2: deiGatti('navetta', undefined, 'Gatto navetta'), gatto3: deiGatti('pista', '#c2551a'),
}
const pronti = new Map(), coda = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), V = new THREE.Vector3(), UNO = new THREE.Vector3(1, 1, 1), SU = new THREE.Vector3(0, 1, 0), E = new THREE.Euler()
let vetro = null; const materiaVetro = () => vetro ??= new THREE.MeshStandardMaterial({ color: 0x24343c, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.6 })

/** Chiede i pezzi di un mezzo; li costruisce `lavora` un po' per volta. */
export function prepara(nome, numero = '4', grado = 2) {
  const k = `${nome}:${numero}:${grado}`; let p = pronti.get(k); if (p) return p
  const T = MEZZI[nome]; p = { nome, T, m: {}, manca: T.pezzi.length }; pronti.set(k, p)
  for (const q of T.pezzi) { const B = new Banco(q === 'costola' && grado > 1 ? 1 : grado); coda.push({ p, nome: q, B, g: T.fa(B, numero, q) }) }
  const gatto = T.di === 'gatto', raggi = { neveRuota: RUOTE.r, neveMotrice: PUNTE.motrice.r, neveRullo: PUNTE.rullo.r }; for (const q of PEZZI_NEVE[T.di]) { const B = new Banco(q === 'neveLastra' ? Math.min(1, grado) : grado); p.manca++; coda.push({ p, nome: q, B, g: croste(B, q, { gatto, passo: T.passo, r: raggi[q] }) }) }
  if (gatto) { const B = { maglia: () => p.porte }; p.manca++; coda.push({ p, nome: 'portiere', B, g: (function* () { while (!p.m.corpo || !p.m.vetri) yield; p.porte = yield* portiere(p.m.corpo.geometry, p.m.vetri.geometry, Banco) })() }) } return p
}
/** Millisecondi da spendere; Infinity finisce tutto. */
export function lavora(ms = 1.5, solo = null) {
  const fine = performance.now() + ms; let i = 0
  while (i < coda.length) { const c = coda[i]; if (solo && c.p !== solo) { i++; continue } if (c.g.next().done) { c.p.m[c.nome] = c.B.maglia(); c.p.manca--; coda.splice(i, 1) } if (performance.now() > fine) return }
}

const QUANTA = new THREE.Vector3() // quanta neve ha addosso il pezzo
/** Un punto del cingolo spostato di t passi (0 … 1) verso il prossimo. */
const fra = (P, i, t, out) => { const a = P[i], b = P[(i + 1) % P.length]; out[0] = a[0] + (b[0] - a[0]) * t; out[1] = a[1] + (b[1] - a[1]) * t; const u = Math.atan2(a[3], a[2]), v = Math.atan2(b[3], b[2]); out[2] = u + Math.atan2(Math.sin(v - u), Math.cos(v - u)) * t; return out }

export class MezzoVisto {
  /** I modelli guardano +z: il gruppo sta al suolo sotto il centro del mezzo. */
  constructor(scena, pezzi) {
    if (pezzi.manca) lavora(1e9, pezzi)
    const T = pezzi.T, gattoso = T.di === 'gatto'; Object.assign(this, { T, tipo: T.di, scena, sterzo: 0, lama: 0 }); const g = this.g = new THREE.Group(), t = this.telaio = new THREE.Group(); g.add(t); g.userData.senzaPiede = true
    const maglia = (nome) => { const o = new THREE.Mesh(pezzi.m[nome].geometry, pezzi.m[nome].material); o.castShadow = o.receiveShadow = true; o.userData.senzaPiede = true; return o }
    const metti = (nome, x = 0, y = 0, z = 0, sx = 0) => { const o = maglia(nome), p = new THREE.Group(); o.position.set(sx - x, -y, -z); p.position.set(x, y, z); p.add(o); t.add(p); return p }
    const tante = (nome, n) => { const c = new THREE.InstancedMesh(pezzi.m[nome].geometry, pezzi.m[nome].material, n); c.castShadow = c.receiveShadow = true; c.frustumCulled = false; c.userData.senzaPiede = true; c.instanceMatrix.setUsage(THREE.DynamicDrawUsage); t.add(c); return c }
    const pelle = metti('corpo').children[0]; this.addosso = gattoso ? new THREE.Vector4(0.3, 1.35, -1.9, 1.9) : new THREE.Vector4(0.3, 0.62, -0.95, 0.62); this.pelle = sostanza({ addosso: this.addosso }); { const prova = new THREE.Mesh(pelle.geometry, this.pelle); prova.castShadow = prova.receiveShadow = true; Promise.resolve(compilaPrima(prova)).catch(() => {}).then(() => { pelle.material = this.pelle }) } /* finché la scheda grafica non l'ha pronto resta la vernice pulita */ this.lati = gattoso ? [-CINGOLO.x, CINGOLO.x] : [0]
    if (gattoso) { const v = metti('vetri').children[0]; v.material = materiaVetro(); v.castShadow = false; v.renderOrder = 3; if (pezzi.porte) this.portiere = [pelle, v, pezzi.porte]; this.pala = metti('lama', ...LAMA.perno); if (pezzi.m.fresa) this.pennello = metti('fresa', 0, 0.75, -1.95); this.ruote = tante('ruota', RUOTE.z.length * 4); this.punte = [['motrice', PUNTE.motrice], ['rullo', PUNTE.rullo]].map(([n, P]) => ({ o: tante(n, 2), P })) } else { this.manubrio = metti('manubrio', 0, 1.0, 0.07); this.pattini = [metti('pattino', PATTINI, 0, 0.8), metti('pattino', -PATTINI, 0, 0.8, -2 * PATTINI)] }
    this.costole = tante('costola', T.nastro.length * this.lati.length); this.incrosta = 0.3; this.mostrata = -1; this.lastre = tante('neveLastra', T.nastro.length * this.lati.length); this.lastre.castShadow = false; if (gattoso) { this.croste = tante('neveRuota', RUOTE.z.length * 4); for (const q of this.punte) q.neve = tante(q.P === PUNTE.motrice ? 'neveMotrice' : 'neveRullo', 2) } else this.sciNeve = this.pattini.map((p) => { const o = maglia('neveSci'); o.position.set(0, 0.044, 0); p.add(o); return o }); this.p = [0, 0, 0]; if (this.portiere) this.portiere = new Portiere(t, ...this.portiere); this.gira([0, 0], true); scena.add(g)
  }
  /** Le costole avanzano di quanto ha fatto ogni cingolo: basta spostarle di una frazione di passo, sono tutte uguali. Le ruote girano di quanto corre il nastro. */
  gira(giri, subito = false) {
    const { nastro: P, passo } = this.T, L = this.lati, t = this.tt ??= [0, 0]; let mosso = subito
    for (let k = 0; k < L.length; k++) { const u = -(giri[L.length > 1 ? 1 - k : 0] ?? 0) / passo, f = u - Math.floor(u); if (Math.abs(f - t[k]) > 1e-4) mosso = true; t[k] = f; (this.scatti ??= [0, 0])[k] = Math.floor(u) } if (Math.abs(this.incrosta - this.mostrata) > 0.01) mosso = true; if (!mosso) return // a terra il nastro va all'indietro
    let n = 0; for (let k = 0; k < L.length; k++) for (let i = 0; i < P.length; i++) { const p = fra(P, i, t[k], this.p); this.costole.setMatrixAt(n++, M.compose(V.set(L[k], p[0], p[1]), Q.setFromAxisAngle(X, p[2]), UNO)) } this.costole.instanceMatrix.needsUpdate = true; this.mostrata = this.incrosta
    { const N = P.length; n = 0; for (let k = 0; k < L.length; k++) for (let i = 0; i < N; i++) { const h = lastra(((i - this.scatti[k]) % N + N) % N + k * 200, this.incrosta), v = t[k] + 0.5, p = fra(P, v < 1 ? i : (i + 1) % N, v % 1, this.p); this.lastre.setMatrixAt(n++, M.compose(V.set(L[k], p[0] + Math.cos(p[2]) * 0.012, p[1] - Math.sin(p[2]) * 0.012), Q.setFromAxisAngle(X, p[2]), h < 0.03 ? QUANTA.set(0, 0, 0) /* chiusa in un punto: schiacciata e basta resterebbe un piano senza normale, nero */ : QUANTA.set(1, h, 1))) } this.lastre.instanceMatrix.needsUpdate = true }
    if (this.ruote) { n = 0; for (let k = 0; k < 2; k++) for (const z of RUOTE.z) for (const s of [-1, 1]) { V.set(L[k] + s * RUOTE.dx, RUOTE.y, z); Q.setFromAxisAngle(X, (giri[1 - k] ?? 0) / RUOTE.r).multiply(Q1.setFromAxisAngle(SU, s > 0 ? 0 : Math.PI)); this.ruote.setMatrixAt(n, M.compose(V, Q, UNO)); this.croste.setMatrixAt(n, M.compose(V, Q.multiply(Q1.setFromAxisAngle(X, n * 2.4)), QUANTA.set(0.62 + 0.45 * lastra(n * 7 + 5, 0.35 + 0.65 * this.incrosta), 1, 1))); n++ } this.ruote.instanceMatrix.needsUpdate = this.croste.instanceMatrix.needsUpdate = true
      for (const { o, P, neve } of this.punte) { for (let k = 0; k < 2; k++) { o.setMatrixAt(k, M.compose(V.set(L[k], PUNTE.y, P.z), Q.setFromAxisAngle(X, (giri[1 - k] ?? 0) / P.r), UNO)); neve.setMatrixAt(k, M.compose(V, Q, QUANTA.set(0.86 + 0.16 * this.incrosta, 1, 1))) } o.instanceMatrix.needsUpdate = neve.instanceMatrix.needsUpdate = true } }
  }
  /** f: la fisica (fisica-mezzi.js). */
  segui(f, dt = 0) {
    if (dt) this.incrosta = carica(this.incrosta, Math.max(Math.abs(f.v), 4 * (f.pattina ?? 0)), f.T?.fresca?.(f.x, f.z) ?? 0.2, dt, f.bagnato); this.addosso.x = this.incrosta; if (this.sciNeve) for (const o of this.sciNeve) o.scale.y = 0.25 + 0.95 * this.incrosta
    const g = this.g; g.position.set(f.x, f.y - (f.sotto ?? 0), f.z); g.quaternion.setFromAxisAngle(SU, Math.PI - f.rotta).multiply(Q1.setFromEuler(E.set(-f.becco, 0, f.rollio + this.pende(f, dt), 'XYZ')))
    const t = this.telaio; t.position.y = f.molla * (this.tipo === 'gatto' ? 1 : 0.5); if (this.tipo === 'slitta') { // si ribalta sul fianco, non sul centro
      g.position.y += Math.sin(Math.min(Math.abs(f.rollio), 1.57)) * 0.48; t.rotation.x = f.aria ? 0 : -0.05 * (f.pattina ?? 0) + f.molla * 0.25; this.sterzo += (f.sterzo * 0.42 - this.sterzo) * (dt ? 1 - Math.exp(-dt * 14) : 1); this.manubrio.rotation.y = -this.sterzo * 1.15; const k = dt ? 1 - Math.exp(-dt * 22) : 1; for (const p of this.pattini) { p.rotation.y = -this.sterzo; let y = f.aria || f.giu ? -0.07 : 0; if (!f.aria && !f.giu && f.T?.h) { V.set(p.position.x, 0, p.position.z).applyQuaternion(g.quaternion).add(g.position); y = f.T.h(V.x, V.z) - V.y } p.position.y += (limita(y - t.position.y, -0.11, 0.15) - p.position.y) * k } // ogni pattino ha la sua molla e segue la neve che ha sotto: in curva quello esterno non ci entra più
      this.uno ??= [0]; this.uno[0] = f.cingolo; this.gira(this.uno) } else this.gira(f.giri ?? (this.fermo ??= [0, 0]))
    g.updateMatrixWorld()
  }
  /** La motoslitta sta distesa sul pendio anche di traverso (la fisica conta solo il ribaltarsi): quanto pende di lato. Il gatto ce l'ha già nel rollio. */
  pende(f, dt) { if (this.tipo !== 'slitta') return 0; const vuole = f.aria || f.giu ? 0 : -Math.atan(f.pende?.[1] ?? 0) * Math.max(0, 1 - Math.abs(f.rollio) * 2); this.lato ??= vuole; return this.lato += (vuole - this.lato) * (dt ? 1 - Math.exp(-dt * 12) : 1) }
  /** La lama: quota del filo da terra in metri (un po' sale dritta, un po' si rovescia indietro e tiene la neve); `scrolla` 0 … 1: il colpo che la svuota. */
  alza(b, scrolla = 0) { this.lama = b; this.pala.position.y = LAMA.perno[1] + 0.3 * b; this.pala.rotation.x = -Math.asin(limita(0.86 * b / 1.6, -0.4, 0.86)) + scrolla * 0.85; if (this.pennello) this.pennello.rotation.x = b > 0.1 ? 0.22 : 0 }
  togli() { this.scena.remove(this.g); this.costole.dispose(); this.lastre.dispose(); this.pelle.dispose(); this.croste?.dispose(); this.ruote?.dispose(); for (const q of this.punte ?? []) { q.o.dispose(); q.neve.dispose() } }
}
