// Il tempo sulle cose: umido al piede, colature, chiazze, legno sbiancato in alto. Si dipinge sui vertici mentre si costruisce,
// quindi non costa triangoli né lavoro alla scheda video. Vale per qualunque Cantiere (edile.js): gira anche nel lavoratore.
import { rumore } from './scultura.js'
import { STRATI } from './disegni-misure.js'

const PASSO = 13, FERMI = new Set([STRATI.neve, STRATI.luce, STRATI.bevanda, STRATI.schiuma])
/** Dove si è arrivati adesso: si passa a dipingi() o a vissuto() per toccare solo quello che viene dopo. */
export const segno = (C) => new Map([...C.maglie.values()].map((F) => [F, F.n]))
/** Ripassa il colore dei vertici messi dopo `da`: `f(x, y, z, ny, i, strato)` nelle coordinate di adesso torna un numero o tre. */
export function dipingi(C, da, f) {
  const I = C.M4.clone().invert().elements
  for (const F of C.maglie.values()) {
    if (F.tipo !== 'muratura') continue; const v = F.v, inizio = da?.get(F) ?? 0
    for (let i = inizio, k = 0; i < F.n; i += PASSO, k++) {
      const st = v[i + 12]; if (FERMI.has(st)) continue; const X = v[i], Y = v[i + 1], Z = v[i + 2]
      const q = f(I[0] * X + I[4] * Y + I[8] * Z + I[12], I[1] * X + I[5] * Y + I[9] * Z + I[13], I[2] * X + I[6] * Y + I[10] * Z + I[14], v[i + 4], k, st, F.g), t = typeof q === 'number'
      for (let c = 0; c < 3; c++) v[i + 8 + c] = Math.min(1, Math.max(0.004, v[i + 8 + c] * (t ? q : q[c])))
    }
  }
}
const liscio = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
/** Anni all'aperto. `piede(x, z)` è la quota di terra o neve; `forza` 0–1 quanto è vissuto. */
export function vissuto(C, da, { piede = () => 0, forza = 1, seme = 0, alto = 0.55 } = {}) {
  dipingi(C, da, (x, y, z, ny, k, st, g) => {
    const macchia = rumore(x * 1.3 + seme, y * 0.9, z * 1.3), fine = g === 1 ? 0.5 : rumore(x * 9, y * 5 + seme, z * 9), parete = 1 - liscio(0.35, 0.75, Math.abs(ny))
    const cola = g === 1 ? 0 : parete * Math.max(0, rumore((x + z * 0.83) * 11, y * 0.7, seme) - 0.55) * 1.1, su = y - piede(x, z), umido = (1 - liscio(0, alto * (0.6 + 0.8 * macchia), su)) * (0.55 + 0.45 * fine)
    const l = 1 + forza * (0.34 * (macchia - 0.5) + 0.22 * (fine - 0.5) - 0.55 * cola + 0.10 * liscio(0.5, 0.95, ny)) - forza * 0.42 * umido
    return [l * (1 + 0.02 * forza * umido), l * (1 - 0.03 * forza * umido), l * (1 - 0.09 * forza * umido)] // la terra è bruna: porta via il blu
  })
}
