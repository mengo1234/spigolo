// Due agganci agli animali (src/animali*.js, che restano come sono): i lupi del finale partono più vicino, e il pelo non buca l'immagine.
import * as THREE from 'three'

/** Il branco nasce a una sessantina di metri, troppi per un film di quindici secondi: ogni lupo viene avanti sulla sua linea, in un posto sgombro. */
export function avvicina(branco, animali, mondo, { x, z }, da = 26) {
  for (const b of branco?.lupi ?? []) {
    const a = Math.atan2(b.x - x, b.z - z), D = Math.hypot(b.x - x, b.z - z)
    for (let r = da + 5 * (b.i % 3); r < D; r += 1.5) { const u = x + Math.sin(a) * r, w = z + Math.cos(a) * r; if (!animali.sgombro(u, w, 3) || mondo.urto(u, w)) continue; b.x = u; b.z = w; b.rotta = b.verso = Math.atan2(x - u, z - w); b.C.posa(u, w, b.rotta); break }
  }
}

/** La trasparenza dei peli decide solo la copertura: se finisse nell'immagine, da lì si vedrebbe la pagina dietro al gioco (puntini chiari). */
export function peloPieno(disegno) {
  if (!disegno || disegno.peloPieno === disegno.specie.size) return; disegno.peloPieno = disegno.specie.size
  disegno.radice.traverse(({ material: m }) => { if (m?.alphaToCoverage && m.blending === THREE.NormalBlending) { m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.ZeroFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor } })
}
