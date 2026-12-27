// Le finiture delle stazioni: quello che separa una scatola da una cosa costruita. Coltri di neve col bordo tondo che sporge, grondaie e
// ghiaccioli, giunti coi rivetti sui gusci, travi a doppio T con le piastre imbullonate, la cisterna, l'officina dentro le rimesse.
// Tutto passa dal cantiere di stazioni.js: C.add per le masse, C.minuto per quello che esiste solo da vicino.
import * as THREE from 'three'
import { griglia, gomiti, asta, sfoltisci } from './veicoli.js'

const PI = Math.PI, box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cil = (r, h, k = 12, r2 = r) => new THREE.CylinderGeometry(r, r2, h, k)
const sorte = (n) => { const v = Math.sin(n * 91.7 + 2.3) * 43758.5453; return v - Math.floor(v) }
const onda = (a, b, s) => Math.sin(a * 1.7 + s) * Math.cos(b * 1.3 - s * 2.1) * 0.6 + Math.sin(a * 3.9 - s * 1.3 + b * 2.3) * 0.4
/** Un rumore morbido fra −1 e 1: dove la neve si è posata di più e dove il vento l'ha portata via. */
const mosso = (x, y) => { const i = Math.floor(x), j = Math.floor(y), l = (t) => t * t * (3 - 2 * t), u = l(x - i), v = l(y - j), h = (a, b) => sorte(a * 1.31 + b * 57.7); return 2 * ((h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v) - 1 }
const GELO = { k: 'cupola', c: 0xc2d8e6 }, GUARNIZIONE = { k: 'opacoD', c: 0x2a3036 }

/** La neve su un tetto piano o a una falda: gonfia in mezzo, tonda sul bordo, che sporge e ricade a tratti. y è il piano su cui posa. */
export function coltre(C, x, y, z, w, d, sp, { seme = 1, rx = 0, rz = 0, sporge = 0.07 } = {}) {
  const passi = (L) => { const n = Math.max(3, Math.min(22, Math.round(L / 0.55))), r = Math.min(0.42, L * 0.2), p = [0, 0, 0.12, 0.3, 0.6, 1].map((t) => -L / 2 + t * r); for (let k = 1; k < n; k++) p.push(-L / 2 + r + (L - 2 * r) * k / n); for (const t of [1, 0.6, 0.3, 0.12, 0, 0]) p.push(L / 2 - t * r); return [p, r] }
  const [U, ru] = passi(w), [V, rv] = passi(d), nu = U.length - 1, nv = V.length - 1, tondo = (t) => Math.sqrt(1 - (1 - Math.min(1, Math.max(0, t))) ** 2)
  C.add([[griglia(nv, nu, (j, i) => {
    const u = U[i], v = V[j], giu = i === 0 || j === 0 || i === nu || j === nv, k = tondo((w / 2 - Math.abs(u)) / ru) * tondo((d / 2 - Math.abs(v)) / rv), fuori = (sporge * (0.8 + 0.22 * onda(u * 0.8, v * 0.8, seme * 2)) + 0.07 * mosso(u / 0.7 + seme, v / 0.7 + 3)) * (1 - k)
    const eu = Math.sign(u) * (Math.abs(u) > w / 2 - ru ? 1 : 0), ev = Math.sign(v) * (Math.abs(v) > d / 2 - rv ? 1 : 0), dentro = giu ? -0.13 : 0
    return [u + eu * (fuori + dentro), giu ? -0.015 : k < 0.01 ? -0.085 - 0.02 * onda(u, v, seme + 4) : sp * k * (0.95 + 0.13 * onda(u, v, seme) + 0.24 * mosso(u / 1.6 + seme * 3.1, v / 1.4 - seme) + 0.13 * Math.min(1, w / 4) * u / (w / 2)), v + ev * (fuori + dentro)]
  }), x, y, z, rx, 0, rz]], C.neve)
}

/** Ghiaccioli a colonie sotto un bordo, da a → b: uno lungo in mezzo, gli altri che calano ai lati, e lunghi tratti senza. */
export function ghiaccioli(C, a, b, seme = 1, quanti = 0.4) {
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]), p = []
  for (let s = 0.2, k = 0; s < L - 0.2; k++) {
    if (sorte(seme + k * 5.1) > quanti) { s += 0.5 + sorte(seme + k) * 0.6; continue }
    const n = 3 + Math.floor(sorte(seme + k * 2.3) * 5), alto = 0.1 + 0.24 * sorte(seme + k * 3.7)
    for (let i = 0; i < n && s < L - 0.1; i++) { const h = alto * (1 - Math.abs(i / (n - 1) - 0.45) * 1.3) * (0.6 + 0.6 * sorte(seme + k * 7 + i)) + 0.03, t = s / L; p.push([cil(0.006 + h * 0.055, h, 6, 0.0015), a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - h / 2, a[2] + (b[2] - a[2]) * t]); s += 0.045 + 0.05 * sorte(k + i * 3) }
    s += 0.3
  }
  if (p.length) C.add(p, GELO, false, true)
}

