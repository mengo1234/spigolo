// Dove si svolge l'arresto. Prima era un filmino a posti fissi: i carabinieri tiravano dritto attraverso muri, cubi e gente, e la camera finiva dentro le case.
// Qui si guarda che cosa c'è attorno: il posto dove c'è spazio per tutti, la strada che ci gira attorno, le inquadrature da cui si vede. Solo numeri: prove/arresto-posto.mjs.
const limita = (x, a, b) => Math.min(b, Math.max(a, x)), verso = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), hyp = Math.hypot
export const DIETRO = 0.78, GUARDIA = [1.7, 1.9] // chi ammanetta sta alle spalle; l'altro davanti, di lato
export const FORMA = [[0, 0, 9], [-DIETRO, 0, 9], [GUARDIA[0], GUARDIA[1], 4], [1.2, 0, 1]] // chi sta dove: avanti, di lato, quanto conta che lì ci sia posto
/** Un punto nel verso di chi è arrestato: av avanti, di di lato. */
export const punto = (c, av, di) => { const fx = Math.sin(c.r), fz = -Math.cos(c.r); return [c.x + fx * av - fz * di, c.z + fz * av + fx * di] }

export class PostoArresto {
  /** I: { altezza(x,z), solido(x,z) → vero se lì una persona non ci sta, tocca?(x,y,z) → vero se una pallina tocca un muro vero, corpi() → [{x,z}] la gente attorno } */
  constructor(I) { this.I = I; this.nota = new Map(); this.eta = 0 }
  /** La memoria dura poco: auto e cancelli si muovono. */
  passo(dt) { if ((this.eta += dt) > 0.5) { this.eta = 0; this.nota.clear() } }
  pieno(x, z) { const k = Math.round(x * 6) * 1e6 + Math.round(z * 6); let v = this.nota.get(k); if (v === undefined) this.nota.set(k, v = !!this.I.solido(x, z)); return v }
  /** Una persona ci sta tutta, spalle comprese. */
  sta(x, z, r = 0.3) { return !this.pieno(x, z) && !this.pieno(x + r, z) && !this.pieno(x - r, z) && !this.pieno(x, z + r) && !this.pieno(x, z - r) }
  libera(ax, az, bx, bz, r = 0.25) { const l = hyp(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / 0.3)); for (let i = 1; i <= n; i++) if (!this.sta(ax + (bx - ax) * i / n, az + (bz - az) * i / n, r)) return false; return true }

  /** Quanto si vede da mira a pos, in metri (salta: true, la gente non conta; una lista, contano anche questi): ci si ferma al primo muro, alla neve, a una persona che copre. */
  vista(mira, pos, salta = null) {
    const dx = pos[0] - mira[0], dy = pos[1] - mira[1], dz = pos[2] - mira[2], l = hyp(dx, dy, dz), n = Math.ceil(l / 0.2), G = salta === true ? [] : [...(this.I.corpi?.() ?? []), ...(salta ?? [])]
    for (let i = 1; i <= n; i++) {
      const k = i / n, x = mira[0] + dx * k, y = mira[1] + dy * k, z = mira[2] + dz * k, h = this.I.altezza(x, z)
      if (y < h + 0.22 || (l * k > 0.45 && y < h + 2.7 && this.pieno(x, z)) || this.I.tocca?.(x, y, z)) return Math.max(0, l * k - 0.3)
      if (y < h + 2) for (const g of G) if (hyp(g.x - x, g.z - z) < 0.42) return Math.max(0, l * k - 0.3)
    }
    return l
  }

  /** Il posto migliore vicino a c = {x, z, r}. Se dove sei va bene resti lì. Torna { x, z, r, lato, voto } */
  scegli(c, lato = 1, { forma = FORMA, scatti = null } = {}) {
    const G = this.I.corpi?.() ?? [], pende = (q) => { const [a, b] = punto(q, 1, 0), [e, f] = punto(q, -1, 0); return Math.abs(this.I.altezza(a, b) - this.I.altezza(e, f)) / 2 }
    const corpi = (q) => { let v = 0; for (const [av, di, peso] of forma) { const p = punto(q, av, di * q.lato); if (!this.sta(...p)) v += peso; for (const g of G) if (hyp(g.x - p[0], g.z - p[1]) < 0.6) v += peso * 0.35 } return v }
    const camere = (q) => { let v = 0; for (const n of scatti ? [0] : [0, 1, 2]) { const L = scatti ? scatti(q.lato) : this.inquadrature(q, n); let m = 0; for (const s of L) { const [px, pz] = punto(q, s[0], s[1]), [mx, mz] = punto(q, s[3], s[4]), y = this.I.altezza(q.x, q.z), a = [mx, y + s[5], mz], b = [px, Math.max(y + s[2], this.I.altezza(px, pz) + 0.7), pz], w = this.vista(a, b), t = hyp(b[0] - a[0], b[1] - a[1], b[2] - a[2]); m = Math.max(m, w / t); if (m > 0.99) break } v += (1 - m) * 2.5 } return v }
    let primo = null; for (const l of [lato, -lato]) { const q = { x: c.x, z: c.z, r: c.r, lato: l }; q.voto = corpi(q) + camere(q); if (!primo || q.voto < primo.voto) primo = q } primo.scatti = scatti; if (primo.voto < 0.6) return primo
    const L = []
    for (const r of [0, 0.7, 1.4, 2.2, 3]) for (let i = 0; i < (r ? 8 : 1); i++) {
      const a = i * Math.PI / 4, x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r; if (r && !this.libera(c.x, c.z, x, z)) continue
      for (let j = 0; j < 12; j++) for (const l of [lato, -lato]) { const g = j * Math.PI / 6, q = { x, z, r: c.r + g, lato: l }; q.costo = r * 0.7 + Math.abs(verso(0, g)) * 0.35 + (l === lato ? 0 : 0.1); q.voto = corpi(q) + q.costo + 3 * Math.max(0, pende(q) - 0.25); L.push(q) }
    }
    L.sort((a, b) => a.voto - b.voto); let meglio = primo; for (const q of L.slice(0, 14)) { q.voto += camere(q); if (q.voto < meglio.voto) meglio = q } meglio.scatti = scatti; return meglio
  }

  /** Le inquadrature possibili, la preferita per prima: [avanti, lato, altezza, mira avanti, mira lato, mira altezza]. n: 0 tutti e tre, 1 i polsi, 2 le facce. */
  inquadrature(q, n) {
    const l = q.lato; if (q.scatti) return q.scatti(l)
    if (!n) return [0.5, 0.85, 1.25, -0.45, -0.9, 1.7, 2.2, 2.7].map((a) => [Math.cos(a) * 4.6, -l * Math.sin(a) * 4.6, 1.5, 0, 0, 1.05])
    if (n === 1) return [[-1.45, -l * 3.2], [-1.45, l * 3.2], [-2.6, -l * 2.3], [-2.6, l * 2.3], [-0.6, -l * 2.6], [-0.6, l * 2.6], [-2, -l * 1.7], [-2, l * 1.7]].map(([a, b]) => [a, b, 1.4, -0.34, 0, 1.08])
    return [[3.7, -l * 1.3], [2.9, -l * 2.1], [3.3, -l * 0.3], [2.4, -l * 1.1], [2.1, -l * 1.8], [2.3, l * 0.5]].map(([a, b]) => [a, b, 1.54, 0, l * 0.12, 1.34])
  }
  /** L'inquadratura per adesso: fra quelle libere una a caso (la preferita più spesso), se no la meno coperta, avvicinata finché si vede. */
  taglio(q, n, y, caso = Math.random, salta = null, m = 1) {
    const L = this.inquadrature(q, n).map((s, i) => { const [px, pz] = punto(q, s[0] * m, s[1] * m), [mx, mz] = punto(q, s[3], s[4]), a = [mx, y + s[5], mz], b = [px, Math.max(y + s[2], this.I.altezza(px, pz) + 0.7), pz], t = hyp(b[0] - a[0], b[1] - a[1], b[2] - a[2]); return { s, i, k: this.vista(a, b, salta) / t } }), buone = L.filter((v) => v.k > 0.99)
    if (buone.length) return { s: buone[Math.min(buone.length - 1, Math.floor(caso() ** 1.8 * Math.min(3, buone.length)))].s, k: 1 }
    const v = L.reduce((a, b) => (b.k > a.k + 0.05 ? b : a)); return { s: v.s, k: Math.max(0.3, v.k) }
  }

  /** La strada attorno alle cose, a passi di mezzo metro: [[x, z], ...] o null. Si calcola solo quando non si può andare dritti. */
  strada(ax, az, bx, bz, massimo = 1500) {
    const P = 0.5, K = (i, j) => (i + 500) * 1000 + j + 500, h = (i, j) => hyp(ax + i * P - bx, az + j * P - bz) / P, A = [[h(0, 0), 0, 0, 0]], G = new Map([[K(0, 0), 0]]), da = new Map(), fatti = new Set(); let n = 0
    while (A.length && n++ < massimo) {
      let m = 0; for (let i = 1; i < A.length; i++) if (A[i][0] < A[m][0]) m = i
      const [, g, i, j] = A[m]; A[m] = A[A.length - 1]; A.pop(); const k = K(i, j); if (fatti.has(k)) continue; fatti.add(k)
      if (h(i, j) < 1 && this.libera(ax + i * P, az + j * P, bx, bz, 0.2)) { const L = [[bx, bz]]; for (let q = k; q !== undefined && q !== K(0, 0); q = da.get(q)) L.unshift([ax + (Math.floor(q / 1000) - 500) * P, az + (q % 1000 - 500) * P]); return L }
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (a || b) { const c = K(i + a, j + b), w = g + hyp(a, b); if (fatti.has(c) || w >= (G.get(c) ?? 1e9)) continue; const x = ax + (i + a) * P, z = az + (j + b) * P; if (!this.sta(x, z, 0.24) || (a && b && !this.sta(x - a * P / 2, z - b * P / 2, 0.24))) continue; G.set(c, w); da.set(c, k); A.push([w + h(i + a, j + b), w, i + a, j + b]) }
    }
    return null
  }

  /** Un carabiniere va verso (x, z) girando attorno alle cose. Torna vero quando è arrivato. evita: [{x, z, r}] */
  cammina(u, x, z, yaw, dt, evita = [], svelto = 7) {
    if (u.piede) svelto = Math.min(svelto, 4.4) // cogli scarponi, non sugli sci
    const dx = x - u.x, dz = z - u.z, l = hyp(dx, dz)
    if (l < 0.1 || (u.arrivato && l < 0.35)) { u.arrivato = true; const f = Math.min(1, dt * 6), ax = u.x + dx * f, az = u.z + dz * f; if (!this.I.solido(ax, az) || this.I.solido(u.x, u.z)) { u.x = ax; u.z = az } u.v = 0; u.curva = 0; u.dev = 0; u.yaw += verso(u.yaw, yaw) * Math.min(1, dt * 7); return true }
    u.arrivato = false
    // qualcosa in mezzo: si va di tappa in tappa, puntando la più lontana che si vede
    if ((u.pensa = (u.pensa ?? 0) - dt) <= 0) { u.pensa = 0.35; if (this.libera(u.x, u.z, x, z, 0.2)) u.tappe = null; else if (!u.tappe || hyp(u.tappe.at(-1)[0] - x, u.tappe.at(-1)[1] - z) > 1) { u.tappe = this.strada(u.x, u.z, x, z); if (!u.tappe) u.pensa = 1.2 } }
    let mx = x, mz = z; if (u.tappe) { while (u.tappe.length > 1 && (hyp(u.tappe[0][0] - u.x, u.tappe[0][1] - u.z) < 0.3 || this.libera(u.x, u.z, ...u.tappe[1], 0.22))) u.tappe.shift(); [mx, mz] = u.tappe[0] }
    const meta = Math.atan2(mx - u.x, mz - u.z), corpo = (px, pz) => { for (const o of evita) { const q = hyp(px - o.x, pz - o.z); if (q < o.r - 0.04 && q < hyp(u.x - o.x, u.z - o.z)) return false } return true }
    const dentro = !this.sta(u.x, u.z, 0.22) /* finito dentro qualcosa: prima se ne esce */, passa = (a, r) => { let fuori = !dentro; for (let q = 0.3; q <= r + 0.01; q += 0.3) { const px = u.x + Math.sin(a) * q, pz = u.z + Math.cos(a) * q, ok = this.sta(px, pz, 0.22); if ((!ok && fuori) || !corpo(px, pz)) return false; fuori ||= ok } return fuori }
    // si riguarda la strada ogni tanto, e chi ha scelto una parte ci resta: se no davanti a un muro si trema
    if ((u.guarda = (u.guarda ?? 0) - dt) <= 0) {
      u.guarda = 0.1; const r = Math.min(hyp(mx - u.x, mz - u.z), 1.6), giro = u.giro ?? 1; let scelto = null
      if (passa(meta, r)) { scelto = 0; if (this.libera(u.x, u.z, mx, mz, 0.2)) u.giro = null } else for (let i = 1; i <= 11 && scelto === null; i++) for (const s of u.giro ? [giro, -giro] : [1, -1]) { if (u.giro && s !== giro && i < 7) continue; if (passa(meta + s * i * 0.26, Math.min(r, 1.2))) { scelto = s * i * 0.26; u.giro = s; break } }
      u.dev = scelto ?? u.dev ?? 0; u.chiuso = scelto === null
    }
    const a = meta + (u.dev ?? 0), tetto = u.chiuso ? 0 : limita(l * 1.7, 0.7, svelto) * (u.dev ? 0.6 : 1); u.v += limita(tetto - u.v, -11 * dt, 5 * dt); if (u.v < 0) u.v = 0
    const g = verso(u.yaw, l < 0.9 && !u.dev ? yaw : a); u.yaw += limita(g, -5 * dt, 5 * dt); u.curva = limita(g, -0.8, 0.8) * (u.v > 3 ? 1 : 0)
    const passo = Math.min(u.v * dt, l), duro = (px, pz) => !!this.I.solido(px, pz), era = duro(u.x, u.z), prova = (px, pz) => (era || !duro(px, pz) ? (u.x = px, u.z = pz, true) : false), nx = u.x + Math.sin(a) * passo, nz = u.z + Math.cos(a) * passo
    if (!prova(nx, nz)) { if (!prova(nx, u.z) && !prova(u.x, nz)) u.v *= Math.exp(-dt * 12); u.guarda = 0 } // contro uno spigolo si striscia
    for (const o of evita) { const ox = u.x - o.x, oz = u.z - o.z, q = hyp(ox, oz); if (q < o.r && q > 1e-3) { const f = Math.min(o.r - q, dt * 2.5) / q; prova(u.x + ox * f, u.z + oz * f) } } // attorno a una persona si scivola di lato
    return false
  }
}
