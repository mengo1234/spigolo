// Il corpo e il viso delle comparse: gli stessi sciatori veri del giocatore, vestiti da altri. Pochi insieme e solo vicini.
// Le labbra seguono le lettere della frase, gli occhi si muovono prima della testa, le mani parlano con chi parla.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Sciatore, posaIdeale, BRACCIA } from './sciatore.js'
import { posaCaduta, corica } from './caduta.js'
import { daiVolto, MOSSE } from './volti.js'
import { labbra, accenti } from './labbra-voce.js'
import { BoccaParla } from './bocca-parla.js'
import { Volto } from './volto-vivo.js'
import { pettoDi } from './inquadrature.js'
import { TALLONI, solcaSeduto } from './solco-seduti.js'
import { Gesti } from './gesti-vivi.js'
import { pallaPigiata } from './palle-neve.js'
import { compilaPrima } from './ombre.js'
import { disegnabile } from './guardia.js'
import { verso } from './comparse.js'
import { CorpoAttore } from './corpo-attore.js'
import { TestaNuova } from './testa-nuova.js'
import { sorso } from './cose-attori.js'
import { SUOLA_SCI } from './scarponi.js'

const G = 180 / Math.PI, limita = (x, a, b) => Math.min(b, Math.max(a, x)), liscio = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const caso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
// Le braccia: [braccio, avambraccio] del lato destro; x fuori, y su, z avanti. Il sinistro è lo specchio.
const GIU = [[0.24, -0.96, 0.06], [0.04, -0.9, 0.42]]
const APERTE = { D: 'aperta', S: 'aperta' }
/** I gesti che toccano le cose hanno una traccia nel tempo: (u 0..1, t secondi) → { D, S: braccia; busto, spalle, su (testa), no (testa), piegata, piega, avanti; dita, giro, polso }.
 *  Le mani la inseguono morbide. Tutti gli altri nomi del copione (saluta, spalle, indica, conserte…) stanno in gesti-vivi.js, che li recita ogni volta in modo un po' diverso. */