/** Una grondaia a mezzo tondo da a → b (stessa quota), con le cicogne, i tappi e il pluviale che scende in b fino a yTerra. dentro = verso il muro [x, z]. */
export function gronda(C, a, b, yTerra, dentro, m = C.pannello2) {
  const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, r = 0.065, [ix, iz] = dentro, giro = Math.atan2(ux, uz), p = [], f = []
  const sez = []; for (let k = 0; k <= 8; k++) sez.push([Math.cos(PI + k * PI / 8) * r, Math.sin(PI + k * PI / 8) * r]); sez.push([r + 0.012, 0.004]); for (let k = 8; k >= 0; k--) sez.push([Math.cos(PI + k * PI / 8) * (r - 0.007), Math.sin(PI + k * PI / 8) * (r - 0.007)])
  p.push([griglia(1, sez.length - 1, (i, j) => { const q = i ? b : a, [s, h] = sez[sez.length - 1 - j]; return [q[0] + uz * s, q[1] + h, q[2] - ux * s] })])
  for (const q of [a, b]) p.push([new THREE.CylinderGeometry(r, r, 0.006, 12, 1, false, 0, PI).rotateZ(PI / 2).rotateY(-PI / 2), q[0], q[1], q[2], 0, giro, 0])
  for (let s = 0.25; s < L; s += 0.85) f.push([box(0.022, 0.012, 0.16), a[0] + ux * s + ix * 0.05, a[1] + 0.012, a[2] + uz * s + iz * 0.05, 0, Math.atan2(ix, iz)])
  const bx = b[0] - ux * 0.18, bz = b[2] - uz * 0.18, mx = bx + ix * 0.27, mz = bz + iz * 0.27
  p.push([gomiti([[bx, b[1] - 0.05, bz], [bx, b[1] - 0.14, bz], [mx, b[1] - 0.42, mz], [mx, yTerra + 0.2, mz], [mx - ix * 0.14, yTerra + 0.1, mz - iz * 0.14]], 0.04, 0.09, 12)])
  for (let y = yTerra + 0.5; y < b[1] - 0.6; y += 1) f.push([cil(0.046, 0.03, 12), mx, y, mz])
  C.minuto(p, m, true); C.minuto(f, C.scuro)
}

