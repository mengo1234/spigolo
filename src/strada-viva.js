// La gente per strada, da vicino: chi aspetta il pulmino sta in fila lungo il marciapiede e intanto fa qualcosa, chi ti viene incontro si sposta già da lontano con una
// curva sola e, dove non c'è posto, gira la spalla; chi cammina o sta fermo in due si guarda. Le strade e i copioni restano in gente-paese.js, quello che si fa quando sei addosso in prossimita.js.
import { AZIONI, B, liscio } from './movimenti.js'
import { braccio, caso, onda } from './mestieri.js'

const gira = (a) => Math.atan2(Math.sin(a), Math.cos(a)), lim = (x, a, b) => Math.min(b, Math.max(a, x))
export const FILA = { passo: 1.15, coppia: 1.13, posti: 13, trattiene: 26 } // metri fra chi non si conosce, fra chi è insieme · quanto lungo il marciapiede · secondi che il pulmino aspetta la fila

// ───────── La fila del pulmino
/** I posti lungo il marciapiede, dalla porta del pulmino indietro: accanto al bordo interno, così davanti si passa. s: metri dalla porta → [x, z]. */
export function marciapiede(G) {
  const T = G.paese.traffico.bus, [x, z] = G.mete.fermata, buono = (a, b) => { const t = G.P.tipo(a, b); return t === 4 || t === 5 }; if (!T || T.tx === undefined) return null
  let tx = -T.tx, tz = -T.tz, nx = tz, nz = -tx; if ((x - T.x) * nx + (z - T.z) * nz < 0) { nx = -nx; nz = -nz } // indietro lungo la strada, e lontano dalla strada
  const L = []; for (let s = 0; s <= FILA.posti; s += 0.5) { let m = null; for (let o = 1.6; o >= -1.2; o -= 0.2) { const a = x + tx * s + nx * o, b = z + tz * s + nz * o; if (buono(a, b) && buono(a + nx * 0.35, b + nz * 0.35) && buono(a - nx * 0.5, b - nz * 0.5)) { m = [a, b]; break } } if (!m) break; L.push(m) }
  if (L.length < 6) return null
  for (let k = 0; k < 4; k++) for (let i = 1; i < L.length - 1; i++) { const q = [(L[i - 1][0] + 2 * L[i][0] + L[i + 1][0]) / 4, (L[i - 1][1] + 2 * L[i][1] + L[i + 1][1]) / 4]; if (buono(...q)) L[i] = q }
  return { L, verso: Math.atan2(-nx, -nz), indietro: Math.atan2(tx, tz), a(s) { const u = lim(s / 0.5, 0, L.length - 1.001), i = u | 0, f = u - i; return [L[i][0] + (L[i + 1][0] - L[i][0]) * f, L[i][1] + (L[i + 1][1] - L[i][1]) * f] }, lunga: (L.length - 1) * 0.5 }
}
export class FilaBus {
  constructor(G) { this.G = G; this.lista = []; this.tiene = 0 }
  get via() { return this.G.mete?.fermata && this.G.P ? (this.via_ ??= marciapiede(this.G)) : null }
  /** Chi c'è davvero: si toglie da sé chi è salito, è scappato o ha cambiato idea. */
  pulisce() { const g = this.G.gruppo; this.lista = this.lista.filter((p) => p.gruppo === g && p.rif.stato === 'festa' && !p.allarme && p.m.piano?.[p.m.n]?.k === 'bus') }
  compagno(p) { const L = p.gruppo.gente, i = L.indexOf(p); return L.find((q) => q.d.capo === i && q.rif.stato === 'festa') ?? null }
  /** A quanti metri dalla porta sta p, e dove finisce la fila. */
  metri(p) { let s = 0; for (const q of this.lista) { if (q === p) return s; s += FILA.passo + (this.compagno(q) ? FILA.coppia : 0) } return s }
  /** Il posto di chi arriva adesso. null: la fila è piena, ci si mette dove capita. */
  coda() { this.pulisce(); const V = this.via, s = V ? this.metri(null) : 0; return V && s < V.lunga - FILA.coppia ? V.a(s) : null }
  /** Il posto di chi accompagna: subito dietro il suo. */
  accanto(q) {
    const V = this.via
    if (!V || q.m.piano?.[q.m.n]?.k !== 'bus' || !this.lista.includes(q)) return null
    // Chi segue si ferma fino a 30 cm prima del punto indicato.
    // Se il primo è rimasto indietro, misura da dove si trova davvero.
    const s = this.metri(q), [x,z] = V.a(s), t = V.indietro
    const scarto = (q.corpo.x + this.G.ox - x)*Math.sin(t) + (q.corpo.z + this.G.oz - z)*Math.cos(t)
    return V.a(s + FILA.coppia + lim(scarto, 0, .3))
  }
  /** Il passo «bus». Torna falso se qui non c'è un marciapiede: allora fa gente-paese.js. */
  aspetta(p, dt) {
    const V = this.via; if (!V) return false; const G = this.G, c = p.corpo, m = p.m, b = G.pulmino(), x = c.x + G.ox, z = c.z + G.oz; if (!this.lista.includes(p)) this.pulisce(), this.lista.push(p), m.via = null; else if (this.lista[0] === p) this.pulisce()
    const aperto = b?.porte && b.v < 0.1, primo = this.lista[0] === p
    if (aperto && primo) { // si sale uno per volta: gli altri vengono avanti
      const ora = p.gruppo.capo.t; if (this.quando === undefined || ora - this.ultima > 6) this.quando = ora; this.ultima = ora; b.trattieni = ora - this.quando < FILA.trattiene; if (!m.sale_) { m.sale_ = true; m.via = null } const q = G.portiera(b, -1); if (!m.via) { m.via = [[x, z], q]; m.k = 0 } if (G.passo(p, m.via, dt)) { m.sale_ = false; if (this.lista.length < 2) b.trattieni = false; this.lista.shift(); G.avanti(p) } return true
    }
    m.sale_ = false; const s = this.metri(p), q = s < V.lunga ? V.a(s) : null, d = q ? Math.hypot(q[0] - x, q[1] - z) : 0
    if (q && d > (m.fila_ ? 0.32 : 0.16)) { m.fila_ = false; if (!m.via || Math.hypot(m.via[1][0] - q[0], m.via[1][1] - q[1]) > 0.3) { m.via = [[x, z], q]; m.k = 1 } if (G.passo(p, m.via, dt, p.d.passo * 0.75)) { m.fila_ = true } return true }
    m.fila_ = true; m.via = null; c.vx = c.vz = 0; m.v = 0
    const con = this.compagno(p), dietro = this.lista[this.lista.indexOf(p) - 1], vicino = con ?? (dietro && !this.compagno(dietro) && Math.hypot(dietro.corpo.x - c.x, dietro.corpo.z - c.z) < 1.35 ? dietro : null)
    attende(p, dt, { verso: V.verso + 0.5 * (caso(p.seme) - 0.5), strada: V.indietro, con: vicino, stretto: !!con }); if (m.f > 150) { m.fila_ = false; G.avanti(p) } return true
  }
}

