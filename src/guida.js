// Dove andare adesso: una sola meta per volta, la strada per arrivarci lungo piste e impianti, e una mano leggera ai bivi.
// Piste e impianti diventano una rete di punti; da ogni meta si calcola all'indietro la via più corta in discesa.
import { limita } from './corpo.js'

const giro = (a) => Math.atan2(Math.sin(a), Math.cos(a))

export class Rete {
  /** piste: [{ p: [[x, z]…], w }], impianti: [{ nome, valle, monte, L }], quota(x, z), uscita(imp) → [x, z, rotta] */
  constructor({ piste, impianti, quota, uscita }) {
    const X = [], Z = [], Q = [], P = [], archi = [], mezza = [], aggiungi = (x, z, p) => { X.push(x); Z.push(z); Q.push(quota(x, z)); P.push(p); archi.push([]); return X.length - 1 }
    const unisci = (a, b, costo) => { const d = Math.hypot(X[a] - X[b], Z[a] - Z[b]), su = Q[b] - Q[a]; if (su <= 0.035 * d + 0.4) archi[b].push([a, (costo ?? d) + Math.max(0, su) * 12]) } // archi all'indietro: da b si torna ad a
    piste.forEach((q, k) => {
      let prima = -1
      for (let i = 0; i < q.p.length; i++) {
        const [x, z] = q.p[i], [u, v] = q.p[i + 1] ?? q.p[i], L = Math.hypot(u - x, v - z), n = i + 1 < q.p.length ? Math.max(1, Math.round(L / 20)) : 1
        for (let j = 0; j < n; j++) { const c = aggiungi(x + (u - x) * j / n, z + (v - z) * j / n, k); mezza[c] = (q.l?.[i] ?? q.w) / 2; if (prima >= 0) { unisci(prima, c); unisci(c, prima) } prima = c }
      }
    })
    Object.assign(this, { X, Z, Q, P, archi, mezza }); this.celle = new Map()
    const n = X.length; for (let i = 0; i < n; i++) this.semina(i)
    for (let a = 0; a < n; a++) for (const b of this.attorno(X[a], Z[a], 32)) if (P[a] !== P[b]) { const d = Math.hypot(X[a] - X[b], Z[a] - Z[b]); if (d < 9 + (piste[P[a]].w + piste[P[b]].w) / 4 && Math.abs(Q[a] - Q[b]) < 0.45 * d + 1.5) unisci(a, b, d + 4) }
    this.impianti = impianti.map((imp) => {
      const valle = aggiungi(...imp.valle, -1), [ux, uz] = uscita(imp), cima = this.vicino(ux, uz, 80)
      for (const a of this.attorno(...imp.valle, 90)) { const d = Math.hypot(X[a] - imp.valle[0], Z[a] - imp.valle[1]); if (a !== valle && Q[valle] - Q[a] < 0.06 * d + 1) archi[valle].push([a, d * 1.3]) }
      if (cima >= 0) archi[cima].push([valle, 60 + (imp.L ?? 600) * 0.3])
      return { imp, valle, cima }
    })
    for (const i of this.impianti) this.semina(i.valle)
  }
  semina(i) { const k = Math.floor(this.X[i] / 40) * 8192 + Math.floor(this.Z[i] / 40), c = this.celle.get(k); if (c) c.push(i); else this.celle.set(k, [i]) }
  attorno(x, z, r) {
    const out = []
    for (let i = Math.floor((x - r) / 40); i <= Math.floor((x + r) / 40); i++) for (let j = Math.floor((z - r) / 40); j <= Math.floor((z + r) / 40); j++) for (const n of this.celle.get(i * 8192 + j) ?? []) if (Math.hypot(this.X[n] - x, this.Z[n] - z) <= r) out.push(n)
    return out
  }
  /** Il punto della rete più vicino; con un campo, solo fra quelli da cui si arriva. */
  vicino(x, z, r, campo) { let m = -1, D = 1e9; for (const n of this.attorno(x, z, r)) { if (campo && !(campo.d[n] < 1e8)) continue; const d = Math.hypot(this.X[n] - x, this.Z[n] - z); if (d < D) { D = d; m = n } } return m }

