// La carne presa sul posto: a piedi, accanto a un animale fermo a terra, ci si china, si lavora di coltello e un pacco di carta con lo spago finisce nello zaino.
// Un pacco per volta. La camera resta la sua e il taglio lo coprono schiena e mani. Col sangue spento niente coltello: solo il pacco.
// Quanta, quanto vale e chi non si tocca mai: selvaggina.js.
import * as THREE from 'three'
import { vivo } from './vivo.js'
import { dentro } from './sopravvivi.js'
import { modello, prepara } from './cibi.js'
import { materia, pezzo, velo, ricco, fondiMaterie } from './scultura.js'
import { liscio, misto } from './posa-piedi.js'
import { Pelle } from './mani-pelle.js'
import { daCarne, infila, liberi, resa, sequestra, SELVAGGINA } from './selvaggina.js'

const ORA = {}, COL_COLTELLO = 2.7, SENZA = 1.6, CODA = 0.28 /* il tempo di riportare la mano dallo zaino con calma */, M = new THREE.Matrix4(), UNO = new THREE.Vector3(1, 1, 1)
/** Il coltello da tasca: manico di corno, lama corta. La lama va verso −z, il filo in giù, come vuole la presa «coltello». */
function* coltello() {
  const lama = velo((u, v) => { const a = u * Math.PI * 2, z = -0.055 - v * 0.098, punta = 1 - Math.max(0, (v - 0.55) / 0.45) ** 2.2, c = Math.cos(a), s = Math.sin(a); return [c * 0.0013 * (s > 0 ? 1 : 1 + s * 0.85), s > 0 ? s * 0.006 * (0.35 + 0.65 * punta) : s * 0.011 * punta, z] }, 24, 30); yield
  const manico = velo((u, v) => { const a = u * Math.PI * 2, k = 0.86 + 0.16 * Math.sin(v * Math.PI) + 0.1 * Math.max(0, v - 0.8) * 5; return [Math.cos(a) * 0.0082 * k, Math.sin(a) * 0.0115 * k, -0.055 + v * 0.108] }, 28, 26); yield
  return new THREE.Mesh(fondiMaterie([materia(lama, '#cfd6dc', { ruvido: 0.24, metallo: 1, doppio: true }), materia(manico, '#5a3b22', { tipo: 'legno', ruvido: 0.5, scala: 2, doppio: true }), materia(pezzo(0.019, 0.026, 0.006, 0.002).translate(0, 0, -0.056), '#b08a45', { ruvido: 0.3, metallo: 1 })]), ricco())
}

const finisci = (g) => { for (;;) { const q = g.next(); if (q.done) return q.value } }

/** Dove ci si ferma davanti a un corpo a terra, e da che parte ci si gira. */
const accanto = (b, d) => { const a = Math.atan2(b.x - d.x, d.z - b.z), l = Math.hypot(b.x - d.x, b.z - d.z) - 0.4 - 0.63 * Math.min(0.6, b.S.raggio); return { x: d.x + Math.sin(a) * l, z: d.z - Math.cos(a) * l, rotta: a } }
/** Il corpo ha tempo di assestarsi mentre ci si cammina incontro; quando ci si china è fermo, se no scivola via da sotto le mani già posate. */
const quieta = (b) => { if (b.crollo) b.crollo.fermo = true }

