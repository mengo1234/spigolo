// Le cose che si lanciano, costruite al banco di pista invece che prese da un file: granata di ghisa con la leva di sicurezza, bomba di neve legata con le cinghie, batteria di botti incartata.
// Si lavora in decimetri (così la trama delle sostanze resta fine su cose grandi come un pugno) e alla fine tutto torna in metri. Origine nel pugno, y in su.
import * as THREE from 'three'
import { Banco, caso, targa } from './banco.js'
import { sostanza, tipografia } from './sostanze.js'
import { rovinata } from './superfici-armi.js'

const PI = Math.PI, PI2 = PI * 2, T = (k, w, h, f) => tipografia().zona(k, w, h, f), F = (n, p = 800) => `${p} ${n}px system-ui, "Segoe UI", sans-serif`
/** Un nastro con il suo spessore lungo una curva: p(t) → [punto, fuori, di traverso]; largo(t), spesso. */
function nastro(B, p, largo, spesso, passi, { metri = 1, chiuso = false } = {}) {
  const S = [[-1, -0.6], [-0.93, 1], [-0.5, 1.12], [0, 1.15], [0.5, 1.12], [0.93, 1], [1, -0.6], [0.9, -1], [-0.9, -1]]
  return B.griglia(S.length, passi, (u, v) => { const [q, n, w] = p(v), [a, b] = S[Math.round(u * S.length) % S.length], l = largo(v) / 2 * a, h = spesso / 2 * (b + 1); return [0, 1, 2].map((i) => q[i] + w[i] * l + n[i] * h) }, { giro: true, metri: [largo(0.5) * 2, metri], rovescia: true })
}
const lisca = (P) => { const c = new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p))); return (t) => c.getPoint(t).toArray() }

/** La granata: ghisa a tasselli verniciata e scrostata, collo filettato, spoletta fusa, leva di lamiera piegata che scende sul fianco, spina con l'anello spaccato. */
export function granata(B, parte = 'corpo') {
  if (parte === 'corpo') {
  const R = 0.335, H = 0.43, fila = 5, colonne = 8
  B.con('#5c6a40', 'vernice', 0.05).griglia(96, 60, (u, v) => {
    const a = u * PI2, t = v * PI, y = -Math.cos(t) * H, r0 = R * Math.sin(t) ** 0.78 * (1 - 0.05 * (y / H)), k = Math.min(1, Math.max(0, (0.93 - Math.abs(y / H)) * 7)), g = (x, l) => { const d = Math.abs(((x % 1) + 1) % 1 - 0.5) * 2; return Math.min(1, Math.max(0, (1 - d) / l)) }, s = (x) => x * x * (3 - 2 * x)
    const fu = s(g(u * colonne, 0.30)), fv = s(g((y / H * 0.93 + 1) / 2 * fila, 0.26)), tass = Math.min(fu, fv), pieno = 0.036 * (tass - 1) * k + 0.008 * tass * k * Math.sin(Math.min(1, fu) * 1.57), ruga = 0.0016 * Math.sin(a * 31 + y * 60) * Math.sin(y * 90 - a * 17)
    return [Math.cos(a) * (r0 + pieno + ruga), y, Math.sin(a) * (r0 + pieno + ruga)]
  }, { giro: true, rovescia: true, metri: [2.1, 1.0] })
  B.con('#d9a21c', 'vernice', 0.05).tornio([[0.150, 0.395], [0.176, 0.398], [0.180, 0.412], [0.176, 0.432], [0.150, 0.436]], 32)
  // il collo con tre giri di filetto e la spoletta
  B.con('#8f979c', 'zinco'); const giri = []; for (let i = 0; i < 4; i++) giri.push([0.118, 0.436 + i * 0.012], [0.127, 0.441 + i * 0.012]); B.tornio([...giri, [0.118, 0.486]], 26)
  B.con('#a9afb2', 'alluminio').tornio([[0.10, 0.478], [0.142, 0.482], [0.148, 0.492], [0.148, 0.530], [0.142, 0.540], [0.118, 0.548], [0.108, 0.60], [0.098, 0.628], [0.08, 0.636], [0, 0.638]], 28)
  for (let i = 0; i < 6; i++) { const g = i / 6 * PI2 + 0.2; B.qui([Math.cos(g) * 0.148, 0.511, Math.sin(g) * 0.148], [0, -g, 0], () => B.scatola([0.012, 0.030, 0.045], [0, 0, 0], null, 0.004)) }
  for (const s of [-1, 1]) B.scatola([0.20, 0.075, 0.026], [0.02, 0.632, s * 0.066], null, 0.010) // le due guance che tengono la leva
  }
  if (parte === 'leva') {
  // la leva: lamiera stampata, nervatura in mezzo, che segue la pancia e si arriccia in fondo
  const P = lisca([[0.105, 0.640, 0], [0.02, 0.690, 0], [-0.10, 0.683, 0], [-0.205, 0.628, 0], [-0.290, 0.500, 0], [-0.362, 0.300, 0], [-0.398, 0.100, 0], [-0.400, -0.080, 0], [-0.392, -0.170, 0], [-0.420, -0.225, 0]])
  B.con('#6b7a4c', 'vernice'); nastro(B, (t) => { const q = P(t), a = P(Math.max(0, t - 0.01)), b = P(Math.min(1, t + 0.01)), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [q, [dy / l, -dx / l, 0], [0, 0, 1]] }, (t) => 0.105 + 0.055 * Math.sin(Math.min(1, t * 1.6) * PI / 2) - 0.05 * Math.max(0, t - 0.85) / 0.15, 0.016, 44, { metri: 1.2 })
  B.tubo(Array.from({ length: 16 }, (_, i) => { const t = 0.30 + i / 15 * 0.58, q = P(t), a = P(t - 0.01), b = P(t + 0.01), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [q[0] + (b[1] - a[1]) / l * -0.012, q[1] + (b[0] - a[0]) / l * 0.012, 0] }), (t) => 0.013 * Math.sin(Math.max(0.05, Math.min(0.95, t)) * PI) ** 0.4, 8)
  }
  if (parte === 'spina') {
  // la spina a coppiglia, il perno e l'anello a due spire
  B.con('#c3c8cc', 'zinco').tubo([[0.055, 0.632, -0.13], [0.055, 0.632, 0.14]], 0.013, 10); for (const s of [-1, 1]) B.curvo([[0.055, 0.632, -0.12], [0.055 + s * 0.014, 0.628, -0.15], [0.055 + s * 0.045, 0.612, -0.172]], 0.007, 6, 3)
  B.tubo([[-0.055, 0.640, -0.098], [-0.055, 0.640, 0.098]], 0.018, 12); B.tornio([[0, 0], [0.026, 0], [0.028, 0.006], [0.02, 0.014], [0, 0.016]], 12, [-0.055, 0.640, 0.094], [PI / 2, 0, 0])
  B.con('#b9bfc4', 'alluminio').curvo([[0.055, 0.632, 0.13], [0.055, 0.640, 0.158], [0.055, 0.625, 0.168], [0.055, 0.613, 0.150]], 0.009, 7, 4)
  B.qui([0.105, 0.500, 0.185], [0.25, 0.35, 0.1], () => B.tubo(Array.from({ length: 65 }, (_, i) => { const g = i / 64 * PI2 * 1.85 + 1.9; return [Math.cos(g) * 0.128, Math.sin(g) * 0.128, (i / 64 - 0.5) * 0.030] }), 0.0095, 8))
  }
  if (parte !== 'corpo') return
  // la scritta a mascherina, consumata
  B.con('#d9a21c', 'liscio'); for (const [y, l] of [[0.052, 0.09], [-0.123, 0.06]]) B.griglia(6, 1, (u, v) => { const a = 1.18 + (u - 0.5) * l * 4, r = 0.3415 - 0.02 * Math.abs(y); return [Math.cos(a) * r, y + (v - 0.5) * 0.022, Math.sin(a) * r] }, { metri: [0.2, 0.04], rovescia: true })
}