/** Un profilo a righe [rientro, quota] fatto passare per una curva: niente spezzate dove la lamiera è tonda. */
export function liscio(righe, n = 3) {
  const c = new THREE.CatmullRomCurve3(righe.map(([a, b]) => new THREE.Vector3(a, b, 0)), false, 'centripetal'), out = []
  for (let k = 0; k < righe.length - 1; k++) for (let i = 0; i < n; i++) { const p = c.getPoint((k + i / n) / (righe.length - 1)); out.push([p.x, p.y]) }
  out.push(righe.at(-1)); return out
}
const SU = new THREE.Vector3(0, 1, 0), verso = new THREE.Vector3(), giro = new THREE.Euler(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4()
/** La testa di un rivetto: sei facce tonde e niente fondo, si vede solo da davanti. */
function bottone(r, h) { const g = new THREE.ConeGeometry(r, h, 6, 1, true), I = [], k = g.index.array, p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < k.length; i += 3) { const [a, b, c] = [k[i], k[i + 1], k[i + 2]], u = (q) => Math.hypot(p.getX(q), p.getZ(q)) < 1e-6; if (+u(a) + +u(b) + +u(c) < 2) I.push(a, b, c) } g.setIndex(I); for (let i = 0; i < n.count; i++) if (p.getY(i) > 0) n.setXYZ(i, 0, 1, 0); return g.translate(0, h / 2, 0) }
/** Il guscio com'è montato: pannelli con la guarnizione nella fuga e i rivetti ai due lati, il profilo di alluminio sul labbro, gli sportelli da ispezione. */
export function montaGuscio(C, K, righe, { ogni = 2.16, scuro = false, sportelli = [] } = {}) {
  const tondo = righe.length > 3 ? liscio(righe) : righe, m = scuro ? { k: 'opacoD', c: 0x0b0d10 } : { k: 'opacoD', c: 0x6d757c }, viti = [], testa = bottone(0.013, 0.007)
  K.costole(tondo, ogni, 0.0065, m, -0.002)
  const passo = tondo.filter((_, k) => k % 2 === 1)
  for (const s of [-1, 1]) for (const q of K.giunti(ogni, s * 0.045)) for (const [i, y] of passo) { const [a, b, c] = K.punto(q, i, y, 0.001), [d, e, f] = K.punto(q, i, y, 0.02); verso.set(d - a, e - b, f - c).normalize(); giro.setFromQuaternion(_q.setFromUnitVectors(SU, verso)); viti.push([testa, a, b, c, giro.x, giro.y, giro.z]) }
  C.minuto(viti, scuro ? C.scuro : C.chiaro)
  K.filo(righe[0][0], righe[0][1], 0.02, scuro ? C.scuro : C.chiaro, 0.005)
  const lato = tondo.filter(([, y]) => y > 3.62 && y < 4.62), telo = [], bordo = [], ferri = []
  const fughe = K.giunti(ogni) // ogni sportello va in mezzo a un pannello, mai a cavallo di una fuga
  for (const [l, zv, w] of sportelli) {
    const suoi = fughe.filter(([x]) => x * l > K.W * 0.98).map((p) => p[1]).sort((a, b) => a - b), i = suoi.findIndex((v, k) => v <= zv && suoi[k + 1] >= zv); if (i < 0) continue; const z = (suoi[i] + suoi[i + 1]) / 2
    const foglio = (a, f) => griglia(4, lato.length - 1, (i, j) => { const v = z + (i / 4 - 0.5) * (w + a) * (l > 0 ? -1 : 1), y = lato[j]; return K.punto([l * K.W, v], y[0], y[1] + (j === 0 ? -a / 2 : j === lato.length - 1 ? a / 2 : 0), f) })
    bordo.push([foglio(0.035, 0.006)]); telo.push([foglio(0, 0.013)])
    for (const t of [-0.32, 0.32]) { const a = lato[1], c = lato.at(-2); ferri.push([box(0.035, 0.05, 0.09), ...K.punto([l * K.W, z + t * w], a[0], a[1], 0.02)], [box(0.03, 0.07, 0.05), ...K.punto([l * K.W, z + t * w], c[0], c[1], 0.02)]) }
  }
  if (telo.length) { C.minuto(bordo, m); C.minuto(telo, scuro ? C.antracite : C.bianco); C.minuto(ferri, C.grigio) }
}

