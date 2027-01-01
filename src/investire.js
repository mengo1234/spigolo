// Chi finisce sotto un mezzo, o vicino a uno scoppio vero. Il corpo è quello coi muscoli delle botte (lotta.js, corpo-attivo.js): qui si decide quanta velocità prende,
// in che punto, e che cosa cede. La motoslitta falcia le gambe e lancia; il gatto spinge giù e ci passa sopra: quello che finisce sotto un cingolo resta schiacciato lì.
// Bambini, allievi e maestri non arrivano mai qui (`protetto`), i carabinieri si fanno male ma restano interi. Col sangue spento non si stacca niente.
import { sdraia } from './arti-fini.js'
import * as THREE from 'three'
import { protetto } from './armi.js'
import { limita } from './corpo.js'
import { ARTI, Arti } from './arti.js'
import { Pestaggio } from './pestaggio.js'
import { dice } from './gente-pista.js'
import { GRANELLO, NUVOLA } from './spruzzi.js'
import { vivo } from './vivo.js'

const N = 14, PASSO = 1 / 120, tra = (x, y) => x + Math.random() * (y - x), a = new THREE.Vector3(), b = new THREE.Vector3(), QUALI = Object.keys(ARTI)
/** I cingoli: da dove a dove, di lato e in lungo (m, dal centro del gatto). E a che velocità si fa male chi. */
export const CINGOLI = { da: 0.55, a: 2.02, su: 2.55, giu: -2.55, luce: 0.34 }
export const SOGLIE = { cade: 1.4, rompe: 4, stacca: 12.5, uccide: 11, lama: 6 } // lama: sotto questa velocità la lama bassa raccoglie invece di investire; il gatto al massimo fa 5,6, quindi raccoglie sempre
const DOLORE = { gamba: ['La gamba! La gamba!', 'Non la sento più…', 'Aiutatemi!'], braccio: ['Il braccio! Il mio braccio!', 'Aiuto… il braccio…', 'Chiamate qualcuno!'], altro: ['Non mi muovo…', 'Aiuto…', 'Chiamate il soccorso…'] }

export class Investire {
  constructor(G) { this.G = G; this.arti = new Arti(G.M); this.scie = []; this.gravi = new Set() }
  get M() { return this.G.M } get lotta() { return this.M.lotta }
  /** Il corpo di uno, preso in mano dai muscoli. null se da qui è solo una figurina: allora vale la caduta di sempre. */
  corpo(tipo, n, S) {
    const L = this.lotta, az = S?.R.extra.azione; if (!L || !az?.vale || !n || protetto(n)) return null; if (n.lotta && !n.lotta.morto) return n.lotta
    this.az = az; this.S = S; this.arti.sangue = az.sangue; L.S = S; let v = null; try { v = L.prendi(tipo, n, az) } catch (e) { console.warn('[investire]', e) } return v
  }
  chi(v) { const o = v.o ?? v.p; return { P: v.c.posa, riga: o.riga, maglie: v.o ? [v.o.maglie[v.o.L ?? 1], v.o.maglie[1], v.o.maglie[0]] : [v.p.maglie[0], v.p.maglie[1], ...(v.p.gruppo.maglia ?? [])], righe: this.M.persone?.righe, spec: o.spec } }
  pelle(v) { return (v.botte ??= new Pestaggio(v, this.az)).pelle }
  puoi(v) { return !v.n?.servizio && !!this.az?.sangue.acceso }

