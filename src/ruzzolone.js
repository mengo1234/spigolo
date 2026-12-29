// Il pendio cambia il vettore di scivolamento, non la direzione dello
// sguardo. Proiezione della gravità sul piano tangente (coordinate x,z).
export function pendio(d, c, dt) {
  if (!d.mondo?.altezza || d.z == null || d.v < .3 || c.t > 1.65) return
  const { x, z, mondo } = d
  const gx = mondo.altezza(x+.5,z) - mondo.altezza(x-.5,z)
  const gz = mondo.altezza(x,z+.5) - mondo.altezza(x,z-.5)
  const r = c.direzione ?? d.rotta ?? 0
  const g = 9.81 * dt / (1 + gx*gx + gz*gz)
  const vx = d.v * Math.sin(r) - gx*g, vz = -d.v * Math.cos(r) - gz*g
  d.v = Math.hypot(vx,vz)
  c.direzione = Math.atan2(vx,-vz)
}

// Il numero di giri scelto all'inizio è un limite. La rotazione dipende
// dai metri effettivi dopo gli urti. Il tempo da solo non genera giri.
export function rotolamento(c, stile, prima, metri, dt) {
  if (!(dt > 0)) return
  const cap = c.capriole ?? (c.v0 > 7 || c.B?.vn > 5 ? stile.capriole ?? 0 : 0)
  const n = cap || (c.rotoli ?? (stile.rotoli && c.v0 > 6 ? 1 : 0))
  if (!n || c.t <= stile.da || prima >= stile.a) return
  const durata = c.dura ?? (stile.a - stile.da)
  const residuo = (stile.a - c.t) * durata / (stile.a - stile.da)
  const giro = c.giriFatti ?? 0
  const passo = Math.min(1, (c.t - Math.max(prima,stile.da)) / Math.max(1e-8,c.t-prima))
  const velocita = Math.min(cap && c.dura ? 1.35 : 1.65, metri / ((stile.ruzzola ?? (cap ? 4.2 : 2.9)) * dt))
  // Se si arresta a metà giro si posa sul lato più vicino. Non parte
  // un altro ruzzolone, neppure se il palo fa rimbalzare all'indietro.
  if (!c.assesta && (velocita < .18 || residuo < Math.min(.43, durata * .28))) {
    const fine = Math.min(n, Math.round(giro))
    c.assesta = { da:giro, fine, t:0, durata:Math.max(dt, Math.min(.42, residuo + dt)) }
  }
  if (c.assesta) {
    const a = c.assesta
    const u = c.t >= stile.a ? 1 : Math.min(1,(a.t += dt) / a.durata)
    c.giriFatti = a.da + (a.fine-a.da)*u*u*(3-2*u)
  } else {
    const avvio = Math.min(1, (c.t-stile.da) * durata / (stile.a-stile.da) / .12)
    c.giriFatti = Math.min(n, giro + passo*dt*velocita*avvio)
  }
  c.faseRotolo = c.giriFatti / n
}

// Il solo dislivello attorno al punto d'urto non basta. Conta la discesa
// lungo la tangente sulla quale si è ancora liberi di scorrere.
export function spazioAValle(d, u) {
  if (!d.mondo?.altezza || d.z == null || Math.abs(u.vt) < 6 || d.v < 5) return 0
  const passo = Math.sign(u.vt)
  const dx = passo * u.nz, dz = -passo * u.nx
  const pendenza = (d.mondo.altezza(d.x-dx,d.z-dz) - d.mondo.altezza(d.x+dx,d.z+dz)) / 2
  const v = Math.min(d.v, Math.abs(u.vt))
  return Math.min(1, Math.max(0, (pendenza-.16)/.32)) * Math.min(1, (v-5)/8)
}

// Sciatori e sagome senza simulazione dello scheletro. Conserva la posa
// della caduta, ma consuma la rotazione solo finché si percorre strada.
export function rotoloPersona(n, t, dt, giri, x, z) {
  let r = n.rotolamento
  if (!r || t < r.t) {
    r = n.rotolamento = { t:0, x, z, metri:0, rotoli:giri, stile:{ da:.25, a:.55+.95*giri, ruzzola:2.1 } }
  }
  const metri = Math.min(42*dt, Math.hypot(x-r.x,z-r.z))
  const prima = r.t
  r.x = x; r.z = z; r.t = t; r.metri += metri
  if (giri) rotolamento(r,r.stile,prima,metri,dt)
  return r
}

export function posaRotolo(c, r, lato, alza) {
  const fase = (r.giriFatti ?? 0) % 1
  const ang = fase * 2 * Math.PI * lato
  // posa() azzera l'orientamento locale ogni fotogramma.
  if (fase) c.rotation.z = ang
  c.position.set(.17 * Math.sin(ang), .17 * (1-Math.cos(ang)) + alza*Math.sin(Math.PI*fase), 0)
  return ang
}
