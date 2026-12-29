// La neve spostata, da sola e senza browser: non se ne crea né se ne perde, non resta nessun buco né parete, e da qualunque mucchio si scende con gli sci.
//   node prove/neve-mossa.mjs
import { NeveMossa, REGOLE, CELLA } from '../src/neve-mossa.js'

let male = 0; const dice = (ok, cosa, valore = '') => { if (!ok) male++; console.log(ok ? '  ok   ' : '  MALE ', cosa, valore) }
const pendio = (x, z) => -0.25 * z + 0.3 * Math.sin(x / 9) * Math.cos(z / 13) // 14 gradi, si scende verso z che cresce
const nuova = (n) => new NeveMossa(pendio, n), calma = (N, giri = 400) => { for (let i = 0; i < giri; i++) N.passo(1 / 60, 0, 0, 50) }

{ const N = nuova(); let messi = 0; for (let i = 0; i < 400; i++) { messi += N.versa(3.1 + Math.sin(i) * 0.4, -2.7, 0.05, 1.2); N.passo(1 / 60, 0, 0, 50) } // un po' per volta, come scende dalla lama
  dice(Math.abs(messi - 20) < 0.01, 'venti metri cubi versati', messi.toFixed(2)); calma(N); dice(Math.abs(N.volume() - messi) < 0.02, 'dopo la frana sono ancora tutti lì', N.volume().toFixed(2))
  let ripido = 0, salto = 0; for (let x = -9; x < 15; x += 0.13) for (let z = -15; z < 12; z += 0.13) { const h = pendio(x, z) + N.quanto(x, z), gx = (pendio(x + 0.1, z) + N.quanto(x + 0.1, z) - h) / 0.1, gz = (pendio(x, z + 0.1) + N.quanto(x, z + 0.1) - h) / 0.1; ripido = Math.max(ripido, Math.hypot(gx, gz)); salto = Math.max(salto, Math.abs(N.quanto(x + 1e-4, z) - N.quanto(x, z))) }
  dice(ripido < 1.35, 'il fianco più ripido del mucchio, in gradi', (Math.atan(ripido) * 57.3).toFixed(0)); dice(salto < 1e-3, 'nessuno scalino fra un punto e l\'altro', salto.toExponential(1)) }
{ const N = nuova(); let preso = 0; for (let s = 0; s < 20; s += 0.2) preso += N.raschia(0, s, 0, 1, 4.6, 0.8, pendio(0, s) - 0.2, -0.25, 0)
  dice(preso > 10 && preso < 25, 'la lama raccoglie, in m³ su 20 m', preso.toFixed(1)); dice(Math.abs(N.volume() + preso) < 0.05, 'quello che prende è quello che manca', N.volume().toFixed(1)); const messi = N.versa(0, 23, preso, 3); calma(N); dice(Math.abs(N.volume() - messi + preso) < 0.1, 'e versato davanti il conto torna', N.volume().toFixed(2))
  let giu = 0; for (const q of N.T.values()) for (const h of q.d) giu = Math.min(giu, h); dice(giu >= REGOLE.fondo - 1e-6, 'mai sotto il fondo', giu.toFixed(2)) }
{ const N = nuova(); for (let k = 0; k < 12; k++) N.versa(0, -6 + k * 0.6, 6, 2.6); calma(N); const cima = Math.max(...Array.from({ length: 60 }, (_, i) => N.quanto(0, -9 + i * 0.25)))
  let fermo = 0; for (let a = 0; a < 24; a++) for (const r of [0, 1, 2, 3.5]) { let x = Math.sin(a) * r, z = -3 + Math.cos(a) * r, vx = 0, vz = 0; for (let t = 0; t < 1800 && Math.hypot(x, z + 3) < 14; t++) { const h = (u, w) => pendio(u, w) + N.quanto(u, w), gx = (h(x + 0.6, z) - h(x - 0.6, z)) / 1.2, gz = (h(x, z + 0.6) - h(x, z - 0.6)) / 1.2; vx += (-9.8 * gx - 0.6 * vx) / 60; vz += (-9.8 * gz - 0.6 * vz) / 60; x += vx / 60; z += vz / 60 } if (Math.hypot(x, z + 3) < 14) fermo++ }
  dice(fermo === 0, `da un mucchio alto ${cima.toFixed(1)} m si scende da ogni parte; punti dove si resta fermi`, fermo) }
{ const N = nuova(40); let messi = 0; for (let i = 0; i < 200; i++) { N.x = 0; N.z = i * 8; messi += N.versa(0, i * 8, 2, 1.5) } dice(N.T.size <= 40, 'quadretti mai oltre il tetto', N.T.size); dice(N.quanto(0, 199 * 8) > 0.2, 'e vicino a chi gioca la neve si mette ancora', N.quanto(0, 199 * 8).toFixed(2))
  for (let i = 0; i < 400; i++) N.passo(1, 9999, 0, 50); dice(N.T.size === 0, 'lontano, dopo un po\', sparisce tutto', N.T.size) }
{ const N = nuova(); for (let k = 0; k < 20; k++) N.versa(k * 3, 0, 3, 2); let s = 0, t = performance.now(); for (let i = 0; i < 1e6; i++) s += N.quanto((i * 0.37) % 60, (i * 0.11) % 8 - 4); const a = (performance.now() - t) / 1e3; t = performance.now(); for (let i = 0; i < 1e6; i++) s += N.quanto(500 + i % 60, 500); dice(a < 1, 'una lettura costa, in microsecondi (sul mucchio, fuori)', `${a.toFixed(3)} ${((performance.now() - t) / 1e3).toFixed(3)}`)
  let peggio = 0; for (let i = 0; i < 200; i++) { N.versa(i * 0.2, 1, 0.3, 1.4); const t = performance.now(); N.passo(1 / 60, 0, 0, 1.2); if (i > 20) peggio = Math.max(peggio, performance.now() - t) } dice(peggio < 6, 'il passo più lungo, in ms', peggio.toFixed(1)) }
console.log(male ? `\n${male} cose non vanno` : '\nLa neve mossa va.'); process.exit(male ? 1 : 0)
