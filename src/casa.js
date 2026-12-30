// Le case del paese. Ogni casa è una lista di corpi (dal contorno vero di OpenStreetMap) con piani, materiali, balconi e tetto:
// i dati particolari, edificio per edificio, stanno in case-segni.js; qui c'è come si monta quella che si vede da vicino.
import * as THREE from 'three'
import { materiali, parapetto, corpo, tetto, faccia, balcone, camino, tettoia, lanterna, coltre, cuscino, legnaia, alberello, slitta, panca, rami } from './edile.js'
import { STILI, SEGNI, taglio } from './case-segni.js'
import { calce, cornicione, cantonali, marcapiano, vuoto, giunti, meridiana, ingresso, contatore, parabola, chiusura } from './facciate.js'

const PI = Math.PI, GR = PI / 180
/** A due numeri, come in paese.js: la casa da vicino e quella da lontano pescano le stesse sorti. */
const caso = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }
/** Il punto (u, v) della casa nel mondo. */
export const nelMondo = (e, u, v) => { const c = Math.cos(e.giro), s = Math.sin(e.giro); return [e.x + u * c + v * s, e.z - u * s + v * c] }
const nellaCasa = (p, x, z) => { const c = Math.cos(p.g), s = Math.sin(p.g); return [p.u + x * c + z * s, p.v - x * s + z * c] }
export const LATI = (p) => ({ F: [p.w, 0, p.d / 2, 0], D: [p.d, p.w / 2, 0, PI / 2], R: [p.w, 0, -p.d / 2, PI], S: [p.d, -p.w / 2, 0, -PI / 2] })
/** Un punto della facciata (x lungo il muro, `fuori` metri davanti) in coordinate della casa. */
export const sulLato = (p, l, x, fuori = 0) => { const [, cx, cz, g] = LATI(p)[l], c = Math.cos(g), s = Math.sin(g); return nellaCasa(p, cx + x * c + fuori * s, cz - x * s + fuori * c) }
/** Dentro un altro corpo della stessa casa, fino a che quota: lì niente finestre. */
const coperto = (casa, p, u, v, y) => casa.parti.some((q) => { if (q === p) return false; const c = Math.cos(q.g), s = Math.sin(q.g), a = (u - q.u) * c - (v - q.v) * s, b = (u - q.u) * s + (v - q.v) * c; return Math.abs(a) < q.w / 2 && Math.abs(b) < q.d / 2 && y < q.n * q.hp + 0.3 })

/** Dai dati grezzi alla casa: corpi, piani, quota del pavimento. `quota(x, z)` è il terreno. Serve uguale da vicino e da lontano. */
export function risolvi(e, quota) {
  const segno = SEGNI.find((s) => Math.hypot(s.p[0] - e.x0, s.p[1] - e.z0) < 4), seme = Math.abs(Math.round(e.x0 * 0.7 + e.z0 * 1.3)), fa = STILI[e.tipo] ?? STILI.casa
  const stile = { ...STILI.base, taglio: taglio(caso(seme, 31)), ...(typeof fa === 'function' ? fa((k) => caso(seme, k), e) : fa), ...(segno && { dipinta: caso(seme, 40) > 0.45 ? { forma: 'fascia', tinta: ['bianco', 'grigio', 'ocra', 'salvia'][Math.floor(caso(seme, 42) * 4)], fascia: caso(seme, 44) > 0.6 } : null }), ...segno }, casa = { ...e, seme, nome: segno?.nome, stile }
  const vicini = segno?.mondo?.map(([x, z, w, d, g, o]) => { const c = Math.cos(e.giro), s = Math.sin(e.giro), dx = x - e.x0, dz = z - e.z0; return [dx * c - dz * s, dx * s + dz * c, w, d, { colmo: 'v', ...o, g: g - e.giro / GR }] })
  const grezzi = vicini ?? segno?.corpi ?? e.parti?.filter(([, , w, d], k) => !k || (w > 3 && d > 3 && w * d > 22)) ?? [[0, 0, e.w, e.d]], A = grezzi[0][2] * grezzi[0][3]
  casa.parti = grezzi.map(([u, v, w, d, o = {}], k) => {
    const piccola = k && w * d < A * 0.42, n = o.n ?? Math.max(1, (segno?.n ?? e.piani) - (piccola ? 1 : 0))
    return { ...stile, balconi: piccola && !segno ? [] : stile.balconi, abbaini: k ? 0 : stile.abbaini, scritta: k ? null : stile.scritta, colmo: d >= w * 0.86 ? 'v' : 'u', ...o, u, v, w, d, g: (o.g ?? 0) * GR, n, primo: !k }
  })
  // il pavimento: appena sopra il terreno a monte; se a valle resta scoperto più di un piano, si aggiunge il seminterrato
  const q = []; for (const p of casa.parti) for (const l of 'FDRS') for (const t of [-0.5, 0, 0.5]) q.push(quota(...nelMondo(casa, ...sulLato(p, l, t * LATI(p)[l][0]))))
  q.sort((a, b) => a - b); const basso = q[0]; let y = q[Math.floor(q.length * 0.72)] + 0.12, sotto = 0
  if (segno?.quotaDa) { const [l, su = 0.12] = segno.quotaDa, p = casa.parti[0], k = [-0.4, 0, 0.4].map((t) => quota(...nelMondo(casa, ...sulLato(p, l, t * LATI(p)[l][0], 1)))).sort((a, b) => a - b); y = k[1] + su } // il piano terra sta a livello di quel lato
  else while (y - basso > 2.2 && sotto < 2) { y -= stile.hp; sotto++ }
  casa.y = y; casa.basso = basso; casa.sotto = sotto
  for (const p of casa.parti) { p.n += sotto; p.legnoDa += sotto }
  casa.suolo = (u, v) => quota(...nelMondo(casa, u, v)) - y
  return casa
}
/** Il muro del piano k: che cosa c'è e di che materiale. */
export const piano = (casa, p, k) => { const j = k - casa.sotto; return { tipo: j < 0 ? 'semi' : j === 0 ? p.terra : 'finestre', m: k >= p.legnoDa ? p.legno : j <= 0 && p.terraM ? p.terraM : p.muro } }
/** Quello del sottotetto sta solo sul frontone: sul lato di gronda finirebbe in mezzo alla falda.
 *  I balconi come [lato, piano, quanta parte della facciata]: scritti 'F1', 'D2:0.5', 'G' (tutti i piani davanti). */
export const balconiDi = (casa, p) => p.balconi.flatMap((b) => { const [, l, k, f, o] = b.match(/^([FDRS])(\d|\*)(?::([\d.]+))?(?:@(-?[\d.]+))?$/); return (k === '*' ? Array.from({ length: p.n - casa.sotto - 1 }, (_, i) => i + 1) : [+k]).filter((i) => i + casa.sotto < p.n || (i + casa.sotto === p.n && (p.colmo === 'v' ? 'FR' : 'DS').includes(l) && alzata(p) > 1.75)).map((i) => [l, i + casa.sotto, +(f ?? 1), +(o ?? 0)]) })
export const alzata = (p) => (p.piatto ? 0 : p.pend * (p.colmo === 'v' ? p.w : p.d) / 2)

