// node prove/gente-copie.mjs [quante righe]   Quante volte ogni funzione finisce ricopiata nel programma della gente: Windows le mette tutte in fila, e il tempo di preparazione cresce con quelle copie.
import * as THREE from 'three'
await import('../src/ferite-ossa.js').catch(() => {})
const K = await import('../src/persone-corpo.js'); ['L_Forearm', 'L_Hand', 'R_Forearm', 'R_Hand', 'L_Calf', 'L_Foot', 'R_Calf', 'R_Foot'].forEach((n, i) => { K.RIPOSO[K.INDICE[n] ??= 900 + i] ??= [i, 1, 0] }); const { m } = K.materiale(), L = THREE.ShaderLib.standard, s = { uniforms: {}, vertexShader: L.vertexShader, fragmentShader: L.fragmentShader }; m.onBeforeCompile(s, null)
export const copie = (testo) => {
  testo = testo.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '').replace(/#ifndef RIPIEGO\n([\s\S]*?)\n#else\n[\s\S]*?\n#endif/g, '$1')
  const chiudi = (t, i) => { let d = 0; for (; i < t.length; i++) { if (t[i] === '{') d++; else if (t[i] === '}' && !--d) return i + 1 } return t.length }
  const F = new Map(); for (const q of testo.matchAll(/\b(?:void|float|int|bool|[biu]?vec[234]|mat[34])\s+(\w+)\s*\([^()]*\)\s*\{/g)) { const i = q.index + q[0].length - 1, c = testo.slice(i, chiudi(testo, i)); F.set(q[1], (F.get(q[1]) ?? '') + c) }
  const peso = (t) => (t.match(/[\w.]+|[-+*\/<>=?&|]/g) ?? []).length, usa = new Map(); for (const [n, t] of F) { const u = new Map(); for (const q of t.matchAll(/\b(\w+)\s*\(/g)) if (F.has(q[1]) && q[1] !== n) u.set(q[1], (u.get(q[1]) ?? 0) + 1); usa.set(n, u) }
  const volte = new Map(), dentro = new Map(), tutto = (n) => { if (dentro.has(n)) return dentro.get(n); let p = peso(F.get(n)); dentro.set(n, p); for (const [k, v] of usa.get(n)) p += v * tutto(k); dentro.set(n, p); return p }
  const scendi = (n, v) => { volte.set(n, (volte.get(n) ?? 0) + v); for (const [k, q] of usa.get(n)) scendi(k, v * q) }; scendi('main', 1)
  return { tutto: tutto('main'), righe: [...volte].map(([n, v]) => ({ n, volte: v, suo: peso(F.get(n)), copie: v * peso(F.get(n)), conDentro: dentro.get(n) })).sort((a, b) => b.copie - a.copie), chi: (n) => [...usa].filter(([, u]) => u.has(n)).map(([k, u]) => `${k}×${u.get(n)}`) }
}
for (const [nome, t] of [['colore', s.fragmentShader], ['vertici', s.vertexShader]]) { const r = copie(t); console.log(`${nome}: ${t.length} lettere, peso con le copie ${r.tutto}`); for (const q of r.righe.slice(0, +(process.argv[2] ?? 45))) console.log(`${q.n.padEnd(20)} ${String(q.volte).padStart(4)} volte × ${String(q.suo).padStart(5)} = ${String(q.copie).padStart(6)}   con dentro ${q.conDentro}   da ${r.chi(q.n).join(' ').slice(0, 130)}`) }
