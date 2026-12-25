// Chi sta dietro al banco e chi ci si appoggia: le persone vere di src/persone.js con un copione. L'oste pulisce, ti guarda, prende il
// bicchiere da sotto, lo riempie, te lo spinge davanti, brinda col tuo. Le mani arrivano dove serve e il bicchiere segue la mano, non il contrario.
// Tutto nel sistema del banco: +z verso chi ordina, il piano a 1,052.
import * as THREE from 'three'
import { AZIONI, B, tieni, bevi, liscio, vaga } from './movimenti.js'
import { modello } from './cibi.js'
import { materia, tornio, filo, fondiMaterie, ricco } from './scultura.js'

export const PIANO = 1.052
/** Dove finisce quello che ordini, a portata della tua mano. */
export const DAVANTI = [0.12, 0.07]
const QUI = { x: 0.08, y: 0.02, z: -0.47 }, CHI = ['tirolese', 'cameriera', 'montanaro'], OSPITI = ['montanaro', 'sciatrice', 'nonno'], VUOTO = {}
const BEVE = 2.55, PORTA = 1.6, DATO = 1.0, LIVELLO = new Set(['bombardino', 'te'])
const COLORE = { bombardino: '#f0a21c', grappa: '#e6bd4c', te: '#b9530a', brule: '#4a0713', cioccolata: '#4a2413' }
const mescola = (a, b, k) => a + (b - a) * k

/** La bottiglia scura e il bricco smaltato. */
function versatoio(bricco) {
  const P = bricco
    ? [materia(tornio([[0.001, 0.003], [0.062, 0.002], [0.07, 0.01], [0.068, 0.09], [0.05, 0.15], [0.046, 0.175], [0.05, 0.185], [0.046, 0.184], [0.042, 0.17], [0.001, 0.165]], { lati: 48, giri: 50 }), (x, y) => (y > 0.178 ? [0.02, 0.03, 0.06] : [0.055, 0.13, 0.27]), { ruvido: 0.2 }), materia(filo([[0.045, 0.16, 0], [0.1, 0.155, 0], [0.108, 0.09, 0], [0.066, 0.045, 0]], 0.008, 10, 28), '#16305c', { ruvido: 0.25 }), materia(filo([[-0.055, 0.1, 0], [-0.085, 0.13, 0], [-0.1, 0.178, 0]], 0.012, 12, 18), '#1f4478', { ruvido: 0.2 })]
    : [materia(tornio([[0.001, 0.004], [0.034, 0.001], [0.039, 0.008], [0.039, 0.14], [0.036, 0.165], [0.017, 0.205], [0.0128, 0.23], [0.0122, 0.275], [0.0148, 0.28], [0.0148, 0.292], [0.01, 0.293], [0.001, 0.29]], { lati: 40, giri: 60 }), '#2a1a08', { tipo: 'vetro', ruvido: 0.07 }), materia(tornio([[0.0393, 0.05], [0.0396, 0.052], [0.0396, 0.118], [0.0393, 0.12]], { lati: 40, giri: 10 }), '#e9dfc4', { ruvido: 0.9 })]
  const m = new THREE.Mesh(fondiMaterie(P), ricco()); m.castShadow = true; m.userData = bricco ? { presa: [0.1, 0.11, 0], bocca: [-0.1, 0.178, 0] } : { presa: [0, 0.09, 0], bocca: [0, 0.292, 0] }; return m
}