  /** Va giù con la velocità che serve. f(altezza 0..1, punto) → [verso la spinta, in su, di fianco] in m/s; x, z: il verso, nel mondo. */
  lancia(v, x, z, f, come = 'tronco') {
    const R = v.R, c = v.c, w = v.verso(x, z), A = R.corpo(); if (v.o) sdraia(v.o, true); v.scatta?.({ che: 'spinta' }); R.dove = 'petto'; if (c.leva) c.leva = null; if (!R.giu) R.crolla({ come, x: w[0], z: w[1], forza: 0 }); A.dorme = false; A.fermo = 0; A.svelto = 19; A.a = 0; A.t = 0
    const y0 = c.suolo(c.x, c.z); for (let i = 0; i < N; i++) { const j = i * 3, h = limita((A.p[j + 1] - y0) / (1.6 * c.k), 0, 1.1), [av, su, la] = f(h, i); A.o[j] = A.p[j] - (w[0] * av - w[1] * la) * PASSO; A.o[j + 1] = A.p[j + 1] - su * PASSO; A.o[j + 2] = A.p[j + 2] - (w[1] * av + w[0] * la) * PASSO } R.vx = R.vz = 0; R.toccato = false; return A
  }
  /** Quanto si è fatto male, tutto insieme. rotti, via: quanti arti; muore: non si rialza. */
  male(v, { rotti = 0, via = 0, quali = null, muore = false, vx = 0, vy = 2, vz = 0, k = 1 } = {}) {
    const R = v.R, si = this.puoi(v), C = this.chi(v), P = C.P, L = (quali ?? QUALI).slice().sort(() => Math.random() - 0.5); let peggio = null
    for (const q of L) { if (via > 0 && si && !this.arti.via(P, q)) { via--; const p = this.arti.stacca(C, q, [vx * tra(0.5, 1.1) + tra(-1.8, 1.8), Math.max(0.4, vy) * tra(0.6, 1.3), vz * tra(0.5, 1.1) + tra(-1.8, 1.8)]); if (p) { peggio = q; this.spezza(v, q, vx, vz, k) } else if (this.arti.rompi(C, q)) peggio ??= q } else if (rotti > 0 && this.arti.rompi(C, q)) { rotti--; peggio ??= q; this.crac(v, 0.8) } }
    if (si) { const B = v.botte ??= new Pestaggio(v, this.az); B.viso = Math.max(B.viso, 1.2 + 2 * k); B.perde = Math.max(B.perde, limita(0.35 + 0.5 * k, 0, 1)) } R.vita = Math.min(R.vita, 0.2)
    if (muore && si) this.muori(v); else if (peggio) this.grave(v, peggio); else R.resta = Math.max(R.resta, tra(3, 6)); return peggio
  }
  /** Con un arto rotto o perso non ci si rialza: si resta lì, svegli, finché arriva qualcuno. Chi perde troppo sangue si spegne. */
  grave(v, q) { const R = v.R; R.resta = 1e9; R.come = R.come === 'floscio' ? 'tronco' : R.come; v.grave = true; v.spento?.(); const via = this.arti.via(v.c.posa, q); this.gravi.add({ v, che: ARTI[q].dice, t: 0, parla: tra(0.7, 1.6), fine: via ? tra(26, 48) : 1e9, via }) }
  muori(v) { const R = v.R; if (R.morto) return; const w = v.verso(0, 1); v.botte?.muore(); R.muore(w[0], w[1]); v.spento?.(); if (this.lotta.turno === v) this.lotta.turno = null; this.lotta.suoni('rantolo', 0.8, v) }
  spezza(v, q, vx, vz, k) {
    const S = this.az.sangue, P = v.c.posa, g = P.guasti?.find((g) => g.arto === q), padre = g?.tappo?.parent; if (!g || !padre) return; this.arti.moncone(g, a, padre); const l = Math.hypot(vx, vz) || 1; S.schizzo(a.x, a.y, a.z, vx / l, 0.25, vz / l, limita(0.8 + 0.5 * k, 0.6, 1.5), 'busto')
    b.copy(g.verso).transformDirection(padre.matrixWorld); S.ferisci(this.pelle(v), a.clone().addScaledVector(b, 0.3), b.clone().negate(), { raggio: 0.12, esce: false, cola: 0.1 }); g.t = 0; this.crac(v, 1.3)
  }
  crac(v, k) { const s = this.S?.suono; if (!s?.c) return; const q = v.punto('petto', {}), d = this.S.d; k /= 1 + Math.hypot(q.x - d.x, q.z - d.z) / 9; s.soffio(s.buf, 'bandpass', tra(1500, 2300), 0.5 * k, 0.025); s.soffio(s.buf, 'bandpass', tra(700, 1000), 0.5 * k, 0.05, 0.03); s.soffio(s.buf, 'lowpass', 380, 0.7 * k, 0.12) }

