// In acqua: il tonfo, si torna su, si nuota coi vestiti pesanti in qualunque direzione e si esce dal bordo del ghiaccio: mani sull'orlo, spinta, pancia, ginocchio, in piedi.
// Vive dentro a-piedi.js (`mondo.pedone.nuoto`): stessi comandi, stessa camera, stesso corpo. Non si annega: chi non fa niente, o non ne ha più, viene portato piano a riva.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { posaIdeale, BRACCIA } from './sciatore.js'
import { posaDi } from './tavola-scena.js'
import { misto } from './posa-piedi.js'
import { brivido } from './gelo.js'
import { vivo } from './vivo.js'

export const NUOTA = { piano: 1.1, forte: 1.55, stanco: 0.55, gira: 2.1, fatica: 1.6, attesa: 5, esce: 2.7 } // fatica: quanto costa un secondo di bracciate (le unità sono quelle dei salti di fiato.js)
const H = 1.5, giro = (a) => Math.atan2(Math.sin(a), Math.cos(a)), liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, caso = (a, b) => a + Math.random() * (b - a), tra = (a, b, k) => a + (b - a) * k
const PIATTO = { altezza: () => 0, normale: () => PIATTO.n, n: new THREE.Vector3(0, 1, 0) }
// Il corpo che esce dall'acqua: secondo · metri dal bordo · bacino sull'acqua · quanto è steso (gradi) · piede sotto (0 dietro, 1 sotto il bacino)
const ESCE = [[0, -0.42, -0.5, 14, 0], [0.5, -0.4, -0.58, 10, 0], [1.05, -0.2, -0.06, 42, 0], [1.55, 0.35, 0.17, 84, 0], [2.05, 0.8, 0.42, 58, 0.55], [2.7, 1.15, 0.975, 4, 1]]
/** La bracciata a rana di chi ha addosso i vestiti zuppi: mani avanti insieme a pelo d'acqua, si aprono larghe, tornano sotto il mento. */
const rana = (l, c, avanti) => { const a = Math.cos(c), b = Math.sin(c), apre = Math.max(0, b); return [l * (0.27 - 0.13 * a + 0.36 * apre), H + 0.01 - 0.12 * apre - 0.05 * Math.max(0, -b), -avanti - 0.34 - 0.2 * a] } // `avanti`: dove stanno le spalle
const chiave = (t) => { let i = 0; while (i < ESCE.length - 2 && ESCE[i + 1][0] < t) i++; const a = ESCE[i], b = ESCE[i + 1], k = liscio(a[0], b[0], t); return a.map((v, j) => tra(v, b[j], k)) }

