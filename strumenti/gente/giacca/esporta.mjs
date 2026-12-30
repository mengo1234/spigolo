// I vestiti della gente nelle pose difficili dei dialoghi, senza browser: stesse ossa e stessi conti del disegno (persone-corpo.js), rifatti qui.
// node prove/vestiti-pose.mjs            → numeri e controllo
// node prove/vestiti-pose.mjs foto.png [giacca,maglione,piumino,calzoni] [pose,…] → anche il disegno
// PRIMA=1 spegne la correzione (torsione e fianco), per confrontare.
import { readFile } from 'node:fs/promises'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { BufferAttribute, BufferGeometry, Vector3, Quaternion, Matrix4 } from 'three'
import * as K from '../../../src/persone-corpo.js'
import { Posa } from '../../../src/persone-ossa.js'
import { distendi, inJS, ponte, VESTE } from '../../../src/vestiti-tesi.js'
import { NOMI, pesiSpallaSubito } from '../../../src/spalla-gente.js'
import { giraSpalla } from '../../../prove/giro-spalla.mjs'
globalThis.STOFFA_PRIMA = true // i capi si cuciono com'erano; la correzione la si mette qui sotto, così si confronta sulla stessa maglia
const rete = globalThis.fetch
try { globalThis.fetch = async (f) => new Response(await readFile('public' + f)); await (process.env.PRONTI && existsSync(process.env.PRONTI) ? K.caricaCorpi() : K.carica({ capi: [] })) } finally { globalThis.fetch = rete }
const I = K.INDICE, D = K.datiOssa, PRIMA = !!process.env.PRIMA, V = (...a) => new Vector3(...a)
const [foto, quali = 'giacca,maglione,piumino', scelte] = process.argv.slice(2)

// ---- le pose: [braccio, avambraccio] a destra e a sinistra come in attori.js (x fuori, y su, z avanti); gambe: [coscia, stinco]
const GIU = [[0.24, -0.96, 0.06], [0.04, -0.9, 0.42]]
export const POSE = {
  giu: { D: GIU, S: GIU }, fianchi: { D: [[0.74, -0.62, -0.22], [-0.66, -0.62, 0.4]], S: [[0.74, -0.62, -0.22], [-0.66, -0.62, 0.4]] },
  spiega: { D: [[0.32, -0.84, 0.36], [0.3, 0.2, 0.9]], S: [[0.32, -0.84, 0.36], [0.3, 0.2, 0.9]] }, conserte: { D: [[0.2, -0.86, 0.46], [-0.93, 0.18, 0.3]], S: [[0.2, -0.88, 0.42], [-0.9, 0.05, 0.42]] },
  indica: { D: [[0.6, -0.12, 0.8], [0.6, 0.05, 0.8]], S: GIU }, saluta: { D: [[0.72, 0.3, 0.35], [0.2, 0.95, 0.12]], S: GIU },
  aiuto: { D: [[0.55, 0.75, 0.1], [0.3, 0.95, 0.1]], S: [[0.55, 0.75, 0.1], [-0.2, 0.95, 0.1]] }, testa: { D: [[0.8, 0.28, 0.42], [-0.62, 0.72, -0.25]], S: [[0.8, 0.28, 0.42], [-0.62, 0.72, -0.25]] },
  dito: { D: [[0.3, -0.66, 0.66], [0.1, 0.96, 0.15]], S: GIU }, pugno: { D: [[0.34, -0.3, 0.85], [0.02, 0.96, 0.22]], S: GIU }, abbraccia: { D: [[0.9, -0.2, 0.4], [0.4, 0.35, 0.8]], S: [[0.9, -0.2, 0.4], [0.4, 0.35, 0.8]] },
  raccoglie: { D: [[0.12, -0.85, 0.5], [-0.1, -0.9, 0.42]], S: GIU, busto: 58, gambe: [[0.1, -0.7, 0.7], [0.05, -0.8, -0.6]] }, seduto: { D: GIU, S: GIU, gambe: [[0.12, -0.15, 0.98], [0.05, -0.9, 0.1]] }, passo: { D: GIU, S: GIU, gambe: [[0.08, -0.8, 0.6], [0.05, -0.85, -0.5]] },
}
const terna = (y, x) => { const b = y.clone().normalize(), z = V().crossVectors(x, b).normalize(); return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(V().crossVectors(b, z), b, z)) }
/** Lo scheletro in posa, con gli stessi conti di atleta.js: clavicola che segue il braccio, omero girato come vuole il gomito. */
export function inPosa(posa, nome) {
  const F = POSE[nome], r = posa.r, at = (n) => V(r[I[n] * 3], r[I[n] * 3 + 1], r[I[n] * 3 + 2]), dir = (a, b) => at(b).sub(at(a)).normalize(), q0 = new Quaternion()
  posa.azzera(); if (F.busto) { for (const n of ['Spine', 'Spine1', 'Spine2']) posa.gira(n, F.busto / 3); posa.gira('Pelvis', 0) } posa.avanti()
  const metti = (n, q) => { posa.orienta(I[n], q.x, q.y, q.z, q.w); posa.avanti() }, busto = new Quaternion().fromArray(posa.R, I.Spine2 * 4), su = V(0, 1, 0).applyQuaternion(busto)
  for (const [l, k, lato] of [['L', 1, 'S'], ['R', -1, 'D']]) {
    const [so, sa] = F[lato].map(([x, y, z]) => V(x * k, y, z).applyQuaternion(busto).normalize()), om = dir(l + '_UpperArm', l + '_Forearm'), av = dir(l + '_Forearm', l + '_Hand'), cer = V().crossVectors(om, av).normalize()
    const ri = om.clone().applyQuaternion(busto), alzato = so.dot(su) - ri.dot(su), giro = new Quaternion().setFromUnitVectors(ri, so); { const S0 = at(l + '_UpperArm'), l1 = at(l + '_Forearm').distanceTo(S0), l2 = at(l + '_Hand').distanceTo(at(l + '_Forearm')), H = S0.clone().addScaledVector(so, l1).addScaledVector(sa, l2); posa._spalla(posa.M[l], k, H.x, H.y, H.z, 1); posa.avanti() }
    const cb = V().crossVectors(so, sa); if (cb.length() < .01) cb.copy(cer); cb.normalize()
    metti(l + '_UpperArm', terna(so, cb).multiply(terna(om, cer).invert())); metti(l + '_Forearm', terna(sa, cb).multiply(terna(av, cer).invert())); metti(l + '_Hand', new Quaternion().fromArray(posa.R, I[l + '_Forearm'] * 4))
    if (F.gambe && !(nome === 'passo' && k < 0)) { const [c, s] = F.gambe.map(([x, y, z]) => V(x * k, y, z).normalize()), X = V(1, 0, 0); metti(l + '_Thigh', terna(c, X).multiply(terna(dir(l + '_Thigh', l + '_Calf'), X).invert())); metti(l + '_Calf', terna(s, X).multiply(terna(dir(l + '_Calf', l + '_Foot'), X).invert())) }
  }
}

