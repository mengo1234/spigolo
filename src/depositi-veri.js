// I due depositi visti dal satellite e dalla strada che non sono capannoni qualsiasi: quello lungo e basso di fianco alla
// stazione del Calice in cima, e quello a gradoni di Saxner a valle, mezzo dentro il pendio, col tetto che è prato (d'inverno, neve).
import * as THREE from 'three'
import { coltre, ghiaccioli, gronda } from './finiture.js'
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cil = (a, b, h, k = 12) => new THREE.CylinderGeometry(a, b, h, k), sorte = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s) }

/** Un portone di lamiera a doghe sulla facciata che guarda +z, con guide, cassonetto e soglia. */
function portone(C, x, y, z, w, h, m) {
  const doghe = [], ferro = []; C.add([[box(w, h, 0.06), x, y + h / 2, z + 0.02]], m, false)
  for (let q = 0.24; q < h - 0.05; q += 0.31) doghe.push([box(w - 0.1, 0.02, 0.03), x, y + q, z + 0.055])
  for (const l of [-1, 1]) ferro.push([box(0.12, h + 0.1, 0.13), x + l * w / 2, y + h / 2, z + 0.04]); ferro.push([box(w + 0.3, 0.26, 0.24), x, y + h + 0.1, z + 0.08], [box(0.3, 0.035, 0.05), x, y + 0.95, z + 0.08])
  C.minuto(doghe, C.scuro); C.add(ferro, C.grigio); C.minuto([[box(w, 0.09, 0.05), x, y + 0.05, z + 0.06]], C.nero)
}
/** Una finestra a nastro: vetro in fondo alla battuta, montanti, davanzale con la sua neve. */
function nastro(C, x, y, z, w, h) {
  const t = [], n = Math.max(2, Math.round(w / 1.15)); C.add([[box(w, h, 0.03), x, y, z - 0.03]], C.vetro, false)
  for (let k = 0; k <= n; k++) t.push([box(0.06, h, 0.11), x - w / 2 + k * w / n, y, z]); for (const l of [-1, 1]) t.push([box(w + 0.06, 0.06, 0.11), x, y + l * h / 2, z])
  C.minuto(t, C.antracite); C.minuto([[box(w + 0.16, 0.035, 0.24), x, y - h / 2 - 0.04, z + 0.07]], C.chiaro); C.minuto([[box(w * 0.94, 0.07, 0.17, 0.03), x, y - h / 2 + 0.01, z + 0.09]], C.neve)
}

/** Il deposito del Calice in cima: corpo lungo e uno più corto verso la stazione, tetto piano di lamiera chiara, facciata scura sulla strada. */
export function depositoCalice(C, D, porta) {
  const { w, d, h } = D, corto = 5.2, lungo = w - corto - 0.12, corpi = [[-w / 2 + lungo / 2, lungo, h], [w / 2 - corto / 2, corto, h - 0.24]], zf = d / 2, basso = C.fondo(0, 0, w, d)
  C.add([[box(w + 0.2, 0.42 - basso, d + 0.2), 0, (basso + 0.42) / 2 - 0.12, 0]], C.cemento)
  const doghe = [[], []], agg = []
  corpi.forEach(([x, l, a], i) => {
    C.add([[box(l, a, d), x, a / 2, 0]], C.antracite)
    for (const s of [-1, 1]) for (let u = 0.12; u < l - 0.05; u += 0.24) doghe[sorte(u + i * 7 + s) > 0.5 ? 1 : 0].push([box(0.2, a - 0.36, 0.035), x - l / 2 + u, a / 2 + 0.16, s * (d / 2 + 0.017)])
    const fianco = i ? 1 : -1; for (let u = 0.12; u < d - 0.05; u += 0.24) doghe[sorte(u * 3 + i) > 0.5 ? 1 : 0].push([box(0.035, a - 0.36, 0.2), x + fianco * (l / 2 + 0.017), a / 2 + 0.16, -d / 2 + u])
    C.add([[box(l + 0.7, 0.2, d + 1.0), x, a + 0.1, 0.12]], C.pannello2); C.minuto([[box(l + 0.74, 0.05, 0.05), x, a + 0.2, d / 2 + 0.62], [box(l + 0.74, 0.05, 0.05), x, a + 0.2, -d / 2 - 0.38]], C.chiaro)
    for (let u = 0.4; u < l + 0.5; u += 0.5) agg.push([box(0.035, 0.05, d + 0.96), x - l / 2 - 0.35 + u, a + 0.215, 0.12])
    coltre(C, x - l * 0.06, a + 0.2, -d * 0.12, l * 0.86, d * 0.72, 0.24, { seme: l, sporge: 0.02 }); ghiaccioli(C, [x - l / 2, a, d / 2 + 0.6], [x + l / 2, a, d / 2 + 0.6], l, 0.34)
  })
  C.add(doghe[0], C.vecchio); C.add(doghe[1], C.tetto); C.minuto(agg, C.pannello2)
  const x0 = -w / 2, z = zf + 0.03; portone(C, x0 + 3.1, 0.2, z, 3.6, 2.8, C.pannello); portone(C, x0 + 7.5, 0.2, z, 3.6, 2.8, C.pannello)
  nastro(C, x0 + 12.4, 2.35, z + 0.03, 4.2, 0.8); porta(C, x0 + 15.7, 0.25, z + 0.02, 1.0, 2.1, C.grigio); nastro(C, x0 + 18.1, 2.35, z + 0.03, 2.6, 0.8); portone(C, w / 2 - corto / 2, 0.2, z, 3.2, 2.6, C.grigio)
  C.minuto([x0 + 5.3, x0 + 15.7, w / 2 - corto / 2].map((u) => [box(0.3, 0.1, 0.16), u, 3.12, z + 0.1]), C.luce); for (const u of [x0 + 5.3, x0 + 15.7, w / 2 - corto / 2]) C.lume(u, 3.0, z + 0.45, 1.9, '#ffdcae', { giu: 1, forza: 1.4 })
  gronda(C, [x0 - 0.3, h, zf + 0.66], [x0 + lungo + 0.2, h, zf + 0.66], C.suolo(x0, zf + 0.6), [0, -1]); C.avvisi([[57, x0 + 15.7, 1.75, z + 0.09, 0, 0.24], [55, x0 + 9.7, 1.6, z + 0.04, 0, 0.2]])
  C.minuto([[cil(0.03, 0.03, 2.4, 10), w / 2 - 1, h + 1.2, -d * 0.3], [cil(0.2, 0.2, 0.8, 14), x0 + 6, h + 0.6, -d * 0.2], [cil(0.31, 0.31, 0.08, 14), x0 + 6, h + 1.02, -d * 0.2]], C.grigio)
  C.cumulo(0, -d / 2 - 0.7, w, 2.6, 0.9); C.cumulo(x0 - 0.7, -1, 2.4, d, 0.7); C.reti([[x0 - 2, zf + 3], [x0 - 2, zf + 0.5], [x0 - 2, -zf]], '#e8581c', 1.3); C.blocco(0, 0, w, d)
  return C.chiudi()
}

