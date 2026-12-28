// Il banco: rilegge i fotogrammi registrati e li fa ricostruire a ogni versione, tutte insieme, poi le confronta con l'immagine a 16 campioni per punto. Lo chiama prove/ricostruzione.mjs.
import * as THREE from 'three'
const MATTONE = 8, r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }), gl = r.getContext(); gl.getExtension('EXT_color_buffer_float'); document.body.append(r.domElement)
r.outputColorSpace = THREE.LinearSRGBColorSpace; r.debug.onShaderError = (g, p, v, f) => console.log('SHADER', g.getShaderInfoLog(f) || g.getShaderInfoLog(v) || g.getProgramInfoLog(p))
const V = 'void main(){ gl_Position=vec4(position.xy,0.,1.); }', tela = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), null), scena = new THREE.Scene(), occhio = new THREE.Camera(); tela.frustumCulled = false; scena.add(tela)
const passata = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ uniforms, vertexShader: V, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false }), u = (value) => ({ value }), fai = (m, t) => { tela.material = m; r.setRenderTarget(t); r.render(scena, occhio) }
const LEGGE = 'uniform sampler2D tA,tB,tC,tD; uniform ivec2 uM; vec3 A(ivec2 p){return texelFetch(tA,clamp(p,ivec2(0),uM),0).rgb;} vec3 B(ivec2 p){return texelFetch(tB,clamp(p,ivec2(0),uM),0).rgb;} float L(vec3 c){return dot(c,vec3(.25,.5,.25));}\n'
const lap = (f) => `(4.*L(${f}(p))-L(${f}(p+ivec2(1,0)))-L(${f}(p-ivec2(1,0)))-L(${f}(p+ivec2(0,1)))-L(${f}(p-ivec2(0,1))))`
// per ogni mattone di 8×8 punti: errore, dettaglio dell'una, dell'altra, dettaglio sbagliato · poi somiglianza di struttura e sfarfallio
const mUno = passata({ tA: u(null), tB: u(null), uM: u(null) }, `${LEGGE} void main(){ ivec2 o=ivec2(gl_FragCoord.xy)*${MATTONE}; vec4 s=vec4(0.); for(int i=0;i<${MATTONE * MATTONE};i++){ ivec2 p=o+ivec2(i%${MATTONE},i/${MATTONE}); vec3 d=A(p)-B(p); float a=${lap('A')}, b=${lap('B')}; s+=vec4(dot(d,d)/3.,abs(a),abs(b),(a-b)*(a-b)); } gl_FragColor=s/${MATTONE * MATTONE}.; }`)
const mDue = passata({ tA: u(null), tB: u(null), tC: u(null), tD: u(null), uM: u(null) }, `${LEGGE} void main(){ ivec2 o=ivec2(gl_FragCoord.xy)*${MATTONE}; float a=0.,b=0.,aa=0.,bb=0.,ab=0.,f=0.,bl=0.; for(int i=0;i<${MATTONE * MATTONE};i++){ ivec2 p=clamp(o+ivec2(i%${MATTONE},i/${MATTONE}),ivec2(0),uM); float x=L(A(p)), y=L(B(p)), e=x-y-(L(texelFetch(tC,p,0).rgb)-L(texelFetch(tD,p,0).rgb)); a+=x; b+=y; aa+=x*x; bb+=y*y; ab+=x*y; f+=e*e; float q=${lap('B')}; bl+=q*q; }
  float n=${MATTONE * MATTONE}.; a/=n; b/=n; float va=max(aa/n-a*a,0.), vb=max(bb/n-b*b,0.), c=ab/n-a*b; gl_FragColor=vec4((2.*a*b+.0001)*(2.*c+.0009)/((a*a+b*b+.0001)*(va+vb+.0009)),f/n,bl/n,1.); }`)
const mCopia = passata({ tA: u(null) }, 'uniform sampler2D tA; void main(){ gl_FragColor=vec4(texelFetch(tA,ivec2(gl_FragCoord.xy),0).rgb,1.); }')
const immagine = (w, h, tipo) => { const t = tipo === 'fondo' ? new THREE.DataTexture(null, w, h, THREE.RedFormat, THREE.FloatType) : new THREE.DataTexture(null, w, h); t.minFilter = t.magFilter = THREE.NearestFilter; if (tipo === 'fondo') t.internalFormat = 'R32F'; return t }
const quadro = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, ...o }), moduli = {}
const db = (e) => 10 * Math.log10(1 / Math.max(e, 1e-9)), media = (v) => v.reduce((a, b) => a + b, 0) / (v.length || 1)

