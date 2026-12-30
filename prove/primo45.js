// La leva del primo vertice (src/primo-vertice.js) per prove/fluido45.mjs: NUOVE=primo45.js … 'foto=ultimo vertice' 'leve=ultimo vertice'. Con la leva si torna a prendere l'ultimo, com'era prima.
// Prima delle leve guarda tutto quello che c'è nella scena: in quali maglie i tre vertici di un triangolo non hanno gli stessi numeri «flat»? Lì l'immagine cambierebbe.
const LETTI = { mat: [0, 1, 2, 3], scorza: [3], cuci: [0], materia: [0, 1], come: [0, 1, 2, 3], chi: [0, 1, 2, 3] } // attributo: quali numeri legge il programma da un vertice solo; gli istanziati non contano, sono uguali per forza
export function guarda(scene) {
  const visti = new Set(), male = new Map(), conta = {}; for (const R of scene) R.traverse((o) => {
    const g = o.geometry; if (!g?.attributes || visti.has(g)) return; visti.add(g); const m = [o.material].flat()[0], A = g.attributes, L = Object.keys(LETTI).filter((k) => A[k] && !A[k].isInstancedBufferAttribute && !A[k].data?.isInstancedInterleavedBuffer).map((k) => [k, (v) => LETTI[k].filter((i) => i < A[k].itemSize).map((i) => A[k].getComponent(v, i)).join()])
    if (A.grana && A.color) L.push(['grana', (v) => { const z = A.grana.getZ(v), so = z % 16; return `${so},${A.uv ? [A.uv.getX(v), A.uv.getY(v)] + '' : ''}`.split(',')[0] }]); if (/disegn|vetr|finestr/i.test(`${m?.name} ${o.name}`) && A.color) L.push(['color', (v) => [0, 1, 2, 3].map((i) => (i < A.color.itemSize ? A.color.getComponent(v, i) : 1)).join()])
    if (!L.length || !A.position?.count) return; let I = g.index?.array; const n = I ? I.length : A.position.count; if ((I && !I.length) || !n) return
    for (const [k, leggi] of L) { const nota = new Map(), di = (v) => { let q = nota.get(v); if (q === undefined) try { nota.set(v, (q = leggi(v))) } catch { return null } return q }; let t = 0, d = 0; for (let i = 0; i + 2 < n; i += 3) { const [a, b, c] = I ? [I[i], I[i + 1], I[i + 2]] : [i, i + 1, i + 2]; t++; const x = di(a); if (x !== di(b) || x !== di(c)) d++ } const C = conta[k] ??= { maglie: 0, triangoli: 0, diversi: 0 }; C.maglie++; C.triangoli += t; C.diversi += d; if (d) { let q = o, via = []; while (q && via.length < 4) { via.push(q.name || q.type); q = q.parent } const s = `${k} · ${via.join(' in ')} · ${m?.name || m?.type}`, w = male.get(s) ?? [0, 0]; w[0] += d; w[1] += t; male.set(s, w) } }
  }); return { conta, male: [...male].sort((a, b) => b[1][0] - a[1][0]).slice(0, 30).map(([k, [d, t]]) => `${d} di ${t} ${k}`) }
}
globalThis.__leveNuove = (S) => ({ 'ultimo vertice': () => { const e = S.r.getContext().getExtension('WEBGL_provoking_vertex'); e?.provokingVertexWEBGL(e.LAST_VERTEX_CONVENTION_WEBGL); return () => e?.provokingVertexWEBGL(e.FIRST_VERTEX_CONVENTION_WEBGL) } })
globalThis.__preparaLeve = async (S, corto) => { const G = S.r.getContext(), e = G.getExtension('WEBGL_provoking_vertex'); return { estensione: !!e, accesa: e && G.getParameter(e.PROVOKING_VERTEX_WEBGL) === e.FIRST_VERTEX_CONVENTION_WEBGL, ...(corto ? { conta: {}, male: [] } : guarda([S.scenaAp, S.s])) } }
/** Le foto del posto non bastano: la riga tocca la gente, e dal posto può non vedersene nessuno. A scena ferma la camera va davanti a chi conta. */
export function mira(che) {
  const S = __s.scena, V = S.c.position.constructor, da = S.c.position.clone(), punti = []
  if (che === 'gente') for (const g of S.ap.persone?.gruppi ?? []) if (g.pronto) for (const p of g.gente) { const v = new V(p.corpo.x, p.corpo.y ?? 0, p.corpo.z).applyMatrix4(g.G.matrixWorld); if ([v.x, v.y, v.z].every(Number.isFinite)) punti.push([v, p.d?.tipo ?? '']) }
  if (che === 'animale' && globalThis.__ferito) { const b = globalThis.__ferito; punti.push([new V(b.x, b.y, b.z), b.nome]) }
  if (!punti.length) return null
  punti.sort((a, b) => a[0].distanceTo(da) - b[0].distanceTo(da)); const [q, nome] = punti[0], vicini = punti.filter(([v]) => v.distanceTo(q) < 5), via = da.sub(q).setY(0); if (via.lengthSq() < .01) via.set(0, 0, 1); via.normalize(); const alto = che === 'gente' ? 1.25 : .4
  S.c.position.copy(q).addScaledVector(via, che === 'gente' ? 3.2 : 2.6); S.c.position.y = Math.max(q.y + alto + .5, S.ap.altezza(S.c.position.x, S.c.position.z) + .6); S.c.lookAt(q.x, q.y + alto, q.z); S.c.updateMatrixWorld(); return { nome, vicini: vicini.length }
}
