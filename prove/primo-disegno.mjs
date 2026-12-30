// node prove/primo-disegno.mjs
// In copertina niente si disegna finché il suo programma non è pronto, e la valle si mostra solo quando c'è tutto (Scena.anteprima); il sipario aspetta neve e sciatore (Guardia.manca).
// Un disegnatore finto: ogni programma si cuoce in 300 ms, e disegnarlo prima è un errore.
import { BoxGeometry, Group, Mesh, MeshStandardMaterial, PerspectiveCamera, Scene } from 'three'
globalThis.document = { body: { dataset: { schermo: 'casa' }, classList: { contains: () => false } }, createElement: () => ({ getContext: () => null, style: {} }), addEventListener() {} }
globalThis.addEventListener ??= () => {}; globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} }
await import('./giocatore-nodo.mjs').catch(() => {}); document.body = { dataset: { schermo: 'casa' }, classList: { contains: () => false } }
const { Guardia } = await import('../src/guardia.js'), { Scena } = await import('../src/scena.js')
let no = 0; const ok = (n, v) => { console.log(v ? 'ok' : 'NO', n); if (!v) no++ }
const CUOCE = 300, P = new Map(), prop = (m) => { if (!P.has(m)) P.set(m, {}); return P.get(m) }
let presto = 0, disegnati = 0
const gl = { isContextLost: () => false, fenceSync: () => null }
const r = {
  info: { programs: [], reset() {} }, getContext: () => gl, properties: { get: prop }, getRenderTarget: () => null, setRenderTarget() {}, initTexture(t) { prop(t).__webglTexture = {} },
  compile(g) { g.traverse((o) => { const p = prop(o.material); if (p.programs) return; const t = performance.now(), q = { isReady: () => performance.now() - t > CUOCE, getUniforms() { if (!q.isReady()) presto++ }, getAttributes() {} }; p.programs = new Map([['a', q]]); p.currentProgram = q }) },
  renderBufferDirect(c, s, g, m) { disegnati++; if (!prop(m).currentProgram?.isReady()) presto++ },
}
const s = new Scene(), c = new PerspectiveCamera(), mio = new Group(), neve = new MeshStandardMaterial(); s.add(mio)
for (let i = 0; i < 20; i++) s.add(new Mesh(new BoxGeometry(), new MeshStandardMaterial()))
const terra = new Mesh(new BoxGeometry(), neve); s.add(terra); mio.add(new Mesh(new BoxGeometry(), new MeshStandardMaterial()))
const guardia = new Guardia(r); guardia.mio = mio
const scena = Object.assign(Object.create(Scena.prototype), { s, c, r, mondo: {}, maestro: {}, modo: 'casa', guardia, macchina: {}, crono: { stop() {} }, lavori: [], bloccaQualita: true, passo() {}, ritrae() { s.traverseVisible((o) => { if (o.material) r.renderBufferDirect(c, s, o.geometry, o.material, o) }) } })
scena.disegna(0); ok('com\'era: al primo disegno si pretendeva tutto subito (' + presto + ')', presto === 22)
P.clear(); presto = disegnati = 0; scena.guardia.stati = new WeakMap()
const t0 = performance.now(), via = scena.anteprima(); ok('mentre cuoce mancano la neve e chi gioca', guardia.manca(neve)); await via
ok('nessun programma preteso prima che fosse pronto', presto === 0); ok('finisce appena tutto è pronto', guardia.libera && performance.now() - t0 < CUOCE * 5); ok('poi non manca più niente', !guardia.manca(neve))
disegnati = 0; scena.disegna(0); ok('il primo quadro mostrato è completo', disegnati === 22 && presto === 0)
const tardi = new Mesh(new BoxGeometry(), new MeshStandardMaterial()); s.add(tardi); disegnati = 0; scena.disegna(0); ok('chi arriva dopo, in copertina, aspetta il suo turno', disegnati === 22 && presto === 0 && !guardia.manca(neve))
// un programma che non arriva mai: la valle si mostra lo stesso, e il sipario si alza lo stesso
const mai = new Mesh(new BoxGeometry(), neve.clone()); prop(mai.material).programs = new Map([['a', { isReady: () => false, getUniforms() { presto++ }, getAttributes() {} }]]); prop(mai.material).currentProgram = { isReady: () => false }; mio.add(mai); presto = 0
const t1 = performance.now(); await scena.anteprima(600); const d = performance.now() - t1; ok('scaduto il tempo si va avanti (' + Math.round(d) + ' ms), senza pretenderlo', d >= 600 && d < 1200 && presto === 0)
guardia.chiuso = 0; ok('il sipario aspetta chi gioca', guardia.trattiene(neve, 16)); ok('un\'ora a scheda nascosta non consuma l\'attesa', guardia.trattiene(neve, 3.6e6)); let n = 0; while (guardia.trattiene(neve, 1000) && n < 100) n++; ok('ma dopo 45 s di quadri si gioca lo stesso (' + n + ')', n > 25 && n < 40)
process.exit(no ? 1 : 0)
