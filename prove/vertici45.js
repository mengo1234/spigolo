// Quanto costa ogni pezzo del programma dei vertici della gente: ogni leva ne toglie uno, nella foto e nell'ombra. Servono solo a capire dove guardare: l'immagine cambia.
const VIA = {
  snoda: [/\bsnoda\(oA[^;]*\);/g, ''], drappeggia: [/\bdrappeggia\(oA[^;]*\);/g, ''], orla: [/\borla\(oA[^;]*\);/g, ''], imbianca: [/\bimbianca\((?:objectNormal|nR)[^;]*\);/g, ''],
  copre: [/\bcopre\(pR[^;]*\);/g, ''], battito: [/\bbattito\(a,b,c\);/g, ''], lontananza: [/vec3 pa = osso\(0[\s\S]*?vVia = distance\([^;]*\);/, 'vVia = 9.;'], soffia: [/\bsoffia\(\)(?!\s*\{)/g, 'vec3(0.)'],
}
const TOLTI = { ...Object.fromEntries(Object.keys(VIA).map((k) => ['senza ' + k, [k]])), 'solo ossa': Object.keys(VIA) }
let P = null
globalThis.__altre ??= []; globalThis.__altre.push((S) => Object.fromEntries(Object.keys(TOLTI).map((n) => [n, () => {
  const { m, d, v } = P, q = v[n], torna = []
  S.scenaAp.traverse((o) => { if (o.material === m) { o.material = q.m; torna.push(() => { o.material = m }) } if (o.customDepthMaterial === d) { o.customDepthMaterial = q.d; torna.push(() => { o.customDepthMaterial = d }) } })
  return () => torna.forEach((f) => f()) }])))
globalThis.__leveNuove = (S) => Object.assign({}, ...globalThis.__altre.map((f) => f(S)))
globalThis.__preparaLeve = async (S) => {
  const { m, d } = S.ap.persone.mat, trovati = {}; P = { m, d, v: {} }
  const taglia = (era, n) => { const c = era.clone(); c.userData = era.userData; if (era.defines) c.defines = { ...era.defines }; c.onBeforeCompile = (s, r) => { era.onBeforeCompile(s, r); for (const k of TOLTI[n]) { const t = s.vertexShader.replace(...VIA[k]); (trovati[k] ??= []).push(t !== s.vertexShader); s.vertexShader = t } }; c.customProgramCacheKey = () => era.customProgramCacheKey() + '|' + n; return c }
  const uno = []; S.scenaAp.traverse((o) => { if (o.material === m && !uno.length) uno.push(o) }); if (!uno.length) return 'nessuno con quel materiale'
  for (const n in TOLTI) P.v[n] = { m: taglia(m, n), d: taglia(d, n) }
  const dove = S.r.getRenderTarget(), t = performance.now(); S.r.setRenderTarget(S.finitura.foto)
  try { for (const n in TOLTI) { const f = Object.create(uno[0], { material: { value: P.v[n].m } }); await S.r.compileAsync({ traverse: (g) => g(f), traverseVisible() {} }, S.c, S.scenaAp) } } finally { S.r.setRenderTarget(dove) }
  return { ms: Math.round(performance.now() - t), trovati }
}
