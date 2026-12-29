// Partenza e arrivo delle gare: archi gonfiabili con cuciture e compressore, portali di traliccio col telone allacciato, bandiere, cancelletto,
// cronometro, materassi, transenne, podio. Tutto guarda −z (chi arriva da monte); x di traverso, y in su, z verso valle.
// Ogni funzione è un generatore che lavora su un Banco: così la scorta (src/scorta.js) lo costruisce a fette nei tre livelli.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { tipografia } from './sostanze.js'
import { caso } from './banco.js'
import { fondale, logoIn, sponsor, velaMarca } from './stampe-marche.js'
import { podioLegno } from './podio-gara.js'
import { astaPartenza, piedeTreppiede, staffaFotocellula, supportoPartenza } from './cronometro-gara.js'

const PI = Math.PI
export const font = (px, peso = 800, corsivo = false) => `${corsivo ? 'italic ' : ''}${peso} ${px}px "Barlow Condensed", "Arial Narrow", sans-serif`
export const T = (chiave, w, h, f) => tipografia().zona(chiave, w, h, f)
const scuro = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString()
const quadri = (x, a, b, n, m, l) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { x.fillStyle = (i + j) % 2 ? '#f2f2ee' : '#15171a'; x.fillRect(a + i * l, b + j * l, l + 0.5, l + 0.5) } }
/** La scritta della traversa: il fondo è il telo stesso, così non si vede dove finisce la stampa. */
const traversa = (testo, sotto, colore, scacchi, marca) => T(`tr${testo}|${colore}|${marca}`, 880, 80, (x) => {
  x.scale(880 / 1024, 80 / 92)
  x.fillStyle = colore; x.fillRect(0, 0, 1024, 92); if (scacchi) { quadri(x, 6, 0, 6, 4, 23); quadri(x, 1024 - 144, 0, 6, 4, 23) }
  x.fillStyle = '#f4f3ee'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(sotto ? 62 : 86, 800, true); x.fillText(testo, 512, sotto ? 34 : 49, scacchi ? 660 : 940); if (marca) { const l = (1024 - Math.min(940, x.measureText(testo).width)) / 2 - 50; if (l > 130) for (const a of [-1, 1]) logoIn(x, marca, 512 + a * (512 - 24 - l / 2), 47, l, 46, { colore: '#f4f3ee', fondo: colore }) } if (sotto) { x.font = font(24, 600); x.fillText(sotto, 512, 76, 640) }
})
const gamba = (testo, colore) => T(`ga${testo}|${colore}`, 96, 384, (x) => { x.fillStyle = colore; x.fillRect(0, 0, 96, 384); x.save(); x.translate(50, 192); x.rotate(-PI / 2); x.fillStyle = '#f4f3ee'; x.font = font(78, 800, true); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(testo, 0, 0, 360); x.restore() })

/** L'arco gonfiabile. mezzo: metà della luce fra gli assi delle gambe; il tubo è largo un metro e sotto si passa in piedi.
 *  È una pelle sola lungo un asse curvo: pannelli che si gonfiano fra le cuciture, gomiti a spicchi, grinze che partono dal filo. */