export class Nuoto {
  constructor(P, lago, { vx = 0, vz = 0, giu = 1.5 } = {}) {
    Object.assign(this, { P, L: lago, fase: 'nuota', t: 0, vx, vz, off: 0, w: -Math.min(3.4, giu + 0.6), ciclo: 0, incl: 0, quieto: 0, tocca: 0, sotto: 0, bolle: 0, forza: 0, stile: 0, auto: false }); const d = P.d; d.y = lago.livello - H; d.v = Math.hypot(vx, vz)
    P.volo = P.vy = P.carico = 0; P.porta = null; P.fuso = null; P.suolo = P.duro = ''
  }
  get stanco() { return (this.P.fiacco ?? 0) >= 0.7 }
  /** Un passo: m come per chi cammina (levette, tastiera o corpo che marcia sul posto). */
  passo(m, dt) {
    const { P, L } = this, d = P.d; dt = Math.min(dt, 0.05); this.t += dt; P.t += dt; d.immune = Math.max(d.immune ?? 0, 0.6); d.derapata = d.sbando = d.giro = d.piega = d.spazza = d.spigolo = d.raccolto = 0; d.corsa = undefined; d.fresca = d.affondo = d.gelo = 0; d.caduta = null; d.vy = 0
    d.aria = this.finito() ? 1e-3 : 0 // il finale di chi non ha più forze aspetta che sia a riva (sopravvivi.js)
    if (this.fase === 'esce') this.esci(dt); else this.nuota(m, dt)
    d.s = -d.z; P.vx = this.vx; P.vz = this.vz; this.L.M.piste.vicina(d.x, d.z, d.dove); d.ripido = 0; P.corpoY = L.livello - 0.92 + 0.35 * Math.max(-1, Math.min(0, this.off)) + (this.fase === 'esce' ? 0.92 * liscio(0.6, 2.6, this.te) + (this.alto ?? 0) : 0); P.guida(dt, m?.passo ?? null); return null
  }
  finito() { return (this.P.fiacco ?? 0) >= 0.99 }
  nuota(m, dt) {
    const { P, L } = this, d = P.d, legato = d.trattieni || d.scena; d.trattieni = false; const c = legato ? null : m?.passo ?? (m?.leva ? null : P.marcia.leggi(m, dt)); if (c?.gira) P.yaw += c.gira * 1.6 * dt
    let q = Math.min(1, Math.hypot(c?.x ?? 0, c?.y ?? 0)), verso = P.yaw + Math.atan2(c?.x ?? 0, c?.y ?? 0); if (q < 0.06) q = 0
    // su e giù: il tonfo porta sotto, i vestiti e l'aria riportano su
    const era = this.off; this.w += (-7.2 * this.off - 2.6 * this.w) * dt; this.off = Math.min(0.1, this.off + this.w * dt); const sotto = this.off < -0.3; if (sotto) this.sotto += dt; else if (era < -0.3) { L.schizza(d, 14, 0.6); vivo.manda('acqua', { che: 'riemerge', x: d.x, z: d.z, forza: 0.5 }) }
    if (sotto && (this.bolle += dt * 40) > 1) { for (; this.bolle > 1; this.bolle--) { const a = Math.random() * 6.283, r = Math.random() * 0.45; this.bolle > 1.5 || Math.random() < 0.7 ? L.gocce.goccia(d.x + Math.cos(a) * r, L.livello + 0.01, d.z + Math.sin(a) * r, 0, caso(0.15, 0.6), 0, caso(0.006, 0.016), L.livello - 0.03) : L.gocce.chiazza(d.x + Math.cos(a) * r, L.livello, d.z + Math.sin(a) * r, 0, 0, caso(0.15, 0.3), 1.6) } }
    // chi non tocca niente o è sfinito va piano verso l'uscita più vicina
    this.quieto = q ? 0 : this.quieto + dt; const auto = this.auto = !legato && (this.finito() || this.quieto > NUOTA.attesa); if (auto && !(q && !this.finito())) { const [a, b] = L.fuori(d.x, d.z); verso = Math.atan2(a, -b); q = 0.7 }
    const piena = this.stanco ? NUOTA.stanco : auto ? 0.7 : c?.corri ? NUOTA.forte : NUOTA.piano, e = q ? giro(verso - d.rotta) : 0; d.rotta += limita(e, -NUOTA.gira * dt, NUOTA.gira * dt); const va = sotto ? 0 : piena * q * (0.35 + 0.65 * Math.max(0, Math.cos(e))), onda = 1 + 0.22 * Math.sin(this.ciclo * 2) * liscio(0.3, 0.9, d.v)
    const k = 1 - Math.exp(-dt * 1.7), sx = Math.sin(d.rotta) * va * onda, sz = -Math.cos(d.rotta) * va * onda, v0 = Math.hypot(this.vx, this.vz), tira = 1 / (1 + 0.75 * Math.max(0, v0 - 1.6) * dt); this.vx = this.vx * tira + (sx - this.vx * tira) * k; this.vz = this.vz * tira + (sz - this.vz * tira) * k; d.v = Math.hypot(this.vx, this.vz)
    this.forza += ((q ? Math.min(1, piena * q / NUOTA.piano) : 0) - this.forza) * Math.min(1, dt * 3); const corre = c?.corri && !this.stanco && q ? 1 : 0; this.stile += (corre - this.stile) * Math.min(1, dt * 1); this.ciclo += dt * tra(3.1, 4.3 + 1.3 * this.stile, this.forza); this.incl += (tra(8, 60 + 8 * corre, liscio(0.15, 0.9, d.v)) - this.incl) * Math.min(1, dt * 2.6)
    if (q && !auto) P.saltati = (P.saltati ?? 0) + dt * NUOTA.fatica * (1 + corre); this.spuma(dt)
    this.muovi(dt, q, verso)
    d.y = L.livello - H + Math.min(0, this.off)
  }
  /** Avanti finché c'è acqua; contro il bordo ci si aggrappa, contro un mezzo si gira attorno. */
  muovi(dt, q, verso) {
    const { P, L } = this, d = P.d, x0 = d.x, z0 = d.z; let x = x0 + this.vx * dt, z = z0 + this.vz * dt; const G = L.peso.G, u = G.ingombra?.(x, z, null); if (u) { const a = x - u[0], b = z - u[1], l = Math.hypot(a, b) || 1; x += a / l * dt * 1.6; z += b / l * dt * 1.6; const v = (this.vx * a + this.vz * b) / l; if (v < 0) { this.vx -= a / l * v; this.vz -= b / l * v } }
    if (L.aperta(x, z)) { d.x = x; d.z = z; this.tocca = Math.max(0, this.tocca - dt); return }
    // il bordo: si scorre lungo l'orlo, e se si spinge verso il ghiaccio si esce
    if (L.aperta(x, z0)) { d.x = x; this.vz *= 0.5 } else if (L.aperta(x0, z)) { d.z = z; this.vx *= 0.5 } else { this.vx *= 0.4; this.vz *= 0.4; if (!L.aperta(x0, z0)) return this.aggrappa(this.uscita(x0, z0, verso)) }
    this.tocca += dt; if (this.off > -0.25 && this.t > 0.6 && (q || this.tocca > 0.5)) { const a = this.uscita(d.x, d.z, verso); if (a) this.aggrappa(a) }
  }
  /** Il verso in cui uscire: verso riva, o dove si sta spingendo, purché due passi più in là il ghiaccio regga. */
  uscita(x, z, verso) {
    const { L } = this, [a, b] = L.fuori(x, z), R = Math.atan2(a, -b); for (const [largo, alto] of [[1.5, 0.5], [2.6, 3]]) for (const k of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8]) { const r = R + k * Math.PI / 8, s = Math.sin(r), c = -Math.cos(r); let l = 0.1; while (l < largo + 0.1 && L.aperta(x + s * l, z + c * l)) l += 0.1; if (l > largo) continue; const X = x + s * (l + 1.15), Z = z + c * (l + 1.15); if (!L.aperta(X, Z) && !L.aperta(x + s * (l + 0.6), z + c * (l + 0.6)) && !L.peso.G.ingombra?.(X, Z, null)) { const su = L.quota(X, Z, L.M.altezza(X, Z)) - L.livello - 0.02; if (su < alto) return { r, l, x: x + s * l, z: z + c * l, su: Math.max(0, su) } } } return null
  }
  aggrappa(a) {
    const { P, L } = this, d = P.d; if (!a) { const [u, w] = L.fuori(d.x, d.z); d.x += u * 0.02; d.z += w * 0.02; return } // non succede sul lago vero; in ogni caso non ci si pianta
    this.fase = 'esce'; this.te = 0; this.prima = this.copia(P.F); this.e = a; this.da = { x: d.x, z: d.z, r: d.rotta, incl: this.incl, bac: P.F.a[1] }; this.vx = this.vz = 0; d.v = 0; vivo.manda('acqua', { che: 'bordo', x: a.x, z: a.z, forza: 0.4 })
  }
  esci(dt) {
    const { P, L, e } = this, d = P.d, lento = this.stanco ? 0.7 : 1, era = this.te; this.te += dt * lento; this.off += (0 - this.off) * Math.min(1, dt * 5); this.w = 0; const [, s, su] = chiave(this.te), w = liscio(0, 0.4, this.te), x = e.x + Math.sin(e.r) * s, z = e.z - Math.cos(e.r) * s
    d.x = tra(this.da.x, x, w); d.z = tra(this.da.z, z, w); d.rotta = this.da.r + giro(e.r - this.da.r) * w; this.alto = e.su * liscio(0.9, 2.6, this.te); d.y = L.livello - H + this.alto + Math.max(0, su + 0.5); d.v = 0
    if (era < 1 && this.te >= 1) L.schizza(d, 20, 0.7); if (this.te > 1 && this.te < 2.6 && Math.random() < dt * 22) L.schizza(d, 1, 0.25); if (this.te >= NUOTA.esce) this.finisci()
  }
  copia(F, giu = 0) { const C = {}; for (const k of ['m', 'g', 'p', 'gi', 'sc']) C[k] = F[k].map((v) => [v[0], k === 'm' || k === 'p' ? v[1] - giu : v[1], v[2]]); return C }
  finisci() { const { P, L } = this, d = P.d; P.nuoto = null; P.raccordo = { F: this.copia(P.F, H + 0.02), t: 0 }; d.aria = 0; d.y = L.quota(d.x, d.z, L.M.altezza(d.x, d.z)); P.vx = P.vz = P.vy = P.volo = P.w = P.manca = 0; d.v = 0; P.corpoY = d.y; P.attesa = 0; P.passi.metti(P.stato()); P.ultimo = { x: d.x, z: d.z, y: d.y }; vivo.manda('acqua', { che: 'fuori', x: d.x, z: d.z, forza: 0.5, secondi: this.t }) }

  spuma(dt) {
    const { P, L } = this, d = P.d, sp = L.gocce; if (this.off < -0.3) return; if (d.v > 0.5) L.solco(dt, d.x - Math.sin(d.rotta) * 0.35, d.z + Math.cos(d.rotta) * 0.35, 0.34, 0.5 + 0.3 * this.stile); if ((this.onda = (this.onda ?? 0) - dt) < 0) { this.onda = caso(0.32, 0.5); const l = (this.mano = -(this.mano ?? 1)) * 0.4, a = 0.35 + 0.3 * this.forza; L.onda(d.x + Math.sin(d.rotta) * a + Math.cos(d.rotta) * l, d.z - Math.cos(d.rotta) * a + Math.sin(d.rotta) * l, 0.45 + 0.55 * this.forza) } const s = Math.sin(d.rotta), c = -Math.cos(d.rotta); if (Math.random() < dt * (3 + 26 * this.forza)) { const l = Math.random() < 0.5 ? 1 : -1, die = Math.random() < 0.45 ? -0.95 : 0.55; sp.goccia(d.x + s * die - c * l * 0.24, L.livello + 0.02, d.z + c * die + s * l * 0.24, this.vx * 0.5 - c * l * 0.4 + caso(-0.3, 0.3), caso(0.5, 1.5), this.vz * 0.5 + s * l * 0.4 + caso(-0.3, 0.3), caso(0.004, 0.011), L.livello - 0.04) }
  }

  // ───────── Il corpo
  /** Il fotogramma: l'origine sta 1,5 m sotto il pelo dell'acqua, lo stesso formato di caduta.js (x a destra, y in su, −z avanti). */
  fotogramma(F) {
    F.fissi = F.fusi = null; F.libere = false; const T = this.L.gelo.t, trema = this.L.gelo.tremore; let bac, incl, avanti = 0
    if (this.fase === 'esce') { const [, , su, st, sotto] = chiave(this.te); const w = liscio(0, 0.4, this.te); bac = tra(this.da.bac, H + su, w); incl = tra(this.da.incl, st, w); this.sullOrlo(F, bac, incl, sotto) } else {
      const f = this.forza, respira = 0.03 * Math.sin(this.t * 1.5), c = this.ciclo, k = liscio(14, 48, this.incl); bac = H - tra(0.3, 0.21, k) + Math.max(-1.5, this.off) + respira; incl = this.incl; const a = incl * Math.PI / 180, S = Math.sin(a), C = Math.cos(a), gambe = a * 1.12
      this.tronco(F, bac + 0.045 * f * Math.sin(c + 0.4), a - 0.09 * f * Math.sin(c + 0.4)) /* tirando il petto sale, scivolando scende */; const P = (u, l, da) => [l, bac + C * u - S * da, -S * u - C * da] // u lungo il busto, da: davanti al petto
      for (const i of [0, 1]) {
        const l = i ? 1 : -1, b = c + (i ? Math.PI : 0), su = Math.sin(b), av = Math.cos(b), via = c * 1.0 + (i ? 0.5 : -0.5)
        const fermo = P(0.18 + 0.05 * Math.sin(via), l * (0.42 + 0.13 * Math.sin(via * 1)), 0.3 + 0.08 * Math.cos(via)), cane = rana(l, c, S * 0.52) /* una bracciata sola anche a tutta forza, solo più svelta: con scarponi, zaino e giacca zuppa lo stile libero non regge, e nel cambio il gomito si ribaltava */; F.m[i] = misto(fermo, cane, f); if (F.m[i][1] < 0.1) F.m[i][1] = 0.1; if (F.m[i][1] > H - 0.075) F.m[i][1] = H - 0.075 /* la mano rema tutta sotto il pelo: a cavallo della superficie il polso spariva e le dita restavano fuori da sole */; F.g[i] = [l * 0.8, -0.6, 0.4]
        // le gambe: a rana lenta da fermi, a forbice corta coi scarponi pesanti mentre si va
        const g1 = Math.sin(c * 1.6 + (i ? Math.PI : 0)), lungo = 0.8 - 0.1 * Math.abs(g1), ap = 0.12 + 0.12 * (1 - f) * (0.5 + 0.5 * Math.sin(via)), an = gambe + 0.3 * g1 - 0.15; F.p[i] = [l * ap, Math.max(0.08, bac - Math.cos(an) * lungo), Math.sin(an) * lungo]; F.gi[i] = [l * 0.25, tra(0, -0.9, k), tra(-1, -0.45, k)]; F.sc[i] = [l * 0.15, tra(-0.35, -0.95, k), tra(-0.94, -0.1, k)]
      }
    }
    if (trema > 0.02) { for (const i of [0, 1]) for (let j = 0; j < 3; j++) F.m[i][j] += 0.006 * trema * brivido(T, i * 3 + j); F.te[0] += trema * brivido(T, 7) } F.k = 1; F.sganci = [1, 1]; F.cadute = [0, 0]; F.nascosta = true; return F
  }
  tronco(F, y, a, rolla = 0) { const S = Math.sin(a), C = Math.cos(a), r = Math.sin(rolla); F.a = [0, y, 0]; F.su = [0, C, -S]; F.fr = [r, -S * Math.cos(rolla), -C]; F.te = [limita(a * 57.3 * 0.95, 0, 66), rolla * 40] /* più il busto si stende, più il viso si alza: si guarda dove si va */ }
  /** Sul bordo: le mani restano ferme sull'orlo finché il corpo non le ha passate. */
  sullOrlo(F, bac, gradi, sotto) {
    const a = gradi * Math.PI / 180, t = this.te, [, s] = chiave(t), S = Math.sin(a), C = Math.cos(a); this.tronco(F, bac, a); const orlo = H + 0.1, w = liscio(0, 0.62, t), passa = liscio(1.45, 1.9, t), fine = liscio(2.15, 2.7, t)
    for (const i of [0, 1]) {
      const l = i ? 1 : -1, ferma = [l * 0.25, orlo, -(0.16 - s)], dopo = [l * 0.24, orlo, -S * 0.5 - 0.22], fianco = [l * 0.31, bac - 0.1, -0.05]; const m = misto(misto(ferma, dopo, passa), fianco, fine); F.m[i] = m; F.g[i] = [l * 0.75, tra(0.35, -0.3, fine), 0.65]
      const b = tra(a * 0.95 - 0.1, 0, fine), scalcia = 0.16 * Math.sin(t * 9 + i * Math.PI) * (1 - liscio(1.2, 1.7, t)), gin = i ? sotto : liscio(0.75, 1, sotto), su = F.a[1], steso = [l * 0.11, Math.max(t > 1.5 ? H + 0.1 : 0.1, su - Math.cos(b + scalcia) * 0.8), Math.sin(b + scalcia) * 0.8], sottoCorpo = [l * 0.11, H + 0.095, i ? -0.06 : 0.12 * (1 - fine)]
      F.p[i] = misto(steso, sottoCorpo, liscio(0, 0.55, gin)); F.gi[i] = [l * 0.15, tra(-0.6, 0.2, fine), tra(-0.6, -1, fine)]; F.sc[i] = [l * 0.1, tra(-0.8, 0, Math.max(gin, fine)), -1]
    }
    if (w < 1 && this.prima) for (const k of ['m', 'g', 'p', 'gi', 'sc']) for (const i of [0, 1]) misto(F[k][i], this.prima[k][i], 1 - w) // dalle bracciate alla presa sull'orlo, senza scatti
  }
  disegna(scena, dt) {
    const { P, L } = this, d = P.d, tu = scena.tu, F = P.F; P.scena = scena; tu.chi = d; tu.gruppo.rotation.order = 'XYZ'; const T = d.attrezzo === 'tavola' ? posaDi(scena).T : null; T?.metti(true); if (T) T.gruppo.visible = false; else scena.posaT?.T.metti(false); P.spoglia(tu, true); P.sottoPiede = null
    this.fotogramma(F); const p = { ...posaIdeale(0), rotta: 0, spigolo: 0, tempo: scena.t, vento: 0, braccia: BRACCIA, sparisce: [1, 1], mani: ['sciolta', 'sciolta'], scalzo: 1, caduto: F }; tu.applica(p); if (T) T.segui(P.sotto ??= { aperti: [1, 1], centro: new THREE.Vector3(0, -9, 0), q: new THREE.Quaternion(), z: [-0.27, 0.27], gira: [0, 0] })
    tu.colloca(d.x, d.z, PIATTO, d.rotta, L.livello - H + (this.alto ?? 0)); tu.gruppo.updateMatrixWorld(true); const fx = scena.fxAp; fx.trAp?.azzera?.(); fx.solchi?.azzera?.(); fx.tr?.azzera?.(); fx.zolle?.aggiorna(dt, 0); fx.sp?.scorre?.(); P.inquadra(scena, dt)
  }
}