/** Le aperture di una facciata. */
function aperture(M, casa, p, l, balconi, porta) {
  const [L] = LATI(p)[l], A = [], mezzo = Math.max(0.9, p.passo * 0.42), nf = Math.max(1, Math.round((L - 0.9) / p.passo)), ante = p.ante && M[p.ante], libera = (x, y) => { const [u, v] = sulLato(p, l, x, 0.5); return !coperto(casa, p, u, v, y) && casa.suolo(u, v) < y - 0.08 }
  const te = M[p.telaio], cor = p.cornice ? M[p.cornice] : null
  for (let k = 0; k < p.n; k++) {
    const { tipo, m } = piano(casa, p, k), y = k * p.hp, conBalcone = balconi.filter(([a, b]) => a === l && b === k), legno = m === p.legno
    if (tipo === 'stalla' || p.rustico) {
      if (l === p.portaLato && k === casa.sotto && libera(0, y + 1)) A.push({ x: L * 0.12, y: y + 0.05, w: Math.min(2.9, L * 0.4), h: 2.25, tipo: 'garage', m: M.vecchioV, doppia: true, vetro: false })
      for (let i = 0; i < nf; i++) { const x = (i - (nf - 1) / 2) * p.passo; if ((l === p.portaLato && k === casa.sotto && Math.abs(x - L * 0.12) < 2.4) || caso(i + k * 7, casa.seme + l.charCodeAt()) > 0.5 || !libera(x, y + 1.2)) continue; A.push(k === casa.sotto ? { x, y: y + 1.25, w: 0.8, h: 0.6, telaio: te, davanzale: false } : { x, y: y + 0.8, w: 0.7, h: 0.8, tipo: 'buia', davanzale: false }) }
      continue
    }
    for (let i = 0; i < nf; i++) {
      const x = (i - (nf - 1) / 2) * Math.min(p.passo * 1.12, (L - 0.9) / nf), sceglie = caso(i * 3 + k, casa.seme + l.charCodeAt())
      if (porta && porta.l === l && porta.k === k && Math.abs(x - porta.x) < mezzo + 0.6) continue
      if (conBalcone.some((b) => Math.abs(x - b[3] * L) < L * b[2] / 2 - 0.5)) { if (libera(x, y + 0.2)) A.push(i % 2 === (nf % 2 ? 0 : 1) || p.vetri ? { x, y: y + 0.06, w: p.vetri ?? 1.6, h: 2.1, telaio: te, cornice: cor, davanzale: false, sopra: true, tipo: p.vetri > 2 ? 'vetrata' : undefined } : { x, y: y + 0.9, w: 1.05, h: 1.25, telaio: te, cornice: cor }); continue }
      if (tipo === 'arcate') { if (libera(x, y + 0.7)) A.push({ x, y: y + 0.55, w: Math.min(1.75, p.passo * 0.56), h: 1.95, arco: 1, telaio: te, croce: [2, 1], tipo: 'vetrata', bordo: 0.14 }) }
      else if (tipo === 'vetrate') { if (libera(x, y + 0.3)) A.push({ x, y: y + 0.12, w: p.passo * 0.84, h: 2.3, tipo: 'vetrata', telaio: M[p.telaioV ?? 'telaioScuro'] }) }
      else if (tipo === 'garage') { if (libera(x, y + 0.5) && l === p.portaLato) A.push({ x, y: y + 0.02, w: Math.min(2.7, p.passo * 0.84), h: 2.25, tipo: 'garage', m: p.garageM ? M[p.garageM] : M.larice, vetro: false }); else if (libera(x, y + 1.2)) A.push({ x, y: y + 1.3, w: 0.9, h: 0.65, telaio: te }) }
      else if (tipo === 'semi') { const [u, v] = sulLato(p, l, x, 0.6); if (libera(x, y + 1.1)) { if (casa.suolo(u, v) < y + 0.35 && casa.suolo(u, v) > y - 0.5 && l !== 'R' && sceglie > 0.72) A.push({ x, y: y + 0.03, w: 2.5, h: 2.15, tipo: 'garage', m: M.larice, vetro: false }); else A.push({ x, y: y + 1.15, w: 0.95, h: 0.8, telaio: te }) } }
      else if (p.rimessa === l && k === casa.sotto && p.primo && i === (l === 'D' ? 0 : nf - 1) && nf > 1 && casa.suolo(...sulLato(p, l, x, 2)) > y - 0.7 && libera(x, y + 0.6)) A.push({ x, y: y + 0.02, w: Math.min(2.5, (L - 0.9) / nf - 0.35), h: 2.15, tipo: 'garage', m: M[p.portaM] ?? M.larice, vetro: false })
      else if (sceglie < p.cieche && l !== 'F') { if (sceglie < p.cieche * 0.45 && libera(x, y + 1.2)) A.push({ x, y: y + 1.32, w: 0.55, h: 0.75, telaio: te, cornice: cor, croce: [1, 1] }) } // il bagno o la scala
      else if (libera(x, y + 0.9)) { const larga = p.larghe && sceglie > 0.55; A.push({ x, y: y + 0.92, w: larga ? 1.5 : p.fw, h: 1.28, telaio: te, cornice: cor, ante: larga ? null : ante, fiori: p.fioriF && sceglie > 0.5, spalla: legno ? M.vecchio : undefined }); const f = A.at(-1), v = caso(casa.seme + i * 5 + k, l.charCodeAt()); if (f.ante && v < 0.13) { f.chiusa = f.ante; f.ante = f.fiori = null } else if (!ante && p.avvolgibili && v < 0.4) f.cala = v < 0.1 ? 1 : 0.12 + v * 1.3 }
    }
  }
  if (porta && porta.l === l) A.push({ x: porta.x, y: porta.k * p.hp + 0.03, w: porta.w, h: 2.15, tipo: 'porta', m: M[p.portaM], doppia: porta.w > 1.5, cornice: M[p.legnoScuro], bordo: 0.14 })
  // le finestre del sottotetto, sul frontone
  const frontone = p.colmo === 'v' ? l === 'F' || l === 'R' : l === 'D' || l === 'S', al = alzata(p)
  if (frontone && al > 1.75 && !p.rustico) { const y = p.n * p.hp, conB = balconi.find(([a, b]) => a === l && b === p.n), xs = al > 2.6 && L > 12 ? [-1.5, 1.5] : [0]; for (const x of xs) if (libera(x, y)) A.push({ x, y: y + (conB ? 0.06 : 0.45), w: 0.95, h: Math.min(conB ? 1.95 : 1.05, al - 0.62 - (conB ? 0.06 : 0.45) - Math.abs(x) * p.pend), telaio: te, cornice: cor, davanzale: !conB }) }
  return A.filter((a) => a.h > 0.4)
}
/** Dove sta la porta: sul lato preferito dove il terreno arriva alla soglia. */
export function trovaPorta(casa, p) {
  let b = null
  for (const [i, l] of [p.portaLato, ...'FDSR'].entries()) for (const t of [p.portaX ?? -0.18, 0.18, 0, -0.34, 0.34]) for (const k of [casa.sotto, 0]) {
    const L = LATI(p)[l][0], x = t * L, [u, v] = sulLato(p, l, x, 0.9), dislivello = k * p.hp - casa.suolo(u, v), costo = Math.abs(dislivello) + i * 0.3 + (dislivello < -0.2 ? 3 : 0)
    if (Math.abs(x) > L / 2 - 1.1 || coperto(casa, p, u, v, k * p.hp + 1)) continue
    if (!b || costo < b.costo - 0.01) b = { l, x, k, costo, giu: dislivello, w: p.portaW }
  }
  return b
}

