// Le case del paese. Ogni casa è una lista di corpi (dal contorno vero di OpenStreetMap) con piani, materiali, balconi e tetto:
// i dati particolari, edificio per edificio, stanno in case-segni.js; qui c'è come si monta quella che si vede da vicino.
import { materiali, corpo, tetto, faccia, balcone, camino, tettoia, lanterna, coltre, caso } from './edile.js'
import { STILI, SEGNI } from './case-segni.js'

const PI = Math.PI, GR = PI / 180
/** Il punto (u, v) della casa nel mondo. */
export const nelMondo = (e, u, v) => { const c = Math.cos(e.giro), s = Math.sin(e.giro); return [e.x + u * c + v * s, e.z - u * s + v * c] }
const nellaCasa = (p, x, z) => { const c = Math.cos(p.g), s = Math.sin(p.g); return [p.u + x * c + z * s, p.v - x * s + z * c] }
export const LATI = (p) => ({ F: [p.w, 0, p.d / 2, 0], D: [p.d, p.w / 2, 0, PI / 2], R: [p.w, 0, -p.d / 2, PI], S: [p.d, -p.w / 2, 0, -PI / 2] })
/** Un punto della facciata (x lungo il muro, `fuori` metri davanti) in coordinate della casa. */
const sulLato = (p, l, x, fuori = 0) => { const [, cx, cz, g] = LATI(p)[l], c = Math.cos(g), s = Math.sin(g); return nellaCasa(p, cx + x * c + fuori * s, cz - x * s + fuori * c) }
/** Dentro un altro corpo della stessa casa, fino a che quota: lì niente finestre. */
const coperto = (casa, p, u, v, y) => casa.parti.some((q) => { if (q === p) return false; const c = Math.cos(q.g), s = Math.sin(q.g), a = (u - q.u) * c - (v - q.v) * s, b = (u - q.u) * s + (v - q.v) * c; return Math.abs(a) < q.w / 2 && Math.abs(b) < q.d / 2 && y < q.n * q.hp + 0.3 })