export function* arcoGonfiabile(B, { mezzo = 5, alto = 5.5, colore = '#b3221c', testo = 'PARTENZA', sotto = '', scacchi = false, lato = 'START', R = 0.5, marca = null, picchetto = null }) {
  const ro = 1.15, cy = alto - R, su = B.suolo, G = B.grado, n = G === 2 ? 44 : G === 1 ? 22 : 9, SPICCHI = 4
  const mosso = (x, y) => { const k = Math.max(0, y) / alto; return [0.028 * k * k, 0, 0.075 * k ** 1.5, 0.1] }, vento = { vento: mosso }
  // l'asse, misurato in metri dal piede sinistro al destro: gamba, gomito, traversa, gomito, gamba
  const y0 = [su(-mezzo, 0) - 0.12, su(mezzo, 0) - 0.12], La = cy - ro - y0[0], Lb = cy - ro - y0[1], Lg = ro * PI / 2, Lt = 2 * (mezzo - ro), t1 = La, t2 = t1 + Lg, t3 = t2 + Lt, t4 = t3 + Lg, t5 = t4 + Lb
  const NERO = 0.50, BIANCO = 1.15, C = [], file = (a, b, k) => { for (let i = 0; i < k; i++) C.push(a + (b - a) * i / k) } // C: dove passano le cuciture
  C.push(0, NERO); file(BIANCO, t1, Math.round(t1 - BIANCO)); file(t1, t2, SPICCHI); file(t2, t3, Math.round(Lt / 1.02)); file(t3, t4, SPICCHI); file(t4, t5 - BIANCO, Math.round(t5 - BIANCO - t4)); C.push(t5 - BIANCO, t5 - NERO, t5)
  const anello = (t, h) => { // un punto a distanza h dall'asse, verso l'esterno dell'arco
    if (t <= t1) return [-mezzo - h, y0[0] + t]; if (t >= t4) return [mezzo + h, y0[1] + t5 - t]; if (t >= t2 && t <= t3) return [-mezzo + ro + t - t2, cy + h]
    const s = t < t2 ? -1 : 1, w = (s < 0 ? t - t1 : t4 - t) / Lg * SPICCHI, k = Math.min(SPICCHI - 1, Math.floor(w)), p = (j) => { const g = j / SPICCHI * PI / 2; return [s * (mezzo - ro + Math.cos(g) * (ro + h)), cy - ro + Math.sin(g) * (ro + h)] }, a = p(k), b = p(k + 1), f = w - k
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
  }
  const pelo = (t, a) => { // il raggio: strozzato dal filo, gonfio in mezzo, con le grinze che muoiono in un palmo
    let k = 0; while (k < C.length - 2 && t >= C[k + 1]) k++; const d0 = t - C[k], d1 = C[k + 1] - t, terra = Math.min(t, t5 - t); let r = R
    if (G) r *= 1 - 0.052 * (Math.exp(-d0 / 0.085) + Math.exp(-d1 / 0.085)) + 0.012 * Math.sin(PI * d0 / (d0 + d1))
    if (G > 1) {
      const f = (s) => { const q = Math.sin(a * 13 + s * 2.4) * 0.6 + Math.sin(a * 19 - s * 4.1) * 0.4; return (Math.abs(q) - 0.45) * (0.65 + 0.35 * Math.sin(a * 2 + s * 5.3)) }
      r += 0.021 * (f(k) * Math.exp(-(((d0 - 0.05) / 0.14) ** 2)) + f(k + 1) * Math.exp(-(((d1 - 0.05) / 0.12) ** 2))) + 0.004 * Math.sin(a * 2 + t * 1.7) * Math.sin(t * 2.3)
      if ((t > t1 && t < t2) || (t > t3 && t < t4)) r -= 0.017 * Math.max(0, -Math.sin(a)) ** 1.5 * (0.5 + 0.5 * Math.cos(d0 / (d0 + d1) * 4 * PI)) // dentro al gomito il telo avanza e fa le pieghe
    }
    return r + 0.035 * Math.exp(-(((terra - 0.2) / 0.16) ** 2)) // al piede si allarga: ci pesa sopra tutto l'arco
  }
  const S = (t, a, off = 0) => { const r = pelo(t, a) + off, q = anello(t, Math.sin(a) * r); return [q[0], q[1], -Math.cos(a) * r] } // a: 0 verso −z, 90° in fuori e in su
  const mac = (a, b) => 0.5 + 0.25 * Math.sin(a * 3.1 + b * 5.3) + 0.25 * Math.sin(a * 7.7 - b * 9.1 + 2)
  const vissuto = (t, a) => { // sporco che sale dal piede, ombra e polvere nel solco delle cuciture
    const q = B.rgb0, terra = Math.min(t, t5 - t) - 0.12, s = Math.max(0, 1 - terra / 1.1) ** 1.6 * (0.18 + 0.5 * mac(a, t * 2)), d = Math.min(...C.map((c) => Math.abs(c - t))), k = (1 - 0.30 * Math.exp(-d / 0.03)) * (1 - 0.07 * mac(a * 0.7 + 1, t * 0.6)); B.rgb = [q[0] * k * (1 - s) + 34 * s, q[1] * k * (1 - s) + 30 * s, q[2] * k * (1 - s) + 25 * s]
    B.t.brina = 0.35 + 0.3 * Math.max(0, Math.sin(a)) * (t > t1 && t < t4 ? 1 : 0) + 0.3 * Math.max(0, 1 - terra / 0.5)
  }
  const passi = G === 2 ? [0, 0.025, 0.07, 0.15, 0.27] : G === 1 ? [0, 0.07] : [0]
  const pelle = (a, b, a0, a1, zona, col, stampa) => { // un settore da a a b metri, angoli da a0 a a1
    const T = [a]; for (let k = 0; k + 1 < C.length; k++) { const p = C[k], q = C[k + 1], m = (p + q) / 2, corto = q - p < 0.6 ? 0.1 : 9; if (q <= a + 1e-6 || p >= b - 1e-6) continue; const L = [...passi.filter((d) => d < corto && p + d < m - 0.03).map((d) => p + d), ...(G ? [m] : []), ...passi.filter((d) => d < corto && q - d > m + 0.03).map((d) => q - d).reverse()]; for (const t of L) if (t > T.at(-1) + 1e-4 && t <= b + 1e-6) T.push(t) }
    const N = T.length - 1, m = Math.max(1, Math.round((a1 - a0) / 2 / PI * n)); B.con(zona ? '#ffffff' : col, 'gonfiato', 0.5, vento); B.rgb0 = B.rgb
    B.griglia(m, N, (u, v) => S(T[Math.round(v * N)], a0 + (a1 - a0) * u), { zona, giro: Math.abs(a1 - a0 - 2 * PI) < 0.01, stampa: stampa && ((u, v) => stampa(u, (T[Math.round(v * N)] - a) / (b - a))), uv: (u, v) => { const t = T[Math.round(v * N)], g = a0 + (a1 - a0) * u; vissuto(t, g); return [g * R, t * 1.1] } })
  }
  const bianco = '#e9e9e4', nero = '#1b1d20', K = 0.98
  for (const i of [0, 1]) { // le gambe: grembiule nero in basso, un anello bianco, la scritta verso chi arriva e dietro
    const da = (p, q) => i ? [t5 - q, t5 - p] : [p, q], z = gamba(lato, colore), [a, b] = da(BIANCO, i ? Lb : La)
    pelle(...da(0, NERO), -PI, PI, null, nero); pelle(...da(NERO, BIANCO), -PI, PI, null, bianco)
    for (const f of [0, PI]) pelle(a, b, f - K, f + K, z, colore, (u, v) => i ? [1 - u, 1 - v] : [u, v]); pelle(a, b, K, PI - K, null, colore); pelle(a, b, PI + K, 2 * PI - K, null, colore); yield
  }
  pelle(t1, t2, -PI, PI, null, bianco); pelle(t3, t4, -PI, PI, null, bianco); yield
  const J = 0.28, z = traversa(testo, sotto, colore, scacchi, marca) // le scritte guardano un poco in basso, verso chi arriva
  pelle(t2, t3, -K - J, K - J, z, colore, (u, v) => [1 - v, u]); pelle(t2, t3, PI - K + J, PI + K + J, z, colore, (u, v) => [v, 1 - u]); pelle(t2, t3, K - J, PI - K + J, null, colore); pelle(t2, t3, PI + K + J, 2 * PI - K - J, null, colore); yield
  if (G > 1) { // il nastro saldato sopra ogni cucitura
    for (const c of C) if (c > 0 && c < t5 && (c <= BIANCO + 0.01 || c >= t5 - BIANCO - 0.01 || (c > t1 - 0.01 && c < t2 + 0.01) || (c > t3 - 0.01 && c < t4 + 0.01))) // dove ci sono le scritte basta il solco
      B.con(c <= NERO + 0.01 || c >= t5 - NERO - 0.01 ? '#2a2d31' : '#b9bab4', 'pvc', 0.3, vento).griglia(40, 3, (u, v) => S(c + [-0.016, -0.011, 0.011, 0.016][Math.round(v * 3)], u * 2 * PI, v > 0.1 && v < 0.9 ? 0.0045 : -0.003), { giro: true, metri: [2 * PI * R, 0.03] })
    yield
  }
  // la neve rimasta sopra: una cresta a chiazze, più spessa dove il telo fa sella
  const Ln = Lt - 0.3; B.con('#eef2f9', 'neve', 0, vento).griglia(G > 1 ? 90 : G ? 40 : 16, G ? 8 : 3, (u, v) => { const x = (u - 0.5) * Ln, q = Math.max(0, 0.42 + 0.7 * Math.sin(x * 1.1 + mezzo) + 0.4 * Math.sin(x * 2.7) + (G > 1 ? 0.16 * Math.sin(x * 7.3 + 1) : 0)), e0 = Math.min(1, q * 1.3) * Math.min(1, (0.5 - Math.abs(u - 0.5)) * 9), e = e0 * e0 * (3 - 2 * e0), s = v * 2 - 1; return S(t2 + 0.15 + u * Ln, PI / 2 - s * (0.30 + 0.45 * e + 0.05 * Math.sin(x * 5.1 + s * 2)), (0.012 + 0.10 * e) * Math.sqrt(Math.max(0, 1 - s * s)) - (1 - e) * 0.03 - 0.004) }, { metri: [Ln, 0.8] })
  /** Una toppa tonda saldata sulla pelle, che ne segue la curva; il bordo scende e fa lo spessore. */
  const toppa = (t, a, r, col, alta = 0.006) => { B.con(col, 'pvc', 0.25, vento).griglia(18, 3, (u, v) => { const g = u * 2 * PI, k = [1.03, 1, 0.9, 0][Math.round(v * 3)] * r; return S(t + Math.sin(g) * k, a + Math.cos(g) * k / R, v < 0.1 ? -0.003 : alta) }, { giro: true, metri: [2 * PI * r, r] }) }
  const nastro = (t, a, w, l, off) => B.con('#17191c', 'tessuto', 0.15, vento).griglia(2, 5, (u, v) => S(t + (v - 0.5) * l, a + (u - 0.5) * w / R, off + (v < 0.1 || v > 0.9 ? -0.004 : 0)), { metri: [w, l] })
  for (const [k, l] of [-1, 1].entries()) {
    const x = l * mezzo, y = su(x, 0), T = (h) => l < 0 ? h + 0.12 : t5 - h - 0.12; B.cumulo(x, 0, 1.2, 0.17, 0.44, k + 1)
    if (!G) continue
    for (const f of [-1, 1]) {
      // zavorre: un cuscino di telo pieno di sabbia, cucito piatto alle due testate, che si siede sulla neve contro il piede
      const yz = su(x, f * 0.74), a = f < 0 ? 0 : PI, W = 0.235, H = 0.165, L = 0.49, H0 = 0.115
      B.qui([x + 0.02 * f, yz + H0 - 0.02, f * 0.755], [0, 0.09 * f * l, 0], () => {
        const sez = (v) => { const e = Math.abs(2 * v - 1); return [Math.sqrt(Math.max(0, 1 - e ** 3.2)), 1 - 0.10 * e ** 5, e] }
        const corpo = (u, v, off = 0) => { const g = u * 2 * PI, [h, w, e] = sez(v), s = Math.sin(g), c = Math.cos(g), gr = G > 1 ? 0.012 * Math.sin(g * 9 + v * 3) * e ** 3 + 0.007 * Math.sin(v * 17 + g * 2) : 0; return [(v - 0.5) * 2 * L, Math.max(-H0, Math.sign(s) * Math.abs(s) ** 0.85 * (H * h + 0.004 + off) + (s > 0 ? gr - 0.022 * Math.sin(v * PI) : 0)), Math.sign(c) * Math.abs(c) ** 0.72 * (W * w + off)] }
        B.con('#b5501c', 'pvc', 0.55); B.rgb0 = B.rgb; B.griglia(G > 1 ? 24 : 14, G > 1 ? 13 : 8, corpo, { giro: true, rovescia: true, uv: (u, v) => { const g = u * 2 * PI, p = Math.max(0, 0.45 - Math.sin(g) * 0.55) * (0.5 + 0.6 * mac(v * 5, g)), q = B.rgb0; B.rgb = [q[0] * (1 - p) + 30 * p, q[1] * (1 - p) + 26 * p, q[2] * (1 - p) + 22 * p]; return [u * 1.2, v * 0.95] } })
        if (G < 2) return
        for (const e of [-1, 1]) B.con('#8c3c14', 'pvc', 0.4).scatola([0.036, 0.009, 2 * W * 0.88], [e * (L + 0.012), 0.004, 0], [0, 0, -e * 0.25], 0.003) // l'orlo cucito piatto
        for (const e of [-0.24, 0.24]) { B.con('#17191c', 'tessuto', 0.2).griglia(18, 1, (u, v) => corpo(0.03 + 0.44 * u, 0.5 + (e + (v - 0.5) * 0.045) / (2 * L), 0.005), { metri: [0.7, 0.045], rovescia: true }) } // le due cinghie che girano sopra
        B.con('#17191c', 'tessuto', 0.2).griglia(12, 1, (u, v) => { const p = corpo(0.25 + (v - 0.5) * 0.03, 0.5, 0); return [(u - 0.5) * 0.46, p[1] + 0.006 + 0.048 * Math.sin(u * PI) ** 0.6, (v - 0.5) * 0.038] }, { metri: [0.5, 0.038], rovescia: true }) // la maniglia
        { const p = corpo(0.33, 0.83); B.con('#1c1e21', 'gomma').tornio([[0.034, 0], [0.034, 0.012], [0.028, 0.018], [0, 0.019]], 14, [p[0], p[1] - 0.004, p[2]], [-0.35, 0, 0]) } // il tappo da cui si riempie
      })
      if (G < 2) continue
      // la toppa col passante, l'anello a D e la cinghia che scende al sacco
      toppa(T(0.72), a, 0.105, '#22252a'); nastro(T(0.735), a, 0.045, 0.13, 0.010); const q1 = S(T(0.655), a, 0.018), q0 = [x, yz + 0.235, f * 0.70]
      B.con('#c3c8cc', 'zinco').anello(0.028, 0.0045, [q1[0], q1[1] - 0.012, q1[2]], [0.25 * f, 0, 0], 16, 6)
      B.con('#17191c', 'tessuto', 0.15).griglia(1, 8, (u, v) => [x + (f < 0 ? 0.5 - u : u - 0.5) * 0.045, q0[1] + (q1[1] - 0.035 - q0[1]) * v, q0[2] + (q1[2] - q0[2]) * v + f * 0.012 * Math.sin(v * PI)], { metri: [0.045, 0.4] }); B.con('#5d646b', 'zinco', 0.1).scatola([0.062, 0.042, 0.014], [x, q0[1] + (q1[1] - q0[1]) * 0.45, q0[2] + (q1[2] - q0[2]) * 0.45 + f * 0.018], [f * 0.2, 0, 0], 0.004)
    }
    // tiranti: dalla toppa sul gomito ai picchetti, col fiocco arancione e il tenditore
    for (const f of [-1, 1]) {
      const tg = l < 0 ? (t1 + t2) / 2 + 0.2 : (t3 + t4) / 2 - 0.2, ag = f < 0 ? 0.35 : PI - 0.35, a = S(tg, ag, 0.03), [px, pz] = l > 0 && f > 0 && picchetto ? picchetto : [l * (mezzo + 1.9), f * 2.5], b = [px, su(px, pz) + 0.12, pz], p = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 0.06 * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]
      if (G > 1) { toppa(tg, ag, 0.12, '#22252a'); toppa(tg, ag, 0.05, '#30343a', 0.011); B.con('#c3c8cc', 'zinco', 0, vento).anello(0.026, 0.0045, a, [0, f * 0.6, 0], 16, 6) }
      B.con('#d8d6cc', 'corda', 0.1, { vento: (x, y) => { const k = Math.max(0, y - b[1]) / (a[1] - b[1]), m = mosso(0, a[1]); return [m[0] * k, 0.03 * k * (1 - k), m[2] * k, 0.1] } }).tubo(Array.from({ length: 9 }, (_, i) => p(i / 8)), 0.006, 6)
      B.con('#8b9297', 'zinco', 0.3).tubo([[px + l * 0.06, b[1] + 0.12, pz + f * 0.05], [px - l * 0.12, b[1] - 0.4, pz - f * 0.1]], 0.014, 8); if (G > 1) B.con('#c2551a', 'gomma', 0.3).tubo([[px + l * 0.052, b[1] + 0.09, pz + f * 0.043], [px + l * 0.064, b[1] + 0.135, pz + f * 0.053]], 0.021, 10); B.cumulo(px, pz, 0.24, 0.05, 0.03)
      if (G > 1) { const q = p(0.86); B.con('#23262a', 'gomma').scatola([0.03, 0.07, 0.02], q, [0.4, 0, 0.5], 0.005); const w = p(0.6); B.con('#d9541a', 'tessuto', 0, { vento: (x, y) => { const k = (w[1] - y) / 0.4; return [0.03 * k, 0, 0.09 * k, k * 0.3] } }).griglia(2, 6, (u, v) => [w[0] + (u - 0.5) * 0.06, w[1] - v * 0.4, w[2] + 0.02 * Math.sin(v * 7)], { metri: [0.06, 0.4], rovescia: true }) }
    }
  }
  yield
  // la soffiante dietro la gamba: chiocciola di plastica, griglia d'aspirazione, motore, slitta; una manica di tela la lega all'arco
  const cx = -(mezzo + 1.35), cz = 1.35, y = su(cx, cz); if (!G) return
  const giro = Math.atan2(cz - 0.30, -(mezzo + 0.40) - cx), bocca = [cx + Math.cos(giro) * 0.36, y + 0.22, cz - Math.sin(giro) * 0.36]
  B.qui([cx, y + 0.045, cz], [0, giro, 0], () => {
    const GI = '#d29a1a', giri = G > 1 ? 30 : 18, W = 0.15, rag = (g) => 0.205 + 0.085 * g / (2 * PI) // g dalla lingua, sotto la bocca, fino alla bocca
    const prof = (q) => [[0.105, -W], [q - 0.03, -W], [q - 0.008, -W + 0.009], [q, -W + 0.032], [q, -0.008], [q + 0.007, -0.006], [q + 0.007, 0.006], [q, 0.008], [q, W - 0.032], [q - 0.008, W - 0.009], [q - 0.03, W], [0.0, W]]
    B.con(GI, 'vernice', 0.5).griglia(giri, 11, (u, v) => { const g = u * 2 * PI, [r, z] = prof(rag(g))[Math.round(v * 11)], a = -PI / 2 + g; return [Math.cos(a) * -r, 0.36 + Math.sin(a) * r, z] }, { metri: [1.6, 0.8], rovescia: true })
    B.scatola([0.24, 0.19, 2 * W - 0.03], [0.2, 0.175, 0], null, 0.025); B.con('#b98514', 'vernice', 0.3).scatola([0.03, 0.225, 2 * W], [0.318, 0.175, 0], null, 0.01) // la bocca con la flangia
    B.con('#101214', 'gomma').tornio([[0.108, -0.004], [0.10, -0.05], [0, -0.055]], 20, [0, 0.36, -W], [-PI / 2, 0, 0])
    if (G > 1) { B.con('#23262a', 'vernice', 0.2); for (let r = 0.024; r < 0.12; r += 0.022) B.anello(r, 0.0032, [0, 0.36, -W - 0.012], null, 20, 4); for (let k = 0; k < 3; k++) { const a = k * PI / 3 + 0.2; B.tubo([[Math.cos(a) * -0.122, 0.36 + Math.sin(a) * -0.122, -W - 0.006], [0, 0.36, -W - 0.018], [Math.cos(a) * 0.122, 0.36 + Math.sin(a) * 0.122, -W - 0.006]], 0.004, 5) } for (let k = 0; k < 8; k++) { const a = k * PI / 4 + 0.3, r = 0.165; B.bullone(Math.cos(a) * r, 0.36 + Math.sin(a) * r, -W, 0.009, [0, PI, 0]) } }
    B.con('#2b3036', 'vernice', 0.3).tornio([[0.095, 0], [0.095, 0.10], [0.085, 0.118], [0, 0.12]], 20, [0, 0.36, W], [PI / 2, 0, 0]); if (G > 1) for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * PI; B.scatola([0.006, 0.014, 0.085], [Math.sin(a) * 0.1, 0.36 + Math.cos(a) * 0.1, W + 0.052], [0, 0, -a], 0.002) }
    B.con('#23262a', 'vernice', 0.4); for (const l of [-1, 1]) B.curvo([[-0.27, 0.16, l * 0.17], [-0.25, 0.035, l * 0.17], [0, 0.022, l * 0.17], [0.27, 0.035, l * 0.17], [0.31, 0.09, l * 0.17]], 0.013, 8); for (const x of [-0.2, 0.2]) B.tubo([[x, 0.03, -0.17], [x, 0.03, 0.17]], 0.011, 7)
    B.con('#1c1f22', 'gomma', 0.3).curvo([[-0.10, 0.60, 0], [-0.09, 0.70, 0], [0.09, 0.70, 0], [0.10, 0.61, 0]], 0.015, 9); B.con('#23262a', 'vernice', 0.2).scatola([0.12, 0.10, 0.05], [0.0, 0.52, W + 0.02], null, 0.012); B.con('#b3261e', 'gomma').scatola([0.03, 0.022, 0.012], [0.025, 0.53, W + 0.048], null, 0.003); B.con('#ffffff', 'vernice').scatola([0.15, 0.062, 0.003], [-0.02, 0.215, -W - 0.0015], null, 0.001, { dietro: sponsor(3) })
  }); B.cumulo(cx, cz, 0.7, 0.035, 0)
  const fine = S(0.12 + 0.24, PI + 0.55, -0.03), N = G > 1 ? 32 : 14, tb = Array.from({ length: N }, (_, i) => { const t = i / (N - 1), X = bocca[0] + (fine[0] - bocca[0]) * t, Z = bocca[2] + (fine[2] - bocca[2]) * t; return [X, bocca[1] + (fine[1] - bocca[1]) * t - 0.05 * Math.sin(t * PI) + (su(X, Z) - su(cx, cz)) * Math.sin(t * PI), Z] })
  B.con('#d9d9d3', 'gonfiato', 0.45).tubo(tb, (t) => 0.128 - 0.02 * Math.exp(-(((t - 0.09) / 0.05) ** 2)) - 0.018 * Math.exp(-(((t - 0.9) / 0.06) ** 2)) + (G > 1 ? 0.006 * Math.sin(t * 47 + Math.sin(t * 13) * 2) + 0.003 * Math.sin(t * 91) : 0), 16, { tappi: false })
  const stretta = (i) => { const a = tb[i], b = tb[i + 1], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], g = Math.hypot(...d); B.con('#17191c', 'tessuto', 0.1).tubo([-0.02, -0.018, 0.018, 0.02].map((s) => a.map((q, k) => q + d[k] / g * s)), (t) => t < 0.02 || t > 0.98 ? 0.108 : 0.114, 20, { tappi: false }) }; if (G > 1) { stretta(3); stretta(28) }
  const gx = cx - 1.7, gz = cz + 1.2, gy = su(gx, gz); if (G > 1) B.con('#c2551a', 'gomma', 0.2).curvo([[cx + 0.05, y + 0.5, cz + 0.2], [cx - 0.35, y + 0.03, cz + 0.3], [cx - 0.9, su(cx - 0.9, cz + 0.3) + 0.015, cz + 0.3], [cx - 1.2, su(cx - 1.2, cz + 0.9) + 0.015, cz + 0.9], [gx + 0.3, gy + 0.3, gz]], 0.009, 7)
  yield* generatore(B, gx, gz, 0.4); B.con('#1c1e21', 'tessuto', 0.2); B.vita = 0
}
/** Un piccolo generatore nel telaio di tubo. */
function* generatore(B, x, z, giro) {
  const y = B.suolo(x, z) + 0.02; B.qui([x, y, z], [0, giro, 0], () => {
    B.con('#23262a', 'vernice', 0.4); for (const l of [-1, 1]) B.curvo([[l * 0.32, 0.04, -0.22], [l * 0.32, 0.46, -0.22], [l * 0.32, 0.5, 0], [l * 0.32, 0.46, 0.22], [l * 0.32, 0.04, 0.22], [l * 0.32, 0.03, 0], [l * 0.32, 0.04, -0.22]], 0.016, 7); for (const [a, b] of [[0.46, -0.22], [0.46, 0.22], [0.04, -0.22], [0.04, 0.22]]) B.tubo([[-0.32, a, b], [0.32, a, b]], 0.014, 6)
    B.con('#a3231c', 'vernice', 0.8).scatola([0.56, 0.15, 0.38], [0, 0.4, 0], null, 0.05); B.con('#33373b', 'alluminio', 0.2).scatola([0.26, 0.26, 0.3], [-0.14, 0.18, 0], null, 0.02); B.con('#8b9297', 'alluminio').tornio([[0, 0.12], [0.1, 0.11], [0.12, 0.08], [0.12, -0.1], [0, -0.12]], 16, [0.15, 0.18, 0], [0, 0, PI / 2]); if (B.grado > 1) for (let k = 0; k < 6; k++) B.scatola([0.27, 0.01, 0.31], [-0.14, 0.09 + k * 0.035, 0], null, 0.002)
    B.cappello([0.5, 0.34], [0, 0.475, 0], null, 0.05, 3)
  }); B.cumulo(x, z, 0.75, 0.07, 0); yield
}

