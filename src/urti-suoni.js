// Il suono di un urto, generato al volo: ogni materiale ha le sue note e il suo rumore, più forti e più cupi quanto più forte è il colpo.
// Le note sono i modi veri di vibrare di un tubo o di una tavola, che non sono armonici: per questo un palo suona «tonc» e non «din».
const VOCI = {
  plastica: { note: [[410, 0.07, 0.16], [760, 0.05, 0.10], [1290, 0.03, 0.05]], colpo: [900, 0.16, 0.07], rompe: [2600, 0.34, 0.11] },
  legno: { note: [[168, 0.10, 0.24], [312, 0.06, 0.15], [545, 0.04, 0.07]], colpo: [620, 0.30, 0.10], rompe: [1500, 0.60, 0.20] },
  metallo: { note: [[233, 0.55, 0.13], [642, 0.75, 0.10], [1258, 0.55, 0.06], [2080, 0.35, 0.03]], colpo: [1900, 0.16, 0.06], rompe: [3400, 0.40, 0.22] },
  stoffa: { note: [], colpo: [520, 0.28, 0.14], rompe: [2400, 0.30, 0.24] },
  gomma: { note: [[96, 0.09, 0.22]], colpo: [300, 0.26, 0.10], rompe: [900, 0.3, 0.15] },
  corpo: { note: [[104, 0.12, 0.22], [66, 0.18, 0.18]], colpo: [420, 0.34, 0.16], rompe: [420, 0.4, 0.2] },
  vetro: { note: [[2310, 0.20, 0.05], [3680, 0.14, 0.035], [5240, 0.08, 0.02]], colpo: [3200, 0.08, 0.03], rompe: [5200, 0.62, 0.26] },
  coccio: { note: [[1180, 0.10, 0.06], [2040, 0.07, 0.04], [3150, 0.04, 0.02]], colpo: [2100, 0.12, 0.04], rompe: [3300, 0.58, 0.20] },
  pietra: { note: [[205, 0.05, 0.20], [1420, 0.03, 0.10], [2650, 0.02, 0.06]], colpo: [1100, 0.34, 0.05], rompe: [2200, 0.5, 0.14] },
  neve: { note: [[58, 0.16, 0.10]], colpo: [480, 0.34, 0.30], rompe: [480, 0.4, 0.4] },
}
/** s: src/suono.js · forza 0-1 · lontano: metri. */
export function suonaUrto(s, materia, forza, lontano = 0, rotto = false) {
  if (!s?.c || forza < 0.02) return; const V = VOCI[materia] ?? VOCI.legno, k = Math.min(1, forza) / (1 + lontano / 14); if (k < 0.012) return
  const tono = (0.94 + Math.random() * 0.12) * (1.08 - 0.16 * forza)
  for (const [f, dura, vol] of V.note) s.nota(f * tono, dura * (0.7 + 0.6 * forza), vol * k * 1.5)
  const [f, vol, dura] = V.colpo; s.soffio(s.buf, 'lowpass', f * (0.7 + 0.8 * forza), vol * k * 1.3, dura * (0.8 + 0.6 * forza)); if (forza > 0.4 && lontano < 12) s.nota(64, 0.2, 0.22 * k)
  if (rotto) { const [f, vol, dura] = V.rompe; s.soffio(s.grani, 'bandpass', f, vol * k * 1.6, dura); s.soffio(s.grani, 'highpass', f * 1.4, vol * k * 0.8, dura * 0.5) }
}
/** Un ramo sfiorato, e la neve che si stacca e frana sui rami sotto. */
export function suonaRami(s, forza, lontano = 0, blocchi = 0) {
  if (!s?.c) return; const k = Math.min(1, forza) / (1 + lontano / 12); if (k < 0.02) return
  s.soffio(s.grani, 'bandpass', 2600 + 900 * Math.random(), 0.16 * k, 0.16 + 0.2 * k); s.soffio(s.buf, 'highpass', 3000, 0.07 * k, 0.3)
  if (blocchi > 0.05) for (let i = 0; i < 3; i++) setTimeout(() => s.soffio(s.buf, 'lowpass', 340 + 180 * Math.random(), Math.min(0.42, 0.5 * blocchi) / (1 + lontano / 12), 0.35), 260 + i * 210 + 120 * Math.random())
}
