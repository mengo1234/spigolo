// Il corpo e il viso delle comparse: gli stessi sciatori veri del giocatore, vestiti da altri. Pochi insieme e solo vicini.
// Le labbra seguono le lettere della frase, gli occhi si muovono prima della testa, le mani parlano con chi parla.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Sciatore, posaIdeale, BRACCIA } from './sciatore.js'
import { posaCaduta, corica } from './caduta.js'
import { daiVolto, MOSSE } from './volti.js'
import { labbra } from './labbra-voce.js'
import { pallaPigiata } from './palle-neve.js'
import { compilaPrima } from './ombre.js'
import { verso } from './comparse.js'
import { CorpoAttore } from './corpo-attore.js'
import { sorso } from './cose-attori.js'

const G = 180 / Math.PI, limita = (x, a, b) => Math.min(b, Math.max(a, x)), liscio = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, onda = (t, f) => 0.5 + 0.5 * Math.sin(t * f)
const caso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
// Le braccia: [braccio, avambraccio] del lato destro; x fuori, y su, z avanti. Il sinistro è lo specchio.
const GIU = [[0.24, -0.96, 0.06], [0.04, -0.9, 0.42]], MEZZO = [[0.26, -0.9, 0.3], [0.04, 0.05, 0.99]]
const FIANCO = [[0.74, -0.62, -0.22], [-0.66, -0.62, 0.4]], misto = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k)
/** Il ritmo delle mani: sale di scatto, si ferma, torna piano. f = colpi al secondo, mai due uguali. */
const battito = (t, f) => { const n = Math.floor(t * f), q = t * f - n; return (0.55 + 0.45 * caso(n * 3.1)) * liscio(0, 0.22, q) * (1 - liscio(0.45, 0.98, q)) }
/** Ogni gesto: (u 0..1, t secondi, verso) → { D, S: braccia; busto, spalle, su (testa), no (testa), piega, avanti } */
export const GESTI = {
  // chi parla batte le parole con le mani: un colpo, una pausa, un altro; le mani restano davanti al petto, i polsi dritti
  parla: (u, t) => { const b = battito(t, 1.25), c = liscio(0.55, 0.8, onda(t + 1.7, 1.1)); return { D: [[0.3, -0.86, 0.3 + 0.1 * b], [0.02 + 0.16 * c, 0.12 + 0.34 * b, 0.92]], S: [misto(GIU[0], [0.3, -0.88, 0.28], c), misto(GIU[1], [0.08, 0.1 + 0.2 * b, 0.92], c)] } },
  spiega: (u, t) => { const b = battito(t, 0.95), a = 0.1 + 0.38 * onda(t, 1.5); return { D: [[0.32, -0.84, 0.36], [a, 0.12 + 0.22 * b, 0.9]], S: [[0.32, -0.84, 0.36], [a, 0.12 + 0.22 * b, 0.9]], busto: 5 } },
  mostra: (u, t) => { const b = onda(t, 1.35); return { D: [[0.4, -0.8, 0.3], [0.2 + 0.75 * b, 0.16, 0.85 - 0.3 * b]], S: GIU, spalle: -5 * b, busto: 3 } },
  indica: (u, t, v) => { const s = Math.sin(v), c = Math.cos(v); return { D: [[0.18 + 0.8 * s, -0.12, 0.96 * c], [0.98 * s, 0.05 + 0.04 * Math.sin(t * 8), 0.98 * c]], S: GIU, spalle: -limita(v * G * 0.3, -25, 25), no: v * G * 0.5 * (u < 0.45 ? 1 : 0) } },
  saluta: (u, t) => ({ D: [[0.72, 0.3, 0.35], [0.42 * Math.sin(t * 9), 0.95, 0.12]], S: GIU }),
  aiuto: (u, t) => { const q = 0.55 * Math.sin(t * 6); return { D: [[0.55, 0.75, 0.1], [q, 0.95, 0.1]], S: [[0.55, 0.75, 0.1], [q, 0.95, 0.1]], su: 6 } },
  spalle: () => ({ D: [[0.42, -0.8, 0.25], [0.8, 0.22, 0.5]], S: [[0.42, -0.8, 0.25], [0.8, 0.22, 0.5]], su: 5, piegata: 9 }),
  pugno: (u, t) => ({ D: [[0.34, -0.3 + 0.12 * Math.sin(t * 13), 0.85], [0.02, 0.96, 0.22]], S: FIANCO, busto: 9 }),
  accusa: (u, t) => { const b = battito(t, 2.1); return { D: [[0.3, -0.6 + 0.2 * b, 0.62 + 0.2 * b], [-0.04, 0.4 - 0.12 * b, 0.92]], S: FIANCO, busto: 8 + 3 * b } }, // il dito verso di te, a scatti, col gomito piegato
  fianchi: () => ({ D: [[0.74, -0.62, -0.22], [-0.66, -0.62, 0.4]], S: [[0.74, -0.62, -0.22], [-0.66, -0.62, 0.4]] }),
  conserte: () => ({ D: [[0.2, -0.86, 0.46], [-0.93, 0.18, 0.3]], S: [[0.2, -0.88, 0.42], [-0.9, 0.05, 0.42]], busto: -1 }),
  petto: (u, t) => ({ D: [[0.32, -0.82, 0.46], [-0.72, 0.48, 0.5 + 0.03 * Math.sin(t * 5)]], S: GIU, su: -4 }),
  calma: (u, t) => { const b = 0.1 * Math.sin(t * 3.4), q = [[0.3, -0.76 + b * 0.6, 0.5], [0.1, 0.02 + b, 0.96]]; return { D: q, S: q, busto: 3 } },
  dito: (u, t) => ({ D: [[0.3, -0.66, 0.66], [0.32 * Math.sin(t * 8), 0.96, 0.15]], S: [[0.74, -0.62, -0.22], [-0.66, -0.62, 0.4]], no: 9 * Math.sin(t * 8) }),
  testa: () => ({ D: [[0.8, 0.28, 0.42], [-0.62, 0.72, -0.25]], S: [[0.8, 0.28, 0.42], [-0.62, 0.72, -0.25]], su: -10 }),
  gratta: (u, t) => ({ D: [[0.78, 0.2, 0.42], [-0.6, 0.76, -0.2 + 0.06 * Math.sin(t * 14)]], S: GIU, piegata: 11 }),
  freddo: (u, t) => { const b = 0.05 * Math.sin(t * 22); return { D: [[0.16, -0.9, 0.42], [-0.85, 0.3 + b, 0.42]], S: [[0.16, -0.9, 0.42], [-0.85, 0.16 - b, 0.46]], busto: 7 + 0.7 * Math.sin(t * 25), spalle: 1.2 * Math.sin(t * 23) } },
  applaude: (u, t) => { const b = Math.abs(Math.sin(t * 9)) * 0.3; return { D: [[0.24, -0.72, 0.65], [-0.42 + b, 0.45, 0.8]], S: [[0.24, -0.72, 0.65], [-0.42 + b, 0.45, 0.8]] } },
  abbraccia: (u) => { const k = liscio(0, 0.4, u); return { D: [[0.9, -0.1 - 0.2 * k, 0.4], [0.5 - 0.2 * k, 0.35, 0.8]], S: [[0.9, -0.1 - 0.2 * k, 0.4], [0.5 - 0.2 * k, 0.35, 0.8]] } },
  beve: (u) => { const k = liscio(0.1, 0.35, u) * (1 - liscio(0.75, 0.95, u)); return { D: [[0.3, -0.85 + 0.5 * k, 0.5 + 0.2 * k], [-0.1 - 0.4 * k, 0.2 + 0.65 * k, 0.9 - 0.75 * k]], S: GIU, su: 14 * k } },
  filma: (u, t) => ({ D: [[0.38, -0.32, 0.85], [-0.36, 0.66, 0.42]], S: [[0.24, -0.55, 0.8], [-0.62, 0.62, 0.3]], su: 1.5 * Math.sin(t * 1.3) }),
  orologio: () => ({ D: GIU, S: [[0.3, -0.5, 0.75], [-0.85, 0.2, 0.42]], su: -14, no: -14 }),
  annuisce: (u, t) => ({ su: 6 * Math.sin(t * 9) }), nega: (u, t) => ({ no: 16 * Math.sin(t * 7) }),
  ride: (u, t) => ({ D: [[0.3, -0.85, 0.4], [-0.75, 0.05, 0.6]], S: GIU, busto: 8 + 2.5 * Math.sin(t * 17), su: 9 + 2 * Math.sin(t * 17) }),
  spinta: (u) => { const c = liscio(0, 0.3, u), v = liscio(0.34, 0.5, u), r = 1 - liscio(0.7, 1, u), z = -0.3 * c * (1 - v) + 0.95 * v * r; return { D: [[0.3, -0.75 + 0.6 * v * r, 0.3 + z], [0.02, 0.4 - 0.3 * v, 0.9]], S: [[0.3, -0.75 + 0.6 * v * r, 0.3 + z], [0.02, 0.4 - 0.3 * v, 0.9]], busto: -8 * c * (1 - v) + 30 * v * r, avanti: 0.35 * v * r } },
  raccoglie: (u) => { const k = Math.sin(Math.PI * u); return { D: [[0.12, -0.85, 0.5], [-0.1, -0.9, 0.42]], S: GIU, busto: 58 * k, piega: 72 * k, su: -14 * k } },
  lancio: (u) => { const c = liscio(0, 0.35, u) * (1 - liscio(0.42, 0.56, u)), v = liscio(0.42, 0.56, u), r = 1 - liscio(0.75, 1, u); return { D: [[0.3 + 0.4 * c, -0.75 + 1.15 * c + 0.7 * v * r, 0.35 - 0.85 * c + 0.6 * v * r], [0.08, 0.1 + 0.85 * c - 0.2 * v, 0.9 - 1.2 * c]], S: [[0.4, -0.6, 0.6], [0, 0.2, 0.95]], busto: -6 * c + 20 * v * r, spalle: 22 * c - 16 * v * r } },
  getta: (u) => { const c = liscio(0, 0.32, u) * (1 - liscio(0.4, 0.52, u)), v = liscio(0.4, 0.52, u); const b = [[0.45, -0.7 + 1.3 * c, 0.3], [0.05, 0.3 + 0.6 * c - 0.9 * v, 0.6]]; return { D: b, S: b, busto: 12 * v } },
  cartina: (u, t) => ({ D: [[0.26, -0.78, 0.55], [-0.12, 0.34, 0.92]], S: [[0.26, -0.78, 0.55], [-0.12, 0.34, 0.92]], su: -20, no: 8 * Math.sin(t * 1.4) }),
}
const SEDUTO = { t: 1.62, causa: 'busto', lato: 1, s: 4 } // seduto nella neve: un istante della caduta
const NULLO = {}
// Le lettere e la bocca: [apri, stretta, larga]
const BOCCHE = { a: [0.72, 0, 0.1], e: [0.46, 0, 0.35], i: [0.24, 0, 0.55], o: [0.5, 0.75, 0], u: [0.22, 1, 0], ò: [0.6, 0.6, 0], à: [0.8, 0, 0.1], è: [0.5, 0, 0.35], ì: [0.26, 0, 0.5], ù: [0.24, 1, 0], ü: [0.22, 1, 0], ä: [0.5, 0, 0.3], ö: [0.4, 0.8, 0], m: [0, 0.1, 0], b: [0, 0.1, 0], p: [0, 0.15, 0], f: [0.06, 0, 0.1], v: [0.08, 0, 0.1], ' ': [0.05, 0, 0], ',': [0, 0, 0], '.': [0, 0, 0], '!': [0.06, 0, 0], '?': [0.05, 0, 0], '…': [0, 0, 0] }, CHIUSA = [0.2, 0.05, 0.1]