export class Raccolta {
  /** I: chi va in giro a piedi (in-giro.js). */
  constructor(I) {
    this.I = I; this.conti = new WeakMap(); this.botti = []; I.P.offri((x, z) => this.offerta(x, z))
    vivo.su('animale', ({ rif, stato, come }) => { if (!rif || !SELVAGGINA[rif.nome] || (stato !== 'ferito' && stato !== 'morto')) return; this.serve = true; const q = this.conta(rif); if (come === 'sparo') q.colpi++; if (stato === 'morto') q.quando = I.t })
    vivo.su('botto', ({ x, z, tipo }) => { if (tipo === 'neve') return; this.botti.push([x, z, I.t]); if (this.botti.length > 12) this.botti.shift() })
    const via = () => { const v = this.v, n = v ? sequestra(v) : 0; if (!n) return; dentro().fiato.salva(); setTimeout(() => I.avviso?.('Carne sequestrata', 'info', 2600), 2800) }; vivo.su('arresto', via); vivo.su('fermo', via)
  }
  get v() { return dentro()?.fiato.v }
  /** Pacco e coltello si costruiscono prima che servano, un passo per fotogramma: da quando un animale è colpito, o se c'è già carne nello zaino. */
  passo() { const m = this.mani, d = this.I.P.d, p = m && this.I.P.porta === m.porta ? m.porta : null /* solo la strada verso l'animale, non quella verso gli sci */; if (p && m && !m.b.crollo?.fermo && m.b.crollo) Object.assign(p, accanto(m.b, d)) /* scivola ancora a valle: gli si va dietro */; if (p && m && !m.fatte && ((m.b.crollo?.fermo ?? true) || m.b.crollo.andatura < 0.12 && Math.hypot(p.x - d.x, p.z - d.z) < 0.3)) { quieta(m.b); const q = this.mani.g.next(); if (q.done) { this.mani.fatte = true; this.mani.dove = q.value } }
    if (this.fatto || !(this.serve ||= !!this.v?.carne?.length)) return; this.lavoro ??= this.prepara(); this.fatto = !!this.lavoro.next().done }
  *prepara() { yield* prepara('pacco'); this.pacco ??= modello('pacco'); yield; this.coltello ??= yield* coltello() }
  conta(b) { let q = this.conti.get(b); if (!q) this.conti.set(b, (q = { colpi: 0, presi: 0, quando: -1 })); return q }
  /** Che cosa c'è ancora da prendere da questo animale. */
  resta(b) { if (!daCarne(b)) return null; const q = this.conta(b); q.resa ??= resa(b.nome, { colpi: Math.max(1, q.colpi), botto: q.quando >= 0 && this.botti.some(([x, z, t]) => Math.abs(t - q.quando) < 0.8 && Math.hypot(x - b.x, z - b.z) < 9) }); return q.resa.pezzi > q.presi ? q : null }
  /** Fermo davvero: chi rotola o cade ancora non si tocca. */
  giace(b) { return !b.ruzzola && !b.nascosto && !b.via3 && (b.crollo ? b.crollo.fermo || (b.crollo.t > 1.2 && b.crollo.andatura < 0.12) : !b.C || Math.abs(b.y - this.I.M.altezza(b.x, b.z)) < 0.5) }
  offerta(x, z) {
    const I = this.I, A = I.M.animali, S = I.S; if (!A || !S || !this.v || I.fase || I.mano || I.P.porta || S.d.caduta || S.d.v > 2.4 || !I.puo(S)) return null; let m = null, l = 9
    for (const L of [A.vivi, A.uccelli]) for (const b of L ?? []) if (!b.vivo) { const d = Math.hypot(b.x - x, b.z - z); if (d < (b === this.mira ? 3 : 2.6) && d < l && Math.abs(b.y - I.P.y) < 1.4 && this.giace(b) && this.resta(b)) { l = d; m = b } }
    // ci si ferma accanto all'animale e gli sci restano lì, a un passo: se lo si guarda vince lui, se no vince il più vicino; con lo zaino pieno gli sci
    const guarda = m && (Math.sin(S.d.rotta) * (m.x - x) - Math.cos(S.d.rotta) * (m.z - z)) / Math.max(l, 0.01) > 0.6 || l < 0.7
    this.mira = m // chi è già offerto resta offerto anche se il corpo si assesta di un palmo: il tasto non cambia significato da un momento all'altro
    return m ? { x: m.x, z: m.z, r: 3, prima: liberi(this.v) < 1 ? -2 : guarda ? 5.4 : 2, figura: 'pacco', nome: `Prendi la carne ${SELVAGGINA[m.nome].di}`, fai: () => this.comincia(m) } : null
  }
  comincia(b) {
    const I = this.I, d = I.P.d; if (liberi(this.v) < 1) { I.avviso?.('Zaino pieno', 'occhio', 1700); I.suona('legno', 0.3); return }
    const lama = I.X.azione?.io?.sangue !== false; I.pugni.azzera()
    I.P.porta = { ...accanto(b, d), fine: () => { quieta(b); if (this.resta(b)) I.fase = { che: 'taglia', t: 0, b, lama, dove: mani.fatte ? mani.dove : finisci(mani.g) } } }
    const mani = this.mani = { b, porta: I.P.porta, g: this.palpa(b, I.P.porta, lama) }
  }
  /** Dove si appoggiano le mani: sulla pelle vera davanti a chi si china (src/mani-pelle.js). dove: i due polsi. */
  *palpa(b, d, lama) {
    const I = this.I; let P = null, m = null; try { P = new Pelle(b, d, (x, z) => I.M.altezza(x, z)); yield; m = yield* P.cerca(lama) } catch { /* senza pelle da toccare si va sul centro */ }
    if (m) return { basso: P.basso, giu: Math.min(0.14, 1.3 * Math.max(m[0].manca, m[1].manca)) /* se è più in basso di dove arrivano le braccia ci si abbassa ancora */, polsi: m.map((q) => q.w.toArray()), P, m, y0: P.y0 }
    const s = Math.sin(d.rotta), c = Math.cos(d.rotta), dx = b.x - d.x, dz = b.z - d.z, y = b.y - I.M.altezza(d.x, d.z) + 0.16, z = Math.min(-0.3, Math.max(-0.6, dz * c - dx * s)), x = 0.6 * Math.max(-0.2, Math.min(0.2, dx * c + dz * s)); return { basso: 1 - liscio(0.12, 0.36, y), polsi: [[x - 0.1, y, z], [x + 0.1, y, z]] }
  }
  /** Le mani ferme sulla pelle: chi disegna il corpo chiede qui dove stanno i guanti, e i bracci li raggiungono. */
  tiene(f, k, sega, tu) {
    const { P, m, y0 } = f.dove, su = y0 - tu.gruppo.position.y, H = (this.stretta ??= [0, 1].map((i) => ({ p: new THREE.Vector3(), q: new THREE.Quaternion(), polo: new THREE.Vector3(i ? 0.85 : -0.8, -0.3, 0.3), k: 0, presa: 'piano' })))
    for (const i of [0, 1]) { const h = H[i], z = m[i].p.z + (i ? 0.018 * sega : 0), x = m[i].p.x; h.q.copy(m[i].q); h.p.set(x, (i && sega ? P.scende(1, x, z, h.q, f.lama, ORA).y : m[i].p.y) + su + 0.1 * (1 - k), z); h.k = k; h.presa = i && f.lama ? 'coltello' : 'piano' } return H
  }
  /** Un istante della fase. */
  avanti(F, dt) {
    const I = this.I, D = F.lama ? COL_COLTELLO : SENZA, b = F.b; if (I.S.d.caduta) { I.fase = null; return }
    if (!this.pacco) this.pacco = modello('pacco') // si fa mentre ci si china, non quando compare in mano
    if (F.lama && F.t > 0.55 && F.t < 1.5 && F.t > (F.suono ?? 0)) { F.suono = F.t + 0.34; I.suona('neve', 0.16) }
    if (!F.preso && F.t > D - 1.05) { F.preso = true; this.prende(b) } if (!F.dentro && F.t > D - 0.28) { F.dentro = true; I.suona('attacco', 0.35) } if (F.t > D + CODA) I.fase = null
  }
  prende(b) {
    const I = this.I, v = this.v, q = this.resta(b); if (!q || !infila(v, b.nome, q.resa.q)) return; q.presi++; dentro().fiato.salva(); this.kg = SELVAGGINA[b.nome].kg; I.suona('neve', 0.3)
    if (SELVAGGINA[b.nome].pezzi < 2) { b.via3 = true; b.nascosto = true; b.visto = false } else this.segno(b, q.presi)
    vivo.manda('carne', { specie: b.nome, kg: this.kg, x: b.x, z: b.z }); const z = I.X.azione?.carabinieri; if (z?.testimoni?.(b.x, b.z) >= 1) vivo.manda('reato', { tipo: 'animale', x: b.x, z: b.z, gravita: 0.7, chi: 'animale' })
  }
  /** Dove hai preso il pezzo il pelo resta aperto, un po' più largo ogni volta. */
  segno(b, n) { const A = this.I.M.animali, C = b.C; if (!A?.sangue || !C?.P) return; const d = this.I.P.d, i = n % 2 ? 2 : 1; if (!b.ferita?.[3]) A.apri(b, C.P[i * 3] + (d.x - C.P[i * 3]) * 0.12, C.P[i * 3 + 1] + 0.05, C.P[i * 3 + 2] + (d.z - C.P[i * 3 + 2]) * 0.12); if (b.ferita) b.ferita[3] = Math.min(0.24 * C.O.anca + 0.02, b.ferita[3] + 0.035 * C.O.anca) }