export class Oste {
  constructor(G) {
    this.G = G; this.t = 0; this.fase = 'calmo'; this.da = 0; this.u = 0; this.M = new THREE.Matrix4(); this.corr = [new THREE.Vector3(), new THREE.Vector3()]; this.presa = [new THREE.Vector3(), new THREE.Vector3()]; this.tocca = [false, false]; this.punto = null; this.cosa = null; this.impugna = new THREE.Vector3(-0.3, 0.8, -0.3)
  }
  /** Un altro rifugio, un'altra persona. */
  cambia(persone, n, terra) {
    if (!persone || (this.persone === persone && this.n === n && this.gruppo)) return; this.via(); this.persone = persone; this.n = n
    this.gruppo = persone.gruppo({ G: this.G, nome: 'banco', suolo: (x, z) => (z > 0.33 ? terra() : QUI.y), seme: 11 + n, gente: [
      { tipo: CHI[n % 3], seme: [41, 12, 77][n % 3], x: QUI.x, y: QUI.y, z: QUI.z, giro: 0, fa: 'sta', recita: (p, dt, capo) => this.recita(p, dt, capo) },
      { tipo: OSPITI[n % 3], seme: 23 + n, x: 1.04, y: terra(), z: 0.99, giro: -2.2, fa: 'siede', fa2: 'beve', m: { quota: 0.54, tavolo: 1.0, bicchiere: 1, centro: { x: 0, y: 1.5, z: 0.4 } }, cose: [['R', 'boccale']] },
    ] })
  }
  via() { const P = this.persone; if (this.gruppo && P) { const i = P.gruppi.indexOf(this.gruppo); if (i >= 0) P.gruppi.splice(i, 1); this.gruppo.via = true; if (this.gruppo.pronto) this.gruppo.spegni() } this.gruppo = null; this.lascia() }
  /** La persona c'è e sta al suo posto? Se scappa o non è ancora scesa dalla rete, le cose si muovono lo stesso. */
  get pronto() { const p = this.gruppo?.pronto && this.gruppo.gente[0]; return p && p.rif.stato === 'festa' ? p : null }
  fai(fase) { this.fase = fase; this.da = this.t }