/** Il nodo d'angolo dell'americana: otto manicotti torniti tenuti da un telaio di tubo, con le spine che lo legano alle travi. */
function nodo(B, x, y, d) {
  const G = B.grado; if (!G) return B.con('#a9afb4', 'alluminio', 0.7).scatola([0.36, 0.36, 0.36], [x, y, 0], null, 0.03)
  B.con('#b9bfc4', 'alluminio', 0.45); const V = [-d, d], lati = G > 1 ? 9 : 5
  for (const a of V) for (const b of V) { B.tubo([[x + a, y - d, b], [x + a, y + d, b]], 0.026, lati); B.tubo([[x - d, y + a, b], [x + d, y + a, b]], 0.024, lati); B.tubo([[x + a, y + b, -d], [x + a, y + b, d]], 0.024, lati) }
  for (const b of V) B.tubo([[x - d, y - d, b], [x + d, y + d, b]], 0.011, 5); for (const a of V) B.tubo([[x + a, y - d, d], [x + a, y + d, -d]], 0.011, 5)
  if (G > 1) for (const a of V) for (const b of V) { B.con('#9aa1a6', 'alluminio', 0.3).tornio([[0.027, -0.05], [0.035, -0.045], [0.035, 0.045], [0.027, 0.05]], 10, [x + a, y - d - 0.03, b]); B.con('#8b9297', 'zinco').tubo([[x + a - 0.05, y - d - 0.03, b], [x + a + 0.05, y - d - 0.03, b]], 0.006, 6); B.anello(0.012, 0.0022, [x + a + 0.05, y - d - 0.042, b], [0, PI / 2, 0], 10, 4) }
}
/** Una zavorra di calcestruzzo: più larga sotto, spigoli sbeccati, il ferro per alzarla in una conca, la cinghia che lo lega al piede. */
function zavorra(B, x, z, y, f, l) {
  const G = B.grado, h = 0.44, W = 0.39, P = 0.27; if (!G) return B.con('#8f918c', 'vernice', 0.7).scatola([0.75, 0.42, 0.5], [x, y + 0.14, z], null, 0.03)
  const nu = G > 1 ? 44 : 20, F = G > 1 ? [0, 0.1, 0.22, 0.34, 0.40, 0.418, 0.432, 0.44] : [0, 0.15, 0.41, 0.44]
  B.qui([x, y - 0.09, z], [0, 0.05 * f * l, 0], () => {
    const pezzo = (u, q) => { const g = u * 2 * PI, c = Math.cos(g), s = Math.sin(g), k = 0.9 / (Math.abs(c) ** 14 + Math.abs(s) ** 14) ** (1 / 14) / 0.9, giu = 1 - 0.13 * q / h, orlo = q > 0.41 ? 1 - 0.75 * (q - 0.41) : 1, rotto = G > 1 && q > 0.4 ? 0.012 * Math.max(0, Math.sin(u * 71 + q * 40 + x) * Math.sin(u * 29 + z * 5)) : 0
      return [c * k * W * giu * orlo - Math.sign(c) * rotto, q, s * k * P * giu * orlo - Math.sign(s) * rotto] }
    B.con('#8f918c', 'vernice', 0.35); const q0 = B.rgb, sporca = (u, q) => { const m = 0.5 + 0.3 * Math.sin(u * 37 + q * 9) + 0.2 * Math.sin(u * 83 - q * 21), k = (0.78 + 0.22 * Math.min(1, q / 0.3)) * (0.86 + 0.2 * m); B.rgb = [q0[0] * k, q0[1] * k, q0[2] * k * 0.98] }
    B.griglia(nu, F.length - 1, (u, v) => pezzo(u, F[Math.round(v * (F.length - 1))]), { giro: true, rovescia: true, uv: (u, v) => { const q = F[Math.round(v * (F.length - 1))]; sporca(u, q); return [u * 2.1, q] } })
    B.griglia(nu, 3, (u, v) => { const p = pezzo(u, h), k = [1, 0.4, 0.22, 0][Math.round(v * 3)]; return [p[0] * k, h - (k < 0.3 ? 0.035 : 0), p[2] * k] }, { giro: true, rovescia: true, uv: (u, v) => { sporca(u, 0.35); return [Math.cos(u * 2 * PI) * v * 0.4, Math.sin(u * 2 * PI) * v * 0.3] } })
    if (G > 1) B.con('#7a5a44', 'zinco', 0.2).curvo([[-0.07, h - 0.05, 0], [-0.06, h + 0.05, 0], [0.06, h + 0.05, 0], [0.07, h - 0.05, 0]], 0.009, 7)
    // la cinghia a cricchetto che la lega al piede
    if (G > 1) { const C = [[P + 0.004, 0.06], [P * 0.9 + 0.006, h - 0.02], [P * 0.85, h + 0.004], [-P * 0.85, h + 0.004], [-P * 0.9 - 0.006, h - 0.02], [-P - 0.004, 0.06]]; B.con('#c2551a', 'tessuto', 0.2).griglia(1, 5, (u, v) => { const p = C[Math.round(v * 5)]; return [0.2 + (u - 0.5) * 0.05, p[1], p[0]] }, { metri: [0.05, 1.3] }); B.con('#8b9297', 'zinco', 0.1).scatola([0.07, 0.024, 0.11], [0.2, h + 0.016, 0.06], null, 0.005); B.tubo([[0.16, h + 0.03, 0.10], [0.24, h + 0.03, 0.10]], 0.008, 7) }
  })
}
/** Il materasso che fascia il piede: due pezzi di telo imbottito a spicchi cuciti, strozzati dalle cinghie, sporchi e segnati in basso. */
function materassoPiede(B, x, y, l) {
  const G = B.grado, nu = G > 1 ? 56 : G ? 20 : 8, CI = [0.36, 0.72, 1.32, 1.70]
  const pelle = (g, h, a, b) => { const sp = Math.abs(Math.sin(g * 4)), e = Math.min(h - a, b - h), c = Math.min(...CI.map((q) => Math.abs(h - q))); return 0.292 + (G ? 0.036 * sp ** 0.45 * (1 - 0.72 * Math.exp(-((c / 0.07) ** 2))) + (G > 1 ? 0.007 * Math.exp(-((c / 0.10) ** 2)) * Math.sin(g * 27 + c * 30) + 0.005 * Math.sin(h * 9 + g * 3) : 0) : 0.03) - 0.075 * Math.max(0, 1 - e / 0.05) ** 2 }
  for (const [a, b] of [[0.0, 0.99], [1.0, 1.96]]) {
    const H = G > 1 ? [0, 0.012, 0.03, 0.055, 0.12, 0.2, 0.29, 0.335, 0.36, 0.385, 0.44, 0.52, 0.65, 0.695, 0.72, 0.745, 0.82, 0.9, 0.935, 0.96, 0.978, 0.99] : G ? [0, 0.05, 0.25, 0.36, 0.5, 0.72, 0.94, 0.99] : [0, 0.05, 0.94, 0.99], n = H.length - 1, q = (v) => a + H[Math.round(v * n)] * (b - a) / 0.99
    B.con('#c2551a', 'materasso', 0.3); const c0 = B.rgb
    B.griglia(nu, n, (u, v) => { const g = u * 2 * PI, h = q(v), r = pelle(g, h, a, b); return [x + Math.cos(g) * r, y + h + 0.01, Math.sin(g) * r] }, { giro: true, rovescia: true, uv: (u, v) => { const g = u * 2 * PI, h = q(v), cuci = G ? Math.exp(-((Math.abs(Math.sin(g * 4)) / 0.16) ** 2)) * 0.4 : 0, m = 0.5 + 0.3 * Math.sin(g * 5 + h * 7) + 0.2 * Math.sin(g * 11 - h * 13), p = Math.min(0.8, Math.max(0, 1 - h / 1.1) * (0.15 + 0.55 * m) + cuci), k = 1 + 0.10 * (h / 2) * m; B.rgb = [c0[0] * (1 - p) * k + 26 * p, c0[1] * (1 - p) * k + 22 * p, c0[2] * (1 - p) * k + 20 * p]; return [g * 0.31, h] } })
    if (!G) continue
    for (const c of CI) if (c > a && c < b) { const Q = [[-0.026, 0.001], [-0.022, 0.007], [0.022, 0.007], [0.026, 0.001]]; B.con('#17191c', 'tessuto', 0.15).griglia(G > 1 ? 40 : 16, 3, (u, v) => { const g = u * 2 * PI, k = Q[Math.round(v * 3)], r = 0.314 + k[1]; return [x + Math.cos(g) * r, y + c + 0.01 + k[0], Math.sin(g) * r] }, { giro: true, rovescia: true, metri: [2, 0.05] })
      if (G > 1) { const g = -PI / 2 + 0.39 * l, r = 0.326; B.con('#8b9297', 'zinco', 0.1).scatola([0.085, 0.062, 0.016], [x + Math.cos(g) * r, y + c + 0.01, Math.sin(g) * r], [0, PI / 2 - g + PI, 0], 0.004); B.con('#17191c', 'tessuto').scatola([0.04, 0.17, 0.004], [x + Math.cos(g) * (r - 0.002), y + c - 0.09, Math.sin(g) * (r - 0.002)], [0, PI / 2 - g + PI, 0], 0.001) } }
  }
}

