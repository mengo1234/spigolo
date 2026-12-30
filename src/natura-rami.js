// Neve appoggiata sulla linea P del ramo. Le sezioni si chiudono anche
// sotto, così fra gli aghi si vede il bordo arrotondato e in ombra.
// Il seme è quello del singolo rametto, indipendente dal resto della chioma.
export function neveSulRamo(F, neve, caso, P, u0, u1, w, h, seme, tappe, lati, giu) {
  const campioni = Math.max(3, tappe), n = Math.max(3, lati)
  let anello, inizio
  const deriva = (caso(seme, 7) - .5) * .28
  for (let i = 0; i <= campioni; i++) {
    // Più sezioni alle estremità per arrotondare le punte.
    const t = .5 - .5 * Math.cos(Math.PI * i / campioni), u = u0 + (u1 - u0) * t
    const a = P(Math.max(0, u - .04)), b = P(Math.min(1, u + .04)), c = P(u)
    const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz) || 1
    const tx = dx / L, tz = dz / L, pendenza = (b[1] - a[1]) / L
    const v = .15 + .7 * t
    if (i === 0 || i === campioni) {
      // Un solo vertice alle estremità. I triangoli convergono nella
      // punta smussata, senza sovrapporre una fila di vertici coincidenti.
      const k = i ? 1 : -1
      const fine = F.v(c[0], c[1] + .04 * h, c[2], neve, .5, v, tx * k, .17, tz * k, .69, 4)
      if (!i) inizio = fine
      else for (let j = 0; j < n; j++) F.idx.push(anello + j, anello + (j + 1) % n, fine)
      continue
    }
    const pieno = Math.sqrt(1 - Math.abs(2 * t - 1) ** 4)
    const gobba = pieno * (.76 + .49 * caso(seme + i, 5))
    const r = .5 * w * pieno * (.62 + .70 * caso(seme, i + 2)) // larghezze diverse: la neve segue i rametti, qui si allarga e là manca
    const sbalzo = deriva + .60 * (caso(seme + i, 9) - .5)
    const qui = F.fr.length
    for (let j = 0; j < n; j++) {
      const angolo = j * Math.PI * 2 / n
      const l = Math.sin(angolo), alto = Math.cos(angolo)
      // La polvere gira sul fianco. Sotto resta una suola più piatta
      // aderente al ramo, con piccole sbavature dove il peso la tira in giù.
      const orlo = caso(seme + i, j + 31) - .5
      const x = r * (l * (1 + orlo * .18) + sbalzo * (.55 + .45 * alto))
      const y = h * gobba * (.17 + (alto > 0 ? .80 : .41) * alto + orlo * .13) - giu * r * l * l
      const lungo = (t - .5) * 1.28 - pendenza * alto
      const luce = .55 + .27 * Math.max(0, alto) + .09 * (1 - Math.abs(alto))
      F.v(c[0] - tz * x, c[1] + y, c[2] + tx * x, neve, .5 + l * .33, v,
        tx * lungo - tz * l, alto, tz * lungo + tx * l, luce, 4 + Math.max(0, y))
    }
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n
      if (i === 1) F.idx.push(inizio, qui + k, qui + j)
      else F.quad(anello + j, anello + k, qui + j, qui + k)
    }
    anello = qui
  }
}

// Un rametto affusolato ha tre facce e condivide la punta. Il legno porta
// lo stesso peso di neve degli aghi vicini (fronda .5 nello shader del bosco).
export function ramettoLegno(F, scorza, A, B, r, luce) {
  const x = B[0] - A[0], y = B[1] - A[1], z = B[2] - A[2]
  const l = Math.hypot(x, z), d = Math.hypot(l, y)
  if (d < 1e-8) return
  // Sul verticale scegli un azimut stabile per la sezione del legno.
  const c = l ? x / l : 1, s = l ? z / l : 0, t = y / d, u = l / d
  // La normale comune in punta segue la direzione del cono.
  // Quella del dorso era rivolta verso il retro della faccia inferiore.
  const punta = F.v(...B, scorza, .48, .98, x / d, t, z / d, luce, .5)
  for (let j = 0; j < 3; j++) {
    const a = j * Math.PI * 2 / 3, h = Math.cos(a), i = Math.sin(a)
    const vx = -s * i - c * t * h, vy = u * h, vz = c * i - s * t * h
    F.v(A[0] + r * vx, A[1] + r * vy, A[2] + r * vz, scorza, .08 + .42 * j, .02, vx, vy, vz, luce * .84, .5)
    F.idx.push(punta + 1 + j, punta + 1 + (j + 1) % 3, punta)
  }
}