// ---- il disegno dei vertici, rifatto in JS (VERT di persone-corpo.js: posa + snoda, senza le pieghe fini)
const li = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, mx = (a, b, t) => a + (b - a) * t
const riga = (o) => D.subarray(o * 12, o * 12 + 12), cella = (c) => D.subarray(c * 4, c * 4 + 4), M12 = () => new Float64Array(12)
const ap = (m, p, w = 1) => V(m[0] * p.x + m[1] * p.y + m[2] * p.z + m[3] * w, m[4] * p.x + m[5] * p.y + m[6] * p.z + m[7] * w, m[8] * p.x + m[9] * p.y + m[10] * p.z + m[11] * w)
const misto = (a, b, t) => { const m = M12(); for (let i = 0; i < 12; i++) m[i] = mx(a[i], b[i], t); return m }
const CORREGGI = PRIMA ? null : inJS // la correzione nuova, la stessa del disegno (vestiti-tesi.js)
export function vertici(g) {
  const { position: P, ossa4: O, pesi4: W } = g.attributes, out = new Float32Array(P.count * 3), p = V()
  for (let i = 0; i < P.count; i++) {
    p.fromBufferAttribute(P, i); const o = O.array.slice(i * 4, i * 4 + 4), w = Array.from(W.array.slice(i * 4, i * 4 + 4), (x) => x / 255), is = p.x < 0 ? 1 : 0
    let m = M12(); for (let k = 0; k < 4; k++) if (w[k] > .003) { const b = riga(o[k]); for (let j = 0; j < 12; j++) m[j] += b[j] * w[k] }
    if (globalThis.MATRICI) globalThis.MATRICI.set(m, i * 12)
    let t = ap(m, p); const peso = (b) => o.reduce((s, x, k) => s + (x === b ? w[k] : 0), 0); let A = 15 + 19 * is, B = A + 1, br = true, wa = peso(A), wb = peso(B)
    if (!PRIMA && !g.gambe && wb < .002) { const q = giraSpalla([p.x, p.y, p.z], [0, 1, 0], m, riga(A), wa, cella(196 + is), cella(192 + is)); if (q) t = V(...q.t) }
    if (wa + wb < .5) { br = false; A = 2 + 4 * is; B = A + 1; wa = peso(A); wb = peso(B) }
    if (wa + wb > .5) { const g4 = cella((br ? 192 : 194) + is), de = cella((br ? 208 : 210) + is), ra = br ? .058 : .08, G = V(g4[0], g4[1], g4[2]), DE = V(de[0], de[1], de[2]), s4 = cella((br ? 196 : 212) + is), q = p.clone().sub(G), asse = G.clone().sub(V(s4[0], s4[1], s4[2])).normalize()
      if (wa > .004 && wb > .004 && g4[3] > .02) { const a = riga(A), b = riga(B), k2 = a[0] ** 2 + a[1] ** 2 + a[2] ** 2; let u = wb / (wa + wb); u = mx(u, li(.16, .84, u), .8); const M = misto(a, b, u), d3 = (x, i, y, j) => x[i] * y[j] + x[i + 1] * y[j + 1] + x[i + 2] * y[j + 2]
        const h = V(d3(b, 8, a, 4) - d3(b, 4, a, 8), d3(b, 0, a, 8) - d3(b, 8, a, 0), d3(b, 4, a, 0) - d3(b, 0, a, 4)).divideScalar(k2), sn = h.length(), co = .5 * ((d3(b, 0, a, 0) + d3(b, 4, a, 4) + d3(b, 8, a, 8)) / k2 - 1); h.divideScalar(Math.max(sn, 1e-4))
        let st = 1 / Math.max(.22, Math.sqrt(Math.max(0, (1 - u) ** 2 + u * u + 2 * u * (1 - u) * co))); const entra = li(.55, .95, wa + wb) * li(.01, .06, sn), l = q.dot(asse), nq = q.clone().addScaledVector(asse, -l).normalize(); st = mx(Math.min(st, 1.05), st, 1 - li(-.35, .55, nq.dot(DE)))
        let d = ap(M, q, 0); if (sn > .01) { const hh = h.clone().multiplyScalar(h.dot(d)); d = d.sub(hh).multiplyScalar(st).add(hh) } const fuori = Math.max(0, -nq.dot(DE)), f = ap(M, DE, 0).multiplyScalar(-st); d.addScaledVector(f, li(.3, 1.7, g4[3]) * Math.exp(-l * l / (ra * ra * .8)) * fuori * fuori * ra * .2); t.lerp(ap(M, G).add(d), entra) } }
    const alaVecchia = (t) => { if (Math.abs(p.x) < .27) { const sp = cella(196 + is), u = li(-.35, .6, sp[3]); if (u > .01) { const qx = Math.abs(p.x) - Math.abs(sp[0]), qy = p.y - sp[1], k = u * .85 * li(.88, 1.08, p.y) * (1 - li(-.13, -.05, qy)) * (1 - li(-.02, .045, qx + .12 * Math.min(0, qy + .13))); t.lerp(ap(misto(riga(10), riga(11), li(1.1, 1.3, p.y)), p), k) } } return t }
    t = CORREGGI && !g.gambe ? CORREGGI({ p, t, riga, cella, ap, is }) : alaVecchia(t)
    if (!g.gambe) out.ponte = Math.max(out.ponte ?? 0, ponte({ p, t, riga, cella, ap, is }))
    out[i * 3] = t.x; out[i * 3 + 1] = t.y; out[i * 3 + 2] = t.z
  }
  return out
}
/** Quanto la stoffa è tirata: lunghezza dei lati in posa contro riposo, nella zona di spalla e ascella (o tutta). */
export function misura(g, v) {
  const P = g.attributes.position, idx = g.index.array, L = []; let area = 0, sch = 0
  for (let i = 0; i < idx.length; i += 3) for (let k = 0; k < 3; k++) { const a = idx[i + k], b = idx[i + (k + 1) % 3]; if (a > b) continue; const y = P.getY(a), d = Math.hypot(P.getX(a) - P.getX(b), y - P.getY(b), P.getZ(a) - P.getZ(b)); if (d < .003) continue; const e = Math.hypot(v[a * 3] - v[b * 3], v[a * 3 + 1] - v[b * 3 + 1], v[a * 3 + 2] - v[b * 3 + 2]) / d; L.push(e); area += d; if (e > 1.8 || e < .35) sch += d }
  L.sort((a, b) => a - b); return { p99: L[L.length * .99 | 0], max: L.at(-1), guasti: sch / area * 100 }
}
// ---- una matita semplice: triangoli con profondità, luce di lato e quadretti attaccati alla stoffa a riposo
export function disegna(img, W, H, x0, y0, w, h, g, v, giro, centro = [0, 1.25], alto = 1.25) {
  const P = g.attributes.position, idx = g.index.array, z = new Float32Array(w * h).fill(-1e9), c = Math.cos(giro), s = Math.sin(giro), S = h / alto
  const X = (i) => (v[i * 3] * c + v[i * 3 + 2] * s - centro[0]) * S + w / 2, Y = (i) => h / 2 - (v[i * 3 + 1] - centro[1]) * S, Z = (i) => -v[i * 3] * s + v[i * 3 + 2] * c
  // normali medie, come nel gioco
  const N = new Float32Array(v.length); for (let i = 0; i < idx.length; i += 3) { const [a, b, d] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3], u = [0, 1, 2].map((k) => v[b + k] - v[a + k]), t = [0, 1, 2].map((k) => v[d + k] - v[a + k]), n = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]]; for (const j of [a, b, d]) for (let k = 0; k < 3; k++) N[j + k] += n[k] }
  for (let i = 0; i < idx.length; i += 3) { const T = [idx[i], idx[i + 1], idx[i + 2]], x = T.map(X), y = T.map(Y), q = T.map(Z), ar = (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0]); if (Math.abs(ar) < 1e-6) continue
    for (let py = Math.max(0, Math.ceil(Math.min(...y))); py <= Math.min(h - 1, Math.max(...y)); py++) for (let px = Math.max(0, Math.ceil(Math.min(...x))); px <= Math.min(w - 1, Math.max(...x)); px++) {
      const b1 = ((px - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (py - y[0])) / ar, b2 = ((x[1] - x[0]) * (py - y[0]) - (px - x[0]) * (y[1] - y[0])) / ar, b0 = 1 - b1 - b2; if (b0 < 0 || b1 < 0 || b2 < 0) continue; const zz = b0 * q[0] + b1 * q[1] + b2 * q[2], o = py * w + px; if (zz <= z[o]) continue; z[o] = zz
      const f = (A, k) => b0 * A[T[0] * 3 + k] + b1 * A[T[1] * 3 + k] + b2 * A[T[2] * 3 + k]; let nx = f(N, 0), ny = f(N, 1), nz = f(N, 2); const nl = Math.hypot(nx, ny, nz) || 1, dx = (nx * c + nz * s) / nl, dz = (-nx * s + nz * c) / nl; ny /= nl
      const R = P.array, rx = f(R, 0), ry = f(R, 1), rz = f(R, 2), qu = (Math.abs(((rx + rz * .3) * 20 % 1 + 1) % 1 - .5) > .46 || Math.abs((ry * 20 % 1 + 1) % 1 - .5) > .46), fro = ar < 0, l = fro ? .28 + .72 * Math.max(0, dx * -.5 + ny * .5 + dz * .7) : .15, O = ((y0 + py) * W + x0 + px) * 3; img[O] = (fro ? qu ? 235 : 150 : 255) * l; img[O + 1] = (qu ? 225 : 62) * l; img[O + 2] = (qu ? 215 : 78) * l } }
}
export function png(file, img, W, H) { const crc = (b) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xedb88320 : 0) } return ~c >>> 0 }, pezzo = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), e = Buffer.alloc(4); l.writeUInt32BE(d.length); e.writeUInt32BE(crc(b)); return Buffer.concat([l, b, e]) }, h = Buffer.alloc(13); h.writeUInt32BE(W); h.writeUInt32BE(H, 4); h[8] = 8; h[9] = 2; const r = Buffer.alloc(H * (W * 3 + 1)); for (let y = 0; y < H; y++) Buffer.from(img.buffer, y * W * 3, W * 3).copy(r, y * (W * 3 + 1) + 1); writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), pezzo('IHDR', h), pezzo('IDAT', deflateSync(r)), pezzo('IEND', Buffer.alloc(0))])) }

