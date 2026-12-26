// Pantaloni tecnici in posa di riposo. Misure riferite alle ossa di gente:
// rotula a 497 mm, caviglia a 102 mm. Lo stesso taglio muove tasche, toppe
// e cuciture senza cambiare i pesi delle ossa o aggiungere vertici.
// Quote in mm, variazione della larghezza, della profondità e traslazione
// in avanti. La svasatura in fondo lascia libero il gambetto.
const sezioni = [
  [60, -.080, .020, -2], [180, -.075, .010, -2], [244, -.050, -.010, -1], [282, -.075, -.045, -1],
  [325, -.018, .010, -5], [369, -.030, -.030, -3],
  [423, -.095, -.124, 3], [461, -.109, -.105, 8],
  [500, -.052, -.056, 11], [542, -.071, -.080, 6],
  [590, -.027, -.043, 1], [658, .044, .014, -1],
  [705, .055, .019, -2], [775, .019, .008, -1], [824, 0, 0, 0]
]
// La curva è precalcolata al millimetro. Sul retro il taglio rientra sotto
// il ginocchio, davanti segue la patella. Tangenti continue ai raccordi.
const profilo = new Float32Array(825 * 3)
for (let i = 1; i < sezioni.length; ++i) {
  const b = sezioni[i - 1], c = sezioni[i], a = sezioni[i - 2], d = sezioni[i + 1]
  const h = c[0] - b[0]
  for (let j = 1; j <= 3; j++) {
    const m = a ? h * (c[j] - a[j]) / (c[0] - a[0]) : 0
    const n = d ? h * (d[j] - b[j]) / (d[0] - b[0]) : 0
    for (let y = b[0]; y < c[0]; y++) {
      const t = (y - b[0]) / h, u = 1 - t
      profilo[3*y+j-1] = (u*u*((1+2*t)*b[j]+t*m) + t*t*((1+2*u)*c[j]-u*n)) / (j === 3 ? 1000 : 1)
    }
  }
}

export function sagomaGamba(p, normali, indice) {
  const y = p[1]*1000, x = Math.abs(p[0])
  if (y <= 60 || y >= 824 || x <= .012) return
  const i = Math.floor(y)*3, f = y - Math.floor(y)
  const ax = profilo[i+3] - profilo[i], az = profilo[i+4] - profilo[i+1], av = profilo[i+5] - profilo[i+2]
  const a = profilo[i]+f*ax, b = profilo[i+1]+f*az, c = profilo[i+2]+f*av
  // Raccordo al cavallo. L'orlo delle due gambe si unisce senza fessure.
  const s = p[0] < 0 ? -1 : 1, t = Math.min(1, (x-.012)/.062)
  const k = t*t*(3-2*t), dk = 6*t*(1-t)/.062
  const u = x-.10948, v = p[2]-.0163, dz = b*v+c
  p[0] += s*k*a*u
  p[2] += k*dz
  // Inversa trasposta dello stesso taglio, anche sui bordi dei rinforzi.
  const nz = normali[indice+2]/(1+k*b)
  const nx = (normali[indice]-nz*s*dk*dz)/(1+a*(k+dk*u))
  const ny = normali[indice+1]-1000*k*(nx*s*ax*u+nz*(az*v+av))
  const r = 127/(Math.sqrt(nx*nx + ny*ny + nz*nz) || 127)
  normali[indice] = Math.round(r*nx)
  normali[indice+1] = Math.round(r*ny)
  normali[indice+2] = Math.round(r*nz)
}