  /** Le vie più corte da ogni punto verso la più vicina delle mete [{ x, z }]. */
  campo(mete) {
    const n = this.X.length, d = new Float64Array(n).fill(1e9), dopo = new Int32Array(n).fill(-1), quale = new Int32Array(n).fill(-1), H = []
    const su = (v, i) => { let k = H.length; H.push([v, i]); while (k) { const p = (k - 1) >> 1; if (H[p][0] <= H[k][0]) break; [H[p], H[k]] = [H[k], H[p]]; k = p } }
    const giu = () => { const r = H[0], u = H.pop(); if (H.length) { H[0] = u; for (let k = 0; ;) { let m = k; for (const f of [2 * k + 1, 2 * k + 2]) if (f < H.length && H[f][0] < H[m][0]) m = f; if (m === k) break;[H[m], H[k]] = [H[k], H[m]]; k = m } } return r }
    mete.forEach((m, k) => { // alla meta si arriva da un punto che non sta più in basso
      const q = m.y ?? null, vicini = this.attorno(m.x, m.z, 110).map((i) => [Math.hypot(this.X[i] - m.x, this.Z[i] - m.z), i]).filter(([l, i]) => l < 25 || q === null || this.Q[i] > q - 1).sort((a, b) => a[0] - b[0]).slice(0, 2)
      for (const [l, i] of vicini) if (l < d[i]) { d[i] = l; quale[i] = k; su(l, i) }
    })
    while (H.length) { const [v, i] = giu(); if (v > d[i]) continue; for (const [a, c] of this.archi[i]) if (v + c < d[a]) { d[a] = v + c; dopo[a] = i; quale[a] = quale[i]; su(v + c, a) } }
    return { d, dopo, quale, mete }
  }

  /** La strada da (x, z): punti fino alla meta o al primo impianto da prendere. null se da qui non si arriva. */
  strada(campo, x, z) {
    let n = this.vicino(x, z, 45, campo); if (n < 0) n = this.vicino(x, z, 160, campo); if (n < 0) return null
    const meta = campo.mete[campo.quale[n]], valli = this.valli ??= new Map(this.impianti.map((i) => [i.valle, i.imp])), punti = []
    let imp = null, lunga = 0
    for (let k = n, giri = 0; k >= 0 && giri < 400; k = campo.dopo[k], giri++) { punti.push([this.X[k], this.Z[k]]); if (valli.has(k) && campo.dopo[k] >= 0) { imp = valli.get(k); break } }
    // L'ultima pista può finire all'imbarco, anche quando il banco è oltre
    // il piazzale. Tieni il lato di arrivo, fuori da transenne e cartelli.
    // Si spostano solo i punti di questa strada, mai quelli della rete.
    if (!imp && meta.figura === 'casa') {
      const ultimo = punti.at(-1)
      for (const { imp: stazione } of this.impianti) {
        const [u, v] = stazione.valle
        if (Math.hypot(ultimo[0] - u, ultimo[1] - v) >= 26 || Math.hypot(meta.x - u, meta.z - v) < 30) continue
        for (let i = punti.length - 1; i >= 0; i--) {
          const p = punti[i], dx = p[0] - u, dz = p[1] - v, r = Math.hypot(dx, dz)
          if (r >= 26 || r < 1) break
          p[0] = u + dx * 26 / r; p[1] = v + dz * 26 / r
        }
      }
    }
    if (!imp) punti.push([meta.x, meta.z])
    if (punti.length > 1) { const [a, b] = punti, ux = b[0] - a[0], uz = b[1] - a[1], t = ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1); if (t > 0) punti.splice(0, 1, [a[0] + ux * Math.min(1, t), a[1] + uz * Math.min(1, t)]) }
    for (let i = 1; i < punti.length; i++) lunga += Math.hypot(punti[i][0] - punti[i - 1][0], punti[i][1] - punti[i - 1][1])
    return { punti, imp, meta, mezza: this.mezza[n] ?? 0, lunga: lunga + Math.hypot(punti[0][0] - x, punti[0][1] - z) }
  }
}

/** Il punto della strada a `davanti` metri da dove sei, e quanto ne sei lontano. */
export function avanti(punti, x, z, davanti) {
  let D = 1e9, da = 0, t0 = 0
  for (let i = 0; i + 1 < Math.min(punti.length, 7); i++) { const [ax, az] = punti[i], ux = punti[i + 1][0] - ax, uz = punti[i + 1][1] - az, t = limita(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1), 0, 1), d = Math.hypot(x - ax - ux * t, z - az - uz * t); if (d < D - 0.01) { D = d; da = i; t0 = t } }
  let resta = davanti
  for (let i = da; i + 1 < punti.length; i++) { const [ax, az] = punti[i], ux = punti[i + 1][0] - ax, uz = punti[i + 1][1] - az, L = Math.hypot(ux, uz) || 1e-6, t = i === da ? t0 : 0, qui = L * (1 - t); if (qui >= resta) { const q = t + resta / L; return { x: ax + ux * q, z: az + uz * q, d: D } } resta -= qui }
  const u = punti.at(-1); return { x: u[0], z: u[1], d: D }
}