/** PRONTI=file: i capi già cuciti si tengono da parte, così le volte dopo si parte subito. */
const PR = process.env.PRONTI, tenuti = PR && existsSync(PR) ? JSON.parse(readFileSync(PR)) : {}, TIPO = { position: Float32Array, ossa4: Uint8Array, pesi4: Uint8Array }
function capo(n, fai) {
  if (!tenuti[n]) { const g = fai(); tenuti[n] = { index: [...g.index.array], ...Object.fromEntries(Object.keys(TIPO).map((a) => [a, [...g.attributes[a].array]])) }; if (PR) writeFileSync(PR, JSON.stringify(tenuti)) }
  const q = tenuti[n], g = new BufferGeometry(); if (!PRIMA && VESTE.test(n)) { const k = q.position.length / 3, b = new ArrayBuffer(k * 22), z = { i16: new Int16Array(b), u8: new Uint8Array(b), i: q.index, v0: 0, n: k, i0: 0, m: q.index.length }, sc = 2.2 / 32767; for (let i = 0; i < k; i++) for (let a = 0; a < 4; a++) { if (a < 3) z.i16[i * 11 + a] = Math.round(q.position[i * 3 + a] / sc); z.u8[i * 22 + 14 + a] = q.ossa4[i * 4 + a]; z.u8[i * 22 + 18 + a] = q.pesi4[i * 4 + a] } const t = performance.now(), d = pesiSpallaSubito(z, sc, NOMI.map((n) => I[n]), false, distendi(z, sc, K.RIPOSO, I)); console.log(n, 'pesi nuovi in', Math.round(performance.now() - t), 'ms'); q.ossa4 = d.o; q.pesi4 = d.w } g.setIndex(q.index); for (const a in TIPO) g.setAttribute(a, new BufferAttribute(new TIPO[a](q[a]), a === 'position' ? 3 : 4)); return g
}
const POS={giu:[[.17,-.97,-.02],[.06,-.96,.24]],alzate:[[.62,.76,.10],[.05,.98,.10]],conserte:[[.04,-.80,.66],[-.93,.20,.36]],seduta:[[.16,-.86,.48],[-.12,-.20,.97]],curva:[[.42,-.62,.66],[.10,-.10,.99]]}
const G={seduta:[[.18,-.12,.98],[.02,-.99,.05],14],curva:[[.23,-.67,.70],[0,-.87,-.48],38]}
const posa=new Posa({petto:.4},1), g=capo('giacca',()=>K.cuci([{capi:[{n:'giacca',posto:K.POSTO.sopra,disegno:K.DISEGNO.liscio}],riga:0,forma:{petto:.4}}],0)), idx=g.index.array
writeFileSync('prove/uscite/sarto/gioco/legami.f32', Buffer.from(Float32Array.from(g.attributes.position.array).buffer)) // la maglia com'è cucita: è questa la «position» del disegno
{ posa.azzera(); posa.avanti(); posa.scrivi(0); const v=vertici(g); let o=''; for(let k=0;k<v.length;k+=3) o+='v '+v[k].toFixed(5)+' '+(-v[k+2]).toFixed(5)+' '+v[k+1].toFixed(5)+'\n'; for(let k=0;k<idx.length;k+=3) o+='f '+(idx[k]+1)+' '+(idx[k+1]+1)+' '+(idx[k+2]+1)+'\n'; writeFileSync('prove/uscite/sarto/gioco/riposo.obj',o) }
for(const n in POS){ const b=(G[n]?.[2]??0)*Math.PI/180, giu=([x,y,z])=>[x,y*Math.cos(b)+z*Math.sin(b),-y*Math.sin(b)+z*Math.cos(b)], S=POS[n].map(giu), D=n==='conserte'?[[.04,-.74,.90],[-.93,.10,.36]]:S
  POSE[n]={D,S,busto:b*180/Math.PI||undefined,gambe:G[n]?.slice(0,2)}; inPosa(posa,n); posa.scrivi(0); globalThis.MATRICI=new Float32Array(g.attributes.position.count*12); const v=vertici(g); { const b=(n)=>Array.from(K.datiOssa.subarray(I[n]*12,I[n]*12+12)); writeFileSync('prove/uscite/sarto/gioco/'+n+'.m32',Buffer.from(globalThis.MATRICI.buffer)); writeFileSync('prove/uscite/sarto/gioco/'+n+'.json',JSON.stringify({petto:b('Spine2'),R:[b('R_UpperArm'),b('R_Forearm')],L:[b('L_UpperArm'),b('L_Forearm')],riposo:Object.fromEntries(['R_UpperArm','R_Forearm','R_Hand','L_UpperArm','L_Forearm','L_Hand'].map((k)=>[k,K.RIPOSO[I[k]]])),celle:[192,193,196,197].map((c)=>Array.from(cella(c)))})) } let o=''
  for(let k=0;k<v.length;k+=3) o+='v '+v[k].toFixed(5)+' '+(-v[k+2]).toFixed(5)+' '+v[k+1].toFixed(5)+'\n'
  for(let k=0;k<idx.length;k+=3) o+='f '+(idx[k]+1)+' '+(idx[k+1]+1)+' '+(idx[k+2]+1)+'\n'
  writeFileSync('prove/uscite/sarto/gioco/'+n+'.obj',o); console.log(n,v.length/3,'punti',idx.length/3,'triangoli') }
process.exit(0)
