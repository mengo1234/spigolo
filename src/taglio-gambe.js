// Pantaloni tecnici in posa di riposo. Misure riferite alle ossa di gente:
// rotula a 497 mm, caviglia a 102 mm. Lo stesso taglio muove tasche, toppe
// e cuciture senza cambiare i pesi delle ossa o aggiungere vertici.
// Quote in mm, variazione della larghezza, della profondità e traslazione
// in avanti. La svasatura in fondo lascia libero il gambetto.
const sezioni = [
  [180, 0, 0, 0], [244, -.030, -.010, -1], [282, -.070, -.045, -1],
  [325, -.045, -.010, -4], [369, -.050, -.040, -2],
  [423, -.072, -.100, 2], [461, -.086, -.090, 6],
  [500, -.042, -.050, 10], [542, -.035, -.060, 5],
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

// Centro laterale e altezza, raggi, inclinazione, variazione in profondità.
// Sul polpaccio il capo mediale scende più del laterale.
const seduta = [
  [.101,.748,.088,.074,.025,-.012],
  [.108,.691,.082,.113,.18,-.006],
  [.099,.668,.067,.041,.25, .003]
]
const sura = [
  [.091,.352,.067,.103,.08,-.0055],
  [.136,.371,.061,.092,.10,-.004]
]

export function sagomaGamba(p, normali, indice) {
  const y = p[1]*1000, x = Math.abs(p[0])
  if (y <= 180 || y >= 824 || x <= .012) return
  const i = Math.floor(y)*3, f = y - Math.floor(y)
  const ax = profilo[i+3] - profilo[i], az = profilo[i+4] - profilo[i+1], av = profilo[i+5] - profilo[i+2]
  const a = profilo[i]+f*ax, b = profilo[i+1]+f*az, c = profilo[i+2]+f*av
  // Raccordo al cavallo. L'orlo delle due gambe si unisce senza fessure.
  const s = p[0] < 0 ? -1 : 1, t = Math.min(1, (x-.012)/.062)
  const k = t*t*(3-2*t), dk = 6*t*(1-t)/.062
  const u = x-.10948, v = p[2]-.0163, dz = b*v+c
  p[0] += s*k*a*u
  const profondita = p[2]
  // La tela segue il volume del bacino, della coscia e dei due capi
  // del polpaccio. La pendenza cambia in modo continuo alle estremità.
  // Le derivate mantengono le normali coerenti anche sulle pezze.
  let extra = 0, dx = 0, dy = 0, dzExtra = 0
  if (p[2] < .005 && y > 246 && x < .215) {
    const tZ = Math.min(1, (.005-p[2])/.087)
    const dietro = tZ*tZ*(3-2*tZ), gradiente = -6*tZ*(1-tZ)/.087
    const lobi = y > 561 ? seduta : sura
    for (let j=0; j<lobi.length; j++) {
      const [cx,cy,rx,ry,inclina,altezza] = lobi[j]
      const du = x-cx, u = du/rx, v = (p[1]-cy-inclina*du)/ry
      const h = 1-u*u-v*v
      if (h<=0) continue
      const z = altezza*h*h*h
      const derivata = -6*altezza*h*h
      extra += dietro*z
      dx += dietro*derivata*(u/rx-v*inclina/ry)
      dy += dietro*derivata*v/ry
      dzExtra += gradiente*z
    }
    p[2] = profondita + extra
  }
  p[2] += k*dz
  // Inversa trasposta dello stesso taglio, anche sui bordi dei rinforzi.
  const nz = normali[indice+2]/(1+k*b+dzExtra)
  const nx = (normali[indice]-nz*s*(dk*dz+dx))/(1+a*(k+dk*u))
  // La sezione è campionata al millimetro. Interpola le tangenti ai
  // due estremi per non lasciare uno spigolo di luce a ogni campione.
  const prima = i-3, dopo = Math.min(i+6,824*3)
  const tx = .5*((1-f)*(profilo[i+3]-profilo[prima])+f*(profilo[dopo]-profilo[i]))
  const tz = .5*((1-f)*(profilo[i+4]-profilo[prima+1])+f*(profilo[dopo+1]-profilo[i+1]))
  const tv = .5*((1-f)*(profilo[i+5]-profilo[prima+2])+f*(profilo[dopo+2]-profilo[i+2]))
  const ny = normali[indice+1]-nz*dy-1000*k*(nx*s*tx*u+nz*(tz*v+tv))
  const r = 127/(Math.sqrt(nx*nx + ny*ny + nz*nz) || 127)
  normali[indice] = Math.round(r*nx)
  normali[indice+1] = Math.round(r*ny)
  normali[indice+2] = Math.round(r*nz)
}
