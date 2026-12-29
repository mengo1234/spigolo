// Secondo giro su spigolo-nuvola: mimetica e cuoio da soli, i bottoni senza derivata, e quanto costano TUTTE le derivate chiuse dentro i rami («senza derivate» cambia l'immagine: serve da tetto). Salva anche i programmi tradotti per D3D, da studiare con fxc.
const chiama = (f) => new RegExp(`(?<!void )\\b${f}\\([^;]*\\);`, 'g'), F = (r, x) => (s) => { s.fragmentShader = s.fragmentShader.replace(r, x) }, NIENTE = '{ float tT = mod(chi.w + .1, 32.) - .1; if (tT > 7.5 && tT < 8.5 || tT > 19.5) vBianca = texelFetch(ossaT, ivec2(221, int(chi.y + .5)), 0).z; else { '
export const PEZZI = {
  accoscia: (s) => { s.vertexShader = s.vertexShader.replace(/\baccoscia\(oA[^;]*\);/g, '') }, divisa: F(chiama('divisaGente'), ';'), camicia: F(chiama('camiciaGente'), ';'), calzoni: F(chiama('calzoniNeve'), ';'), cuoio: F(chiama('cuoioGente'), ';'),
  mimetica: F(/col = mimeticaGente\([^;]*\);/g, ';'), rifinitura: (s) => { F(/col = rifinituraTuta\([^;]*\);/g, 'col = t0.rgb;')(s); F(/vec3 fo = davantiPista\([^;]*\);/g, 'vec3 fo = mix(t0.rgb, t1.rgb, step(1.318, vRest.y));')(s); F(/t0\.rgb = taglioCalzone\([^;]*\);/g, ';')(s) },
  bottoni: (s) => { F('void bottoncino(', 'float gPasso = 0.;\nvoid bottoncino(')(s); F('max(fwidth(l), .02)', 'max(gPasso / r, .02)')(s); F(/void main\(\) \{/, 'void main() { gPasso = max(fwidth(vRest.x), fwidth(vRest.y));')(s) },
  derivate: (s) => { s.fragmentShader = s.fragmentShader.replace(/\bfwidth\(/g, 'finta('); F(/void main\(\) \{/, 'void main() {')(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nfloat finta(float x){ return abs(x) * 1e-6 + .001; } vec2 finta(vec2 x){ return abs(x) * 1e-6 + .001; }') },
  teste: (s) => { s.vertexShader = s.vertexShader.replace(/\bsnoda\(oA[^;]*\);[^{}]*?\borla\(oA[^;]*\);[^{}]*?\bimbianca\((?:objectNormal|nR)[^;]*\);/, (t) => NIENTE + t + ' } }') },
}
const DISEGNO = ['divisa', 'camicia', 'calzoni', 'cuoio', 'mimetica', 'rifinitura'], TOLTI = { 'senza disegni nuovi': DISEGNO, 'senza mimetica': ['mimetica'], 'senza cuoio': ['cuoio'], 'senza mimetica e cuoio': ['mimetica', 'cuoio'], 'bottoni svelti': ['bottoni'], 'senza derivate': ['derivate'] }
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
  const gl = S.r.getContext(), x = gl.getExtension('WEBGL_debug_shaders'), testi = {}
  for (const [n, q] of [['com-e', m], ...Object.entries(P.v).map(([n, v]) => [n, v.m])]) { const pr = S.r.properties.get(q).currentProgram?.program; if (pr) for (const h of gl.getAttachedShaders(pr) ?? []) { const chi = gl.getShaderParameter(h, gl.SHADER_TYPE) === gl.FRAGMENT_SHADER ? 'ps' : 'vs'; testi[n + '.' + chi + '.hlsl'] = x?.getTranslatedShaderSource(h) ?? ''; if (n === 'com-e') testi[n + '.' + chi + '.glsl'] = gl.getShaderSource(h) } }
  return { ms: Math.round(performance.now() - t), cambia, testi }
}