export const GESTI = {
  beve: (u) => { const k = liscio(0.1, 0.35, u) * (1 - liscio(0.75, 0.95, u)); return { D: [[0.3, -0.85 + 0.5 * k, 0.5 + 0.2 * k], [-0.1 - 0.4 * k, 0.2 + 0.65 * k, 0.9 - 0.75 * k]], S: GIU, su: 14 * k } },
  filma: (u, t) => ({ D: [[0.38, -0.32, 0.85], [-0.36, 0.66, 0.42]], S: [[0.24, -0.55, 0.8], [-0.62, 0.62, 0.3]], su: 1.5 * Math.sin(t * 1.3) }),
  spinta: (u) => { const c = liscio(0, 0.3, u), v = liscio(0.34, 0.5, u), r = 1 - liscio(0.7, 1, u), z = -0.3 * c * (1 - v) + 0.95 * v * r; return { D: [[0.3, -0.75 + 0.6 * v * r, 0.3 + z], [0.02, 0.4 - 0.3 * v, 0.9]], S: [[0.3, -0.75 + 0.6 * v * r, 0.3 + z], [0.02, 0.4 - 0.3 * v, 0.9]], dita: APERTE, giro: -75, polso: 40 * v * r, busto: -8 * c * (1 - v) + 30 * v * r, avanti: 0.35 * v * r } },
  raccoglie: (u) => { const k = Math.sin(Math.PI * u); return { D: [[0.12, -0.85, 0.5], [-0.1, -0.9, 0.42]], S: GIU, dita: { D: k > 0.7 ? 'presa' : 'larga' }, busto: 58 * k, piega: 72 * k, su: -14 * k } },
  lancio: (u) => { const c = liscio(0, 0.35, u) * (1 - liscio(0.42, 0.56, u)), v = liscio(0.42, 0.56, u), r = 1 - liscio(0.75, 1, u); return { D: [[0.3 + 0.4 * c, -0.75 + 1.15 * c + 0.7 * v * r, 0.35 - 0.85 * c + 0.6 * v * r], [0.08, 0.1 + 0.85 * c - 0.2 * v, 0.9 - 1.2 * c]], S: [[0.4, -0.6, 0.6], [0, 0.2, 0.95]], dita: { D: v > 0.5 ? 'aperta' : 'presa' }, busto: -6 * c + 20 * v * r, spalle: 22 * c - 16 * v * r } },
  getta: (u) => { const c = liscio(0, 0.32, u) * (1 - liscio(0.4, 0.52, u)), v = liscio(0.4, 0.52, u); const b = [[0.45, -0.7 + 1.3 * c, 0.3], [0.05, 0.3 + 0.6 * c - 0.9 * v, 0.6]]; return { D: b, S: b, dita: v > 0.5 ? APERTE : null, busto: 12 * v } },
  cartina: (u, t) => ({ D: [[0.26, -0.78, 0.55], [-0.12, 0.34, 0.92]], S: [[0.26, -0.78, 0.55], [-0.12, 0.34, 0.92]], su: -20, no: 8 * Math.sin(t * 1.4) }),
}
const SEDUTO = { t: 1.75, causa: 'busto', lato: 1, s: 4 } // seduto nella neve, le mani dietro: un istante della caduta
// Le gambe di chi sta seduto e parla: distese avanti e un po' piegate, una più dell'altra, ginocchia sopra i piedi e punte in su. Nella caduta erano a metà del rialzarsi, storte.
const GAMBE_SEDUTE = { m: [[-0.22, 0.07, 0.42], [0.6, 0.11, 0.47]], p: [[0.02, 0.068, -0.48], [0.31, 0.068, -0.35]], gi: [[-0.1, 1, -0.3], [0.12, 1, -0.3]], sc: [[-0.07, 0.5, -0.86], [0.09, 0.45, -0.89]] }
const IN_BARELLA = { t: 1.62, causa: 'busto', lato: 1, s: 4 }
// In barella (scenografia.js, slitta): in mezzo, sul materasso, gambe distese verso le stanghe, la schiena appena indietro e le mani sui bordi. Le quote partono da 16 cm sopra la neve (palco.js).
const POSA_BARELLA = { a: [0, 0.07, 0.36], su: [0, 0.985, 0.17], fr: [0, 0.17, -0.985], m: [[-0.35, 0.24, 0.2], [0.35, 0.24, 0.16]], g: [[-1, -0.1, 0.5], [1, -0.1, 0.5]], p: [[-0.11, 0.12, -0.44], [0.12, 0.12, -0.36]], gi: [[-0.08, 1, -0.2], [0.08, 1, -0.2]], sc: [[-0.06, 0.5, -0.86], [0.08, 0.45, -0.89]] }
const TESTA_SU = 36 // il busto seduto è chinato di 24°: la testa si rialza e guarda un po' in su, verso chi sta in piedi
// Le lettere e la bocca: [apri, stretta, larga]

