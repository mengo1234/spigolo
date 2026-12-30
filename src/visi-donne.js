// I visi delle donne e degli anziani (nonne e nonni). Che cosa può esportare: visi-di.js. Lo cura l'agente donne e anziani.
/** I nonni: con gli anni i lineamenti si marcano, e due vecchi nati dalla stessa testa vera erano fratelli. Una seconda testa conta di più e i tratti si staccano dal mezzo; la bocca e le guance pendono poco da un lato solo. */
const NONNI = ['piero', 'luca', 'hannes', 'marco', 'toni']
export function ricetta(r, chi, R) {
  if (chi.donna || !chi.vecchio || R.origine) return
  const f = R.f, prima = NONNI.reduce((a, b) => (f[b] ?? 0) > (f[a] ?? 0) ? b : a), altra = NONNI.filter((n) => n !== prima)[r() * 4 | 0], k = r.fra(.28, .5) - (f[altra] ?? 0); f[prima] -= k; f[altra] = (f[altra] ?? 0) + k
  const largo = (n, q, m) => { f[n] = (f[n] ?? 0) + (r() < .5 ? -1 : 1) * r.fra(q * .4, q); f[n] = Math.max(-m, Math.min(m, f[n])) }
  largo('mandibola', .5, 1.1); largo('zigomi', .5, 1.1); largo('naso_largo', .6, 1.2); largo('gobba', .6, 1.3); largo('mento_giu', .4, 1); f.peso = Math.max(-.6, Math.min(1.1, (f.peso ?? 0) + (r() < .5 ? -.45 : .25))); f.labbra = Math.max(-.75, f.labbra ?? 0)
  for (const n of ['bocca', 'zigomi', 'occhi_alti']) if (R.s[n]) R.s[n] *= .5
}