/** Da un punto davanti a casa al bordo della strada più vicina, girando al più attorno a uno spigolo: [[u, v]…] o null se non c'è posto.
 *  `casa.vie` = i punti di strada attorno, [u, v, mezza larghezza], li mette paese.js. */
export function allaStrada(casa, A, ripido = 0.42, lungi = 34) {
  const pieno = (u, v) => casa.libero ? !casa.libero(u, v, 0.6) : casa.preso?.(u, v), corpo = (u, v) => coperto(casa, null, u, v, 0) || casa.parti.some((q) => { const c = Math.cos(q.g), s = Math.sin(q.g); return Math.abs((u - q.u) * c - (v - q.v) * s) < q.w / 2 + 0.9 && Math.abs((u - q.u) * s + (v - q.v) * c) < q.d / 2 + 0.9 })
  /** Quanto è lungo il tratto libero; -1 se sbatte. Vicino alla meta la strada stessa non conta. */
  const tratto = ([a, b], [c, d], fine) => { const L = Math.hypot(c - a, d - b), n = Math.ceil(L / 0.8); let h = casa.suolo(a, b); for (let k = 1; k <= n; k++) { const u = a + (c - a) * k / n, v = b + (d - b) * k / n, q = casa.suolo(u, v); if (corpo(u, v) || Math.abs(q - h) > ripido || (pieno(u, v) && !(fine && L * (1 - k / n) < 5.5))) return -1; h = q } return L }
  const p = casa.parti[0], spigoli = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const u = a * (p.w / 2 + 2.6), v = b * (p.d / 2 + 2.6), c = Math.cos(p.g), s = Math.sin(p.g); return [p.u + u * c + v * s, p.v - u * s + v * c] }); let m = null
  for (const [u, v, mezza] of casa.vie ?? []) for (const giro of [null, ...spigoli]) {
    const B = giro ?? A, D = Math.hypot(u - B[0], v - B[1]), stima = D + (giro ? Math.hypot(giro[0] - A[0], giro[1] - A[1]) + 4 : 0); if (D < mezza + 1 || stima > lungi || (m && stima > m.l)) continue
    const k = (D - mezza + 0.3) / D, E = [B[0] + (u - B[0]) * k, B[1] + (v - B[1]) * k]; if ((giro && tratto(A, giro) < 0) || tratto(B, E, true) < 0) continue; m = { l: stima, P: [A, ...(giro ? [giro] : []), E] }
  }
  return m?.P ?? null
}
/** Quando dritti non ci si arriva: la via più comoda fino alla strada, girando attorno a case, muri e salite. [[u, v]…] o null. */
function aggira(casa, A) {
  const vie = casa.vie ?? []; if (!vie.length || !casa.chiuso) return null
  const S = 1.5, R = 32, N = 2 * R + 1, costo = new Float64Array(N * N).fill(1e9), da = new Int32Array(N * N).fill(-1), quota = new Float32Array(N * N).fill(NaN), coda = [], P = (k) => [A[0] + (k % N - R) * S, A[1] + (Math.floor(k / N) - R) * S]
  const h = (k) => (Number.isNaN(quota[k]) ? (quota[k] = casa.suolo(...P(k))) : quota[k]), corpo = (u, v) => casa.parti.some((q) => { const c = Math.cos(q.g), s = Math.sin(q.g); return Math.abs((u - q.u) * c - (v - q.v) * s) < q.w / 2 + 1.1 && Math.abs((u - q.u) * s + (v - q.v) * c) < q.d / 2 + 1.1 })
  const arrivo = (u, v) => vie.some(([a, b, m]) => Math.hypot(a - u, b - v) < m + 1.4), inizio = R * N + R; costo[inizio] = 0; coda.push([0, inizio]); let fine = -1
  while (coda.length) {
    let m = 0; for (let i = 1; i < coda.length; i++) if (coda[i][0] < coda[m][0]) m = i
    const [c, k] = coda[m]; coda[m] = coda.at(-1); coda.pop(); if (c > costo[k]) continue; if (c > 130) break
    if (k !== inizio && arrivo(...P(k))) { fine = k; break }
    const i = k % N, j = Math.floor(k / N); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      if ((!a && !b) || i + a < 0 || i + a >= N || j + b < 0 || j + b >= N) continue; const q = k + a + b * N, l = S * Math.hypot(a, b), pend = Math.abs(h(q) - h(k)) / l; if (pend > 0.75) continue
      const n = c + l * (1 + 14 * pend * pend); if (n >= costo[q]) continue; const [u, v] = P(q); if (corpo(u, v) || casa.chiuso(u, v)) continue; costo[q] = n; da[q] = k; coda.push([n, q])
    }
  }
  if (fine < 0) return null; let L = []; for (let k = fine; k >= 0; k = da[k]) L.unshift(P(k))
  for (let g = 0; g < 4; g++) for (let i = 1; i + 1 < L.length; i++) L[i] = [0, 1].map((k) => (L[i - 1][k] + 2 * L[i][k] + L[i + 1][k]) / 4) // si cammina in curva, non a scacchi
  return L.filter((_, i) => i % 2 === 0 || i === L.length - 1)
}
/** La porta di casa e il vialetto spalato fino alla strada: { porta, via: [[u, v]…] o null, largo }. Lo chiede paese.js quando le strade sono decise,
 *  così sa dove aprire la neve ai cigli; `monta` ci disegna il vialetto. Un albergo spala largo. */
export function uscio(casa) {
  const p = casa.parti[0], porta = casa.stile.rustico || p.terra === 'stalla' ? null : trovaPorta(casa, p); if (!porta) return { porta }
  const A = sulLato(p, porta.l, porta.x, 2.4 + Math.max(0, porta.giu)), via = allaStrada(casa, A) ?? aggira(casa, A)
  return { porta, via: via && [sulLato(p, porta.l, porta.x, 0.5 + Math.max(0, porta.giu)), ...via], largo: p.w * p.d > 380 || casa.tipo === 'albergo' ? 2.6 : 1.3 }
}
/** Dove si lascia la macchina: davanti al garage o, se non c'è, su un fianco da cui si arriva alla strada. { u, v, g (giro nella casa), auto, P (i solchi) } o null.
 *  La sceglie paese.js quando strade e case sono tutte posate; qui sotto `monta` disegna i solchi. */