// ───────── Fermi, ma vivi
/**
 * Chi sta fermo in piedi: guarda la strada, controlla l'ora, incrocia le braccia, si scalda le mani, scambia due parole con chi ha accanto; fra una cosa e l'altra non fa niente.
 * verso: dove è voltato · strada: da dove arriva quello che aspetta · con: chi ha accanto · stretto: sono insieme, si parlano spesso
 */
export function attende(p, dt, { verso = null, strada = null, con = null, stretto = false } = {}) {
  const c = p.corpo, m = p.m, t = p.t, A = (m.att ??= { che: '', da: t, a: t + 1 + 4 * caso(p.seme * 1.3), n: p.seme % 97, k: 0 }), sci = !!p.d.sci; const dado = () => caso(p.seme * 0.37 + ++A.n * 5.1)
  if (t < A.da) A.a = t
  if (t >= A.a) {
    const L = A.che ? [['', 1]] : [['strada', strada === null ? 0 : 1.2], ['ora', p.rif.bambino ? 0 : 0.9], ['conserte', sci ? 0 : 0.9], ['tasche', sci ? 0 : 0.9], ['soffia', sci ? 0 : 0.6], ['parla', con ? (stretto ? 3.4 : 0.8) : 0]]; let r = dado() * L.reduce((a, q) => a + q[1], 0); for (const [n, w] of L) { A.che = n; if ((r -= w) <= 0) break }
    A.da = t; A.a = t + (A.che === '' ? 1.5 + 6 * dado() : A.che === 'ora' ? 2.7 : A.che === 'strada' ? 2.4 + 2 * dado() : A.che === 'soffia' ? 3.4 : A.che === 'parla' ? 6 + 9 * dado() : 7 + 9 * dado()); A.con = A.che === 'parla' ? con : null
    if (A.con) { const o = (A.con.m.att ??= { n: A.con.seme % 97, k: 0 }); o.che = 'parla'; o.con = p; o.da = t; o.a = A.a + 0.6 }
  }
  // Si smette di parlare quando il vicino si allontana o sale sul bus.
  if (A.con && (A.con.rif.stato !== 'festa' || A.con.allarme ||
      Math.hypot(A.con.corpo.x-c.x, A.con.corpo.z-c.z) > 2.2)) {
    A.con = null; A.che = ''; A.da = t; A.a = t + .5 + caso(p.seme)
  }
  const f = t - A.da, k = onda(0, 0.5, A.a - A.da - 0.5, A.a - A.da, f), T = c.T, o = A.con?.rif.stato === 'festa' ? A.con.corpo : null; c.vx = c.vz = 0
  const giro = o ? Math.atan2(o.x - c.x, o.z - c.z) : verso; if (giro !== null) { let g = gira(giro - c.giro); if (o) g = Math.sign(g) * Math.max(0, Math.abs(g) - 0.35); c.giro += g * Math.min(1, dt * 2.2) } // con chi ha accanto si apre il fianco, non si mette di faccia sull'attenti
  AZIONI[o ? 'parla' : 'sta'](c, t, A.che === 'tasche' || A.che === 'conserte' ? (A.posa ??= {}, A.posa.mani = A.che, A.posa.bicchiere = -1, A.posa) : o ? (A.voce ??= { bicchiere: sci ? 1 : -1 }) : (A.nudo ??= { libere: !sci }))
  if (o) c.guarda(o.x, o.y + 1.58 * (o.k ?? 1), o.z, 0.85 * k * (Math.sin(t * 0.7 + p.seme) > -0.75 ? 1 : 0.2)) // ogni tanto gli occhi vanno altrove
  else if (A.che === 'strada') { c.guarda(c.x + Math.sin(strada) * 20, c.y + 1.3, c.z + Math.cos(strada) * 20, 0.9 * k); T[B.sx] += 4 * k }
  else if (A.che === 'ora') { braccio(c, 0, k, [0.06, 1.19, 0.30], [-0.92, 0.12, 0.2], [0, -0.9, -0.3], 0.35, [1, -0.5, -0.1]); T[B.tx] += 24 * k; T[B.ty] += 8 * k }
  else if (A.che === 'soffia') { const w = 0.012 * Math.sin(t * 11) * k; for (const i of [0, 1]) braccio(c, i, k, [(i ? -1 : 1) * 0.045, 1.37 + (i ? w : -w), 0.21], [(i ? 0.35 : -0.35), 0.85, -0.1], [i ? 1 : -1, 0, 0], 0.3, [1, -0.9, 0]); T[B.tx] += 9 * k; T[B.bocca] = 0.3 * k * (Math.sin(t * 2.4) > 0 ? 1 : 0) }
  return A.che
}
/** Chi cammina con qualcuno ogni tanto lo guarda. o: il corpo dell'altro. */
export function occhiata(p, o) { const c = p.corpo, u = (p.t * 0.13 + caso(p.seme * 2.7)) % 1, k = onda(0, 0.07, 0.24, 0.33, u); if (k > 0.01) c.guarda(o.x, o.y + 1.58 * (o.k ?? 1), o.z, 0.7 * k) }

