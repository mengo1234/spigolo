// Leva per il banco: gli stessi alberi col materiale intero (com'era) e diviso (src/alberi-divisi.js). L'indice riordinato è lo stesso nei due casi.
import { dividi } from '/src/alberi-divisi.js'
let M = null
globalThis.__altre ??= []; globalThis.__altre.push(() => ({ 'alberi divisi': () => { for (const q of M) q.o.material = q.nuovo; return () => { for (const q of M) q.o.material = q.vecchio } } }))
globalThis.__leveNuove = (S) => Object.assign({}, ...globalThis.__altre.map((f) => f(S)))
globalThis.__preparaLeve = async (S) => {
  const B = S.ap.boschi, L = [...B.modelli, ...B.ricchi, ...B.leggeri, B.sotto[0]], fatti = L.some((o) => Array.isArray(o.material)); let t = performance.now()
  if (fatti) M = L.map((o) => ({ o, nuovo: o.material, vecchio: o.material[2] })); else { const v = L.map((o) => o.material); dividi(L); M = L.map((o, i) => ({ o, nuovo: o.material, vecchio: v[i] })) }
  const riordino = Math.round(performance.now() - t); t = performance.now(); const dove = S.r.getRenderTarget(); S.r.setRenderTarget(S.finitura.foto); try { await S.r.compileAsync({ traverse: (f) => L.forEach(f), traverseVisible() {} }, S.c, S.scenaAp) } finally { S.r.setRenderTarget(dove) }
  if (!fatti) for (const q of M) q.o.material = q.vecchio
  return { fatti, riordino, programmi: Math.round(performance.now() - t), gruppi: L.map((o) => o.geometry.groups.map((g) => g.count / 3).join('/')).join(' ') }
}
