// Che cosa succede quando un mezzo va addosso a qualcosa. Le schede e i conti sono quelli di urti-conti.js, con la massa del mezzo al posto di quella di chi scia:
// una palina per il gatto non esiste, un abete grosso ferma la motoslitta di colpo. Bambini, allievi e maestri non si toccano mai: il mezzo si ferma prima.
import { calcola, SCHEDE, scambio } from './urti-conti.js'
import { PIEGHEVOLE } from './neve-rami.js'
import { GATTO, SLITTA } from './fisica-mezzi.js'
import { protetto } from './armi.js'
import { limita } from './corpo.js'
import { COLORI } from './cartelli.js'
import { vivo } from './vivo.js'
import { SOGLIE } from './investire.js'
import { SLITTA_LAMA } from './slitte-lama.js'
import { TENUTA } from './chiosco-rotto.js'

const caso = (a, b) => a + Math.random() * (b - a)
/** Quanti joule servono per buttare giù un albero alto h: fusto e radici insieme. */
export const abbatte = (h) => 48 * h ** 2.25
/** Il gatto non ha solo lo slancio: i cingoli spingono, e sull'ultimo mezzo metro ci mettono altri joule. */
export const SPINTA = 26000
export const SAGOME = { slitta: { massa: SLITTA.massa, su: SLITTA.davanti + 0.1, giu: SLITTA.dietro, largo: SLITTA.largo, alto: 1.2, prove: [[1.35, 0], [1.1, 0.45], [1.1, -0.45], [-1.3, 0.3], [-1.3, -0.3]] }, gatto: { massa: GATTO.massa, su: 3.35, giu: -3.4, largo: 2.05, alto: 2.8, prove: [[3.2, 0], [3.2, 1.9], [3.2, -1.9], [0, 2], [0, -2], [-3, 1.7], [-3, -1.7]] } }

export class UrtiMezzi {
  constructor(G) { this.G = G; this.L = [0, 0] }
  get M() { return this.G.M } get U() { return this.G.M.urti }
  /** Da coordinate del mondo a quelle del mezzo: [avanti, di lato (+ a destra)]. */
  nel(f, x, z) { const s = Math.sin(f.rotta), c = Math.cos(f.rotta), a = x - f.x, b = z - f.z; this.L[0] = a * s - b * c; this.L[1] = a * c + b * s; return this.L }
  tocca(q, x, z, r) { const K = SAGOME[q.T.di], [a, l] = this.nel(q.f, x, z); return a < K.su + r && a > K.giu - r && Math.abs(l) < K.largo + r }

  // ───────── I piccoli e la scuola di sci
  *piccoli(x, z, r) { for (const n of this.G.S?.gente?.lista ?? []) if (n.vivo && protetto(n) && Math.abs(n.x - x) < r && Math.abs(n.z - z) < r) yield n; for (const g of this.M.persone?.gruppi ?? []) if (g.pronto && Math.abs(g.x - x) < r + 60 && Math.abs(g.z - z) < r + 60) for (const p of g.gente) if (p.rif.bambino && Math.abs(p.rif.x - x) < r && Math.abs(p.rif.z - z) < r) yield p.rif }
  /** Frena prima di chi non si deve toccare. Torna +1 se davanti è chiuso, −1 se dietro, 0 se libero. */
  salva(q, dt) {
    const f = q.f, v = f.v, K = SAGOME[q.T.di], corsa = v * v / 13, R = 6 + corsa + K.su; let chiuso = 0
    for (const n of this.piccoli(f.x, f.z, R)) {
      const vx = n.vx ?? Math.sin(n.yaw ?? 0) * (n.vc ?? n.v ?? 0), vz = n.vz ?? Math.cos(n.yaw ?? 0) * (n.vc ?? n.v ?? 0)
      for (const t of [0, 0.5, 1.1]) { const [a, l] = this.nel(f, n.x + vx * t, n.z + vz * t); if (Math.abs(l) > K.largo + 1.2 + Math.abs(a) * 0.06) continue; if (a > 0 && a < K.su + 1.6 + corsa) { chiuso = 1; if (v > 0) f.frena(a < K.su + 1.5 ? 0 : Math.max(0, v - 13 * dt)) } else if (a <= 0 && a > K.giu - 1.6 - corsa) { chiuso = -1; if (v < 0) f.frena(a > K.giu - 1.5 ? 0 : Math.min(0, v + 13 * dt)) } }
      const [a, l] = this.nel(f, n.x, n.z); if (a < K.su + 0.9 && a > K.giu - 0.9 && Math.abs(l) < K.largo + 0.9) { f.vx = f.vz = 0; f.om = 0 } // di traverso, o in volo: fermo lì
    }
    if (chiuso && Math.abs(v) > 2 && !(this.suonato > this.G.ora)) { this.suonato = this.G.ora + 4; if (q === this.G.q) this.G.clacson() } return chiuso
  }