/** Una trave a doppio T lunga L lungo y: ali e anima vere, non una scatola. */
export function ipe(L, b, h, t = 0.016) {
  const B = b / 2, H = h / 2, s = new THREE.Shape([[-B, -H], [B, -H], [B, -H + t], [t / 2, -H + t], [t / 2, H - t], [B, H - t], [B, H], [-B, H], [-B, H - t], [-t / 2, H - t], [-t / 2, -H + t], [-B, -H + t]].map(([x, y]) => new THREE.Vector2(x, y)))
  const g = new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false }).translate(0, 0, -L / 2).rotateX(-PI / 2); g.userData.asse = 1; return g
}
/** Un portale di carpenteria: due montanti a doppio T sul piede imbullonato, la traversa coi fazzoletti, le teste dei bulloni. Sta nel piano z. */
export function portale(C, x, z, yT, { b = 0.24, alto = 0.3, sporge = 0.2, m = C.verde } = {}) {
  const masse = [], ferri = [], dadi = [], tirafondi = []
  masse.push([ipe(2 * x + 2 * sporge, b, alto), 0, yT, z, 0, 0, PI / 2])
  for (const l of [-1, 1]) {
    const s = C.suolo(l * x, z) + 0.32, H = yT - alto / 2 - s
    masse.push([ipe(H, b, b), l * x, s + H / 2, z, 0, PI / 2])
    ferri.push([box(0.44, 0.028, 0.44), l * x, s + 0.014, z], [box(b + 0.06, 0.022, b + 0.06), l * x, yT - alto / 2 - 0.012, z])
    for (const q of [-1, 1]) {
      const f = new THREE.ExtrudeGeometry(new THREE.Shape([[0, 0], [0.13, 0], [0.13, 0.03], [0.03, 0.24], [0, 0.24]].map((p) => new THREE.Vector2(...p))), { depth: 0.014, bevelEnabled: false }).translate(0, 0, -0.007)
      ferri.push([f, l * x + (b / 2) * 0.98, s + 0.028, z + q * 0.07], [f.clone(), l * x - (b / 2) * 0.98, s + 0.028, z + q * 0.07, 0, PI])
      ferri.push([box(0.012, alto - 0.034, b * 0.46), l * x + q * b * 0.42, yT, z + b * 0.25], [box(0.012, alto - 0.034, b * 0.46), l * x + q * b * 0.42, yT, z - b * 0.25]) // le nervature nella traversa sopra il montante
      for (const r of [-1, 1]) {
        tirafondi.push([cil(0.024, 0.026, 6), l * x + q * 0.17, s + 0.04, z + r * 0.17], [cil(0.012, 0.09, 8), l * x + q * 0.17, s + 0.07, z + r * 0.17], [cil(0.036, 0.006, 12), l * x + q * 0.17, s + 0.03, z + r * 0.17])
        dadi.push([cil(0.018, 0.02, 6), l * x + q * 0.09, yT - alto / 2 - 0.034, z + r * 0.09])
      }
    }
    // la saetta che tiene l'angolo
    masse.push([ipe(0.86, 0.1, 0.1, 0.01), l * (x - 0.36), yT - alto / 2 - 0.36, z, 0, 0, l * PI / 4])
  }
  C.add(masse, m); C.minuto(ferri, m); C.minuto(dadi, C.chiaro); C.minuto(tirafondi, C.chiaro)
}
/** I bilancieri di una rulliera da quattro: due bracci corti sulle coppie, uno lungo che li tiene, coi perni. x del piano, z e quota dell'asse di ogni ruota. */
export function bilancieri(C, x, ruote, y, zc, m = C.verde) {
  const p = [], perni = [], piastra = (z1, z2, h1, h2, su, sp, dx) => { const L = z2 - z1, g = new THREE.ExtrudeGeometry(new THREE.Shape([[-0.07, -0.05], [0.03, -0.075], [L - 0.03, h2 - h1 - 0.075], [L + 0.07, h2 - h1 - 0.05], [L + 0.05, h2 - h1 + 0.05], [L / 2 + 0.08, su], [L / 2 - 0.08, su], [-0.05, 0.05]].map((q) => new THREE.Vector2(...q))), { depth: sp, bevelEnabled: false }).translate(0, 0, -sp / 2); p.push([g, x + dx, h1, z1, 0, -PI / 2]) }
  for (const e of [-0.062, 0.062]) { for (const k of [0, 2]) piastra(ruote[k][0], ruote[k + 1][0], ruote[k][1], ruote[k + 1][1], 0.17, 0.012, e); piastra((ruote[0][0] + ruote[1][0]) / 2, (ruote[2][0] + ruote[3][0]) / 2, (ruote[0][1] + ruote[1][1]) / 2 + 0.13, (ruote[2][1] + ruote[3][1]) / 2 + 0.13, 0.2, 0.014, e * 1.35) }
  for (const k of [0, 2]) perni.push([cil(0.022, 0.22, 10), x, (ruote[k][1] + ruote[k + 1][1]) / 2 + 0.13, (ruote[k][0] + ruote[k + 1][0]) / 2, 0, 0, PI / 2])
  perni.push([cil(0.03, 0.26, 12), x, (ruote[0][1] + ruote[3][1]) / 2 + 0.29, zc, 0, 0, PI / 2])
  p.push([box(0.09, Math.max(0.1, y - (ruote[0][1] + ruote[3][1]) / 2 - 0.25), 0.16), x, (y + (ruote[0][1] + ruote[3][1]) / 2 + 0.25) / 2, zc])
  C.minuto(p, m, true); C.minuto(perni, C.chiaro)
}

