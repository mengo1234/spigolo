// node prove/alberi-case.mjs [--senza] — nessuna pianta dentro un edificio né nel passaggio davanti a una porta, su tutto il mondo: case del paese, rifugi, capannoni delle stazioni, casette degli gnomi.
// Muri e porte sono quelli montati davvero, non quelli della regola. --senza: semina senza la regola (src/pianta-libera.js) e dice quante ne trova.
import assert from 'node:assert/strict'
import { mondoVero } from './mondo-vero.mjs'
globalThis.ImageData ??= class { constructor(a, b, c) { if (typeof a === 'number') { this.width = a; this.height = b; this.data = new Uint8ClampedArray(a * b * 4) } else { this.data = a; this.width = b; this.height = c } } }
const M = await mondoVero(), { Paese } = await import('../src/paese.js'), { Percorsi } = await import('../src/percorsi-segreti.js'), { costruisci } = await import('../src/officina-case.js'), { dentro, davanti } = await import('../src/pianta-libera.js')
M.paese = new Paese(M); new Percorsi(M); if (process.argv.includes('--senza')) M.boschi.vieta = () => false
const muri = [], porte = [], muro = (di, x, z, g, w, d) => muri.push({ di, x, z, c: Math.cos(g), s: Math.sin(g), w, d }), soglie = (di, x0, z0, rot, L) => { const k = Math.cos(rot), s = Math.sin(rot); for (const [x, z, nx, nz, m] of L) porte.push({ di, p: [x0 + x * k + z * s, z0 - x * s + z * k, nx * k + nz * s, -nx * s + nz * k, m] }) }
for (const e of M.paese.edifici) muri.push({ di: 'paese', ...e })
for (const q of M.paese.quartiere.lista) for (const { c, che, dato } of q.case) soglie(`paese, ${c.nome ?? che}`, c.x, c.z, c.giro, costruisci({ tipo: 'isolato', case: [{ che, dato, c, x: 0, y: 0, z: 0, giro: 0 }] }).terra.soglie)
for (const c of M.case) { M.costruisciCasa(c); const k = Math.cos(c.rot), s = Math.sin(c.rot); for (const m of c.terra.muri) muro(c.n, c.p[0] + m.x * k + m.z * s, c.p[1] - m.x * s + m.z * k, c.rot + m.g, m.w, m.d); soglie(c.n, c.p[0], c.p[1], c.rot, c.terra.soglie) }
for (const i of M.impianti) for (const { capo, D, x, z } of i.annessi) { const v = capo === 'valle' ? -1 : 1; muro(`stazione ${i.nome}`, x, z, Math.atan2(i.ux * v, i.uz * v) + (D.giro ?? 0), D.w / 2, D.d / 2) }
assert.equal(M.casette.length, 3); for (const [i, { x, z, k, giro }] of M.casette.entries()) { const n = ['Stella', 'Luna', 'Abete'][i], s = Math.sin(giro), c = Math.cos(giro); muro(n, x, z, giro, 1.45 * k, 1.45 * k); porte.push({ di: n, p: [x + 1.2 * k * s, z + 1.2 * k * c, s, c, 0.5 * k] }) }
const celle = new Map(); let n = 0; const metti = (che, a, passo) => { for (let i = 0; i < a.length; i += passo, n++) { const t = [che, a[i], a[i + 2], a[i + 3]], k = Math.floor(t[1] / 16) * 65536 + Math.floor(t[2] / 16); (celle.get(k) ?? celle.set(k, []).get(k)).push(t) } }
let ms = 0, peggio = 0; if (!process.argv.includes('--senza')) { const vero = (await import('../src/pianta-libera.js')).piantaLibera(M); M.boschi.vieta = (x, z) => { const a = performance.now(), v = vero(x, z), t = performance.now() - a; ms += t; peggio = Math.max(peggio, t); return v } }
for (let j = 0; j < M.nz; j++) for (let i = 0; i < M.nx; i++) { const k = j * 100 + i; metti('albero', M.boschi.foresta(i, j), 5); const q = M.boschi.piante.get(k); metti('alberello', q.giovani, 8); metti('cespuglio', q.cespi, 8); metti('tronco a terra', q.legna, 8) }
const attorno = function * (x, z, r) { for (let a = Math.floor((x - r) / 16); a <= Math.floor((x + r) / 16); a++) for (let b = Math.floor((z - r) / 16); b <= Math.floor((z + r) / 16); b++) yield* celle.get(a * 65536 + b) ?? [] }, trovate = new Map()
for (const e of muri) for (const t of attorno(e.x, e.z, Math.hypot(e.w, e.d) + 1)) if (dentro(e, t[1], t[2])) trovate.set(t, 'dentro ' + e.di)
for (const { di, p } of porte) for (const t of attorno(p[0], p[1], 8)) if (!trovate.has(t) && davanti(p, t[1], t[2])) trovate.set(t, 'davanti alla porta di ' + di)
console.log(`${muri.length} muri, ${porte.length} porte, ${n} piante: ${trovate.size} di troppo; la regola costa ${ms.toFixed(0)} ms per tutto il mondo, ${peggio.toFixed(1)} la volta peggiore`); for (const [t, dove] of trovate) console.log(`  ${t[0]} di ${t[3].toFixed(1)} m in ${t[1].toFixed(1)}, ${t[2].toFixed(1)}: ${dove}`)
assert.ok(muri.length > 250 && porte.length > 250 && n > 2e5, 'manca qualcosa da controllare'); if (!process.argv.includes('--senza')) assert.equal(trovate.size, 0)
process.exit(0)
