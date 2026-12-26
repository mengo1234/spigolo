// node prove/sfuse-dentro.mjs [quante=12] [scena] [dal numero] — un oggetto dentro l'altro: mai.
// Una terrazza vera, i suoi tavoli e le sue cose vere; si urta, si ribalta, si fa scoppiare, e poi si misurano le maglie disegnate una contro l'altra:
// oggetti caduti fra loro, contro quelli ancora in ordine, i mobili, i pali e il pavimento. La profondità è lo spostamento più corto che li libera.
import assert from 'node:assert/strict'
import { BufferAttribute, Matrix4, Scene, Vector3 } from 'three'
const QUANTE = +(process.argv[2] ?? 12), SOLA = process.argv[3], DA = +(process.argv[4] ?? 0), TROPPO = 0.004
const tela = new Proxy({ measureText: () => ({ width: 100 }), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) }, { get: (o, k) => o[k] ?? (() => {}) })
globalThis.document = { createElement: () => ({ getContext: () => tela, width: 1, height: 1 }) }
const { terrazza } = await import('../src/terrazza.js'), { Cose } = await import('../src/persone-cose.js'), { Sfuse } = await import('../src/sfuse.js'), { Mobili } = await import('../src/mobili.js')
const { dentro, scatolaDi } = await import('./dentro.js')
let seme = 1; const semina = (n) => { seme = n * 7919 + 13 }; Math.random = () => { seme = (seme * 48271) % 2147483647; return seme / 2147483647 }