  // ───────── Le cose
  passo(q, x0, z0, dt, guidato) {
    const f = q.f, U = this.U, M = this.M; if (!U) return; const vx = f.vx, vz = f.vz, v = Math.hypot(vx, vz), K = SAGOME[q.T.di], m = K.massa; if (v < 0.05 && !q.scosso) return
    const ux = v > 0.05 ? vx / v : 0, uz = v > 0.05 ? vz / v : 0, su = f.y - this.M.altezza(f.x, f.z), S = this.G.S, forte = q.T.di === 'gatto'; if (q === this.G.q) U.d ??= this.G.d
    if (su < 6) this.alberi(q, x0, z0, ux, uz, v, su, K); if (q !== this.G.q && guidato) return
    if (su < 1.5) { this.cose(q, ux, uz, v, K); this.pali(q, ux, uz, v, K); this.barriere(q, x0, z0, ux, uz, v, K, su); this.mobili(q, x0, z0, ux, uz, v, K); this.chiosco(q, x0, z0, ux, uz, v, K, dt) }
    this.altri(q, ux, uz, v, K); if (su < 3 && this.G.peso.tetto(f.x, f.z, f.y + 0.3) === null) this.muri(q, x0, z0, ux, uz, v, K); void S; void forte
  }
  /** Contro una cosa che non cede: si torna indietro di un passo, si perde la velocità verso di lei, chi guida può volare via. */
  contro(q, x0, z0, nx, nz, ux, uz, v, px, pz, materia = 'legno') {
    const f = q.f, vn = Math.max(0, -(ux * nx + uz * nz)) * v; f.x = x0 + nx * 0.03; f.z = z0 + nz * 0.03; if (vn < 0.05) return 0; const k = 1.12 * vn; f.vx += nx * k; f.vz += nz * k; f.vx *= 0.92; f.vz *= 0.92
    const [a, l] = this.nel(f, px, pz); f.om += limita((l * (a > 0 ? 1 : -1)) * vn * (q.T.di === 'gatto' ? 0.02 : 0.10), -2.5, 2.5) * (Math.abs(l) > 0.15 ? 1 : 0); if (vn < 0.8 || this.U.presoDaPoco(`m${q.id}`, 0.3)) return vn
    this.colpo(q, vn, px, pz, -nx, -nz, materia); if (q.T.di === 'slitta' && q === this.G.q && vn > 7) this.G.scendi({ v: vn * 0.62, dx: ux, dz: uz }); return vn
  }
  /** Il rumore, la neve che salta, la lamiera che si piega. */
  colpo(q, vn, px, pz, dx, dz, materia = 'legno') {
    const U = this.U, y = this.M.altezza(px, pz), f = q.f, m = SAGOME[q.T.di].massa; U.suona(materia, limita(vn * Math.sqrt(m) / 160, 0.08, 1), px, pz, vn > 8); if (vn > 2) U.suona('metallo', limita(vn / 14, 0.05, 1), px, pz, vn > 9); U.sbuffo(px, y + 0.4, pz, dx * vn * 0.4, dz * vn * 0.4, Math.min(24, 4 + vn * 1.4) | 0, 1.2)
    if (q === this.G.q && this.G.d) this.G.d.scossa = Math.max(this.G.d.scossa ?? 0, limita(vn * (q.T.di === 'gatto' ? 0.1 : 0.06), 0, 1)); if (this.G.sc && q === this.G.q) this.G.sc.giuV -= limita(vn * 0.08, 0, 1)
    if (vn > 3.2) { this.G.danni.botta(q, limita((vn - 3) * (q.T.di === 'gatto' ? 0.02 : 0.045), 0, 0.8), { x: px, y: f.y + (q.T.di === 'gatto' ? 0.9 : 0.45), z: pz, dx, dz, vn }); if (vn > 6) for (let i = 0; i < 5; i++) U.schegge.lancia(i % 2 ? 'lamiera' : 'coccio', px, y + 0.6, pz, -dx * vn * 0.25 + caso(-2, 2), caso(1, 3.4), -dz * vn * 0.25 + caso(-2, 2), { colore: i % 2 ? '#c9ced2' : '#1c1e21' }) }
  }
  tonfo(q, k) { const f = q.f, U = this.U; U?.suona('metallo', limita(0.12 + k * 0.7, 0, 1), f.x, f.z, k > 0.8); U?.suona('neve', k, f.x, f.z); U?.sbuffo(f.x, f.y + 0.15, f.z, f.vx * 0.4, f.vz * 0.4, 5 + k * 22 | 0, 1.1) }
  /** La velocità che resta dopo aver speso J (kg·m/s) o E (joule) in avanti. */
  spende(f, v, dopo) { const k = v > 0.05 ? limita(dopo / v, 0, 1) : 1; f.vx *= k; f.vz *= k }

