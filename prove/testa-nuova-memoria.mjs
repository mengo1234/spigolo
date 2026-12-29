// Quanta memoria della scheda grafica prendono le teste nuove: una e tutte e dodici. node prove/testa-nuova-memoria.mjs [intere: come se la scheda non leggesse il BC7]
import * as THREE from 'three'
import { readFile } from 'node:fs/promises'
import { K } from './figure-tela.mjs'
globalThis.fetch = async (f) => new Response(await readFile(f.startsWith('/') ? 'public' + f : f))
const misure = (b) => { if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)]; let i = 2; while (i < b.length) { const m = b[i + 1], n = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + n } }
THREE.TextureLoader.prototype.loadAsync = async (u) => { const t = new THREE.Texture(), [w, h] = misure(await readFile('public' + u)); t.image = { width: w, height: h }; t.name = u.split('/').pop(); return t }
const { TestaNuova } = await import('../src/testa-nuova.js'), NOMI = ['toni', 'sepp', 'rudi', 'kassian', 'loris', 'fumagalli', 'cardamone', 'milo', 'volpe', 'greta', 'ilse', 'ragazza'], MB = 1048576, buf = new Set(), img = new Map(), righe = []; let mosse = 0, insieme = 0
for (const n of NOMI) {
  const t = await TestaNuova.nasce(n); let g = 0, mo = 0
  for (const m of t.maglie) { const G = m.geometry; for (const a of [...Object.values(G.attributes), ...m.userData.idx.filter(Boolean)]) { const A = a.array; if (buf.has(a)) continue; buf.add(a); g += A.byteLength }
    const q = G.morphAttributes, k = q.position?.length ?? 0; if (k && !buf.has(q.position)) { buf.add(q.position); mo += k * G.attributes.position.count * (q.normal ? 2 : 1) * 16 } /* three.js: una immagine di numeri interi per geometria, 16 byte a punto */
    for (const v of [...Object.values(m.material), ...Object.values(m.material.userData)]) if (v?.isTexture && v.image?.width) img.set(v, v.image.width * v.image.height * (/\.jpg/.test(v.name) && !process.argv.includes('intere') ? 1 : 4) * 4 / 3) }
  for (const p of Object.values(t.C.pezzi)) for (const v of [p.trame?.value, p.trame?.norme?.value]) if (v && !buf.has(v)) { buf.add(v); mo += v.image.data.byteLength; insieme += v.image.data.byteLength }
  mosse += mo; righe.push([n, g / MB, mo / MB]); if (n === 'toni') globalThis.una = [...img.values()].reduce((a, b) => a + b, 0) / MB
}
const immagini = [...img.values()].reduce((a, b) => a + b, 0) / MB, forme = righe.reduce((a, r) => a + r[1], 0), mo = mosse / MB
for (const r of righe) console.log(r[0].padEnd(10), 'forme MB', r[1].toFixed(1), 'mosse MB', r[2].toFixed(1))
console.log('una testa: immagini', una.toFixed(0), 'forme+mosse', (righe[0][1] + righe[0][2]).toFixed(0), 'MB'); console.log('dodici teste: immagini', immagini.toFixed(0), 'forme', forme.toFixed(0), 'mosse', mo.toFixed(0), 'totale', (immagini + forme + mo).toFixed(0), 'MB'); for (const [t, b] of img) console.log('  ', t.name, (b / MB).toFixed(1)); { const { grana } = await import('../src/pelle-dodici.js'); console.log('trame delle mosse in comune', (insieme / MB).toFixed(1), 'MB; grana della pelle', (grana().image.data.byteLength * 4 / 3 / MB).toFixed(2), 'MB') } process.exit()