/** Il serbatoio del gasolio: fondi bombati, cordoni di saldatura, passo d'uomo, valvola, sfiato, livello, le due selle di cemento. */
export function cisterna(C, x, s, z) {
  const r = 0.62, y = s + 0.98, prof = []; for (let k = 0; k <= 7; k++) { const a = k / 7 * PI / 2; prof.push(new THREE.Vector2(Math.sin(a) * r, -1.0 - Math.cos(a) * 0.2)) } for (let k = 7; k >= 0; k--) { const a = k / 7 * PI / 2; prof.push(new THREE.Vector2(Math.sin(a) * r, 1.0 + Math.cos(a) * 0.2)) }
  C.add([[new THREE.LatheGeometry(prof, 40), x, y, z, 0, 0, PI / 2]], C.bianco)
  const anelli = [-1.0, -0.34, 0.34, 1.0].map((u) => [new THREE.TorusGeometry(r + 0.001, 0.007, 5, 40), x + u, y, z, 0, PI / 2]); C.minuto(anelli, C.avorio)
  const sella = new THREE.Shape(); sella.moveTo(-0.55, -1.05); sella.lineTo(0.55, -1.05); sella.lineTo(0.55, -0.32); sella.absarc(0, 0, r + 0.012, -0.53, PI + 0.53, true); sella.lineTo(-0.55, -1.05)
  for (const u of [-0.66, 0.66]) C.add([[new THREE.ExtrudeGeometry(sella, { depth: 0.16, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1, curveSegments: 14 }).translate(0, 0, -0.08), x + u, y, z, 0, PI / 2]], C.cemento)
  C.minuto([-0.66, 0.66].map((u) => [new THREE.TorusGeometry(r + 0.006, 0.012, 4, 26, PI * 1.05).scale(1, 1, 3), x + u, y, z, 0, PI / 2, 0]), C.grigio)
  const f = [[cil(0.21, 0.1, 24), x - 0.1, y + r + 0.03, z], [cil(0.25, 0.022, 24), x - 0.1, y + r + 0.09, z], [cil(0.03, 0.34, 10), x + 0.55, y + r + 0.15, z], [gomiti([[x + 0.8, y + r - 0.04, z], [x + 0.8, y + r + 0.42, z], [x + 0.92, y + r + 0.42, z], [x + 0.92, y + r + 0.32, z]], 0.018, 0.05, 8)], [gomiti([[x + 1.16, y - 0.42, z], [x + 1.42, y - 0.42, z], [x + 1.42, s - 0.1, z]], 0.026, 0.07, 10)], [cil(0.05, 0.09, 12), x + 1.3, y - 0.42, z, 0, 0, PI / 2]]
  for (let k = 0; k < 10; k++) f.push([cil(0.013, 0.03, 6), x - 0.1 + Math.cos(k * PI / 5) * 0.225, y + r + 0.108, z + Math.sin(k * PI / 5) * 0.225]); C.minuto(f, C.grigio)
  C.minuto([[new THREE.TorusGeometry(0.055, 0.009, 6, 18), x + 1.3, y - 0.32, z, PI / 2], [cil(0.008, 0.1, 6), x + 1.3, y - 0.37, z]], C.rosso); C.minuto([[cil(0.055, 0.03, 18), x + 1.2, y + 0.18, z + 0.02, 0, 0, PI / 2]], C.scuro)
  coltre(C, x + 0.05, y + r - 0.035, z, 1.9, 0.62, 0.15, { seme: 7, sporge: 0.03 })
}

