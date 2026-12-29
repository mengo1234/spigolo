// I visi degli uomini adulti. Che cosa può esportare: visi-di.js. Lo cura l'agente passanti.
const caso = (seme, k) => { const x = Math.sin(seme * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x) }
export function ricetta(r, chi, R) { const f = R.f; f.occhi_alti = (f.occhi_alti ?? 0) + .18; f.mandibola = (f.mandibola ?? 0) + .15 } // occhi un poco più aperti: senza, metà della gente pareva assonnata
/** Mai due uomini con la stessa pelle: più o meno rossi di freddo, lustri o opachi, il viso fermo ognuno a modo suo. */
export function pelle(spec, a, seme) {
  const scura = a.pelle[1] < .17; a.freddo = scura ? .15 : .42 + .5 * caso(seme, 1); a.lucido = .7 + .8 * caso(seme, 2); a.labbra = .10 + .22 * caso(seme, 3)
  a.riposo = { sorriso: .16 + .24 * caso(seme, 4), stretta: -.15, chiudi: .02 + .05 * caso(seme, 5), stupore: 0 }
}
