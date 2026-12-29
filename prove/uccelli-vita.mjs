// node prove/uccelli-vita.mjs — gli uccelli nel mondo vero, coi boschi e i rami veri, senza grafica: dove stanno, dove poggiano, quando scappano, dove volano, che cosa fanno col brutto tempo.
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'
import { mondoVero } from './mondo-vero.mjs'
let seme = +(process.env.SEME ?? 41); Math.random = () => (seme = (seme * 16807) % 2147483647) / 2147483647
const M = await mondoVero(); M.scena ??= new THREE.Scene()
const { FORME_BOSCO: F } = await import('../src/alberi.js'), { Uccelli } = await import('../src/uccelli.js'), { alberiVicini, dentro } = await import('../src/uccelli-appigli.js')
M.boschi.modelli = [F.abete(0, false), F.abete(1, false), F.abete(2, false), F.larice(false), F.cembro(false)].map((geometry) => ({ geometry }))
let ora = 11, meteo = 'sereno'; M.cielo = { ora: () => ora, meteo: () => meteo, notte: 0, T: { vento: 0.6 } }; M.animali = null
const L = THREE.TextureLoader.prototype; L.loadAsync = async () => new THREE.Texture(); const rete = globalThis.fetch; globalThis.fetch = async (f) => String(f).endsWith('.dat') ? new Response(readFileSync(f)) : rete(f)
const U = new Uccelli(M, { base: resolve('public/uccelli') + '/' }); await U.pronto
const conta = {}; for (const g of U.gruppi) conta[g.s] = (conta[g.s] ?? 0) + 1; console.log('gruppi', conta); assert.equal(U.disegno.specie.size, 4); for (const [s, n] of Object.entries({ corvoImperiale: 3, gipeto: 1, perniceBianca: 5, cinciaCiuffo: 20 })) assert(conta[s] >= n, `pochi: ${s} ${conta[s]}`)
const semina = (x, z) => { for (let j = Math.floor((z - 160 - M.min[1]) / 160); j <= Math.floor((z + 160 - M.min[1]) / 160); j++) for (let i = Math.floor((x - 160 - M.min[0]) / 160); i <= Math.floor((x + 160 - M.min[0]) / 160); i++) if (i >= 0 && j >= 0 && i < M.nx && j < M.nz) M.boschi.foresta(i, j) }
const via = () => { for (const g of U.gruppi) if (g.acceso) U.spegni(g) }, vai = (x, z, v = 0) => Object.assign(U.me, { x, z, y: M.altezza(x, z), v, rotta: 0 })
const guai = {}, nota = (chi, d) => { (guai[chi] ??= []).push(d) }, visti = {}, S = {}; let tempo = 0, passi = 0
const corri = (s, ogni) => { for (let k = 0; k < s * 30; k++) {
  const a = performance.now(); U.muovi(1 / 30); tempo += performance.now() - a; passi++
  for (const b of U.lista) { if (!b.vivo) continue; const q = visti[b.nome] ??= {}; q[b.modo] = (q[b.modo] ?? 0) + 1
    if (![b.x, b.y, b.z, b.C.P[0], b.C.P[30]].every(Number.isFinite)) nota(b.nome + ' non numero', b.modo)
    if (b.D < 60 && b.modo === 'posato') { const alto = b.X.O.alto * b.k, y = b.posto ? b.posto.y : M.altezza(b.x, b.z); const e = Math.abs(b.y - alto + (b.sotto ?? 0) * alto - y); if (e > 0.012) nota(b.nome + ' piedi staccati', +e.toFixed(3)) }
    if (b.modo !== 'posato') { const su = b.y - M.altezza(b.x, b.z); if (su < (b.modo === 'arriva' ? -0.02 : 0.02)) nota(b.nome + ' sotto terra', +su.toFixed(2)); if (b.t > 1.3 && b.D < 200 && k % 3 === 0) for (const a of alberiVicini(M, b.x, b.z, 7, [])) { const d = dentro(M, a, b.x, b.y, b.z), t = (b.y - a.y) / a.h; if (b.nome === 'cinciaCiuffo' ? t < 1 && Math.hypot(b.x - a.x, b.z - a.z) < 0.012 * a.h * (1 - t) : d > 0.45) nota(b.nome + (b.nome === 'cinciaCiuffo' ? ' nel tronco' : ' nella chioma'), +d.toFixed(2)) } }
    const l = b.pr; if (l && Math.hypot(b.x - l[0], b.y - l[1], b.z - l[2]) > 1.5) nota(b.nome + ' salta', [b.modo, +Math.hypot(b.x - l[0], b.y - l[1], b.z - l[2]).toFixed(2)]); b.pr = [b.x, b.y, b.z] }
  ogni?.(k / 30) } }
for (const s of ['cinciaCiuffo', 'perniceBianca', 'corvoImperiale', 'gipeto']) for (const g of U.gruppi.filter((g) => g.s === s).slice(0, s === 'gipeto' ? 1 : 6)) {
  via(); ora = 11; meteo = 'sereno'; semina(g.x, g.z); vai(g.x + 30, g.z); g.riprova = 0; U.accendi(g); if (!g.lista.length) { nota(s + ' vuoto', [g.x | 0, g.z | 0]); continue }
  corri(s === 'cinciaCiuffo' ? 40 : 100); const primo = g.lista[0]; if (s === 'perniceBianca') { // arriva chi scia
    const b = g.lista.find((q) => q.modo === 'posato') ?? primo; let volo = 0, d0 = 0; const x0 = b.x - 40, z0 = b.z; for (let k = 0; k < 240 && !volo; k++) { vai(x0 + k * 0.25, z0, 7); corri(1 / 30); if (b.modo === 'vola') { volo = 1; d0 = b.D } } if (!volo) nota('pernice non parte', b.modo); else (S.parte ??= []).push(+d0.toFixed(1)); let alta = 0; corri(14, () => { if (b.modo === 'vola') alta = Math.max(alta, b.y - M.altezza(b.x, b.z)) }); (S.quota ??= []).push(+alta.toFixed(1)); corri(16); (S.posate ??= []).push(g.lista.filter((q) => q.modo === 'posato').length + '/' + g.lista.length) }
  meteo = 'bufera'; vai(g.x + 45, g.z); corri(s === 'gipeto' ? 90 : 60); (S['bufera ' + s] ??= []).push(g.lista.filter((q) => q.modo === 'posato').length + '/' + g.lista.length)
}
console.log('modi', JSON.stringify(visti)); console.log('misure', JSON.stringify(S)); console.log('costo per passo', (tempo / passi).toFixed(3), 'ms')
for (const [k, v] of Object.entries(guai)) console.log('GUAIO', k, v.length, JSON.stringify(v.slice(0, 4)))
assert.deepEqual(Object.keys(guai), [])
console.log('bene'); process.exit(0)