export async function apri(posto) { const J = await (await fetch(`${location.origin}/${posto}.json`)).json(); J.totale = J.pesi.reduce((a, b) => a + b, 0); J.leggi = async (i) => { const b = await (await fetch(`${location.origin}/${posto}.bin?da=${i * J.totale}&n=${J.totale}`)).arrayBuffer(), P = []; let o = 0; for (const n of J.pesi) { P.push(new Uint8Array(b, o, n)); o += n } const X = {}; let k = 0; for (const m of J.modi) { X[m.n] = P[k++]; if (m.fondo !== false) X[m.n + 'z'] = new Float32Array(P[k].buffer, P[k++].byteOffset, m.w * m.h) } X.vera = P[k++]; X.fitta = P[k]; return X }; return J }
/** Un ricostruttore pronto a rimangiarsi i fotogrammi registrati. */
export async function monta(versione, m, W, H) {
  const M = (moduli[versione.u] ??= await import(/* @vite-ignore */ versione.u)), N = new M.Nitidezza(r); N.pronta = true; if (versione.o?.senza) N.rete = false; N.misura(m.w, m.h, W, H, true); for (const [k, v] of Object.entries(versione.o ?? {})) { if (k === 'filo') N.filo = +v; else if (k !== 'senza') for (const q of ['mTempo', 'mTempoNativo', 'mPassi', 'mFilo', 'mCorpo', 'mScatole']) if (N[q]) N[q].defines[k] = v }
  const out = quadro(W, H), vero = N.fai; N.fai = function (q, d) { vero.call(this, q, d ?? out) }; const c = { projectionMatrix: new THREE.Matrix4(), matrixWorld: new THREE.Matrix4(), matrixWorldInverse: new THREE.Matrix4() }, tu = new THREE.Vector3(), su = new THREE.Vector3(); let R
  N.passi.passo = () => { const { a, b, m } = N.passi; for (let i = 0; i < R.parti; i++) { a[i].fromArray(R.A[i]); b[i].fromArray(R.B[i]); m[i].fromArray(R.M[i]) } return R.parti }
  if (N.altri) N.altri.passo = () => { N.altri.dati.set(R.dati); return versione.o?.soli ? 0 : R.loro }
  return { N, out, m, passo(riga, colori, fondo) { R = riga; c.projectionMatrix.fromArray(R.proiezione); c.matrixWorld.fromArray(R.mondo); c.matrixWorldInverse.fromArray(R.inversa); c.near = R.near; c.far = R.far; N.E[0] = R.proiezione[8]; N.E[1] = R.proiezione[9]; N.mTempo.uniforms.uSposta.value.fromArray(R.S[m.n]); N.mostra(c, colori, fondo, R.tu ? tu.fromArray(R.tu) : null, R.su ? su.fromArray(R.su) : null, { gruppo: null }, {}) }, via() { N.libera(); out.dispose() } }
}
const T = new THREE.Vector4(), P4 = new THREE.Matrix4()
/** I mattoni dove stanno gli altri che si muovono, e dove sta chi scia. */
function zone(R, w, h) {
  const altri = new Uint8Array(w * h), mio = new Uint8Array(w * h), segna = (z, x0, y0, x1, y1) => { for (let y = Math.max(0, Math.floor((y0 * 0.5 + 0.5) * h)); y <= Math.min(h - 1, Math.floor((y1 * 0.5 + 0.5) * h)); y++) for (let x = Math.max(0, Math.floor((x0 * 0.5 + 0.5) * w)); x <= Math.min(w - 1, Math.floor((x1 * 0.5 + 0.5) * w)); x++) z[y * w + x] = 1 }
  for (let i = 0; i < R.loro; i++) { const d = R.dati.slice(i * 37, i * 37 + 12), b = [9, 9, -9, -9]; let si = true; for (let k = 0; k < 8; k++) { const p = [k & 1 ? 1 : -1, k & 2 ? 1 : -1, k & 4 ? 1 : -1, 1], f = (o) => d[o] * p[0] + d[o + 1] * p[1] + d[o + 2] * p[2] + d[o + 3], q = f(8); if (q < 0.1) { si = false; break } const x = f(0) / q, y = f(4) / q; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y) } if (si && b[2] > -1 && b[3] > -1 && b[0] < 1 && b[1] < 1) segna(altri, ...b) }
  if (R.tu) { P4.fromArray(R.proiezione).multiply(new THREE.Matrix4().fromArray(R.inversa)); T.set(R.tu[0], R.tu[1] + 0.95, R.tu[2], 1).applyMatrix4(P4); const a = 1.15 * R.proiezione[5] / T.w, l = 1.05 * R.proiezione[0] / T.w; if (T.w > 0.5) segna(mio, T.x / T.w - l, T.y / T.w - a, T.x / T.w + l, T.y / T.w + a) }
  return { altri, mio }
}
window.confronta = async ({ posto, versioni, modi, foto = [], ritagli, salta = 10, fino = 99 }) => {
  const J = await apri(posto), { W, H } = J, w = W / MATTONE | 0, h = H / MATTONE | 0, uno = quadro(w, h, { type: THREE.FloatType }), due = quadro(w, h, { type: THREE.FloatType }), uM = new THREE.Vector2(W - 1, H - 1), out = {}, F = {}
  mUno.uniforms.uM.value = mDue.uniforms.uM.value = uM; r.setSize(8, 8)
  const L = []; for (const m of modi) { const d = J.modi.find((q) => q.n === m); for (const v of versioni) L.push({ nome: `${m} ${v.nome}`, R: await monta(v, d, W, H), m, prima: quadro(W, H), S: [] }) } L.push({ nome: 'intera', vera: true, prima: quadro(W, H), S: [] })
  const G = Object.fromEntries(modi.map((m) => { const d = J.modi.find((q) => q.n === m); return [m, [immagine(d.w, d.h), immagine(d.w, d.h, 'fondo'), d.fondo === false ? J.modi.find((q) => q.k === d.k && q.fondo !== false).n : m]] })), vera = immagine(W, H), fitta = immagine(W, H), fittaPrima = quadro(W, H), A = new Float32Array(w * h * 4), B = new Float32Array(w * h * 4)
  const tela2 = document.createElement('canvas'), x2 = tela2.getContext('2d'), scatta = (t, nome, su) => { const a = new Uint8Array(W * H * 4); if (su) a.set(su); else { r.setRenderTarget(t); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, a) } const [X, Y, l, a_] = ritagli ?? [0, 0, W, H], d = new ImageData(l, a_); for (let y = 0; y < a_; y++) d.data.set(a.subarray(((H - 1 - Y - y) * W + X) * 4, ((H - 1 - Y - y) * W + X + l) * 4), y * l * 4); for (let i = 3; i < d.data.length; i += 4) d.data[i] = 255; tela2.width = l; tela2.height = a_; x2.putImageData(d, 0, 0); F[nome] = tela2.toDataURL('image/png') }
  const n = Math.min(J.righe.length, fino); for (let i = 0; i < n; i++) {
    const X = await J.leggi(i), R = J.righe[i]; vera.image.data = X.vera; fitta.image.data = X.fitta; vera.needsUpdate = fitta.needsUpdate = true; for (const m of modi) { const [c, z, zn] = G[m]; c.image.data = X[m]; z.image.data = X[zn + 'z']; c.needsUpdate = z.needsUpdate = true }
    const Z = zone(R, w, h); for (const o of L) {
      if (o.R) o.R.passo(R, G[o.m][0], G[o.m][1]); const t = o.vera ? vera : o.R.out.texture
      if (i >= salta) {
        for (const q of [mUno, mDue]) { q.uniforms.tA.value = t; q.uniforms.tB.value = fitta } mDue.uniforms.tC.value = o.prima.texture; mDue.uniforms.tD.value = fittaPrima.texture; fai(mUno, uno); gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, A); fai(mDue, due); gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, B)
        const s = { e: 0, a: 0, b: 0, d: 0, ss: 0, f: 0, bl: 0, em: 0, nm: 0, ea: 0, na: 0, am: 0, bm: 0 }, E_ = []; for (let k = 0; k < w * h; k++) { const j = k * 4; s.e += A[j]; s.a += A[j + 1]; s.b += A[j + 2]; s.d += A[j + 3]; s.ss += B[j]; s.f += B[j + 1]; s.bl += B[j + 2]; E_.push(A[j]); if (Z.mio[k]) { s.em += A[j]; s.am += A[j + 1]; s.bm += A[j + 2]; s.nm++ } if (Z.altri[k] && !Z.mio[k]) { s.ea += A[j]; s.na++ } } E_.sort((a, b) => b - a); s.p = media(E_.slice(0, w * h * 0.02 | 0)); s.n = w * h; o.S.push(s)
      }
      mCopia.uniforms.tA.value = t; fai(mCopia, o.prima); if (foto.includes(i)) scatta(o.vera ? null : o.R.out, `${i}-${o.nome.replace(/ /g, '-')}`, o.vera ? X.vera : null)
    }
    mCopia.uniforms.tA.value = fitta; fai(mCopia, fittaPrima); if (foto.includes(i)) scatta(null, `${i}-fitta`, X.fitta)
  }
  const errore = gl.getError(); if (errore) console.log('errore gl', errore)
  for (const o of L) { const t = (k) => o.S.reduce((a, s) => a + s[k], 0), N = t('n'); out[o.nome] = { dB: db(t('e') / N), mio: db(t('em') / t('nm')), altri: t('na') ? db(t('ea') / t('na')) : 0, peggio: db(media(o.S.map((s) => s.p))), ssim: 100 * t('ss') / N, nitido: 100 * t('a') / t('b'), nitidoMio: 100 * t('am') / t('bm'), dettaglio: 100 * (1 - t('d') / t('bl')), sfarfallio: 255 * Math.sqrt(t('f') / N) }; o.R?.via(); o.prima.dispose() }
  for (const m of modi) for (const t of G[m].slice(0, 2)) t.dispose(); for (const t of [vera, fitta, fittaPrima, uno, due]) t.dispose(); return { numeri: out, foto: F }
}
/** Il foglio dei passi di ogni fotogramma, su disco: serve a provare e allenare fuori dal browser. */
window.scriviPassi = async ({ posto, modo, versione }) => {
  const J = await apri(posto), d = J.modi.find((q) => q.n === modo), R = await monta(versione, d, J.W, J.H), zn = d.fondo === false ? J.modi.find((q) => q.k === d.k && q.fondo !== false).n : modo, c = immagine(d.w, d.h), z = immagine(d.w, d.h, 'fondo'), b = new Float32Array(d.w * d.h * 4)
  for (let i = 0; i < J.righe.length; i++) { const X = await J.leggi(i); c.image.data = X[modo]; z.image.data = X[zn + 'z']; c.needsUpdate = z.needsUpdate = true; R.passo(J.righe[i], c, z); r.setRenderTarget(R.N.passo[1]); gl.readPixels(0, 0, d.w, d.h, gl.RGBA, gl.FLOAT, b); await fetch(`${location.origin}/${posto}-${modo}.passi${i ? '' : '?primo'}`, { method: 'POST', body: b.slice() }) }
  return J.righe.length
}
/** Quanto costa: i passaggi veri, col cronometro della scheda, versioni alternate. */
window.costo = async ({ versioni, modo = { n: 'p4', k: 2 }, W, H, giri = 12, volte = 8, riga }) => {
  const X = gl.getExtension('EXT_disjoint_timer_query_webgl2'), m = { ...modo, w: Math.round(W / modo.k), h: Math.round(H / modo.k) }, c = immagine(m.w, m.h), z = immagine(m.w, m.h, 'fondo'), d = new Uint8Array(m.w * m.h * 4), f = new Float32Array(m.w * m.h); for (let i = 0; i < d.length; i++) d[i] = (i * 2654435761 >>> 24) & 255; for (let i = 0; i < f.length; i++) f[i] = 0.9 + 0.09 * ((i / m.w | 0) / m.h); c.image.data = d; z.image.data = f; c.needsUpdate = z.needsUpdate = true
  const L = []; for (const v of versioni) L.push({ nome: v.nome, R: await monta(v, m, W, H), T: [] }); riga.S[m.n] = [0.1, 0.1]; for (const o of L) for (let i = 0; i < 3; i++) o.R.passo(riga, c, z); gl.finish()
  for (let g = 0; g < giri; g++) for (const o of g & 1 ? [...L].reverse() : L) { const q = gl.createQuery(); gl.beginQuery(X.TIME_ELAPSED_EXT, q); for (let i = 0; i < volte; i++) o.R.passo(riga, c, z); gl.endQuery(X.TIME_ELAPSED_EXT); gl.flush(); while (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) await new Promise((f) => setTimeout(f, 2)); if (!gl.getParameter(X.GPU_DISJOINT_EXT)) o.T.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6 / volte); gl.deleteQuery(q) }
  const out = Object.fromEntries(L.map((o) => { o.T.sort((a, b) => a - b); return [o.nome, { minimo: o.T[0], mezzo: o.T[o.T.length >> 1] }] })); for (const o of L) o.R.via(); return out
}