const dir = (b, l) => [new THREE.Vector3(b[0][0] * l, b[0][1], b[0][2]).normalize(), new THREE.Vector3(b[1][0] * l, b[1][1], b[1][2]).normalize()]
export const MATCOSE = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 })
const COSE = new Map()
/** Le cose in mano, disegnate una volta. */
export function cosa(nome) {
  let g = COSE.get(nome); if (g) return g
  const P = [], c = new THREE.Color(), metti = (q, tinta) => { q = q.index ? q.toNonIndexed() : q; q.deleteAttribute('uv'); c.set(tinta); const n = q.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); q.setAttribute('color', new THREE.BufferAttribute(a, 3)); P.push(q) }, cil = (r0, r1, h) => new THREE.CylinderGeometry(r0, r1, h, 20), box = (a, b, d) => new THREE.BoxGeometry(a, b, d)
  if (nome === 'boccale') { metti(cil(0.042, 0.04, 0.12), '#d9921e'); metti(cil(0.045, 0.042, 0.028).translate(0, 0.07, 0), '#fff8e6'); metti(new THREE.TorusGeometry(0.032, 0.007, 8, 18).translate(0.058, 0, 0), '#e8eef2') }
  else if (nome === 'telecamera') { metti(box(0.075, 0.06, 0.12), '#1d2126'); metti(cil(0.028, 0.028, 0.05).rotateX(Math.PI / 2).translate(0, 0, -0.08), '#0c0e11'); metti(cil(0.021, 0.021, 0.004).rotateX(Math.PI / 2).translate(0, 0, -0.106), '#3f6fae'); metti(box(0.012, 0.012, 0.004).translate(0.026, 0.022, -0.061), '#ff2a1a'); metti(cil(0.012, 0.014, 0.12).translate(0, -0.09, 0.01), '#33383f') }
  else if (nome === 'thermos') { metti(cil(0.045, 0.045, 0.22), '#c0392b'); metti(cil(0.036, 0.045, 0.05).translate(0, 0.132, 0), '#d8dbe0'); metti(cil(0.0465, 0.0465, 0.03).translate(0, 0.02, 0), '#f1ead8') }
  else if (nome === 'quaderno') { metti(box(0.12, 0.17, 0.022), '#5a3a22'); metti(box(0.112, 0.162, 0.016).translate(0.006, 0, 0), '#efe6cf'); metti(box(0.122, 0.012, 0.025), '#b3161d') }
  else if (nome === 'cartina') { // la montagna disegnata, con le piste; due ante appena aperte e la carta che si vede da tutt'e due i lati
    for (const l of [-1, 1]) { const g = (q) => q.translate(l * 0.11, 0, 0).rotateY(l * 0.22), riga = (x, y, L, a, t) => metti(g(new THREE.BoxGeometry(0.009, L, 0.007).rotateZ(a).translate(x, y, 0)), t)
      metti(g(box(0.22, 0.3, 0.003)), '#fbf8ee'); metti(g(box(0.196, 0.276, 0.0045)), '#bcd9ea'); for (const [x, h] of [[-0.05, 0.17], [0.045, 0.21]]) metti(g(new THREE.CylinderGeometry(0.001, 0.056, h, 3).scale(1, 1, 0.1).translate(x, -0.135 + h / 2, 0)), '#f7fbff')
      riga(-0.045, -0.03, 0.12, 0.3, '#d12b2b'); riga(-0.06, -0.1, 0.07, -0.5, '#2468c8'); riga(0.04, 0, 0.13, -0.25, '#2468c8'); riga(0.05, -0.09, 0.08, 0.35, '#17191d') }
  }
  else metti(pallaPigiata(1).scale(0.055, 0.055, 0.055), '#f6faff') // palla di neve
  g = mergeGeometries(P); COSE.set(nome, g); return g
}