/** Un locale tecnico, le cose che ha addosso sulla facciata con la porta (z positiva) e agli spigoli. u = centro della porta. */
export function rivesti(C, { x, z, w, d, s, h, u, tetto = true, verso = 1 }) {
  const zf = z + d / 2, chiari = [], grigi = [], neri = [], F = (dx, y, sp, ...a) => [x + dx, s + y, zf + sp, ...a]
  for (const l of [-1, 1]) for (const q of [-1, 1]) chiari.push([box(0.045, h - 0.62, 0.045), x + l * (w / 2 - 0.012), s + 0.6 + (h - 0.62) / 2, z + q * (d / 2 - 0.012)]) // i paraspigoli
  for (const q of [-1, 1]) chiari.push([box(w + 0.09, 0.022, 0.035), x, s + 0.585, z + q * (d / 2 + 0.02), q * 0.3], [box(0.035, 0.022, d + 0.09), x + q * (w / 2 + 0.02), s + 0.585, z, 0, 0, -q * 0.3]) // il gocciolatoio sopra lo zoccolo
  // finestrella con le sbarre, davanzale, quadro col contatore e le guaine, griglia dell'aria, lampada a gabbia
  const f = w * 0.27, a = w * 0.46 - 0.02, yq = 1.45, lam = []
  grigi.push([box(0.86, 0.06, 0.1), ...F(f, 2.06, 0.02)], [box(0.94, 0.035, 0.17), ...F(f, 1.33, 0.05, 0.12)], ...[-1, 1].map((l) => [box(0.06, 0.74, 0.1), ...F(f + l * 0.4, 1.7, 0.02)]), [box(0.74, 0.05, 0.07), ...F(f, 1.38, 0.02)], [box(0.035, 0.66, 0.05), ...F(f, 1.7, 0.02)])
  C.add([[box(0.76, 0.66, 0.02), ...F(f, 1.7, 0.008)]], C.vetro, false, true)
  neri.push(...[-0.3, -0.18, -0.06, 0.06, 0.18, 0.3].map((q) => [cil(0.008, 0.78, 6), ...F(f + q, 1.7, 0.1)]), ...[1.36, 2.03].map((y) => [box(0.7, 0.03, 0.008), ...F(f, y, 0.1)]))
  const qx = -w * 0.41; chiari.push([box(0.3, 0.44, 0.15), ...F(qx, yq, 0.075)]); grigi.push([box(0.33, 0.02, 0.19), ...F(qx, yq + 0.235, 0.09, 0.1)], [box(0.02, 0.07, 0.02), ...F(qx + 0.11, yq, 0.158)])
  for (const [e, y1] of [[-0.08, h - 0.06], [-0.03, h - 0.06]]) grigi.push([cil(0.011, y1 - yq - 0.22, 8), ...F(qx + e, (y1 + yq + 0.22) / 2, 0.03)]); grigi.push([cil(0.016, yq - 0.22, 8), ...F(qx + 0.06, (yq - 0.22) / 2, 0.035)]); for (const y of [0.4, 0.9, 1.95, 2.4]) if (y < h - 0.1) grigi.push([box(0.14, 0.018, 0.05), ...F(qx - 0.02, y, 0.025)])
  for (let k = 0; k < 6; k++) lam.push([box(0.36, 0.01, 0.045), ...F(f, 0.76 + k * 0.05, 0.02, 0.6)]); grigi.push([box(0.44, 0.03, 0.05), ...F(f, 1.07, 0.02)], [box(0.44, 0.03, 0.05), ...F(f, 0.71, 0.02)], ...[-1, 1].map((l) => [box(0.03, 0.39, 0.05), ...F(f + l * 0.205, 0.89, 0.02)])); neri.push(...lam)
  for (const l of [-1, 0, 1]) neri.push([new THREE.TorusGeometry(0.1, 0.005, 4, 10, PI).rotateY(PI / 2), ...F(u + l * 0.1, 2.42, 0.08, 0, 0, -PI / 2)])
  C.minuto(chiari, C.chiaro); C.minuto(grigi, C.grigio); C.minuto(neri, C.scuro); C.avvisi([[55, x + qx, s + yq + 0.03, zf + 0.153, 0, 0.13]])
  if (tetto) {
    // la lattoneria del bordo, la grondaia dal lato della linea, i ghiaccioli
    const y = s + h + 0.24, W = w + 0.7, D = d + 0.7, sc = []; for (const q of [-1, 1]) { sc.push([box(W + 0.05, 0.03, 0.05), x, y + 0.012, z + q * D / 2], [box(0.05, 0.03, D + 0.05), x + q * W / 2, y + 0.012, z], [box(W + 0.03, 0.045, 0.02), x, y - 0.255, z + q * (D / 2 + 0.008), q * -0.35], [box(0.02, 0.045, D + 0.03), x + q * (W / 2 + 0.008), y - 0.255, z, 0, 0, q * 0.35]) }
    for (let v = -D / 2 + 0.6; v < D / 2; v += 1.2) for (const q of [-1, 1]) sc.push([box(0.012, 0.25, 0.03), x + q * (W / 2 + 0.004), y - 0.12, z + v]); C.minuto(sc, C.grigio)
    const gx = x + verso * (W / 2 + 0.075); gronda(C, [gx, y - 0.2, z - D / 2], [gx, y - 0.2, z + D / 2], s, [-verso, 0]); ghiaccioli(C, [gx + verso * 0.05, y - 0.24, z - D / 2], [gx + verso * 0.05, y - 0.24, z + D / 2], x + d, 0.42); ghiaccioli(C, [x - W / 2, y - 0.27, zf + 0.35], [x + W / 2, y - 0.27, zf + 0.35], z + w, 0.3)
  }
}