export class Guida {
  /** piste: le discese intere [{ nome, punti, w, lunga }], per sapere quali hai già sceso. */
  constructor({ rete, piste }) {
    this.rete = rete; this.t = 0; this.meta = null; this.strada = null; this.campo = null; this.fermo = 0; this.spento = false
    this.piste = piste.map((q) => { const s = [0]; for (let i = 1; i < q.punti.length; i++) s.push(s[i - 1] + Math.hypot(q.punti[i][0] - q.punti[i - 1][0], q.punti[i][1] - q.punti[i - 1][1])); const punti = []; for (let d = 0, i = 1; d < s.at(-1); d += 25) { while (s[i] < d) i++; const t = (d - s[i - 1]) / (s[i] - s[i - 1] || 1); punti.push([q.punti[i - 1][0] + (q.punti[i][0] - q.punti[i - 1][0]) * t, q.punti[i - 1][1] + (q.punti[i][1] - q.punti[i - 1][1]) * t]) } return { nome: q.nome, w: q.w, lunga: s.at(-1), punti, viste: 0, i: 0, cadute: 0, buone: 0, curve: 0 } })
    this.corsa = null
  }

  /** chiave: che cosa stai cercando; mete: dove si trova. Si ricalcola solo se cambia. */
  cerca(chiave, mete) { if (chiave === this.chiave) return; this.chiave = chiave; this.campo = mete.length ? this.rete.campo(mete) : null; this.strada = null }

  /** Cinque volte al secondo: la strada da qui, e la pista che stai scendendo. Restituisce la pista finita, se è finita adesso. */
  guarda(d) {
    const prima = this.strada
    this.strada = this.campo && this.rete.strada(this.campo, d.x, d.z)
    // Il raccordo fra pista e banco non fa parte della rete. A metà
    // raccordo il nodo più vicino può essere già sulla pista per valle.
    // Conserva il banco finché si procede nel corridoio dell'ultimo tratto.
    if (this.chiave === 'rifugio' && this.campo && prima && !prima.imp && prima.punti.length === 2) {
      const [[x, z], [u, v]] = prima.punti, a = u - x, b = v - z
      const t = ((d.x - x) * a + (d.z - z) * b) / (a * a + b * b || 1)
      if (t >= 0 && t <= 1 && Math.hypot(d.x - x - a * t, d.z - z - b * t) < 16) {
        this.strada = { ...prima, lunga: Math.hypot(d.x - u, d.z - v) }
      }
    }
    const C = this.corsa; let fatta = null
    if (C) {
      const P = C.punti; let D = 1e9, k = C.i
      for (let i = C.i; i < Math.min(P.length, C.i + 4); i++) { const l = Math.hypot(P[i][0] - d.x, P[i][1] - d.z); if (l < D) { D = l; k = i } }
      if (k > C.i) { C.viste += 1; C.i = k }
      if (d.caduta && !C.giu) C.cadute++; C.giu = !!d.caduta
      if (C.i >= P.length - 2) { fatta = { nome: C.nome, stelle: 1 + (C.cadute === 0) + (C.curve >= 4 && C.buone >= C.curve * 0.6), cadute: C.cadute }; this.corsa = null } else if (D > 55) this.corsa = null
    }
    if (!this.corsa) for (const q of this.piste) {
      if (fatta?.nome === q.nome) continue
      for (let i = 0; i < Math.min(3, q.punti.length - 4); i++) { const [x, z] = q.punti[i], [u, v] = q.punti[i + 1], l = Math.hypot(d.x - x, d.z - z); if (l < q.w / 2 + 4 && Math.sin(d.rotta) * (u - x) - Math.cos(d.rotta) * (v - z) > 0) { this.corsa = Object.assign(q, { i, viste: 0, cadute: 0, buone: 0, curve: 0, giu: false }); return fatta } }
    }
    return fatta
  }
  /** Una curva appena finita: conta per la terza stella. */
  curva(buona) { if (this.corsa) { this.corsa.curve++; if (buona) this.corsa.buone++ } }

  /** Da che parte: -π..π rispetto a dove guardi, + = a destra. */
  verso(d) { const S = this.strada; if (!S) return null; const p = avanti(S.punti, d.x, d.z, Math.max(28, d.v * 3)); return giro(Math.atan2(p.x - d.x, d.z - p.z) - d.rotta) }