/** La bomba di neve: palla pigiata a mano, due cinghie cucite che la strozzano, fibbia, testa col pulsante. */
export function bombaNeve(B) {
  const R = 0.555, assi = [[0, 1, 0], [0.98, 0.06, 0.18]].map((a) => { const l = Math.hypot(...a); return a.map((x) => x / l) }), CINGHIA = 0.17
  const raggio = (d, s = 0) => { // la neve cede sotto la cinghia e si gonfia di fianco
    let k = R; for (const a of assi) { const q = Math.abs(d[0] * a[0] + d[1] * a[1] + d[2] * a[2]) * R, w = CINGHIA / 2; k += -0.030 * Math.exp(-((q / (w * 0.95)) ** 6)) + 0.012 * Math.exp(-(((q - w * 1.5) / 0.07) ** 2)) }
    if (s) return k; const [x, y, z] = d; return k + 0.009 * Math.sin(x * 5 + 1) * Math.sin(y * 4.3 + z * 3.1) + 0.006 * Math.sin(x * 13 + y * 7) * Math.sin(z * 11 - y * 9 + 2) + 0.0035 * Math.sin(x * 31 + z * 23) * Math.sin(y * 29 + x * 11) - 0.014 * Math.max(0, Math.sin(x * 3.1 + z * 2.2 + 0.5) * Math.sin(y * 3.7 + 1)) ** 4
  }
  B.con('#f1f5fb', 'neve').griglia(84, 48, (u, v) => { const a = u * PI2, t = v * PI, d = [Math.cos(a) * Math.sin(t), -Math.cos(t), Math.sin(a) * Math.sin(t)], r = raggio(d); return d.map((x) => x * r) }, { giro: true, rovescia: true, metri: [3.4, 1.7] })
  const cinghia = (n, colore, giu) => {
    const a = new THREE.Vector3(...assi[n]), e = new THREE.Vector3(n ? 0 : 1, n ? 1 : 0, 0).addScaledVector(a, -(n ? a.y : a.x)).normalize(), f = new THREE.Vector3().crossVectors(a, e), su = (g) => e.clone().multiplyScalar(Math.cos(g)).addScaledVector(f, Math.sin(g)), r = (g) => raggio(su(g).toArray(), 1) + giu + 0.003 * Math.sin(g * 5)
    B.con(colore, 'tessuto', 0.12); nastro(B, (t) => { const g = t * PI2, d = su(g); return [d.clone().multiplyScalar(r(g)).toArray(), d.toArray(), a.toArray()] }, () => CINGHIA, 0.022, 72, { metri: 3.4 })
    B.con('#e9e4d2', 'corda'); for (const s of [-1, 1]) for (let i = 0; i < 54; i++) { const g0 = (i + 0.2) / 54 * PI2, g1 = (i + 0.75) / 54 * PI2, q = (g, h) => su(g).multiplyScalar(r(g) + h).addScaledVector(a, s * CINGHIA * 0.40).toArray(); B.tubo([q(g0, 0.020), q((g0 + g1) / 2, 0.0275), q(g1, 0.020)], 0.0045, 4, { tappi: false }) }
    return { su, r, a }
  }
  cinghia(1, '#1b8fa0', -0.004); const O = cinghia(0, '#17798a', 0.012)
  // la fibbia davanti, con la linguetta e la coda della cinghia che avanza
  const g = 1.15, d = O.su(g), giro = Math.atan2(d.x, d.z); B.qui(d.clone().multiplyScalar(O.r(g) + 0.036).toArray(), [0, giro, 0], () => {
    B.con('#b9bfc4', 'zinco', 0.1); const c = targa(0.20, 0.23, 0.04, 4); c.push(c[0]); B.tubo(c.map(([x, y]) => [x, y, 0.004]), 0.0145, 9, { tappi: false }); B.tubo([[-0.10, 0, 0.012], [0.0, 0.002, 0.024], [0.104, 0, 0.020]], 0.0095, 8); B.tubo([[-0.10, -0.10, 0.004], [-0.10, 0.10, 0.004]], 0.012, 8)
    B.con('#17798a', 'tessuto', 0.1).scatola([0.16, 0.15, 0.020], [0.17, -0.004, -0.004], [0, 0.34, 0.03], 0.008); B.con('#2a2d30', 'zinco'); for (const x of [0.15, 0.20]) B.tornio([[0.011, 0], [0.015, 0.002], [0.015, 0.006], [0.010, 0.008]], 10, [x, 0, 0.004 - (x - 0.17) * 0.34], [PI / 2, 0.34, 0])
  })
  for (const s of [0, PI]) { const h = new THREE.Vector3().crossVectors(new THREE.Vector3(...assi[0]), new THREE.Vector3(...assi[1])).normalize().multiplyScalar(Math.cos(s)); B.qui(h.clone().multiplyScalar(R + 0.030).toArray(), [0, Math.atan2(h.x, h.z), 0], () => { B.con('#b9bfc4', 'zinco').tornio([[0, 0.026], [0.018, 0.024], [0.034, 0.012], [0.038, 0]], 16, [0, 0, 0], [PI / 2, 0, 0]) }) }
  // la testa: piattello di gomma, corpo avvitato a tacche, pulsante lucido col riflesso
  B.con('#23262a', 'gomma', 0.2).tornio([[0.10, 0.515], [0.185, 0.525], [0.195, 0.540], [0.185, 0.556], [0.12, 0.562]], 30); B.con('#a9afb2', 'alluminio', 0.1).tornio([[0.12, 0.556], [0.140, 0.560], [0.144, 0.570], [0.144, 0.606], [0.134, 0.618], [0.096, 0.622], [0.090, 0.616]], 30)
  for (let i = 0; i < 14; i++) { const q = i / 14 * PI2; B.qui([Math.cos(q) * 0.143, 0.588, Math.sin(q) * 0.143], [0, -q, 0], () => B.scatola([0.012, 0.034, 0.018], [0, 0, 0], null, 0.004)) }
  B.con('#c4161f', 'vetro').tornio([[0.086, 0.612], [0.086, 0.634], [0.078, 0.650], [0.052, 0.664], [0.022, 0.669], [0, 0.670]], 26)
  B.con('#f1f5fb', 'neve'); for (let i = 0; i < 9; i++) { const q = caso(i, 3) * PI2, r = 0.15 + 0.05 * caso(i, 4), k = 0.012 + 0.014 * caso(i, 5); B.griglia(8, 6, (u, v) => { const a = u * PI2, t = v * PI, w = k * (1 + 0.2 * Math.sin(a * 2 + i)); return [Math.cos(q) * r + Math.cos(a) * Math.sin(t) * w, 0.553 + Math.cos(t) * w * 0.7, Math.sin(q) * r + Math.sin(a) * Math.sin(t) * w] }, { giro: true, metri: [0.1, 0.05] }) }
}