/** Il deposito di Saxner a valle: il corpo grande, la coda stretta verso la linea e l'avancorpo che lo lega alla stazione; muri di cemento, il monte che gli sale sopra da fuori. */
export function terrapieno(C, D, porta) {
  const { w, d, h } = D, l = D.lato || -1, corpi = [[0, 0, w, d], [l * 2.2, -23.3, 3.6, 14.6], [-l * 6.2, 6.3, 4.6, 5.6]] // centro e misure dell'impronta vera
  corpi.forEach(([x, z, L, D0], i) => {
    const dentro = x - l * L / 2, a = z - D0 / 2, H = h - i * 0.22, zoc = C.fondo(x, z, L, D0), xf = dentro - l * 0.02, G = (u, y, t, ...g) => [xf - l * t, y, z + u, ...g]
    C.add([[box(L, H - zoc, D0), x, (H + zoc) / 2, z]], C.cemento); C.add([[box(L + 0.34, 0.3, D0 + 0.3), x, H + 0.15, z]], C.cemento2); coltre(C, x, H + 0.3, z, L + 0.3, D0 + 0.26, 0.62, { seme: a + 3, sporge: 0.1 })
    // la faccia verso la stazione: casseri, colature, portoni e nastro di vetro
    const righe = []; for (let u = -D0 / 2 + 1.3; u < D0 / 2; u += 2.6) righe.push([box(0.014, H - 0.2, 0.03), ...G(u, H / 2, 0.006)]); for (const y of [1.25, 2.5]) righe.push([box(0.014, 0.03, D0 - 0.1), ...G(0, y, 0.006)]); C.minuto(righe, C.scuro)
    const P = [], K = [], F = []; for (const u of i === 0 ? [-D0 * 0.36, -D0 * 0.17, D0 * 0.02] : [0]) { // due portoni nel corpo grande, uno negli altri
      P.push([box(0.07, 2.7, 3.3), ...G(u, 1.42, 0.03)]); for (let q = 0.3; q < 2.7; q += 0.3) K.push([box(0.03, 0.02, 3.2), ...G(u, 0.1 + q, 0.07)]); for (const s of [-1, 1]) F.push([box(0.15, 2.82, 0.13), ...G(u + s * 1.68, 1.45, 0.05)]); F.push([box(0.24, 0.24, 3.6), ...G(u, 2.9, 0.09)])
    }
    C.add(P, C.turchese, false); C.minuto(K, C.scuro); C.add(F, C.grigio); C.minuto([[box(0.16, 0.1, 0.3), ...G(D0 * 0.45, 2.6, 0.1)]], C.luce)
    ghiaccioli(C, [xf - l * 0.16, H, z - D0 / 2], [xf - l * 0.16, H, z + D0 / 2], a, 0.36)
    const pali = [], y = H + 0.3; for (let u = -D0 / 2 + 0.3; u < D0 / 2; u += 1.6) pali.push([cil(0.024, 0.024, 1.1, 12), x - l * L / 2 + l * 0.12, y + 0.55, z + u]); for (const q of [0.55, 1.08]) pali.push([box(0.04, 0.04, D0 - 0.5), x - l * L / 2 + l * 0.12, y + q, z]); C.minuto(pali, C.grigio, true) // il parapetto sul ciglio
    C.blocco(x, z, L, D0)
  })
  porta(C, -l * 1.6, 0.1, d / 2 + 0.02, 1.0, 2.1, C.turchese); C.cumulo(l * 2.2, -31.4, 4, 2.6, 0.8)
  return C.chiudi()
}