/** Dai dati grezzi alla casa: corpi, piani, quota del pavimento. `quota(x, z)` è il terreno. Serve uguale da vicino e da lontano. */
export function risolvi(e, quota) {
  const segno = SEGNI.find((s) => Math.hypot(s.p[0] - e.x0, s.p[1] - e.z0) < 4), seme = Math.abs(Math.round(e.x0 * 0.7 + e.z0 * 1.3)), fa = STILI[e.tipo] ?? STILI.casa
  const stile = { ...STILI.base, ...(typeof fa === 'function' ? fa((k) => caso(seme, k), e) : fa), ...segno }, casa = { ...e, seme, nome: segno?.nome, stile }
  const vicini = segno?.mondo?.map(([x, z, w, d, g, o]) => { const c = Math.cos(e.giro), s = Math.sin(e.giro), dx = x - e.x0, dz = z - e.z0; return [dx * c - dz * s, dx * s + dz * c, w, d, { colmo: 'v', ...o, g: g - e.giro / GR }] })
  const grezzi = vicini ?? segno?.corpi ?? e.parti?.filter(([, , w, d], k) => !k || (w > 3 && d > 3 && w * d > 22)) ?? [[0, 0, e.w, e.d]], A = grezzi[0][2] * grezzi[0][3]
  casa.parti = grezzi.map(([u, v, w, d, o = {}], k) => {
    const piccola = k && w * d < A * 0.42, n = o.n ?? Math.max(1, (segno?.n ?? e.piani) - (piccola ? 1 : 0))
    return { ...stile, balconi: piccola && !segno ? [] : stile.balconi, abbaini: k ? 0 : stile.abbaini, scritta: k ? null : stile.scritta, colmo: d >= w * 0.86 ? 'v' : 'u', ...o, u, v, w, d, g: (o.g ?? 0) * GR, n, primo: !k }
  })
  // il pavimento: appena sopra il terreno a monte; se a valle resta scoperto più di un piano, si aggiunge il seminterrato
  const q = []; for (const p of casa.parti) for (const l of 'FDRS') for (const t of [-0.5, 0, 0.5]) q.push(quota(...nelMondo(casa, ...sulLato(p, l, t * LATI(p)[l][0]))))
  q.sort((a, b) => a - b); const basso = q[0]; let y = q[Math.floor(q.length * 0.72)] + 0.12, sotto = 0
  while (y - basso > 2.2 && sotto < 2) { y -= stile.hp; sotto++ }
  casa.y = y; casa.basso = basso; casa.sotto = sotto
  for (const p of casa.parti) { p.n += sotto; p.legnoDa += sotto }
  casa.suolo = (u, v) => quota(...nelMondo(casa, u, v)) - y
  return casa
}
/** Il muro del piano k: che cosa c'è e di che materiale. */
export const piano = (casa, p, k) => { const j = k - casa.sotto; return { tipo: j < 0 ? 'semi' : j === 0 ? p.terra : 'finestre', m: k >= p.legnoDa ? p.legno : j <= 0 && p.terraM ? p.terraM : p.muro } }
/** I balconi come [lato, piano, quanta parte della facciata]: scritti 'F1', 'D2:0.5', 'G' (tutti i piani davanti). */
export const balconiDi = (casa, p) => p.balconi.flatMap((b) => { const [, l, k, f, o] = b.match(/^([FDRS])(\d|\*)(?::([\d.]+))?(?:@(-?[\d.]+))?$/); return (k === '*' ? Array.from({ length: p.n - casa.sotto - 1 }, (_, i) => i + 1) : [+k]).filter((i) => i + casa.sotto <= p.n).map((i) => [l, i + casa.sotto, +(f ?? 1), +(o ?? 0)]) })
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
      else if (sceglie < p.cieche && l !== 'F') continue
      else if (libera(x, y + 0.9)) { const larga = p.larghe && sceglie > 0.55; A.push({ x, y: y + 0.92, w: larga ? 1.5 : p.fw, h: 1.28, telaio: te, cornice: cor, ante: larga ? null : ante, fiori: p.fioriF && sceglie > 0.5, spalla: legno ? M.vecchio : undefined }) }
    }
  }
  if (porta && porta.l === l) A.push({ x: porta.x, y: porta.k * p.hp + 0.03, w: porta.w, h: 2.15, tipo: 'porta', m: M[p.portaM], doppia: porta.w > 1.5, cornice: M[p.legnoScuro], bordo: 0.14 })
  // le finestre del sottotetto, sul frontone
  const frontone = p.colmo === 'v' ? l === 'F' || l === 'R' : l === 'D' || l === 'S', al = alzata(p)
  if (frontone && al > 1.75 && !p.rustico) { const y = p.n * p.hp, conB = balconi.find(([a, b]) => a === l && b === p.n), xs = al > 2.6 && L > 12 ? [-1.5, 1.5] : [0]; for (const x of xs) if (libera(x, y)) A.push({ x, y: y + (conB ? 0.06 : 0.45), w: 0.95, h: Math.min(conB ? 1.95 : 1.05, al - 0.62 - (conB ? 0.06 : 0.45) - Math.abs(x) * p.pend), telaio: te, cornice: cor, davanzale: !conB }) }
  return A.filter((a) => a.h > 0.4)
}
/** Dove sta la porta: sul lato preferito dove il terreno arriva alla soglia. */
function trovaPorta(casa, p) {
  let b = null
  for (const [i, l] of [p.portaLato, ...'FDSR'].entries()) for (const t of [p.portaX ?? -0.18, 0.18, 0, -0.34, 0.34]) for (const k of [casa.sotto, 0]) {
    const L = LATI(p)[l][0], x = t * L, [u, v] = sulLato(p, l, x, 0.9), dislivello = k * p.hp - casa.suolo(u, v), costo = Math.abs(dislivello) + i * 0.3 + (dislivello < -0.2 ? 3 : 0)
    if (Math.abs(x) > L / 2 - 1.1 || coperto(casa, p, u, v, k * p.hp + 1)) continue
    if (!b || costo < b.costo - 0.01) b = { l, x, k, costo, giu: dislivello, w: p.portaW }
  }
  return b
}

