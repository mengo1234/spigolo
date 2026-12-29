// L'attrezzatura attorno alle piste: motoslitta e akja del soccorso in cima agli impianti, rastrelliere, cestini e slittini ai rifugi e a valle,
// panchine dove si vede lontano, webcam. Ogni cosa sta in piano, fuori pista, e chi ci va addosso si ferma. I modelli sono in src/macchine.js.
import { akja, cestino, motoslitta, panchina, rastrelliera, slittino, webcam } from './macchine.js'
import { slitta } from './slitte.js'
import { orme } from './orme-mezzi.js'
import { scorta } from './scorta.js'

const PI = Math.PI
/** Sul torrente, o tanto vicino da finirci dentro? */
export function sulTorrente(mondo, x, z, r = 3) { const P = mondo.paesaggio; if (!P?.greti) return false; const G = P.greti(), i = Math.floor(z / 80), j = Math.floor(x / 80); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const [tx, tz, w] of G.get((i + a) * 4096 + j + b) ?? []) if (Math.hypot(tx - x, tz - z) < w + r) return true; return false }
export function arredaPista({ mondo, altezza: h, libero }) {
  const S = scorta(mondo.scena), tutti = [], posti = {}, M = mondo.piste, e = 0.9
  const serie = {
    motoslitta: S.modello('motoslitta', motoslitta, { tipo: 'macchine', quanti: [2, 5, 14] }), ...Object.fromEntries([['sportiva', 0], ['montagna', 0], ['sportiva', 1], ['montagna', 1]].map(([t, v]) => [t + v, S.modello('slitta-' + t + v, (B) => slitta(B, t, v), { tipo: 'macchine', quanti: [2, 4, 10] })])), akja: S.modello('akja', akja, { quanti: [2, 5, 14] }), slittino: S.modello('slittino', slittino, { quanti: [6, 16, 40] }),
    rastrelliera: S.modello('rastrelliera', rastrelliera, { quanti: [3, 10, 30] }), cestino: S.modello('cestino', cestino, { quanti: [4, 14, 40] }), panchina: S.modello('panchina', panchina, { quanti: [4, 12, 30] }), webcam: S.modello('webcam', webcam, { quanti: [2, 5, 14] }),
  }
  const pend = (x, z) => [(h(x + e, z) - h(x - e, z)) / (2 * e), (h(x, z + e) - h(x, z - e)) / (2 * e)]
  const lago = (x, z) => mondo.paesaggio?.centro && Math.hypot(x - mondo.paesaggio.centro[0], z - mondo.paesaggio.centro[1]) < 150 && mondo.paesaggio.riva(x, z) < 6
  const buono = (x, z, { r = 1.6, ripido = 0.2, fuori = 1.5, vicino = 2.4 } = {}) => libero(x, z) && M.vicina(x, z).margine < -fuori && !lago(x, z) && !sulTorrente(mondo, x, z, r + 0.8) && mondo.coperto(x, z) < 0.2 && !mondo.paese?.occupato(x, z) && Math.hypot(...pend(x, z)) < ripido
    && [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => !mondo.urto(x + a, z + b)) && tutti.every((q) => Math.hypot(q.x - x, q.z - z) > vicino)
  /** piedi: ostacoli [di fianco, in avanti, raggio] nelle coordinate dell'oggetto. Le cose basse si stendono sul pendio, i pali stanno dritti. */
  const metti = (tipo, x, z, giro, piedi, { steso = true, giu = 0.02 } = {}) => {
    const [gx, gz] = pend(x, z), g = Math.hypot(gx, gz), es = serie[tipo].metti({ x, z, y: h(x, z) - giu, giro, ...(steso ? { storto: Math.atan(g), verso: Math.atan2(gx, -gz) } : { gx, gz }) })
    const c = Math.cos(giro), s = Math.sin(giro); es.ost = piedi.map(([a, b, r]) => Object.assign(S.ostacolo(x + a * c + b * s, z - a * s + b * c, r), { e: es })); const q = { tipo, x, z, giro, es, da: [Math.sin(giro + 0.5), Math.cos(giro + 0.5)] }; tutti.push(q); (posti[tipo] ??= []).push(q); return q
  }
  const cerca = (cx, cz, r0, r1, a0, opz) => { for (let r = r0; r <= r1; r += 2.5) for (let k = 0; k < 14; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.42, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; if (buono(x, z, opz)) return { x, z, a } } return null }

  /** La neve com'è disegnata: a triangoli di 1,25 m (aperto.js, tassello fine), più alta di quella calcolata dove il terreno è a conca. Delle due diagonali vale la più alta. */
  const disegnata = (x, z) => { const [x0, z0] = mondo.min ?? [0, 0], p = 1.25, i = Math.floor((x - x0) / p), j = Math.floor((z - z0) / p), u = (x - x0) / p - i, v = (z - z0) / p - j, H = (a, b) => h(x0 + (i + a) * p, z0 + (j + b) * p), a = H(0, 0), b = H(1, 0), c = H(0, 1), d = H(1, 1)
    return Math.max(h(x, z), u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v), u > v ? a + (b - a) * u + (d - b) * v : a + (c - a) * v + (d - c) * u) }
  /** La motoslitta del soccorso posa sui pattini: si alza finché la suola (a 24 mm dalla base) affonda al massimo un centimetro. */
  const suiPattini = (es) => { const [gx, gz] = pend(es.x, es.z), c = Math.cos(es.giro), s = Math.sin(es.giro); let su = 0; for (const a of [-0.56, 0.56]) for (const b of [0.35, 0.6, 0.85, 1.1]) { const dx = a * c + b * s, dz = -a * s + b * c; su = Math.max(su, disegnata(es.x + dx, es.z + dz) - es.y - dx * gx - dz * gz - 0.034) } es.y += su; if (es.casa) es.casa[3] = es.y }

  /** Una motoslitta parcheggiata, con la traccia di quando è arrivata. */
  const moto = (tipo, m, g) => { const es = metti(tipo, m.x, m.z, g, [[0, 0.75, 0.75], [0, -0.75, 0.75]]).es; if (tipo === 'motoslitta') suiPattini(es); (mondo.parcheggio ??= []).push({ nome: tipo, x: m.x, z: m.z, giro: g, e: es, spegni: () => { es.acceso = false; for (const o of es.ost) o.r = 0; S.ultimo = null; mondo.urti?.rifai(es.s) } }) /* da qui in poi è di guidare.js */; orme(mondo).arrivo(tipo.startsWith('montagna') ? 1 : 0, m.x, m.z, Math.sin(g), Math.cos(g), { dietro: 0.3, lungo: 70, curva: 0.05 * Math.sin(m.x), buono: (x, z, s) => (s < 5 || !mondo.urto(x, z)) && mondo.coperto(x, z) < 0.2 && !lago(x, z) && !sulTorrente(mondo, x, z, 1) }) }, MOTO = ['sportiva0', 'montagna0', 'montagna1', 'sportiva1']; let nMoto = 0

  // ai rifugi: sci in rastrelliera, il cestino accanto, gli slittini in fila e una panchina
  for (const [i, c] of mondo.case.entries()) {
    const [cx, cz] = c.p, [di, R] = c.rastrelli ?? [0, (c.raggio ?? 12) * 0.8], q = cerca(cx, cz, R, R + 24, c.rot + di, { r: 1.9 }); if (!q) continue
    const g = q.a, L = (d, k = 0) => [q.x + Math.cos(g) * d + Math.sin(g) * k, q.z - Math.sin(g) * d + Math.cos(g) * k]; metti('rastrelliera', q.x, q.z, g, [[-0.8, 0.1, 0.8], [0.8, 0.1, 0.8]])
    for (const d of [3.4, -3.4]) { const [x, z] = L(d); if (buono(x, z, { r: 1.9 })) { metti('rastrelliera', x, z, g + 0.06 * Math.sign(d), [[-0.8, 0.1, 0.8], [0.8, 0.1, 0.8]]); break } }
    for (const d of [-2.3, 2.3, 5.6, -5.6]) { const [x, z] = L(d, 0.3); if (buono(x, z, { r: 0.5, vicino: 1.9 })) { metti('cestino', x, z, g, [[0, 0, 0.5]], { steso: false }); break } }
    if (i % 2 === 1 || i === 0) { const m = cerca(q.x, q.z, 6, 22, g - 1.2, { r: 2.1, ripido: 0.26, vicino: 3.2 }); if (m) { moto(MOTO[nMoto++ % 4], m, g + 0.5); if (nMoto % 2) { const x = m.x + Math.cos(g + 0.5) * 2, z = m.z - Math.sin(g + 0.5) * 2; if (buono(x, z, { r: 1.2, ripido: 0.3, vicino: 1.8 })) moto(MOTO[nMoto++ % 4], { x, z }, g + 0.62) } } }
    if (i % 2 === 0) { const s = cerca(q.x, q.z, 5, 14, g + 1.2, { r: 1.6 }); if (s) for (let k = 0; k < 3; k++) { const x = s.x + Math.cos(g) * (k - 1) * 0.85, z = s.z - Math.sin(g) * (k - 1) * 0.85; metti('slittino', x, z, g + 0.12 * Math.sin(k * 5 + i), [[0, 0, 0.4]]) } }
  }
  // le stazioni: a monte il soccorso con motoslitta e akja e la webcam, a valle rastrelliera e cestino
  for (const [i, imp] of mondo.impianti.entries()) {
    const su = Math.atan2(imp.ux, imp.uz), [mx, mz] = imp.monte, [vx, vz] = imp.valle
    const m = cerca(mx, mz, 26, 54, su, { r: 2.2, ripido: 0.3 }); if (m) { const g = m.a + PI * 0.5; moto(i % 3 === 1 ? 'montagna0' : 'motoslitta', m, g); for (const [d, k] of [[2.3, 0], [-2.3, 0], [2.6, 1.6], [-2.6, 1.6], [0.3, -3.8], [0.3, 3.8]]) { const x = m.x + Math.cos(g) * d + Math.sin(g) * k, z = m.z - Math.sin(g) * d + Math.cos(g) * k; if (buono(x, z, { r: 0.8, ripido: 0.42, vicino: 1.9 })) { metti('akja', x, z, g + 0.1, [[0, 0.6, 0.5], [0, -0.6, 0.5]]); break } } }
    const w = i % 2 ? null : cerca(mx, mz, 24, 50, su + 1.4, { r: 0.6, ripido: 0.4 }); if (w) metti('webcam', w.x, w.z, su, [[0, 0, 0.35]], { steso: false })
    const v = cerca(vx, vz, 25, 48, su + PI + 0.9, { r: 1.9 }); if (v) { metti('rastrelliera', v.x, v.z, v.a, [[-0.8, 0.1, 0.8], [0.8, 0.1, 0.8]]); for (const d of [2.4, -2.4]) { const x = v.x + Math.cos(v.a) * d, z = v.z - Math.sin(v.a) * d; if (buono(x, z, { r: 0.5, vicino: 1.9 })) { metti('cestino', x, z, v.a, [[0, 0, 0.5]], { steso: false }); break } } }
  }
  // le panchine: appena fuori pista, dove davanti il terreno scende e non c'è bosco
  const viste = []; for (const p of mondo.M.piste) for (let i = 1; i + 1 < p.p.length; i += 2) for (const l of [-1, 1]) {
    const [x0, z0] = p.p[i], [bx, bz] = p.p[i + 1], L = Math.hypot(bx - x0, bz - z0) || 1, nx = -(bz - z0) / L * l, nz = (bx - x0) / L * l, m = (p.l?.[i] ?? p.w) / 2 + 3.4, x = x0 + nx * m, z = z0 + nz * m; if (Math.hypot(...pend(x, z)) > 0.26) continue
    const y = h(x, z), a = y - h(x + nx * 45, z + nz * 45), b = y - h(x + nx * 140, z + nz * 140); if (a < 4 || b < 18 || [12, 24, 36].some((d) => mondo.coperto(x + nx * d, z + nz * d) > 0.25)) continue; viste.push([a + b * 0.6, x, z, Math.atan2(nx, nz)])
  }
  viste.sort((a, b) => b[0] - a[0]); for (const [, x, z, g] of viste) { if ((posti.panchina?.length ?? 0) >= 12) break; if ((posti.panchina ?? []).some((q) => Math.hypot(q.x - x, q.z - z) < 260) || !buono(x, z, { r: 1.2, ripido: 0.26 })) continue; metti('panchina', x, z, g, [[-0.5, 0, 0.55], [0.5, 0, 0.55]]) }
  return { tutti, posti }
}