/** Una via di mezzo fra due pose: i numeri si mescolano, il resto viene dalla seconda. */
const mesci = (a, b, k) => { const o = { ...a, ...b }; for (const n in o) { const x = a[n], y = b[n]; if (typeof (x ?? y) === 'number' && typeof (y ?? x) === 'number') o[n] = (x ?? 0) + ((y ?? 0) - (x ?? 0)) * k } return o }
const braccia = (A, B, k) => { const o = {}; for (const n of ['sopraS', 'sottoS', 'sopraD', 'sottoD']) o[n] = A[n].map((x, i) => x + (B[n][i] - x) * k); return o }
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
    this.chi = chi; this.s = new Sciatore(chi.base); this.pronto = false; this.teste = []; this.t = caso(chi.voce?.timbro ?? 1) * 40; this.viso = new Float32Array(9); this.occhi = { x: 0, y: 0 }; this.dt = 0; this.g = new Gesti(chi.id); this.tace = 99
    this.s.gruppo.scale.setScalar(chi.statura ?? 1); this.s.gruppo.visible = false; this.s.gruppo.name = `attore:${chi.id}`
    this.fatto = this.s.pronto.then(async () => { if (!this.s.atleta) return; this.teste = daiVolto(this.s, chi); if (chi.volto && mondo?.persone?.righe) this.nuova = this.teste.nuova = await TestaNuova.nasce(chi.volto.testa, chi.volto).catch((e) => { console.warn('[testa]', e); return null }); this.bocca = new BoccaParla(this.teste, chi.voce?.timbro ?? 1); this.volto = new Volto(chi.id); this.volto.io.lato = this.volto.out.x.lato = this.bocca.lato; this.corpo = await CorpoAttore.nasce(this, mondo); if (this.nuova && !this.corpo) { this.nuova.libera(); this.nuova = this.teste.nuova = null; this.bocca = new BoccaParla(this.teste, chi.voce?.timbro ?? 1) } if (chi.abito) this.vesti(chi.abito); this.pronto = true })
  }
  vesti(abito) { this.s.atleta?.colora(abito); this.corpo?.tingi(abito) }
  /** Disegna la comparsa C. occhio: la posizione della camera, per decidere quanta cura serve. */
  passo(dt, C, mondo, tu, camera = null) {
    const S = this.s, G2 = this.g; this.t += dt; this.dt += dt
    S.gruppo.visible = C.visibile; if (!C.visibile) return
    const t = this.t, d = this.dt; this.dt = 0
    const g = C.gesto, parla = C.detto && C.detto.t < C.detto.dura - 0.25; this.tace = parla ? 0 : this.tace + d
    // dove vuole guardare: chi parla con te da vicino guarda quasi dritto nell'obiettivo, così lo sguardo arriva a chi gioca
    let gx = 0, gy = 0, obiettivo = false; const A = G2.altrove, occhi = A && A.x !== undefined && G2.t >= A.da && (!parla) ? A : C.guarda === 'tu' ? (!parla && C.sente && !C.sente.tu ? C.sente : tu) /* se parla un altro si guarda lui */ : C.guarda ?? (C.fa === 'fermo' ? C.sente : null)
    if (occhi) {
      let dx = occhi.x - C.x, dz = occhi.z - C.z
      if (camera && occhi === tu && C.lontano < 4) { const cx = camera.position.x - C.x, cz = camera.position.z - C.z, l = Math.hypot(dx, dz) || 1, m = Math.hypot(cx, cz) || 1; if ((dx * cx + dz * cz) / l / m > 0.5) { obiettivo = true; dx = dx / l * 0.2 + cx / m * 0.8; dz = dz / l * 0.2 + cz / m * 0.8; dx *= l; dz *= l } }
      gx = limita(verso(C.rotta, Math.atan2(dx, -dz)) * G, -85, 85); gy = obiettivo && C.fa !== 'seduto' ? limita(Math.atan2(camera.position.y - (this.visto || S.gruppo.visible ? this.occhio(V1).y : mondo.altezza(C.x, C.z) + 1.64), Math.max(.3, C.lontano)) * G, -25, 25) /* gli occhi di chi parla stanno alla sua altezza, e cercano i tuoi: prima guardavano sopra la testa */ : limita(Math.atan2((occhi.y ?? 1.62) - 1.66 + (mondo.altezza(occhi.x, occhi.z) - mondo.altezza(C.x, C.z)), Math.hypot(dx, dz)) * G, -30, 30) }
    // che cosa fa il corpo: lo decide gesti-vivi.js, dalle parole, dal copione, da chi parla lì vicino
    const scia = C.fa === 'scia', V = this.verso ??= [0, 0], M = this.occupate ??= {}; V[0] = gx; V[1] = gy; M.D = C.cosa === 'cartina' || !!C.cosa || C.bastoni === 'mano' && !scia && C.fa !== 'seduto'; M.S = C.cosa === 'cartina' || C.bastoni === 'mano' && C.fa !== 'seduto'
    const T = GESTI[g?.nome] ? g : null, P = G2.passo(d, { umore: C.umore, detto: C.detto, voce: parla ? labbra(C.detto) : null, accenti: parla ? accenti(C.detto) : null, gesto: g, forzato: C.riposo ?? (C.umore.rabbia > 0.5 ? 'fianchi' : null), riga: C.fa === 'fermo' || C.fa === 'seduto' ? C.sente ?? null : null, tocca: C.guarda === 'tu' && !C.sente && this.tace < 14 && C.lontano < 5, occupate: M, accanto: this.accanto,
      guida: T && ((fra) => { const q = Math.min(T.dura, T.t + fra); return { S: GIU, D: GIU, ...GESTI[T.nome](q / T.dura, q, T.v ?? 0) } }), verso: V, scia: scia, cenniVoce: !!this.bocca, rotta: C.rotta, subito: scia || C.fa === 'caduto' })
    // gli occhi vanno avanti, la testa li raggiunge
    const via = G2.occhiVia, vo = via ? null : this.volto?.out.occhi, ox = limita(((via ? via[0] : gx) - P.no - (this.bocca?.cenno.no ?? 0) + (vo?.x ?? G2.sguardo.x)) / 26, -1, 1), oy = limita(((via ? via[1] : gy) - P.su - (this.bocca?.cenno.su ?? 0) - (this.volto?.out.cenno.su ?? 0) /* se la testa si alza ridendo, gli occhi restano su di te */ + (vo?.y ?? G2.sguardo.y)) / 22, -0.8, 0.5), ke = 1 - Math.exp(-d * 30); this.occhi.x += (ox - this.occhi.x) * ke; this.occhi.y += (oy - this.occhi.y) * ke
    // la posa intera
    let p, corico = null, rotta = C.rotta, passi = 0, dietro = 0
    if (C.fa === 'caduto') { const c = { t: C.giu, causa: C.causa ?? 'busto', lato: C.lato, s: (C.v0 ?? 2) * Math.min(1, C.giu) }; p = posaCaduta({ ...posaIdeale(0), rotta: 0 }, c); corico = c }
    else if (C.fa === 'seduto') { // sulla neve il bacino tocca (src/appoggi-caduta.js: seduti 6 cm) e la testa cerca chi ascolta; sulla barella, più alta, resta com'era
      const barella = (C.y ?? -1e9) >= mondo.altezza(C.x, C.z) + 0.05; corico = barella ? IN_BARELLA : SEDUTO; p = posaCaduta({ ...posaIdeale(0), rotta: 0 }, corico)
      if (barella) Object.assign(p.caduto, POSA_BARELLA, { te: [limita(4 + P.su, -20, 35), limita(P.no * 0.8, -60, 60)] }); else { p.caduto.a = [p.caduto.a[0], 0.045, p.caduto.a[2]]; p.caduto.affonda = TALLONI.giu; p.caduto.te = [limita(TESTA_SU + P.su, 5, 48), limita(P.no * 0.8, -60, 60)]; Object.assign(p.caduto, GAMBE_SEDUTE) }
    }
    else {
      const k = P.scia, in_piedi = k < 0.999 && { piega: P.piega, spigolo: 0, angolazione: P.lato, bustoAvanti: P.busto, giroSpalle: P.spalle, avanti: P.avanti * 60, base: 1.05, rotta: 0, braccia: P, testaG: P.no + (this.bocca?.cenno.no ?? 0), testaS: P.su + 5 + (this.bocca?.cenno.su ?? 0) + (this.volto?.out.cenno.su ?? 0), testaL: P.piegata + (this.bocca?.cenno.lato ?? 0) + (this.volto?.out.cenno.lato ?? 0), alzaS: P.alzaS, alzaD: P.alzaD }
      if (k > 0.001) { const e = C.spigolo; this.fr = (this.fr ?? 0) + ((C.frena ? 1 : 0) - (this.fr ?? 0)) * (1 - Math.exp(-d * 5)); const q = posaIdeale(e); p = { ...q, rotta: 0, spazza: this.fr * 0.8, testaG: P.no, testaS: P.su * 0.6 }; const mano = this.K1 = (this.K1 ?? 0) + ((g ? 1 : 0) - (this.K1 ?? 0)) * (1 - Math.exp(-d * 7)); p.braccia = braccia(BRACCIA, P, mano); if (C.uovo) Object.assign(p, { piega: 92, bustoAvanti: 55, uovo: 1, braccia: UOVO })
        if (in_piedi) { const b = braccia(P, p.braccia, k); p = mesci(in_piedi, p, k); p.braccia = b } }
      else p = in_piedi
      if (!scia) rotta = P.rotta; passi = P.peso * (1 - k); const o = this.piombo ??= { sposta: [0, 0], B: { sopraS: [0, 0, 0], sottoS: [0, 0, 0], sopraD: [0, 0, 0], sottoD: [0, 0, 0] } }; if (k < 0.999) dritto(p, S.sotto ?? mondo.normale(C.x, C.z), rotta, 1 - k, o); else o.sposta[0] = o.sposta[1] = 0
      passi += o.sposta[0]; dietro = o.sposta[1]; p.passi = [dietro, dietro]; p.larghi = [passi, -passi] // il peso passa da una gamba all'altra: il bacino si sposta, i piedi no
    }
    p.tempo = t; S.applica(p); S.colloca(C.x, C.z, mondo, rotta, C.y); if (passi || dietro) S.gruppo.position.add(V1.set(passi * S.gruppo.scale.x, 0, dietro * S.gruppo.scale.x).applyQuaternion(S.gruppo.quaternion))
    if (C.sci === false && !corico) S.gruppo.position.addScaledVector(V1.set(0, 1, 0).applyQuaternion(S.gruppo.quaternion), -SUOLA_SCI * S.gruppo.scale.x) // senza sci la suola sta sulla neve, non all'altezza dell'attacco
    if (corico) { corica(S.gruppo, corico); S.gruppo.updateMatrixWorld() }
    if (corico === SEDUTO) solcaSeduto(S, C, mondo.fx?.impronta); else C.solcoIn = null // talloni, sedere e mani lasciano il segno
    if (this.corpo) { this.corpo.casaMia(mondo); this.corpo.passo(d, C, C.lontano) }
    // bastoni in mano solo quando scia; fermo li ha piantati nella neve (li disegna la compagnia) e le mani sono libere
    for (const b of S.bastoni) b.visible = C.bastoni === 'mano' && C.fa !== 'seduto'
    for (const q of S.piedi) q.userData.sci.visible = C.sci !== false
    this.tieni(C.cosa ?? (g?.nome === 'beve' ? 'thermos' : null)); this.faccia(d, C, parla)
    this.nuova?.sveglia(); if (!this.visto) this.compare(); else if (this.nudo && this.capoPronto()) { this.nudo = false; this.nuova.capo(false); this.nuova.capo() }
  }
  /** Si mostra solo tutto intero. La guardia salta un pezzo finché le sue immagini non sono sulla scheda: per un fotogramma mancava il berretto, e sotto si vedeva la calotta. Dopo sei secondi e 240 quadri si mostra comunque: contando solo i secondi, su un computer lento i pezzi non erano pronti. */
  compare() {
    const L = [], prendi = (o) => { if (!o.visible) return; if (o.material && o.layers.mask) L.push(o); if (o.isLOD) { for (const l of o.levels) l.object.traverse((q) => { if (q.material) L.push(q) }); return } for (const c of o.children) prendi(c) }; prendi(this.s.gruppo)
    this.daQuando ??= performance.now(); this.visto = disegnabile({ userData: {}, traverse: (f) => L.forEach(f) }) || (this.quadriAttesi = (this.quadriAttesi ?? 0) + 1) > 240 && performance.now() - this.daQuando > 6000
    // il cappello è l'ultimo ad arrivare: lo si aspetta fino a 40 secondi; se ancora non c'è, la persona si mostra coi capelli veri e il cappello arriva dopo
    if (this.visto && this.nuova && this.sulCapo) { const c = this.capoPronto(); if (!c && performance.now() - this.daQuando < 40000) this.visto = false; else { this.nudo = !c; this.nuova.capo(!c); if (c) this.nuova.capo() } }
    if (!this.visto) this.s.gruppo.visible = false
  }
  capoPronto() { const L = []; for (const o of this.sulCapo) if (o.visible) o.traverse((q) => { if (q.material) L.push(q) }); return disegnabile({ userData: {}, traverse: (f) => L.forEach(f) }) }
  tieni(nome) {
    if (nome === this.inMano) return
    this.inMano = nome; if (this.oggetto) { this.oggetto.removeFromParent(); this.oggetto = null }
    if (this.corpo?.prendi(nome)) return
    if (nome) { const o = this.oggetto = new THREE.Mesh(cosa(nome), MATCOSE); o.castShadow = true; o.position.set(0, nome === 'cartina' ? 0.06 : 0.01, nome === 'cartina' ? -0.08 : -0.03); if (nome === 'cartina') o.position.x = -0.2; this.s.guanti[1].mano.add(o) }
  }
  /** Che cosa passa in faccia lo decide volto-vivo.js, la voce la mette bocca-parla.js. Qui si aggiunge quello che fanno le mani: chi beve, chi ha bevuto. */
  faccia(dt, C, parla) {
    const U = C.umore, M = MOSSE, w = this.viso, q = sorso(C.gesto), V = this.volto, fiato = this.g.out.fiato != null ? this.g.out.fiato * 2 - 1 : Math.sin(this.g.fiato) // il petto dei gesti: 1 a polmoni pieni, il vapore esce mentre scende
    const o = V.passo(dt, { umore: U, detto: parla ? C.detto : null, voce: parla ? labbra(C.detto) : null, riga: C.sente, petto: fiato, freddo: C.freddo ?? this.gelo ?? 0.35, fatica: C.fatica ?? (C.fa === 'scia' ? 0.45 : C.fa === 'caduto' ? 0.6 : 0), ride: C.gesto?.nome === 'ride', tocca: C.guarda === 'tu' && this.tace < 14 && C.lontano < 5 })
    w.set(o.w); w[M.sopracciglia] += this.g.out.arco
    if (q.apre) { w[M.apri] = Math.max(w[M.apri] * (1 - q.apre), q.apre * (0.44 + 0.07 * q.inclina * Math.sin(this.t * 7))); w[M.stretta] = Math.max(w[M.stretta], 0.42 * q.apre); w[M.sorriso] *= 1 - 0.8 * q.apre; w[M.broncio] *= 1 - q.apre; o.x.mezzo *= 1 - q.apre } // chi beve apre la bocca prima che arrivi il bordo e la chiude quando se ne va
    w[M.palpebre] = Math.min(1, Math.max(w[M.palpebre] + (o.occhi.y - this.occhi.y * 22) * 0.012, 0.34 * q.inclina, C.ubriaco ? 0.55 : -0.1)); w[M.guardaX] = -this.occhi.x; w[M.guardaY] = this.occhi.y
    if (parla) w[M.apri] = w[M.stretta] = 0
    this.bocca.viva.set(V.gelo, V.stanca); this.bocca.passo(dt, { detto: parla ? C.detto : null, umore: U, viso: w, volto: o })
  }
  /** Il punto fra gli occhi, nel mondo. */
  occhio(v = new THREE.Vector3()) { return this.s.testa.localToWorld(v.set(0, -0.035, -0.09)) }
  petto(v) { return pettoDi(this.s, v) }
  /** Dove guarda la faccia, nel mondo. */
  fronte(v = new THREE.Vector3()) { return v.set(0, 0, -1).transformDirection(this.s.testa.matrixWorld) }
}
// ───────── In piedi sul pendio: gli sci seguono la neve, la persona no. sciatore.js gira tutto secondo la pendenza; qui il bacino torna sopra i piedi e busto, testa e braccia tornano sul filo a piombo.
const SU = new THREE.Vector3(0, 1, 0), U1 = new THREE.Vector3(), N1 = new THREE.Vector3(), F1 = new THREE.Vector3(), D1 = new THREE.Vector3(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E1 = new THREE.Euler()
const bacino = (piega) => { const g = Math.max(4, piega) / G, t = 3 / G + g * 0.33; return [0.43 * Math.cos(t) + 0.44 * Math.cos(g - t), 0.44 * Math.sin(g - t) - 0.43 * Math.sin(t)] } // altezza e arretramento, come in Sciatore.applica
/** Cambia la posa p (rotta 0) e torna di quanto il bacino si sposta dai piedi: [di lato, indietro]. quanto 0..1. */
export function dritto(p, normale, rotta, quanto, o) {
  const n = N1.copy(normale), f = F1.set(Math.sin(rotta), 0, -Math.cos(rotta)); f.addScaledVector(n, -f.dot(n)).normalize(); D1.crossVectors(f, n)
  const u = U1.set(D1.y, n.y, -f.y); u.lerp(SU, 1 - quanto).normalize(); o.sposta[0] = o.sposta[1] = 0; if (u.y > 0.99999) return p
  Q1.setFromUnitVectors(SU, u)
  const [h, dietro] = bacino(p.piega); let a = p.piega, b = 100; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (bacino(m)[0] > h * u.y) a = m; else b = m } p.piega = a; o.sposta[0] = h * u.x; o.sposta[1] = h * u.z + dietro - bacino(a)[1]
  const psi = -(p.angolazione ?? 0) * 1.35 / G, fa = (p.bustoAvanti ?? 0) / G, s = V1.set(Math.sin(psi), Math.cos(psi) * Math.cos(fa), -Math.cos(psi) * Math.sin(fa)).applyQuaternion(Q1), ps = Math.asin(limita(s.x, -1, 1)); p.angolazione = -ps * G / 1.35; p.bustoAvanti = Math.atan2(-s.z, s.y) * G
  E1.set(-0.08 + p.testaS / G, -p.testaG / G, -psi * 0.35 - p.testaL / G, 'YXZ'); E1.setFromQuaternion(Q2.setFromEuler(E1).premultiply(Q1), 'YXZ'); p.testaS = (E1.x + 0.08) * G; p.testaG = -E1.y * G; p.testaL = -(E1.z + limita(ps * G, -30, 58) / G * 0.35) * G
  const B = o.B; for (const k of ['sopraS', 'sottoS', 'sopraD', 'sottoD']) { const v = p.braccia[k]; V1.set(v[0], v[1], -v[2]).applyQuaternion(Q1); B[k][0] = V1.x; B[k][1] = V1.y; B[k][2] = -V1.z } p.braccia = B
  return p
}
const V1 = new THREE.Vector3(), UOVO = { sopraS: [-0.16, -0.62, 0.76], sottoS: [0.3, 0.3, 0.9], sopraD: [0.16, -0.62, 0.76], sottoD: [-0.3, 0.3, 0.9] }