export class Attore {
  constructor(chi, mondo) {
    this.chi = chi; this.s = new Sciatore(chi.base); this.pronto = false; this.teste = []; this.t = caso(chi.voce?.timbro ?? 1) * 40; this.viso = new Float32Array(9); this.occhi = { x: 0, y: 0 }; this.batte = 1; this.scatto = 0; this.dt = 0
    this.p = { D: dir(GIU, 1), S: dir(GIU, -1), busto: 2, spalle: 0, su: 0, no: 0, piegata: 0, piega: 8, avanti: 0, k: 0 }
    this.s.gruppo.scale.setScalar(chi.statura ?? 1); this.s.gruppo.visible = false; this.s.gruppo.name = `attore:${chi.id}`
    this.fatto = this.s.pronto.then(async () => { if (!this.s.atleta) return; this.teste = daiVolto(this.s, chi); this.corpo = await CorpoAttore.nasce(this, mondo); if (chi.abito) this.vesti(chi.abito); this.pronto = true })
  }
  vesti(abito) { this.s.atleta?.colora(abito); this.corpo?.tingi(abito) }
  /** Disegna la comparsa C. occhio: la posizione della camera, per decidere quanta cura serve. */
  passo(dt, C, mondo, tu, camera = null) {
    const S = this.s, P = this.p; this.t += dt; this.dt += dt
    S.gruppo.visible = C.visibile; if (!C.visibile) return
    const t = this.t, k = 1 - Math.exp(-this.dt * 9), k2 = 1 - Math.exp(-this.dt * 5), d = this.dt; this.dt = 0
    // che cosa fa il corpo
    const g = C.gesto, parla = C.detto && C.detto.t < C.detto.dura - 0.25, R = C.umore.rabbia
    const nome = this.nome = g ? (GESTI[g.nome] ? g.nome : 'parla') : parla ? ['parla', 'spiega', 'mostra'][(C.detto.testo.length + C.n) % 3] : R > 0.5 ? 'fianchi' : C.riposo ?? null
    let f = nome ? GESTI[nome](g ? g.t / g.dura : 0, g ? g.t : t, g?.v ?? 0) : NULLO
    const D = f.D ?? GIU, Si = f.S ?? GIU, va = (o, b, l) => { for (const i of [0, 1]) { V1.set(b[i][0] * l, b[i][1], b[i][2]).normalize(); o[i].lerp(V1, k).normalize() } }
    va(P.D, D, 1); va(P.S, Si, -1)
    const meta = { busto: (f.busto ?? 2) + R * 5, spalle: f.spalle ?? 0, piega: Math.max(f.piega ?? 0, 7 + 2 * Math.sin(t * 0.8)) + (C.passetti ? 14 * Math.abs(Math.sin(t * 9)) : 0), avanti: f.avanti ?? 0 }
    for (const q in meta) P[q] += (meta[q] - P[q]) * k
    // dove guarda: prima gli occhi, poi la testa
    let gx = 0, gy = 0
    const occhi = C.guarda === 'tu' ? tu : C.guarda; this.scatto -= d
    if (this.scatto < 0) { const via = parla && !this.via && caso(t + 3) < 0.22; this.via = via; this.scatto = via ? 0.45 + caso(t) * 0.4 : 0.9 + caso(t) * 2.2; this.salto = [(caso(t + 1) - 0.5) * (via ? 30 : 3), (caso(t + 2) - 0.5) * (via ? 14 : 2)] } // chi parla ogni tanto distoglie lo sguardo per un attimo, poi torna su di te
    if (occhi) {
      let dx = occhi.x - C.x, dz = occhi.z - C.z // chi parla con te da vicino guarda a metà fra i tuoi occhi e l'obiettivo: così lo sguardo arriva a chi gioca
      if (camera && occhi === tu && C.lontano < 4) { const cx = camera.position.x - C.x, cz = camera.position.z - C.z, l = Math.hypot(dx, dz) || 1, m = Math.hypot(cx, cz) || 1; if ((dx * cx + dz * cz) / l / m > 0.5) { dx = dx / l * 0.45 + cx / m * 0.55; dz = dz / l * 0.45 + cz / m * 0.55; dx *= l; dz *= l } }
      gx = limita(verso(C.rotta, Math.atan2(dx, -dz)) * G, -85, 85); gy = limita(Math.atan2((occhi.y ?? 1.62) - 1.66 + (mondo.altezza(occhi.x, occhi.z) - mondo.altezza(C.x, C.z)), Math.hypot(dx, dz)) * G, -30, 30) }
    const giraT = limita(gx * 0.82 + (f.no ?? 0), -72, 72); P.no += (giraT - P.no) * k2; P.su += (gy * 0.8 + (f.su ?? 0) + (parla ? 2.4 * Math.sin(t * 6.1) : 0) - C.umore.triste * 10 - P.su) * k2; P.piegata += ((f.piegata ?? 0) + 3 * Math.sin(t * 0.7) - P.piegata) * k2
    const ox = limita((gx - P.no + (this.salto?.[0] ?? 0)) / 26, -1, 1), oy = limita((gy - P.su + (this.salto?.[1] ?? 0)) / 22, -0.8, 0.5), ke = 1 - Math.exp(-d * 30); this.occhi.x += (ox - this.occhi.x) * ke; this.occhi.y += (oy - this.occhi.y) * ke
    // la posa intera
    const br = { sopraS: P.S[0].toArray(), sottoS: P.S[1].toArray(), sopraD: P.D[0].toArray(), sottoD: P.D[1].toArray() }
    let p, corico = null
    if (C.fa === 'scia') { const e = C.spigolo, fr = (this.fr = (this.fr ?? 0) + ((C.frena ? 1 : 0) - (this.fr ?? 0)) * k2); p = { ...posaIdeale(e), rotta: 0, spazza: fr * 0.8, braccia: g ? br : BRACCIA, testaG: P.no, testaS: P.su * 0.6 }; if (C.uovo) Object.assign(p, { piega: 92, bustoAvanti: 55, uovo: 1, braccia: UOVO }) }
    else if (C.fa === 'caduto') { const c = { t: C.giu, causa: C.causa ?? 'busto', lato: C.lato, s: (C.v0 ?? 2) * Math.min(1, C.giu) }; p = posaCaduta({ ...posaIdeale(0), rotta: 0 }, c); corico = c }
    else if (C.fa === 'seduto') { p = posaCaduta({ ...posaIdeale(0), rotta: 0 }, SEDUTO); corico = SEDUTO; p = { ...p, testaG: P.no * 0.6, testaS: P.su } }
    else p = { piega: P.piega, spigolo: 0, angolazione: 1.6 * Math.sin(t * 0.55), bustoAvanti: P.busto, giroSpalle: P.spalle, avanti: P.avanti * 60, base: 1.05, rotta: 0, braccia: br, testaG: P.no, testaS: P.su + 5, testaL: P.piegata }
    p.tempo = t; S.applica(p); S.colloca(C.x, C.z, mondo, C.rotta, C.y)
    if (corico) { corica(S.gruppo, corico); S.gruppo.updateMatrixWorld() }
    if (this.corpo) { this.corpo.casaMia(mondo); this.corpo.passo(d, C, C.lontano) }
    // bastoni in mano solo quando scia; fermo li ha piantati nella neve (li disegna la compagnia) e le mani sono libere
    for (const b of S.bastoni) b.visible = C.bastoni === 'mano' && C.fa !== 'seduto'
    for (const q of S.piedi) q.userData.sci.visible = C.sci !== false
    this.tieni(C.cosa ?? (g?.nome === 'beve' ? 'thermos' : null)); this.faccia(d, C, parla)
  }
  tieni(nome) {
    if (nome === this.inMano) return
    this.inMano = nome; if (this.oggetto) { this.oggetto.removeFromParent(); this.oggetto = null }
    if (this.corpo?.prendi(nome)) return
    if (nome) { const o = this.oggetto = new THREE.Mesh(cosa(nome), MATCOSE); o.castShadow = true; o.position.set(0, nome === 'cartina' ? 0.06 : 0.01, nome === 'cartina' ? -0.08 : -0.03); if (nome === 'cartina') o.position.x = -0.2; this.s.guanti[1].mano.add(o) }
  }
  faccia(dt, C, parla) {
    const v = this.viso, U = C.umore, M = MOSSE, W = [0, 0, 0, 0, 0, 0, 0, 0, 0]
    if (parla) { const T = C.detto, audio = labbra(T), fase = audio?.fase ?? T.t / (T.dura - 0.35), testo = audio?.pronunciato ?? T.testo, i = Math.min(testo.length - 1, fase * testo.length | 0), q = BOCCHE[testo[i]?.toLowerCase()] ?? CHIUSA, forte = 0.85 + 0.5 * U.rabbia; W[M.apri] = (audio ? (0.32 + q[0] * 0.65) * audio.apertura : q[0]) * forte; W[M.stretta] = q[1] * 0.85 * (audio?.apertura ?? 1); W[M.sorriso] = q[2] * 0.5 }
    if (C.gesto?.nome === 'ride') { W[M.apri] = 0.35 + 0.15 * Math.sin(this.t * 17); W[M.sorriso] = 1 }
    W[M.sorriso] += U.sorriso * 0.85; W[M.broncio] = Math.max(U.triste * 0.9, U.rabbia * 0.75) * (parla ? 0.5 : 1); W[M.rabbia] = U.rabbia; W[M.sopracciglia] = U.stupore + U.triste * 0.35 + (parla ? 0.35 * Math.max(0, Math.sin(this.t * 2.3)) : 0); W[M.apri] += U.stupore * (parla ? 0 : 0.3)
    { const q = sorso(C.gesto); if (q.apre) { W[M.apri] = Math.max(W[M.apri] * (1 - q.apre), q.apre * (0.44 + 0.07 * q.inclina * Math.sin(this.t * 7))); W[M.stretta] = Math.max(W[M.stretta], 0.42 * q.apre); W[M.sorriso] *= 1 - 0.8 * q.apre; W[M.broncio] *= 1 - q.apre } } // chi beve apre la bocca prima che arrivi il bordo e la chiude quando se ne va
    this.batte -= dt; if (this.batte < -0.13) this.batte = 1.4 + caso(this.t) * 3.6
    W[M.palpebre] = Math.max(0.34 * sorso(C.gesto).inclina, this.batte < 0 ? 1 : 0, (C.ubriaco ? 0.55 : 0) + U.sorriso * 0.14 + U.rabbia * 0.12 + U.triste * 0.12 - this.occhi.y * 0.28)
    const kb = 1 - Math.exp(-dt * 26), ke = 1 - Math.exp(-dt * 7)
    for (let i = 0; i < 7; i++) v[i] += (W[i] - v[i]) * (i < 2 ? kb : i === M.palpebre ? 1 - Math.exp(-dt * 34) : ke)
    v[M.guardaX] = -this.occhi.x; v[M.guardaY] = this.occhi.y
    for (const m of this.teste) for (let i = 0; i < 9; i++) m.morphTargetInfluences[i] = v[i]
  }
  /** Il punto fra gli occhi, nel mondo. */
  occhio(v = new THREE.Vector3()) { return this.s.testa.localToWorld(v.set(0, -0.035, -0.09)) }
}
const V1 = new THREE.Vector3(), UOVO = { sopraS: [-0.16, -0.62, 0.76], sottoS: [0.3, 0.3, 0.9], sopraD: [0.16, -0.62, 0.76], sottoD: [-0.3, 0.3, 0.9] }