// ───────── La terrazza
function monta(nome, w, d) {
  const scena = new Scene(), { G, S } = terrazza(nome, w, d, () => -0.36); scena.add(G); G.updateMatrixWorld(true)
  G.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && !o.geometry.index && o.geometry.attributes.strato) o.geometry.setIndex(new BufferAttribute(Uint32Array.from({ length: o.geometry.attributes.position.count }, (_, i) => i), 1)) })
  const cose = new Cose(scena, 96), neve = nome === 'Saxnerhütte' ? () => -0.36 : (x, z) => -0.36 + 0.05 * Math.sin(x * 0.7) + 0.04 * z * (z > d / 2), mondo = { scena, altezza: neve, urti: { neve: () => 1, giu: new Set(), suona() {} } }, gruppo = { G, inv: G.matrixWorld.clone().invert(), pronto: true, posate: [], pedana: { w, d }, piani: S.piani, gente: [] }, persone = (mondo.persone = { gruppi: [gruppo], vicine: () => [] })
  const sfuse = (persone.sfuse = new Sfuse({ mondo, cose, schizzi: { butta() {} }, gruppi: () => [gruppo] })), mobili = (mondo.mobili = new Mobili(mondo)); for (const o of G.children) if (o.userData.terra?.mobili) mobili.aggiungi(o)
  const apparecchia = () => { sfuse.azzera(); mobili.azzera(); for (const q of gruppo.posate) if (q.h) cose.lascia(q.h); gruppo.posate = S.fermi.map((f) => { const m = new Matrix4().makeRotationFromEuler(EU.set(f.su ?? 0, f.giro ?? 0, f.rollio ?? 0, 'YXZ')).setPosition(f.x, f.y, f.z), h = cose.prendi(f.tipo); cose.apparecchia(h, m, f.pieno ?? 1); return { h, tipo: f.tipo, m, pieno: f.pieno ?? 1, x: f.x, y: f.y, z: f.z } }) }
  return { nome, w, d, G, S, cose, mondo, gruppo, sfuse, mobili, apparecchia }
}
const { Euler } = await import('three'), EU = new Euler(), forme = new Map()
/** I triangoli disegnati da vicino, nelle coordinate dell'oggetto. */
function maglia(cose, tipo) { if (forme.has(tipo)) return forme.get(tipo); const L = [], M = cose.vasca(tipo).maglie, vicino = M.some((q) => q.banda === 0) ? 0 : 1; for (const { o, banda } of M) { if (banda !== undefined && banda !== vicino) continue; const P = o.geometry.attributes.position, I = o.geometry.index; for (let i = 0, n = I ? I.count : P.count; i < n; i++) { const j = I ? I.getX(i) : i; L.push(P.getX(j), P.getY(j), P.getZ(j)) } } const T = Float32Array.from(L); forme.set(tipo, T); return T }
const v = new Vector3(), porta = (T, m) => { const W = new Float64Array(T.length); for (let i = 0; i < T.length; i += 3) { v.set(T[i], T[i + 1], T[i + 2]).applyMatrix4(m); W[i] = v.x; W[i + 1] = v.y; W[i + 2] = v.z } return W }
const scatole = (z) => { const B = new Float32Array(z.n * 6); for (let k = 0; k < z.n; k++) B.set(scatolaDi(z.T.subarray(k * 13, k * 13 + 9)), k * 6); return B }
function misura(t) {
  const { sfuse, gruppo, cose, mobili } = t, L = [], fermi = [], vere = [], n = new Matrix4()
  for (const q of sfuse.tutte) { let W; if (q.o) { const P = []; q.o.updateMatrixWorld(true); q.o.traverse((o) => { if (!o.isMesh) return; const A = o.geometry.attributes.position, I = o.geometry.index; for (let i = 0, k = I ? I.count : A.count; i < k; i++) { v.fromBufferAttribute(A, I ? I.getX(i) : i).applyMatrix4(o.matrixWorld); P.push(v.x, v.y, v.z) } }); W = Float64Array.from(P) } else { q.h.v.maglie.find((k) => k.banda === undefined || k.banda === q.h.banda).o.getMatrixAt(q.h.i, n); W = porta(maglia(cose, q.tipo), n) } vere.push({ q, nome: q.o ? 'mobile' : q.tipo, W, b: scatolaDi(W) }) }
  for (const q of gruppo.posate) if (q.h) { const W = porta(maglia(cose, q.tipo), q.m); fermi.push({ nome: q.tipo + ' in ordine', W, b: scatolaDi(W) }) }
  const pari = (a, b, g) => { if (g > 0) L.push({ g, che: `${a} in ${b}` }) }
  for (const [i, a] of vere.entries()) { if (a.q.R.mobile) { for (const b of vere.slice(i + 1)) if (!b.q.R.mobile) pari(b.nome, a.nome, dentro(b.W, a.W, b.b, a.b)); continue }
    for (const b of vere.slice(i + 1)) pari(a.nome, b.nome, dentro(a.W, b.W, a.b, b.b)); for (const b of fermi) pari(a.nome, b.nome, dentro(a.W, b.W, a.b, b.b))
    { let g = 0; for (let i = 0; i < a.W.length; i += 3) { const x = a.W[i], z = a.W[i + 2]; if (Math.abs(x) < t.w / 2 + 0.02 && Math.abs(z) < t.d / 2 + 0.02) continue; g = Math.max(g, t.mondo.altezza(x, z) - (a.q.c.scavo ?? 0) - 0.03 - a.W[i + 1]) } if (g > 0) { pari(a.nome, 'neve', g); L.at(-1).dove = JSON.stringify([a.q.c.p, a.q.c.v, a.q.c.scavo, a.q.c.posato, a.q.c.dorme]) } }
    if (Math.abs((a.b[0] + a.b[3]) / 2) < t.w / 2 && Math.abs((a.b[2] + a.b[5]) / 2) < t.d / 2 && a.b[1] < -0.001) { let g = 0; for (let i = 0; i < a.W.length; i += 3) if (Math.abs(a.W[i]) < t.w / 2 - 0.01 && Math.abs(a.W[i + 2]) < t.d / 2 - 0.01 && a.W[i + 1] > -0.2) g = Math.max(g, -a.W[i + 1]); pari(a.nome, 'pavimento', g); if (g > TROPPO) L.at(-1).dove = JSON.stringify([a.q.c.p, a.q.c.q, a.q.c.fondo, a.q.c.quieto, a.q.c.veglia]) }
    for (const z of mobili.gruppi.map((g) => mobili.zuppa(g))) { z.avanti(); z.boxe ??= scatole(z); const T = []; for (let k = 0; k < z.n; k++) { const o = k * 13, e = k * 6, B = z.boxe; if (B[e] > a.b[3] + 0.13 || B[e + 3] < a.b[0] - 0.13 || B[e + 2] > a.b[5] + 0.13 || B[e + 5] < a.b[2] - 0.13) continue; let via = false; for (let j = 0; j < 3 && !via; j++) via = Math.min(z.T[o + j], z.T[o + 3 + j], z.T[o + 6 + j]) > a.b[j + 3] + 0.13 || Math.max(z.T[o + j], z.T[o + 3 + j], z.T[o + 6 + j]) < a.b[j] - 0.13; if (!via && z.vivo(k)) for (let j = 0; j < 9; j++) T.push(z.T[o + j]) } if (T.length) pari(a.nome, 'struttura', dentro(a.W, Float64Array.from(T), a.b)); if (T.length && L.at(-1)?.che === a.nome + ' in struttura') L.at(-1).dove = JSON.stringify([a.q.c.p.map((x) => +x.toFixed(2)), a.q.c.tocca, a.q.c.murato, a.q.c.entrato, a.q.c.dorme, a.q.c.muri?.length, a.q.c.v]) } }
  return L
}