/** Il portale di traliccio delle discese: americana d'alluminio, telone teso con gli elastici, zavorre di cemento. */
export function* traliccio(B, { mezzo = 5, alto = 5.9, colore = '#1c3f78', testo = 'ARRIVO', sotto = 'ZIEL', scacchi = false }) {
  const su = B.suolo, G = B.grado, S = 0.29, D = S / 2, ALU = '#b9bfc4'
  const trave = (a, b) => { // una trave a sezione quadrata: quattro correnti e le diagonali a zigzag
    const d = [b[0] - a[0], b[1] - a[1], 0], L = Math.hypot(...d), giro = Math.atan2(-d[0], d[1]); B.qui([a[0], a[1], a[2] ?? 0], [0, 0, giro], () => {
      B.con(ALU, 'alluminio', 0.35); for (const x of [-D, D]) for (const z of [-D, D]) B.tubo([[x, 0, z], [x, L, z]], 0.025, G > 1 ? 9 : 5, { tappi: false })
      const n = Math.round(L / 0.42); if (G) for (let i = 0; i < n; i++) { const y0 = i / n * L, y1 = (i + 1) / n * L, v = i % 2 ? 1 : -1; for (const z of [-D, D]) B.tubo([[-D * v, y0, z], [D * v, y1, z]], 0.0095, 5, { tappi: false }); for (const x of [-D, D]) B.tubo([[x, y0, D * v], [x, y1, -D * v]], 0.0095, 5, { tappi: false }) } else B.con('#9aa1a6', 'alluminio').scatola([S * 0.55, L, S * 0.55], [0, L / 2, 0], null, 0.01)
      if (G > 1) for (let y = 2; y < L - 0.4; y += 2) for (const x of [-D, D]) for (const z of [-D, D]) { B.con('#8b9297', 'zinco', 0.2).tornio([[0.026, y - 0.05], [0.035, y - 0.045], [0.035, y + 0.045], [0.026, y + 0.05]], 9, [x, 0, z]); B.con('#d9a21c', 'zinco').scatola([0.006, 0.05, 0.09], [x, y, z], null, 0.002) }
    })
  }
  const cima = alto - 0.18; for (const l of [-1, 1]) { const x = l * mezzo, y = su(x, 0); trave([x, y - 0.1], [x, cima + 0.15]); yield }
  trave([-mezzo + 0.16, cima], [mezzo - 0.16, cima]); yield
  for (const l of [-1, 1]) {
    const x = l * mezzo, y = su(x, 0); nodo(B, x, cima, D + 0.02)
    for (const f of [-1, 1]) zavorra(B, x, f * 0.66, su(x, f * 0.66), f, l)
    B.cappello([0.58, 0.32], [x, su(x, -0.66) + 0.345, -0.68], null, 0.075, 2); B.cumulo(x, 0, 1.35, 0.15, 0.35, l + 3)
    materassoPiede(B, x, y, l)
    for (const f of [-1, 1]) { const px = l * (mezzo + 1.9), pz = f * 2.2, b = su(px, pz); B.con('#5d6266', 'zinco').tubo([[x, cima - 0.1, 0], [px, b + 0.1, pz]], 0.006, 5); if (G) { B.con('#8b9297', 'zinco', 0.2).tubo([[px + l * 0.05, b + 0.2, pz], [px - l * 0.1, b - 0.4, pz]], 0.014, 6); B.cumulo(px, pz, 0.24, 0.05, 0.03) } }
  }
  B.cappello([2 * mezzo - 0.5, 0.26], [0, cima + D + 0.02, 0], null, 0.075, 4); yield
  // i due teloni: grinze che partono dagli occhielli, elastici alla trave, orlo cucito
  const W = 2 * mezzo - 0.95, H = 1.06, y0 = cima - 0.24 - H, z = telone(testo, sotto, colore, scacchi), n = Math.round(W / 0.55)
  for (const f of [-1, 1]) {
    const gonfio = (u, v) => { const q = u * n, d = Math.abs(q - Math.round(q)), t = (1 - v) ** 0; return f * (D + 0.035 + 0.055 * Math.sin(PI * u) * Math.sin(PI * v) + (G ? 0.016 * Math.cos(q * 2 * PI) * ((2 * v - 1) ** 4) + 0.006 * Math.sin(u * 37 + v * 9) : 0)) }
    B.con('#ffffff', 'pvc', 0.2, { vento: (x, y) => { const v = (y - y0) / H, u = (x + W / 2) / W; return [0, 0, 0.045 * Math.sin(PI * Math.max(0, Math.min(1, u))) * Math.sin(PI * Math.max(0, Math.min(1, v))), u * 0.7] } }).griglia(G > 1 ? n * 6 : G ? n * 2 : 6, G > 1 ? 12 : 4, (u, v) => { const x = (f < 0 ? 0.5 - u : u - 0.5) * W; return [x, y0 + H * v - 0.012 * Math.abs(Math.sin(u * n * PI)) * (v > 0.9 ? 1 : v < 0.1 ? -1 : 0), gonfio(u, v)] }, { zona: z, metri: [W, H] })
    if (G > 1) for (let k = 0; k <= n; k++) for (const v of [0, 1]) { const x = (k / n - 0.5) * W, y = y0 + v * H; B.con('#8b9297', 'alluminio').anello(0.013, 0.004, [x * 0.995, y + (v ? -0.03 : 0.03), f * (D + 0.05)], null, 10, 4); if (v) B.con('#1c1e21', 'gomma').tubo([[x * 0.995, y - 0.03, f * (D + 0.052)], [x * 0.995, cima - D + 0.02, f * (D + 0.027)]], 0.005, 4) }
  }
  B.con('#5d6266', 'zinco').tubo([[-mezzo + D, y0 + 0.02, 0], [mezzo - D, y0 + 0.02, 0]], 0.012, 6)
}
const telone = (testo, sotto, colore, scacchi) => T(`te${testo}|${colore}`, 1024, 116, (x) => {
  const g = x.createLinearGradient(0, 0, 1024, 0); g.addColorStop(0, colore); g.addColorStop(1, scuro(colore, 0.55)); x.fillStyle = g; x.fillRect(0, 0, 1024, 116); x.globalAlpha = 0.16; x.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(690 + i * 70, 116); x.lineTo(760 + i * 70, 0); x.lineTo(782 + i * 70, 0); x.lineTo(712 + i * 70, 116); x.fill() } x.globalAlpha = 1
  if (scacchi) { quadri(x, 0, 0, 7, 6, 19.4); quadri(x, 1024 - 136, 0, 7, 6, 19.4) } x.fillStyle = '#f4f3ee'; x.fillRect(0, 108, 1024, 4); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(82, 800, true); x.fillText(testo, 512, 44, scacchi ? 700 : 980); x.font = font(24, 600); x.fillText(sotto, 512, 92, 640)
})

