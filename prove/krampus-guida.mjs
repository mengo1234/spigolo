// La giornata dei Krampus fatta dai corpi veri, senza schermo: node prove/krampus-guida.mjs [vita|incontro]
// Chi va dove lo decide krampus.js (ramo della trama), i posti sono quelli del villaggio, i passi e i gesti sono di krampus-mosse.js.
import { existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { banco } from './gesti-nodo.mjs'
const da = (n, altro = n) => { const p = [`src/${n}.js`, `prove/uscite/trama/${altro}.js`].find(existsSync); if (!p) { console.log(`manca src/${n}.js: la prova parte quando arriva il ramo della trama`); process.exit(0) } return pathToFileURL(resolve(p)) }
const U = [da('krampus'), da('krampus-posti', 'posti')], B = await banco('.'), { Corpo } = await B.usa('movimenti'), { Posa } = await B.usa('persone-ossa'), { Mosse } = await B.usa('krampus-mosse'), { Guida } = await B.usa('krampus-guida')
const { Krampus } = await import(U[0]), { POSTI } = await import(U[1]), solo = process.argv[2], esiti = [], O = {}, DT = 1 / 60
const dice = (n, ok, x = '') => { esiti.push(ok); console.log(ok ? '✓' : '✗', n, x) }, dado = (s) => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296
function villaggio(seme, { bimbi = () => false, vicini = [] } = {}) {
  const S = { manda: [], tu: { x: POSTI.centro.x, y: 0, z: POSTI.centro.z - 40, v: 0 }, mosse: [], finite: [] }, o = { x: POSTI.centro.x, z: POSTI.centro.z }
  S.K = new Krampus({ caso: dado(seme), mondo: { bimbi }, gioco: { manda: (t, d) => { S.manda.push([t.slice(8), d]); const n = t.slice(8); for (const g of S.G ?? []) if (g.k.id === d.chi) g.sente(n, d) }, apri: null } })
  const nemico = () => ({ x: S.tu.x - o.x, y: 0, z: S.tu.z - o.z, testa: { x: S.tu.x - o.x, y: 1.6, z: S.tu.z - o.z }, petto: { x: S.tu.x - o.x, y: 1.3, z: S.tu.z - o.z }, pancia: { x: S.tu.x - o.x, y: 1.05, z: S.tu.z - o.z } })
  S.G = S.K.L.map((k, i) => { const c = new Corpo(new Posa({}, k.chi.statura), i + 2, .7); c.suolo = () => 0; const m = new Mosse(c, { seme: i + 2, evento: (n) => S.mosse.push([k.id, n]) }); return new Guida(m, k, { banda: S.K.banda, origine: o, casa: () => ({ nemico, colpisce: () => 0 }), finita: (id, v) => { S.finite.push([id, v]); S.K.finita(id, v) } }) })
  S.peggio = 0; S.dove = ''; S.via = 0; S.occhio = null; const era = S.G.map(() => null)
  S.passo = (luce = 1) => { S.K.passo(DT, S.tu, S.occhio?.(), { luce, freddo: .3 }, false); const T = { x: S.tu.x - o.x, y: 0, z: S.tu.z - o.z }; S.G.forEach((g, i) => { const mio = g.passo(DT, { tu: T, vicini: vicini.map((v) => ({ ...v, x: v.x - o.x, z: v.z - o.z })) }); if (!mio || g.K.R || g.K.c.leva) { era[i] = null; return } const c = g.K.c; S.via = Math.max(S.via, g.k.fase ? 0 : Math.hypot(g.k.x - o.x - c.x, g.k.z - o.z - c.z)); c.posa.punto(O, 'Pelvis', 0, 0, 0); const q = [O.x, O.y, O.z], e = era[i]; if (e) { const v = q.map((x, j) => x - e.p[j]), d = e.v ? Math.hypot(...v.map((x, j) => x - e.v[j])) / DT : 0; if (d > S.peggio) { S.peggio = d; S.dove = `${g.k.id} ${g.k.stato} ${g.K.stare} ${g.K.fa} a ${S.K.t.toFixed(1)}` } e.p = q; e.v = v } else era[i] = { p: q, v: null } }) }
  S.zero = () => era.fill(null); S.va = (s, l, prima) => { for (let t = 0; t < s; t += DT) { prima?.(t); S.passo(l) } }; return S
}
if (!solo || solo === 'vita') for (const seme of [3, 8]) {
  const S = villaggio(seme); for (const k of S.K.L) k.chi = { ...k.chi, sci: 0 }; const visti = {}, seduti = new Set(), ritti = {}; S.va(420, 1, () => { for (const g of S.G) { visti[g.k.stato + '/' + g.K.stare] = (visti[g.k.stato + '/' + g.K.stare] ?? 0) + DT; if (g.K.stare !== 'piedi') seduti.add(g.k.id); const k = g.k, p = k.sta; if (p && !p.piedi && g.K.stare === 'piedi' && g.K.voglia === 'piedi' && !k.fermo && !k.fase && [...S.K.banda.P.fuoco, ...S.K.banda.P.tavolo].includes(p) && Math.hypot(p.x - POSTI.centro.x - g.K.c.x, p.z - POSTI.centro.z - g.K.c.z) < .3) ritti[k.stato] = (ritti[k.stato] ?? 0) + DT } }); dice(`nessuno sta in piedi sul suo ceppo, seme ${seme}`, Object.values(ritti).every((s) => s < 3), JSON.stringify(ritti))
  dice(`sette minuti di villaggio, seme ${seme}`, seduti.size >= 5 && S.via < 7, `seduti ${seduti.size} su 7; il corpo resta entro ${S.via.toFixed(1)} m da dove lo vuole la giornata; ${JSON.stringify(Object.fromEntries(Object.entries(visti).map(([n, s]) => [n, Math.round(s)])))}`)
  dice('  nessuno strappo del bacino', S.peggio < .62, `${S.peggio.toFixed(2)} m/s in un quadro (${S.dove})`)
  S.K.L.forEach((k) => { k.b.sonno = 1; k.b.noia = 0; k.b.fame = 0; k.pensa = 0; k.tempo = 999 }); S.va(110, 0); const n = S.G.filter((g) => g.K.stare !== 'piedi' && g.k.stato === 'dorme' && g.K.q > .9).length; dice('  di notte vanno a letto', n >= 5, `${n} distesi dopo due minuti`)
}
if (!solo || solo === 'incontro') for (const id of ['zottel', 'vroni', 'murl']) for (const bimbo of [false, true]) {
  const S = villaggio(5, { bimbi: () => bimbo, vicini: bimbo ? [{ x: POSTI.fuoco.x, z: POSTI.fuoco.z - 6, bambino: true }] : [] }), g = S.G.find((q) => q.k.id === id); S.va(3); const k = g.k; S.tu.x = k.x + 5; S.tu.z = k.z - 5; for (const q of S.K.L) if (q !== k) { q.x += 300; q.fermo = true }
  S.occhio = () => { const dx = k.x - S.tu.x, dy = -.5, dz = k.z - S.tu.z, l = Math.hypot(dx, dy, dz); return { x: S.tu.x, y: 1.7, z: S.tu.z, dx: dx / l, dy: dy / l, dz: dz / l } }; S.G = [g]; S.zero()
  // il dialogo vero lo prova krampus-sfida: qui si sceglie subito di menarsi
  S.K.G.apri = () => { S.arrivo ??= Math.hypot(S.tu.x - S.K.con.x, S.tu.z - S.K.con.z); S.K.fa(S.K.con, 'mena') }; S.va(40, 1, () => { if (g.K.R && !g.K.R.giu && Math.random() < .02) g.K.prende({ che: 'gancio', dove: 'testa', x: 0, z: 1, lato: 1 }) })
  const F = S.manda.map((q) => q[0]); if (bimbo) dice(`${id} con un bambino vicino`, F.includes('inchino') && !F.includes('viene') && !S.mosse.some((q) => q[1] === 'spintone'), [...new Set(F)].join(' '))
  else dice(`${id}: lo fissi, viene, si mena, finisce`, F.includes('fissa') && F.includes('faccia') && S.arrivo < 2 && S.finite.length === 1, `arriva a ${S.arrivo?.toFixed(2)} m, ${S.finite}; strappo ${S.peggio.toFixed(2)} (${S.dove})`)
}
console.log(esiti.every(Boolean) ? 'passa' : 'NON PASSA'); process.exit(esiti.every(Boolean) ? 0 : 1)
