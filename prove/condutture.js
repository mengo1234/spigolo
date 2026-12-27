// Quante «condutture» usa un fotogramma. Su Mac Chrome ne tiene pronte meno di 96 (ANGLE, mtl_pipeline_cache.h: arrivato a 96 taglia a 64): una in più, e le rifà tutte a ogni fotogramma.
// Una conduttura è: programma + come sono fatti i vertici (formato, passo) + mescola + maschera dei colori + campioni e formato di dove si disegna + copertura + punti/linee/triangoli.
export function condutture(s, gl) {
  const r = s.r, vere = {}, C = new Map(), P = new Map(), g = gl, nomi = new Map(r.info.programs.map((p) => [p.program, p])), diretto = r.renderBufferDirect; let ora = null
  const att = new Map(), attributi = (p) => { let L = att.get(p); if (!L) { L = []; const n = g.getProgramParameter(p, g.ACTIVE_ATTRIBUTES); for (let i = 0; i < n; i++) { const a = g.getActiveAttrib(p, i), l = g.getAttribLocation(p, a.name); if (l >= 0) for (let k = 0; k < (a.type === g.FLOAT_MAT4 ? 4 : a.type === g.FLOAT_MAT3 ? 3 : 1); k++) L.push([l + k, a.name]) } L.sort((a, b) => a[0] - b[0]); att.set(p, L) } return L }
  const T = { 5120: 'i8', 5121: 'u8', 5122: 'i16', 5123: 'u16', 5124: 'i32', 5125: 'u32', 5126: 'f', 5131: 'h' }
  const segna = (modo) => {
    const p = g.getParameter(g.CURRENT_PROGRAM); if (!p) return
    const v = attributi(p).map(([l, n]) => (g.getVertexAttrib(l, g.VERTEX_ATTRIB_ARRAY_ENABLED) ? `${n}:${g.getVertexAttrib(l, g.VERTEX_ATTRIB_ARRAY_SIZE)}${T[g.getVertexAttrib(l, g.VERTEX_ATTRIB_ARRAY_TYPE)]}${g.getVertexAttrib(l, g.VERTEX_ATTRIB_ARRAY_NORMALIZED) ? 'n' : ''}/${g.getVertexAttrib(l, g.VERTEX_ATTRIB_ARRAY_STRIDE)}${g.getVertexAttrib(l, g.VERTEX_ATTRIB_ARRAY_DIVISOR) ? 'd' : ''}` : `${n}:-`)).join(' ')
    const b = g.getParameter(g.BLEND) ? [g.BLEND_SRC_RGB, g.BLEND_DST_RGB, g.BLEND_SRC_ALPHA, g.BLEND_DST_ALPHA, g.BLEND_EQUATION_RGB].map((k) => g.getParameter(k)).join('.') : 'no', m = g.getParameter(g.COLOR_WRITEMASK).map(Number).join(''), a = g.getParameter(g.SAMPLE_ALPHA_TO_COVERAGE) ? 'A2C' : ''
    const t = r.getRenderTarget(), dove = `${t ? `${t.texture?.type ?? ''}/${t.texture?.format ?? ''}/${t.count ?? 1}` : 'schermo'}·${g.getParameter(g.SAMPLES)}·${t?.depthTexture ? 'dt' + t.depthTexture.type : t?.depthBuffer ? 'd' : ''}`, k = [v, b, m, a, dove, modo > 3 ? 'tri' : modo ? 'lin' : 'pun'], chiave = k.join('|')
    if (!P.has(p)) P.set(p, new Map()); const Q = P.get(p); let q = Q.get(chiave); if (!q) Q.set(chiave, q = { k, n: 0, chi: new Set() }); q.n++; if (ora) { const [mat, o] = ora; let su = o; const v = []; while (su && v.length < 4) { if (su.name) v.push(su.name); su = su.parent } q.chi.add(`${mat.type}${mat.name ? '«' + mat.name + '»' : ''}${mat.userData?.nome ? ':' + mat.userData.nome : ''} ${v.join('<') || o.type}`) } }
  r.renderBufferDirect = function (c, sc, ge, mat, o, gr) { ora = [mat, o]; try { return diretto.call(this, c, sc, ge, mat, o, gr) } finally { ora = null } }
  for (const f of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']) { vere[f] = g[f]; g[f] = function (...x) { segna(x[0]); return vere[f].apply(g, x) } }
  try { s.ritrae() } finally { r.renderBufferDirect = diretto; for (const f in vere) delete g[f] }
  const righe = []; let tot = 0; for (const [p, Q] of P) { tot += Q.size; const w = nomi.get(p), un = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (const q of Q.values()) righe.push({ id: w?.id ?? -1, tipo: w?.name ?? '?', lungo: w?.cacheKey?.length ?? 0, un, k: q.k, n: q.n, chi: [...q.chi].slice(0, 6), quanti: q.chi.size }) }
  return { tot, programmi: P.size, righe }
}