// ───────── Incrociarsi
/** Come si muove chi gioca, a decimi di secondo: serve a sapere dove sarà. Una volta per quadro. */
export function segui(G, E, dt) { const M = (G.tu_ ??= { x: E.x, z: E.z, vx: 0, vz: 0 }); if (!(dt > 0)) return M; let vx = (E.x - M.x) / dt, vz = (E.z - M.z) / dt; if (Math.hypot(vx, vz) > 12) vx = vz = 0; const k = 1 - Math.exp(-dt * 6); M.vx += (vx - M.vx) * k; M.vz += (vz - M.vz) * k; M.x = E.x; M.z = E.z; return M }
export const LARGO = 0.9, DA = 5.4 // metri fra due busti che si incrociano · da quanto lontano ci si pensa
/**
 * Quanto piegare la strada per passare accanto a chi arriva: + a sinistra o a destra come `lato_` di gente-paese.js, 0 se non serve. `N` ricorda da che parte ci si è messi, così non si balla.
 * (ex, ez): dov'è l'altro, da qui · (dx, dz): dove vado · v: la mia velocità · (ox, oz): la sua · passa(lato): da quella parte c'è posto. N.stretto: 0 … 1, quanto serve girare la spalla.
 */
export function devia(N, ex, ez, dx, dz, v, ox, oz, passa) {
  // La velocità del passo non include la spinta laterale rimasta dal quadro prima.
  N.andatura = v
  const av = ex * dx + ez * dz, fi = ex * dz - ez * dx, chiude = v - (ox * dx + oz * dz); if (av < -0.35 || av > DA + 1 || chiude < 0.15) { N.lato = 0; N.stretto = 0; return 0 }
  if (av > DA) return 0; const tempo = Math.min(4, Math.max(0, av) / chiude), poi = fi + (ox * dz - oz * dx) * tempo
  if (!N.lato) {
    if (Math.abs(poi) > LARGO) { N.stretto = 0; return 0 }
    N.lato = Math.abs(poi) < .14 ? -1 : -Math.sign(poi)
    N.cambiato = false
  }
  // Il marciapiede può finire durante la manovra. Una sola inversione,
  // finché c'è spazio per cambiare lato senza tagliare davanti all'altro.
  N.chiuso = !passa(N.lato)
  if (N.chiuso && !N.cambiato && av > 1.15 && passa(-N.lato)) {
    N.lato *= -1; N.cambiato = true; N.chiuso = false
  }
  const manca = LARGO - (poi * -N.lato); N.stretto = lim((manca + 0.25) / 0.6, 0, 1) * (N.chiuso ? 1 : 1 - liscio(1.3, 2.4, av)) * (1 - liscio(2.2, 3.2, av)); if (manca <= 0 || av < 0) return 0
  if (N.chiuso) return 0 // fra due muri non ci si sposta: ci si mette di taglio
  return N.lato * lim(manca / Math.max(0.45, (av - 0.3) * v / chiude), 0, 0.85) // i metri che faccio io prima di incrociarlo
}
/**
 * Il mezzo passo di lato: se fra poco sarai a meno di `LARGO` ci si toglie davvero, qualunque curva faccia la propria strada (con la sola deviazione, dove la strada gira, ci si sfiorava lo stesso).
 * (ex, ez): dove sei, da qui · (vx, vz): come vado · (ox, oz): come vai · passa(x, z): lì si può stare. Lascia in M i metri al secondo di lato.
 */