const incarto = (lato) => T(`botti${lato}`, 320, 208, (x) => {
  const g = x.createLinearGradient(0, 0, 0, 208); g.addColorStop(0, '#12204a'); g.addColorStop(0.62, '#4a1f63'); g.addColorStop(1, '#b3201f'); x.fillStyle = g; x.fillRect(0, 0, 320, 208)
  const c = (i, k) => caso(i + lato * 31, k), raggi = (cx, cy, r, n, col) => { x.strokeStyle = col; x.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = i / n * PI2, l = r * (0.72 + 0.28 * c(i, 7)); x.lineWidth = 2.4; x.beginPath(); x.moveTo(cx + Math.cos(a) * r * 0.16, cy + Math.sin(a) * r * 0.16); x.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l + r * 0.06); x.stroke(); x.fillStyle = '#fff3c4'; x.beginPath(); x.arc(cx + Math.cos(a) * l, cy + Math.sin(a) * l + r * 0.06, 2.6, 0, 7); x.fill() } }
  raggi(66, 62, 52, 18, '#ffc02e'); raggi(256, 50, 44, 16, '#5fe0e6'); raggi(164, 34, 28, 12, '#ff6a8c'); for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(255,255,255,${0.3 + 0.6 * c(i, 1)})`; x.fillRect(c(i, 2) * 320, c(i, 3) * 130, 1.6, 1.6) }
  x.fillStyle = '#0c1226'; x.beginPath(); x.moveTo(0, 150); [[40, 112], [70, 132], [118, 92], [158, 128], [196, 104], [240, 138], [282, 110], [320, 134]].forEach((p) => x.lineTo(...p)); x.lineTo(320, 208); x.lineTo(0, 208); x.fill(); x.fillStyle = '#e9eef7'; for (const [a, b] of [[40, 112], [118, 92], [196, 104], [282, 110]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(a - 12, b + 11); x.lineTo(a - 4, b + 8); x.lineTo(a + 2, b + 14); x.lineTo(a + 12, b + 10); x.fill() }
  x.textAlign = 'center'; x.lineJoin = 'round'; x.font = F(lato ? 33 : 40, 900); x.lineWidth = 9; x.strokeStyle = '#3a0c12'; const t = lato ? 'NOVE COLPI' : 'BOTTI MATTI'; x.strokeText(t, 160, 172); x.fillStyle = '#ffd24a'; x.fillText(t, 160, 172); x.font = F(14, 700); x.fillStyle = '#ffffff'; x.fillText(lato ? 'accendi e allontanati · 25 m' : 'fatti in casa a Racines', 160, 194)
  if (lato) { x.fillStyle = '#f3f2ec'; x.fillRect(14, 14, 62, 44); x.fillStyle = '#17181a'; for (let i = 0; i < 24; i++) if (c(i, 5) > 0.4) x.fillRect(19 + i * 2.2, 18, 1.5, 30); x.fillStyle = '#f3f2ec'; x.beginPath(); x.moveTo(292, 14); x.lineTo(312, 50); x.lineTo(272, 50); x.fill(); x.fillStyle = '#c4161f'; x.font = F(26, 900); x.fillText('!', 292, 46) }
  x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 1; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(c(i, 8) * 320, c(i, 9) * 208); x.lineTo(c(i, 8) * 320 + 40 * (c(i, 10) - 0.5), c(i, 9) * 208 + 30 * c(i, 11)); x.stroke() }
})
/** La batteria di botti: scatola incartata con la stampa, nove tubi di cartone avvolto con la carta velina in cima, miccia verde fermata col nastro. */
export function botti(B) {
  const L = 1.5, y0 = -0.44, y1 = 0.52, a = incarto(0), b = incarto(1); B.con('#ffffff', 'pvc').scatola([L, y1 - y0, L], [0, (y0 + y1) / 2, 0], null, 0.03, { davanti: a, dietro: a, destra: b, sinistra: b })
  // la carta che gira sul bordo, un filo mossa, e il piano di cartone ondulato
  for (let k = 0; k < 4; k++) B.qui([0, 0, 0], [0, k * PI / 2, 0], () => { B.con('#1a2450', 'pvc').griglia(28, 6, (u, v) => { const x = (u - 0.5) * (L + 0.008), w = 0.014 * Math.sin(u * 19 + k * 3) + 0.009 * Math.sin(u * 47 + k), h = v * PI; return [x, y1 - 0.02 + (0.085 + w) * Math.sin(h * 0.5 + 0.0) * (v < 0.6 ? 1 : 1 - (v - 0.6) * 0.9), L / 2 + 0.006 - 0.022 * (1 - Math.cos(h)) - 0.006 * Math.sin(u * 23) * v] }, { metri: [L, 0.15] }) })
  B.con('#b98a55', 'liscio').scatola([L - 0.05, 0.03, L - 0.05], [0, y1 + 0.012, 0], null, 0.006)
  const tinte = ['#b3221c', '#e0b021', '#14808f', '#e7e3d6', '#b3221c', '#5a2f8f', '#14808f', '#e0b021', '#b3221c'], velina = ['#e8dcc0', '#d9b1b5', '#bcd8dc']
  for (let i = 0; i < 9; i++) { const x = (i % 3 - 1) * 0.445, z = (Math.floor(i / 3) - 1) * 0.445, h = 0.30 + 0.05 * caso(i, 2), r = 0.200; B.qui([x, y1, z], [0.05 * (caso(i, 3) - 0.5), i, 0.05 * (caso(i, 4) - 0.5)], () => {
    B.con(tinte[i], 'pvc').tornio([[r, 0], [r, h * 0.45], [r, h - 0.05]], 30); B.con('#c9a03a', 'oro').tornio([[r - 0.001, h * 0.5], [r + 0.004, h * 0.5 + 0.004], [r + 0.004, h * 0.5 + 0.034], [r - 0.001, h * 0.5 + 0.038]], 30)
    B.con('#c79a62', 'liscio').tornio([[r, h - 0.052], [r + 0.002, h - 0.012], [r - 0.004, h], [r - 0.026, h + 0.001], [r - 0.032, h - 0.010], [r - 0.032, h - 0.07]], 30) // il cartone vivo in bocca, a strati
    B.con('#8b6538', 'liscio').anello(r - 0.014, 0.0025, [0, h + 0.001, 0], [PI / 2, 0, 0], 30, 4)
    B.con(velina[i % 3], 'tessuto').griglia(28, 6, (u, v) => { const g = u * PI2, q = (r - 0.030) * v, w = 0.5 + 0.5 * Math.sin(g * 11 + i); return [Math.cos(g) * q, h - 0.030 + 0.030 * Math.exp(-((v / 0.20) ** 2)) - 0.018 * Math.exp(-(((v - 0.45) / 0.25) ** 2)) + 0.012 * w * v * (1 - v) * 3, Math.sin(g) * q] }, { giro: true, rovescia: true, metri: [1, 0.2] })
    // la giuntura a spirale del cartone avvolto
    B.con('#1b1d20', 'liscio').tubo(Array.from({ length: 18 }, (_, k) => { const t = k / 17, g = t * PI2 * 0.8; return [Math.cos(g) * (r - 0.0005), 0.01 + (h - 0.07) * t, Math.sin(g) * (r - 0.0005)] }), 0.0028, 4, { tappi: false })
  }) }
  // la miccia: esce fra i tubi, scavalca il bordo, corre sul fianco sotto il nastro e si alza
  B.con('#3f7a35', 'corda').curvo([[0.22, y1 + 0.03, 0.23], [0.42, y1 + 0.36, 0.42], [0.66, y1 + 0.40, 0.60], [0.79, y1 + 0.22, 0.70], [0.785, y1 - 0.10, 0.62], [0.80, y1 - 0.30, 0.48], [0.90, y1 - 0.22, 0.36], [0.97, y1 + 0.10, 0.30], [0.93, y1 + 0.50, 0.33]], 0.017, 8, 7)
  B.con('#e0641c', 'liscio').tubo([[0.945, y1 + 0.38, 0.322], [0.93, y1 + 0.52, 0.331]], 0.027, 12); B.con('#d8cfa8', 'pvc').scatola([0.014, 0.10, 0.20], [0.777, y1 - 0.12, 0.60], [0.25, 0, 0.02], 0.005)
  B.con('#ffcf70', 'rifrangente'); for (let k = 0; k < 7; k++) { const g = k * 0.9; B.tubo([[0.93, y1 + 0.515, 0.331], [0.93 + 0.018 * Math.cos(g), y1 + 0.565, 0.331 + 0.018 * Math.sin(g)]], 0.0045, 4) }
}

/** La fumogena: lattina alta di lamiera ammaccata con le costole, banda grigia a tacche, coperchio coi quattro fori anneriti, spoletta e leva lunga sul fianco. */
export function fumogena(B, parte = 'corpo') {
  const R = 0.315, Y0 = -0.66, Y1 = 0.62, bozza = (a, y) => -0.020 * Math.exp(-(((a - 2.2) / 0.34) ** 2) - ((y - 0.20) / 0.16) ** 2) - 0.014 * Math.exp(-(((a - 4.6) / 0.28) ** 2) - ((y + 0.32) / 0.12) ** 2)
  if (parte === 'corpo') {
    const costa = (y) => [-0.46, -0.05, 0.36].reduce((s, q) => s + 0.013 * Math.exp(-(((y - q) / 0.020) ** 2)), 0), pelle = (da, a, h = 0) => B.griglia(64, Math.max(3, Math.round((a - da) * 46)), (u, v) => { const g = u * PI2, y = da + (a - da) * v, r = R + h + costa(y) + bozza(g, y) + 0.0012 * Math.sin(g * 23 + y * 40); return [Math.cos(g) * r, y, Math.sin(g) * r] }, { giro: true, rovescia: true, metri: [2, a - da] })
    B.con('#5b6470', 'vernice', 0.05); pelle(Y0 + 0.03, 0.05); pelle(0.27, Y1 - 0.03); B.con('#d9dde0', 'vernice', 0.05); pelle(0.05, 0.27)
    B.con('#2b3036', 'liscio'); for (let i = 0; i < 10; i++) { const g = i / 10 * PI2; B.griglia(4, 2, (u, v) => { const a = g + (u - 0.5) * 0.30 + (v - 0.5) * 0.28, y = 0.10 + v * 0.12, r = R + 0.002 + bozza(a, y); return [Math.cos(a) * r, y, Math.sin(a) * r] }, { rovescia: true, metri: [0.1, 0.1] }) } // le tacche oblique: si riconosce anche senza colore
    B.con('#9aa1a6', 'zinco'); B.tornio([[0, Y0 + 0.022], [R - 0.06, Y0 + 0.020], [R - 0.022, Y0], [R + 0.010, Y0 - 0.004], [R + 0.016, Y0 + 0.012], [R + 0.010, Y0 + 0.034], [R - 0.002, Y0 + 0.036]], 48); B.tornio([[R - 0.002, Y1 - 0.036], [R + 0.010, Y1 - 0.034], [R + 0.016, Y1 - 0.012], [R + 0.010, Y1 + 0.004], [R - 0.022, Y1], [R - 0.05, Y1 - 0.030], [0.12, Y1 - 0.028], [0, Y1 - 0.028]], 48)
    for (let i = 0; i < 4; i++) { const g = i * PI / 2 + 0.6, p = [Math.cos(g) * 0.195, Y1 - 0.027, Math.sin(g) * 0.195]; B.con('#3a3229', 'liscio').tornio([[0.066, 0], [0.050, 0.0012], [0.034, 0.0014]], 18, p); B.con('#070708', 'liscio').tornio([[0.036, 0.0016], [0, 0.0017]], 16, p); B.con('#8a8f93', 'zinco').tornio([[0.036, 0], [0.038, 0.006], [0.043, 0.006], [0.045, 0]], 18, p) } // i fori, con la fuliggine attorno
    B.con('#a9afb2', 'alluminio').tornio([[0.10, Y1 - 0.03], [0.118, Y1 - 0.02], [0.118, Y1 + 0.05], [0.108, Y1 + 0.062], [0.10, Y1 + 0.13], [0.084, Y1 + 0.146], [0, Y1 + 0.148]], 26); for (let i = 0; i < 6; i++) { const g = i / 6 * PI2; B.qui([Math.cos(g) * 0.118, Y1 + 0.016, Math.sin(g) * 0.118], [0, -g, 0], () => B.scatola([0.010, 0.044, 0.040], [0, 0, 0], null, 0.004)) }
    for (const s of [-1, 1]) B.scatola([0.19, 0.070, 0.024], [0.0, Y1 + 0.142, s * 0.062], null, 0.010)
  }
  if (parte === 'leva') { const P = lisca([[0.10, Y1 + 0.150, 0], [0.0, Y1 + 0.196, 0], [-0.12, Y1 + 0.190, 0], [-0.24, Y1 + 0.140, 0], [-0.335, Y1 + 0.030, 0], [-0.358, Y1 - 0.14, 0], [-0.360, Y1 - 0.50, 0], [-0.358, Y1 - 0.74, 0], [-0.392, Y1 - 0.82, 0]]); B.con('#c9ced2', 'zinco'); nastro(B, (t) => { const q = P(t), a = P(Math.max(0, t - 0.01)), b = P(Math.min(1, t + 0.01)), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [q, [dy / l, -dx / l, 0], [0, 0, 1]] }, (t) => 0.10 + 0.05 * Math.min(1, t * 3), 0.013, 46, { metri: 1.4 }) }
  if (parte === 'spina') { const y = Y1 + 0.142; B.con('#c3c8cc', 'zinco').tubo([[0.05, y, -0.12], [0.05, y, 0.13]], 0.012, 10); B.con('#d8b43a', 'vernice'); B.qui([0.09, y - 0.12, 0.17], [0.25, 0.35, 0.1], () => B.tubo(Array.from({ length: 65 }, (_, i) => { const g = i / 64 * PI2 * 1.85 + 1.9; return [Math.cos(g) * 0.125, Math.sin(g) * 0.125, (i / 64 - 0.5) * 0.030] }), 0.0095, 8)) }
}

/** L'accecante: gabbia di acciaio con otto stecche attorno al cilindro del lampo, due teste esagonali che non la fanno rotolare via, spoletta corta. */
export function accecante(B, parte = 'corpo') {
  const R = 0.235, Y0 = -0.62, Y1 = 0.56
  if (parte === 'corpo') {
    B.con('#e9ecee', 'vernice', 0.05).tornio([[0, Y0 + 0.16], [R - 0.055, Y0 + 0.16], [R - 0.045, Y0 + 0.175], [R - 0.045, -0.12]], 40); B.con('#2f6fb5', 'vernice', 0.05).tornio([[R - 0.045, -0.12], [R - 0.045, 0.06]], 40); B.con('#e9ecee', 'vernice', 0.05).tornio([[R - 0.045, 0.06], [R - 0.045, Y1 - 0.175], [R - 0.055, Y1 - 0.16], [0, Y1 - 0.16]], 40)
    B.con('#3d4248', 'zinco')
    for (let i = 0; i < 8; i++) { const g = i / 8 * PI2; B.qui([Math.cos(g) * R, (Y0 + Y1) / 2, Math.sin(g) * R], [0, -g, 0], () => B.scatola([0.034, Y1 - Y0 - 0.24, 0.062], [0, 0, 0], null, 0.010)) }
    for (const y of [-0.30, 0.24]) B.tornio([[R - 0.018, y - 0.026], [R + 0.018, y - 0.026], [R + 0.024, y - 0.018], [R + 0.024, y + 0.018], [R + 0.018, y + 0.026], [R - 0.018, y + 0.026], [R - 0.018, y - 0.026]], 48)
    const esa = (y0, y1) => { const S = [[y0, 0.90], [y0 + 0.018, 1], [y1 - 0.018, 1], [y1, 0.90]], P = (g) => { const a = ((g + PI / 6) % (PI / 3)) - PI / 6; return 0.300 * Math.cos(PI / 6) / Math.cos(a) }; B.griglia(72, 5, (u, v) => { const j = Math.round(v * 5), g = u * PI2, [y, k] = j === 0 ? [y0, 0] : j === 5 ? [y1, 0] : S[j - 1], r = Math.min(P(g), 0.288) * k; return [Math.cos(g) * r, y, Math.sin(g) * r] }, { giro: true, rovescia: true, metri: [1.8, 0.3] }) }
    esa(Y0, Y0 + 0.16); esa(Y1 - 0.16, Y1)
    B.con('#17191c', 'liscio'); for (let i = 0; i < 6; i++) { const g = i * PI / 3 + PI / 6; B.qui([Math.cos(g) * 0.2605, Y0 + 0.08, Math.sin(g) * 0.2605], [0, -g, -PI / 2], () => B.tornio([[0.032, 0], [0.028, 0.0012], [0, 0.0014]], 16)) }
    B.con('#a9afb2', 'alluminio').tornio([[0.10, Y1 - 0.002], [0.112, Y1 + 0.010], [0.112, Y1 + 0.070], [0.100, Y1 + 0.082], [0.094, Y1 + 0.140], [0.080, Y1 + 0.152], [0, Y1 + 0.154]], 26); for (const s of [-1, 1]) B.scatola([0.18, 0.066, 0.022], [0, Y1 + 0.146, s * 0.058], null, 0.009)
  }
  if (parte === 'leva') { const P = lisca([[0.09, Y1 + 0.152, 0], [0.0, Y1 + 0.196, 0], [-0.13, Y1 + 0.186, 0], [-0.25, Y1 + 0.120, 0], [-0.318, Y1 + 0.0, 0], [-0.330, Y1 - 0.18, 0], [-0.330, Y1 - 0.52, 0], [-0.362, Y1 - 0.60, 0]]); B.con('#2f6fb5', 'vernice'); nastro(B, (t) => { const q = P(t), a = P(Math.max(0, t - 0.01)), b = P(Math.min(1, t + 0.01)), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [q, [dy / l, -dx / l, 0], [0, 0, 1]] }, (t) => 0.10 + 0.04 * Math.min(1, t * 3), 0.013, 40, { metri: 1.2 }) }
  if (parte === 'spina') { const y = Y1 + 0.146; B.con('#c3c8cc', 'zinco').tubo([[0.05, y, -0.115], [0.05, y, 0.125]], 0.012, 10); B.qui([0.09, y - 0.12, 0.165], [0.25, 0.35, 0.1], () => B.tubo(Array.from({ length: 4 }, (_, i) => { const g = i * PI2 / 3 + 1.57; return [Math.cos(g) * 0.150, Math.sin(g) * 0.150, 0] }), 0.012, 8)) } // l'anello è un triangolo: si sente col guanto
}

/** L'incendiaria: fiasca panciuta di lamiera sottile con la saldatura a vista, collo stretto, tappo a sfregamento, laccio di cuoio e la fiamma stampigliata a mano. */
export function incendiaria(B, parte = 'corpo') {
  if (parte === 'corpo') {
    const pancia = [[-0.56, 0.0], [-0.56, 0.17], [-0.535, 0.205], [-0.46, 0.262], [-0.33, 0.322], [-0.17, 0.352], [0.0, 0.340], [0.13, 0.292], [0.24, 0.222], [0.33, 0.158], [0.41, 0.122], [0.50, 0.112]], n = pancia.length - 1
    B.con('#a3301b', 'vernice', 0.05).griglia(72, 40, (u, v) => { const g = u * PI2, i = Math.min(n - 1, Math.floor(v * n)), k = v * n - i, y = pancia[i][0] + (pancia[i + 1][0] - pancia[i][0]) * k, r = pancia[i][1] + (pancia[i + 1][1] - pancia[i][1]) * k, m = 0.0045 * Math.sin(g * 7 + y * 21) * Math.sin(y * 33 + g * 3) - 0.020 * Math.exp(-(((g - 4.1) / 0.30) ** 2) - ((y + 0.22) / 0.11) ** 2); return [Math.cos(g) * (r + m * Math.min(1, r * 5)), y, Math.sin(g) * (r + m * Math.min(1, r * 5))] }, { giro: true, rovescia: true, metri: [2.1, 1.3] })
    B.con('#8d9296', 'zinco'); B.tubo(Array.from({ length: 73 }, (_, i) => { const g = i / 72 * PI2, r = 0.3525 + 0.0025 * Math.sin(g * 41); return [Math.cos(g) * r, -0.150 + 0.003 * Math.sin(g * 53), Math.sin(g) * r] }), 0.0095, 7, { tappi: false }) // il cordone della saldatura
    B.con('#1d2023', 'gomma', 0.1).tornio([[0.10, 0.46], [0.140, 0.47], [0.146, 0.485], [0.146, 0.60], [0.138, 0.615], [0.10, 0.622], [0, 0.624]], 30); for (let i = 0; i < 16; i++) { const g = i / 16 * PI2; B.qui([Math.cos(g) * 0.146, 0.542, Math.sin(g) * 0.146], [0, -g, 0], () => B.scatola([0.012, 0.100, 0.022], [0, 0, 0], null, 0.005)) }
    B.con('#6d5136', 'liscio').tornio([[0.0, 0.626], [0.085, 0.628], [0.090, 0.634], [0.085, 0.642], [0, 0.644]], 24) // la pasta che si accende sfregando
    const q = (x, y) => { const g = 1.2 + x * 2.6, r = 0.3545 - 1.05 * y * y; return [Math.cos(g) * r, y - 0.02, Math.sin(g) * r] }; B.con('#f0e6d2', 'liscio'); for (const [x0, h, w] of [[-0.055, 0.12, 0.030], [0, 0.20, 0.040], [0.055, 0.13, 0.030]]) B.griglia(6, 8, (u, v) => { const l = w * Math.sin(PI * Math.min(1, v * 0.86 + 0.14)) * (1 - v * 0.3); return q(x0 + (u - 0.5) * 2 * l + 0.012 * Math.sin(v * 5), -0.09 + v * h) }, { rovescia: true, metri: [0.05, 0.1] })
  }
  if (parte === 'spina') { B.con('#5b3a22', 'tessuto', 0.05); nastro(B, (t) => { const a = t * PI * 1.15 - 0.25; return [[0.165 + 0.17 * Math.cos(a) * 0.6, 0.50 + 0.17 * Math.sin(a), 0.02 * Math.sin(a * 2)], [Math.cos(a), Math.sin(a), 0], [0, 0, 1]] }, () => 0.07, 0.014, 26, { metri: 0.6 }) }
}
/** L'appiccicosa: disco basso di gomma con sette ventose di gel sotto, cupola con la ghiera a tacche e tre spie, linguetta che scopre la colla. */
export function appiccicosa(B, parte = 'corpo') {
  if (parte === 'corpo') {
    B.con('#24282c', 'gomma', 0.15).tornio([[0, -0.115], [0.36, -0.115], [0.400, -0.095], [0.415, -0.050], [0.405, 0.000], [0.370, 0.030], [0.30, 0.040]], 56)
    for (let i = 0; i < 7; i++) { const g = i * PI2 / 6, r = i === 6 ? 0 : 0.245, p = [Math.cos(g) * r, -0.115, Math.sin(g) * r]; B.con('#8fc43a', 'vetro').griglia(18, 7, (u, v) => { const a = u * PI2, t = v * PI / 2, k = 0.088 + 0.007 * Math.sin(a * 3 + i * 2); return [p[0] + Math.cos(a) * k * Math.cos(t), p[1] - 0.060 * Math.sin(t), p[2] + Math.sin(a) * k * Math.cos(t)] }, { giro: true, metri: [0.5, 0.15] }) }
    B.con('#e8902a', 'vernice', 0.05).tornio([[0.31, 0.030], [0.315, 0.075], [0.300, 0.110], [0.245, 0.150], [0.16, 0.170], [0, 0.176]], 56); B.con('#3d4248', 'zinco').tornio([[0.312, 0.034], [0.345, 0.040], [0.350, 0.052], [0.350, 0.070], [0.340, 0.080], [0.314, 0.082]], 56)
    for (let i = 0; i < 24; i++) { const g = i / 24 * PI2; B.qui([Math.cos(g) * 0.350, 0.061, Math.sin(g) * 0.350], [0, -g, 0], () => B.scatola([0.012, 0.026, 0.040], [0, 0, 0], null, 0.004)) }
    for (let i = 0; i < 3; i++) { const g = i * PI2 / 3 + 0.5, p = [Math.cos(g) * 0.185, 0.160, Math.sin(g) * 0.185]; B.con('#17191c', 'liscio').tornio([[0.046, -0.006], [0.046, 0.012], [0.034, 0.016], [0.032, 0.006]], 18, p); B.con('#5c1210', 'vetro').tornio([[0.032, 0.006], [0.028, 0.018], [0.016, 0.026], [0, 0.029]], 16, p) }
    B.con('#a9afb2', 'alluminio').tornio([[0.075, 0.170], [0.078, 0.186], [0.066, 0.194], [0, 0.196]], 6)
  }
  if (parte === 'spina') { B.con('#dfe3e6', 'pvc').griglia(20, 12, (u, v) => { const x = (u - 0.5) * 0.74, z = (v - 0.5) * 0.74, r = Math.hypot(x, z), k = r > 0.37 ? 0.37 / r : 1; return [x * k, -0.182 - 0.05 * Math.max(0, x * k - 0.1) ** 2 * 6, z * k] }, { metri: [0.7, 0.7] }); B.con('#e8902a', 'pvc').scatola([0.20, 0.008, 0.12], [0.44, -0.205, 0], [0, 0, -0.2], 0.003) }
}

/** La granata di vernice: palla morbida a otto spicchi, piena da far tendere la gomma, col fondo schiacciato, il collare bianco, il tappo a strappo e le colature di chi l'ha riempita. */
export function granataVernice(B, parte = 'corpo') {
  if (parte === 'corpo') {
    const R = (g, f) => 0.355 * (1 - 0.055 * Math.abs(Math.cos(g * 4)) ** 7 * Math.sin(f) ** 0.7) * (1 + 0.012 * Math.sin(g * 3 + 1) * Math.sin(f * 2)), P = (g, f, su = 0) => { const r = R(g, f) + su; return [Math.cos(g) * Math.sin(f) * r, Math.max(-0.318 - su, -Math.cos(f) * r * 0.96), Math.sin(g) * Math.sin(f) * r] }
    B.con('#e0246c', 'vetro').griglia(112, 44, (u, v) => P(u * PI2, v * PI * 0.93), { giro: true, rovescia: true, metri: [2.2, 1.1] })
    B.con('#f1eee6', 'pvc', 0.05).tornio([[0.070, 0.315], [0.150, 0.318], [0.158, 0.328], [0.158, 0.352], [0.148, 0.362], [0.118, 0.366], [0.112, 0.376], [0.112, 0.440], [0.102, 0.452], [0, 0.454]], 40); for (let i = 0; i < 20; i++) { const g = i / 20 * PI2; B.qui([Math.cos(g) * 0.112, 0.408, Math.sin(g) * 0.112], [0, -g, 0], () => B.scatola([0.010, 0.052, 0.016], [0, 0, 0], null, 0.004)) }
    B.con('#ff4f8e', 'liscio'); for (const [g0, l, w] of [[0.6, 0.42, 0.030], [1.25, 0.24, 0.022], [3.7, 0.55, 0.034], [4.2, 0.30, 0.020]]) B.griglia(10, 22, (u, v) => { const t = v, gocciola = t > 0.82 ? 1 + 0.55 * Math.sin((t - 0.82) / 0.18 * PI) : 1, chiude = Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.88) / 0.12) ** 2)), a = (u - 0.5) * 2, larga = w * (0.75 + 0.2 * Math.sin(t * 9 + g0)) * gocciola * chiude; return P(g0 + a * larga / 0.3 + 0.05 * Math.sin(t * 4 + g0), PI * (0.86 - l * t), 0.0008 + 0.011 * Math.sqrt(Math.max(0, 1 - a * a)) * gocciola * chiude) }, { metri: [0.1, 0.5] })
  }
  if (parte === 'spina') { B.con('#f1c21b', 'pvc', 0.05); nastro(B, (t) => { const a = -0.5 + t * PI * 1.25; return [[0.13 + 0.115 * Math.cos(a), 0.455 + 0.105 * Math.sin(a), 0], [Math.cos(a), Math.sin(a), 0], [0, 0, 1]] }, () => 0.075, 0.016, 28, { metri: 0.5 }) }
}

/** nome: [come si costruisce, raggio in metri, pezzi che si muovono, cerniera della leva in metri] */
export const FATTE = { granata: [granata, 0.036, ['leva', 'spina'], [-0.0055, 0.064, 0]], fumogena: [fumogena, 0.032, ['leva', 'spina'], [-0.002, 0.0764, 0]], accecante: [accecante, 0.027, ['leva', 'spina'], [-0.002, 0.0706, 0]], incendiaria: [incendiaria, 0.034, ['spina']], appiccicosa: [appiccicosa, 0.018, ['spina']], granataVernice: [granataVernice, 0.034, ['spina']], granataNeve: [bombaNeve, 0.058], botti: [botti, 0.075] }
const pronte = new Map(); let vissuta = null
/** La geometria in metri, costruita una volta sola. */
function maglia(id, parte) { const k = `${id}/${parte}`; if (!pronte.has(k)) { const c = parte === 'leva' ? FATTE[id][3] : [0, 0, 0], B = new Banco(2); B.qui([-c[0], -c[1], -c[2]], [], () => FATTE[id][0](B, parte), 0.1); pronte.set(k, B.forma()) } const o = new THREE.Mesh(pronte.get(k), id === 'granataNeve' || id === 'botti' ? sostanza() : (vissuta ??= rovinata(sostanza()))); o.castShadow = o.receiveShadow = true; o.name = parte === 'corpo' ? id : parte; o.userData.condivisa = true; return o }
export function fatta(id) { return maglia(id, 'corpo') }
/** I pezzi che si muovono: { leva, spina }, ognuno già al suo posto. La leva gira sulla sua cerniera. */
export function mobili(id) { return Object.fromEntries((FATTE[id][2] ?? []).map((p) => { const o = maglia(id, p); if (p === 'leva') o.position.set(...FATTE[id][3]); return [p, o] })) }
