// Chi va a terra non resta mai senza corpo: node prove/corpo-steso.mjs. Il materiale «da terra» entra solo quando la scheda grafica lo può disegnare.
globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ data: new Uint8ClampedArray(4 << 20), addColorStop() {} }) }), width: 0, height: 0 }), addEventListener() {} }
globalThis.window ??= globalThis
const THREE = await import('three'), { Guardia } = await import('../src/guardia.js'), { stendi } = await import('../src/corpi-pista.js')
let male = 0; const ok = (si, che) => { if (!si) male++; console.log(si ? 'ok ' : 'NO ', che) }
const pronti = new Set(), G = new Guardia({ renderBufferDirect() {}, getRenderTarget: () => null, properties: { get: () => ({}) } }); G.accesa = true; G.camera = new THREE.PerspectiveCamera()
G.vede = (m) => pronti.has(m); G.solito = () => false
const suo = new THREE.MeshStandardMaterial(), m = new THREE.Mesh(new THREE.BufferGeometry(), suo), o = { maglie: [null, m] }; pronti.add(suo)
for (let i = 0; i < 5; i++) { stendi(o, true); ok(m.material === suo, `a terra, quadro ${i}: l'altro materiale non è pronto, si vede col suo`) }
let altro = null; G.vede = (x) => { if (x !== suo) altro = x; return true }; stendi(o, true); ok(altro && m.material === altro, 'appena è pronto passa a quello da terra')
G.vede = () => { throw new Error('non si richiede più') }; stendi(o, true); ok(m.material === altro, 'e non lo richiede a ogni quadro')
stendi(o, false); ok(m.material === suo, 'quando si rialza riprende il suo')
console.log(male ? male + ' DA SISTEMARE' : 'TUTTO BENE'); process.exit(male ? 1 : 0)
