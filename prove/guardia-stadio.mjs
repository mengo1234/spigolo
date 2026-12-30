// La gente passa dal programma svelto all'intero senza che nessuno nasca a metà disegno e senza che nessuno sparisca (src/guardia.js, `cambiaInsieme`), con un disegnatore finto: node prove/guardia-stadio.mjs
import { BufferAttribute, BufferGeometry, Camera, Mesh, MeshStandardMaterial } from 'three'
import { Guardia, cambiaInsieme } from '../src/guardia.js'
import * as K from '../src/persone-corpo.js'
let no = 0; const ok = (n, v) => { console.log(v ? 'ok' : 'NO', n); if (!v) no++ }
// come three.js: i programmi sono in comune, uno per chiave; dentro la chiave ci sono materiale, ombra ricevuta, scena e bersaglio. Uno che manca al disegno si compila lì e ferma tutto (`fermi`)
let P = new WeakMap(), tutti = new Map(), lenti = false, bersaglio = null, fermi = [], fatti = []
const props = { get: (m) => { let p = P.get(m); if (!p) P.set(m, (p = {})); return p } }
const cerca = (o, m, scena, blocca) => { const k = [m.customProgramCacheKey(), Object.keys(m.defines ?? {}).sort(), m.side, o.receiveShadow, !!o.geometry.attributes.uv, scena.id, !!bersaglio].join('|'), p = props.get(m); p.programs ??= new Map(); let q = tutti.get(k); if (!q) { tutti.set(k, (q = { k, pronto: !lenti, isReady() { return this.pronto }, getUniforms() {}, getAttributes() {} })); if (blocca) fermi.push(k) } p.programs.set(k, q); p.currentProgram = q; return q }
const r = { properties: props, getRenderTarget: () => bersaglio, setRenderTarget(t) { bersaglio = t }, initTexture() {}, getContext: () => ({ fenceSync: () => 1, getSyncParameter: () => 1, SIGNALED: 1, deleteSync() {} }), compile: (o, c, s) => o.traverse((q) => cerca(q, q.material, s, false)),
  renderBufferDirect(c, s, g, m, o) { const q = cerca(o, m, s, true); if (!q.pronto) fermi.push('aspetta ' + q.k); fatti.push([o, q.k]) } }
const G = new Guardia(r), monte = { id: 1 }, casa = { id: 2 }, cam = new Camera(), specchio = { texture: {} }
const forma = (uv) => { const g = new BufferGeometry(); for (const [n, q] of [['position', 3], ['normal', 3], ...(uv ? [['uv', 2]] : [])]) g.setAttribute(n, new BufferAttribute(new Float32Array(q * 3), q)); return g }
K.passaA({ RIPIEGO: '' }); const A = K.materiale().m, B = K.materiale().m; B.side = 0
const uno = new Mesh(forma(), A), due = new Mesh(forma(true), A), tre = new Mesh(forma(), B); uno.receiveShadow = tre.receiveShadow = true
let lista = [[uno, monte, null], [uno, monte, specchio], [due, monte, null], [tre, casa, null]]
const quadro = () => { fatti = []; G.finisci(9); G.accesa = true; for (const [o, s, t] of lista) { G.ora = s; G.viva = true; bersaglio = t; r.renderBufferDirect(cam, s, o.geometry, o.material, o, null); bersaglio = null; G.viva = false } G.passo(9) }
const cuoce = () => { for (const q of tutti.values()) q.pronto = true }, respiro = () => new Promise((f) => setTimeout(f, 5))
for (let i = 0; i < 6; i++) quadro(); ok('con lo svelto si vedono tutti', fatti.length === 4 && fermi.length === 0)
{ // il caso di «Spigolo L»: svelto pronto, poi i soli defines cambiati e la versione che sale. L'intero deve restare in attesa finché non è pronto davvero, e non nascere a metà disegno
  const m = new MeshStandardMaterial(), o = new Mesh(forma(), m); m.customProgramCacheKey = () => 'uguale'; m.defines = { RIPIEGO: '' }; const era = lista; lista = [[o, monte, null]]; for (let i = 0; i < 4; i++) quadro(); const prima = fatti.length === 1
  lenti = true; m.defines = { CON_FERITE: '' }; m.needsUpdate = true; let mai = true; for (let i = 0; i < 6; i++) { quadro(); mai &&= !fatti.length } ok('stesso nome, define diversi: l\'intero resta in attesa', prima && mai && !fermi.length); cuoce(); for (let i = 0; i < 4; i++) quadro(); ok('e quando è pronto si vede', fatti.length === 1); lenti = false; lista = era; for (let i = 0; i < 3; i++) quadro() }