  // ───────── Il corpo e le cose in mano
  posa(f, F, p) {
    const D = f.lama ? COL_COLTELLO : SENZA, t = f.t, c = liscio(0, 0.42, t) * (1 - liscio(D - 0.75, D - 0.2, t)), su = liscio(D - 1.05, D - 0.8, t), sega = f.lama ? Math.sin(t * 13) * liscio(0.45, 0.7, t) * (1 - liscio(1.4, 1.62, t)) : 0, dietro = liscio(D - 0.55, D - 0.2, t) * (1 - liscio(D - 0.1, D + CODA, t))
    // più è basso quello che si tocca, più ci si accuccia: il braccio arriva a mezzo metro dalla spalla
    const { basso, giu = 0, polsi: [S, R] } = f.dove, avanti = 0.72 + 0.16 * basso
    F.a[1] -= (0.4 + 0.17 * basso + giu) * c; F.a[2] += (0.1 + 0.1 * basso) * c; misto(F.su, [0, 0.64 - 0.2 * basso, -avanti], c); misto(F.fr, [0, -avanti, -0.68 + 0.2 * basso], c); F.te[0] += (24 - 8 * basso) * c
    const k = Math.max(c, su * (1 - liscio(D - 0.1, D + CODA, t))), sale = liscio(D - 0.8, D - 0.45, t), polso = (q) => [q[0], q[1] + (0.82 - q[1]) * sale, q[2] + (-0.36 - 0.3 * basso * (1 - liscio(D - 0.6, D - 0.35, t)) - q[2]) * su]
    misto(F.m[0], polso(S), k); misto(F.m[1], polso(R), k * (1 - dietro)); misto(F.g[0], [-0.8, -0.35, 0.3], k); misto(F.g[1], [0.85, -0.25, 0.3], k)
    if (dietro > 0) { misto(F.m[1], [0.3 + F.a[0], F.a[1] + 0.42, 0.16], dietro); misto(F.g[1], [0.8, 0.3, 0.1], dietro) }
    const ferme = liscio(0.04, 0.42, t) * (1 - liscio(D - 1.1, D - 0.8, t)); if (f.dove.P && ferme > 0) { p.inPiedi = (F) => { p.tiene = (tu) => this.tiene(f, ferme, sega, tu); F.libere = true } /* qui e non subito: armi.js svuota p.tiene dopo questa posa se non si ha un'arma in mano */; if (t > 0.12) p.mani = ['piano', f.lama ? 'coltello' : 'piano'] }
    if (f.lama && t > 0.3 && t < D - 1.05) (p.mani ??= ['sciolta', 'sciolta'])[1] = 'coltello'
  }
  /** Dopo il corpo: coltello e pacco seguono le mani vere. */
  dopo(tu) {
    const f = this.I.fase, si = f?.che === 'taglia', D = f?.lama ? COL_COLTELLO : SENZA, lama = si && f.lama && f.t > 0.34 && f.t < D - 1.08, pacco = si && f.preso && f.t < D - 0.26
    if (lama && tu.dita?.pronte) { const o = (this.coltello ??= finisci(coltello())); o.castShadow = true; if (o.parent !== tu.gruppo) tu.gruppo.add(o); tu.dita.dove(1, 'coltello', M); M.decompose(o.position, o.quaternion, o.scale); o.scale.copy(UNO) } if (this.coltello) this.coltello.visible = lama
    if (pacco) { const o = this.pacco, m = tu.punti?.manine; if (o.parent !== tu.gruppo) tu.gruppo.add(o); const s = Math.max(0.5, Math.cbrt((this.kg ?? 5) / 6)) * liscio(D - 1.05, D - 0.9, f.t); o.scale.setScalar(Math.max(0.01, s)); if (m) { o.position.copy(m[0]).lerp(m[1], 0.5 + 0.5 * liscio(D - 0.6, D - 0.3, f.t)); o.position.y -= 0.05 * s } o.rotation.set(0.2, 0.15, 0) } if (this.pacco) this.pacco.visible = !!pacco
  }
}
