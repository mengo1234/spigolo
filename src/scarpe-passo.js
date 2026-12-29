// Scarpe indossate dai personaggi dei rifugi. Il guardaroba sceglie il
// modello una volta, la pedana è disponibile solo dopo la nascita del gruppo.
export function calza(c, spec, gruppo) {
  const scarpone = spec.capi.some(p => p.n === 'scarponi')
  if (!scarpone && !spec.capi.some(p => p.n === 'pedule')) return
  c.calzata = { gruppo, rigida: +scarpone, caviglia: 1, colpo: 1, quota: 0, tempo: 1 }
}

const liscio = (a,b,x) => {
  const t = Math.max(0, Math.min(1, (x-a)/(b-a)))
  return t*t*(3-2*t)
}

// Partiamo dai canali del passo registrato. Il guscio limita la caviglia,
// il corpo compensa allargando la base e accorciando il passo. Sulla neve
// si alza il ginocchio e il colpo del tallone arriva smorzato alle spalle.
export function andatura(c, B, v) {
  const a = c.calzata
  if (!a) return
  const p = a.gruppo.pedana, T = c.T
  // Stesso bordo di festa.js, in coordinate locali. Il peso passa dalla
  // tavola alla neve nell'arco di una suola. Le quote restano quelle di terra().
  const n = !p ? 0 : liscio(-.17,.17, Math.max(Math.abs(c.x)-p.w*.5, Math.abs(c.z)-p.d*.5)-.02)
  const r = a.rigida, k = liscio(.1,.45,v) * (1-liscio(1.2,1.5,v))
  a.caviglia = 1 - k*(.57*r + .10*n)
  a.quota = k*(.016*r + .024*n)
  a.tempo = 1 - k*(.082*r + .043*n)
  a.colpo = 1 + k*(.18*r - .42*n)
  T[B.largo] += k*(.014*r + .008*n)
  T[B.aperti] += k*(2.1*r + n)
  T[B.bx] *= 1 + k*(.17*r + .07*n)
  T[B.sx] += k*(1.85*r + .86*n)
}

// Distanze dalla caviglia al contatto, in metri locali (scarpe-gente.js).
// Solo la pedula si piega sulle dita e ruota sul metatarso.
export function levaSuola(c, p) {
  const a = c.calzata
  if (!a) return p > 0 ? .125 : -.078
  return a.rigida ? (p > 0 ? .188 : -.128) : p > 0 ? .125 : -.092
}