const gemella = (m) => { const g = new MeshStandardMaterial().copy(m), d = { ...m.defines }; delete d.RIPIEGO; g.defines = { ...d, CON_FERITE: '' }; g.customProgramCacheKey = m.customProgramCacheKey; return g }
{ lenti = true; let passato = false, fine = null; cambiaInsieme(K.stoffe, gemella, () => { passato = true; K.passaA({ CON_FERITE: '' }) }).then((L) => (fine = L)); let sempre = true
  for (let i = 0; i < 40; i++) { quadro(); sempre &&= fatti.length === lista.length; await respiro() }
  ok('mentre l\'intero si prepara restano tutti, con lo svelto', sempre && !passato && fatti.every(([, k]) => k.includes('RIPIEGO'))); ok('si preparano tutti i modi in cui la gente è stata disegnata', [...tutti.keys()].filter((k) => k.startsWith('persone') && k.includes('CON_FERITE')).length === 4)
  const quattro = new Mesh(forma(true), B); lenti = false; lista.push([quattro, monte, null]); for (let i = 0; i < 4; i++) quadro(); lenti = true; ok('uno arrivato intanto si vede', fatti.length === 5)
  cuoce(); let buchi = 0; for (let i = 0; i < 80 && !fine; i++) { quadro(); buchi += fatti.length !== lista.length; await respiro(); if (i === 40) cuoce() } for (let i = 0; i < 5; i++) { quadro(); buchi += fatti.length !== lista.length }
  ok('poi passano tutti insieme', passato && fine?.length === 2 && fatti.every(([, k]) => k.includes('CON_FERITE'))); ok('nel passaggio non sparisce nessuno', buchi === 0); ok('e niente nasce a metà disegno', fermi.length === 0); if (fermi.length) console.log(fermi) }
{ // un modo mai visto prima, dopo il passaggio: aspetta il suo turno, non ferma la pagina
  const nuovo = new Mesh(forma(), A); lista = [[nuovo, monte, null]]; lenti = true; for (let i = 0; i < 4; i++) quadro(); ok('chi arriva dopo in un modo nuovo aspetta senza fermare', !fatti.length && !fermi.length); cuoce(); for (let i = 0; i < 3; i++) quadro(); ok('e poi compare', fatti.length === 1) }
{ // scheda persa a metà preparazione: si ricomincia, non si passa a un programma che non c'è più
  K.passaA({ RIPIEGO: '' }); lista = [[uno, monte, null]]; lenti = false; for (let i = 0; i < 5; i++) quadro(); tutti.clear(); lenti = true; let passato = false; const via = cambiaInsieme(K.stoffe, gemella, () => { passato = true; K.passaA({ CON_FERITE: '' }) })
  for (let i = 0; i < 20; i++) { quadro(); await respiro() } G.persa = true; tutti.clear(); P = new WeakMap(); await respiro(); G.ripristina(); lenti = false; for (let i = 0; i < 4; i++) quadro(); lenti = true; for (let i = 0; i < 60; i++) { quadro(); await respiro() }
  ok('scheda persa: aspetta il programma rifatto', !passato); cuoce(); for (let i = 0; i < 60 && !passato; i++) { quadro(); await respiro() } await via; fermi = []; quadro(); ok('poi passa, senza fermi', passato && !fermi.length) }
{ // arrivano sempre modi nuovi, che non finiscono mai: dopo il tetto si passa con quelli pronti, e gli altri aspettano senza fermare nessuno
  K.passaA({ RIPIEGO: '' }); lista = [[uno, monte, null]]; lenti = false; for (let i = 0; i < 5; i++) quadro(); for (const k of [...tutti.keys()]) if (k.includes('CON_FERITE')) tutti.delete(k); let passato = false, n = 10; const via = cambiaInsieme(K.stoffe, gemella, () => { passato = true; K.passaA({ CON_FERITE: '' }) }, undefined, 300)
  for (let i = 0; i < 6; i++) { quadro(); await respiro() } cuoce(); for (let i = 0; i < 100 && !passato; i++) { lenti = false; lista.push([uno, { id: n++ }, null]); quadro(); lenti = true; await respiro(); for (const [k, q] of tutti) if (k.includes('CON_FERITE') && !k.split('|')[5].match(/^1$/)) q.pronto = false } await via; fermi = []; lista = [[uno, monte, null]]; quadro(); ok('col tetto si passa anche se arrivano sempre modi nuovi', passato && fatti.length === 1 && fatti[0][1].includes('CON_FERITE') && !fermi.length) }
{ let detto = false; K.passaA({ RIPIEGO: '' }); lenti = true; const L = await cambiaInsieme(K.stoffe, gemella, () => (detto = true), () => true); ok('se la gente non c\'è più si smette', L === null && !detto) }
console.log(no ? `${no} NO` : 'TUTTO BENE'); process.exit(no ? 1 : 0)