/** La bandiera a goccia: asta di fibra che si piega, telo con le pieghe del vento, base a croce coi pesi. */
export const stampaVela = (testo, fondo, sopra) => T(`ve${testo}|${fondo}`, 128, 512, (x) => {
  x.fillStyle = fondo; x.fillRect(0, 0, 128, 512); x.fillStyle = sopra; x.beginPath(); x.moveTo(0, 0); x.lineTo(128, 0); x.lineTo(128, 96); x.lineTo(0, 150); x.fill(); x.fillStyle = '#f4f3ee'; x.beginPath(); x.moveTo(0, 158); x.lineTo(128, 104); x.lineTo(128, 114); x.lineTo(0, 168); x.fill()
  x.save(); x.translate(64, 330); x.rotate(-PI / 2); x.font = font(88, 800, true); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(testo, 0, 4, 320); x.restore()
})
export function bandiera(B, [x, z], { alto = 4.8, largo = 0.95, verso = 1, zona }) {
  const y = B.suolo(x, z), G = B.grado, curva = (v) => (v > 0.66 ? ((v - 0.66) / 0.34) ** 2 : 0), asta = (v) => 0.012 * Math.sin(v * PI) * alto + curva(v) * largo * 0.86, q = (v) => 0.17 + 0.83 * v - 0.075 * curva(v)
  const fase = caso(x, z)
  const onda = (px, py) => { const u = Math.max(0, Math.min(1, (px - x) * verso / largo)), v = (py - y) / alto; return [0.03 * v * v, 0, 0.17 * u ** 1.2 * (0.35 + 0.65 * Math.sin(Math.min(1, v) * PI)) + 0.05 * v * v, fase - u * 0.16 - v * 0.1] }
  B.con('#2a2d30', 'pvc', 0, { vento: (px, py) => { const v = (py - y) / alto; return [0.03 * v * v, 0, 0.05 * v * v, fase] } }).tubo([-1, ...(G > 1 ? [0, 0.17, 0.34, 0.5, 0.6, 0.66, 0.71, 0.76, 0.81, 0.85, 0.89, 0.93, 0.965, 1] : [0, 0.33, 0.66, 0.78, 0.89, 1])].map((v) => v < 0 ? [x, y - 0.1, z] : [x + verso * asta(v), y + q(v) * alto, z]), (t) => 0.02 - 0.012 * t, 7)
  B.con('#ffffff', 'tessuto', 0, { vento: onda }).griglia(G > 1 ? 10 : G ? 5 : 2, G > 1 ? 30 : 12, (u, v) => {
    const a = asta(v), f = Math.max(a + 0.03, largo * (0.90 + 0.1 * Math.sin(v * 2.6)) - curva(v) * largo * 0.06 - 0.12 * largo * (v < 0.1 ? (1 - v / 0.1) ** 2 : 0)); const px = a + (f - a) * u; return [x + verso * px, y + q(v) * alto, z + 0.055 * u * Math.sin(u * 5 - v * 13 + fase * 9) + 0.02 * u * Math.sin(v * 31 + u * 4)]
  }, { zona, stampa: (u, v) => [verso > 0 ? 1 - u : u, v], metri: [largo, alto], rovescia: verso < 0 })
  if (!G) return
  if (G > 1) { B.con('#f1f0ea', 'tessuto', 0, { vento: onda }); for (let k = 0; k < 7; k++) { const v = k / 7, p = asta(v); B.scatola([0.05, 0.03, 0.03], [x + verso * p, y + q(v) * alto, z], null, 0.006) } }
  B.con('#23262a', 'vernice', 0.5); for (const a of [0.4, 0.4 + PI / 2]) B.scatola([0.86, 0.03, 0.045], [x, y + 0.035, z], [0, a, 0], 0.006); B.con('#2a2d30', 'gomma', 0.7).tornio([[0.12, 0.02], [0.33, 0.03], [0.37, 0.08], [0.33, 0.15], [0.12, 0.16]], 20, [x, y, z]); B.tornio([[0.028, 0], [0.034, 0.02], [0.034, 0.3], [0.026, 0.32]], 9, [x, y, z]); B.cumulo(x, z, 0.62, 0.08, 0.18, fase * 9)
}
const orlata = () => T('fiamma', 48, 48, (x) => { x.scale(0.75, 0.75); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 64, 64); x.fillStyle = 'rgba(0,0,0,.20)'; x.fillRect(0, 0, 5, 64); x.fillRect(59, 0, 5, 64); x.fillRect(0, 0, 64, 5); x.fillStyle = 'rgba(0,0,0,.38)'; for (let i = 0; i < 64; i += 4) { x.fillRect(6, i, 1, 2); x.fillRect(57, i, 1, 2); x.fillRect(i, 7, 2, 1) } })
/** Una fiamma di stoffa orlata: lato lungo da p(0) a p(1) (s da 0 a 1), punta a distanza `lungo` nella direzione `giu`, che ondeggia lungo `fuori`. Pieghe che nascono dai due capi e si aprono verso la punta. */
export function fiamma(B, colore, p, { largo, lungo, giu, fuori, seme = 0, vento, punta = 0.07, brina = 0 }) {
  const G = B.grado, nu = G > 1 ? 8 : G ? 4 : 2, nv = G > 1 ? 9 : G ? 4 : 1, a = seme * 6.3
  B.con(colore, 'tessuto', brina, { vento }).griglia(nu, nv, (u, v) => {
    const s = 0.5 + (u - 0.5) * (1 - v * (1 - punta)), c = p(s), w = u - 0.5, o = largo * v ** 0.8 * (0.15 * Math.sin(a + v * 3.4) + 0.11 * Math.sin(u * 9 + a * 2 + v * 1.5) * (1 - 0.55 * v) + 0.05 * Math.sin(u * 17 - v * 4 + a)) + (G > 1 && v === 0 ? 0 : 0), q = lungo * v * (1 - 0.10 * Math.abs(w) - 0.05 * Math.sin(a * 3) * v)
    return [c[0] + giu[0] * q + fuori[0] * o, c[1] + giu[1] * q + fuori[1] * o, c[2] + giu[2] * q + fuori[2] * o]
  }, { metri: [largo, lungo], rovescia: true, zona: orlata(), stampa: (u, v) => [u, 1 - v] })
  if (G > 1) B.con(colore, 'tessuto', brina, { vento }).tubo([0, 0.25, 0.5, 0.75, 1].map((t) => p(t)), (t) => 0.0105 + 0.0025 * Math.sin(t * 9 + a), 7, { tappi: false }) // la guaina in cui passa la fune
}
/** Un filo di bandierine di stoffa fra due punti: pende, e ogni triangolo si torce per conto suo. */
export function bandierine(B, a, b, { colori = ['#b3221c', '#e0b021', '#1c4f9c', '#eceae2', '#1d7a4c'], pancia = 0.4, passo = 0.42, corda = ['#e5e3da', 0.006] } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(3, Math.round(L / passo)), p = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - pancia * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t], dx = (b[0] - a[0]) / L, dz = (b[2] - a[2]) / L
  const filo = (t) => 0.05 * 4 * t * (1 - t); B.con(corda[0], 'corda', 0, { vento: (x, y, z) => { const t = Math.abs(b[0] - a[0]) > Math.abs(b[2] - a[2]) ? (x - a[0]) / (b[0] - a[0]) : (z - a[2]) / (b[2] - a[2]), k = filo(Math.max(0, Math.min(1, t))); return [-dz * k, 0, dx * k, 0.2] } }).tubo(Array.from({ length: B.grado > 1 ? 17 : 9 }, (_, i) => p(i / (B.grado > 1 ? 16 : 8))), corda[1], B.grado > 1 ? 6 : 4, { tappi: false }); if (!B.grado) return
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, w = 0.30, h = 0.36, c = p(t), k = filo(t), ps = caso(i, L), storto = 0.25 * (ps - 0.5)
    fiamma(B, colori[i % colori.length], (s) => p(t + (s - 0.5) * w / L), { largo: w, lungo: h, giu: [dx * storto, -1, dz * storto], fuori: [-dz, 0, dx], seme: ps, vento: (x, y, z) => { const v = Math.min(1, Math.max(0, (c[1] - y) / h)), m = k + 0.10 * v ** 1.6; return [-dz * m, 0.02 * v, dx * m, 0.2 + v * (0.12 + 0.2 * ps)] } })
  }
}

/** Il cancelletto: due paletti robusti, le molle, il sensore; la bacchetta è a parte perché si apre. */
export function* cancelletto(B, z = 0.35) {
  for (const l of [-1, 1]) {
    const x = l * .5, y = B.suolo(x, z)
    B.con('#b3221c', 'vernice', .5).tornio([[0.055, -0.3], [0.055, 0.55], [0.05, 0.62], [0.03, 0.645], [0, 0.65]], 16, [x, y, z])
    B.con('#f1f0ea', 'rifrangente', .2).tornio([[0.056, 0.32], [0.0575, 0.322], [0.0575, 0.40], [0.056, 0.402]], 16, [x, y, z])
    if (B.grado > 1) supportoPartenza(B, x, y, z, l)
    else { B.con('#23262a', 'vernice').scatola([0.08, 0.11, 0.08], [x - l * 0.01, y + 0.52, z + 0.06], null, 0.014); B.con('#8b9297', 'alluminio').tornio([[0.022, 0.44], [0.022, 0.6]], 10, [x - l * 0.05, y, z + 0.06]); }
    B.cumulo(x, z, 0.3, 0.08, 0.06) } yield
  B.con('#17191b', 'gomma').curvo([[0.52, B.suolo(0.52, z) + 0.5, z + 0.1], [0.75, B.suolo(0.75, z) + 0.06, z + 0.25], [1.4, B.suolo(1.4, z - 0.2) + 0.02, z - 0.2], [2.4, B.suolo(2.4, -0.4) + 0.02, -0.4]], 0.009, 5)
}
export function bacchetta(B) {
  if (B.grado > 1) return astaPartenza(B)
  B.con('#c9ced2', 'alluminio').tubo([[0, 0, 0], [0.42, 0, 0]], 0.0075, 7); B.con('#d9541a', 'gomma').tubo([[0.3, 0, 0], [0.44, 0, 0]], 0.013, 7); B.con('#23262a', 'vernice').tornio([[0.024, -0.03], [0.024, 0.03]], 10) }