  alberi(q, x0, z0, ux, uz, v, su, K) {
    const C = this.M.boschi?.carico, qui = C?.attorno, f = q.f, forte = q.T.di === 'gatto'; if (!qui?.length) return
    for (const a of qui) {
      const piccolo = a.h < PIEGHEVOLE, r = piccolo ? 0.15 + 0.02 * a.h : 0.1 + 0.013 * a.h; if (su > a.h * 0.85 || Math.abs(a.x - f.x) > 5 || Math.abs(a.z - f.z) > 5 || !this.tocca(q, a.x, a.z, r)) continue; const chi = Math.round(a.x * 10) * 1e6 + Math.round(a.z * 10), giu = this.giu ??= new Map(); if (giu.get(chi) > this.G.ora) continue; const s = C.trova(a.x, a.z, 0.05); if (!s || s.rotto) continue
      let nx = f.x - a.x, nz = f.z - a.z; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; const verso = -(ux * nx + uz * nz); if (verso < 0.05 && !piccolo) continue; const vn = v * Math.max(0.3, verso), spinge = forte && q === this.G.q && Math.abs(this.G.c.gas) > 0.2 ? SPINTA : 0, E = 0.5 * K.massa * vn * vn + spinge
      if (piccolo) { if (forte && this.G.sotto.prendi(q, s, chi)) { giu.set(chi, this.G.ora + 60); continue } if (this.U.presoDaPoco(s.k)) continue; const p = C.alberello(s, E, ux, uz, v); if (p.rotto) giu.set(chi, this.G.ora + 60); this.spende(f, v, Math.max(0, v - p.persa * 85 / K.massa)); this.U.suona('legno', Math.min(1, 0.3 + vn / 13), a.x, a.z, p.rotto); this.U.sbuffo(a.x, a.y + 0.5, a.z, ux * v * 0.4, uz * v * 0.4, 8 + v | 0); this.U.conti[p.rotto ? 'rotti' : 'piegati']++; continue }
      const serve = abbatte(a.h); if (E > serve && a.h < 19 && forte && this.G.sotto.prendi(q, s, chi, Math.max(0, serve - spinge))) { giu.set(chi, this.G.ora + 60); continue } if (E > serve && a.h < 19) { C.rompi(s, ux, uz, Math.max(1.4, v * 0.35)); giu.set(chi, this.G.ora + 60); this.U.conti.rotti++; const resta = Math.sqrt(Math.max(0, v * v - 2 * Math.max(0, serve - spinge) * 0.8 / K.massa)); this.spende(f, v, resta); this.colpo(q, Math.max(1.5, v - resta), a.x, a.z, ux, uz, 'legno'); vivo.manda('albero-giu', { x: a.x, z: a.z }); continue }
      if (vn > 0.6) C.colpo(s, E, ux, uz, v); this.contro(q, x0, z0, nx, nz, ux, uz, v, a.x + nx * r, a.z + nz * r); return
    }
  }
  cose(q, ux, uz, v, K) {
    const f = q.f, U = this.U, S = U.S, s = Math.sin(f.rotta), c = Math.cos(f.rotta); const visti = this.visti ??= new Set(); visti.clear()
    for (const av of [K.su - 0.4, 0, K.giu + 0.6]) for (const o of [...S.vicini(f.x + s * av, f.z - c * av)]) {
      const e = o.e; if (!e || !o.r || visti.has(e) || !this.tocca(q, o.x, o.z, Math.min(o.r, 0.4))) continue; visti.add(e)
      const altro = this.G.lista.find((p) => p.e === e); if (altro) { if (altro !== q) { this.G.sveglia(altro); altro.scosso = true } continue }
      const nome = e.s.nome, D = SCHEDE[nome]; if (!D) continue; if (U.presoDaPoco(e, 0.35)) continue; const [, la] = this.nel(f, o.x, o.z), pieno = Math.sqrt(Math.max(0.1, 1 - (la / (K.largo + 0.4)) ** 2)), R = calcola(D, { v, pieno, massa: K.massa }), px = o.x - ux * 0.2, pz = o.z - uz * 0.2; U.d ??= this.G.d
      if (R.grado < 2) U.piega(e, ux, uz, R); else if (D.cede === 'snodo' && !(K.massa > 2000 && q === this.G.q && this.G.lama.b < 0.35)) U.corica(e, { ux, uz, v: K.massa > 2000 ? 13 : Math.max(3, R.resta), x: o.x, z: o.z }) /* coi pali piantati si corica, per quanto forte lo si prenda */; else U.parte(e, { ux, uz, v: Math.min(16, D.cede === 'snodo' ? Math.max(v * 1.1, 3.5) : R.resta), massa: K.massa, x: px, z: pz, rotto: R.grado === 3, alla: q.T.di === 'gatto' ? 0.9 : 0.6 }) /* con la lama a terra il palo si sradica, e poi si può caricare (carico-lama.js) */
      U.conti[R.grado === 3 ? 'rotti' : R.grado === 2 ? 'staccati' : 'piegati']++; this.spende(f, v, R.dopo); this.colpo(q, Math.min(v, (v - R.dopo) * 2 + 0.4), o.x, o.z, ux, uz, D.materia); if (R.grado > 1) vivo.manda('reato', { tipo: 'danni', x: o.x, z: o.z, gravita: 0.25 })
    }
  }
  /** Le paline di pista e le porte da gara: bordi.js e porte-gara.js le provano solo contro chi scia, qui contano la larghezza e il peso del mezzo. */
  pali(q, ux, uz, v, K) {
    if (v < 0.4) return; const U = this.U, f = q.f; for (const p of this.M.segni?.qui ?? []) if (!p.via && Math.abs(p.x - f.x) < 4.6 && Math.abs(p.z - f.z) < 4.6 && this.tocca(q, p.x, p.z, 0.05) && !U.presoDaPoco(p, 0.5)) { const B = this.M.segni; if (U.palina(p, ux, uz, v, 0.1, COLORI[p.c] ?? COLORI.rossa, K.massa) >= 2 && p.m) { B.posa(p.m, p.n, p); p.m.instanceMatrix.needsUpdate = true } }
    for (const p of this.G.S?.R?.extra?.gare?.vere?.serie?.lista ?? []) if (p.acceso && !p.modo && Math.abs(p.x - f.x) < 5 && Math.abs(p.z - f.z) < 5 && this.tocca(q, p.x, p.z, 0.3) && !U.presoDaPoco(p, 0.5)) U.porta(p, ux, uz, Math.max(v, 3), 0.1, K.massa)
  }
  barriere(q, x0, z0, ux, uz, v, K, su) {
    const B = this.M.barriere, U = this.U, f = q.f, s = Math.sin(f.rotta), c = Math.cos(f.rotta), dx = f.x - x0, dz = f.z - z0; if (!B || v < 0.1) return
    for (const la of q.T.di === 'gatto' ? [-1.7, 0, 1.7] : [0, 0.45, -0.45]) { const av = f.v >= 0 ? K.su : K.giu, x = f.x + s * av + c * la, z = f.z - c * av + s * la, b = B.tocca(x - dx, z - dz, x, z, f.y); if (!b) continue
      const t = b.s.tipo, vn = Math.max(0.1, -(ux * b.nx + uz * b.nz) * v), E = 0.5 * K.massa * vn * vn + (q.T.di === 'gatto' ? SPINTA : 0), rete = t === 'rete' || t === 'corda'
      if (rete && (b.s.maglia || t === 'corda')) { if (E < 900) { this.contro(q, x0, z0, b.nx, b.nz, ux, uz, v, b.px, b.pz, 'stoffa'); return } const d = { x: b.px, z: b.pz, v, rotta: f.rotta, scossa: 0, aiuto: 0, caduta: {}, eventi: [] }, prima = B.presa; B.prendi(d, b, vn, 0); const p = B.presa; B.presa = prima; if (p) { p.c.tenuto = false; p.c.cala = q.T.di === 'gatto' ? 2.6 : 1.8; p.c.w = Math.min(4, v); if (q.T.di === 'gatto' && la) B.apre(p); else B.strappa(p, b.px, b.pz) } this.spende(f, v, Math.sqrt(Math.max(0, v * v - 2 * 2600 / K.massa))); q.storto = 0; continue }
      const arredo = U.pezziVeri?.serve?.(b.s), serve = arredo ?? (t === 'legno' ? 2600 : t === 'ferro' && b.s.alto < 2 ? 60000 : Infinity) /* basamenti di cemento e paravalanghe */; if (E > serve) { if (!U.presoDaPoco(b.s, 0.4)) U.sfonda(b, ux, uz, Math.max(4, vn), q.T.di === 'gatto' ? 2.1 : 1.05, K.massa); (b.s.varchi ??= []).push([b.px, b.pz]); this.spende(f, v, Math.sqrt(Math.max(0, v * v - 2 * Math.max(0, serve - (q.T.di === 'gatto' ? SPINTA : 0)) * 0.7 / K.massa))); this.colpo(q, Math.min(vn, 6), b.px, b.pz, ux, uz, t === 'ferro' ? 'metallo' : 'legno'); continue }
      const persi = b.s.casa && b.s.alto > 2 && v > (q.T.di === 'gatto' ? 0.4 : 9) ? this.M.brecce?.sfonda(b.px, f.y + (q.T.di === 'gatto' ? 1.1 : 0.7), b.pz, ux, uz, E, q.T.di === 'gatto' ? 2.1 : 0.85) ?? 0 : 0; if (persi) { (b.s.varchi ??= []).push([b.px, b.pz]); this.spende(f, v, Math.sqrt(Math.max(0.16, v * v - 2 * Math.max(0, persi - (q.T.di === 'gatto' ? SPINTA : 0)) / K.massa))); this.colpo(q, Math.max(1.5, Math.min(v, 7)), b.px, b.pz, ux, uz, 'metallo'); continue } // casotti e garitta: le pareti cedono a pezzi, come le case
      this.contro(q, x0, z0, b.nx, b.nz, ux, uz, v, b.px, b.pz, t === 'ferro' ? 'metallo' : 'legno'); return }
    void su
  }
  mobili(q, x0, z0, ux, uz, v, K) {
    const L = this.M.mobili, f = q.f; if (!L || v < 0.2) return
    for (const o of [...L.vicini(f.x, f.z, K.su + 0.5)]) { if (!this.tocca(q, o.x, o.z, o.raggio * 0.7)) continue; if (L.bimbo(o)) { this.contro(q, x0, z0, -ux, -uz, ux, uz, v, o.x, o.z); return } const m = o.o.massa ?? o.T.massa(o.o), R = scambio(K.massa, m, v, 0.08), J = R.b * m, h = this.M.altezza(o.x, o.z) + 0.45; L.stacca(o, { J: [ux * J, J * 0.12, uz * J], K: [o.x - ux * 0.3, h, o.z - uz * 0.3], v: [0, 0, 0], forte: v + (q.T.di === 'gatto' ? 6 : 0) }); this.spende(f, v, v - R.a); this.colpo(q, Math.min(v, R.a * 2 + 0.5), o.x, o.z, ux, uz, 'legno') }
  }
  /** Il chiosco del bar: piano ci si ferma contro e il legno geme, spingendo cede; di slancio ci si passa in mezzo, ma si rallenta. La motoslitta sfonda solo dove arriva. */
  chiosco(q, x0, z0, ux, uz, v, K, dt) {
    const C = this.M.chiosco, f = q.f, U = this.U, G = q.T.di === 'gatto'; if (!C || C.lontano(f.x, f.z) > 7) return; const prova = (x, z) => this.tocca(q, x, z, 0.04)
    if (C.rotto) { if (v < 0.15) return; const kg = C.travolge(prova, ux, uz, v, f.y + K.alto); if (kg) { this.spende(f, v, v * K.massa / (K.massa + kg * (G ? 4 : 1.5))); if (!U.presoDaPoco('assi', 0.18)) { U.suona('legno', limita(0.3 + v / 8, 0, 1), f.x, f.z, true); C.frantumi(f.x + ux * 2.6, f.z + uz * 2.6, ux, uz, v * 0.6) } } return }
    const t = C.tocca(prova); if (!t) return; const [px, pz, nx, nz] = t, vn = -(ux * nx + uz * nz) * v; if (vn <= 0 && v > 0.3) return
    const spinge = G && q === this.G.q && Math.abs(this.G.c.gas) > 0.2 ? SPINTA : 0, E = 0.5 * K.massa * vn * vn
    if (G) { C.fatica += (E > 3000 && !U.presoDaPoco('colpoChiosco', 0.6) ? E * 0.25 : 0) + spinge * dt * 2.2 }
    if (G && E + spinge + C.fatica > TENUTA.serve && C.apri()) { C.frantumi(px, pz, ux, uz, Math.max(2, v)); C.gente(f.x, f.z, ux, uz, Math.max(1.5, v)); this.spende(f, v, Math.sqrt(Math.max(0.35, v * v - 2 * Math.max(0, TENUTA.serve - spinge) * 0.85 / K.massa))); this.colpo(q, limita(v, 2, 6), px, pz, ux, uz, 'legno'); C.travolge(prova, ux, uz, Math.max(1.4, v), f.y + K.alto); return }
    if (!G && vn > TENUTA.slitta) { C.colpo(px, pz, 0.55, ux, uz, vn); C.frantumi(px, pz, ux, uz, vn * 0.4) } else if (!U.presoDaPoco('geme', 0.35)) { C.geme(ux, uz, vn / (G ? 2.2 : 8) + (spinge ? 0.35 : 0)); U.suona('legno', limita(0.2 + vn / 5, 0, 0.8), px, pz) }
    this.contro(q, x0, z0, nx, nz, ux, uz, v, px, pz, 'legno')
  }
  /** Due mezzi: si scambiano la spinta secondo il peso. Sotto il gatto la motoslitta si schiaccia. */
  altri(q, ux, uz, v, K) {
    const f = q.f; for (const o of this.G.lista) {
      if (o === q || o.perso) continue; const x = o.f?.x ?? o.x, z = o.f?.z ?? o.z, KO = SAGOME[o.T.di], R = (K.su + KO.su) + 0.4; if (Math.abs(x - f.x) > R || Math.abs(z - f.z) > R) continue; const og = o.f?.rotta ?? Math.PI - o.giro, s = Math.sin(og), c = Math.cos(og); let tocca = false, px = 0, pz = 0
      for (const [a, l] of [[KO.su, 0], [KO.giu, 0], [0, 0], [KO.su * 0.6, KO.largo], [KO.su * 0.6, -KO.largo], [KO.giu * 0.6, KO.largo], [KO.giu * 0.6, -KO.largo]]) { const X = x + s * a + c * l, Z = z - c * a + s * l; if (this.tocca(q, X, Z, 0.05)) { tocca = true; px = X; pz = Z; break } }
      if (o.corpo) { const [a, la] = this.nel(f, x, z); if (q.T.di === 'gatto' && a < 1.9 && a > -2.4 && Math.abs(la) < 1.9 && o.corpo.p[1] - f.y < 0.9) this.G.lama.slitte.posa(o); else continue } // scivolata sotto: torna un mezzo, e i cingoli la schiacciano
      if (!tocca) continue; if (q === this.G.q && q.T.di === 'gatto' && o.T.di === 'slitta' && f.v > 0 && v < SLITTA_LAMA.v && this.G.lama.b < SLITTA_LAMA.alta && this.nel(f, px, pz)[0] > 2.3) { this.G.lama.slitte.prendi(o, f); continue } this.G.sveglia(o); const g = o.f, l = Math.hypot(x - f.x, z - f.z) || 1, nx = (x - f.x) / l, nz = (z - f.z) / l, vn = (f.vx - g.vx) * nx + (f.vz - g.vz) * nz; o.scosso = true; o.quieto = 0
      const sotto = q.T.di === 'gatto' && o.T.di === 'slitta', E = scambio(K.massa, KO.massa, Math.max(0, vn), sotto ? 0 : 0.15); if (vn > 0.05) { f.vx -= nx * E.a; f.vz -= nz * E.a; g.vx += nx * E.b; g.vz += nz * E.b; g.om += limita(vn * 0.25 * (Math.random() < 0.5 ? -1 : 1), -2, 2) } g.x += nx * 0.06 * (KO.massa > K.massa * 3 ? 0.05 : 1); g.z += nz * 0.06 * (KO.massa > K.massa * 3 ? 0.05 : 1); if (KO.massa > K.massa * 3) { f.x -= nx * 0.06; f.z -= nz * 0.06 }
      if (vn > 0.8 && !this.U.presoDaPoco(`c${q.id}-${o.id}`, 0.5)) { this.colpo(q, E.a * 1.2 + 0.5, px, pz, nx, nz, 'metallo'); this.G.danni.botta(o, limita(E.b * (sotto ? 0.16 : 0.05), 0, 0.8), { x: px, y: g.y + 0.5, z: pz, dx: nx, dz: nz, vn: Math.max(vn, sotto ? 7 : 0) }); if (E.b > 5 && o.T.di === 'slitta' && !g.giu) { g.rollio = 0.05 * Math.sign(caso(-1, 1)); g.ribalta(Math.sign(g.rollio)) } if (q === this.G.q && o !== this.G.q && vn > 8 && q.T.di === 'slitta') this.G.scendi({ v: vn * 0.6, dx: ux, dz: uz }) }
      if (sotto && !o.schiacciata) { const [a, la] = this.nel(f, x, z); if (Math.abs(a) < 2.4 && Math.abs(la) < 1.9) { o.schiacciata = true; this.G.danni.schiaccia(o) } }
    }
  }
  /** Muri, piloni, rocce, cannoni: provati nei punti sporgenti della sagoma. */
  muri(q, x0, z0, ux, uz, v, K) {
    const M = this.M, U = this.U, f = q.f, s = Math.sin(f.rotta), c = Math.cos(f.rotta); M.senzaAlberi = U.S.soloMuti = true
    try { for (const [a, l] of K.prove) { if (f.v * a < -0.1 && Math.abs(l) < 1) continue; const x = f.x + s * a + c * l, z = f.z - c * a + s * l; if (this.G.peso.vicinoLago && M.paesaggio?.centro && this.G.peso.vicinoLago(x, z)) continue; const u = this.G.urtoFisso(x, z); if (!u) continue; let nx = x - u[0], nz = z - u[1]; const L = Math.hypot(nx, nz) || 1; nx /= L; nz /= L; if (ux * nx + uz * nz > -0.05) { nx = f.x - x; nz = f.z - z; const k = Math.hypot(nx, nz) || 1; nx /= k; nz /= k; if (ux * nx + uz * nz > 0) continue }
      M.senzaAlberi = U.S.soloMuti = false; const G = q.T.di === 'gatto', E = 0.5 * K.massa * v * v + (G ? SPINTA : 0); if (G && M.crolli?.urta(x, z, ux, uz, E)) { this.spende(f, v, v * 0.45); this.colpo(q, Math.max(2, Math.min(v, 8)), x, z, ux, uz, 'metallo'); return } const persi = v > (G ? 0.4 : 9) ? M.brecce?.sfonda(x, f.y + (G ? 1.1 : 0.7), z, ux, uz, E, G ? 2.1 : 0.85) ?? 0 : 0; if (persi) { this.spende(f, v, Math.sqrt(Math.max(0.16, v * v - 2 * Math.max(0, persi - (G ? SPINTA : 0)) / K.massa))); this.colpo(q, Math.max(1.5, Math.min(v, 7)), x, z, ux, uz, 'legno'); return }
      this.contro(q, x0, z0, nx, nz, ux, uz, v, x, z, 'legno'); return } } finally { M.senzaAlberi = U.S.soloMuti = false }
  }