export function mezzoPasso(M, N, ex, ez, vx, vz, ox, oz, dt, passa) {
  // Da fermo il corpo non anima i piedi. Non trascinarlo di lato quando
  // il giocatore gli passa davanti, per esempio mentre aspetta sulle strisce.
  const andatura = N.andatura ?? Math.hypot(vx, vz)
  if (andatura <= .08) {
    M.x = M.z = M.lato = 0
    return M
  }
  const rx = ox - vx, rz = oz - vz, vv = rx * rx + rz * rz, t = vv > 0.04 ? -(ex * rx + ez * rz) / vv : 0, l = Math.hypot(ex, ez); let ux = 0, uz = 0
  if (l < 3.4 && t > 0 && t < 1.5) {
    let mx = ex + rx * t, mz = ez + rz * t, m = Math.hypot(mx, mz); const w = Math.sqrt(vv), p = (-rz * mx + rx * mz) / w; if (M.lato && p * M.lato < -0.35) M.lato = 0; const s = M.lato || (m < 0.12 && N.lato ? Math.sign(rx * vx + rz * vz) * N.lato : Math.sign(p)) || 1; M.lato = s // da che parte, rispetto a come ci si avvicina: una volta scelta non si cambia
    const fuori = p * s, manca = LARGO - fuori
    if (manca > 0) {
      for (const g of [1, -1]) {
        mx = rz / w * s * g; mz = -rx / w * s * g
        if (passa(mx, mz) && passa(mx * .5, mz * .5)) {
          // Se cambia lato, misura lo spazio dal nuovo lato, non dal vecchio.
          const passo = Math.min(.85, (LARGO - fuori * g) / Math.max(.3, t))
          ux = mx * passo; uz = mz * passo
          M.lato = s * g
          break
        }
        if (fuori > .25) break
      }
    }
  } else M.lato = 0
  const k = Math.min(1, dt * 7)
  M.x = (M.x ?? 0) + (ux - (M.x ?? 0)) * k
  M.z = (M.z ?? 0) + (uz - (M.z ?? 0)) * k
  // La direzione addolcita può ancora puntare verso il lato appena chiuso.
  const lM = Math.hypot(M.x, M.z)
  if (Math.abs(M.x) + Math.abs(M.z) < .004 || !passa(M.x / lM, M.z / lM) || !passa(.5 * M.x / lM, .5 * M.z / lM)) {
    M.x = M.z = 0
  } else {
    const scala = Math.min(1, (andatura - .08) / lM)
    M.x *= scala; M.z *= scala
  }
  return M
}
/** La spalla dalla parte di chi passa va indietro: il busto si mette di taglio e i piedi continuano. (ex, ez): dov'è chi passa; resta di taglio finché non l'ha passato, prima tornava dritto proprio mentre ci si affiancava. */
export function spalla(p, N, dt, ex = 9, ez = 9) {
  const m = p.m, c = p.corpo, s = Math.sin(c.giro), h = Math.cos(c.giro), lato = ex * h - ez * s, av = ex * s + ez * h, l = Math.hypot(ex, ez); let vuole = (N.stretto ?? 0) * -(N.lato || 0)
  if (l < 1.45 && av > -0.55 && Math.abs(lato) > 0.15) vuole = Math.sign(lato) * Math.max(vuole * Math.sign(lato), 1 - liscio(0.95, 1.45, l)); m.taglio_ = (m.taglio_ ?? 0) + (vuole - (m.taglio_ ?? 0)) * Math.min(1, dt * 7); const k = m.taglio_; if (Math.abs(k) < 0.02) return; c.T[B.sy] += 40 * k; c.T[B.ty] -= 26 * k; c.T[B.sz] += 3 * k }
