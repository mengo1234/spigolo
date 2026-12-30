// Quale pezzo del programma della gente arrivato con spigolo-nuvola pesa alla festa: ogni leva ne toglie uno. Servono solo a trovare il colpevole: l'immagine cambia (tranne «teste svelte»).
const chiama = (f) => new RegExp(`(?<!void )\\b${f}\\([^;]*\\);`, 'g'), F = (r, x) => (s) => { s.fragmentShader = s.fragmentShader.replace(r, x) }, NIENTE = '{ float tT = mod(chi.w + .1, 32.) - .1; if (tT > 7.5 && tT < 8.5 || tT > 19.5) vBianca = texelFetch(ossaT, ivec2(221, int(chi.y + .5)), 0).z; else { '
export const PEZZI = {
  accoscia: (s) => { s.vertexShader = s.vertexShader.replace(/\baccoscia\(oA[^;]*\);/g, '') }, divisa: F(chiama('divisaGente'), ';'), camicia: F(chiama('camiciaGente'), ';'), calzoni: F(chiama('calzoniNeve'), ';'), cuoio: F(chiama('cuoioGente'), ';'),
  mimetica: F(/col = mimeticaGente\([^;]*\);/g, ';'), rifinitura: (s) => { F(/col = rifinituraTuta\([^;]*\);/g, 'col = t0.rgb;')(s); F(/vec3 fo = davantiPista\([^;]*\);/g, 'vec3 fo = mix(t0.rgb, t1.rgb, step(1.318, vRest.y));')(s); F(/t0\.rgb = taglioCalzone\([^;]*\);/g, ';')(s) },
  teste: (s) => { s.vertexShader = s.vertexShader.replace(/\bsnoda\(oA[^;]*\);[^{}]*?\borla\(oA[^;]*\);[^{}]*?\bimbianca\((?:objectNormal|nR)[^;]*\);/, (t) => NIENTE + t + ' } }') },
}
// com'era fino a 240f7329: i due bottoni di corno in un ciclo, con la derivata di `bottoncino` dentro
PEZZI.ciclo = (s) => { s.fragmentShader = s.fragmentShader.replace(/bottoncino\(col, vec2\(ax - \.060, y - \.948\)[^;]*;\s*bottoncino\(col, vec2\(ax - \.060, y - \.862\)[^;]*;/, 'for (int i = 0; i < 2; i++) bottoncino(col, vec2(ax - .060, y - (i == 0 ? .948 : .862)), .0078, vec3(.36, .27, .17), vic);') }
const DISEGNO = ['divisa', 'camicia', 'calzoni', 'cuoio', 'mimetica', 'rifinitura'], TUTTI = { 'col ciclo di prima': ['ciclo'], 'senza disegni nuovi': DISEGNO }, SOLO = globalThis.__soloLeve, TOLTI = SOLO ? Object.fromEntries(Object.entries(TUTTI).filter(([k]) => SOLO.includes(k))) : TUTTI
let P = null
globalThis.__altre ??= []; globalThis.__altre.push((S) => Object.fromEntries(Object.keys(TOLTI).map((n) => [n, () => {
  const { m, d, v } = P, q = v[n], torna = []; S.scenaAp.traverse((o) => { if (o.material === m) { o.material = q.m; torna.push(() => { o.material = m }) } if (o.customDepthMaterial === d) { o.customDepthMaterial = q.d; torna.push(() => { o.customDepthMaterial = d }) } }); return () => torna.forEach((f) => f()) }])))
globalThis.__leveNuove = (S) => Object.assign({}, ...globalThis.__altre.map((f) => f(S)))
globalThis.__preparaLeve = async (S) => {
  const { m, d } = S.ap.persone.mat, cambia = {}; P = { m, d, v: {} }
  const fai = (era, n, chi) => { const c = era.clone(); c.userData = era.userData; if (era.defines) c.defines = { ...era.defines }; c.onBeforeCompile = (s, r) => { era.onBeforeCompile(s, r); const prima = s.vertexShader + s.fragmentShader; for (const k of TOLTI[n]) PEZZI[k](s); (cambia[n] ??= []).push(chi + (prima !== s.vertexShader + s.fragmentShader ? 1 : 0)) }; c.customProgramCacheKey = () => era.customProgramCacheKey() + '|' + n; return c }
  let uno = null; S.scenaAp.traverse((o) => { if (o.material === m) uno ??= o }); if (!uno) return 'nessuno con quel materiale'
  for (const n in TOLTI) P.v[n] = { m: fai(m, n, 'm'), d: /accoscia|tutto|teste/.test(n) ? fai(d, n, 'd') : d }
  const dove = S.r.getRenderTarget(), t = performance.now(); S.r.setRenderTarget(S.finitura.foto)
  try { for (const n in TOLTI) for (const k of ['m', 'd']) { if (P.v[n][k] === d) continue; const f = Object.create(uno, { material: { value: P.v[n][k] } }); await S.r.compileAsync({ traverse: (g) => g(f), traverseVisible() {} }, S.c, S.scenaAp) } } finally { S.r.setRenderTarget(dove) }
  return { ms: Math.round(performance.now() - t), cambia }
}