  // ───────── I mezzi
  /** Al volante, chi sta sulla strada del mezzo conta come se fosse più vicino: quando ci arrivi ha già il suo corpo. */
  strada(C) { const G = this.G; C.strada = (n, dist) => { const f = G.q?.f; if (!f || dist < 2 || dist > 70) return dist; const v = Math.hypot(f.vx, f.vz); if (v < 1.2) return dist; const x = n.x - f.x, z = n.z - f.z, a = (x * f.vx + z * f.vz) / v, l = Math.abs(x * f.vz - z * f.vx) / v; return a > -2 && a < 8 + v * 3.2 && l < 2.6 + a * 0.12 ? Math.max(1, dist / (1.6 + v * 0.16)) : dist } }
  /** Il mezzo q lo prende a v m/s, a metri davanti e l di fianco. Torna vero se ci ha pensato lui. */
  prende(q, tipo, n, al, l, v, ux, uz, S) {
    const V = this.corpo(tipo, n, S); if (!V) return false; if (V.R.giu && V.R.A?.a) return true // già a terra: ci pensano i cingoli
    const gatto = q.T.di === 'gatto', davanti = al > (gatto ? 1.8 : 0.4), fianco = Math.sign(l) || 1, s = Math.sin(q.f.rotta), c = Math.cos(q.f.rotta), k = davanti ? 1 : 0.45, dl = davanti ? (gatto ? 0.25 : 0.9) * fianco * limita(Math.abs(l), 0, 1) : (gatto ? 2 : 2.4) * fianco, x = ux * k + c * dl * 0.12, z = uz * k + s * dl * 0.12, L = Math.hypot(x, z) || 1
    this.lancia(V, x / L, z / L, gatto ? (h) => [v * k * (h < 0.62 ? 0.78 : 0.2) + tra(-0.2, 0.2), 0, dl * (davanti ? 0.2 : 0.7)] : (h) => [v * k * (h < 0.42 ? 1.0 : 0.42) + tra(-0.4, 0.4), v * (h < 0.42 ? 0.30 : 0.20) * k, dl], gatto ? 'tronco' : 'gira')
    if (v * k > SOGLIE.rompe * 0.7) this.male(V, { rotti: Math.random() < limita((v * k - 3) / 7, 0, 0.95) ? (v > 10 ? 2 : 1) : 0, via: !gatto && v * k > SOGLIE.stacca && Math.random() < 0.22 ? 1 : 0, quali: Math.random() < 0.7 ? ['gambaS', 'gambaD'] : null, muore: v * k > SOGLIE.uccide && Math.random() < 0.55, vx: ux * v, vy: 0.2 * v, vz: uz * v, k: limita(v / 12, 0.2, 1) }); else V.R.resta = Math.max(V.R.resta, tra(1.5, 3.5))
    V.spinto = 0.3; this.neve(V, v * k); return true
  }
  /** I cingoli del gatto su chi è a terra. */
  sotto(q, dt) {
    const f = q.f, L = this.lotta; if (q.T.di !== 'gatto' || !L?.vivi.length || !f) return; const s = Math.sin(f.rotta), c = Math.cos(f.rotta), v = Math.hypot(f.vx, f.vz)
    for (const V of L.vivi) {
      const A = V.R.A; if (V.morto || V.lama || !V.R.giu || !A || (V.n?.servizio && v < 0.2)) continue; const m = V.punto('pancia', this.o ??= {}); if (Math.hypot(m.x - f.x, m.z - f.z) > 5 || Math.abs(m.y - f.y) > 2) continue; let busto = 0, preso = 0; const arto = {}
      for (let i = 0; i < N; i++) {
        const j = i * 3, o = V.fuori({ x: A.p[j], y: A.p[j + 1], z: A.p[j + 2] }), dx = o.x - f.x, dz = o.z - f.z, al = dx * s - dz * c, l = dx * c + dz * s, su = V.R.c.suolo(A.p[j], A.p[j + 2]), al2 = A.p[j + 1] - su; if (al > 3.5 || al < -3 || Math.abs(l) > 2.1) continue
        if (al < CINGOLI.su && al > CINGOLI.giu && Math.abs(l) > CINGOLI.da && Math.abs(l) < CINGOLI.a) { const h = su + (i < 6 ? 0.075 : 0.045); A.p[j + 1] = Math.min(A.p[j + 1], h); A.o[j] = A.p[j]; A.o[j + 1] = A.p[j + 1]; A.o[j + 2] = A.p[j + 2]; preso++; if (i < 6) busto++; for (const n of QUALI) if (ARTI[n].punti.includes(i)) arto[n] = true } // sotto il cingolo la neve non scorre: chi c'è resta inchiodato lì
        else if (al < 3.1) { const t = su + CINGOLI.luce; if (al2 > CINGOLI.luce) { A.p[j + 1] += (t - A.p[j + 1]) * Math.min(1, dt * 14); A.o[j + 1] = A.p[j + 1] } }
        else if (al2 < 1.1) { const p = (3.5 - al) * Math.min(1, dt * 9) * (V.R.A.t < 0.3 ? 1 : 0.12), w = V.verso(s * Math.sign(f.v || 1), -c * Math.sign(f.v || 1)); const ax = w[0] * p * 0.5, az = w[1] * p * 0.5; A.p[j] += ax; A.o[j] += ax; A.p[j + 2] += az; A.o[j + 2] += az } // il muso lo spinge prima di salirci
      }
      if (!preso || v < 0.35) continue; A.dorme = false; A.fermo = 0; V.sotto ??= { fatti: {}, t: 0 }; const Z = V.sotto, w = [f.vx, f.vz]; if (!Z.t) { this.G.M.urti?.suona('corpo', 0.9, m.x, m.z); this.scie.push({ q, l: Math.abs(Z.l = this.G.urti.nel(f, m.x, m.z)[1]) < CINGOLI.da ? 1.25 * (Math.sign(Z.l) || 1) : Z.l, S: {}, resta: 9 }); f.vx *= 0.93; f.vz *= 0.93; if (!V.n?.servizio) vivo.manda('reato', { tipo: 'investito', x: m.x, z: m.z, gravita: 3 }) } Z.t += dt
      if (busto >= 2 && !Z.busto && this.puoi(V)) { Z.busto = true; const S = this.az.sangue; S.macchia(m.x, m.z, 0, tra(0.75, 1.05), undefined, undefined, 1, 2.5); S.macchia(m.x + tra(-0.5, 0.5), m.z + tra(-0.5, 0.5), 1, tra(0.6, 0.9), tra(0.9, 1.4), Math.atan2(-w[0], w[1]), 1); S.ferisci(this.pelle(V), a.set(m.x, m.y + 1, m.z).clone(), new THREE.Vector3(0, -1, 0), { raggio: 0.17, esce: false, cola: 0.3 }); this.crac(V, 1.4); this.male(V, { muore: true, k: 1 }) }
      for (const n in arto) if (!Z.fatti[n]) { Z.fatti[n] = true; const via = Math.random() < 0.45 && (V.c.posa.guasti ?? []).filter((g) => g.via).length < 2; this.male(V, { quali: [n], via: via ? 1 : 0, rotti: via ? 0 : 1, vx: w[0] * 0.35, vy: 1, vz: w[1] * 0.35, k: 0.8 }) }
    }
  }
  neve(V, v) { const m = V.punto('pancia', {}), sp = this.M.fx?.sp ?? this.lotta.P.scena?.fxAp?.sp, y = this.M.altezza(m.x, m.z); if (!sp) return; for (let i = 0; i < Math.min(26, 6 + v * 2); i++) { const r = tra(0, 6.28); sp.lancia(m.x, y + 0.1, m.z, Math.cos(r) * tra(0.5, 2.5), tra(0.6, 2.4), Math.sin(r) * tra(0.5, 2.5), i % 3 ? tra(0.012, 0.03) : tra(0.14, 0.3), i % 3 ? GRANELLO : NUVOLA, y - 0.04, 0.8) } }