// ───────── Le scene
const tavoli = (t) => t.S.piani.filter((p) => p.y > 0.6 && p.y < 0.95 && t.gruppo.posate.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 1.1)), scegli = (L) => L[Math.floor(Math.random() * L.length)]
const SCENE = {
  // prima ancora di toccare niente: le cose in ordine non si entrano dentro (gli sci delle rastrelliere li guarda sci-fermi)
  ordine: null,
  travolto(t) { const p = scegli(tavoli(t)), a = Math.random() * 6.283, f = 2 + Math.random() * 4; t.sfuse.travolge(p.x, p.z, 1.3, [Math.sin(a) * f, 0, Math.cos(a) * f], 0.7) },
  scoppio(t) { const p = scegli(tavoli(t)); t.sfuse.scoppio(p.x + 0.3, p.y, p.z + 0.2, 5, 9) },
  ribaltato(t) { const q = scegli([...t.mobili.vicini(0, 0, 20)].filter((q) => q.o.tipo === 'tavolo')), e = q.m.elements, s = Math.random() < 0.5 ? 1 : -1, J = 420 * s; t.mobili.stacca(q, { J: [e[8] * J, 45, e[10] * J], K: [q.x, q.y + 0.6, q.z], forte: 5 }) },
  mucchio(t) { const p = scegli(tavoli(t)), L = ['piatto', 'boccale', 'casco1', 'vino', 'bombardino', 'guanti1', 'magnum', 'telefono', 'casco0', 'vassoio', 'posacenere', 'forchetta']; for (const [i, k] of L.entries()) { const a = Math.random() * 6.283; t.sfuse.lancia(k, new Matrix4().makeRotationFromEuler(EU.set(Math.random() * 3, a, 0, 'XYZ')).setPosition(p.x + (Math.random() - 0.5) * 0.5, p.y + 0.35 + i * 0.28, p.z + (Math.random() - 0.5) * 0.3), [0, -0.5, 0]) } },
}
const terrazze = [monta('Saxnerhütte', 10.5, 8.5), monta("Ratschingser Stub'n", 15.5, 12.5)], conto = {}; let male = 0; const dt = 1 / 60
for (const t of terrazze) { for (const g of t.mobili.gruppi) t.mobili.zuppa(g).avanti(); t.apparecchia(); if (t.sfuse.prepara) { const passi = []; for (let k = 0; k < 9000 && (t.sfuse.fucina || !t.sfuse.riposo); k++) { const i = performance.now(); t.sfuse.passo(dt, null); passi.push(performance.now() - i) } passi.sort((a, b) => b - a); if (process.env.SPIA) console.log('preparate', t.sfuse.gusci.size, 'forme, i passi più lunghi', passi.slice(0, 6).map((q) => q.toFixed(1)).join(' ')) } } // nel gioco si preparano un po' per volta
if (!SOLA || SOLA === 'ordine') for (const t of [...terrazze, monta('Kalcheralm', 10.5, 8.5)]) { t.apparecchia(); const L = t.gruppo.posate.map((q) => { const W = porta(maglia(t.cose, q.tipo), q.m); return { q, W, b: scatolaDi(W) } }); for (const [i, a] of L.entries()) for (const b of L.slice(i + 1)) { const g = dentro(a.W, b.W, a.b, b.b); if (g > TROPPO) { male++; console.log('in ordine', t.nome, a.q.tipo, a.q.x.toFixed(2), a.q.z.toFixed(2), b.q.tipo, b.q.x.toFixed(2), b.q.z.toFixed(2), (g * 1000).toFixed(0) + ' mm') } } }
for (const [nome, fa] of Object.entries(SCENE)) { if (!fa || SOLA && SOLA !== nome) continue; const ferme = [], volo = [], che = new Map(); let ms = 0, passi = 0, picco = 0, lente = 0, cose = 0
  for (let n = DA; n < DA + QUANTE; n++) { const t = terrazze[n % 2]; semina(n + nome.length * 100); t.apparecchia(); fa(t); let k = 0
    for (; k < 900 && (k < 30 || t.sfuse.svegli.size); k++) { const i = performance.now(); t.sfuse.passo(dt, null); const q = performance.now() - i; ms += q; picco = Math.max(picco, q); passi++; if (k % 20 === 19 && k < 120) for (const q of misura(t)) { volo.push(q.g); if (process.env.SPIA && q.g > 0.009) console.log('volo', n, k, q.che, q.dove ?? '', (q.g * 1000).toFixed(0)) } }
    cose += t.sfuse.tutte.length; if (t.sfuse.svegli.size) { lente += t.sfuse.svegli.size; if (process.env.SPIA) console.log('sveglie', n, [...t.sfuse.svegli].map((q) => `${q.tipo} v ${q.c.p.map((x) => x.toFixed(2))} tocca ${q.c.tocca} w ${Math.hypot(...q.c.w).toFixed(2)} v ${Math.hypot(...q.c.v).toFixed(2)} fondo ${(q.c.fondo * 1000).toFixed(0)}`).join(', ')) }
    for (const q of misura(t)) { ferme.push(q.g); if (q.g > TROPPO) { che.set(q.che, Math.max(q.g, che.get(q.che) ?? 0)); if (process.env.SPIA) console.log(nome, n, q.che, q.dove ?? '', (q.g * 1000).toFixed(0) + ' mm') } } }
  const oltre = (L, g) => L.filter((q) => q > g + 1e-6).length; male += oltre(ferme, TROPPO); conto[nome] = { cose, toccate: ferme.length, oltre4mm: oltre(ferme, 0.004), oltre2cm: oltre(ferme, 0.0199), peggio: Math.max(0, ...ferme) * 1000 + ' mm', 'in volo oltre 1 cm': oltre(volo, 0.0095), 'peggio in volo': Math.max(0, ...volo) * 1000 + ' mm', 'mai ferme': lente, ms: +(ms / passi).toFixed(2), picco: +picco.toFixed(1) }
  console.log(nome, JSON.stringify(conto[nome])); if (che.size) console.log('   ', [...che].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, g]) => `${k} ${(g * 1000).toFixed(0)}`).join(' · ')) }
assert.equal(male, 0, `${male} oggetti dentro qualcos'altro`); console.log('OK · niente è dentro niente'); process.exit(0)
