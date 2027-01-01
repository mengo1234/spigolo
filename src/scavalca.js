// Scavalcare: davanti a un muretto, una panca, un tavolo o una ringhiera il salto diventa una mano appoggiata e il corpo che passa di là;
// se dietro non si può scendere ma sopra si sta in piedi, ci si issa. Misure e appoggi vengono dai triangoli veri (calpestio.js): niente è segnato a mano.
// Prova: node prove/scavalca.mjs
import { Raycaster, Vector3 } from 'three'
import { limita } from './corpo.js'

const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, tra = (a, b, k) => a + (b - a) * k
const mescola = (a, b, k) => { for (let i = 0; i < b.length; i++) a[i] = tra(a[i] ?? 0, b[i], k); return a }
const ORIGINE = new Vector3(), VERSO = new Vector3(), RAGGIO_ = new Raycaster()
/** Quello che calpestio.js non sente perché ci si vede attraverso. */
const vetri = (G) => { const L = []; G.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.material?.transparent && !o.userData.senzaUrto && o.geometry.attributes.position) L.push(o) }); return L }
export const BASSO = .48, ALTO = 1.3, FONDO = .85 // metri: sotto si salta e basta, sopra non ci si arriva, più spesso di così non si passa oltre con un volteggio

export class Scavalca {
  constructor(pedone) { this.P = pedone; this.via = null; this.fatti = 0 }
  /** Che cosa c'è davanti, guardando verso r: { che, f, b, h, y1, lungo } o null. */
  trova(r, v = 0) {
    this.bordo = false
    const P = this.P, d = P.d, C = P.calp, y = d.y; if (!C.pronto || y == null) return null
    const sx = Math.sin(r), sz = -Math.cos(r), cima = (s, l = 0) => { const q = C.piano(d.x + sx * s - sz * l, d.z + sz * s + sx * l, y, ALTO); return q ? q.y - y : -9 }, arriva = .75 + Math.min(.55, v * .12)
    let f = -1, h = 0; for (let s = .25; s <= arriva; s += .04) { const c = cima(s); if (c > BASSO) { f = s; h = c; break } }
    this.bordo = f >= 0; if (f < 0) return null; let b = f; for (let s = f; s < f + FONDO + .1; s += .04) { const c = cima(s); if (c > BASSO * .8) { b = s; h = Math.max(h, c) } else if (s > b + .12) break }
    if (!this.libero(d.x + sx * f, d.z + sz * f, y + h, [.42, .85])) return null // sopra ci deve passare il corpo
    if (b - f < FONDO) {
      const s = b + .52, x = d.x + sx * s, z = d.z + sz * s, y1 = P.terreno(x, z, y), giu = y - y1; if (giu < 1.3 && giu > -.35 && this.libero(x, z, y1, [.68, 1.08, 1.5]) && !C.spingi({ x, z }, y1) && !P.muro(x, z) && this.strada(sx, sz, f, b, s, h, y1)) return { che: 'oltre', r, f, b, h, y1, lungo: s }
    }
    for (const o of [.36, .5, .26]) { // dove si sta in piedi sopra: se lì c'è qualcosa accanto, un palmo più in là o più in qua
      const s = f + o, x = d.x + sx * s, z = d.z + sz * s, q = C.piano(x, z, y, ALTO + .05); if (!q || Math.abs(q.y - y - h) > .12 || cima(s + .2) < h - .12) continue
      const y1 = q.y; if (this.libero(x, z, y1, [.68, 1.08, 1.5]) && !C.spingi({ x, z }, y1) && !P.muro(x, z) && this.strada(sx, sz, f, s, s, h, y1)) return { che: 'sopra', r, f, b, h, y1, lungo: s }
    }
    return null
  }
  /** Il corpo passa davvero per tutta la strada? Niente porte, finestre (vetro compreso) o persone in mezzo: il bordo sotto una finestra chiusa non è una via. */
  strada(sx, sz, f, b, lungo, h, y1) {
    const P = this.P, d = P.d, C = P.calp, y = d.y; for (let s = Math.max(.1, f - .2); s <= lungo + .01; s += .1) { const su = s <= b + .15 ? y + h : Math.max(y1, y + h - (s - b) * 1.3); for (const a of [.34, .62, .9]) if (C.tocca(d.x + sx * s, su + a, d.z + sz * s, .15)) return false }
    for (const g of P.M.persone?.gruppi ?? []) if (g.pronto) for (const p of g.gente) { const q = p.rif, a = (q.x - d.x) * sx + (q.z - d.z) * sz, l = Math.abs((q.z - d.z) * sx - (q.x - d.x) * sz); if (q.stato !== 'via' && a > 0 && a < lungo + .6 && l < .62 && Math.abs((q.y ?? y) - y) < 1.8) return false }
    const da = ORIGINE.set(d.x, y + h + .6, d.z), R = RAGGIO_; R.set(da, VERSO.set(sx, 0, sz)); R.near = 0; R.far = lungo + .3
    for (const G of C.attorno?.(d.x, d.z) ?? []) { const L = G.userData.vetri ??= vetri(G); if (L.length && R.intersectObjects(L, false).length) return false } return true
  }
  libero(x, z, y, alt) { const C = this.P.calp; return !alt.some((a) => C.tocca(x, y + a, z, .2)) }
  /** Chi preme il salto passa prima di qui. Torna vero se si scavalca. */
  prova(v) {
    const P = this.P, d = P.d; if (this.via || P.volo || P.porta || P.legato > 0 || d.caduta || d.scena || P.semplice?.()) return false
    const r = v > .6 ? Math.atan2(P.vx, -P.vz) : d.rotta, obliquo = Math.abs(Math.atan2(Math.sin(r - d.rotta), Math.cos(r - d.rotta))) > .2, q = this.trova(r, v) ?? this.trova(r, v + 1.2) ?? this.trova(r + .13, v) ?? this.trova(r - .13, v) ?? (obliquo ? this.trova(d.rotta, v) ?? this.trova(d.rotta, v + 1.2) : null); if (!q) return false // un bordo preso di striscio non deve far fallire il gesto; chi ci struscia contro va di lato, ma guarda l'ostacolo
    const forza = 1 - .3 * (P.fiacco ?? 0); q.t = 0; q.v = v; q.x = d.x; q.z = d.z; q.y = d.y; q.lato = (P.passi.fase ?? 0) < .5 ? 1 : -1
    q.T = (q.che === 'oltre' ? limita(q.lungo / Math.max(2.3, v * .92), .46, .85) + .12 * q.h : .62 + .38 * q.h) / forza; this.via = q; this.fatti++; P.vx = P.vz = P.vy = 0; P.suoni?.('salto', .4); return true
  }
  /** Quanto si è avanti e a che quota, al tempo k (0..1) del gesto. */
  dove(q, k) {
    if (q.che === 'sopra') return [q.lungo * (.12 * liscio(0, .3, k) + .88 * liscio(.42, .96, k)), tra(q.y, q.y1, liscio(.2, .78, k))]
    const mezzo = limita((q.f + q.b) / 2 / q.lungo, .25, .75), a = Math.sin(Math.PI * k ** (Math.log(.5) / Math.log(mezzo))); return [q.lungo * k, tra(q.y, q.y1, liscio(mezzo, 1, k)) + Math.max(0, q.h - .2) * Math.sin(a * Math.PI / 2) ** 1.15]
  }
  passo(dt) {
    const q = this.via, P = this.P, d = P.d; q.t += dt; const k = Math.min(1, q.t / q.T), [s, y] = this.dove(q, k), sx = Math.sin(q.r), sz = -Math.cos(q.r)
    d.x = q.x + sx * s; d.z = q.z + sz * s; d.y = y; d.rotta += Math.atan2(Math.sin(q.r - d.rotta), Math.cos(q.r - d.rotta)) * Math.min(1, dt * 14); P.volo = Math.max(1e-4, q.t); P.vy = 0; d.s = -d.z; P.w = P.manca = 0; d.v = q.lungo / q.T
    if (!q.mano && k > .25) { q.mano = true; P.suoni?.('passo', .35, d) }
    if (k < 1) return null
    const v = q.che === 'oltre' ? limita(q.v * .92, 1.4, 4.4) : .5; this.via = null; P.volo = P.vy = 0; P.vx = sx * v; P.vz = sz * v; d.v = v; d.y = P.terreno(d.x, d.z, d.y, .3); P.botta = q.che === 'oltre' ? .32 : .12; P.passi.metti(P.stato()); for (const i of [0, 1]) P.posato(i, P.passi.p[i], 1.2); return null
  }
  /** Sopra la posa del salto. Le mani stanno dove hanno preso, mentre il corpo va. */
  posa(F, mira = 0) {
    const q = this.via; if (!q) return F; const k = Math.min(1, q.t / q.T), [s, y] = this.dove(q, k), l = q.lato, su = q.y + q.h - y; F.fissi = null; F.a[1] = tra(.90, .865, k) // si stacca e si atterra con le ginocchia morbide
    if (q.che === 'oltre') {
      const w = liscio(0, .26, k) * (1 - liscio(.74, 1, k)), presa = liscio(.06, .24, k) * (1 - liscio(.62, .84, k)), apre = liscio(.55, .9, k) * (1 - liscio(.9, 1, k))
      mescola(F.a, [-l * .1, .62, .02], w); mescola(F.su, [l * .46, .70, -.54], w); mescola(F.fr, [-l * .12, -.5, -.86], w); mescola(F.te, [16, -l * 10, 0], w)
      for (const i of [0, 1]) { const g = i ? 1 : -1, avanti = g === -l; mescola(F.p[i], [-l * (avanti ? .46 : .30), avanti ? .46 : .44, (avanti ? -.34 : .02) - .24 * apre], w); mescola(F.sc[i], [-l * .3, .15 - .3 * apre, -.94], w); mescola(F.gi[i], [-l * .7, .7, -.8], w) }
      const a = l > 0 ? 1 : 0; mescola(F.m[a], [l * .34, su + .05, s - (q.f + q.b) / 2], presa); mescola(F.g[a], [l * .9, .1, .6], presa); const o = w * (1 - mira); mescola(F.m[1 - a], [-l * .52, 1.06, -.16], o); mescola(F.g[1 - a], [-l * .8, -.3, .4], o)
    } else {
      const w = liscio(0, .18, k) * (1 - liscio(.84, 1, k)), presa = liscio(.02, .16, k) * (1 - liscio(.62, .84, k)), a = l > 0 ? 1 : 0, sale = liscio(.34, .6, k), segue = liscio(.56, .86, k)
      mescola(F.a, [0, tra(.80, .66, liscio(.3, .6, k)), .06], w); mescola(F.su, [0, .84, -.54], w); mescola(F.fr, [0, -.54, -.84], w); mescola(F.te, [14, 0, 0], w)
      for (const i of [0, 1]) { const g = i ? 1 : -1; mescola(F.m[i], [g * .24, su + .05, s - q.f - .1], presa); mescola(F.g[i], [g * .8, .25, .55], presa)
        const z = (v) => s - v, primo = i === a, e = primo ? sale : segue, arco = Math.sin(Math.PI * e) * .12; mescola(F.p[i], [g * .13, tra(Math.max(-.2, q.y - y) + .1, su + .1, e) + arco, tra(z(Math.min(s - .12, q.f - .3)), z(q.f + .24), e)], w); mescola(F.sc[i], [g * .12, tra(-.45, .02, e), -.9], w); mescola(F.gi[i], [g * .35, .35, -1], w) }
    }
    return F
  }
}