export function sosta(casa) {
  const p = casa.parti[0], r = caso(casa.seme, 33); if (p.rustico || casa.stile.rustico || casa.tipo === 'garage' || (!p.rimessa && r < 0.35)) return null
  for (const l of p.rimessa ?? 'DSF') for (const lato of p.rimessa ? [p.rimessa === 'D' ? -1 : 1] : [1, -1]) {
    const x = lato * (LATI(p)[l][0] / 2 - 2), [u, v] = sulLato(p, l, x, 3.7), A = sulLato(p, l, x, 5.6), y = casa.suolo(u, v); if (coperto(casa, null, u, v, 0) || Math.abs(y - casa.suolo(...A)) > 0.6 || casa.preso(u, v) || casa.preso(...A)) continue
    const via = allaStrada(casa, A, 0.2); if (!via && !p.rimessa) continue
    const da = sulLato(p, l, x, p.rimessa ? 0.4 : 3); return { u, v, g: p.g + LATI(p)[l][3] + (r > 0.75 ? PI : 0), auto: r > 0.2, P: via ? [da, ...via] : [da, sulLato(p, l, x, 6.5)] }
  }
  return null
}
/** Monta la casa nel cantiere, che ha già l'origine sul suo pavimento. */
export function* monta(C, casa) {
  const M = materiali(), principale = casa.parti[0], U = casa.uscio ?? uscio(casa), porta = U.porta
  for (const p of casa.parti) {
    const u0 = p.colmo === 'u', balconi = balconiDi(casa, p), lati = LATI(p), al = alzata(p), h = p.n * p.hp, seme = casa.seme + p.u, po = p.primo ? porta : null
    const ap = Object.fromEntries([...'FDRS'].map((l) => [l, aperture(M, casa, p, l, balconi, po)])), legno = M[p.legnoScuro]
    // le fasce del muro, dal basso; sotto il tetto il frontone
    const fasce = []; for (let k = 0; k < p.n; k++) { const m = piano(casa, p, k).m, b = M[m].base.userData.tipo === 'legno', f = fasce.at(-1); if (f && f.k === m) f.a = (k + 1) * p.hp; else fasce.push({ a: (k + 1) * p.hp, k: m, m: M[m], sp: b ? 0.05 : 0 }) }
    if (p.timpano && p.timpano !== fasce.at(-1).k) { const giu = p.timpanoGiu ?? 0; fasce.at(-1).a -= giu; fasce.push({ a: null, k: p.timpano, m: M[p.timpano], sp: 0.05 }) } else fasce.at(-1).a = null
    const giu = Math.max(1.2, casa.y - casa.basso + 1.2)
    C.entro(p.u, 0, p.v, p.g, () => {
      const neve = p.neve ?? 1, copri = p.piatto ? null : { pend: p.pend, sporto: p.sporto, sf: p.sf, sfr: p.sfr ?? p.sf * 0.8, manto: M['scandole' + p.tetto] ?? M[p.tetto], neve, sp: p.coltre, legno, sotto: M[p.sotto ?? p.legnoScuro], seme, saette: !p.rustico && p.sf > 1, ghiaccio: 0.3, travetti: p.w * p.d > 420 ? 1.5 : 1.05, pluviali: !p.rustico }
      const T = corpo(C, M, { giro: u0 ? PI / 2 : 0, w: u0 ? p.d : p.w, d: u0 ? p.w : p.d, y: 0, h, giu, quota: null, zoccolo: p.zoccolo, base: M[p.base], fasce, copri, pend: p.piatto ? 0 : p.pend, ap: u0 ? { f: ap.D, d: ap.R, r: ap.S, s: ap.F } : { f: ap.F, d: ap.D, r: ap.R, s: ap.S },
        extra: (T) => { if (T) sulTetto(C, M, casa, p, T, h, u0 ? p.d : p.w, u0 ? p.w : p.d) } })
      void T
      for (const l of 'FDRS') C.entro(lati[l][1], 0, lati[l][2], lati[l][3], () => facciata(C, M, casa, p, l, ap[l], balconi.filter((b) => b[0] === l), po))
      if (p.piatto) piatto(C, M, p, h)
      for (const [l, k, f, o] of balconi) { const [L, cx, cz, g] = lati[l], w = Math.min(L - 0.3, L * f - (f < 1 ? 0 : 0.3)); C.entro(cx, 0, cz, g, () => balcone(C, M, { taglio: p.taglio, x: o * L, y: k * p.hp, w, p: p.sbalzo, tipo: p.ringhiera === 'assi' && w > 15 ? 'pannello' : p.ringhiera, m: M[p.ringhieraM], legno, fiori: p.fiori, pali: p.pali && k === casa.sotto + 1 ? 0.01 : 0, alto: 1.02 })) }
      for (const l of p.croci ?? '') if (l !== ' ') croci(C, M, lati[l], p, ap[l], casa)
      if (p.scritta) { const [t, l, k, w = 5, col = '#4a2d18', tavola] = p.scritta, [L, cx, cz, g] = lati[l], fuori = tavola === 'balcone' ? p.sbalzo + 0.07 : 0; void L; C.entro(cx + Math.sin(g) * fuori, 0, cz + Math.cos(g) * fuori, g, () => { const y = (k + casa.sotto) * p.hp + (fuori ? 0.56 : -0.32); if (tavola) for (const s of [-0.24, 0.24]) C.scatola(w + 0.5, 0.47, 0.05, M[p.legnoScuro], 0, y + s, 0.045) /* due assi scure dietro alle lettere chiare */; C.scritta(t, w, 0, y, tavola ? 0.12 : 0.09, { colore: col, serif: true }); luciInsegna(C, M, w, y, fuori ? 0.56 : 0.62) }) }
      if (po) { soglia(C, M, lati[po.l], po, p, balconi); C.entro(lati[po.l][1], 0, lati[po.l][2], lati[po.l][3], () => C.in(1, () => ingresso(C, M, po, po.k * p.hp, 1 + casa.seme % 97, casa.seme))) }
    })
    C.impronta(p.u, p.v, p.w, p.d, p.g, false, -60); yield
  }
  if (porta) { // il vialetto pestato che esce dalla porta
    const P = (f, dx = 0) => sulLato(principale, porta.l, porta.x + dx, f), s = caso(casa.seme, 5) - 0.5; C.sentiero(U.via ?? [P(0.5 + Math.max(0, porta.giu)), P(2.6, s), P(5.2, s * 4)], U.largo)
  }
  if (casa.sosta) C.sentiero(casa.sosta.P, 2.6, true)
  if (ATTORNO[casa.nome]) { yield; ATTORNO[casa.nome](C, M, casa) }
  yield; C.in(2, () => cortile(C, M, casa, principale, porta))
}
/** Sopra la scritta di un albergo: i faretti a collo d'oca, che di sera la schiariscono. */
export function luciInsegna(C, M, w, y, alto = 0.62) {
  const su = y + alto
  C.in(1, () => { for (const q of w > 4.5 ? [-0.43, 0, 0.43] : [-0.3, 0.3]) { const x = q * w, G = [[0.06, su], [0.2, su + 0.13], [0.4, su + 0.12], [0.5, su + 0.02]]
    C.tondo([x, su, 0.05], [x, su, 0.075], 0.05, M.ferroA, 14); for (let k = 1; k < 4; k++) C.tondo([x, G[k - 1][1], G[k - 1][0]], [x, G[k][1], G[k][0]], 0.012, M.ferroA, 8)
    C.tondo([x, su + 0.03, 0.51], [x, su - 0.07, 0.47], 0.03, M.ferroA, 14, 0.085); C.tondo([x, su - 0.066, 0.471], [x, su - 0.074, 0.468], 0.062, M.luce, 14) } })
  for (const s of w > 6.5 ? [-0.26, 0.26] : [0]) C.lume(s * w, su + 0.05, 0.85, w * (w > 6.5 ? 0.5 : 0.75), '#ffe0b4', { forza: 2.6 })
}
/** Il pennello e le cose da niente su una facciata: cornici, cantonali, fascia fra i piani, meridiana, contatore, parabola. */
function facciata(C, M, casa, p, l, ap, balconi, porta) {
  const [L, , , g] = LATI(p)[l], D = p.dipinta, r = (k) => caso(casa.seme, 40 + k), liscio = (m) => M[m].base.userData.tipo === 'intonaco', muro = (k) => k >= 0 && k < p.n && liscio(piano(casa, p, k).m), T = D && calce(M)[D.tinta]
  C.in(1, () => { for (const q of ap) if (q.chiusa) chiusura(C, M, q, q.chiusa); else if (q.cala) chiusura(C, M, q, M[p.telaio]) })
  if (p.rustico) return
  let da = 0; while (da < p.n && !muro(da)) da++
  let cima = da; while (muro(cima)) cima++ // da dove a dove il muro è d'intonaco
  if (T) C.in(1, () => {
    for (const q of ap) if (q.tipo !== 'garage' && q.tipo !== 'porta' && !q.cornice && q.w < 2 && muro(Math.floor(q.y / p.hp))) cornicione(C, M, q, D.forma, T)
    if (D.conci && cima > da) cantonali(C, T, L, Math.max(da, casa.sotto) * p.hp + (da > casa.sotto ? 0.1 : p.zoccolo + 0.05), cima * p.hp - 0.35, ap)
  })
  if (T && D.fascia) for (let k = Math.max(da, casa.sotto) + 1; k < cima; k++) if (!balconi.some((b) => b[1] === k)) marcapiano(C, T, L, k * p.hp + 0.12, 0.16, ap)
  if (p.fughe && cima > da) C.in(1, () => giunti(C, M[p.muro], L, da * p.hp + p.zoccolo + 0.05, cima * p.hp - 0.1, ap, { passo: p.passo, righe: Array.from({ length: cima - da - 1 }, (_, k) => (da + k + 1) * p.hp - 0.14) }))
  // dove batte il sole: lo stesso sud per tutte
  const sud = Math.cos(casa.giro + p.g + g), B = balconi.map(([, k, f, o]) => [k, f, o]); if (porta && porta.l === l) B.push([porta.k + 1.1, 3.4 / L, porta.x / L])
  const posto = (w, h, y0, y1, k) => { const q = vuoto(L, ap, B, p.hp, w, h, y0, y1, casa.seme + k); if (!q) return null; const [u, v] = sulLato(p, l, q.x, 0.5); if (coperto(casa, p, u, v, q.y) || !muro(Math.floor((q.y - h / 2) / p.hp)) || q.y + h / 2 > cima * p.hp - 0.15) return null; ap.push({ x: q.x, y: q.y - h / 2, w, h }); return q }
  if (p.primo && D && sud > 0.35 && r(1) < 0.55 && !casa.sole) { const q = posto(1.5, 1.3, (casa.sotto + (p.n - casa.sotto > 1 ? 1 : 0)) * p.hp + 0.4, cima * p.hp - 0.2, 1) ?? posto(1.2, 1.05, casa.sotto * p.hp + 1.2, cima * p.hp - 0.2, 2); if (q) { casa.sole = [l, q.x, q.y]; C.in(1, () => meridiana(C, M, q.x, q.y, calce(M)[D.tinta], 1.3)) } }
  if (p.primo && !casa.luce_ && l !== porta?.l && l !== 'F') { const q = posto(0.6, 0.9, casa.sotto * p.hp + 0.75, casa.sotto * p.hp + 2.1, 3); if (q) { const [u, v] = sulLato(p, l, q.x, 0.5); if (casa.suolo(u, v) < q.y - 0.8 && casa.suolo(u, v) > q.y - 2.4) { casa.luce_ = true; C.in(1, () => contatore(C, M, q.x, q.y)) } } }
  if (p.primo && !casa.tv && sud > -0.75 && r(2) < 0.7 && l !== 'F') { const q = posto(0.9, 0.9, (p.n - 1) * p.hp + 0.6, p.n * p.hp - 0.05, 4); if (q) { casa.tv = [l, q.x, q.y]; C.in(1, () => parabola(C, M, q.x, q.y, -(casa.giro + p.g + g))) } }
}
/** Quello che si vede in strada davanti a certi edifici, guardato in Street View. */
const ATTORNO = {
  /** Via Colle: sotto la terrazza il garage a livello del piazzale e il muro di pietra chiara, la ringhiera, le bacheche, la panca,
   *  il lampione, lo steccato grigio e il crocifisso col tettuccio. */
  'Haus der Vereine': (C, M, casa) => {
    const p = casa.parti[0], giu = casa.suolo(p.u + p.w / 2 + 8, 5), bianco = M.intonaco, sasso = M.pietraChiara, fondo = giu - 1.6, ferro = M.zinco
    C.entro(p.u + p.w / 2, 0, p.v, PI / 2, () => { // z esce verso il piazzale, x corre lungo la facciata
      // la terrazza: a destra il corpo bianco col garage, a sinistra il muro di sasso
      const muro = (x0, x1, z, m) => { const L = x1 - x0; C.entro((x0 + x1) / 2, 0, z, 0, () => faccia(C, M, { w: L, y0: fondo, cima: [[-L / 2, -0.16], [L / 2, -0.16]], fasce: [{ a: null, m }], ap: m === bianco ? [{ x: -0.6, y: giu + 0.03, w: 4.6, h: 2.25, tipo: 'garage', m: M.bianco, vetro: false }] : [] })) }
      muro(1.2, 11.4, 4.6, bianco); muro(-16.5, 1.2, 3.9, sasso)
      for (const [x, z0, z1, g, m] of [[11.4, 0, 4.6, 1, sasso], [-16.5, 0, 3.9, -1, sasso]]) { const q = [[x, fondo, z1], [x, fondo, z0], [x, -0.16, z0], [x, -0.16, z1]]; C.quad(m, ...(g > 0 ? q : q.reverse())) }
      C.scatola(10.6, 0.22, 5, bianco, 6.3, -0.1, 2.4); C.scatola(17.8, 0.2, 4.1, M.lastre, -7.7, -0.1, 2.0)
      parapetto(C, M, [[-16.4, 0.3], [-16.4, 3.75], [1.2, 3.75], [1.3, 4.6], [11.3, 4.6], [11.3, 0.3]], 0.02, { tipo: 'doghe', m: ferro, legno: ferro, alto: 1.0, neve: false })
      // il balcone bianco pieno del primo piano, coi fianchi di sasso
      C.scatola(12.2, 1.3, 0.16, bianco, 5.3, p.hp + 0.36, 1.9); C.scatola(12.2, 0.2, 1.9, bianco, 5.3, p.hp - 0.2, 0.95); for (const x of [-0.72, 11.32]) C.scatola(0.16, 1.3, 1.9, bianco, x, p.hp + 0.36, 0.95); cuscino(C, M, 12.2, 0.12, 0.24, 5.3, p.hp + 1.0, 1.9)
      C.scatola(3.6, p.hp * 2, 0.24, sasso, -9.4, p.hp, 0.1); C.scatola(0.9, 1.0, 0.08, M.telaioLegno, -9.4, p.hp + 1.5, 0.22); C.scatola(0.7, 0.8, 0.09, M.antracite, -9.4, p.hp + 1.5, 0.23)
      C.scritta('Haus der Vereine', 4.6, -3.9, p.hp + 0.12, 0.12, { colore: '#6b6560' })
      // sul marciapiede: gli armadi bianchi, le due bacheche, la panca
      C.in(1, () => {
        for (const [x, w, h] of [[-0.6, 2.0, 1.75], [-2.4, 0.95, 1.4], [-3.4, 0.6, 1.2]]) { C.scatola(w, h, 0.5, M.bianco, x, giu + h / 2, 4.3); cuscino(C, M, w, 0.12, 0.5, x, giu + h, 4.3); if (w > 1) C.scatola(0.02, h - 0.1, 0.02, M.antracite, x, giu + h / 2, 4.56) }
        for (const [x, w] of [[-5.6, 1.4], [-7.4, 1.5]]) { for (const l of [-1, 1]) C.scatola(0.07, 2.0, 0.07, M.ferro, x + l * w / 2, giu + 1.0, 4.4); C.scatola(w, 0.95, 0.12, M.ferro, x, giu + 1.6, 4.4); C.scatola(w - 0.14, 0.8, 0.02, M.bianco, x, giu + 1.6, 4.47); for (const [a, b, c] of [[-0.36, 0.1, M.verdone], [0.05, -0.08, M.azzurro], [0.4, 0.12, M.ocra]]) C.scatola(0.28, 0.38, 0.01, c, x + a, giu + 1.6 + b, 4.485); cuscino(C, M, w + 0.1, 0.12, 0.24, x, giu + 2.08, 4.4) }
      })
      panca(C, M, -10.2, 4.5, 2.6, giu, 0, M.mieleP); slitta(C, M, -13.4, 4.2, giu, 0, true)
    })
    // il resto è messo coi metri del gioco
    const qui = (x, z, fai) => { const dx = x - casa.x, dz = z - casa.z, c = Math.cos(casa.giro), s = Math.sin(casa.giro), a = dx * c - dz * s, b = dx * s + dz * c; return fai(a, casa.suolo(a, b), b) }
    const fila = (punti) => { let prima = null; for (const [i, [x, z]] of punti.entries()) { const da = punti[i - 1], n = da ? Math.max(1, Math.round(Math.hypot(x - da[0], z - da[1]) / 2.1)) : 1; for (let k = 1; k <= n; k++) { const q = da ? [da[0] + (x - da[0]) * k / n, da[1] + (z - da[1]) * k / n] : [x, z]; qui(...q, (a, y, b) => { C.scatola(0.13, 1.5, 0.13, M.argento, a, y + 0.4, b); if (prima) for (const h of [0.35, 0.68, 1.0]) C.asta([prima[0], prima[1] + h, prima[2]], [a, y + h, b], 0.04, 0.14, M.argento); prima = [a, y, b] }) } } }
    fila([[462.6, -1452.4], [464.2, -1457.6]]); fila([[462.6, -1452.4], [469.2, -1451.6], [474.4, -1452.6]])
    qui(461.4, -1453, (a, y, b) => { // il lampione nero
      C.lume(a, y + 3.6, b, 3.4, '#ffd6a0', { giu: 1, forza: 1.7 }); C.tondo([a, y - 0.5, b], [a, y + 0.6, b], 0.09, M.ferroA, 8); C.tondo([a, y + 0.6, b], [a, y + 3.5, b], 0.05, M.ferroA, 8); C.tondo([a, y + 3.5, b], [a, y + 3.98, b], 0.13, M.luce, 6, 0.2); C.tondo([a, y + 3.98, b], [a, y + 4.2, b], 0.3, M.ferroA, 6, 0.06); C.tondo([a, y + 3.46, b], [a, y + 3.52, b], 0.17, M.ferroA, 6)
    })
    qui(466.6, -1449.4, (a, y, b) => C.entro(a, y, b, -casa.giro - 0.65, () => { // il crocifisso: tavolato a scudo, tetto a due falde di scandole, la figura chiara, i fiori
      const L = M.larice, S = M.scuroV; C.tondo([0, -0.8, -0.12], [0, 1.1, -0.12], 0.1, M.vecchio, 8)
      const T = [[-0.42, 0.75], [0.42, 0.75], [0.92, 2.55], [0, 3.2], [-0.92, 2.55]]; C.quad(S, [T[0][0], T[0][1], 0], [T[1][0], T[1][1], 0], [T[2][0], T[2][1], 0], [T[4][0], T[4][1], 0]); C.quad(S, [T[4][0], T[4][1], 0], [T[2][0], T[2][1], 0], [0, 3.2, 0], [0, 3.2, 0])
      C.quad(S, [T[1][0], T[1][1], -0.05], [T[0][0], T[0][1], -0.05], [T[4][0], T[4][1], -0.05], [T[2][0], T[2][1], -0.05])
      for (const l of [-1, 1]) { C.asta([l * 0.44, 0.7, 0.2], [l * 0.95, 2.6, 0.24], 0.5, 0.07, L); C.asta([l * 1.22, 2.36, 0.22], [0, 3.32, 0.22], 0.85, 0.07, M.scandoleScure); C.asta([l * 1.2, 2.45, 0.22], [0, 3.41, 0.22], 0.8, 0.13, M.neve) }
      C.scatola(0.14, 1.75, 0.08, L, 0, 1.85, 0.06); C.scatola(1.36, 0.13, 0.08, L, 0, 2.34, 0.07)
      const P = M.T('tinta', 0xd9c7ab, { neve: 0 }), B = M.T('tinta', 0xeae4d6, { neve: 0 }); for (const l of [-1, 1]) { C.tondo([l * 0.1, 2.24, 0.16], [l * 0.6, 2.37, 0.13], 0.045, P, 10, 0.03); C.tondo([l * 0.05, 1.72, 0.17], [l * 0.03, 1.36, 0.22], 0.062, P, 10, 0.045); C.tondo([l * 0.03, 1.36, 0.22], [0, 1.08, 0.14], 0.045, P, 10, 0.03) }
      C.tondo([0, 1.75, 0.16], [0, 2.26, 0.17], 0.09, P, 12, 0.12); C.tondo([0, 1.62, 0.17], [0, 1.82, 0.17], 0.12, B, 12, 0.1); C.metti(new THREE.SphereGeometry(0.075, 14, 10), P, 0.02, 2.42, 0.2); C.scatola(0.24, 0.09, 0.02, M.ottone, 0, 2.66, 0.12)
      C.scatola(0.9, 0.16, 0.22, M.vecchio, 0, 0.72, 0.2); for (let k = 0; k < 7; k++) C.metti(new THREE.IcosahedronGeometry(0.07, 2), k % 3 ? M.rosso : M.abete, -0.36 + k * 0.12, 0.85 + 0.03 * (k % 2), 0.22)
    }))
  },
  /** La casa bianca accanto: la terrazza piena sopra il portico delle auto. */
  'Via Colle 8': (C, M, casa) => {
    const p = casa.parti[0]
    C.entro(p.u, 0, p.v + p.d / 2, 0, () => { C.scatola(p.w - 0.4, 0.24, 3.4, M.intonaco, 0, p.hp - 0.1, 1.7); C.scatola(p.w - 0.4, 0.95, 0.16, M.intonaco, 0, p.hp + 0.45, 3.3); for (const l of [-1, 1]) { C.scatola(0.16, 0.95, 3.3, M.intonaco, l * (p.w / 2 - 0.28), p.hp + 0.45, 1.65); C.scatola(0.3, p.hp + 1, 0.3, M.antracite, l * (p.w / 2 - 0.4), p.hp / 2 - 0.6, 3.1) } C.scatola(0.3, p.hp + 1, 0.3, M.antracite, 0.4, p.hp / 2 - 0.6, 3.1); cuscino(C, M, p.w - 0.4, 0.14, 0.26, 0, p.hp + 0.92, 3.3) })
  },
}
/** Quello che c'è attorno a una casa abitata, scelto dal suo seme e messo solo dove c'è posto: catasta sotto la gronda, panca, slitta,
 *  capanno degli attrezzi, orto chiuso dallo steccato, cespugli sotto la neve, un pupazzo. */
