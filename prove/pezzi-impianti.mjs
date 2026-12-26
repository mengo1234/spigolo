// node prove/pezzi-impianti.mjs → triangoli dei pezzi di piloni e veicoli, interi e nella versione leggera, e se qualche punto è rotto (NaN, normali nulle)
const THREE = await import('three'), V = await import('../src/veicoli.js'), P = await import('../src/pezzi-pilone.js')
let male = 0; const sano = (nome, g) => { const p = g.attributes.position.array, n = g.attributes.normal?.array; let rotti = 0; for (const v of p) if (!Number.isFinite(v)) rotti++; if (n) for (const v of n) if (!Number.isFinite(v)) rotti++; if (rotti) male++; return rotti }
const conta = (nome, g) => { if (Array.isArray(g)) return g.forEach((q, i) => conta(`${nome}.${i}`, q)); if (!g?.isBufferGeometry) return; const tot = (g.index?.count ?? g.attributes.position.count) / 3, m = g.userData.magri, intero = m ? m[0] / 3 : tot, leggero = m ? tot - m[0] / 3 : null; console.log(nome.padEnd(26), String(Math.round(intero)).padStart(7), leggero === null ? '' : String(Math.round(leggero)).padStart(7), sano(nome, g) ? 'ROTTO' : '') }
const tutto = (nome, G) => (G.isBufferGeometry ? conta(nome, G) : Object.entries(G).forEach(([k, g]) => conta(`${nome} ${k}`, g)))
tutto('cabina', V.sgrossata(V.cabina)); for (const [n, posti] of [['Enzian', 8], ['Saxner', 6], ['Malga Calice', 4], ['Blosegg', 2]]) tutto(n, V.sgrossata(() => V.seggiola(posti, n)))
tutto('morsa', V.sgrossata(V.morsa)); tutto('piede', { neve: P.nevePiede() })
console.log(male ? `${male} ROTTI` : 'PEZZI SANI'); process.exit(male ? 1 : 0)
