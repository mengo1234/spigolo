// Le facce nuove con le mosse vere del gioco, da guardare in Blender: node prove/forma-viso.mjs <cartella> greta,rudi riposo,contento
import * as THREE from 'three'
import { readFile, writeFile } from 'node:fs/promises'
import './figure-tela.mjs'
globalThis.fetch = async (f) => new Response(await readFile(f.startsWith('/') ? 'public' + f : f)); THREE.TextureLoader.prototype.loadAsync = async () => new THREE.Texture()
const { TestaNuova, mosseDa } = await import('../src/testa-nuova.js'), { Volto } = await import('../src/volto-vivo.js'), { MOSSE } = await import('../src/volti.js')
const [, , D, chi, stati] = process.argv, U = { riposo: {}, contento: { sorriso: .8 }, felice: { sorriso: 1 }, ride: { sorriso: 1 }, triste: { triste: 1 } }, L = []
for (const n of chi.split(',')) for (const s of stati.split(',')) {
  const t = await TestaNuova.nasce(n), V = new Volto(n === 'ragazza' ? 'thea' : n); let o; for (let k = 0; k < 90; k++) o = V.passo(1 / 60, { umore: U[s], freddo: .2, ride: s === 'ride' }); const v = new Float32Array(9); v.set(o.w); v[MOSSE.palpebre] = Math.min(.2, v[MOSSE.palpebre]); const w = { ...mosseDa(MOSSE, v, [0, .2, 0, 0, 0], null, { ...o.x, lato: 1 }, {}) }
  const p = { nome: n + ' ' + s, foto: t.J.foto, occhi: t.J.occhi, pezzi: [], w }; for (const m of t.maglie) { if (!/^(pelle|occhio|bocca)$/.test(m.name)) continue; const g = m.geometry, P = Array.from(g.attributes.position.array); (m.userData.mosse ?? []).forEach((a, j) => { const n = t.C.J.mosse[j], k = (w[n] ?? 0) * (n === 'chiudi' ? t.J.palpebre : 1); if (k) for (let i = 0; i < P.length; i++) P[i] += a[i] * k }); p.pezzi.push({ che: m.name, p: P.map((x) => +x.toFixed(5)), i: Array.from(g.index.array), uv: Array.from(g.attributes.uv.array, (x, i) => g.attributes.uv.normalized ? x / 65535 : x) }) }
  L.push(p); console.log(p.nome, Object.entries(w).filter(([, x]) => Math.abs(x) > .02).map(([k, x]) => k + ' ' + x.toFixed(2)).join(' '))
}
await writeFile(D + '/visi.json', JSON.stringify(L)); process.exit()