/** Un pavimento di cemento al chiuso: sta sopra la neve più alta che c'è dentro, ma mai oltre `cima`. Torna la quota. */
export function pavimento(C, { x, z, w, d }, cima) {
  let y = 0.08; for (let a = -0.45; a < 0.5; a += 0.1) for (let b = -0.48; b < 0.5; b += 0.08) y = Math.max(y, C.suolo(x + a * w, z + b * d) + 0.27) // il manto nel gioco sta una ventina di centimetri sopra la quota nuda
  y = Math.min(y, cima); C.add([[box(w - 0.24, 0.5, d - 0.24), x, y - 0.25, z]], C.dentro(C.cemento2), false); return y
}
/** Le cabine ferme in deposito: quelle vere entro `soglia` metri davanti a chi guarda, le sagome oltre. Una chiamata per materiale, qualunque sia il numero. */
export function parcheggio(G, posti, F, m, soglia = 8, massimo = 4) {
  const M = posti.map(([x, y, z]) => new THREE.Matrix4().makeTranslation(x, y, z)), ist = (g, mat, n) => { const o = new THREE.InstancedMesh(g, mat, n); o.receiveShadow = true; o.frustumCulled = false; G.add(o); return o }
  const lontane = ist(F.lontano, m.scocca, posti.length), vere = [[F.ferro, m.ferro], [F.morsa, m.morsa], [F.guscio, m.scocca], [F.nero, m.sedile], [F.ante[0], m.scocca], [F.ante[1], m.scocca], [F.vetro, m.vetro], [F.vetriAnte[0], m.vetro], [F.vetriAnte[1], m.vetro]].map(([g, q]) => { const o = sfoltisci(ist(g, q, massimo)); o.count = 0; o.visible = false; o.userData.fino = 3; return o })
  M.forEach((q, i) => lontane.setMatrixAt(i, q)); const p = new THREE.Vector3(); let prima = ''
  lontane.onBeforeRender = (r, s, cam) => {
    p.setFromMatrixPosition(cam.matrixWorld); G.worldToLocal(p); cam.getWorldDirection(verso).transformDirection(_m.copy(G.matrixWorld).invert()); const D = posti.map(([x, y, z], i) => [Math.hypot(x - p.x, y - 2.6 - p.y, z - p.z) + ((x - p.x) * verso.x + (z - p.z) * verso.z < -1.5 ? 99 : 0), i]).sort((a, b) => a[0] - b[0]), qui = D.filter(([d], k) => d < soglia && k < massimo), chi = qui.map((q) => q[1]).sort((a, b) => a - b), chiave = chi.join()
    for (const o of vere) o.userData.vicino = Math.max(0, D[0][0] - 1.6)
    if (chiave === prima) return; prima = chiave; const set = new Set(chi); let n = 0
    M.forEach((q, i) => { if (!set.has(i)) lontane.setMatrixAt(n++, q) }); lontane.count = Math.max(1, n); lontane.instanceMatrix.needsUpdate = true
    for (const o of vere) { chi.forEach((i, k) => o.setMatrixAt(k, M[i])); o.count = chi.length; o.visible = chi.length > 0; o.instanceMatrix.needsUpdate = true }
  }
}
/** Dentro una rimessa: il pavimento di cemento col canale di scolo, scaffali, banco da lavoro, fusti, ruote di ricambio, un bancale. */
export function officina(C, { x, z, w, d }, y0) {
  const y = pavimento(C, { x, z, w, d }, y0 - 1.3), D = (m) => C.dentro?.(m) ?? m, u = x + w / 2 - 0.95, v = z - d / 2 + 0.95, ferro = [], legno = [], casse = [[], [], []], neri = [], blu = [], giallo = []
  C.minuto([[box(0.26, 0.012, d - 1), x, y + 0.004, z]], D(C.scuro)); for (const l of [-1, 1]) giallo.push([box(0.1, 0.006, d - 2.4), x + l * w * 0.2, y + 0.003, z])
  for (let k = 0; k < 3; k++) { // gli scaffali contro la testata
    const c = x - w / 2 + 1.3 + k * 1.75; if (c > x + w / 2 - 1.2) break
    for (const e of [-0.8, 0.8]) for (const g of [-0.24, 0.24]) ferro.push([box(0.045, y0 - 0.35, 0.045), c + e, y + (y0 - 0.35) / 2, v - 0.55 + g])
    for (let r = 0; r < 3; r++) { const q = y + 0.18 + r * (y0 - 0.6) / 3; ferro.push([box(1.62, 0.03, 0.52), c, q, v - 0.55]); for (let i = 0; i < 4; i++) { const a = sorte(k * 31 + r * 7 + i); if (a > 0.2) casse[Math.floor(a * 2.99)].push([box(0.28 + 0.08 * a, 0.16 + 0.12 * sorte(i + r * 5 + k), 0.36), c - 0.6 + i * 0.4, q + 0.1 + 0.04 * a, v - 0.55]) } }
  }
  legno.push([box(0.7, 0.05, 2.4), u + 0.2, y + 0.9, z + d * 0.12]); for (const e of [-1.1, 1.1]) for (const g of [-0.28, 0.28]) ferro.push([box(0.05, 0.88, 0.05), u + 0.2 + g, y + 0.44, z + d * 0.12 + e]); ferro.push([box(0.16, 0.16, 0.22), u + 0.1, y + 1.0, z + d * 0.12 - 0.8], [cil(0.012, 0.26, 6), u - 0.04, y + 1.0, z + d * 0.12 - 0.8, PI / 2])
  for (const [a, b] of [[0, 0], [0.62, 0.1], [0.28, 0.6]]) { blu.push([cil(0.29, 0.86, 24), u + 0.15 - a, y + 0.44, z - d * 0.12 + b]); for (const q of [0.3, 0.58, 0.86]) blu.push([new THREE.TorusGeometry(0.292, 0.009, 5, 24), u + 0.15 - a, y + q, z - d * 0.12 + b, PI / 2]) }
  for (let k = 0; k < 6; k++) neri.push([new THREE.TorusGeometry(0.155, 0.045, 8, 22), u + 0.1 - (k > 3 ? 0.46 : 0), y + 0.05 + (k > 3 ? k - 4 : k) * 0.09, z + d * 0.3, PI / 2])
  for (let k = 0; k < 7; k++) legno.push([box(1.2, 0.022, 0.1), x - w * 0.22, y + 0.14, z + d * 0.33 - 0.36 + k * 0.12]); for (const e of [-0.5, 0, 0.5]) legno.push([box(0.09, 0.1, 0.8), x - w * 0.22 + e, y + 0.07, z + d * 0.33]); casse[2].push([box(0.5, 0.36, 0.7), x - w * 0.22 - 0.26, y + 0.335, z + d * 0.33], [box(0.48, 0.42, 0.66), x - w * 0.22 + 0.27, y + 0.365, z + d * 0.33], [box(0.6, 0.3, 0.5), x - w * 0.22 - 0.1, y + 0.67, z + d * 0.33 + 0.05]); neri.push([box(1.06, 0.004, 0.02), x - w * 0.22, y + 0.58, z + d * 0.33 + 0.355])
  C.minuto(ferro, D(C.grigio)); C.minuto(legno, D(C.asse)); C.minuto(neri, D(C.nero)); C.minuto(blu, D(C.celeste)); C.minuto(giallo, D(C.giallo)); [C.rosso, C.pannello, C.asse3].forEach((m, k) => casse[k].length && C.minuto(casse[k], D(m)))
}