  // ───────── Gli scoppi
  /** k: 1 al centro, 0 all'orlo. Torna vero se ci ha pensato lui. */
  scoppio(S, tipo, n, e) {
    if (!(e.k > 0.4) || (tipo !== 'gente' && tipo !== 'festa')) return false; const V = this.corpo(tipo, n, S); if (!V) return false; const l = Math.hypot(e.vx, e.vz) || 1, x = e.vx / l, z = e.vz / l, k = e.k
    if (this.az.sangue.acceso) this.az.sangue.schizzo(e.x, e.y, e.z, x, 0.2, z, limita(0.6 + k, 0.6, 1.5), 'busto'); this.lancia(V, x, z, (h) => [(3 + 7 * k) * (0.75 + 0.5 * h) + tra(-0.8, 0.8), (2.4 + 4.2 * k) * tra(0.8, 1.15), tra(-0.9, 0.9)], 'gira')
    this.male(V, { rotti: k > 0.55 ? 1 : 0, via: k > 0.78 ? (Math.random() < 0.5 ? 2 : 1) : k > 0.62 && Math.random() < 0.45 ? 1 : 0, muore: k > 0.7, vx: x * 6, vy: 5, vz: z * 6, k }); if (V.botte) this.az.panico?.segnaColpo?.(this.az.sangue, V.botte.pelle, (dx, y) => new THREE.Vector3(e.x, this.M.altezza(e.x, e.z) + y, e.z).addScaledVector(new THREE.Vector3(x, 0, z), -1.2).add(new THREE.Vector3(-z * dx, 0, x * dx)), new THREE.Vector3(x, 0.05, z), { come: 'botto' })
    return true
  }