  /** Serve: `p` è il modello, già figlio del banco. Torna quanti secondi ci vogliono. */
  servi(p, id, tipo) {
    this.lascia(); this.cosa = p; this.id = id; this.tipo = tipo; this.u = 0; this.fai('serve'); p.visible = false; p.rotation.set(0, tipo === 'mangia' ? 0.5 : -0.6, 0)
    if (tipo === 'bere') { const bricco = id !== 'bombardino' && id !== 'grappa'; this.vaso = bricco ? (this.bricco ??= versatoio(true)) : (this.bottiglia ??= versatoio(false)); this.vaso.visible = false; this.G.add(this.vaso)
      this.filo ??= new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0022, 1, 8).translate(0, -0.5, 0), new THREE.MeshStandardMaterial({ roughness: 0.15 })); this.filo.material.color.set(COLORE[id] ?? '#b9530a'); this.filo.visible = false; this.G.add(this.filo); if (LIVELLO.has(id)) p.children[0].scale.y = 0.04 }
    return (this.dura = { bere: BEVE, mangia: PORTA, zaino: DATO }[tipo])
  }
  lascia() { this.vaso?.removeFromParent(); this.filo?.removeFromParent(); this.vaso = null; this.cosa = null }
  /** Il suo bicchierino, per il brindisi. punto: dov'è il tuo bicchiere, nel sistema del banco. */
  brinda(punto) { this.punto = punto; this.fai('brinda'); this.suo ??= modello('grappa'); this.G.add(this.suo); this.suo.visible = false }

  passo(dt) {
    this.t += dt; this.u = this.t - this.da; if (this.suo && this.fase !== 'brinda') this.suo.visible = false
    if (this.fase === 'serve' && this.cosa) this.muovi()
  }
  /** Dove devono stare le cose in questo istante, mano o non mano. */
  muovi() {
    const u = this.u, p = this.cosa, [X, Z] = DAVANTI, M = this.presa, mano = this.pronto
    if (this.tipo === 'bere') {
      const su = liscio(0.25, 0.6, u), va = liscio(2.1, 2.45, u); p.visible = u > 0.25; p.position.set(mescola(0.02, X, va), PIANO - 0.3 * (1 - su), mescola(-0.13, Z, va))
      if (mano && this.tocca[0] && su > 0.02) { const k = 1 - liscio(0.94, 1, su), q = Math.max(k, va > 0 && va < 1 ? 1 : 0) * 0.85; p.position.x = mescola(p.position.x, M[0].x, q); if (k > 0) p.position.y = mescola(p.position.y, M[0].y - 0.055, k * 0.85); p.position.z = mescola(p.position.z, M[0].z, q) }
      // si versa: la bocca sta sopra il bicchiere, il collo punta via da chi versa, il filo scende dritto e il livello sale
      const V = this.vaso, alto = this.id === 'grappa' ? 0.117 : 0.105, by = PIANO + alto + 0.055, piega = liscio(0.88, 1.22, u) * (1 - liscio(1.76, 1.98, u)) * (V === this.bricco ? 0.95 : 1.75), ci = liscio(0.35, 0.82, u) * (1 - liscio(1.9, 2.25, u)); V.visible = u > 0.4 && u < 2.25; V.rotation.set(0, GIRA, piega)
      const b = V1.fromArray(V.userData.bocca).applyEuler(V.rotation), h = V2B.fromArray(V.userData.presa).applyEuler(V.rotation); V.position.set(mescola(-0.3, 0.02 - b.x, ci), mescola(0.7, by - b.y, ci), mescola(-0.3, -0.13 - b.z, ci)); this.impugna.copy(V.position).add(h)
      const versa = liscio(1.15, 1.3, u) * (1 - liscio(1.75, 1.85, u)); if (mano && this.tocca[1]) V.position.lerp(h.subVectors(M[1], h), 1 - 0.4 * versa)
      const scorre = u > 1.24 && u < 1.78, pieno = liscio(1.24, 1.78, u); this.filo.visible = scorre; if (scorre) { b.add(V.position); this.filo.position.set(b.x, b.y - 0.004, b.z); this.filo.scale.set(1, Math.max(0.01, b.y - PIANO - 0.022 - (alto - 0.03) * pieno), 1) } if (LIVELLO.has(this.id)) p.children[0].scale.y = mescola(0.04, 1, pieno)
    } else if (this.tipo === 'mangia') {
      const su = liscio(0.2, 0.65, u), va = liscio(0.75, 1.3, u); p.visible = u > 0.2; p.position.set(mescola(0.06, X, va), PIANO - 0.32 * (1 - su) + 0.045 * Math.sin(Math.PI * va), mescola(-0.17, Z + 0.03, va)); this.impugna.copy(p.position)
      if (mano && this.tocca[0] && this.tocca[1]) { V1.addVectors(M[0], M[1]).multiplyScalar(0.5); V1.y -= 0.012; if (V1.z > -0.24 && V1.y < PIANO && su > 0.9) V1.y = PIANO; p.position.lerp(V1, 1 - liscio(1.3, 1.45, u)) } // il piatto sta fra le due mani
    } else { const su = liscio(0.15, 0.5, u), va = liscio(0.45, 0.95, u); p.visible = u > 0.15; p.position.set(mescola(-0.05, 0.1, va), PIANO - 0.3 + 0.32 * su + 0.13 * va, mescola(-0.17, 0.07, va)); if (mano && this.tocca[1]) p.position.lerp(V1.copy(M[1]).setY(M[1].y - 0.04), 0.85 * su) }
  }

  /** Una mano in un punto del banco, e ci arriva davvero: l'errore del quadro prima si corregge in questo. `verso`: dita, palmo. */
  arriva(p, dt, l, x, y, z, dita, palmo, stretta = 0.55, quanto = 1) {
    // si mira col polso: la presa sta un palmo più avanti, lungo le dita e fuori dal palmo; quel poco che resta lo corregge l'errore visto
    const c = p.corpo, D = Math.hypot(...dita), n = (dita[0] * palmo[0] + dita[1] * palmo[1] + dita[2] * palmo[2]) / (D * D), px = palmo[0] - dita[0] * n, py = palmo[1] - dita[1] * n, pz = palmo[2] - dita[2] * n, N = Math.hypot(px, py, pz) || 1, a = 0.088 / D * c.k, b = 0.036 / N * c.k
    const q = c.locale(V2, x, y, z), k = this.corr[l], g = this.presa[l], s = l ? -1 : 1; if (this.tocca[l]) { const r = Math.min(1, dt * 3.5); k.x = lim(k.x + (x - g.x) * r); k.y = lim(k.y + (y - g.y) * r); k.z = lim(k.z + (z - g.z) * r) }
    c.mano(l, q.x + (k.x - dita[0] * a - px * b) / c.k, q.y + (k.y - dita[1] * a - py * b) / c.k, q.z + (k.z - dita[2] * a - pz * b) / c.k, quanto); c.palmo(l, ...dita, ...palmo); c.dita(l, stretta, stretta * 0.85); c.gomito(l, s * 0.85, -0.9, -0.35); this.chiama[l] = true
  }
  recita(p, dt, capo) {
    const c = p.corpo, T = c.T, u = this.u, t = p.t; c.vx = c.vz = 0; c.giro += -c.giro * Math.min(1, dt * 4)
    for (const l of [0, 1]) { const e = capo.presa(p, l ? 'R' : 'L', this.M, 0.036).elements; this.presa[l].set(e[12], e[13], e[14]); this.tocca[l] = true } this.chiama = [false, false]; c.fretta = this.fase === 'serve' || this.fase === 'brinda' ? 2.1 : 1
    AZIONI.sta(c, t, VUOTO); const e = p.gruppo.eroe, cosa = this.cosa, tu = Math.hypot(e.x, e.z) < 6 ? e : null; T[B.aperti] = 9
    const appoggia = (l, x, z = -0.1) => this.arriva(p, dt, l, x + 0.012 * vaga(t * 0.4, l * 3), PIANO + 0.045, z, [l ? 0.35 : -0.35, -0.05, 0.92], [0, -1, 0.05], 0.16)
    const straccio = () => { const a = t * 2.6; T[B.sx] += 13; T[B.sy] += 5 * Math.sin(a); this.arriva(p, dt, 1, -0.27 + 0.13 * Math.sin(a), PIANO + 0.04, -0.06 + 0.055 * Math.cos(a), [0.3, -0.06, 0.95], [0, -1, 0], 0.3); appoggia(0, 0.42) }
    if (this.fase === 'serve' && cosa) this.serve(p, dt, u, c, T)
    else if (this.fase === 'brinda' && u < 3.4) this.alza(p, dt, u, c, T)
    else if (this.fase === 'saluta' && u < 1.9) { const k = liscio(0, 0.3, u) * (1 - liscio(1.5, 1.9, u)), w = Math.sin(t * 9); c.mano(1, mescola(-0.27, -0.34 + 0.07 * w, k), mescola(1.05, 1.62, k), 0.2); c.palmo(1, 0.12 * w, 1, 0.1, 0, 0, 1); c.dita(1, 0.06, 0.1); appoggia(0, 0.36); T[B.sorriso] = 0.9; T[B.bocca] = 0.25 * k }
    else if (this.fase === 'aspetta') { const k = 0.5 + 0.5 * vaga(t * 0.5, 2); T[B.sx] += 9 + 3 * k; T[B.sorriso] = 0.45; appoggia(0, 0.38); appoggia(1, -0.26) }
    else straccio()
    for (const l of [0, 1]) if (!this.chiama[l]) this.corr[l].multiplyScalar(Math.exp(-dt * 6))
    if (this.fase === 'serve' && cosa && u > 0.3 && u < 1.6) c.guarda(cosa.position.x, cosa.position.y + 0.05, cosa.position.z, 0.95); else if (tu && this.fase !== 'calmo') c.guarda(tu.x, tu.y + 1.52, tu.z, 0.95); else if (tu) c.guarda(tu.x, tu.y + 1.5, tu.z, 0.6 * liscio(0.2, 0.5, Math.sin(t * 0.6)))
  }
  serve(p, dt, u, c, T) {
    const o = this.cosa.position, [X, Z] = DAVANTI, su = (y) => Math.max(0.78, y); T[B.sorriso] = 0.35
    if (this.tipo === 'bere') { // sinistra al bicchiere, destra a versare
      const basso = 1 - liscio(0.2, 0.6, u), va = liscio(2.1, 2.45, u), via = liscio(2.4, 2.6, u); T[B.sx] += 8 + 12 * basso + 9 * va; T[B.sz] += 3 * basso
      this.arriva(p, dt, 0, mescola(0.02, X, va) + 0.012 + 0.1 * via, su(PIANO + 0.055 - 0.3 * basso), mescola(-0.13, Z, va) - 0.004 - 0.12 * via, [-0.45, 0, 0.88], [-0.88, 0, -0.45], 0.6 - 0.35 * via)
      const q = this.impugna, k = Math.min(1, this.vaso.rotation.z / 1.3); if (u < 2.2) { this.arriva(p, dt, 1, q.x, su(q.y), q.z, [mescola(0.35, 0.85, k), mescola(0, -0.1, k), mescola(0.92, -0.1, k)], [mescola(0.9, 0.05, k), mescola(0, -0.95, k), mescola(-0.35, 0.1, k)], 0.8); c.gomito(1, -1, -0.5, 0.1) }
      T[B.spR] += 9 * liscio(0.6, 0.95, u) * (1 - liscio(1.7, 2, u))
    } else if (this.tipo === 'mangia') { const basso = 1 - liscio(0.15, 0.65, u), va = liscio(0.75, 1.3, u), via = liscio(1.42, 1.6, u), q = this.impugna; T[B.sx] += 8 + 13 * basso + 12 * va; for (const l of [0, 1]) { const s = l ? -1 : 1; this.arriva(p, dt, l, q.x + s * (0.115 + 0.06 * via), su(q.y + 0.012), q.z - 0.02 - 0.16 * via, [-s * 0.3, 0.05, 0.95], [-s * 0.55, 0.8, -0.1], 0.34) } } else { const basso = 1 - liscio(0.1, 0.5, u), va = liscio(0.45, 0.95, u); T[B.sx] += 8 + 12 * basso + 9 * va; this.arriva(p, dt, 1, mescola(-0.05, 0.1, va), su(PIANO - 0.26 + 0.32 * (1 - basso) + 0.13 * va), mescola(-0.17, 0.07, va), [0.3, 0.15, 0.94], [0.85, 0.3, -0.3], 0.5) }
  }
  /** Il brindisi: il suo bicchierino va a toccare il tuo, poi lo butta giù. */
  alza(p, dt, u, c, T) {
    const q = this.punto?.(V1), su = liscio(0.05, 0.5, u) * (1 - liscio(0.85, 1.1, u)), be = liscio(1.1, 1.45, u) * (1 - liscio(2.1, 2.5, u)), via = liscio(2.7, 3.1, u), S = this.suo; T[B.sorriso] = 0.85; T[B.sx] += 13 * su
    this.arriva(p, dt, 0, 0.4, PIANO + 0.045, -0.1, [-0.35, -0.05, 0.92], [0, -1, 0.05], 0.16)
    if (be > 0.01) bevi(c, 1, be, 0.4); else if (q && su > 0.01) { const x = q.x - 0.045, y = q.y - 0.05, z = q.z - 0.062 - 0.05 * (1 - liscio(0.42, 0.54, u)); this.arriva(p, dt, 1, mescola(-0.16, x, su), mescola(PIANO + 0.12, y, su), mescola(-0.14, z, su), [0.3, 0.05, 0.95], [0.95, 0, -0.3], 0.72); T[B.spR] += 12 * su } else tieni(c, 1, -0.16, 1.14 - 0.2 * via, 0.3)
    if (S) { S.visible = u > 0.02 && via < 0.9; const g = this.presa[1]; S.position.set(g.x, g.y - 0.035, g.z); S.rotation.set(be * -0.95, 0, 0) }
  }
}
const GIRA = 2.15, V1 = new THREE.Vector3(), V2B = new THREE.Vector3(), V2 = { x: 0, y: 0, z: 0 }, lim = (x) => Math.max(-0.09, Math.min(0.09, x))
