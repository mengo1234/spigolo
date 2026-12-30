// Dentro la pagina: chi sono le cose piene di un fotogramma, una per una. Ogni oggetto porta il file che lo ha creato (serve NASCITE=1 in giro-fluido.mjs).
// Superficie e ridisegni si contano rifacendo ogni disegno in una tela nascosta: nello stencil resta chi si vede per ultimo, oppure quante volte ogni punto è stato colorato.
import { congela, scongela } from '/prove/leve45.js'
const s = () => __s.scena
let NOMI = null // oggetto → gruppo, deciso una volta sola a scena ferma
const nato = (o) => window.__nascite?.get(o) ?? '?'
const corto = (k) => { const L = [...String(k).matchAll(/([\w-]+\.js):\d+ ?(\S*)/g)].map((m) => [m[1], m[2]]), f = []; for (const [a, b] of L) if (!f.some((x) => x.startsWith(a))) f.push(`${a}${f.length ? '' : ' ' + b}`); return f.slice(0, 3).join(' < ') || '?' }
const strada = (o) => { const L = []; for (let q = o; q && q !== s().ap.scena && L.length < 6; q = q.parent) { const u = Object.keys(q.userData).filter((x) => typeof q.userData[x] !== 'function').slice(0, 3).join('+'); L.push((q.name || q.type) + (u ? `{${u}}` : '')) } return L.reverse().join('/') }
export function gruppo(o, m) {
  NOMI ??= new WeakMap(); let k = NOMI.get(o); if (k) return k
  const S = s(), M = S.ap; let q = o; while (q && q !== M.scena && !k) { if (q === M.gruppoNeve) k = 'neve'; else if (q === S.tu.gruppo) k = 'chi scia'; q = q.parent }
  if (o === M.volta) k = 'cielo'
  k ??= `${m.type.replace('Mesh', '').replace('Material', '')} · ${corto(nato(o))}`; if (m.transparent) k = 'trasp. ' + k; NOMI.set(o, k); return k
}
/** Guarda ogni disegno sullo schermo (niente ombre, niente passate, niente altre camere). fa(o, m, disegna) decide se e come farlo. */
function spia(fa) {
  const S = s(), R = S.r, F = S.finitura, d = R.renderBufferDirect, fai = F.fai; let passata = false; F.fai = function (...a) { passata = true; try { return fai.apply(this, a) } finally { passata = false } }
  R.renderBufferDirect = function (c, sc, g, m, o, gr) { const disegna = () => d.call(this, c, sc, g, m, o, gr); return passata || c !== S.c ? disegna() : fa(o, m, disegna) }
  return () => { R.renderBufferDirect = d; F.fai = fai }
}
const ritrai = () => { const S = s(), Z = S.guardia; Z.ora = S.scenaAp; Z.viva = true; try { S.ritrae() } finally { Z.viva = false } }
/** Una tela nascosta grande quanto quella del gioco, con profondità e stencil. */
function tela(G, w, h) {
  const f = G.createFramebuffer(), c = G.createRenderbuffer(), z = G.createRenderbuffer(), era = G.getParameter(G.DRAW_FRAMEBUFFER_BINDING), rb = G.getParameter(G.RENDERBUFFER_BINDING)
  G.bindRenderbuffer(G.RENDERBUFFER, c); G.renderbufferStorage(G.RENDERBUFFER, G.RGBA8, w, h); G.bindRenderbuffer(G.RENDERBUFFER, z); G.renderbufferStorage(G.RENDERBUFFER, G.DEPTH24_STENCIL8, w, h); G.bindRenderbuffer(G.RENDERBUFFER, rb)
  G.bindFramebuffer(G.DRAW_FRAMEBUFFER, f); G.framebufferRenderbuffer(G.DRAW_FRAMEBUFFER, G.COLOR_ATTACHMENT0, G.RENDERBUFFER, c); G.framebufferRenderbuffer(G.DRAW_FRAMEBUFFER, G.DEPTH_STENCIL_ATTACHMENT, G.RENDERBUFFER, z)
  const st = G.checkFramebufferStatus(G.DRAW_FRAMEBUFFER); G.bindFramebuffer(G.DRAW_FRAMEBUFFER, era); if (st !== G.FRAMEBUFFER_COMPLETE) throw Error('tela nascosta ' + st)
  const p = G.createProgram(); for (const [t, x] of [[G.VERTEX_SHADER, '#version 300 es\nvoid main(){ gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.); }'], [G.FRAGMENT_SHADER, '#version 300 es\nprecision highp float; uniform float v; out vec4 o; void main(){ o = vec4(v); }']]) { const q = G.createShader(t); G.shaderSource(q, x); G.compileShader(q); G.attachShader(p, q) } G.linkProgram(p)
  if (!G.getProgramParameter(p, G.LINK_STATUS)) throw Error(G.getProgramInfoLog(p)); return { f, c, z, p, w, h }
}
/** Un fotogramma ripetuto nella tela nascosta; segno(o, m) = null non segna, [valore] lo scrive dove passa, '+' aggiunge uno. Torna lo stencil, un byte per punto. */
function conta(segno) {
  const S = s(), R = S.r, G = R.getContext(); let T = null
  const via = spia((o, m, disegna) => {
    const v = disegna(); if (o === S.ap.volta && !T) return v
    const era = G.getParameter(G.DRAW_FRAMEBUFFER_BINDING), vp = G.getParameter(G.VIEWPORT), a = segno(o, m)
    if (!T) { T = tela(G, vp[2], vp[3]); G.bindFramebuffer(G.DRAW_FRAMEBUFFER, T.f); const dm = G.getParameter(G.DEPTH_WRITEMASK), sm = G.getParameter(G.STENCIL_WRITEMASK); G.depthMask(true); G.stencilMask(255); G.clearBufferfi(G.DEPTH_STENCIL, 0, 1, 0); G.depthMask(dm); G.stencilMask(sm) }
    if (vp[2] !== T.w || vp[3] !== T.h) return v
    G.bindFramebuffer(G.DRAW_FRAMEBUFFER, T.f); G.stencilMask(255)
    if (a) { G.enable(G.STENCIL_TEST); G.stencilFunc(G.ALWAYS, a === '+' ? 0 : a[0], 255); G.stencilOp(G.KEEP, G.KEEP, a === '+' ? G.INCR : G.REPLACE) } else G.disable(G.STENCIL_TEST)
    try { disegna() } finally { G.disable(G.STENCIL_TEST); G.bindFramebuffer(G.DRAW_FRAMEBUFFER, era) } return v
  })
  try { ritrai() } finally { via() }
  if (!T) throw Error('nessun disegno sullo schermo')
  const { w, h, p } = T; G.bindFramebuffer(G.FRAMEBUFFER, T.f); G.viewport(0, 0, w, h); for (const k of [G.DEPTH_TEST, G.CULL_FACE, G.SCISSOR_TEST, G.SAMPLE_ALPHA_TO_COVERAGE, G.POLYGON_OFFSET_FILL]) G.disable(k); G.colorMask(true, true, true, true); G.clearBufferfv(G.COLOR, 0, [0, 0, 0, 0])
  G.enable(G.BLEND); G.blendEquation(G.FUNC_ADD); G.blendFunc(G.ONE, G.ONE); G.enable(G.STENCIL_TEST); G.stencilOp(G.KEEP, G.KEEP, G.KEEP); G.bindVertexArray(null); G.useProgram(p); const u = G.getUniformLocation(p, 'v')
  for (let b = 0; b < 8; b++) { G.stencilFunc(G.EQUAL, 1 << b, 1 << b); G.uniform1f(u, (1 << b) / 255); G.drawArrays(G.TRIANGLES, 0, 3) }
  const P = new Uint8Array(w * h * 4); G.pixelStorei(G.PACK_ALIGNMENT, 4); G.readPixels(0, 0, w, h, G.RGBA, G.UNSIGNED_BYTE, P); const V = new Uint8Array(w * h); for (let i = 0; i < V.length; i++) V[i] = P[i * 4]
  G.disable(G.STENCIL_TEST); G.disable(G.BLEND); G.bindFramebuffer(G.FRAMEBUFFER, null); G.deleteFramebuffer(T.f); G.deleteRenderbuffer(T.c); G.deleteRenderbuffer(T.z); G.deleteProgram(p); R.resetState(); return { V, w, h, errore: G.getError() }
}
/** Tutte le cose del fotogramma per gruppo: disegni, triangoli, superficie che si vede, punti colorati, e gli oggetti che ci stanno dentro. `mappa` è una foto coi gruppi a colori. */
export function elenco(quanti = 24) {
  const S = s(), I = S.r.info, D = new Map(); I.autoReset = false; ritrai(); ritrai()
  const via = spia((o, m, disegna) => { const t0 = I.render.triangles, c0 = I.render.calls, v = disegna(), k = gruppo(o, m); let g = D.get(k); if (!g) D.set(k, g = { k, ch: 0, tr: 0, ogg: new Map() }); const t = I.render.triangles - t0; g.tr += t; g.ch += I.render.calls - c0
    const n = `${strada(o)} ${m.name || m.type}`, q = g.ogg.get(n) ?? { n, volte: 0, tr: 0, nato: nato(o), lontano: 1e9, mat: new Set() }; q.volte++; q.tr += t; q.mat.add(m.uuid); const e = o.geometry.boundingSphere; if (e && !o.isInstancedMesh) { const p = e.center.clone().applyMatrix4(o.matrixWorld); q.lontano = Math.min(q.lontano, Math.round(p.distanceTo(S.c.position))) } g.ogg.set(n, q); return v })
  try { ritrai() } finally { via() }
  const L = [...D.values()].sort((a, b) => b.tr - a.tr), id = new Map(L.slice(0, 254).map((g, i) => [g.k, i + 1])), pieno = (m) => !m.transparent && m.depthWrite !== false
  const A = conta((o, m) => pieno(m) ? [id.get(gruppo(o, m)) ?? 255] : null), tot = A.w * A.h, vis = new Uint32Array(256); for (const v of A.V) vis[v]++
  for (const g of L) g.vede = +(100 * vis[id.get(g.k) ?? 255] / tot).toFixed(2)
  const somma = (B) => { let t = 0; for (const v of B.V) t += v; return +(100 * t / tot).toFixed(2) }, tutti = somma(conta((o, m) => pieno(m) ? '+' : null))
  // i più grossi per triangoli e per superficie: quante volte colorano ogni punto
  const scelti = [...new Set([...[...L].sort((a, b) => b.vede - a.vede).slice(0, quanti), ...L.slice(0, quanti)])]; for (const g of scelti) g.colora = somma(conta((o, m) => gruppo(o, m) === g.k ? '+' : null))
  const c = document.createElement('canvas'); c.width = A.w; c.height = A.h; const x = c.getContext('2d'), q = x.createImageData(A.w, A.h), tinta = (i) => i ? [(i * 97) % 200 + 55, (i * 57) % 200 + 55, (i * 151) % 200 + 55] : [0, 0, 0]
  for (let y = 0; y < A.h; y++) for (let i = 0; i < A.w; i++) { const t = tinta(A.V[(A.h - 1 - y) * A.w + i]), j = (y * A.w + i) * 4; q.data[j] = t[0]; q.data[j + 1] = t[1]; q.data[j + 2] = t[2]; q.data[j + 3] = 255 } x.putImageData(q, 0, 0)
  ritrai(); const vera = S.r.domElement.toDataURL('image/jpeg', .85)
  return { tela: [A.w, A.h], errore: A.errore, coloratiInTutto: tutti, gruppi: L.map((g) => ({ ...g, tinta: tinta(id.get(g.k) ?? 255).join(), ogg: [...g.ogg.values()].sort((a, b) => b.tr - a.tr).slice(0, 14).map((o) => ({ ...o, mat: o.mat.size })) })), foto: [vera, c.toDataURL('image/png')] }
}
/** Le leve: un gruppo non viene disegnato sullo schermo (ombre, guardia e tutto il resto restano), oppure se ne colora un punto solo e resta il costo dei vertici. `saltati` serve a controllare che manchi solo lui. */
export function leveDi(nomi, insieme = []) {
  const r = {}, G = s().r.getContext(); globalThis.__saltati45 = 0
  r['salta insieme'] = () => { let n = 0; const via = spia((o, m, disegna) => { if (insieme.includes(gruppo(o, m))) { n++; return } return disegna() }); return () => { via(); globalThis.__saltati45 = n } }
  for (const k of nomi) {
    r['salta ' + k] = () => { let n = 0; const via = spia((o, m, disegna) => { if (gruppo(o, m) === k) { n++; return } return disegna() }); return () => { via(); globalThis.__saltati45 = n } }
    r['vertici ' + k] = () => { let n = 0; const via = spia((o, m, disegna) => { if (gruppo(o, m) !== k) return disegna(); n++; G.enable(G.SCISSOR_TEST); G.scissor(0, 0, 1, 1); try { return disegna() } finally { G.disable(G.SCISSOR_TEST) } }); return () => { via(); globalThis.__saltati45 = n } }
  }
  return r
}
export { congela, scongela }