  passo(dt, S) {
    const az = S?.R.extra.azione, C = S?.gente?.corpi; if (C && this.diC !== C) { this.diC = C; this.strada(C) } this.arti.sangue = az?.sangue; this.arti.passo(dt, S); if (!az) return; for (const q of this.G.lista) if (q.f && !q.perso) this.sotto(q, dt)
    for (let i = this.scie.length - 1; i >= 0; i--) { const t = this.scie[i], f = t.q.f; if (!f || t.resta <= 0 || !az.sangue.acceso) { this.scie.splice(i, 1); continue } const g = Math.sign(f.v || 1), s = Math.sin(f.rotta), c = Math.cos(f.rotta), x = f.x - s * 2.4 * g + c * t.l, z = f.z + c * 2.4 * g + s * t.l; if (t.x === undefined) { t.x = x; t.z = z; continue } const d = Math.hypot(x - t.x, z - t.z); if (d < 0.42) continue; const k = t.resta / 9; t.resta -= d; for (const u of [-0.42, 0, 0.42]) if (Math.random() < 0.35 + 0.65 * k) az.sangue.macchia(x + c * u + tra(-0.08, 0.08), z + s * u, 2, tra(0.16, 0.34) * (0.5 + 0.7 * k), tra(0.45, 0.8), Math.atan2(-(x - t.x), z - t.z), 0.25 + 0.75 * k); t.x = x; t.z = z } // i pattini lasciano l'impronta, sempre più chiara
    for (const g of this.gravi) {
      const v = g.v, P = v.c.posa; if (v.morto || v.R.morto) { this.gravi.delete(g); continue } g.t += dt; if (g.via && az.sangue.acceso && g.t < 24) { const batte = Math.max(0, Math.sin(g.t * 7.5)) * Math.exp(-g.t / 11); for (const q of P.guasti ?? []) if (q.via && q.tappo.parent && Math.random() < dt * 46 * batte) { this.arti.moncone(q, a, q.tappo.parent); b.copy(q.verso).transformDirection(q.tappo.parent.matrixWorld); const f = 1.6 * batte; az.sangue.gocciola(a, b.x * f + tra(-0.3, 0.3), b.z * f + tra(-0.3, 0.3)) } }
      if ((g.parla -= dt) < 0 && v.n) { g.parla = tra(5, 9); const L = DOLORE[g.via || Math.random() < 0.6 ? g.che : 'altro']; dice(v.n, L[Math.random() * L.length | 0], 2.6, 0.9); this.lotta.suoni('verso', 0.9, v) } if (g.t > g.fine) this.muori(v)
    }
  }
  azzera() { this.gravi.clear(); this.scie.length = 0; this.arti.azzera() }
}