/** Fotocellule del cronometro: treppiedi col proiettore e il riflettore, uno per lato. */
export function fotocellula(B, x, z, verso) {
  const y = B.suolo(x, z), h = 0.98
  for (let k = 0; k < 3; k++) {
    const a = k * 2.094 + .5, ax = Math.cos(a) * .27, az = Math.sin(a) * .27, ay = B.suolo(x + ax, z + az) - .05
    B.con('#2a2d30', 'vernice', .3).tubo([[x, y + .66, z], [x + ax, ay, z + az]], .011, 6)
    if (B.grado > 1) piedeTreppiede(B, x, y, z, ax, ay, az)
  }
  B.con('#b4babf', 'alluminio').tubo([[x, y + 0.6, z], [x, y + h - 0.05, z]], 0.016, 8)
  B.con('#d9a21c', 'vernice', .7).scatola([.2, .13, .12], [x, y + h, z], null, .022)
  B.con('#1c1f22', 'gomma').tornio([[0.03, 0], [0.045, 0.01], [0.045, 0.05], [0.036, 0.055], [0.034, 0.02]], 14, [x - verso * 0.1, y + h, z], [0, 0, verso * PI / 2])
  B.con('#8a1410', 'vetro').disco(0.033, [x - verso * 0.128, y + h, z], [0, -verso * PI / 2, 0], null, 14)
  if (B.grado > 1) {
    staffaFotocellula(B, x, y, z, verso)
    B.con('#17191b', 'gomma').curvo([[x + verso * 0.1, y + h, z], [x + verso * 0.2, y + 0.5, z + 0.04], [x + verso * 0.3, y + 0.03, z + 0.1], [x + verso * 0.8, B.suolo(x + verso * 0.8, z) - 0.01, z]], 0.007, 5); B.cappello([0.19, 0.11], [x, y + h + 0.066, z], null, 0.03, 2) }
}
/** Il baracchino di partenza: assi di larice, tetto con la neve, panca, cronometro sul banco, orologio che batte. */
export function* capanno(B, x, z, giro, nome) {
  const y = Math.min(B.suolo(x - 0.9, z), B.suolo(x + 0.9, z)), LEGNO = '#806049', CH = '#9d7a59', W = 2.3, D = 1.7, H = 2.05
  yield* B.dentro([x, y, z], [0, giro, 0], function* () { // aperto davanti (−z)
    for (const a of [-1, 1]) for (const b of [-1, 1]) B.con(LEGNO, 'legno', 0.2).scatola([0.1, H + (b < 0 ? 0.32 : 0) + 0.4, 0.1], [a * W / 2, (H + (b < 0 ? 0.32 : 0) - 0.4) / 2, b * D / 2], null, 0.01)
    const tavole = B.grado > 1 ? 13 : B.grado ? 7 : 1; for (let k = 0; k < tavole; k++) { const h = (H - 0.08) / tavole, yy = 0.1 + (k + 0.5) * h, c = ['#806049', '#8a694f', '#745540', '#917055'][(caso(k, 3) * 4) | 0]; B.con(c, 'legno', 0.12).scatola([W, h - 0.012, 0.026], [0, yy, D / 2 + 0.045], null, 0.004); for (const l of [-1, 1]) if (yy < 1.0 || l > 0) B.scatola([D, h - 0.012, 0.026], [l * (W / 2 + 0.045), yy, 0], [0, PI / 2, 0], 0.004) } yield
    B.con(CH, 'legno', 0.1).scatola([W + 0.1, 0.06, D + 0.1], [0, 0.08, 0], null, 0.01).scatola([W - 0.1, 0.05, 0.42], [0, 0.95, -D / 2 + 0.16], null, 0.01)
    const incl = Math.atan2(0.32, D); B.qui([0, H + 0.24, 0], [-incl, 0, 0], () => { B.con('#5b3d25', 'legno', 0.4); const n = B.grado > 1 ? 9 : 1; for (let k = 0; k < n; k++) B.scatola([(W + 0.5) / n - 0.008, 0.035, D + 0.6], [(k + 0.5) / n * (W + 0.5) - (W + 0.5) / 2, 0, 0], null, 0.006); B.cappello([W + 0.5, D + 0.6], [0, 0.02, 0], null, 0.24, 6) }); yield
    // insegna sul bordo del tetto, cronometro, orologio
    const z0 = -D / 2 - 0.36; B.con('#ffffff', 'legno', 0.25, { segni: 8 }).scatola([1.9, 0.32, 0.035], [0, H + 0.46, z0], [0, PI, 0], 0.006, { davanti: T('cap', 512, 86, (c) => { c.fillStyle = '#bd9c70'; c.fillRect(0, 0, 512, 86); c.fillStyle = '#4b2c14'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font(58, 800); c.fillText('PARTENZA · START', 256, 46, 480) }) }); if (B.grado > 1) for (const l of [-1, 1]) B.bullone(l * 0.88, H + 0.46, z0 - 0.018, 0.013, [0, PI, 0])
    B.con('#d9dad6', 'vernice', 0.1).scatola([0.44, 0.3, 0.3], [0.5, 1.13, -D / 2 + 0.2], [0.0, 0, 0], 0.02); B.con('#ffffff', 'liscio').scatola([0.38, 0.22, 0.004], [0.5, 1.14, -D / 2 + 0.048], [0, PI, 0], 0.001, { davanti: T('crono', 224, 128, (c) => { c.fillStyle = '#17191c'; c.fillRect(0, 0, 224, 128); c.fillStyle = '#e8541a'; c.font = font(58, 800); c.textAlign = 'center'; c.fillText('00.00', 112, 58); c.fillStyle = '#8d969c'; c.font = font(17, 600); c.fillText('CRONO · ZEITNAHME', 112, 80); for (let i = 0; i < 6; i++) { c.fillStyle = i ? '#c9cdd0' : '#2f9a55'; c.fillRect(18 + i * 33, 94, 24, 18) } }) })
    B.con('#17191b', 'gomma').curvo([[0.72, 1.1, -0.5], [0.95, 0.98, -0.45], [1.0, 0.5, -0.5], [0.9, 0.1, -0.9]], 0.009, 5); B.con('#c2551a', 'pvc').tornio([[0.1, 0.98], [0.11, 1.0], [0.09, 1.2], [0.06, 1.24], [0.02, 1.25]], 14, [-0.55, 0, -0.62]) // il thermos
    B.con('#1c4f9c', 'tessuto', 0.1).scatola([0.4, 0.3, 0.24], [-0.6, 0.27, 0.3], [0, 0.3, 0], 0.07)
  }); for (const [a, b] of [[-1.1, -0.8], [1.1, -0.8], [-1.1, 0.85], [1.1, 0.85]]) { const c = Math.cos(giro), s = Math.sin(giro); B.cumulo(x + a * c + b * s, z - a * s + b * c, 0.55, 0.14, 0) }
}

