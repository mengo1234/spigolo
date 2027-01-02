// I programmi mai usati si assaggiano prima che la camera ci arrivi, e girandosi ne compaiono pochi per fotogramma (src/guardia.js, `assaggia`): node prove/guardia-assaggi.mjs
import { BufferAttribute, BufferGeometry, Camera, Mesh, MeshStandardMaterial, Scene } from 'three'
import { Guardia } from '../src/guardia.js'
let no = 0; const ok = (n, v) => { console.log(v ? 'ok' : 'NO', n); if (!v) no++ }
const P = new WeakMap(), props = { get: (m) => { let p = P.get(m); if (!p) P.set(m, (p = {})); return p } }, usati = new Set(); let primi = 0, disegni = [], lungo = []
const cerca = (m) => { const p = props.get(m); p.programs ??= new Map(); const k = m.customProgramCacheKey(); if (!p.programs.has(k)) p.programs.set(k, { k, isReady: () => true, getUniforms() {}, getAttributes() {} }); p.currentProgram = p.programs.get(k); p.uniforms ??= {}; p.__version = m.version; return p }
const r = { properties: props, getRenderTarget: () => null, setRenderTarget() {}, initTexture() {}, compile(o) { o.traverse?.((q) => q.material && cerca(q.material)) }, getContext: () => ({ fenceSync: () => 1, getSyncParameter: () => 1, SIGNALED: 1, deleteSync() {} }),
  renderBufferDirect(c, s, g, m, o) { const q = cerca(m).currentProgram; if (!usati.has(q)) { usati.add(q); primi++ } disegni.push(o); lungo.push(g.drawRange.count) } }
const G = new Guardia(r), scena = new Scene(), cam = new Camera(), N = 30, forma = () => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(90), 3)); return g }
const cose = Array.from({ length: N }, (_, i) => { const m = new MeshStandardMaterial(), k = 'cosa' + i; m.customProgramCacheKey = () => k; const o = new Mesh(forma(), m); o.position.z = -N + i; scena.add(o); cerca(m); return o }); scena.updateMatrixWorld(true); G.pronti(cose)
const quadro = (vede, quanti, ms = 16) => { primi = 0; disegni = []; lungo = []; G.finisci(9); G.ora = scena; G.viva = G.accesa = true; const via = G.assaggia(scena, cam, quanti, ms), L = [...scena.children]; for (const o of L) if (o.assaggio || vede.includes(o)) r.renderBufferDirect(cam, scena, o.geometry, o.material, o, null); via(); G.viva = false; G.passo(9) }
quadro([], 1); ok('un assaggio per volta, tre vertici', primi === 1 && lungo.join() === '3'); ok('la scena resta com\'era', scena.children.length === N && cose.every((o) => o.geometry.drawRange.count === Infinity && o.visible && o.material))
ok('prima il più vicino', Object.getPrototypeOf(disegni[0]) === cose.at(-1))
quadro(cose, 0); ok('girandosi, pochi nuovi nello stesso fotogramma', primi > 0 && primi <= G.insieme); ok('chi manca si dichiara', G.saltati > 0 || G.mancano > 0)
let k = 0; while (usati.size < N && k++ < 60) quadro(cose, 0); ok('poi ci sono tutti', usati.size === N); quadro(cose, 0); ok('e restano', disegni.length === N && primi === 0)
quadro([], 5); ok('chi è già usato non si assaggia più', disegni.length === 0)
{ const m = new MeshStandardMaterial(), o = new Mesh(forma(), m); m.customProgramCacheKey = () => 'tardi'; scena.add(o); G.pronti([o]); const c = r.compile; let si = false; r.compile = () => {}; G.stati.get(m)?.clear?.(); G.stato(m).clear(); quadro([], 1); ok('chi non è ancora pronto torna in coda', G.assaggi.some((q) => q[1] === m)); void si; r.compile = c }
{ G.dietro = true; G.assaggi.length = 0; const o = new Mesh(forma(), new MeshStandardMaterial()); cerca(o.material); scena.add(o); G.pronti([o]); G.dal = performance.now(); ok('dietro al sipario si aspetta chi è vicino', !G.libera); G.dal -= 11000; ok('ma non all\'infinito', !G.assetato); G.dietro = false; ok('mentre si gioca non si aspetta nessuno', !G.assetato) }
console.log(no ? `${no} NO` : 'TUTTO BENE'); process.exit(no ? 1 : 0)
