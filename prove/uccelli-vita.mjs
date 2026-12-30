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
const conta = {}; for (const g of U.gruppi) conta[g.s] = (conta[g.s] ?? 0) + 1; console.log('gruppi', conta); assert.equal(U.disegno.specie.size, 8); for (const [s, n] of Object.entries({ corvoImperiale: 3, gipeto: 1, perniceBianca: 5, cinciaCiuffo: 20, galloForcello: 4, picchioNero: 5, nocciolaia: 5, civettaCapogrosso: 5 })) assert(conta[s] >= n, `pochi: ${s} ${conta[s]}`)
const semina = (x, z) => { for (let j = Math.floor((z - 160 - M.min[1]) / 160); j <= Math.floor((z + 160 - M.min[1]) / 160); j++) for (let i = Math.floor((x - 160 - M.min[0]) / 160); i <= Math.floor((x + 160 - M.min[0]) / 160); i++) if (i >= 0 && j >= 0 && i < M.nx && j < M.nz) M.boschi.foresta(i, j) }
const via = () => { for (const g of U.gruppi) if (g.acceso) U.spegni(g) }, vai = (x, z, v = 0) => Object.assign(U.me, { x, z, y: M.altezza(x, z), v, rotta: 0 })
const guai = {}, nota = (chi, d) => { (guai[chi] ??= []).push(d) }, visti = {}, S = {}; let tempo = 0, passi = 0
const corri = (s, ogni) => { for (let k = 0; k < s * 30; k++) {
  const a = performance.now(); U.muovi(1 / 30); tempo += performance.now() - a; passi++
  for (const b of U.lista) { if (!b.vivo) continue; const q = visti[b.nome] ??= {}; q[b.modo] = (q[b.modo] ?? 0) + 1
    if (![b.x, b.y, b.z, b.C.P[0], b.C.P[30]].every(Number.isFinite)) nota(b.nome + ' non numero', b.modo)
    if (b.D < 60 && b.modo === 'posato') { const alto = b.X.O.alto * b.k, y = b.posto ? b.posto.y : M.altezza(b.x, b.z); if (b.posto?.tronco) { const asse = Math.hypot(b.posto.x - b.x, b.posto.z - b.z); if (asse > 0.01 || !b.C.parete) nota('picchio staccato dal tronco', +asse.toFixed(3)) } const e = Math.abs(b.y - alto + (b.sotto ?? 0) * alto - y); if (e > 0.012) nota(b.nome + ' piedi staccati', +e.toFixed(3)) }
    if (b.modo !== 'posato') { const su = b.y - M.altezza(b.x, b.z); if (su < (b.modo === 'arriva' ? -0.02 : 0.02)) nota(b.nome + ' sotto terra', +su.toFixed(2)); if (b.t > 1.3 && b.D < 200 && k % 3 === 0) for (const a of alberiVicini(M, b.x, b.z, 7, [])) { const d = dentro(M, a, b.x, b.y, b.z), t = (b.y - a.y) / a.h; const fra = !!b.S.fitto || b.nome === 'cinciaCiuffo'; if (fra ? t < 1 && !(b.via?.p.tronco && b.via.p.A.x === a.x && b.via.p.A.z === a.z) /* ci si sta posando */ && Math.hypot(b.x - a.x, b.z - a.z) < 0.012 * a.h * (1 - t) : d > 0.45) nota(b.nome + (fra ? ' nel tronco' : ' nella chioma'), fra ? [+d.toFixed(2), b.modo, b.via && +(b.via.t / b.via.T).toFixed(2), b.via && +Math.hypot(b.via.p.x - a.x, b.via.p.z - a.z).toFixed(2)] : [+d.toFixed(2), b.modo, +b.t.toFixed(1), +su.toFixed(1), +b.vy.toFixed(1), b.via && +(b.via.t / b.via.T).toFixed(2), b.via && +Math.hypot(b.via.p.x - a.x, b.via.p.z - a.z).toFixed(1)]) } }
    const l = b.pr; if (l && Math.hypot(b.x - l[0], b.y - l[1], b.z - l[2]) > 1.5) nota(b.nome + ' salta', [b.modo, +Math.hypot(b.x - l[0], b.y - l[1], b.z - l[2]).toFixed(2)]); b.pr = [b.x, b.y, b.z] }
  ogni?.(k / 30) } }