/** I blocchi di materasso che chiudono l'arrivo, uno accanto all'altro lungo i punti [x, z]: telo imbottito cucito a riquadri, che si siede sulla neve. */
export function* materassi(B, punti, colori = ['#1c3f78', '#e9e7df'], guarda = 1) {
  const Q = lungo(punti, 1.95), G = B.grado, L = 1.94, A = 1.17; let i = 0
  for (const { x, z, giro } of Q) { const y = B.suolo(x, z), k = i++, ph = k * 2.39; B.qui([x, y, z], [0.025 * Math.sin(k * 5), giro + 0.05 * Math.sin(k * 3), 0.008 * Math.sin(k * 7)], () => {
    B.con(colori[k % colori.length], 'materasso', 0.4); if (!G) { B.scatola([1.92, 1.15, 0.36], [0, 0.55, 0], null, 0.05); return }
    // la pelle è una sola: sale davanti, gira sopra, scende dietro (q in metri lungo il contorno); alle testate si chiude come un cuscino
    const D = 0.185, giraSu = 2 * A + 2 * D, U = G > 1 ? [0, 0.012, 0.045, 0.14, 0.26, 0.315, 0.333, 0.351, 0.41, 0.5, 0.59, 0.649, 0.667, 0.685, 0.74, 0.86, 0.955, 0.988, 1] : [0, 0.04, 0.333, 0.5, 0.667, 0.96, 1]
    const V = G > 1 ? [0, 0.15, 0.36, 0.55, 0.59, 0.63, 0.85, 1.05, 1.13, A, A + 0.05, A + D, A + 2 * D - 0.05, A + 2 * D, A + 2 * D + 0.06, A + 2 * D + 0.3, A + 2 * D + 0.58, A + 2 * D + 0.85, giraSu] : [0, 0.59, 1.1, A + 0.03, A + 2 * D - 0.03, A + 2 * D + 0.07, giraSu]
    if (G > 1) for (const [P, passo] of [[U, 0.036], [V, 0.075]]) for (let i = P.length - 1; i > 0; i--) if (P[i] - P[i - 1] > passo) { const n = Math.ceil((P[i] - P[i - 1]) / passo); P.splice(i, 0, ...Array.from({ length: n - 1 }, (_, m) => P[i - 1] + (P[i] - P[i - 1]) * (m + 1) / n)) } // abbastanza fitta da fare le grinze
    const pelle = (u, q, off = 0) => {
      const dav = q <= A, su = !dav && q <= A + 2 * D, h = dav ? q : su ? A : giraSu - q, X = (u - 0.5) * L, e = Math.min(u, 1 - u) * L, capo = e < 1e-4 ? 0 : 0.42 + 0.58 * Math.sqrt(1 - (1 - Math.min(1, e / 0.11)) ** 2), alto = 1 - 0.32 * Math.max(0, 1 - (A - h) / 0.10) ** 2
      const cv = Math.min(Math.abs(u - 0.333), Math.abs(u - 0.667)) * L, co = Math.abs(h - 0.59), solco = 0.030 * Math.max(Math.exp(-((cv / 0.035) ** 2)), su ? 0 : Math.exp(-((co / 0.035) ** 2))), gonfio = 0.028 * Math.min(1, cv / 0.2) * Math.min(1, co / 0.25) + 0.022 * Math.exp(-(((h - 0.12) / 0.16) ** 2)), tira = G > 1 ? Math.max(Math.exp(-((cv / 0.11) ** 2)), 0.8 * Math.exp(-((co / 0.10) ** 2)), Math.exp(-((Math.max(0, h - 0.02) / 0.13) ** 2))) : 0 /* il telo si arriccia dove la cucitura lo tira, non dappertutto */, piega = 0.006 * Math.sin(X * 11 + h * 7 + ph) + 0.005 * Math.sin(X * 5 - h * 13 + ph * 2) + tira * (cv < co ? 0.0065 * Math.sin(h * 47 + X * 9 + 2.2 * Math.sin(h * 11 + ph)) : 0.0065 * Math.sin(X * 45 - h * 8 + 2.2 * Math.sin(X * 9 + ph)))
      const p = (D * alto - solco + gonfio + piega) * capo + off
      if (su) { const t = (q - A) / (2 * D) * 2 - 1; return [X, A + (0.028 - solco * 0.6 + piega + 0.012 * Math.sin(X * 3 + ph)) * Math.sqrt(Math.max(0, 1 - t * t)) * capo - (1 - capo) * 0.03 + off - 0.03, -t * D * 0.68 * capo] }
      return [X * (1 + 0.006 * Math.sin(h * 9 + ph)), h - 0.03, (dav ? 1 : -1) * p]
    }
    const c0 = B.rgb, nu = U.length - 1, nv = V.length - 1
    B.griglia(nu, nv, (u, v) => pelle(U[Math.round(u * nu)], V[Math.round(v * nv)]), { uv: (u, v) => {
      const a = U[Math.round(u * nu)], q = V[Math.round(v * nv)], h = q <= A ? q : q <= A + 2 * D ? A : giraSu - q, cuci = Math.max(Math.exp(-((Math.min(Math.abs(a - 0.333), Math.abs(a - 0.667)) * L / 0.02) ** 2)), Math.exp(-((Math.abs(h - 0.59) / 0.025) ** 2))) * 0.35, m = 0.5 + 0.3 * Math.sin(a * 13 + ph + h * 5) + 0.2 * Math.sin(a * 29 - h * 11 + ph), t = Math.min(0.75, Math.max(0, 1 - h / 0.75) ** 1.4 * (0.12 + 0.6 * m) + cuci), luce = 0.93 + 0.10 * m
      B.t.brina = 0.25 + 0.5 * Math.max(0, 1 - h / 0.35); B.rgb = [c0[0] * luce * (1 - t) + 40 * t, c0[1] * luce * (1 - t) + 38 * t, c0[2] * luce * (1 - t) + 36 * t]; return [(a - 0.5) * L, q] } })
    if (k % 2 === 0) B.con('#ffffff', 'pvc', 0.15).griglia(G > 1 ? 16 : 6, G > 1 ? 5 : 2, (u, v) => { const X = guarda * (u - 0.5) * 1.35, h = 0.40 + v * 0.4; return [X, h, guarda * (0.219 + 0.009 * Math.sin(u * PI) * Math.sin(v * PI) + 0.003 * Math.sin(u * 23 + v * 5))] }, { zona: sponsor(k / 2 | 0), metri: [1.35, 0.4] })
    if (G > 1 && Q[k + 1]) { // le cinghie che legano ogni blocco al seguente, davanti e dietro: aderiscono ai due cuscini e fra l'uno e l'altro sono tese
      const V = Q[k + 1], g0 = giro + 0.05 * Math.sin(k * 3), g1 = V.giro + 0.05 * Math.sin((k + 1) * 3), dy = B.suolo(V.x, V.z) - y, basso = Math.max(0.15, 0.15 + dy), cima = Math.min(1.0, 1.0 + dy), spazio = cima - basso // sul ripido i blocchi fanno gradino: le cinghie stanno dove i due cuscini si affacciano, orizzontali
      const qui = (X, h, f, piu) => { const p = pelle(X / L + 0.5, f > 0 ? h : giraSu - h); return [X, h - 0.03, f * (Math.abs(p[2]) + piu)] }
      const la = (X, h, f, piu) => { const [a, b, c] = qui(X, h, f, piu), wx = V.x - x + a * Math.cos(g1) + c * Math.sin(g1), wz = V.z - z - a * Math.sin(g1) + c * Math.cos(g1); return [wx * Math.cos(g0) - wz * Math.sin(g0), b + dy, wx * Math.sin(g0) + wz * Math.cos(g0)] }
      for (const f of [-1, 1]) for (const h of spazio > 0.4 ? [basso + spazio * 0.14, cima - spazio * 0.14] : spazio > 0.12 ? [(basso + cima) / 2] : []) {
        const a = qui(0.85, h, f, 0.012), d = la(-0.85, h - dy, f, 0.012), sopra = (p) => { const t = Math.min(1, Math.max(0, (p[0] - a[0]) / (d[0] - a[0]))), c = a.map((q, i) => q + (d[i] - q) * t); return [p[0], c[1], f * Math.max(f * c[2], f * p[2])] } // sugli angoli in fuori scavalca lo spigolo
        const C = [qui(0.70, h, f, 0.002), qui(0.77, h, f, 0.010), a, sopra(qui(0.92, h, f, 0.016)), sopra(qui(0.955, h, f, 0.022)), sopra(la(-0.955, h - dy, f, 0.022)), sopra(la(-0.92, h - dy, f, 0.016)), d, la(-0.77, h - dy, f, 0.010), la(-0.70, h - dy, f, 0.002)]
        // un nastro, non un listello: curva sui cuscini, fra l'uno e l'altro cede e si torce un poco, ha gli orli che rientrano; il cricchetto lo stringe e il capo in più pende
        const seme = Math.sin(k * 5.3 + h * 17 + f), nastro = (u) => { const q = u * 9, i = Math.min(8, Math.floor(q)), t = q - i, p = (m) => C[Math.min(9, Math.max(0, m))], w = Math.exp(-(((u - 0.5) / 0.17) ** 2)); return [0, 1, 2].map((m) => 0.5 * (2 * p(i)[m] + (p(i + 1)[m] - p(i - 1)[m]) * t + (2 * p(i - 1)[m] - 5 * p(i)[m] + 4 * p(i + 1)[m] - p(i + 2)[m]) * t * t + (3 * p(i)[m] - p(i - 1)[m] - 3 * p(i + 1)[m] + p(i + 2)[m]) * t ** 3) - (m === 1 ? 0.012 * w : 0)) }
        B.con('#2b2f35', 'tessuto', 0.12).griglia(27, 4, (u, v) => { const c = nastro(u), w = Math.exp(-(((u - 0.5) / 0.17) ** 2)), a = 0.35 * seme * w, d = (v - 0.5) * 0.040, orlo = v === 0 || v === 1 ? -0.0035 : 0.0012; return [c[0], c[1] + d * Math.cos(a), c[2] + f * (d * Math.sin(a) + orlo + 0.0012 * Math.sin(u * 40 + k))] }, { rovescia: f < 0, metri: [0.5, 0.04] })
        const [bx, by, bz] = nastro(0.24); B.con('#9ca3a8', 'zinco', 0.1).scatola([0.074, 0.050, 0.006], [bx, by, bz + f * 0.005], null, 0.003); B.scatola([0.030, 0.058, 0.013], [bx + 0.012, by, bz + f * 0.012], [0, 0.25 * f, 0], 0.005); B.tubo([[bx - 0.026, by - 0.030, bz + f * 0.012], [bx - 0.026, by + 0.030, bz + f * 0.012]], 0.005, 8)
        const lungo = 0.11 + 0.05 * Math.abs(seme); B.con('#2b2f35', 'tessuto', 0.12).griglia(6, 2, (u, v) => [bx - 0.034 + (v - 0.5) * 0.034 * (1 - 0.25 * u) + 0.025 * u * u * seme, by - 0.012 - u * lungo, bz + f * (0.016 + 0.010 * Math.sin(u * 4.5) + 0.004 * (v - 0.5) * seme)], { rovescia: f > 0, metri: [lungo, 0.034] })
      }
    }
    // la neve sopra: a chiazze, qui caduta e là ammucchiata, diversa su ogni blocco
    B.con('#eef2f9', 'neve', 0).griglia(G > 1 ? 24 : 10, G > 1 ? 5 : 3, (u, v) => { const X = (u - 0.5) * L * 0.96, t = v * 2 - 1, w = Math.max(0, Math.min(1, 0.55 + 0.6 * Math.sin(X * 2.3 + ph) + 0.35 * Math.sin(X * 6.1 + ph * 3))), e = w * w * (3 - 2 * w) * Math.min(1, (0.5 - Math.abs(u - 0.5)) * 14); return [X, A - 0.035 + (0.03 + 0.075 * e) * Math.sqrt(Math.max(0, 1 - t * t)) - (1 - e) * 0.035, -t * (0.05 + 0.125 * e + 0.012 * Math.sin(X * 17 + ph))] }, { metri: [L, 0.35] })
  }); if (G) B.cumulo(x, z, 0.95, 0.10 + 0.05 * Math.sin(k * 2.1), 0, k); if (k % 3 === 2) yield }
}
/** Punti equidistanti lungo una spezzata [x, z]. */
export function lungo(punti, passo) { const s = [0]; for (let i = 1; i < punti.length; i++) s.push(s[i - 1] + Math.hypot(punti[i][0] - punti[i - 1][0], punti[i][1] - punti[i - 1][1])); const L = s.at(-1), n = Math.max(1, Math.round(L / passo)), out = []; for (let k = 0; k < n; k++) { const q = (k + 0.5) / n * L; let i = 1; while (i < s.length - 1 && s[i] < q) i++; const t = (q - s[i - 1]) / (s[i] - s[i - 1]), a = punti[i - 1], b = punti[i]; out.push({ x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, giro: -Math.atan2(b[1] - a[1], b[0] - a[0]) }) } return out }
/** Le transenne del pubblico: tubo zincato, dodici aste, piedi piatti; una su tre porta un telo. */
export function* transenne(B, punti) {
  let i = 0; for (const { x, z, giro } of lungo(punti, 2.3)) { const y = B.suolo(x, z), k = i++, W = 2.18, G = B.grado, sx = (B.suolo(x + Math.cos(giro) * 1, z - Math.sin(giro) * 1) - B.suolo(x - Math.cos(giro) * 1, z + Math.sin(giro) * 1)) / 2; B.qui([x, y + 0.04, z], [0, giro + 0.03 * Math.sin(k * 4), Math.atan(sx)], () => {
    B.con('#b4babf', 'zinco', 0.35); B.curvo([[-W / 2, 0.16, 0], [-W / 2, 0.98, 0], [-W / 2 + 0.1, 1.08, 0], [W / 2 - 0.1, 1.08, 0], [W / 2, 0.98, 0], [W / 2, 0.16, 0]], 0.019, 8, 2); B.tubo([[-W / 2, 0.22, 0], [W / 2, 0.22, 0]], 0.016, 6)
    if (G) for (let a = 1; a < (G > 1 ? 14 : 8); a++) { const X = -W / 2 + a * W / (G > 1 ? 14 : 8); B.tubo([[X, 0.22, 0], [X, 1.075, 0]], 0.0075, G > 1 ? 6 : 3, { tappi: false }) }
    for (const l of [-1, 1]) { B.scatola([0.05, 0.012, 0.62], [l * W * 0.36, 0.0, 0], null, 0.004); B.tubo([[l * W * 0.36, 0.01, -0.02], [l * W * 0.36, 0.23, 0]], 0.014, 6) } if (G > 1) { B.anello(0.03, 0.006, [W / 2 + 0.03, 0.85, 0], [PI / 2, 0, 0], 12, 5); B.anello(0.03, 0.006, [W / 2 + 0.03, 0.35, 0], [PI / 2, 0, 0], 12, 5) }
    if (k % 3 === 1) { const zo = sponsor(k + 2); for (const f of [-1, 1]) B.con('#ffffff', 'pvc', 0.1, { vento: (X) => [0, 0, 0.012, X * 0.2] }).griglia(G > 1 ? 14 : 3, G > 1 ? 5 : 2, (u, v) => [f * (u - 0.5) * 2.0, 0.3 + v * 0.66, f * 0.024 + 0.01 * Math.sin(u * 19) * (2 * v - 1) ** 2], { zona: zo, metri: [2, 0.66] }) } else B.cappello([W * 0.8, 0.045], [0, 1.092, 0], null, 0.03, k)
  }); if (G) { const c = Math.cos(giro), s = Math.sin(giro); for (const l of [-1, 1]) B.cumulo(x + c * l * W * 0.36, z - s * l * W * 0.36, 0.34, 0.06, 0, k + l) } if (k % 3 === 2) yield }
}
/** Il podio di legno, con la moquette e i numeri, e dietro il fondale con gli sponsor. */
export function* podio(B, x, z, giro) {
  const numero = (n, c) => T(`podio${n}`, 96, 96, (q) => {
    q.fillStyle = c; q.fillRect(0, 0, 96, 96); q.fillStyle = '#1c1e21'; q.font = font(92)
    q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(n, 48, 53)
  })
  yield* podioLegno(B, x, z, giro, numero, fondale)
}
/** La struttura del tabellone dei tempi: traliccio basso, cassa nera con le ventole, scritte. Le cifre stanno in Cifre. */
export function* tabellone(B, x, z, giro) {
  const y = B.suolo(x, z); yield* B.dentro([x, y, z], [0, giro, 0], function* () {
    for (const l of [-1, 1]) { B.con('#b4babf', 'alluminio', 0.3); for (const a of [-0.1, 0.1]) for (const b of [0.1, 0.3]) B.tubo([[l * 1.2 + a, -0.3, b], [l * 1.2 + a, 3.0, b]], 0.02, 7); if (B.grado) for (let k = 0; k < 8; k++) { const v = k % 2 ? 1 : -1; for (const b of [0.1, 0.3]) B.tubo([[l * 1.2 - 0.1 * v, k * 0.38, b], [l * 1.2 + 0.1 * v, (k + 1) * 0.38, b]], 0.008, 4, { tappi: false }) } zavorra(B, l * 1.2, 0.5, 0, 1, l) } yield
    B.con('#1a1c1f', 'vernice', 0.4).scatola([3.1, 1.5, 0.24], [0, 2.3, -0.02], null, 0.03); B.con('#2a2d31', 'alluminio', 0.4).scatola([3.2, 0.05, 0.42], [0, 3.075, -0.08], null, 0.01); B.cappello([3.1, 0.38], [0, 3.1, -0.08], null, 0.12, 5); if (B.grado > 1) for (const l of [-1, 0, 1]) { B.con('#33373b', 'vernice').tornio([[0.16, 0], [0.17, 0.02], [0.13, 0.03]], 18, [l * 0.95, 2.3, 0.1], [PI / 2, 0, 0]); for (let k = 0; k < 4; k++) B.anello(0.04 + k * 0.035, 0.004, [l * 0.95, 2.3, 0.128], null, 16, 4) }
    B.con('#ffffff', 'liscio').scatola([2.96, 0.36, 0.006], [0, 2.81, -0.143], [0, PI, 0], 0.001, { davanti: T('tempi', 512, 62, (c) => { c.fillStyle = '#1c3f78'; c.fillRect(0, 0, 512, 62); c.fillStyle = '#f2f1ea'; c.font = font(38, 800); c.textBaseline = 'middle'; c.fillText('TEMPO · ZEIT', 16, 34, 230); logoIn(c, 'lumacone', 418, 31, 160, 44, { colore: '#f2f1ea', fondo: '#1c3f78' }) }) })
    B.con('#0c0d0f', 'liscio').scatola([2.96, 0.98, 0.006], [0, 2.11, -0.143], null, 0.002); B.con('#17191b', 'gomma').curvo([[1.2, 1.6, 0.12], [1.35, 1.1, 0.2], [1.3, 0.2, 0.25], [1.9, 0.0, 0.8]], 0.016, 6)
  }); const c = Math.cos(giro), s = Math.sin(giro); for (const l of [-1, 1]) B.cumulo(x + l * 1.2 * c + 0.3 * s, z - l * 1.2 * s + 0.3 * c, 0.75, 0.16, 0)
}
/** Cifre a led che si cambiano spostando le coordinate, senza ridisegnare né caricare niente. */
export class Cifre {
  constructor(quante = 5, w = 2.8, h = 0.84) {
    const S = '0123456789,-+ ', t = document.createElement('canvas'), L = 48, A = 72; t.width = L * S.length; t.height = A; const c = t.getContext('2d'); c.fillStyle = '#08090b'; c.fillRect(0, 0, t.width, A); const P = 6
    for (const [k, s] of [...S].entries()) { const q = document.createElement('canvas'); q.width = L / P; q.height = A / P; const o = SEG[s] ?? []; for (let y = 0; y < A / P; y++) for (let x = 0; x < L / P; x++) { const on = o[y - 1]?.[x - 1] === '#'; c.fillStyle = on ? '#ffb52e' : '#1d1407'; c.beginPath(); c.arc(k * L + (x + 0.5) * P, (y + 0.5) * P, on ? 2.7 : 2, 0, 7); c.fill() } }
    const m = new THREE.CanvasTexture(t); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 4; const g = mergeGeometries(Array.from({ length: quante }, (_, i) => new THREE.PlaneGeometry(w / quante, h).translate((i + 0.5) * w / quante - w / 2, 0, 0))); this.S = S; this.n = quante; this.uv = g.attributes.uv; this.o = new THREE.Mesh(g.rotateY(PI), new THREE.MeshBasicMaterial({ map: m, toneMapped: false })); this.scritto = ''; this.o.userData.senzaPiede = true
  }
  scrivi(testo) { if (testo === this.scritto) return; this.scritto = testo; const N = this.S.length; for (let i = 0; i < this.n; i++) { const p = i - (this.n - testo.length), k = p < 0 ? N - 1 : Math.max(0, this.S.indexOf(testo[p])); for (let j = 0; j < 4; j++) this.uv.setX(i * 4 + j, (k + (j % 2 ? 0.98 : 0.02)) / N) } this.uv.needsUpdate = true }
}
const SEG = { 0: ['.####.', '##..##', '##..##', '##..##', '##..##', '##..##', '##..##', '##..##', '##..##', '.####.'], 1: ['..##..', '.###..', '####..', '..##..', '..##..', '..##..', '..##..', '..##..', '..##..', '######'], 2: ['.####.', '##..##', '....##', '....##', '...##.', '..##..', '.##...', '##....', '##....', '######'], 3: ['.####.', '##..##', '....##', '....##', '..###.', '....##', '....##', '....##', '##..##', '.####.'], 4: ['...##.', '..###.', '.####.', '.#.##.', '##.##.', '##.##.', '######', '...##.', '...##.', '...##.'], 5: ['######', '##....', '##....', '##....', '#####.', '....##', '....##', '....##', '##..##', '.####.'], 6: ['..###.', '.##...', '##....', '##....', '#####.', '##..##', '##..##', '##..##', '##..##', '.####.'], 7: ['######', '....##', '....##', '...##.', '...##.', '..##..', '..##..', '.##...', '.##...', '.##...'], 8: ['.####.', '##..##', '##..##', '##..##', '.####.', '##..##', '##..##', '##..##', '##..##', '.####.'], 9: ['.####.', '##..##', '##..##', '##..##', '##..##', '.#####', '....##', '....##', '...##.', '.###..'], ',': ['', '', '', '', '', '', '', '..##..', '..##..', '.##...'], '-': ['', '', '', '', '######', '######'], '+': ['', '', '..##..', '..##..', '######', '######', '..##..', '..##..'] }

