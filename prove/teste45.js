// Leva: testa e ciocche saltano pieghe, gonna, orli e neve addosso. Per quei vertici le quattro funzioni escono senza cambiare niente (prove/teste-svelte.mjs lo controlla): l'immagine deve restare la stessa.
const NIENTE = '{ float tT = mod(chi.w + .1, 32.) - .1; if (tT > 7.5 && tT < 8.5 || tT > 19.5) vBianca = texelFetch(ossaT, ivec2(221, int(chi.y + .5)), 0).z; else { '
const taglia = (v) => v.replace(/\bsnoda\(oA[^;]*\);[^{}]*?\borla\(oA[^;]*\);[^{}]*?\bimbianca\((?:objectNormal|nR)[^;]*\);/, (t) => NIENTE + t + ' } }') // in mezzo può esserci anche accoscia()
let P = null
globalThis.__altre ??= []; globalThis.__altre.push((S) => ({ 'teste svelte': () => {
  const torna = []; S.scenaAp.traverse((o) => { if (o.material === P.m) { o.material = P.q.m; torna.push(() => { o.material = P.m }) } if (o.customDepthMaterial === P.d) { o.customDepthMaterial = P.q.d; torna.push(() => { o.customDepthMaterial = P.d }) } }); return () => torna.forEach((f) => f())
} }))
globalThis.__leveNuove = (S) => Object.assign({}, ...globalThis.__altre.map((f) => f(S)))
globalThis.__preparaLeve = async (S) => {
  const { m, d } = S.ap.persone.mat, cambiati = []
  const fai = (era) => { const c = era.clone(); c.userData = era.userData; if (era.defines) c.defines = { ...era.defines }; c.onBeforeCompile = (s, r) => { era.onBeforeCompile(s, r); const t = taglia(s.vertexShader); cambiati.push(t !== s.vertexShader); s.vertexShader = t }; c.customProgramCacheKey = () => era.customProgramCacheKey() + '|teste'; return c }
  P = { m, d, q: { m: fai(m), d: fai(d) } }; let uno = null; S.scenaAp.traverse((o) => { if (o.material === m) uno ??= o }); if (!uno) return 'nessuno con quel materiale'
  const dove = S.r.getRenderTarget(), t = performance.now(); S.r.setRenderTarget(S.finitura.foto)
  try { for (const k of ['m', 'd']) { const f = Object.create(uno, { material: { value: P.q[k] } }); await S.r.compileAsync({ traverse: (g) => g(f), traverseVisible() {} }, S.c, S.scenaAp) } } finally { S.r.setRenderTarget(dove) }
  return { ms: Math.round(performance.now() - t), cambiati }
}