function cortile(C, M, casa, p, porta) {
  const r = (k) => caso(casa.seme, 70 + k), rustico = casa.stile.rustico, piano = casa.sotto * p.hp, legno = M[p.legnoScuro]
  if (casa.w * casa.d > 620) return
  /** Terra libera (niente strade, piste, altre case) e quasi alla quota della casa. */
  const solchi = casa.sosta?.P ?? [], passa = (u, v) => solchi.some((b, i) => { if (!i) return false; const a = solchi[i - 1], x = b[0] - a[0], y = b[1] - a[1], t = Math.min(1, Math.max(0, ((u - a[0]) * x + (v - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(u - a[0] - x * t, v - a[1] - y * t) < 2.2 }) // lì passa o sta la macchina
  const posto = (u, v, raggio) => !passa(u, v) && (casa.libero?.(u, v, raggio) ?? true) && !coperto(casa, null, u, v, 0) && Math.abs(casa.suolo(u, v) - piano) < 1.6
  const lungo = (l, x, fuori) => { const [u, v] = sulLato(p, l, x, fuori); return { u, v, y: casa.suolo(u, v), g: p.g + LATI(p)[l][3], ok: (q) => posto(u, v, q) } }
  const altroLato = (...no) => [...'SDR'].filter((l) => !no.includes(l))
  // la catasta: contro il muro sul fianco più riparato, sotto lo sporto
  if (r(0) > (rustico ? 0.4 : 0.45) && !p.piatto) {
    const l = altroLato(porta?.l, p.rimessa)[Math.floor(r(1) * 2)] ?? 'R', L = LATI(p)[l][0], w = Math.min(L * 0.5, 2.2 + 3 * r(2)), q = lungo(l, (r(3) - 0.5) * (L - w) * 0.8, 0.12)
    if (posto(...sulLato(p, l, 0, 1), 0.3) && Math.abs(q.y - piano) < 0.9) legnaia(C, M, q.u, q.v, w, 1.15, q.g, q.y - 0.05)
  }
  if (porta && !rustico) {
    const q = (dx, f) => { const [u, v] = sulLato(p, porta.l, porta.x + dx, f); return [u, v, Math.max(casa.suolo(u, v), porta.k * p.hp - 0.35)] }, g = p.g + LATI(p)[porta.l][3], lato = porta.x > 0 ? -1 : 1, sta = Math.abs(porta.giu) < 0.6
    if (sta && r(4) > 0.55) { const [u, v, y] = q(lato * (porta.w / 2 + 0.75), 0.6); alberello(C, M, u, v, y, 1.1 + 0.4 * r(5)) }
    if (sta && r(6) > 0.5) { const [u, v, y] = q(lato * (porta.w / 2 + 2.3), 0.36); panca(C, M, u, v, 1.6, y, g) }
    if (sta && r(7) > 0.6) { const [u, v, y] = q(-lato * (porta.w / 2 + 0.85), 0.12); slitta(C, M, u, v, y, g, true) }
  }
  // il capanno: assi in piedi, tetto a due falde, la porticina
  if (!rustico && r(8) > 0.5) {
    const l = altroLato(porta?.l, p.rimessa)[Math.floor(r(9) * 2)] ?? 'R', L = LATI(p)[l][0], w = 2.3 + 0.9 * r(10), d = 1.9, h = 1.95, q = lungo(l, (r(11) - 0.5) * L * 0.7, 3.3), m = M[['vecchioV', 'mieleV', 'scuroV', 'rossiccioV'][Math.floor(r(12) * 4)]]
    if (q.ok(2.2) && !passa(...sulLato(p, l, (r(11) - 0.5) * L * 0.7, 4.6))) C.entro(q.u, q.y - 0.1, q.v, q.g, () => {
      C.scatola(w, h + 0.7, d, m, 0, h / 2 - 0.35, 0); C.scatola(w + 0.06, 1.3, d + 0.06, M.conci, 0, -0.55, 0); for (const s of [-1, 1]) { const A = [[-w / 2, h, s * d / 2], [w / 2, h, s * d / 2], [0, h + 0.62, s * d / 2]]; if (s < 0) A.reverse(); C.quad(m, A[0], A[1], A[2], A[2]) }
      tetto(C, M, { w, d, y: h, pend: 0.54, sporto: 0.3, sf: 0.35, sfr: 0.3, manto: M.scandoleScure, neve: 1, sp: 0.26, legno, gronda: false, saette: false, ghiaccio: 0, pluviali: false, travetti: 0 })
      C.scatola(0.85, 1.7, 0.05, legno, 0, 0.9, d / 2 + 0.03); C.scatola(0.16, 0.03, 0.05, M.ferroA, 0.28, 0.95, d / 2 + 0.07)
    })
  }
  // l'orto o il giardino: due lati di steccato che seguono il terreno, i cespugli incappucciati
  if (!rustico && r(13) > 0.4) {
    const s = r(14) > 0.5 ? 1 : -1, l = porta?.l === 'F' ? 'F' : porta?.l ?? 'F', L = LATI(p)[l][0], x0 = porta ? porta.x + s * 1.9 : 0, x1 = s * (L / 2 + 1.5), f = 5 + 1.5 * r(15), m = M[['grigio', 'vecchio', 'miele'][Math.floor(r(16) * 3)]]
    const giro = [[x0, 1.2], [x0, f], [x1, f], [x1, 0.4]]
    if (s * (x1 - x0) > 3) for (let i = 1; i < 4; i++) {
      const [a, b] = [giro[i - 1], giro[i]], D = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(D / 1.9)); let prima = null
      for (let k = 0; k <= n; k++) {
        const q = lungo(l, a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n), si = !passa(q.u, q.v) && (casa.libero?.(q.u, q.v, 0.5) ?? true)
        if (si) { C.scatola(0.09, 1.3, 0.09, m, q.u, q.y + 0.3, q.v, 0, q.g); if (prima) for (const h of [0.38, 0.72]) C.asta([prima.u, prima.y + h, prima.v], [q.u, q.y + h, q.v], 0.035, 0.1, m) }
        prima = si ? q : null
      }
    }
    for (let k = 0; k < 3; k++) { const q = lungo(l, x0 + (x1 - x0) * (0.25 + 0.25 * k), 1.2 + (f - 2.2) * r(17 + k)), t = 0.7 + 0.5 * r(20 + k); if (r(24 + k) > 0.35 && !passa(q.u, q.v) && casa.libero?.(q.u, q.v, 0.6) !== false) { C.entro(q.u, q.y, q.v, r(k) * 6, () => rami(C, M, -t / 2, t / 2, 0.35, 0)); cuscino(C, M, t, 0.42 * t, t * 0.9, q.u, q.y + 0.22, q.v) } }
    if (r(28) > 0.86) { // un pupazzo di neve
      const q = lungo(l, (x0 + x1) / 2, f * 0.62); if (q.ok(0.8)) C.entro(q.u, q.y, q.v, q.g, () => { for (const [y, t] of [[0.3, 0.42], [0.88, 0.3], [1.32, 0.2]]) C.metti(new THREE.SphereGeometry(t, 9, 7), M.neve, 0, y, 0); C.tondo([0, 1.33, 0.18], [0, 1.31, 0.42], 0.03, M.arancione, 5, 0.006); C.tondo([0, 1.46, 0], [0, 1.72, 0], 0.13, M.ferroA, 8); C.tondo([0, 1.47, 0], [0, 1.49, 0], 0.22, M.ferroA, 8); C.tondo([0, 1.12, 0], [0, 1.19, 0], 0.2, M.rosso, 8, 0.19) })
    }
  }
}
/** Gradini, pensilina e lanterna della porta. */
function soglia(C, M, [, cx, cz, g], q, p, balconi) {
  C.entro(cx, 0, cz, g, () => {
    const y = q.k * p.hp; C.scatola(q.w + 0.9, 0.14, 1.1, M.lastre, q.x, y - 0.06, 0.55)
    for (let n = Math.min(12, Math.floor(q.giu / 0.17)), i = 1; i <= n; i++) C.scatola(q.w + 0.6, 0.17 * (n + 2 - i), 0.32, M.lastre, q.x, y - 0.13 - i * 0.17 + 0.17 - 0.17 * (n + 2 - i) / 2 + 0.05, 1.05 + i * 0.3 - 0.14)
    if (!balconi.some(([l, k]) => l === q.l && k === q.k + 1)) tettoia(C, M, { x: q.x, w: q.w + 1.3, p: 1.35, y: y + 2.78, pend: 0.28, manto: M['scandole' + p.tetto] ?? M.scandoleScure, legno: M[p.legnoScuro], saette: true, neve: 0.2, ghiaccio: 0 })
    lanterna(C, M, q.x + q.w / 2 + 0.42, y + 1.75, 0.02)
  })
}
/** Camini e abbaini. In questo sistema il colmo corre lungo z. */
function sulTetto(C, M, casa, p, T, h, w, d) {
  const n = p.camini ?? (p.primo ? Math.max(1, Math.min(3, Math.round(w * d / 260))) : 0), se = casa.seme + p.u * 3
  const m = p.abbaini ?? 0, lati = p.abbainiLato ?? [-1, 1]
  const centro = k => (-0.5 + (k + 0.5) / m) * d * 0.84
  const xFronte = w * 0.3, P = Math.min(xFronte - 0.2, 1.26 / p.pend)
  // Lascia liberi lo sporto laterale (1,57 m) e il cappello del camino.
  function libera(x, z) {
    if (!m || !lati.includes(Math.sign(x)) || Math.abs(x) < xFronte - P - 0.55) return z
    for (let i = 0; i < m; i++) {
      const dz = z - centro(i)
      if (Math.abs(dz) < 2.2) return centro(i) + (dz < 0 ? -2.2 : 2.2)
    }
    return z
  }
  for (let k = 0; k < n; k++) { const x = (k % 2 ? 1 : -1) * w * (0.1 + 0.12 * caso(se, k)), z = libera(x, (-0.5 + (k + 0.5) / n) * d * 0.72), y = h + (T.q(Math.abs(x)) - h); camino(C, M, x, z, y - 0.6, y + 1.15 + p.coltre * 0.6, { lato: 0.72, m: k % 2 ? M.pietra : M[p.muro] ?? M.intonaco, tipo: k && caso(se, 11) > 0.5 ? 'canna' : 'muro', fuma: !k && p.primo && caso(se, 12) > 0.6 }) }
  for (let k = 0; k < m; k++) for (const l of lati) {
    const x = xFronte, z = centro(k), y = T.q(x), lu = 2.3
    C.entro(l * x, y, z, l * PI / 2, () => {
      faccia(C, M, { w: lu, y0: -0.4, cima: [[-lu / 2, 1.35], [0, 1.35 + lu / 2 * 0.42], [lu / 2, 1.35]], fasce: [{ a: null, m: M[p.timpano ?? p.legno] }], ap: [{ x: 0, y: 0.28, w: 1.25, h: 1.0, telaio: M[p.telaio] }] })
      // Le guance entrano nella falda anche senza neve. Il retro segue
      // entrambe le inclinazioni del tettuccio e non supera il colmo.
      const fondo = T.q(x - P) - y - 0.1, parete = M[p.timpano ?? p.legno]
      for (const s of [-1, 1]) {
        const a = s * lu / 2
        const fianco = [[a, -0.4, 0], [a, fondo, -P], [a, 1.35, -P], [a, 1.35, 0]]
        const retro = [[a, fondo, -P], [0, fondo, -P], [0, 1.35 + lu / 2 * 0.42, -P], [a, 1.35, -P]]
        C.quad(parete, ...(s > 0 ? fianco : fianco.reverse()))
        C.quad(parete, ...(s > 0 ? retro : retro.reverse()))
      }
      C.entro(0, 0, -P / 2, 0, () => tetto(C, M, { w: lu, d: P, y: 1.35, pend: 0.42, sporto: 0.42, sf: 0.6, sfr: 0, manto: M['scandole' + p.tetto] ?? M[p.tetto], neve: p.neve ?? 1, sp: p.coltre * 0.8, legno: M[p.legnoScuro], gronda: false, saette: false, ghiaccio: 0, pluviali: false, travetti: 0 }))
    })
  }
}
/** Il tetto piano: cornicione, neve spessa e, se ci sono, i pannelli. */
function piatto(C, M, p, h) {
  const s = p.cornicione ?? 0.5, W = p.w + 2 * s, D = p.d + 2 * s, m = M[p.bordoM ?? 'antracite']
  C.scatola(W, 0.36, D, m, 0, h + 0.18, 0)
  coltre(C, M, { a0: -W / 2 + 0.12, a1: W / 2 - 0.12, b0: -D / 2 + 0.12, b1: D / 2 - 0.12, base: () => h + 0.34, sp: 0.3, seme: p.w })
  if (p.pannelli) for (let z = -p.d / 2 + 1.6; z < p.d / 2 - 1.4; z += 2.6) C.asta([-p.w / 2 + 2, h + 1.0, z], [p.w / 2 - 2, h + 1.0, z], 1.5, 0.05, M.pannello, [0, 1, 0.45])
}
/** Le croci di travi sui riquadri di legno, come sui fienili ristrutturati del centro. */
function croci(C, M, [L, cx, cz, g], p, ap, casa) {
  C.entro(cx, 0, cz, g, () => {
    const n = Math.max(2, Math.round(L / 3.4)), l = L / n, m = M[p.legnoScuro]
    for (let k = casa.sotto; k < p.n; k++) for (let i = 0; i < n; i++) {
      const x0 = -L / 2 + i * l, x1 = x0 + l, y0 = k * p.hp + 0.12, y1 = y0 + p.hp - 0.24; if (k < p.legnoDa || ap.some((a) => a.x + a.w / 2 > x0 && a.x - a.w / 2 < x1 && a.y < y1 && a.y + a.h > y0)) continue
      C.asta([x0 + 0.1, y0, 0.09], [x1 - 0.1, y1, 0.09], 0.15, 0.08, m, [0, 0, 1]); C.asta([x0 + 0.1, y1, 0.1], [x1 - 0.1, y0, 0.1], 0.15, 0.08, m, [0, 0, 1]); C.asta([x0 + 0.06, y0, 0.09], [x0 + 0.06, y1, 0.09], 0.16, 0.1, m, [0, 0, 1])
    }
  })
}