// ───────── Il colorante sulla neve: granuloso, coi bordi spruzzati, segue il terreno
let _tinta = null
export const tintaNeve = () => {
  if (_tinta) return _tinta
  _tinta = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 })
  _tinta.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 orlo; varying vec2 vOrlo, vSuo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOrlo=orlo; vSuo=(modelMatrix*vec4(position,1.)).xz;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vOrlo, vSuo;
      float hT(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); } float nT(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hT(i),hT(i+vec2(1,0)),f.x),mix(hT(i+vec2(0,1)),hT(i+vec2(1,1)),f.x),f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ float d=length(fwidth(vSuo)); float fine=mix(nT(vSuo*46.)*.55+nT(vSuo*17.)*.45,.5,smoothstep(.02,.09,d)), g=nT(vSuo*3.1)*.6+fine*.7; float b=min(1.-abs(vOrlo.x),1.); float a=smoothstep(0.,.42,b+(g-.62)*.55); diffuseColor.a=a*(.34+.62*g)*vOrlo.y*smoothstep(0.,.3,vOrlo.y-(1.-g)*.45); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9),(1.-a)*.35); if(diffuseColor.a<.015) discard; }`)
  }
  _tinta.customProgramCacheKey = () => 'tintaNeve'; return _tinta
}
const col = new THREE.Color()
/** Una pennellata fra due file di punti [x, z]; forza 0–1. Restituisce una geometria da fondere. */
export function pennellata(suolo, sinistra, destra, colore, forza = 0.9, su = 0.05) {
  const p = [], o = [], c = [], n = [], I = [], K = 4; col.set(colore)
  { const infila = (L) => { const m = (a, b) => [a[0] + (b[0] - a[0]) * 0.3, a[1] + (b[1] - a[1]) * 0.3]; return [L[0], m(L[0], L[1]), ...L.slice(1, -1), m(L.at(-1), L.at(-2)), L.at(-1)] }; if (sinistra.length > 1) { sinistra = infila(sinistra); destra = infila(destra) } } // le due punte, dove lo spruzzo si perde
  sinistra.forEach((a, i) => { const b = destra[i]; for (let k = 0; k <= K; k++) { const t = k / K, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; p.push(x, suolo(x, z) + su, z); o.push(2 * t - 1, forza * (i && i < sinistra.length - 1 ? 1 : 0)); c.push(col.r, col.g, col.b); n.push(0, 1, 0); if (i && k) { const q = p.length / 3 - 1; I.push(q, q - 1, q - K - 2, q, q - K - 2, q - K - 1) } } })
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('orlo', new THREE.Float32BufferAttribute(o, 2)); g.setIndex(I); return g
}
/** Una riga larga `largo` lungo i punti [x, z], infittita ogni mezzo metro perché segua la neve. */
export function riga(suolo, punti, largo, colore, forza) {
  const S = [], D = []; for (let i = 0; i + 1 < punti.length; i++) { const [ax, az] = punti[i], [bx, bz] = punti[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / 0.5)), nx = -(bz - az) / L * largo / 2, nz = (bx - ax) / L * largo / 2; for (let k = i ? 1 : 0; k <= n; k++) { const t = k / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t; S.push([x - nx, z - nz]); D.push([x + nx, z + nz]) } } return pennellata(suolo, S, D, colore, forza)
}
export const dipinto = (pezzi) => { const m = new THREE.Mesh(mergeGeometries(pezzi), tintaNeve()); for (const g of pezzi) g.dispose(); m.renderOrder = 1; m.receiveShadow = true; m.userData.senzaPiede = true; return m }

// ───────── Le composizioni intere, pronte per la scorta (e per il banco di prova)
export function* partenzaIntera(B, { mezzo, nome, discesa }) {
  if (discesa) yield* traliccio(B, { mezzo, colore: '#8e1f1b', testo: `GARA · ${nome}`.toUpperCase(), sotto: 'PARTENZA · START' }); else yield* arcoGonfiabile(B, { mezzo, colore: '#a81f1a', testo: `GARA · ${nome}`.toUpperCase(), lato: 'START', marca: 'toroseduto' }); yield
  const V = [stampaVela('PARTENZA', '#a81f1a', '#1c2b45'), velaMarca('toroseduto')]
  for (const l of [-1, 1]) { bandiera(B, [l * (mezzo + 1.5), -1.4], { alto: 4.6, verso: l, zona: V[0] }); bandiera(B, [l * (mezzo + 1.0), -11], { alto: 3.5, largo: 0.8, verso: l, zona: V[1] }); yield }
  yield* cancelletto(B, 0.4); yield* capanno(B, mezzo + 3.6, 1.2, -0.32, nome)
  for (const l of [-1, 1]) { const px = l * (mezzo + 4.4), y = B.suolo(px, -6); B.con('#b4babf', 'zinco', 0.2).tubo([[px, y - 0.3, -6], [px, y + 2.2, -6]], 0.022, 8); B.cumulo(px, -6, 0.3, 0.07, 0.03); bandierine(B, [px, y + 2.15, -6], [l * (mezzo + 1), B.suolo(l * (mezzo + 1), -11) + 1.9, -11]); yield }
}
export function* arrivoIntero(B, { mezzo, discesa }) {
  if (discesa) yield* traliccio(B, { mezzo, colore: '#1c3f78', testo: 'ARRIVO', sotto: 'ZIEL · FINISH', scacchi: true }); else yield* arcoGonfiabile(B, { mezzo, colore: '#1c3f78', testo: 'ARRIVO · ZIEL', scacchi: true, lato: 'ARRIVO', picchetto: [mezzo + 2.35, 0.75] }); yield
  const V = [stampaVela('ARRIVO', '#1c3f78', '#d9a21c'), velaMarca('scivolino')]
  for (const l of [-1, 1]) { bandiera(B, [l * (mezzo + 1.5), -1.4], { alto: 4.6, verso: l, zona: V[0] }); fotocellula(B, l * (mezzo - 0.75), 0.75, l); yield }
  yield* tabellone(B, -(mezzo + 3.6), 3.2, 0.38); yield* podio(B, mezzo + 4.4, 9.5, -1.15)
  const m = mezzo; yield* materassi(B, [[-m - 1.2, 4.6], [-m - 2.6, 9], [-m - 2.4, 16]], undefined, 1); yield* materassi(B, [[m + 1.6, 1.5], [m + 2.6, 4.2], [m + 2.5, 6.6]], undefined, -1) // il picchetto di destra sta a monte dei cuscini: il tirante non li attraversa
  yield* transenne(B, [[-m - 2.2, 17.4], [-m + 0.2, 23], [-m + 4, 25.5]]); yield* transenne(B, [[m + 2.6, 13.5], [m + 1.4, 20], [m - 2, 25]])
}
/** Per il banco di prova: nome → composizione. */
export function* provaArco(B, quale = 0) { if (quale === 3) yield* traliccio(B, { mezzo: 5, scacchi: true }); else if (quale === 1) yield* arrivoIntero(B, { mezzo: 5 }); else if (quale === 2) yield* arrivoIntero(B, { mezzo: 5, discesa: true }); else yield* partenzaIntera(B, { mezzo: 5, nome: 'Enzian I' }) }