/** Monta la casa nel cantiere, che ha già l'origine sul suo pavimento. */
export function* monta(C, casa) {
  const M = materiali(), principale = casa.parti[0], porta = casa.stile.rustico || principale.terra === 'stalla' ? null : trovaPorta(casa, principale)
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
      if (p.piatto) piatto(C, M, p, h)
      for (const [l, k, f, o] of balconi) { const [L, cx, cz, g] = lati[l], w = Math.min(L - 0.3, L * f - (f < 1 ? 0 : 0.3)); C.entro(cx, 0, cz, g, () => balcone(C, M, { x: o * L, y: k * p.hp, w, p: p.sbalzo, tipo: p.ringhiera === 'assi' && w > 15 ? 'pannello' : p.ringhiera, m: M[p.ringhieraM], legno, fiori: p.fiori, pali: p.pali && k === casa.sotto + 1 ? 0.01 : 0, alto: 1.02 })) }
      for (const l of p.croci ?? '') if (l !== ' ') croci(C, M, lati[l], p, ap[l], casa)
      if (p.scritta) { const [t, l, k, w = 5, col = '#4a2d18'] = p.scritta, [L, cx, cz, g] = lati[l]; void L; C.entro(cx, 0, cz, g, () => C.scritta(t, w, 0, (k + casa.sotto) * p.hp - 0.32, 0.09, { colore: col, serif: true })) }
      if (po) soglia(C, M, lati[po.l], po, p, balconi)
    })
    C.impronta(p.u, p.v, p.w, p.d, p.g, false, -60); yield
  }
  if (porta) { // il vialetto pestato che esce dalla porta
    const P = (f, dx = 0) => sulLato(principale, porta.l, porta.x + dx, f), s = caso(casa.seme, 5) - 0.5; C.sentiero([P(0.5 + Math.max(0, porta.giu)), P(2.6, s), P(5.2, s * 4)], 1.5)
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
  for (let k = 0; k < n; k++) { const x = (k % 2 ? 1 : -1) * w * (0.1 + 0.12 * caso(se, k)), z = (-0.5 + (k + 0.5) / n) * d * 0.72, y = h + (T.q(Math.abs(x)) - h); camino(C, M, x, z, y - 0.6, y + 1.15 + p.coltre * 0.6, { lato: 0.72, m: k % 2 ? M.pietra : M[p.muro] ?? M.intonaco }) }
  for (let k = 0, m = p.abbaini ?? 0; k < m; k++) for (const l of p.abbainiLato ?? [-1, 1]) {
    const x = w * 0.3, z = (-0.5 + (k + 0.5) / m) * d * 0.84, y = T.q(x), lu = 2.3, P = Math.min(w * 0.3 + 0.2, 1.75 / p.pend * 0.9)
    C.entro(l * x, y, z, l * PI / 2, () => {
      faccia(C, M, { w: lu, y0: -0.4, cima: [[-lu / 2, 1.35], [0, 1.35 + lu / 2 * 0.42], [lu / 2, 1.35]], fasce: [{ a: null, m: M[p.timpano ?? p.legno] }], ap: [{ x: 0, y: 0.28, w: 1.25, h: 1.0, telaio: M[p.telaio] }] })
      for (const s of [-1, 1]) { const q = [[s * lu / 2, -0.4, 0], [s * lu / 2, 1.35 - 0.2, -P], [s * lu / 2, 1.35, -P], [s * lu / 2, 1.35, 0]]; C.quad(M[p.timpano ?? p.legno], ...(s > 0 ? q : q.reverse())) }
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