for (const s of ['cinciaCiuffo', 'perniceBianca', 'corvoImperiale', 'gipeto']) for (const g of U.gruppi.filter((g) => g.s === s).slice(0, s === 'gipeto' ? 1 : 6)) {
  via(); ora = 11; meteo = 'sereno'; semina(g.x, g.z); vai(g.x + 30, g.z); g.riprova = 0; U.accendi(g); if (!g.lista.length) { nota(s + ' vuoto', [g.x | 0, g.z | 0]); continue }
  corri(s === 'cinciaCiuffo' ? 40 : 100); const primo = g.lista[0]; if (s === 'perniceBianca') { // arriva chi scia
    const b = g.lista.find((q) => q.modo === 'posato') ?? primo; let volo = 0, d0 = 0; const x0 = b.x - 40, z0 = b.z; for (let k = 0; k < 240 && !volo; k++) { vai(x0 + k * 0.25, z0, 7); corri(1 / 30); if (b.modo === 'vola') { volo = 1; d0 = b.D } } if (!volo) nota('pernice non parte', b.modo); else (S.parte ??= []).push(+d0.toFixed(1)); let alta = 0; corri(14, () => { if (b.modo === 'vola') alta = Math.max(alta, b.y - M.altezza(b.x, b.z)) }); (S.quota ??= []).push(+alta.toFixed(1)); corri(16); (S.posate ??= []).push(g.lista.filter((q) => q.modo === 'posato').length + '/' + g.lista.length) }
  meteo = 'bufera'; vai(g.x + 45, g.z); corri(s === 'gipeto' ? 90 : 60); (S['bufera ' + s] ??= []).push(g.lista.filter((q) => q.modo === 'posato').length + '/' + g.lista.length)
}
// il secondo gruppo: ora giusta, scatto davanti a chi arriva, riparo
for (const s of ['galloForcello', 'picchioNero', 'nocciolaia', 'civettaCapogrosso']) for (const g of U.gruppi.filter((g) => g.s === s).slice(0, 6)) {
  via(); meteo = 'sereno'; ora = s === 'civettaCapogrosso' ? 20 : s === 'galloForcello' ? 8 : 11; semina(g.x, g.z); vai(g.x + 60, g.z); g.riprova = 0; U.contaCielo = -1; U.muovi(1 / 30); via(); g.riprova = 0; U.accendi(g); if (!g.lista.length) { nota(s + ' vuoto', [g.x | 0, g.z | 0]); continue }
  corri(80); if (s === 'galloForcello') { if (g.lista.some((b) => b.modo === 'posato' && b.sotto > 0.5)) nota('forcello: a mangiare e sta in buca', 1); ora = 12; corri(15); const n = g.lista.filter((b) => b.sotto > 1.9).length; (S.buche ??= []).push(n + '/' + g.lista.length) }
  const b = g.lista.find((q) => q.modo === 'posato'); if (b) { let via_ = 0; const x0 = b.x - 60, z0 = b.z; for (let k = 0; k < 300 && !via_; k++) { vai(x0 + k * 0.25, z0, 7); corri(1 / 30); if (b.modo !== 'posato') via_ = b.D } (S['via ' + s] ??= []).push(+via_.toFixed(1)); corri(20) }
  meteo = 'bufera'; vai(g.x + 60, g.z); corri(60); (S['bufera ' + s] ??= []).push(g.lista.filter((q) => q.modo === 'posato').length + '/' + g.lista.length)
}
{ via(); ora = 12; meteo = 'sereno'; const g = U.gruppi.find((g) => g.s === 'civettaCapogrosso'); vai(g.x + 20, g.z); g.riprova = 0; U.contaCielo = -1; corri(5); if (g.acceso) nota('civetta di giorno', 1) }
// chi è colpito in volo cade fino a terra, chi non è dei nostri non lo tocchiamo
for (const s of ['corvoImperiale', 'perniceBianca', 'nocciolaia']) { via(); ora = 11; meteo = 'sereno'; const g = U.gruppi.find((g) => g.s === s && g.n); semina(g.x, g.z); vai(g.x + 30, g.z); g.riprova = 0; U.accendi(g); corri(2); const b = g.lista[0]; if (!b) continue; if (b.modo !== 'vola') { U.fuggi(b); corri(2.5) }
  const come = { chi: 'animale', rif: b, x: b.x, y: b.y, z: b.z, vx: 30, vz: 0, come: 'sparo' }; if (U.colpito({ ...come, rif: {} })) nota('prende un estraneo', s); if (!U.colpito(come) || b.vivo) nota(s + ' non colpito', b.modo); let k = 0; while (!b.giu && k++ < 600) U.muovi(1 / 30); const su = b.y - M.altezza(b.x, b.z); if (!b.giu || Math.abs(su) > 0.4) nota(s + ' resta in aria', +su.toFixed(2)) }
console.log('modi', JSON.stringify(visti)); console.log('misure', JSON.stringify(S)); console.log('costo per passo', (tempo / passi).toFixed(3), 'ms')
for (const [k, v] of Object.entries(guai)) console.log('GUAIO', k, v.length, JSON.stringify(v.slice(0, 4)))
assert.deepEqual(Object.keys(guai), [])
console.log('bene'); process.exit(0)