  // ───────── La gente (i piccoli li ha già fermati `salva`)
  gente(q, dt, S) {
    const f = q.f, v = Math.hypot(f.vx, f.vz), K = SAGOME[q.T.di], M = this.M; if (v < 0.8 || f.y - M.altezza(f.x, f.z) > 1.6) return; const ux = f.vx / v, uz = f.vz / v
    for (const n of S.gente?.lista ?? []) { if (!n.vivo || protetto(n) || n.lotta?.lama || (q === this.G.q && this.G.lama.persone.lista.some((p) => p.n === n)) /* è già sulla lama: non lo si investe di nuovo */ || Math.abs(n.x - f.x) > 5 || Math.abs(n.z - f.z) > 5 || !this.tocca(q, n.x, n.z, 0.3) || this.U.presoDaPoco(n, 1.4)) continue; const [a, l] = this.nel(f, n.x, n.z); if (q === this.G.q && q.T.di === 'gatto' && a > 2.2 && f.v > 0 && Math.abs(l) < 2.1 && v < SOGLIE.lama && this.G.lama.b < 0.4 && (this.G.lama.corpi.prendi('gente', n, ux, uz, v, S) || this.G.lama.persone.prendi(n, l, ux, uz, v, S))) { vivo.manda('reato', { tipo: 'investito', x: n.x, z: n.z, gravita: 1 }); this.U.suona('corpo', 0.3, n.x, n.z); continue } /* sulla lama */ const lato = Math.sign(l) || 1, s = Math.sin(f.rotta), c = Math.cos(f.rotta), b = v * (a > 0.8 ? 1 : 0.5), k = q.T.di === 'gatto' ? 1.5 : 0.9 // da lontano, dove il corpo vero non c'è, il gatto spinge di lato
      if (v > SOGLIE.cade && this.G.investe.prende(q, 'gente', n, a, l, v, ux, uz, S)) { this.U.suona('corpo', limita(v / 9, 0.2, 1), n.x, n.z); this.spende(f, v, v * (1 - 74 / (K.massa + 74))); if (v > 3) vivo.manda('reato', { tipo: 'investito', x: n.x, z: n.z, gravita: v > 8 ? 2.4 : 1.4 }); continue }
      this.U.suona('corpo', limita(b / 10, 0.15, 1), n.x, n.z); if (b < 1.2 && q.T.di !== 'gatto') { n.tregua = Math.max(n.tregua ?? 0, 1.2); continue } this.U.travolge(n, ux * b * 0.9 + c * lato * k * 2.4, uz * b * 0.9 + s * lato * k * 2.4, Math.max(1.6, b), S); this.spende(f, v, v * (1 - 74 / (K.massa + 74))); if (v > 3) vivo.manda('reato', { tipo: 'investito', x: n.x, z: n.z, gravita: 1.4 }) }
    for (const r of M.persone?.vicine?.(f.x, f.z, 5, (this.vic ??= [])) ?? []) if (!r.bambino && !M.persone.di?.(r)?.lotta?.lama && this.tocca(q, r.x, r.z, 0.3) && !this.U.presoDaPoco(r, 1.4)) { const [ra, rl] = this.nel(f, r.x, r.z); if (q === this.G.q && q.T.di === 'gatto' && ra > 2.2 && f.v > 0 && Math.abs(rl) < 2.1 && v < SOGLIE.lama && this.G.lama.b < 0.4 && this.G.lama.corpi.prendi('festa', r, ux, uz, v, S)) { vivo.manda('reato', { tipo: 'investito', x: r.x, z: r.z, gravita: 1 }); this.U.suona('corpo', 0.3, r.x, r.z); continue } if (v > SOGLIE.cade && this.G.investe.prende(q, 'festa', r, ...this.nel(f, r.x, r.z), v, ux, uz, S)) { this.U.suona('corpo', limita(v / 9, 0.2, 1), r.x, r.z); if (v > 3) vivo.manda('reato', { tipo: 'investito', x: r.x, z: r.z, gravita: 2 }); continue } M.persone.butta(r, { vx: ux * v * 0.9, vy: 0.6 + v * 0.15, vz: uz * v * 0.9, come: 'scontro', forza: limita(v / 7, 0.3, 1.2) }); this.U.suona('corpo', limita(v / 10, 0.15, 1), r.x, r.z); if (v > 3) vivo.manda('reato', { tipo: 'investito', x: r.x, z: r.z, gravita: 1.4 }) } if (this.vic) this.vic.length = 0
  }
}