/** Tutti gli attori: li crea quando servono (uno per volta) e li muove solo se si vedono. */
export class Compagnia {
  constructor(mondo) { this.mondo = mondo; this.attori = new Map(); this.quadro = 0; this.fine = 0; this.piantati = [] }
  /** Un attore per persona: si tiene, perché la gente torna. */
  di(chi) { let a = this.attori.get(chi.id); if (!a) { this.attori.set(chi.id, (a = new Attore(chi, this.mondo))); if (this.fine) a.s.dettaglio(this.fine); a.fatto = a.fatto.then(async () => { const prova = a.pronto; a.pronto = false; a.s.gruppo.visible = false; this.mondo.scena.add(a.s.gruppo); await compilaPrima(a.s.gruppo).catch(() => {}); a.pronto = prova }) /* si mostra solo coi programmi pronti: prima la scheda grafica fermava tutto anche per secondi */ } return a }
  passo(dt, comparse, camera, tu, quante = 3) {
    this.quadro++; const L = comparse.filter((c) => c.visibile).map((c) => { c.lontano = Math.hypot(c.x - camera.position.x, c.z - camera.position.z); return c }).sort((a, b) => a.lontano - b.lontano), usati = new Set()
    let bastoni = 0
    for (const c of L) {
      if (c.lontano > 110 || usati.size >= quante || usati.has(c.chi.id)) continue
      const a = this.di(c.chi); usati.add(c.chi.id); if (!a.pronto) continue
      if (c.abito && a.abito !== c.abito) { a.abito = c.abito; a.vesti(c.abito) }
      a.resto = (a.resto ?? 0) + dt; const ogni = c.lontano < 14 ? 1 : c.lontano < 35 ? 2 : 4
      if (ogni === 1 || (this.quadro + c.n) % ogni === 0 || !a.s.gruppo.visible) { a.passo(a.resto, c, this.mondo, tu, camera); a.resto = 0 }
      if (c.bastoni === 'neve' || c.bastoni === 'terra') this.pianta(bastoni++, a, c, dt)
    }
    for (const a of this.attori.values()) if (!usati.has(a.chi.id)) a.s.gruppo.visible = false
    for (let i = bastoni; i < this.piantati.length; i++) this.piantati[i].visible = false
  }
  /** I due bastoni piantati accanto a chi parla, o buttati per terra da chi ha perso la pazienza. */
  pianta(i, a, c, dt) {
    let g = this.piantati[i]; if (!g) { g = this.piantati[i] = new THREE.Group(); for (const b of a.s.bastoni) { const q = b.clone(); q.visible = true; g.add(q) } this.mondo.scena.add(g) }
    if (g.di !== c) { g.di = c; g.k = c.bastoni === 'terra' ? 1 : 0 }
    g.visible = c.fa !== 'scia' && c.fa !== 'seduto' && c.sci !== false; g.k += ((c.bastoni === 'terra' ? 1 : 0) - g.k) * Math.min(1, dt * 7); const k = g.k, s = Math.sin(c.rotta), q = Math.cos(c.rotta)
    g.children.forEach((b, j) => { const giu = c.fa === 'seduto', l = giu ? (j ? 0.75 : 0.95) : j ? 0.46 : 0.62, av = giu ? -0.8 : j ? 0.16 : -0.06, lx = l * (1 + 0.7 * k * (j ? 1 : 0.4)), lz = av + 0.9 * k * (j ? 1 : 0.5), x = c.x + q * lx + s * lz, z = c.z + s * lx - q * lz, su = 1.06 * (1 - k) + 0.05 * k + Math.sin(Math.PI * k) * 0.4
      b.position.set(x, this.mondo.altezza(x, z) + su, z); b.quaternion.setFromUnitVectors(GIUV, V1.set((0.06 - 0.14 * j) * (1 - k) + (j ? 0.9 : -0.55) * k, -(1 - k) - 0.03, 0.08 * (1 - k) + (j ? 0.4 : 0.85) * k).normalize()) })
  }
}
const GIUV = new THREE.Vector3(0, -1, 0)