  /** La mano leggera: se non stai curvando tu, ai bivi gli sci prendono la strada giusta. */
  mira(x, z, rotta) {
    const S = this.strada; if (!S || this.spento) return null
    const p = avanti(S.punti, x, z, 20); if (p.d > Math.max(16, S.mezza + 4)) return null // su una pista larga si sta anche lontani dal mezzo
    const a = Math.atan2(p.x - x, z - p.z); return Math.abs(giro(a - rotta)) < (S.lunga < 45 ? 2.4 : 1.25) ? a : null // a due passi dalla meta ci si gira anche se è di lato: su una pista larga la si passava via
  }

  /** Incastrato o perso? Dopo un po' ti riporto in pista. Restituisce [x, z, rotta] quando serve. */
  perso(dt, d, { margine, frena, occupato }) {
    const fuori = margine < -4
    if (occupato || d.caduta || d.aria || frena) { this.fermo = Math.max(0, this.fermo - dt); return null }
    if (!this.da || Math.hypot(d.x - this.da[0], d.z - this.da[1]) > (fuori ? 45 : 22)) { this.da = [d.x, d.z]; this.fermo = 0 }
    if ((this.fermo += dt) < 13) return null
    this.fermo = 0; this.da = null; return this.rientro(d)
  }
  rientro(d) {
    const R = this.rete; let n = this.campo ? [60, 200, 500, 1500].reduce((m, r) => (m >= 0 ? m : R.vicino(d.x, d.z, r, this.campo)), -1) : -1; if (n < 0) return null
    // Se il bordo del bosco ci rimanda nello stesso punto della pista
    // il rientro successivo segue la freccia di un tratto. Mai oltre un impianto.
    if (this.chiave === 'rifugio') {
      const q = this.ultimoRientro
      if (q?.campo === this.campo && Math.hypot(R.X[n]-q.x,R.Z[n]-q.z)<23) {
        const prossimo = this.campo.dopo[n]
        if (prossimo>=0 && R.P[n]>=0 && R.P[prossimo]>=0 && Math.hypot(R.X[n]-R.X[prossimo],R.Z[n]-R.Z[prossimo])<=32) n=prossimo
      }
      this.ultimoRientro={campo:this.campo,x:R.X[n],z:R.Z[n]}
    } else this.ultimoRientro=null
    const k = this.campo.dopo[n], m = k >= 0 && R.P[n] >= 0 ? [R.X[k], R.Z[k]] : [this.campo.mete[this.campo.quale[n]].x, this.campo.mete[this.campo.quale[n]].z]
    return [R.X[n], R.Z[n], Math.atan2(m[0] - R.X[n], R.Z[n] - m[1])]
  }
}

/** Dal tipo di posto dei traguardi ai posti veri. Ogni meta: { x, z, y, nome, figura }. */
export function mete(dove, { extra, mondo, piste, pro, stelle = [] }) {
  const { gare, giochi, sorprese } = extra, y = (x, z) => mondo.grezza(x, z), corto = (n) => n.replace(/^Collegamento /, '')
  if (dove === 'gara') { const l = gare.lista, m = Math.min(...l.map((g) => pro.gare[g.nome] ?? 0)); return l.filter((g) => (pro.gare[g.nome] ?? 0) <= Math.max(m, 1)).map((g) => { const P = gare.posto(g, -6); return { x: P.x, z: P.z, y: y(P.x, P.z), nome: `Gara ${corto(g.nome)}`, figura: 'gara' } }) }
  if (dove === 'via') { const l = giochi.percorsi.lista.filter((V) => giochi.nota?.(V) ?? true), da = l.filter((V) => !pro.vie[V.id]); return (da.length ? da : l).map((V) => { const [x, z] = giochi.percorsi.davanti(V, 14); return { x, z, y: y(x, z), nome: V.nome, figura: 'stella' } }) }
  if (dove === 'salto') return sorprese.rampe.map((r) => { const x = r.x - r.tx * 14, z = r.z - r.tz * 14; return { x, z, y: y(x, z), nome: 'Trampolino', figura: 'salto' } })
  if (dove === 'fiore') return sorprese.stelle.filter((s) => !stelle.includes(s.i)).map((s) => ({ x: s.x, z: s.z, y: y(s.x, s.z), nome: 'Stella alpina', figura: 'stella' }))
  if (dove === 'impianto') return mondo.impianti.map((i) => ({ x: i.valle[0], z: i.valle[1], y: y(...i.valle), nome: i.nome, figura: 'impianto' }))
  const nuove = piste.filter((q) => !pro.piste[q.nome]); return (nuove.length ? nuove : piste).map((q) => { const [x, z] = q.punti[0]; return { x, z, y: y(x, z), nome: corto(q.nome), figura: 'sci' } })
}