/** Tutti gli attori: li crea quando servono (uno per volta) e li muove solo se si vedono. */
export class Compagnia {
  constructor(mondo) { this.mondo = mondo; this.attori = new Map(); this.quadro = 0; this.fine = 0; this.piantati = [] }
  /** Un attore per persona: si tiene, perché la gente torna. */
  di(chi) { let a = this.attori.get(chi.id); if (!a) { this.attori.set(chi.id, (a = new Attore(chi, this.mondo))); if (this.fine) a.s.dettaglio(this.fine); a.fatto = a.fatto.then(async () => { const prova = a.pronto; a.pronto = false; a.s.gruppo.visible = false; this.mondo.scena.add(a.s.gruppo); await compilaPrima(a.s.gruppo).catch(() => {}); a.pronto = prova }) /* si mostra solo coi programmi pronti: prima la scheda grafica fermava tutto anche per secondi */ } return a }
  passo(dt, comparse, camera, tu, quante = 3) {
    this.quadro++; const L = comparse.filter((c) => c.visibile).map((c) => { c.lontano = Math.hypot(c.x - camera.position.x, c.z - camera.position.z); return c }).sort((a, b) => a.lontano - b.lontano), usati = new Set()
    this.chiSente(L, tu); let bastoni = 0
    for (const c of L) {
      if (c.lontano > 110 || usati.size >= quante || usati.has(c.chi.id)) continue
      const a = this.di(c.chi); a.gelo = this.gelo; usati.add(c.chi.id); if (!a.pronto) continue
      if (c.abito && a.abito !== c.abito) { a.abito = c.abito; a.vesti(c.abito) }
      a.resto = (a.resto ?? 0) + dt; const ogni = c.lontano < 14 ? 1 : c.lontano < 35 ? 2 : 4
      if (ogni === 1 || (this.quadro + c.n) % ogni === 0 || !a.s.gruppo.visible) { a.passo(a.resto, c, this.mondo, tu, camera); a.resto = 0 }
      if (c.bastoni === 'neve' || c.bastoni === 'terra') this.pianta(bastoni++, a, c, dt)
    }
    for (const a of this.attori.values()) if (usati.has(a.chi.id)) a.via = 0; else { a.s.gruppo.visible = false; if ((a.via = (a.via ?? 0) + dt) > 20) a.nuova?.riposa() }
    for (let i = bastoni; i < this.piantati.length; i++) this.piantati[i].visible = false
  }
  /** Chi parla vicino a chi: serve a chi ascolta. voceTua: la battuta di chi gioca, se il dialogo gliene dà una ({ testo, t, dura }). */
  chiSente(L, tu) {
    const tua = this.voceTua
    for (const c of L) {
      let r = null, meglio = 49; if (!c.detto) for (const o of L) if (o !== c && o.detto && o.detto.t < o.detto.dura - 0.25) { const d = (o.x - c.x) ** 2 + (o.z - c.z) ** 2; if (d < meglio) { meglio = d; r = o } }
      if (tua && !c.detto && !r && (tu.x - c.x) ** 2 + (tu.z - c.z) ** 2 < 49) c.sente = { detto: tua, voce: null, x: tu.x, z: tu.z, tu: true, fisso: true, rabbia: 0, umore: tua.umore }
      else c.sente = r && { detto: r.detto, voce: labbra(r.detto), x: r.x, z: r.z, fisso: !c.guarda, rabbia: r.umore.rabbia, umore: r.umore }
      const a = this.attori.get(c.chi.id); if (a) { const V = a.accanto ??= []; V.length = 0; for (const o of L) if (o !== c && (o.x - c.x) ** 2 + (o.z - c.z) ** 2 < 14) { const b = this.attori.get(o.chi.id); if (b) V.push(b.g) } }
    }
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
