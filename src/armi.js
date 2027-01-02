// Le armi del giocatore: si trovano nei cubi, stanno sulla schiena, si imbracciano con tutte e due le mani e sparano davvero.
// Qui ci sono la presa, la mira aiutata, il raggio del colpo e tutto quello che si vede quando parte. Suoni: armi-suoni.js.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { modello, muovi, provino, vampa, vernicia } from './armi-modelli.js'
import { RestiArmi } from './resti-armi.js'
import { gomito, puntiOra, respingi } from './arma-corpo.js'
import { POLSO } from './mani-addosso.js'
import { ArmaInMano, POSTI, fra, quanto, sorregge } from './arma-in-mano.js'
import { adesso, ciclo, cominciati, dentro, ricarica } from './ricarica-armi.js'
import { GRANELLO, NUVOLA } from './spruzzi.js'
import { vivo } from './vivo.js'
import { alzaGomito } from './a-terra.js'
import { Appoggio } from './zaino-armi.js'
import { disegnabile } from './guardia.js'
import { Mirino } from './mirino.js'
import { Fiato, Ottica, Volo, alzo, vietata } from './ottica.js'
import { STRATI } from './disegni-misure.js'
import { Punta } from './mira.js'
import { CHIARORE, FORO, LAMINA, NEBBIA, SCHEGGIA, SCINTILLA, TRACCIA, VAPORE } from './spari.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), R = Math.PI / 180
const liscio = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const caso = (a, b) => a + Math.random() * (b - a), VUOTO = new Map(), TASS = 160

/** colpi = quanti ne trovi in tutto; dentro = quanti ne tiene prima di ricaricare; pallini = quanti ne partono; sparso = quanto si aprono; forza = quanto butta indietro chi è colpito; calcio = rinculo.
 *  raffica: tenendo premuto continua; getto: non spara colpi, tenendo premuto esce vernice (src/vernice.js della chat furto-auto); provvisoria: nel gioco non si trova ancora (alla vernice manca src/vernice.js). */
export const ARMI = {
  pistola: { nome:'Pistola',colpi:14,dentro:7,peso:0,cadenza:.38,pallini:1,sparso:.009,forza:.56,calcio:.49,lontano:68,bossolo:'bossolo',zoom:5,fumo:.45 },
  caccia: { nome: 'Fucile da caccia', colpi: 8, dentro: 4, peso: 0.022, cadenza: 1.25, pallini: 1, sparso: 0.0015, forza: 1.25, calcio: 1, lontano: 320, bossolo: 'bossolo', zoom: 13, fumo: 1, lente: 14 },
  doppietta: { nome: 'Doppietta', colpi: 6, dentro: 2, peso: 0.022, cadenza: 0.42, canne: 2, pallini: 9, sparso: 0.04, forza: 1.5, calcio: 1.35, lontano: 60, bossolo: 'cartuccia', zoom: 7, fumo: 1.7 },
  biathlon: { nome: 'Carabina da biathlon', colpi: 10, dentro: 5, peso: 0.018, cadenza: 0.55, pallini: 1, sparso: 0.0006, forza: 0.6, calcio: 0.32, lontano: 260, bossolo: 'bossolo', zoom: 17, fumo: 0.35 },
  neve: { nome: 'Sparaneve', colpi: 14, dentro: 7, peso: 0.03, cadenza: 0.3, palle: true, forza: 1, calcio: 0.5, lontano: 60, zoom: 6, fumo: 0 },
  pompa: { nome: 'Fucile a pompa', colpi: 10, dentro: 5, peso: 0.018, cadenza: 0.78, pallini: 8, sparso: 0.034, forza: 1.35, calcio: 1.2, lontano: 55, bossolo: 'cartuccia', zoom: 7, fumo: 1.4 },
  mitraglietta: { nome: 'Mitraglietta', colpi: 40, dentro: 20, peso: 0.01, cadenza: 0.085, raffica: true, fiamma: .2, pallini: 1, sparso: 0.011, forza: 0.42, calcio: 0.2, lontano: 80, bossolo: 'bossolo', zoom: 5, fumo: 0.25 },
  cecchino: { nome: 'Fucile di precisione', colpi: 10, dentro: 5, peso: 0.008, cadenza: 1.6, pallini: 1, sparso: 0.0002, forza: 1.7, calcio: 1.9, lontano: 700, bossolo: 'bossolo', zoom: 9, fumo: 1.3, ottica: true, veloce: 850 },
  vernice: { nome: 'Lanciavernice', colpi: 120, dentro: 60, peso: 0, cadenza: 0.05, getto: true, forza: 0, calcio: 0.02, lontano: 22, zoom: 4, fumo: 0, provvisoria: true },
}
/** Quanti ce ne sono dentro l'arma adesso, e quanti ne può prendere ancora. */
export const caricati = (a) => Math.min(a.dentro ?? ARMI[a.id].dentro, a.colpi)
export const mancano = (a) => Math.min(ARMI[a.id].dentro, a.colpi) - caricati(a)
/** A che altezza sta l'occhio sopra il pugno, per ogni arma da spalla: sulla bindella, o al centro dell'ottica. */
const OCCHIO = { pompa: .085, doppietta: .082, caccia: .105, biathlon: .098, cecchino: .108 }
/** Il pugno chiuso su un'asta che va in su lungo `su`, con l'avambraccio lungo v (come in sciatore.js). */
const inPugno = (su, v) => { const s = su.clone().normalize(), z = v.clone().negate().addScaledVector(s, v.dot(s)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(s, z), s, z)) }
/** La mano destra non si è mossa dall'impugnatura. */
const fraPugno = (m) => { const [a, b] = fra(m.K.mani.D, m.t); return a === 'pugno' && b === 'pugno' }
/** Chi non si mira e non si colpisce mai. */
export const protetto = (n) => !!(n.bimbo || n.bambino || n.ruolo === 'allievo' || n.ruolo === 'maestro')
/** Gli animali che si possono colpire qui attorno: { x, z, petto (quota), rif }. I cani no. */
export function* bestie(mondo, x, z, r) { const A = mondo.animali; if (A) for (const L of [A.vivi, A.uccelli, mondo.uccelli?.lista ?? []]) for (const b of L) if (b.vivo && !b.nascosto && b.nome !== 'cane' && Math.hypot(b.x - x, b.z - z) < r) yield { x: b.x, z: b.z, petto: b.C?.O?.anca ? b.y + b.C.O.anca * b.k * 0.9 : b.y, rif: b } }
/** Che cosa salta via da un muro, secondo di che è fatto: colore, quanto è lunga la scheggia, larghezza del foro, scintille. */
const LEGNO = { c: [0.66, 0.50, 0.33], fine: 0.2, foro: 0.034 }, PIETRA = { c: [0.70, 0.68, 0.65], fine: 0.75, foro: 0.055, polvere: 1.5 }, FERRO = { c: [0.55, 0.57, 0.60], fine: 0.5, foro: 0.024, faville: 12 }, GHIACCIO = { c: [0.74, 0.90, 0.97], fine: 0.8, foro: 0.05, polvere: 1.3, faville: 0 }, STOFFA = { c: [0.80, 0.78, 0.74], fine: 0.6, foro: 0.02 }
const MATERIE = { [STRATI.legno]: LEGNO, [STRATI.scandole]: LEGNO, [STRATI.trave]: LEGNO, [STRATI.testa]: LEGNO, [STRATI.pietra]: PIETRA, [STRATI.conci]: PIETRA, [STRATI.sasso]: PIETRA, [STRATI.intonaco]: { ...PIETRA, c: [0.88, 0.86, 0.82] }, [STRATI.tinta]: LEGNO, [STRATI.metallo]: FERRO, [STRATI.drappo]: STOFFA, [STRATI.tessuto]: STOFFA }
const FARINA = [0.93, 0.96, 1], FUMO = [0.84, 0.85, 0.88]
const PARTI = (q) => (q > 0.86 ? 'testa' : q > 0.5 ? 'busto' : 'gamba')

/** Dove una retta incontra un cilindro in piedi: la distanza, o −1. */
export function cilindro(ox, oy, oz, dx, dy, dz, x, y, z, r, alto) {
  const px = ox - x, pz = oz - z, a = dx * dx + dz * dz; if (a < 1e-6) return -1
  const b = px * dx + pz * dz, c = px * px + pz * pz - r * r, D = b * b - a * c; if (D < 0) return -1
  const t = (-b - Math.sqrt(D)) / a, q = oy + dy * t - y; return t > 0 && q > -0.05 && q < alto ? t : -1
}

/** Dove sta un'arma lunga mentre la ricarichi, dal petto: canna (avanti, su, destra), poi impugnatura (destra, su, avanti). Lo sparaneve è largo: più avanti e più coricato. */
const RICARICA = [.55, .7, -.38, .1, -.13, .3], NEVE_VICINO = [.5, .7, -.6, .0, -.1, .23], RICARICA_NEVE = [.7, .5, -.5, .1, -.12, .47]
const FIANCO = [.72, -.1, .02] // destra, su, avanti: il punto che tira verso di sé l'arma mentre va e viene dalla schiena nel cambio
export class Armi {
  constructor({ mondo, suoni }) {
    try { this.vista = localStorage.getItem('spigolo-mira') === 'occhi' } catch { this.vista = false } // da dietro la spalla o con gli occhi suoi: l'ultima scelta resta
    Object.assign(this, { M: mondo, suoni, zaino: [], arma: null, k: 0, premuto: false, dx: 0, dy: 0, sx: 0, sy: 0, attesa: 0, rinculo: 0, rinculoV: 0, voglia: 0, fiato: 1, mirato: null, t: 0, L: [], modelli: {}, dir: V(0, 0, -1), q: new THREE.Quaternion(), prepara: 0, vicini: [], uso: 'arma', maneggio: new ArmaInMano(), punta: new Punta(), respiri: new Fiato(), volano: [], ko: 0, ric: null, kr: 0, kg: 0, spinta: 0, spintaV: 0, sale: 0, piega: 0, secca: 0, seccaV: 0, botto: 0, bottoV: 0, pompata: 0, getta: 0 })
    this.T = [0, 1].map(() => ({ k: 0, p: V(), asse: V(0, 1, 0), polo: V() })); this.bocca = V(); this.versoLocale = V(0, 0, -1)
  }
  /** La prima volta che serve: mirino, vampa, bossoli. */
  crea(scena) {
    if (this.pronto) return; this.pronto = true; this.scena = scena
    this.vampa = vampa()
    this.mirino = new Mirino(); scena.add(this.mirino); this.ottica = new Ottica(); scena.add(this.ottica)
    this.resti = new RestiArmi(scena, (x, z) => this.M.altezza(x, z), this.suoni, () => this.occhio) // bossoli e caricatori sulla neve
  }
  /** I programmi dei materiali si preparano mentre scii, prima della prima arma: nessuno li aspetta. Sul telefono no, lì costano troppo. */
  scalda(dt, scena) { if (!this.preparate && (this.tiepide = (this.tiepide ?? 0) + dt) > 2 && scena.macchina && !scena.macchina.telefono) this.preparate = disegnabile(this.provino ??= provino()) }
  modello(id) { return (this.modelli[id] ??= modello(id)) }

  /** Dal cubo: o capita un'arma, o niente (e allora il cubo dà le sue solite cose). `tira` serve alle prove. */
  trova(altri = [], tira = Math.random()) {
    const C = [...Object.entries(ARMI), ...altri]; for (const [id, o] of C) if ((tira -= o.peso) < 0) return id
    return null
  }
  dai(id, altra=false, colpi=ARMI[id].colpi) {
    const vecchia=!altra && this.zaino.find(a=>a.id===id)
    const a=vecchia || {id}
    if (!vecchia) this.zaino.push(a)
    a.colpi=colpi;a.canna=0;a.dentro=Math.min(ARMI[id].dentro,colpi)
    this.equipaggia(a)
    return ARMI[id]
  }
  equipaggia(a) {
    if(!this.zaino.includes(a) || a.colpi<=0)return
    if(this.arma?.colpi<=0 && this.arma!==a) {
      const i=this.zaino.indexOf(this.arma)
      if(i>=0)this.zaino.splice(i,1)
    }
    const era=this.gruppo,inMano=(this.kg??0)>.6,prima=this.cambio,vuole=this.modello(a.id),com=o=>({p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.x})
    if(era===vuole&&this.arma){this.interrompi();this.arma=a;this.attesa=.75;this.uso='arma';this.mostra?.();return} // ce l'hai già: resta dov'è
    const viaggia=prima?.da&&prima.t<.47?prima.da:null,v=(this.difretta?1.25:.88)*(.95+.1*Math.random()) // di fretta si fa prima, e mai due volte uguale
    // quella di prima rientra nello zaino dall'alto, poi la mano ne tira fuori l'altra. Chi ci ripensa riparte da dove sono le cose: se stava mettendo via proprio quella la riprende, se no finisce di metterla via
    const c=viaggia===vuole&&viaggia?{t:.62,da:null,torna:com(viaggia)}:viaggia?{...prima,vista:false,aspetta:0}:era&&era!==vuole?{t:0,da:era,mano:inMano||(this.mB?.k??0)>.5,...com(era)}:{t:.42,da:null}
    if(c.da)c.Ud=c.da.userData
    const tk=Math.max(this.kk??0,liscio(0,1,this.kt??0)),L=this.lasciaCorpo,w=L?liscio(0,1,L.w):0;this.lasciaCorpo={w:1,k:Math.max(tk*(1-.75*(this.kr??0)),L?L.k*w:0),kr:Math.max(this.kr??0,L?L.kr*w:0),s:this.T[0].k>.02?{k:this.T[0].k,p:this.T[0].p.clone(),q:this.T[0].q?.clone()}:null} // busto, testa e sinistra tornano da dove sono: prima scattavano in un fotogramma
    this.riponi();this.cambio=c;c.v=v
    if(this.cambio.da)this.cambio.da.visible=true
    this.arma=a;this.attesa=.75;this.uso='arma'
    this.suoni?.prepara?.(a.id,ricarica(a.id,{mancano:ARMI[a.id].dentro,vuota:true}))
    const g=this.modello(a.id)
    g.visible=true;this.spari?.scalda();this.sangue?.scalda()
    if(!ARMI[a.id].palle&&this.vampa){g.add(this.vampa);this.vampa.position.copy(g.userData.bocca??V(0,.056,-.75));this.vampa.visible=true} // spenta non disegna niente, ma è già pronta per il primo colpo
    this.gruppo=g;this.suSchiena=1;this.mostra?.()
  }
  riponi() {
    this.interrompi();if(this.cambio?.da&&this.cambio.da!==this.gruppo){this.cambio.da.removeFromParent();this.cambio.da.visible=false}this.cambio=null;this.kr=this.kg=this.spinta=this.spintaV=0;this.aperto=false;if(this.arma?.id)this.getto?.(null)
    if(this.gruppo){this.gruppo.removeFromParent();this.gruppo.visible=false}
    this.arma=this.gruppo=this.mirato=null
    if(this.mirino)this.mirino.visible=false
    this.dentroOttica(0)
    this.k=this.kk=this.kt=this.voglia=this.trattieni=this.scarica=this.rinculo=this.rinculoV=this.sale=this.piega=this.secca=this.seccaV=this.botto=this.bottoV=this.pompata=this.getta=0
    this.premuto=this.grilletto=false
  }
  esaurita() {
    const i=this.zaino.indexOf(this.arma)
    if(i>=0)this.zaino.splice(i,1)
    if(this.zaino.length)this.equipaggia(this.zaino[i]??this.zaino[0])
    else this.via()
  }
  via() { this.zaino.length=0;this.riponi();this.mostra?.() }

  comando({ che, giu, dx, dy, gx, gy, svelta }) {
    if (che === 'mira') { if (giu) this.punta.comanda(gx, gy); this.premuto = !!giu; this.svelta = !!svelta; // dalle levette il mirino è già dove lo vuoi: niente rincorsa
      if (giu) { if (dx !== undefined) this.dx = limita(dx, -1, 1); if (dy !== undefined) this.dy = limita(dy, -1, 1); this.lascia = false } else this.lascia = true } // lasciata la mira, il punto resta finché il colpo chiesto non è partito
    else if (che === 'spara') { if (giu) { this.grilletto = true; this.voglia = 1.1 } else this.grilletto = false }
    else if (che === 'ricarica') { if (giu) this.carica() }
    else if (che === 'fiato') this.vuoleFiato = !!giu
    else if (che === 'vista' && giu && this.gruppo) { this.vista = !this.vista; try { localStorage.setItem('spigolo-mira', this.vista ? 'occhi' : 'spalla') } catch { /* si ricorda finché dura la partita */ } }
  }
  /** Comincia a ricaricare, se serve e se si può. */
  carica() {
    const a = this.arma; if (!a || this.ric || this.uso !== 'arma' || this.bloccate || !(mancano(a) > 0)) return false
    const n = mancano(a), S = ricarica(a.id, { mancano: n, vuota: caricati(a) === 0 }); if (!S) return false
    this.finisciCiclo(); this.ric = { S, n, messi: 0 }; this.maneggio.parte(S, a.id, this.gruppo); if (!this.suoni?.momento) this.suoni?.ricarica?.(a.id) /* finché i suoni non sanno i momenti */; this.attesa = Math.max(this.attesa, .05); return true
  }
  /** Una caduta, una botta, un colpo da sparare: quello che è già dentro resta dentro, il resto torna in tasca. */
  interrompi() { if (!this.ric) return; this.ric = null; if (this.ferme) this.resto = { m: this.ferme, t: 0 }; this.maneggio.finisce(); this.attesa = Math.max(this.attesa, .22); this.mostra?.() }
  finisciCiclo() { if (this.maneggio.S?.ciclo) { this.maneggio.finisce(); this.dopo = 0 } }
  /** Un passo di quello che fanno le mani: suoni, munizioni e bossoli dai momenti. */
  maneggia(dt, d, puo) {
    const m = this.maneggio, a = this.arma; if (!m.S) return; if (!puo) { this.finisciCiclo(); return this.interrompi() }
    if (this.ric && this.kr < .9) return // prima l'arma arriva davanti, poi le mani lavorano
    for (const che of m.passo(dt)) this.cade(che, d)
    for (const x of cominciati(m.S, m.prima, m.t)) { if (x.nome !== 'torna' && !m.S.ciclo /* fra un colpo e l'altro lo suona già lo sparo */) this.suoni?.momento?.(a.id, x.nome, x.dura, x.pezzo); if (m.S.ciclo && x.nome !== 'chiude') this.dopo = x.t + x.dura * .6 }
    if (m.S.ciclo && this.dopo && m.t >= this.dopo) { this.dopo = 0; const A = ARMI[a.id]; this.espelli(this.gruppo.userData, this.dir, Math.sin(d.rotta) * d.v, -Math.cos(d.rotta) * d.v) }
    const R = this.ric; if (R) { const n = dentro(R.S, m.t, R.n); if (n > R.messi) { a.dentro = caricati(a) + n - R.messi; R.messi = n; a.canna = 0; this.mostra?.() }
      if (R.S.unoAllaVolta && this.voglia > 0 && caricati(a) > 0 && adesso(R.S, m.t)?.nome !== 'arma' && !(R.S.momenti.some((x) => x.nome === 'chiude') && m.t < R.S.momenti[0].dura)) { return this.interrompi() } } // hai fretta: si spara con quelle che ci sono
    if (m.t >= m.S.durata) { const era = m.S.ciclo; m.finisce(); if (!era) { this.ric = null; this.mostra?.() } }
  }
  /** Il caricatore vuoto, i bossoli dalle canne aperte: cadono da dove stanno, con la tua velocità. */
  cade(che, d) {
    const A = ARMI[this.arma.id], vx = Math.sin(d.rotta) * d.v, vz = -Math.cos(d.rotta) * d.v; if (che === 'munizione') { for (let i = 0; i < Math.min(2, A.canne ?? 1); i++) this.espelli(this.gruppo.userData, this.dir, vx, vz); return }
    const c = this.maneggio.cosa(this.gruppo); if (c) this.resti?.caricatore(c.children[0], V(vx * .9, -.3, vz * .9))
  }
  /** Un'arma lunga col calcio alla spalla: non pistola, mitraglietta, sparaneve o lanciavernice. */
  get imbracciata() { const c = this.gruppo?.userData.calcio; return !!c && c.z >= .15 && this.arma.id !== 'neve' && this.arma.id !== 'vernice' }
  get miraOra() { return !!this.arma && this.uso === 'arma' && (this.premuto || this.voglia > 0 || this.trattieni > 0) }

  /** Chi c'è da colpire qui intorno (gli oggetti si riusano). */
  bersagli(S, carabinieri) {
    const L = this.L; let n = 0; const d = S.d, R = Math.max(230, this.arma && ARMI[this.arma.id].ottica || this.volano.length ? ARMI.cecchino.lontano : 0)
    const metti = (tipo, o, x, y, z, r, alto, vietato) => { const q = L[n] ?? (L[n] = {}); q.tipo = tipo; q.o = o; q.x = x; q.y = y; q.z = z; q.r = r; q.alto = alto; q.vietato = vietato; n++ }
    for (const p of S.gente?.lista ?? []) if (p.vivo && p.g.visible && Math.abs(p.x - d.x) < R && Math.abs(p.z - d.z) < R) { const terra = p.azione?.terra || (p.giu > 0.3 && p.giu < 2.3); if (terra && !protetto(p)) continue; metti('gente', p, p.x, p.y, p.z, 0.34, (terra ? 0.6 : p.azione?.alto ?? (p.fai === 'seduto' ? 1 : 1.78)) * (p.bimbo ? 0.73 : 1), protetto(p)) }
    for (const c of carabinieri ?? []) if (c.vivo && !c.terra) metti('carabiniere', c, c.x, c.y, c.z, c.raggio ?? 0.36, c.alto ?? 1.8, false)
    for (const p of S.R?.extra.sorprese.pupazzi ?? []) if (!p.rotto && Math.abs(p.x - d.x) < 120 && Math.abs(p.z - d.z) < 120) metti('pupazzo', p, p.x, this.M.altezza(p.x, p.z), p.z, 0.55, 1.7, false)
    for (const q of S.R?.extra.giochi.cubi?.lista ?? []) if (!q.rotto && Math.abs(q.x - d.x) < 120 && Math.abs(q.z - d.z) < 120) metti('cubo', q, q.x, q.y + 0.45, q.z, 0.6, 1.25, false)
    for (const g of this.M.persone?.gruppi ?? []) if (g.pronto) for (const { rif: p } of g.gente) if (p.bambino && p.stato !== 'via' && Math.hypot(p.x - d.x, p.z - d.z) < R) metti('bimbo', p, p.x, p.y, p.z, 0.32, p.alto, true) // ai rifugi: persone.mira li salta, qui fermano il colpo
    L.length = n; return L
  }
  /** Il primo tronco sulla retta, entro `max`. */
  tronco(o, v, max) {
    const M = this.M, F = M.foreste, visti = this.visti ??= new Set(), l = Math.hypot(v.x, v.z) || 1; visti.clear(); let meglio = max, x = 0, z = 0, alto = 0, base = 0
    for (let t = 0; t <= max; t += 38) {
      const k = Math.floor((o.z + v.z * t - M.min[1]) / TASS) * 100 + Math.floor((o.x + v.x * t - M.min[0]) / TASS); if (visti.has(k)) continue; visti.add(k)
      const f = F.get(k); if (!f) continue
      for (let i = 0; i < f.length; i += 5) { const px = f[i] - o.x, pz = f[i + 2] - o.z, a = (px * v.x + pz * v.z) / l; if (a < 0.5 || a / l > meglio) continue; const e = Math.abs(px * v.z - pz * v.x) / l; if (e < 0.2) { const h = o.y + v.y * a / l - f[i + 1]; if (h > -0.5 && h < f[i + 3] * 0.8) { meglio = a / l; x = f[i]; z = f[i + 2]; alto = f[i + 3]; base = f[i + 1] } } }
    }
    return meglio < max ? { t: meglio, x, z, alto, base } : null
  }
  /** Tutto quello che ferma un colpo. `preciso` guarda anche i muri (solo quando si spara). */
  raggio(o, v, max, preciso) {
    let t = max, tipo = null, chi = null, tr = this.tronco(o, v, Math.min(max, 170)); if (tr) { t = tr.t; tipo = 'albero'; chi = tr }
    for (let s = 1, y; s < t; s += Math.max(0.8, s * 0.035)) {
      const x = o.x + v.x * s, z = o.z + v.z * s; y = o.y + v.y * s; const h = this.M.altezza(x, z)
      if (y < h) { t = s - Math.max(0, h - y) * 0.8; tipo = 'neve'; chi = null; break }
      if (preciso && s < 130 && y < h + 7) { const F = this.M.foreste; this.M.foreste = VUOTO; const q = this.M.urto(x, z); this.M.foreste = F; if (q) { t = s; tipo = 'muro'; chi = q; break } }
    }
    const I = this.M.montagna?.tunnel?.colpito(o, v, tipo === 'muro' ? t + 1.5 : t); let duro = null; if (I) { t = I.t; tipo = I.neve ? 'neve' : 'muro'; chi = null; duro = I.neve ? null : Object.assign(I, { m: GHIACCIO }) } // nei tunnel il ghiaccio ferma i colpi
    let ferma = null // un bambino sulla traiettoria: non si spara proprio, nemmeno sopra la testa
    for (const q of this.L) { const s = cilindro(o.x, o.y, o.z, v.x, v.y, v.z, q.x, q.y, q.z, q.vietato ? q.r + 0.9 : q.r, q.alto + (q.vietato ? 4 : 0)); if (s < 0 || s > t + (q.vietato ? 5 : 0)) continue; if (q.vietato) { if (!ferma || s < ferma.t) ferma = { t: s } } else { t = s; tipo = q.tipo; chi = q.o; this.quota01 = limita((o.y + v.y * s - q.y) / q.alto, 0, 1) } }
    const A = this.M.animali?.mira?.(o.x, o.y, o.z, v.x, v.y, v.z, t); if (A && A.dist < t) { t = A.dist; tipo = 'animale'; chi = A.rif; this.dove = A.parte }
    const Uc = this.M.uccelli?.mira?.(o.x, o.y, o.z, v.x, v.y, v.z, t); if (Uc && Uc.dist < t) { t = Uc.dist; tipo = 'animale'; chi = Uc.rif; this.dove = Uc.parte } // gli uccelli della montagna
    const P = this.M.persone?.mira?.(o.x, o.y, o.z, v.x, v.y, v.z, t); if (P && P.t < t && protetto(P.rif)) ferma = { t: P.t }; else if (P && P.t < t) { t = P.t; tipo = 'festa'; chi = P.rif; this.quota01 = limita((P.y - P.rif.y) / (P.rif.alto || 1.7), 0, 1) }
    return { tipo, chi, t, x: o.x + v.x * t, y: o.y + v.y * t, z: o.z + v.z * t, duro: tipo === 'muro' ? duro : null, fermo: !!ferma && ferma.t < t + 5 }
  }

  /** Prima che il corpo prenda la posa: spalle, testa e braccia di chi mira. Chiamata da scena.js attraverso azione.js. */
  vesti(p) {
    this.apiedi = p.scalzo ? 1 : 0; p.tiene = this.gruppo && this.qLocale ? /* presa in questo fotogramma: la direzione arriva col primo passo */ (...a) => this.tieni(p, ...a) : null; const L = this.lasciaCorpo, wL = L ? liscio(0, 1, L.w) : 0, kr = Math.max(this.kr ?? 0, L ? L.kr * wL : 0), tk = Math.max(this.kk ?? 0, liscio(0, 1, this.kt ?? 0)), k = Math.max(tk * (1 - .75 * (this.kr ?? 0)), L ? L.k * wL : 0); this.kg = this.gruppo ? Math.max(tk, this.kr ?? 0) : 0; const kg = this.gruppo ? Math.max(this.kg, k, kr) : 0; if (!kg) return // i bastoncini restano appesi al polso: li lascia andare sciatore.js quando la mano stringe altro
    p.mani = [0, 1].map((i) => (this.T[i].k > .3 ? this.T[i].presa : p.mani?.[i])); p.spinge = 0; p.punta = null; p.uovo = (p.uovo ?? 0) * (1 - kg)
    if (kr) { const e = (a, b) => a + (b - a) * kr * (1 - this.kk * .4), giu = this.arma.id === 'pistola' ? 12 : 20; p.testaS = e(p.testaS ?? 0, -giu); p.testaG = e(p.testaG ?? 0, 5); p.giroSpalle = e(p.giroSpalle ?? 0, -9); p.bustoAvanti = e(p.bustoAvanti ?? 30, limita(p.bustoAvanti ?? 30, 18, 34)) } // un'occhiata alle mani, il busto resta sugli sci
    const yaw = this.sx / R, m = (a, b) => a + (b - a) * k
    const E = this.raffica ??= { forza: 1, gira: 0, piega: 0 }, bt = this.botto ?? 0, di = bt * (this.scarto ?? 0) /* da che parte porta questo colpo */, pp = this.pompata ?? 0, gt = liscio(0, 1, this.getta ?? 0)
    const forte = Math.max(0, this.rinculo) * .45 + this.spinta + this.sale * .55 + bt * .46, colpo = this.imbracciata ? forte / (1 + .8 * Math.max(0, forte)) : forte /* già di fianco: il busto non può girare molto di più */ // il rinculo passa dal calcio alla spalla e da lì al busto, che arriva dopo e torna piano
    const guancia = this.imbracciata // il fucile alla spalla: busto di fianco, testa giù sul calcio, occhio dietro la canna
    p.tieneForte = kg; if (this.basso && !p.scalzo && this.basso.q > 0 && p.piega !== undefined) p.piega = p.piega + (62 - p.piega) * Math.min(1, this.basso.q) // con gli sci ai piedi ci si abbassa soltanto
    p.inPiedi = (F) => this.inPiedi(F, k, kr * (1 - this.kk * .4), colpo, yaw, E.gira * this.sale * 6 + 9 * pp + 5 * di, E.piega * this.sale * 4 + 4 * pp + (this.arma.id === 'vernice' ? 10 + 12 * gt : 0) - 2.5 * bt * this.sale, bt, di)
    p.giroSpalle = m(p.giroSpalle ?? 0, (guancia ? -18 : -34) - yaw * 0.62 - 19 * colpo + E.gira * this.sale * 7 + 11 * pp + 5 * di - 3 * bt * this.sale); p.testaG = m(p.testaG ?? 0, yaw * 0.95 - 4 + (guancia ? 12 : 0) + E.gira * bt * 1.4 + 4.5 * di); p.testaS = m(p.testaS ?? 0, this.sy / R * 0.8 + (guancia ? -8 : this.gruppo?.userData.calcio ? 1 : 9) + 5 * this.spinta + 6.5 * bt + 2 * pp); p.testaL = m(p.testaL ?? 0, this.arma.id === 'pistola' || this.arma.id === 'vernice' ? -3 : this.arma.id === 'neve' ? 6 : guancia ? this.lato ?? 20 : -15 + 4 * di); p.bustoAvanti = m(p.bustoAvanti ?? 30, (this.arma.id === 'neve' ? 24 : this.arma.id === 'vernice' && !this.inTavola ? 42 : 32) - 11 * colpo - 2.5 * bt * this.sale + E.piega * this.sale * 5 + 5 * pp + (this.inTavola ? 2 : 11) * gt); if (this.arma.id === 'vernice' && p.piega !== undefined && !this.inTavola) p.piega = m(p.piega, p.piega + 11 + 8 * gt)
  }
  /** A piedi il busto lo fa il passo (posa-piedi.js): qui si aggiunge quello di chi mira, prende il rinculo o si guarda le mani. */
  inPiedi(F, k, kr, colpo, yaw, gira = 0, avanti = 0, bt = 0, di = 0) {
    const m = (a, b) => a + (b - a) * k, piccola = this.arma.id === 'pistola', torce0 = Math.atan2(-F.fr[0], -F.fr[2]), pende0 = Math.asin(limita(-F.su[2], -1, 1)), lato = Math.asin(limita(F.su[0], -1, 1))
    if (this.inTavola && avanti > 0) avanti = 0 // sulla tavola si sta già chini: di più guarderebbe la neve
    const vuole = ((piccola ? -8 : this.imbracciata ? (this.apiedi ? -28 * (1 - (this.basso?.steso ?? 0)) : 0) /* di tre quarti: la spalla sinistra va avanti e la mano arriva all'astina */ : this.arma.id === 'vernice' && this.inTavola ? -42 : -34) - yaw * .62 - 13 * colpo + gira) * R, torce = m(torce0, limita(vuole, torce0 - 62 * R, torce0 + 62 * R)) - (Math.abs(torce0) < .9 ? 9 : 0) * R * kr /* sulla tavola il bacino resta di traverso: la schiena gira fin dove può */, pende = m(pende0, (7 - 10 * colpo + avanti) * R) + 5 * R * kr
    F.su = [Math.sin(lato), Math.cos(pende) * Math.cos(lato), -Math.sin(pende)]; F.fr = [-Math.sin(torce), -Math.sin(pende), -Math.cos(torce)]
    F.te = [m(F.te[0], (this.sy + (this.pend ?? 0) * this.apiedi) / R * .8 + pende / R * .8 + 4 * this.spinta + 6 * bt) - (piccola ? 14 : 24) * kr, m(F.te[1], torce / R + yaw + 4.5 * di) - 4 * kr, (piccola || this.arma.id === 'vernice' ? -4 : this.imbracciata ? this.lato ?? 20 : -17 + 4 * di) * k]; F.te[0] = Math.max(this.imbracciata && this.apiedi ? -46 : -34, F.te[0] - (piccola ? 3 : this.imbracciata && this.apiedi ? 24 - 8 * (this.basso?.chino ?? 0) /* la guancia scende sul calcio, e il calcio sta nell'incavo della spalla invece che sopra */ : 9) * k)
  }
  /** Quanto sta dietro il petto un'arma appesa: contro la giacca, o sopra lo zaino che hai adesso (il punto dove lui lega gli sci). */
  fondo(tu, petto, fronte) {
    const l = tu.zaino?.visible && tu.zaino.legati; let vuole = 0.255; if (l) { l.updateWorldMatrix(true, false); const q = tu.gruppo.worldToLocal(l.getWorldPosition(this.vz ??= V())).sub(petto); vuole = limita(-q.dot(fronte) + 0.02, 0.255, 0.5) } else if (tu.zaino?.visible) vuole = 0.385
    this.indietro = this.indietro === undefined ? vuole : this.indietro + (vuole - this.indietro) * 0.12; return this.indietro
  }
  /** Dentro la posa: mette l'arma sulla schiena o alla spalla e dice alle mani dove stringere. Coordinate dello sciatore. */
  tieni(p, tu, petto, assS, su, fronte) {
    const g = this.gruppo, U = g.userData, kr = liscio(0, 1, this.kr), kk = this.kg, grossa = this.arma.id === 'neve'; if (g.parent !== tu.gruppo) tu.gruppo.add(g)
    this.quantoAperto = this.maneggio.S && this.maneggio.K.pezzi.canne ? quanto(this.maneggio.K.pezzi.canne, this.maneggio.t) : 0
    // sulla schiena: di traverso, la canna oltre la spalla sinistra, di piatto contro la giacca
    const giuS = this.basso?.steso ?? 0, canna = su.clone().multiplyScalar(0.9 - .1 * giuS).addScaledVector(assS, -0.43 - .17 * giuS).normalize() /* da sdraiati più di traverso: la canna passa di fianco al casco */, dietro = fronte.clone().negate(), z = canna.clone().negate(), x = dietro.clone().addScaledVector(z, -dietro.dot(z)).normalize(), y = V().crossVectors(z, x)
    const oS = petto.clone().addScaledVector(su, -0.17).addScaledVector(assS, 0.085), prova = U.pezzi && this.cambio?.fuori && !this.cambio.posato && kk > .98 /* appena in mano si prende la misura di quella nuova: tornando sulla schiena usava quella della vecchia, e una grossa affondava nello zaino */, posa = prova || U.pezzi && !this.cambio && kk < .02 ? (this.appoggio ??= new Appoggio()).passo(tu, this.arma.id, g, { da: prova, o: oS, canna, lato: y.clone(), fuori: dietro, gira: grossa ? 0 : 1.05, steso: giuS, testa: tu.atleta?.W?.Head?.q && V(0, .1, 0).applyQuaternion(tu.atleta.W.Head.q).add(tu.atleta.W.Head.p) }, this.dt ?? 1 / 60) : null
    if (this.cambio && U.pezzi && this.cambio.t > .3) (this.appoggio ??= new Appoggio()).prepara(this.arma.id, g, grossa ? 0 : 1.05)
    if (prova) this.cambio.posato = true
    if (posa) this.sulDorso = { a: posa.a, b: posa.b }; else if (!tu.zaino?.visible) this.sulDorso = null; const D = this.sulDorso; if (D) { canna.addScaledVector(dietro, D.b).normalize(); z.copy(canna).negate(); x.copy(dietro).addScaledVector(z, -dietro.dot(z)).normalize(); y.crossVectors(z, x) }
    if (!grossa) { const gira = 1.05 * (1 - (this.basso?.steso ?? 0)) /* da sdraiati si corica di piatto sullo zaino */, c = Math.cos(gira), k = Math.sin(gira), x0 = x.clone(); x.multiplyScalar(c).addScaledVector(y, -k); y.multiplyScalar(c).addScaledVector(x0, k) } // girata sotto: la cinghia passa verso la schiena, non per aria
    const qS = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)), pS = petto.clone().addScaledVector(su, -0.17).addScaledVector(assS, 0.085).addScaledVector(fronte, D ? -D.a : -this.fondo(tu, petto, fronte) - (grossa ? 0.055 : 0))
    const cb = this.cambio?.fuori ? null : this.cambio; let nuovo = cb && tu.zaino?.visible ? this.sopraZaino(U, petto, assS, su, fronte, 1 - liscio(.43, .69, cb.t)) : null // una volta in mano (fuori) lo zaino non c'entra più: torna appesa per la strada solita
    if (cb?.torna) { const k = liscio(.62, .9, cb.t), t = cb.torna, n = nuovo ?? { p: pS.clone(), q: qS.clone(), s: 1 }; nuovo = { p: t.p.clone().lerp(n.p, k), q: t.q.clone().slerp(n.q, k), s: t.s + (n.s - t.s) * k } }
    if (nuovo) { const k = liscio(1.02, 1.4, cb.t) /* se non è mai arrivata in mano si appoggia piano alla schiena */; qS.copy(nuovo.q.slerp(qS, k)); pS.copy(nuovo.p.lerp(pS, k)); nuovo.s += (1 - nuovo.s) * k }
    // alla spalla: il calcio nell'incavo, la canna dove guardi
    let qM = this.qLocale; const indietro = V(0, 0, 1).applyQuaternion(qM), spalla = grossa ? petto.clone().addScaledVector(assS, 0.15).addScaledVector(su, 0.02).addScaledVector(fronte, 0.1) : petto.clone().addScaledVector(assS, 0.252).addScaledVector(su, 0.172).addScaledVector(indietro, this.arma.id === 'biathlon' ? -.15 /* il suo calcio ha il gancio sotto l'ascella */ : -.052) // il calcio si ferma sulla giacca, davanti alla spalla vera; preso dal petto, che è fermo: la spalla sale col braccio e i due si inseguirebbero
    const pM = spalla.clone().sub(U.calcio ? U.calcio.clone().applyQuaternion(qM) : V()).addScaledVector(indietro, this.rinculo * 0.042 * (1 - .85 * (this.basso?.steso ?? 0)) - (ARMI[this.arma.id].ottica ? .018 : .045) * (this.basso?.steso ?? 0))
    const corto = U.calcio && U.calcio.z < .15 // senza calcio: due mani davanti, come la pistola ma più vicina
    if (corto) pM.copy(petto).addScaledVector(assS, .1).addScaledVector(su, .125).addScaledVector(indietro, -.34 + .03 * this.rinculo + .03 * this.sale + .022 * this.secca).addScaledVector(su, .022 * this.sale)
    if (U.calcio && !corto && !grossa && this.arma.id !== 'vernice') pM.addScaledVector(su, .048).addScaledVector(assS, -.127) // il calcio sale fino alla guancia: l'occhio sta dietro la canna
    if (this.imbracciata && this.corpo?.occhio) { // l'occhio destro dietro la canna: sci, tavola e passo tengono la testa in posti diversi, l'arma va a cercarla (il calcio resta alla spalla)
      const o = this.corpo.occhio, e = petto.clone().addScaledVector(assS, o.x).addScaledVector(su, o.y).addScaledVector(fronte, o.z).sub(pM), X1 = V(1, 0, 0).applyQuaternion(qM), Y1 = V(0, 1, 0).applyQuaternion(qM), M = this.corpo.mira ??= { x: 0, y: 0 }, k = 1 - Math.exp(-(this.dt ?? 1 / 60) * 9)
      this.lato = limita((Math.max(this.k, this.kt ?? 0) < .05 && !this.lasciaCorpo ? 20 : this.lato ?? 20) + (-.045 - e.dot(X1) + this.apiedi * (1 - (this.basso?.steso ?? 0)) * Math.max(0, (this.corpo.spinta ?? 0) - .01)) * (this.dt ?? 1 / 60) * 260, 4, 35); /* la testa si inclina quanto serve all'occhio e non di più */
      M.x += (limita(e.dot(X1) + .035, -.06 - .08 * (this.basso?.steso ?? 0), .06) - M.x) * k; M.y += (limita(e.dot(Y1) - (OCCHIO[this.arma.id] ?? .085) - (ARMI[this.arma.id].ottica ? .009 : .016) * (this.basso?.steso ?? 0), -.06, .035) - M.y) * k; pM.addScaledVector(indietro, -(.05 - .02 * (this.basso?.chino ?? 0)) * (1 - (this.basso?.steso ?? 0)) * this.apiedi); pM.addScaledVector(X1, M.x).addScaledVector(Y1, M.y) }
    const bassa = this.arma.id === 'vernice'; if (bassa) pM.copy(petto).addScaledVector(assS, this.inTavola ? .138 : .145).addScaledVector(su, this.inTavola ? -.145 : -.14).addScaledVector(indietro, -.305 + .042 * this.rinculo + (this.inTavola ? .015 : .035) * this.getta + .004 * this.getta * Math.sin(this.t * 53)).addScaledVector(fronte, .55 * Math.max(0, indietro.dot(su))).addScaledVector(assS, -.3 * Math.max(0, indietro.dot(su))) // il serbatoio sta sopra: imbracciata sotto l'ascella resta sotto il mento, e l'occhio è libero
    if(this.arma.id==='pistola')pM.copy(petto).addScaledVector(assS,.065).addScaledVector(su,.095).addScaledVector(indietro,-.49+.035*this.rinculo)
    if (this.basso?.steso && grossa) pM.addScaledVector(fronte, -.13 * this.basso.steso).addScaledVector(su, .28 * this.basso.steso)
    if (this.basso?.steso && (corto || this.arma.id === 'pistola' || bassa)) pM.addScaledVector(fronte, -(bassa ? .08 : corto ? .11 : .12) * this.basso.steso).addScaledVector(su, (bassa ? .46 : .05) * this.basso.steso).addScaledVector(assS, (corto ? .07 : bassa ? .05 : 0) * this.basso.steso) // le corte, da sdraiati, si tengono più alte: i gomiti stanno a terra
    if (kr > 0) { // per ricaricare: la canna in alto a sinistra, il calcio sotto l'ascella, il fianco che serve girato verso la mano
      const lon = grossa && this.maneggio.S ? liscio(.12, .45, this.maneggio.t) * (1 - liscio(1.25, 1.55, this.maneggio.t)) : 0, R0 = grossa ? NEVE_VICINO.map((v, i) => v + (RICARICA_NEVE[i] - v) * lon) : RICARICA, /* si scosta solo mentre ci versi la neve: prima e dopo la sinistra deve arrivare all'astina */ corta = this.arma.id === 'pistola' || corto, W = this.maneggio, apre = this.quantoAperto ?? 0, av = fronte.clone().multiplyScalar(corta ? .86 : R0[0]).addScaledVector(su, corta ? .42 : R0[1] - apre * .45).addScaledVector(assS, corta ? -.28 : R0[2]).normalize(), z2 = av.clone().negate(), x2 = V().crossVectors(su, z2).normalize(), y2 = V().crossVectors(z2, x2)
      const rolla = { pompa: .5, mitraglietta: .3, pistola: .2, biathlon: .3, cecchino: .3, caccia: -.25, doppietta: -.1, neve: .68, vernice: -.1 }[this.arma.id] ?? 0, qR = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x2, y2, z2)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), rolla))
      const pR = corto ? petto.clone().addScaledVector(assS, .05).addScaledVector(su, .02).addScaledVector(fronte, .27) : corta ? petto.clone().addScaledVector(assS, .09).addScaledVector(su, -.02).addScaledVector(fronte, .31) : petto.clone().addScaledVector(assS, R0[3]).addScaledVector(su, R0[4]).addScaledVector(fronte, R0[5])
      if (this.corpo) pR.addScaledVector(fronte, this.corpo.onda.z * .8) // chi sta dritto ha il petto più avanti: l'arma gli sta davanti, non addosso
      const giu = this.basso?.steso ?? 0; if (giu) { pR.lerp(V().copy(pM).addScaledVector(indietro, -.05), giu); qR.slerp(qM.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), rolla * .5)), giu) } // da sdraiati il fucile resta sul bipiede: si inclina appena e lavorano le mani
      pM.lerp(pR, kr); qM = qM.clone().slerp(qR, kr)
    }
    // dalla schiena alla spalla passa di fianco, non attraverso il corpo
    const u = liscio(.34, 1, kk), giro = Math.sin(Math.PI * u); g.quaternion.copy(qS).slerp(qM, u); g.position.copy(pS).lerp(pM, u).addScaledVector(assS, .27 * giro).addScaledVector(fronte, .26 * giro)
    if (this.cambio && !giuS && !this.miraOra) { // nel cambio la canna resta in alto mentre l'arma passa di fianco alla spalla: per la via più corta tagliava davanti al viso
      const alta = su.clone().multiplyScalar(.95).addScaledVector(assS, .3).addScaledVector(fronte, .12).normalize(), z = alta.negate(), y = V(0, 1, 0).applyQuaternion(qS).add(V(0, 1, 0).applyQuaternion(qM)); if (y.addScaledVector(z, -y.dot(z)).lengthSq() < .05) y.copy(assS).addScaledVector(z, -assS.dot(z)); y.normalize()
      const qF = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(y, z), y, z)), pF = petto.clone().addScaledVector(assS, FIANCO[0]).addScaledVector(su, FIANCO[1]).addScaledVector(fronte, FIANCO[2]), w = this.daFianco = Math.min(1, (this.daFianco ?? 0) + (this.dt ?? 1 / 60) / .12)
      const q3 = qS.clone().slerp(qF, u).slerp(qF.clone().slerp(qM, u), u), p3 = pS.clone().lerp(pF, u).lerp(pF.clone().lerp(pM, u), u); g.quaternion.slerp(q3, w); g.position.lerp(p3, w)
    } else this.daFianco = 0
    if (this.basso?.steso && giro > 0) g.position.addScaledVector(assS, .14 * giro * this.basso.steso).addScaledVector(fronte, -.22 * giro * this.basso.steso) // da sdraiati non passa sotto, nella neve, ma largo di fianco
    // il corpo respinge l'arma: spalla, testa e polso veri sono quelli del quadro prima, riportati sul petto di adesso
    const C = this.corpo ??= { petto: V(), assS: V(), su: V(), fronte: V(), s: [V(), V()], polso: V(.02, -.03, .085), testa: V(), testaL: V(), gomiti: [{}, {}], onda: V(), ossa: [0, 1, 2, 3, 4].map(() => ({ a: V(), b: V(), r: 0 })), nuovo: true }, At = tu.atleta, L = (p, o) => { const q = o.copy(p).sub(C.petto); return o.set(q.dot(C.assS), q.dot(C.su), q.dot(C.fronte)) }
    if (!C.nuovo && At?.braccia?.[1]) { for (const i of [0, 1]) L(At.braccia[i].spalla, C.s[i]); C.testaL.fianco = this.imbracciata; if (At.cima) { L(At.cima, C.testaL).add(V(0, .1, -.01)); if (At.W?.Head?.q) { const s = V(1, 0, 0).applyQuaternion(At.W.Head.q); (C.testaL.su ??= V()).set(s.dot(assS), s.dot(su), s.dot(fronte)); { const w = this.basso?.steso ?? 0; if (w) C.testaL.addScaledVector(C.testaL.su, .1 * w).add(V(0, -.1 * w, .01 * w)); if (w) { s.set(-.012, 0, (ARMI[this.arma.id].ottica ? .03 : .004) * w).applyQuaternion(At.W.Head.q); C.testaL.x += s.dot(assS); C.testaL.y += s.dot(su); C.testaL.z += s.dot(fronte) } } /* da sdraiati la testa è piegata indietro: il casco sta sopra il collo, non davanti */ s.set(.075, .085, -.032).applyQuaternion(At.W.Head.q).add(At.W.Head.p); L(s, C.occhio ??= V()) } } if (At.W?.Spine2) L(At.W.Spine2.p, C.onda).z += .1206
      const O = C.ossa, kD = 1 - liscio(0, .1, kk), kS = 1 - liscio(.4, .7, kk); for (const i of [0, 1]) { const b = At.braccia[i], w = i ? kD : kS; L(b.spalla, O[i * 2].a); L(b.gomito, O[i * 2].b); O[i * 2 + 1].a.copy(O[i * 2].b); L(b.polso, O[i * 2 + 1].b); O[i * 2].r = .066 * w; O[i * 2 + 1].r = .056 * w } // le braccia libere spostano l'arma appesa; quelle che la tengono si scansano loro
      { const k = 1 - Math.exp(-(this.dt ?? 1 / 60) * 8), e = V().copy(O[2].b).lerp(C.s[1], .6); O[4].a.copy(C.s[1]); if (O[4].r) O[4].b.lerp(e, k); else O[4].b.copy(e) } O[4].r = this.arma.id === 'pistola' ? 0 : .085 * liscio(.1, .3, kk) } else { C.s[0].set(-.228, .116, -.099); C.s[1].set(.228, .116, -.099); C.testaL.set(0, .43, -.18) }
    C.petto.copy(petto); C.assS.copy(assS); C.su.copy(su); C.fronte.copy(fronte); C.nuovo = false; C.steso = this.basso?.steso ?? 0; C.zaino = !!tu.zaino?.visible; C.testa = C.testaL; const Pu = U.pezzi && puntiOra(U, g, POSTI[this.arma.id]?.pezzoLeva)
    C.cede = D ? .16 * (1 - liscio(.02, .4, kk)) : 0 /* appesa, l'arma è già posata sullo zaino vero: la sagoma piena la staccava di sette centimetri */; const spinge = cb ? liscio(.34, .6, kk) : 1; if (!spinge) this.spinto?.set(0, 0, 0); if (Pu && spinge) { const da = (this.primaP ??= V()).copy(g.position), s = this.spinto ??= V(); respingi(g, Pu, C); C.spinta = g.position.dot(assS) - da.dot(assS); const ora = (this.oraP ??= V()).copy(g.position).sub(da)
      if (grossa && giuS > .5 && kk > .9) g.position.copy(da).add(s.lerp(ora, 1 - Math.exp(-(this.dt ?? 1 / 60) * 14))); else if (this.cambio) { ora.multiplyScalar(spinge).clampLength(0, .3).sub(s).clampLength(0, 3.6 * (this.dt ?? 1 / 60)); g.position.copy(da).add(s.add(ora)) } /* nel cambio il corpo la scosta un po' alla volta: tutta insieme saltava */ else s.copy(ora) } // lo sparaneve da sdraiati: la spinta arriva piano, se no l'arma sposta la spalla, la spalla l'arma, e salta di dieci centimetri a ogni quadro
    { const c = this.cambio, w = c && !nuovo ? 1 - liscio(.43, .69, c.t) : 0; g.visible = !c || c.t > .42; if (w > 0 && !kk) this.nelloZaino(g, qS, pS, fronte, w); else g.scale.setScalar(nuovo ? nuovo.s : 1 - .55 * w) }
    const T = this.T, q = g.quaternion, su3 = V(0, 1, 0).applyQuaternion(q)
    T[1].k = liscio(.1, .5, kk); T[1].p.copy(g.position); if (kk < 1) { const m = T[1].p.sub(petto), a = 1 - liscio(.45, .8, kk), x = m.dot(assS), z = m.dot(fronte); m.addScaledVector(assS, Math.max(0, .36 - x) * a).addScaledVector(fronte, Math.max(0, C.onda.z - .1 - z) * a).add(petto) } // la mano aspetta al fianco e l'arma le arriva nel palmo: la mano prende l'arma quando arriva al fianco: dietro la schiena una spalla non ci va, e la giacca si strappava
    T[1].asse.copy(su3).addScaledVector(V(0, 0, 1).applyQuaternion(q), -0.28).normalize(); { const w = liscio(0, .35, u) * (1 - liscio(.8, 1, u)); T[1].polo.copy(assS).multiplyScalar(.9 + .8 * w).addScaledVector(su, -.8 + .9 * w).addScaledVector(fronte, -.3 * (1 - w)) } // mentre l'arma gira davanti alla spalla il gomito va in fuori: il calcio passa sotto il braccio, non dentro
    T[0].k = liscio(0.5, 0.95, kk); this.sotto ??= new THREE.Matrix4().makeBasis(V(-0.5, 0.866, 0), V(0, 0, -1), V(-0.866, -0.5, 0)); T[0].q ??= new THREE.Quaternion() // il palmo sotto l'astina, le dita su per il fianco, il pollice dall'altra parte
    const base = U.avanti ?? (this.arma.id === 'pistola' ? V(-.039, -.014, -.023) : V(0, 0, -0.22)), G = this.G ??= [{ p: V(), q: new THREE.Quaternion() }]
    const avanti = (sposta) => { const suo = sorregge(this.arma.id, tu, g); if (suo) return suo; const m = V(0, 0.015, 0).add(base); if (sposta) m.add(sposta); if (this.basso?.steso && this.imbracciata) m.z += ({ biathlon: .22, pompa: .1 }[this.arma.id] ?? .13) * this.basso.steso /* da sdraiati la mano sta più indietro: il gomito si piega e poggia */; else if (this.imbracciata && this.apiedi) m.z += this.arma.id === 'pompa' ? .05 : 0; if (this.quantoAperto && U.pezzi?.canne) { const o = U.pezzi.canne, c = o.userData.casa ?? o.position; m.sub(c).applyQuaternion(o.quaternion).add(o.position) } return tu.dita.per(0, 'canna', new THREE.Matrix4().compose(m.applyQuaternion(q).add(g.position), q, V(1, 1, 1)).multiply(this.sotto), { p: V(), q: new THREE.Quaternion() }) }
    T[0].polo.copy(su).multiplyScalar(-1).addScaledVector(assS, -0.35); T[0].presa = 'canna'; T[1].q = undefined
    T[1].presa = this.miraOra && this.kk > .8 && !this.ric ? (this.tirato > 0 || (this.grilletto && ARMI[this.arma.id].raffica) ? 'tira' : 'grilletto') : 'guardia' // il dito sta fuori finché non si mira
    if (Pu && kk > .6) { // come sta la destra sull'impugnatura, col gomito comodo: da qui parte e qui torna in ricarica
      const v = V().copy(assS).multiplyScalar(.9).addScaledVector(su, -.8).addScaledVector(fronte, -.3), sp = petto.clone().addScaledVector(assS, C.s[1].x).addScaledVector(su, C.s[1].y).addScaledVector(fronte, C.s[1].z), m = this.comodo ??= { vicino: .05 }; gomito(sp, g.position, v, g, Pu, C, m, this.dt ?? 1 / 60)
      ;(this.giroD ??= new THREE.Quaternion()).copy(q).invert().multiply(inPugno(T[1].asse, g.position.clone().sub(m.g)))
    }
    if (tu.dita?.pronte) {
      const A = avanti(); T[0].p.copy(A.p); T[0].q.copy(A.q); if (A.presa) T[0].presa = A.presa
      const m = this.maneggio; if (m.S && kk > .8 && U.pezzi /* prima l'arma arriva dalla schiena nel palmo, poi si ricarica; finché il modello arriva dalla rete le munizioni contano già, le mani aspettano */) { const giro = this.giroD ? q.clone().multiply(this.giroD) : inPugno(T[1].asse, V(0, 0, -1).applyQuaternion(q)); m.mani(T, tu, g, { petto, assS, su, fronte, id: this.arma.id, corpo: C, punti: Pu || [] }, avanti, () => ({ p: g.position.clone(), q: giro.clone() })); if (fraPugno(m)) { T[1].q = undefined; T[1].p.copy(g.position); T[1].presa = m.S.ciclo ? 'grilletto' : 'guardia' } }
      const r = this.resto, inv = q.clone().invert(); if (r && !m.S) { const w = 1 - liscio(0, .22, r.t); for (const i of [0, 1]) { if (!r.m[i]) continue; const p = r.m[i].p.clone().applyQuaternion(q).add(g.position), h = q.clone().multiply(r.m[i].q); if (!T[i].q) T[i].q = this.giroD ? q.clone().multiply(this.giroD) : h.clone(); T[i].p.lerp(p, w); T[i].q.slerp(h, w) } if (r.t > .22) { this.resto = null; T[1].q = undefined } } // interrotta: la mano torna, non salta
      if (m.S) this.ferme = [0, 1].map((i) => T[i].q ? { p: T[i].p.clone().sub(g.position).applyQuaternion(inv), q: inv.clone().multiply(T[i].q) } : null)
    }
    if (T[0].k > .02 && T[0].k < 1) T[0].p.addScaledVector(fronte, (1 - T[0].k) * .3).addScaledVector(assS, (T[0].k - 1) * .1) // per arrivare davanti gira attorno alla giacca
    if (Pu) for (const i of [0, 1]) if (T[i].k > .02) { // il gomito si apre se il calcio o il serbatoio gli passano dentro
      const sp = petto.clone().addScaledVector(assS, C.s[i].x).addScaledVector(su, C.s[i].y).addScaledVector(fronte, C.s[i].z); if (i && T[1].k > .95 && !T[1].q && At?.braccia?.[1] && this.gPrima) C.polso.copy(At.braccia[1].polso).sub(this.gPrima.p).applyQuaternion(this.gPrima.q.clone().invert())
      const po = T[i].q ? V(POLSO.x * (i ? 1 : -1), POLSO.y, POLSO.z).applyQuaternion(T[i].q).add(T[i].p) : C.polso.clone().applyQuaternion(g.quaternion).add(g.position); if (T[i].k < .97 && At?.braccia?.[i] && C.w) po.copy(C.w[i]); C.gomiti[i].terra = (this.basso?.steso ?? 0) * (i && this.maneggio.S?.ciclo ? .3 : 1); if (C.gomiti[i].terra) T[i].polo.lerp(V().copy(fronte).addScaledVector(assS, i ? .45 : -.45), C.gomiti[i].terra) /* da sdraiati il gomito cerca la neve */; C.gomiti[i].libera = !T[i].q; C.gomiti[i].giu = i === 1 && this.imbracciata && !(this.maneggio.S && this.arma.id === 'biathlon'); /* il gomito di chi spara non passa la spalla */ gomito(sp, po, T[i].polo, g, Pu, C, C.gomiti[i], this.dt ?? 1 / 60, T[i].k > .97 ? po.clone().sub(T[i].p).normalize() : null); { // il gomito si dice con un punto, non con un verso: a braccio quasi teso o molto piegato il verso si ribalta
        if (this.basso?.steso > .5) alzaGomito(sp, po, C.gomiti[i].g, T[i].polo, corto || this.arma.id === 'pistola' ? .06 : .088, V().copy(assS).multiplyScalar(i ? 1 : -1)) // da sdraiati il gomito si appoggia, non affonda
        const k = T[i].k, H = (C.hg ??= [V(-.3, -.15, 0), V(.3, -.15, 0)])[i], h = petto.clone().addScaledVector(assS, H.x).addScaledVector(su, H.y).addScaledVector(fronte, H.z), E = C.gomiti[i].g.clone().addScaledVector(T[i].polo, .2)
        ;(T[i].gomito ??= V()).copy(C.gomiti[i].g); (T[i].oltre ??= V()).copy(h).lerp(E, liscio(0, .35, k)).addScaledVector(h, k - 1).divideScalar(Math.max(k, .02)) }
    } else { C.gomiti[i].th = undefined; T[i].gomito = T[i].oltre = undefined; if (tu.punti?.gomiti?.[i]) L(tu.punti.gomiti[i], (C.hg ??= [V(-.3, -.15, 0), V(.3, -.15, 0)])[i]) }
    if (At?.braccia?.[1]) for (const i of [0, 1]) { const w = (C.w ??= [V(), V()])[i], l = L(At.braccia[i].polso, V()); w.copy(petto).addScaledVector(assS, l.x).addScaledVector(su, l.y).addScaledVector(fronte, l.z) }
    const gP = this.gPrima ??= { p: V(), q: new THREE.Quaternion() }; gP.p.copy(g.position); gP.q.copy(g.quaternion)
    muovi(g, 'grilletto', this.tirato > 0 ? 1 : 0)
    if (U.pezzi?.bipiede) { // sdraiati si apre e i piedi toccano la neve: le gambe si allungano quanto serve
      const s = this.basso?.steso ?? 0, w = this.bipiede = limita((this.bipiede ?? 0) + (s > .8 && kk > .5 ? 1 : -1) * (this.dt ?? 1 / 60) / .35, 0, 1), o = U.pezzi.bipiede; muovi(g, 'bipiede', 1 - w); const p = V().copy(o.userData.casa).applyQuaternion(q).add(g.position), giuY = V(0, -1, 0).applyQuaternion(q).y; o.scale.set(1, 1, 1); this.gambaBip = w && giuY < -.5 ? p.y / -giuY : 0; if (w) o.scale.y = 1 + (limita((this.gambaBip - .02) / .14, .8, 1.75) - 1) * w
      if (w > 0 && !this.erAperto) { this.erAperto = true; this.suoni?.momento?.(this.arma.id, 'apre', .35, 'bipiede') } else if (!w && this.erAperto) { this.erAperto = false; this.suoni?.momento?.(this.arma.id, 'chiude', .35, 'bipiede') } }
    if (this.arma.id === 'vernice' && U.pezzi?.serbatoio && !this.maneggio.S) { // pieno di vernice: il serbatoio dondola sul suo attacco quando l'arma si muove, e trema mentre spruzza
      const W = this.dondola ??= { x: 0, z: 0, vx: 0, vz: 0, p: V(), v: V(), s: V() }, h = Math.min(.04, this.dt ?? 1 / 60), v = W.s.copy(g.position).sub(W.p).divideScalar(h), i = V().subVectors(v, W.v).divideScalar(h).clampLength(0, 30).applyQuaternion(g.quaternion.clone().invert()); W.p.copy(g.position); W.v.copy(v); const n = Math.ceil(h / .008), q = h / n, t = this.getta
      for (let k = 0; k < n; k++) { W.vx += (-380 * W.x - 9 * W.vx - i.z * 1.1 + t * 30 * Math.sin(this.t * 47)) * q; W.x += W.vx * q; W.vz += (-380 * W.z - 9 * W.vz + i.x * 1.1 + t * 22 * Math.sin(this.t * 37)) * q; W.z += W.vz * q } W.x = limita(W.x, -.11, .11); W.z = limita(W.z, -.11, .11); U.pezzi.serbatoio.rotation.set(W.x, 0, W.z) }
    this.riponeVecchia(tu, petto, assS, su, fronte, qS, pS); this.gomitoD = At?.braccia?.[1]?.gomito; this.manoNelCambio(T[1], cb, g, nuovo, kk, petto, assS, su, fronte) // la mano la accompagna fin sopra la spalla
    { const s = this.lasciaCorpo?.s, k = s ? s.k * liscio(.3, 1, this.lasciaCorpo.w) : 0; if (s && k > T[0].k) { T[0].k = k; T[0].p.copy(s.p); if (s.q) T[0].q.copy(s.q); T[0].presa = 'canna'; T[0].gomito = T[0].oltre = undefined } } // la sinistra lascia l'astina e torna giù
    if (cb && kk > .985) cb.fuori = true
    return T
  }

  /** La destra mentre si cambia: accompagna quella vecchia fino alla bocca dello zaino, aspetta lì e prende quella nuova. Peso e posto partono sempre da quelli del quadro prima. */
  manoNelCambio(M, c, g, nuovo, kk, petto, assS, su, fronte) {
    const B = this.mB ??= { k: 0, p: V(), scarto: V(), da: null }, dt = this.dt ?? 1 / 60; let P = null, k = 0
    if (c && nuovo && kk < .75) {
      const bocca = (U, e, p) => e > .12 ? this.sopraZaino(U, petto, assS, su, fronte, .12).p : p.clone(), una = c.torna || !c.Ud
      P = una ? c.torna ? g.position.clone() : bocca(g.userData, 1 - liscio(.43, .69, c.t), g.position) : bocca(c.Ud, liscio(.31, .57, c.t), c.da?.position ?? g.position).lerp(bocca(g.userData, 1 - liscio(.43, .69, c.t), g.position), liscio(.38, .54, c.t))
      k = (una ? c.torna ? 1 : liscio(.42, .6, c.t) : c.mano ? 1 : liscio(.02, .2, c.t)) * (1 - liscio(1.02, 1.3, c.t))
    } else if (c?.da && c.t < .42) { P = c.da.position.clone(); k = (c.mano ? 1 : liscio(.02, .2, c.t)) * (1 - liscio(.2, .4, c.t)) } // senza zaino la segue finché va dietro la schiena
    if (P) {
      if (B.da !== c) { B.da = c; if (B.k > .05) B.scarto.subVectors(B.p, P); else B.scarto.set(0, 0, 0) } B.scarto.multiplyScalar(Math.exp(-dt * 11)); P.add(B.scarto)
      const asse = V(0, 1, 0).applyQuaternion((c.da && c.t < .46 ? c.da : g).quaternion); M.k = B.k + limita(k - B.k, -dt / .16, dt / .16); M.p.copy(P); M.asse.copy(B.asse && B.k > .05 ? B.asse.lerp(asse, 1 - Math.exp(-dt * 16)).normalize() : asse); M.presa = 'guardia'; M.gomito = M.oltre = undefined; M.polo.copy(assS).multiplyScalar(1.3).addScaledVector(su, .1).addScaledVector(fronte, .32)
    }
    const torna = this.cambio?.fuori && this.cambio.t > 1.2 && !this.ric && !this.miraOra && M.k > .02 && !M.q; if (P || torna || (c && B.q && !c.fuori && kk > .6)) { // il polso gira piano: con l'arma quasi in linea col braccio si ribaltava
      const go = this.gomitoD, vuole = !P && !torna && this.giroD ? g.quaternion.clone().multiply(this.giroD) : inPugno(M.asse, M.p.clone().sub(go ?? petto).normalize())
      if (!B.q || B.k < .05) B.q = vuole.clone(); else B.q.rotateTowards(vuole, 13 * dt); M.q = B.q.clone()
    } else B.q = null
    B.k = M.k; B.p.copy(M.p); (B.asse ??= V()).copy(M.asse)
  }
  /** Mentre si cambia arma, quella di prima finisce il giro dietro lo zaino. */
  riponeVecchia(tu, petto, assS, su, fronte, qS, pS) {
    const c = this.cambio, o = c?.da; if (!o) return; if (o.parent !== tu.gruppo) tu.gruppo.add(o)
    if (tu.zaino?.visible) { const Z = this.sopraZaino(o.userData, petto, assS, su, fronte, liscio(.31, .57, c.t)), u = liscio(c.mano ? 0 : .08, .35, c.t) /* appesa alla schiena aspetta la mano */, giro = Math.sin(Math.PI * u) * Math.min(1, c.p.distanceTo(Z.p) / .5) /* già lì sopra: scende e basta */; o.quaternion.copy(c.q).slerp(Z.q, u); o.position.copy(c.p).lerp(Z.p, u).addScaledVector(assS, .3 * giro).addScaledVector(su, .1 * giro); o.scale.setScalar(c.s + (Z.s - c.s) * u); if (c.t > .57) { o.removeFromParent(); o.visible = false; o.scale.setScalar(1); c.da = null } return }
    const u = liscio(0, .28, c.t); this.nelloZaino(o, qS, pS, fronte, liscio(.2, .42, c.t)); o.position.lerp(c.p, 1 - u); o.quaternion.slerp(c.q, 1 - u); if (c.t > .42) { o.removeFromParent(); o.visible = false; o.scale.setScalar(1); c.da = null }
  }
  /** L'arma dritta sopra l'apertura dello zaino (e = 0) e poi giù fino in fondo (e = 1). Una lunga si accorcia solo quando è già quasi tutta dentro la stoffa: fuori non si vede. */
  sopraZaino(U, petto, assS, su, fronte, e) {
    const c = U.calcio?.z ?? .09, b = -(U.bocca?.z ?? -.3), s = 1 - (1 - Math.min(1, .5 / (b + c))) * liscio(.45, 1, e), giu = liscio(0, .62, e), fondo = Math.max(.21, .44 - c) * (1 - giu) - .37 * giu /* corta: si alza di più, se no la mano finirebbe dietro la nuca */, a = V().copy(su).addScaledVector(assS, .1).addScaledVector(fronte, -.06).normalize(), z = a.clone().negate(), y = assS.clone().negate().addScaledVector(z, assS.dot(z)).normalize(), x = V().crossVectors(y, z)
    return { s, p: petto.clone().addScaledVector(fronte, -.31 + .09 * (1 - giu)).addScaledVector(assS, .06 * (1 - giu)).addScaledVector(su, fondo).addScaledVector(a, c * s), q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)) }
  }
  /** w: 0 appesa alla schiena, 1 giù nello zaino (dentro la stoffa si accorcia, e nessuno la vede). */
  nelloZaino(o, qS, pS, fronte, w) { o.quaternion.copy(qS); o.position.copy(pS).addScaledVector(V(0, 0, 1).applyQuaternion(qS), .24 * w).addScaledVector(fronte, .17 * w); o.scale.setScalar(1 - .55 * w)
  }

  /** Un passo: comandi → mira → colpi. `scena` è la Scena di main. */
  passo(S, dt, scena, carabinieri) {
    this.t += dt; this.dt = dt; this.scenaOra = scena; if (this.via_ && this.t - (this.ripresa ?? 0) > .12) { this.occ = 0; this.senzaTesta(false) } const d = S.d; this.basso = this.M.pedone?.postura ?? null; this.fermezza = this.basso?.fermezza ?? 1; if (this.basso && !d.piedi) this.basso.passo(dt)
     if (this.lasciaCorpo && (this.lasciaCorpo.w -= dt / .42) <= 0) this.lasciaCorpo = null; this.attesa -= dt; this.voglia = Math.max(0, this.voglia - dt); this.trattieni = Math.max(0, (this.trattieni ?? 0) - dt); if (this.lascia && this.voglia <= 0 && this.trattieni <= 0.45) { this.lascia = false; this.dx = this.dy = 0 } this.effetti(dt)
    const A = this.arma && ARMI[this.arma.id]; this.difretta = !!S.R?.extra?.inGiro?.svelto?.()
    this.inTavola = d.attrezzo === 'tavola' && !d.piedi
    const nuova = this.cambio && this.gruppo && !this.cambio.vista && !(this.cambio.vista = !!this.gruppo.userData.pezzi && disegnabile(this.gruppo)) && (this.cambio.aspetta = (this.cambio.aspetta ?? 0) + dt) < 5 // appena presa: finché la scheda grafica non sa disegnarla tutta resta nello zaino, e le mani non lavorano sul vuoto
    const puo = A && !d.caduta && !d.trick && !this.bloccate && !nuova && !(this.cambio?.t < .62), mira = puo && this.miraOra
    this.k = limita(this.k + (mira ? dt / (this.svelta ? 0.24 : 0.4) : -dt / (this.svelta ? 0.32 : 0.5)), 0, 1); this.kk = liscio(0, 1, this.k)
    this.kt = limita((this.kt ?? 0) + (puo && d.piedi && this.uso === 'arma' && this.basso?.steso > .45 && !(this.cambio && this.cambio.t < 1.2) ? dt / .5 : -dt / .45), 0, 1) // sdraiati l'arma si tiene in mano anche senza mirare: sulla gobba dello zaino stava a sessanta centimetri da terra e pareva sospesa
    this.rinculoV += (-260 * this.rinculo - 23 * this.rinculoV) * dt; this.rinculo += this.rinculoV * dt; this.scuote(d, dt); this.riprende(dt, A?.raffica && this.attesa > -.1)
    this.fiato = limita(this.fiato + (mira ? -dt / 7 : dt / 5), 0, 1) // il rallentatore è una riserva: finita quella si mira a tempo pieno
    const f = this.svelta && this.k > 0.3 ? 1 - Math.exp(-dt * 45) : Math.min(1, dt * 11); this.sx += ((mira ? this.dx * 0.98 : 0) - this.sx) * f; this.sy += ((mira ? Math.max(this.dy * 0.44, this.basso?.steso > .5 ? -.13 : -1) /* da sdraiati la canna non scende nella neve */ : 0) - this.sy) * f
    this.tirato = Math.max(0, (this.tirato ?? 0) - dt); this.caldo = Math.max(0, (this.caldo ?? 0) - dt * 2.4); if (this.resto) this.resto.t += dt; if (this.cambio && !nuova) { this.cambio.t += dt * this.cambio.v; if (this.cambio.t > 1.4 && !(this.cambio.fuori && this.kr > 0 && !this.ric)) this.cambio = null }
    for (let n = Math.ceil(dt / .008), h = dt / n; n--;) { this.spintaV += (-95 * this.spinta - 13 * this.spintaV) * h; this.spinta += this.spintaV * h }
    this.kr = limita(this.kr + (this.ric || (this.cambio?.t > .62 && this.cambio.t < 1.2 && puo && !mira && this.uso === 'arma') ? dt / (this.cambio && !this.ric ? .5 : .3) * (this.cambio?.v ?? 1) : -dt / (this.cambio?.fuori ? .66 / this.cambio.v : .28) /* dopo un cambio si riaggancia con calma: in un quarto di secondo volava a venti metri al secondo */), 0, 1)
    if (this.volano.length) this.vola(S, dt, scena, carabinieri)
    if (!this.gruppo) return
    if (this.arma.id === 'vernice') vernicia(this.gruppo, { pieno: this.ric && this.maneggio.K?.tiene.length > 1 && this.maneggio.t >= this.maneggio.K.tiene[1].da ? 1 : caricati(this.arma) / A.dentro /* quello nuovo arriva pieno */, dt })
    this.maneggia(dt, d, puo); if (!this.gruppo) return
    { const K = this.maneggio.S && this.maneggio.K.pezzi.pompa; this.pompata += ((K ? quanto(K, this.maneggio.t) : 0) - this.pompata) * (1 - Math.exp(-dt * 26)); this.getta = limita(this.getta + (this.spruzzo ? dt / .16 : -dt / .3), 0, 1) }
    if (puo && !this.ric && !this.maneggio.S && this.uso === 'arma' && this.arma.colpi > 0) { // vuota: subito. A metà: appena la abbassi, prima di rimetterla in spalla
      const n = mancano(this.arma), vuota = caricati(this.arma) === 0; this.calma = vuota || (!mira && n >= A.dentro / 2 && this.eraMira) ? (this.calma ?? 0) + dt : 0; if (!mira && this.k === 0) this.eraMira = false; if (mira) this.eraMira = true
      if (n > 0 && this.calma > (vuota ? .32 : .12) && this.attesa <= .1) this.carica()
    }
    // la direzione: rotta + scostamento, e in verticale segue il pendio davanti (altrimenti in discesa si mira sempre in cielo)
    const y0 = d.y ?? this.M.altezza(d.x, d.z), libera = this.punta.gira(this, d, dt, mira), yaw = d.rotta + this.sx, fx = Math.sin(yaw), fz = -Math.cos(yaw), lungo = 26, pend = Math.atan2(this.M.altezza(d.x + fx * lungo, d.z + fz * lungo) - y0, lungo) * 0.92; this.pend = (this.pend ?? pend) + (pend - (this.pend ?? pend)) * Math.min(1, dt * 4)
    if (libera) this.punta.alza(this, d, dt, mira, f)
    const alza = this.pend + this.sy, v = this.dir.set(fx * Math.cos(alza), Math.sin(alza), fz * Math.cos(alza)), o = this.occhio ??= V(), B = this.basso?.occhio ?? [1.42, .3]; o.set(d.x + fx * B[1], y0 + B[0], d.z + fz * B[1]); if (B[0] < 1) o.y = Math.max(o.y, this.M.altezza(o.x, o.z) + .2)
    let da = o, verso = v // il colpo: dalla linea del mirino, così prende quello che ci sta sotto; la canna e la traccia vanno allo stesso punto
    if (this.k > 0.02) {
      this.bersagli(S, carabinieri); if (libera) this.punta.converge(this, d, y0, o, v, A?.lontano ?? 100); if (A.ottica || (A.lente && this.vista && (this.ko || Math.abs(d.v ?? 0) < 1))) this.scruta(S, dt, scena, o, v, A, puo && mira); else { if (this.ko) this.dentroOttica(0); this.aiuta(o, v, S, dt, libera)
      this.respiro = libera ? 0 /* il colpo va dove sta il mirino, e il mirino sta fermo */ : 0.0035 * this.fermezza * (1 + limita(d.v / 14, 0, 1.6)) * (1 - 0.7 * (this.aiutoK ?? 0)) /* a 70 metri il respiro intero sposta di 25 cm: mirando giusto si mancava */; v.x += fz * Math.sin(this.t * 1.7) * this.respiro; v.y += Math.sin(this.t * 2.3 + 1) * this.respiro; v.z -= fx * Math.sin(this.t * 1.7) * this.respiro; v.normalize() }
      if (libera && !A.ottica && this.ko <= .5) { da = this.punta.da; verso = this.punta.verso }
      if ((this.pari = !this.pari) || !this.mirato) { this.mirato = this.raggio(da, verso, A?.lontano ?? 100, false); if (da !== o && this.punta.vietato) this.mirato.fermo = true }
    } else { this.mirato = null; if (this.ko) this.dentroOttica(0) }
    // nello spazio dello sciatore (l'inclinazione è quella del quadro prima)
    const inv = (this.inv ??= new THREE.Quaternion()).copy(scena.tu.gruppo.quaternion).invert(), l = this.versoLocale.copy(v).applyQuaternion(inv), su = V(0, 1, 0).applyQuaternion(inv), z = l.clone().negate(), x = V().crossVectors(su, z).normalize()
    this.qLocale = this.q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, V().crossVectors(z, x), z)); { const g = this.getta, s = this.t * 41, su = this.rinculo * .2 + this.sale * .2 + this.secca * .05 - .07 * this.pompata * (this.ric ? 0 : 1) + g * (.012 * Math.sin(s) + .008 * Math.sin(s * 1.73)); if (this.pompata && !this.ric) this.q.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), .16 * this.pompata)); if (su) this.q.multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), su)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -this.sale * this.piega * .1)) } // la canna si alza facendo perno sul polso, e tira un po' di lato
    const m = this.mirino, q = this.mirato, tutto = A?.cadenza ?? 1; m.visible = !!q && this.k > 0.01 && (!(this.ko > .3) || !!q.fermo)
    if (m.visible) { if (!libera) m.position.set(q.x, q.y, q.z).lerp(o, 0.02); else if (q.tipo) m.position.copy(da).addScaledVector(verso, q.t * .98); else m.position.copy(this.punta.dove); const vivo = q.tipo && !['neve', 'albero', 'muro'].includes(q.tipo); m.metti({ k: liscio(0.45, 0.9, this.k), apre: (A?.pallini > 1 ? 0.26 : A?.ottica ? 0.10 + 5 * this.larga : 0.10) + 0.10 * limita(d.v / 16, 0, 1) + 0.34 * Math.max(0, this.rinculo) + 0.30 * (1 - this.kk) - 0.04 * (this.aiutoK ?? 0), carica: this.ric ? limita(this.maneggio.t / this.ric.S.durata, 0, .999) : this.colpoN && this.attesa > 0 ? limita(1 - this.attesa / tutto, 0, 0.999) : 1, modo: q.fermo ? 2 : A?.pallini > 1 ? 1 : 0, chi: q.fermo ? 'vietato' : vivo ? 'nemico' : 'libero' }, dt) }
    if (A.getto) return this.spruzza(S, dt, scena, o, v, A, puo)
    if (puo && !this.ric && !this.maneggio.S && caricati(this.arma) > 0 && this.voglia > 0 && this.k > 0.86 && this.kr < .15 && this.attesa <= 0) { this.voglia = this.grilletto && (A.palle || A.raffica) ? 0.4 : 0; this.trattieni = 0.8; if (!this.mirato?.fermo && !(A.veloce && this.sullaStrada(o, v, A))) A.palle ? this.spara(S, scena, o, v, A) : this.spara(S, scena, da, verso, A) }
  }
  /** Dietro l'ottica: ci si entra solo quasi fermi, il fiato muove il reticolo, dopo il colpo si esce per tirare l'otturatore. Sugli sci in corsa si tira dalla spalla, e largo. */
  scruta(S, dt, scena, o, v, A, mira) {
    const d = S.d, m = this.maneggio, va = Math.abs(d.v ?? 0), fermo = va < (this.ko ? 1.6 : 1) && !d.aria, dentro = mira && fermo && this.k > .97 && !this.ric && !(m.S?.ciclo && m.t > .5) && !(this.kr > .1), era = this.ko, F = this.respiri
    this.troppo = mira && !fermo && !!A.ottica; this.ko = limita(this.ko + (dentro ? dt / .34 : -dt / .24), 0, 1); this.larga = this.ko > .5 ? 0 : .012 + .05 * limita(va / 12, 0, 1)
    const O = F.passo(dt, !!this.vuoleFiato && this.ko > .5, this.fermezza ?? 1), f = Math.hypot(v.x, v.z) || 1, k = this.ko > .5 ? 1 : 2.2; (this.dritta ??= V()).copy(v); this.aiutoK = 0
    { const x = v.x, z = v.z; v.x -= z / f * O.x * k; v.z += x / f * O.x * k; v.y += O.y * k; v.normalize() }
    if (this.ko > .5) { if (F.trattiene) this.suoni?.trattieni?.(Math.max(.01, 1 - F.aria)); else { if (this.tratteneva) this.suoni?.trattieni?.(0); if (F.cambia) this.suoni?.respira?.(F.dentro, .3 + .7 * F.stanco) } this.tratteneva = F.trattiene } else if (this.tratteneva) { this.tratteneva = false; this.suoni?.trattieni?.(0) }
    const c = scena.c, largo = c?.aspect ?? 1.7, stretto = (this.campoOttica = (A.lente ?? 7.5) * (largo < 1 ? 1.7 : 1)) /* chi mira con gli occhi suoi guarda anche dentro il cannocchiale da caccia */; this.base = (scena.verticale ? 60 : 46) + (scena.campo ?? 0) + Math.max(0, va - 7) * .85
    if (c && (era > .5) !== (this.ko > .5)) { c.fov = this.ko > .5 ? stretto : this.base - A.zoom; c.updateProjectionMatrix() } // il salto si fa mentre è tutto nero
    if (this.ko > .5 && this.mirato) this.ottica?.leggi(this.mirato.tipo ? this.mirato.t : null)
    const sole = this.M.sole, s = sole?.target && (this.vs ??= V()).copy(sole.position).sub(sole.target.position).normalize(), contro = s ? s.dot(v) : 0
    this.ottica?.metti({ k: this.ko, fov: stretto, lato: largo, alto: globalThis.innerHeight ?? 1080, scarto: O, veloce: A.veloce ?? 1e5, aria: F.aria, tieni: Math.max(F.k, F.aria < .97 ? .8 : 0), sole: [0, .5, liscio(.80, .99, contro) * .8] })
    if (contro > .15 && this.k > .9 && (this.brilla = (this.brilla ?? .6) - dt) < 0) { // il sole nella lente: da lontano si vede chi sta mirando
      this.brilla = caso(1.6, 3.4); const U = this.gruppo.userData, p = this.gruppo.localToWorld(V(0, U.occhio?.y ?? .108, -.24)); this.spari?.lancia(SCINTILLA, p.x, p.y, p.z, .001, 0, 0, .03, .22, [1, .95, .85], 1, {}); vivo.manda('riflesso', { x: d.x, z: d.z, dx: v.x, dz: v.z, da: 'tu' }) }
  }
  dentroOttica(k) { this.ko = k; this.troppo = false; if (this.ottica) this.ottica.visible = k > .01; if (!k && this.tratteneva) { this.tratteneva = false; this.suoni?.trattieni?.(0) } }
  /** I bambini, la scuola e i maestri sulla strada vera del colpo, che scende: si guarda tutta prima di sparare. */
  sullaStrada(o, v, A) { return vietata(o, this.alza(v, A), A.veloce, A.lontano, (p, w, l) => this.raggio(p, w, l, false)) }
  alza(v, A) { const w = V().copy(v), f = Math.hypot(v.x, v.z) || 1, a = alzo(A.veloce); w.y += a * f; w.x -= v.x / f * v.y * a; w.z -= v.z / f * v.y * a; return w.normalize() }
  /** I colpi lontani ci mettono il loro tempo e scendono: a ogni quadro fanno un pezzo di strada, e a ogni pezzo si riguarda chi c'è. */
  vola(S, dt, scena, carabinieri) {
    if (this.k <= .02) this.bersagli(S, carabinieri)
    for (let i = this.volano.length; i--;) { const q = this.volano[i], c = q.volo.avanza(dt, (p, w, l) => { this.M.persone?.sfuse?.trafigge?.(p, w, l); return this.raggio(p, w, l, true) }); if (!c) continue; this.volano.splice(i, 1); if (c.fine) continue
      const w = V(q.volo.w.x, q.volo.w.y, q.volo.w.z); this.arriva(S, scena, q.volo.da, w, q.A, 0, null, c); this.chiudi(S, scena, q.A, w); this.suoni?.suona?.(['suono', 'segno', c.tipo === 'albero' ? 'legno' : c.tipo === 'muro' ? 'legno' : 'neve'], .85, { d: c.fatti, vicino: 60 }); if (c.fatti > 60) vivo.manda('paura', { x: c.x, z: c.z, r: 40, perche: 'sparo' }) }
  }
  /** Il grilletto tenuto premuto della vernice: a ogni quadro dice bocca, direzione e quanto ne esce; null quando si lascia. La vernice la fa src/vernice.js. */
  spruzza(S, dt, scena, o, v, A, puo) {
    const a = this.arma, esce = puo && !this.ric && caricati(a) > 0 && (this.grilletto || this.voglia > .9) && this.k > .86 && this.kr < .15 && !this.mirato?.fermo
    if (!esce) { if (this.spruzzo) { this.spruzzo = null; this.getto?.(null); this.mostra?.() } return }
    const U = this.gruppo.userData, b = this.bocca.copy(U.bocca ?? V(0, .05, -.4)); this.gruppo.localToWorld(b); this.trattieni = .8; this.tirato = .1; this.rinculoV += dt * 22 /* il getto spinge sempre uguale: si vede l'arma premuta contro il fianco */
    this.goccia = (this.goccia ?? 0) + dt * 30; const n = Math.min(Math.floor(this.goccia), caricati(a)); this.goccia -= n; a.dentro = caricati(a) - n; a.colpi -= n; if (n && !(a.colpi % 10)) this.mostra?.()
    const q = this.spruzzo ??= { bocca: V(), dir: V() }; q.bocca.copy(b); q.dir.copy(v); q.dt = dt; q.quanta = n; q.lontano = A.lontano; q.vx = Math.sin(S.d.rotta) * S.d.v; q.vz = -Math.cos(S.d.rotta) * S.d.v; this.getto?.(q); if (a.colpi <= 0) { this.getto?.(null); this.spruzzo = null; this.scarica = 1.1 }
  }
  /** Aiuto gentile: entro pochi gradi la canna scivola verso chi stai mirando; mai verso un bambino. */
  aiuta(o, v, S, dt, libera = false) { // mira libera: nessuno sposta la canna, il bersaglio sotto il mirino rallenta soltanto le levette (comandi.js)
    let meglio = null, voto = libera ? 0.075 : 0.17; const prova = (x, y, z, tipo) => { const ax = x - o.x, ay = y - o.y, az = z - o.z, l = Math.hypot(ax, ay, az); if (l < 2.5 || l > 150) return; const c = (ax * v.x + az * v.z) / Math.hypot(ax, az) / Math.hypot(v.x, v.z), fianco = Math.acos(limita(c, -1, 1)), alto = Math.abs(Math.asin(ay / l) - Math.asin(v.y)); if (c < 0.9 || alto > 0.3) return; const q = Math.hypot(fianco, alto * 0.45) + (tipo === 'pupazzo' || tipo === 'cubo' ? 0.045 : 0); if (q < voto) { voto = q; meglio = [ax / l, ay / l, az / l] } }
    for (const q of this.L) if (!q.vietato) prova(q.x, q.y + q.alto * 0.62, q.z, q.tipo)
    for (const q of bestie(this.M, o.x, o.z, 120)) prova(q.x, q.petto, q.z, 'animale')
    this.lista ??= []; this.lista.length = 0; for (const q of this.M.persone?.vicine?.(o.x, o.z, 90, this.lista) ?? []) if (!protetto(q)) prova(q.x, q.y + q.alto * 0.62, q.z, 'festa')
    const w = !meglio ? 0 : libera ? 1 - liscio(0.02, 0.075, voto) : 0.94 * (1 - liscio(0.075, 0.17, voto)); this.aiutoK = (this.aiutoK ?? 0) + (w - (this.aiutoK ?? 0)) * Math.min(1, dt * 12); if (meglio) this.versoAiuto = meglio
    if (!libera && this.aiutoK > 0.01 && this.versoAiuto && meglio) { v.x += (meglio[0] - v.x) * this.aiutoK; v.y += (meglio[1] - v.y) * this.aiutoK; v.z += (meglio[2] - v.z) * this.aiutoK; v.normalize() }
  }

  /** Un colpo parte: la spinta va nell'arma e nella spalla. Con le raffiche ogni colpo dà una botta secca, e quello che spalla e polsi non riprendono in tempo si somma: la canna sale. */
  calcia(A) {
    this.rinculoV += 15 * A.calcio; this.spintaV += 5.5 * A.calcio; if (!A.raffica) return
    if (this.sale < .06) this.raffica = { forza: caso(.8, 1.25), gira: caso(-1, 1), piega: caso(-.6, 1), lato: Math.random() < .3 ? -1 : 1 } // ogni raffica ha il suo carattere: quanto spinge, da che parte porta le spalle
    const f = (.82 + .36 * Math.abs(Math.sin((this.colpoN ?? 0) * 2.4))) * (this.raffica?.forza ?? 1) * caso(.85, 1.15); this.bottoV = (this.bottoV ?? 0) + 34 * f; this.seccaV += 96 * f; { const era = this.scarto ?? 0; this.scarto = limita(-era * .35 + caso(-1, 1), -1, 1) } /* nessun colpo spinge come quello di prima */ this.sale += .17 * (1 - this.sale); this.piega += ((Math.sin((this.colpoN ?? 0) * .7) * .5 + .3) * (this.raffica?.lato ?? 1) - this.piega) * .3; this.spintaV += 1.3 * f
  }
  /** Fra un colpo e l'altro: la botta secca torna in un attimo, la canna salita la riportano giù i polsi quando si lascia il grilletto. */
  riprende(dt, tiene) {
    if (this.botto || this.bottoV) { for (let n = Math.ceil(dt / .004), h = dt / n; n--;) { this.bottoV += (-900 * this.botto - 34 * this.bottoV) * h; this.botto += this.bottoV * h } if (Math.abs(this.botto) + Math.abs(this.bottoV) * .03 < .004) this.botto = this.bottoV = 0 } // spalla, busto e testa: arrivano un attimo dopo l'arma
    if (!this.sale && !this.secca && !this.seccaV) return
    for (let n = Math.ceil(dt / .004), h = dt / n; n--;) { this.seccaV += (-2300 * this.secca - 70 * this.seccaV) * h; this.secca += this.seccaV * h }
    this.sale *= Math.exp(-dt * (tiene ? .9 : 5.5)); if (this.sale < .002 && Math.abs(this.secca) + Math.abs(this.seccaV) < .01) this.sale = this.secca = this.seccaV = this.piega = 0
  }
  /** La botta alla camera: su e indietro di scatto, un filo di lato, poi torna. La legge scena.js (scuoti), dopo che l'inquadratura si è fermata. */
  scuote(d, dt) {
    const B = this.botta ??= { su: 0, gira: 0, dietro: 0, vs: 0, vg: 0, vd: 0 }; if (!B.vs && !B.su && !B.dietro) { d.botta = null; return }
    for (let n = Math.ceil(dt / 0.008), h = dt / n; n--;) { B.vs += (-420 * B.su - 27 * B.vs) * h; B.su += B.vs * h; B.vg += (-520 * B.gira - 20 * B.vg) * h; B.gira += B.vg * h; B.vd += (-300 * B.dietro - 25 * B.vd) * h; B.dietro += B.vd * h }
    if (Math.abs(B.su) + Math.abs(B.gira) + Math.abs(B.dietro) < 2e-4 && Math.abs(B.vs) + Math.abs(B.vd) < 4e-3) B.su = B.gira = B.dietro = B.vs = B.vg = B.vd = 0; d.botta = B
  }
  /** Quello che si vede alla bocca: vampa, faville, fumo caldo, il chiarore sulla neve. */
  fiammata(bocca, v, vx, vz, A) {
    const K = this.spari; this.vampa.userData.accendi((A.fiamma ?? 0.40 + 0.2 * A.calcio) * (A.raffica ? caso(.62, 1.3) : caso(0.88, 1.14)), A.raffica ? caso(.45, 1.05) : 1); this.fuma = 0.5 + 0.75 * A.fumo; if (!K) return
    const M = this.M, e = 0.5, y = M.altezza(bocca.x, bocca.z), x = bocca.x + v.x * 0.5, z = bocca.z + v.z * 0.5, c = 0.55 + 0.45 * A.calcio
    K.lancia(CHIARORE, x, M.altezza(x, z), z, (M.altezza(x + e, z) - M.altezza(x - e, z)) / (2 * e), 0, (M.altezza(x, z + e) - M.altezza(x, z - e)) / (2 * e), 2.6 * c, 0.085, [1, 0.66, 0.30], limita(1.5 - (bocca.y - y) * 0.4, 0.1, 1) * c)
    for (let k = K.quanti(12 * A.fumo); k--;) { const s = caso(4, 17); K.lancia(SCINTILLA, bocca.x, bocca.y, bocca.z, v.x * s + vx + caso(-1, 1) * s * 0.16, v.y * s + caso(-1, 1) * s * 0.16, v.z * s + vz + caso(-1, 1) * s * 0.16, caso(0.0013, 0.003), caso(0.05, 0.22), [1, 0.66, 0.32], 0.85, { attrito: 6, peso: 6 }) }
    for (let k = K.quanti(9 * A.fumo + 3); k--;) { const s = caso(1.5, 11), l = 0.12; K.lancia(NEBBIA, bocca.x + v.x * 0.12, bocca.y + v.y * 0.12, bocca.z + v.z * 0.12, v.x * s + vx * 0.9 + caso(-1, 1) * s * l, v.y * s + caso(-0.2, 0.6), v.z * s + vz * 0.9 + caso(-1, 1) * s * l, caso(0.05, 0.085) * (0.8 + 0.3 * A.fumo), caso(0.45, 1.25), FUMO, 0.5, { attrito: 5, cresce: 4.2, peso: -0.35 }) }
  }
  /** Il punto vero su un muro: { x, y, z, n, m } — la superficie dell'edificio che il colpo incontra, non il passo a tentoni del raggio. */
  sulMuro(o, w, q) {
    const B = this.M.brecce; if (!B?.vicini) return null; let meglio = null, voto = 1.7
    for (const E of B.vicini(q.x, q.z, 1.5)) {
      const O = o.clone().applyMatrix4(E.inv), D = w.clone().transformDirection(E.inv), c = V(q.x, q.y, q.z).applyMatrix4(E.inv)
      for (const s of B.superfici(E, c, 1.7, D)) { const g = s.n.dot(D), t = (s.piano - s.n.dot(O)) / g, l = Math.abs(t - q.t); if (l > voto || t < 0) continue; const p = O.clone().addScaledVector(D, t); if (p.distanceTo(s.p) > 1.3) continue; voto = l; meglio = { p: p.applyMatrix4(E.R.matrixWorld), n: s.n.clone().transformDirection(E.R.matrixWorld), m: MATERIE[s.strato], vetro: s.strato === 'vetro' } }
    }
    return meglio && { x: meglio.p.x, y: meglio.p.y, z: meglio.p.z, n: meglio.n, m: meglio.m, vetro: meglio.vetro }
  }
  /** Schegge, polvere e foro dove il colpo batte su qualcosa di duro. k: 1 una palla, meno un pallino. */
  sbrecca(p, n, w, m, k, foro = true) {
    const K = this.spari; if (!K || !m) return; const lancia = (tipo, da, a, largo, su, dim, dura, c, op, o) => { const s = caso(da, a); K.lancia(tipo, p.x + n.x * 0.02, p.y + n.y * 0.02, p.z + n.z * 0.02, n.x * s - w.x * s * 0.25 + caso(-largo, largo), n.y * s + su + caso(-largo, largo), n.z * s - w.z * s * 0.25 + caso(-largo, largo), dim, dura, c, op, o) }, P = m.polvere ?? 0.8
    if (foro && m.foro) K.lancia(FORO, p.x, p.y, p.z, n.x, n.y, n.z, m.foro * (0.55 + 0.45 * k) * 1.9, 90, m.c, 1)
    for (let i = K.quanti(2 * k); i--;) lancia(LAMINA, 1, 1, 0.3, 0.1, 0.13 * P * (0.6 + 0.4 * k), caso(0.22, 0.34), m.c, 0.75, { lungo: caso(0.4, 0.8) * (0.5 + 0.5 * k), peso: 3 })
    for (let i = K.quanti(5 * k * P); i--;) lancia(NEBBIA, 0.4, 3.4, 0.5, 0.1, caso(0.05, 0.09) * P, caso(0.5, 1.3), m.c.map((q) => q * 0.5 + 0.42), 0.5, { attrito: 4, cresce: 3.6, peso: 0.3 })
    for (let i = K.quanti(13 * k); i--;) lancia(SCHEGGIA, 1.5, 6.5, 1.3, caso(0, 1.5), caso(0.005, m === LEGNO ? 0.026 : 0.014), caso(0.6, 1.3), m.c, 1, { peso: 9.81, attrito: 0.5, cresce: m.fine, lungo: caso(6, 20) })
    for (let i = K.quanti((m.faville ?? (P > 1 ? 3 : 0)) * k); i--;) lancia(SCINTILLA, 4, 15, 3, 0.5, caso(0.0025, 0.005), caso(0.12, 0.4), [1, 0.66, 0.26], 1, { peso: 9.81, attrito: 1.5 })
  }
  /** Un colpo nella neve: il getto che sale e ricade, la farina, qualche zolla e il buco che resta. */
  inNeve(q, w, scena, k) {
    const K = this.spari, sp = scena.fxAp.sp, fx = scena.fxAp; for (let j = 0; j < 4 + 14 * k; j++) sp.lancia(q.x, q.y + 0.03, q.z, caso(-1, 1) * 1.5 - w.x * 1.5, caso(1.5, 5.8) * (0.6 + 0.4 * k), caso(-1, 1) * 1.5 - w.z * 1.5, j % 4 ? caso(0.018, 0.045) : caso(0.12, 0.3), j % 4 ? GRANELLO : NUVOLA, q.y - 0.05)
    if (k > 0.6) { for (let j = 0; j < 4; j++) fx.zolle?.lancia(q.x, q.y + 0.05, q.z, caso(-1.6, 1.6) - w.x, caso(1.6, 3.6), caso(-1.6, 1.6) - w.z, caso(0.018, 0.045)); const l = Math.hypot(w.x, w.z) || 1, I = fx.impronta; if (I) { I.premi(q.x - w.x / l * 0.05, q.y + 0.03, q.z - w.z / l * 0.05, q.x + w.x / l * 0.09, q.y - 0.015, q.z + w.z / l * 0.09, 0.065, 0.02, 0.13); I.aggiorna() } }
    if (!K) return; const c = FARINA
    for (let j = K.quanti(4 * k); j--;) K.lancia(LAMINA, q.x, q.y - 0.02, q.z, -w.x * 0.45 + caso(-0.34, 0.34), 1, -w.z * 0.45 + caso(-0.34, 0.34), caso(0.15, 0.26) * (0.6 + 0.4 * k), caso(0.38, 0.6), c, 0.95, { lungo: caso(0.7, 1.45) * (0.45 + 0.55 * k), peso: caso(5, 9) })
    for (let j = K.quanti(5 * k); j--;) K.lancia(NEBBIA, q.x, q.y + 0.06, q.z, caso(-0.8, 0.8) - w.x, caso(0.5, 3), caso(-0.8, 0.8) - w.z, caso(0.09, 0.15) * (0.6 + 0.4 * k), caso(0.7, 1.5), c, 0.55, { attrito: 3.2, cresce: 3.4, peso: 0.8 })
  }

  spara(S, scena, o, v, A) {
    const id = this.arma.id, sp = scena.fxAp.sp, d = S.d, U = this.gruppo.userData, bocca = this.bocca.copy(U.bocca ?? V(0, 0.05, -0.8)); if (U.doppia) bocca.x += (this.arma.canna ? 1 : -1) * U.doppia; this.gruppo.localToWorld(bocca)
    this.arma.dentro = caricati(this.arma) - 1; this.arma.colpi--; this.arma.canna = (this.arma.canna + 1) % (A.canne ?? 1); this.attesa = A.cadenza; this.tirato = .13; this.caldo = Math.min(1, this.caldo + (A.raffica ? .16 : 0));
    const C = ciclo(id); if (C) this.maneggio.parte(C, id, this.gruppo); this.colpoN = (this.colpoN ?? 0) + 1
    this.calcia(A); { const B = this.botta; B.vs += 0.62 * A.calcio; B.vd += 1.9 * A.calcio; B.vg += caso(0.16, 0.34) * A.calcio * (Math.random() < 0.5 ? -1 : 1) } d.scossa = Math.min(1, (d.scossa ?? 0) + 0.32 * A.calcio); d.v *= 1 - 0.02 * A.calcio
    const vx = Math.sin(d.rotta) * d.v, vz = -Math.cos(d.rotta) * d.v
    if (A.palle) {
      this.suoni.neve(); const q = this.mirato, l = Math.min(60, q?.t ?? 30), vel = 34, t = l / vel; this.palla?.({ x: bocca.x, y: bocca.y, z: bocca.z, vx: v.x * vel + vx * 0.3, vy: v.y * vel + 4.9 * t, vz: v.z * vel + vz * 0.3 })
      for (let k = 0; k < 16; k++) sp.lancia(bocca.x, bocca.y, bocca.z, v.x * caso(3, 11) + vx + caso(-1, 1), v.y * 6 + caso(-0.6, 1.2), v.z * caso(3, 11) + vz + caso(-1, 1), k % 3 ? caso(0.03, 0.06) : caso(0.14, 0.3), k % 3 ? GRANELLO : NUVOLA, bocca.y - 3)
    } else {
      this.suoni.sparo(id)
      this.gruppo.add(this.vampa); this.vampa.position.copy(U.bocca ?? V(0, 0.056, -0.75)); if (U.doppia) this.vampa.position.x = this.gruppo.worldToLocal(bocca.clone()).x; this.vampa.visible = true; this.fiammata(bocca, v, vx, vz, A)
      if (A.bossolo && !A.canne && !C) this.espelli(U, v, vx, vz) // chi ha la leva o la pompa lo butta quando la tira, la doppietta quando si apre
      for (let i = 0; i < A.pallini; i++) { const w = A.veloce ? this.alza(v, A) : v.clone(); if (A.sparso) { const a = Math.random() * 6.283, r = (A.sparso * (this.punta.libera && A.pallini === 1 ? .22 + .5 * limita(d.v / 14, 0, 1) : 1) + (A.ottica ? this.larga ?? 0 : 0)) * (1 + 1.7 * (A.raffica ? this.caldo : 0)) * Math.sqrt(Math.random()), x = V(-v.z, 0, v.x).normalize(), y = V().crossVectors(x, v); w.addScaledVector(x, Math.cos(a) * r).addScaledVector(y, Math.sin(a) * r).normalize() } if (A.veloce) { this.volano.push({ volo: new Volo(o, w, A.veloce, A.lontano), A }); this.scia(bocca, w, Math.min(260, this.mirato?.t ?? 260), true) } else this.arriva(S, scena, o, w, A, i, bocca) }
      this.chiudi(S, scena, A, v)
    }
    vivo.manda('sparo', { x: bocca.x, y: bocca.y, z: bocca.z, dx: v.x, dy: v.y, dz: v.z, da: 'tu', calcio: A.calcio }); vivo.manda('paura', { x: d.x, z: d.z, r: A.palle ? 14 : id === 'biathlon' ? 55 : 85, perche: 'sparo' }); if (!A.palle) vivo.manda('reato', { tipo: 'sparo', x: d.x, z: d.z, gravita: 1 })
    this.scrollaRami(o, scena, A.palle ? 0 : 0.6 + 0.4 * A.calcio); if (this.arma && this.arma.colpi <= 0) this.scarica = 1.1; this.mostra?.()
  }
  /** Un pallino arriva: si segna chi è stato preso (con la doppietta più pallini fanno un colpo solo, più forte). */
  arriva(S, scena, o, w, A, i, bocca, volato = null) {
    const q = volato ?? this.raggio(o, w, A.lontano, i < 3); if (q.fermo) return; if (!volato) this.M.persone?.sfuse?.trafigge(o, w, q.t + 0.2); const sp = scena.fxAp.sp, K = this.spari, k = A.pallini > 1 ? 0.34 : 0.55 + 0.45 * A.calcio
    if (K && bocca) { // il tracciante corre dalla canna al bersaglio; la scia d'aria resta un attimo
      const X = q.x - bocca.x, Y = q.y - bocca.y, Z = q.z - bocca.z, l = Math.hypot(X, Y, Z); if (l > 1.5) { const uno = A.pallini === 1; K.lancia(TRACCIA, bocca.x, bocca.y, bocca.z, X, Y, Z, uno ? 0.0062 : 0.003, limita(l / 520, 0.045, 0.16), [1, 0.80, 0.52], uno ? 0.6 : 0.32, { lungo: Math.min(uno ? 6 : 2.5, l * 0.4) }); if (i === 0) K.lancia(VAPORE, bocca.x, bocca.y, bocca.z, X, Y, Z, uno ? 0.016 : 0.012, 0.5, [0.80, 0.84, 0.90], 0.42) }
    }
    if (['gente', 'festa', 'carabiniere', 'animale'].includes(q.tipo)) { const p = this.presi ??= new Map(), c = p.get(q.chi) ?? { ...q, t: q.fatti ?? q.t, n: 0, dir: w.clone(), quota: this.quota01 ?? 0.6 }; c.n++; p.set(q.chi, c); return }
    if (q.tipo === 'neve') this.inNeve(q, w, scena, k)
    else if (q.tipo === 'albero') { if (i < 2) this.suoni.legno(1 / (1 + q.t / 30)); this.scrolla(q.chi, scena, 1.4); const l = Math.hypot(w.x, w.z) || 1, n = { x: -w.x / l, y: 0, z: -w.z / l }; this.sbrecca({ x: q.x + n.x * 0.15, y: q.y, z: q.z + n.z * 0.15 }, n, w, LEGNO, k, false) }
    else if (q.tipo === 'muro') { const P = q.duro ?? (i < 4 ? this.sulMuro(o, w, q) : null), p = P ?? { x: q.x - w.x * 0.8, y: q.y, z: q.z - w.z * 0.8, n: { x: -w.x, y: 0, z: -w.z }, m: LEGNO }; this.M.nevicata?.scuoti?.(p.x, p.z, { base: p.y - 0.4, alto: 0.8, largo: 0.35, forza: 0.45 }); if (i < 2) { if (q.duro) this.suoni.segno('sasso', q.t); else this.suoni.legno(0.8 / (1 + q.t / 30)) } if (!P?.vetro) this.sbrecca(p, p.n, w, p.m ?? LEGNO, k, !!P) }
    else if (q.tipo === 'pupazzo' || q.tipo === 'cubo') this.rompi?.(q.tipo, q.chi, w)
  }
  /** La scia d'aria di un colpo veloce. */
  scia(b, w, l) { const K = this.spari; if (!K || !b) return; K.lancia(TRACCIA, b.x, b.y, b.z, w.x * l, w.y * l, w.z * l, .0075, limita(l / 850, .06, .3), [1, .80, .52], .5, { lungo: 9 }); K.lancia(VAPORE, b.x, b.y, b.z, w.x * l, w.y * l, w.z * l, .02, .8, [.80, .84, .90], .5) }
  chiudi(S, scena, A, v) { for (const [chi, c] of this.presi ?? []) this.preso?.(c.tipo, chi, { x: c.x, y: c.y, z: c.z, dir: c.dir, forza: A.forza * (A.pallini > 1 ? limita(0.45 + c.n * 0.16, 0.5, 1.5) : 1), parte: PARTI(c.quota), rosa: A.pallini > 1, quota: c.quota, dist: c.t }); if (this.presi?.size) { let forte = false; for (const [chi, c] of this.presi) forte ||= c.quota > 0.86 || chi.azione?.male === 2; this.segna(forte) } this.presi?.clear() }
  /** Preso: le tacche attorno al mirino (rosse se è grave) e il tempo che si ferma un istante. */
  segna(forte) { this.mirino?.preso(forte); this.preso01 = forte ? 2 : 1; this.fermo = forte ? 0.022 : 0.012 }

  /** La neve sui rami vicini cade quando passa lo schiocco. */
  scrollaRami(o, scena, forza) {
    if (!forza) return; const M = this.M, k0 = Math.floor((o.z - M.min[1]) / TASS) * 100 + Math.floor((o.x - M.min[0]) / TASS), f = M.foreste.get(k0), V0 = this.vicini; V0.length = 0; if (!f) return
    for (let i = 0; i < f.length; i += 5) { const l = Math.hypot(f[i] - o.x, f[i + 2] - o.z); if (l < 32) V0.push([l, f[i], f[i + 2], f[i + 3]]) }
    if (M.boschi?.carico) return void M.boschi.carico.scuoti(o.x, 0, o.z, 32, 420 * forza * forza, 7, null) // la neve vera sui rami: src/neve-rami.js
    V0.sort((a, b) => a[0] - b[0]); for (const [l, x, z, alto] of V0.slice(0, 7)) this.scrolla({ x, z, alto, attesa: l / 340 }, scena, forza * (1 - l / 45))
  }
  scrolla(q, scena, forza) { const s = this.M.boschi?.carico.trova(q.x, q.z); if (s) return void this.M.boschi.carico.colpo(s, 900 * forza * forza, 0, 0, 0); const sp = scena.fxAp.sp, y = this.M.altezza(q.x, q.z), h = Math.min(q.alto ?? 9, 15); for (let k = 0; k < 14 * forza; k++) { const u = caso(0.25, 0.85), a = Math.random() * 6.283, r = (1 - u) * h * 0.24 * caso(0.6, 1.1); sp.lancia(q.x + Math.cos(a) * r, y + h * u, q.z + Math.sin(a) * r, caso(-0.3, 0.3), caso(-0.9, 0), caso(-0.3, 0.3), k % 3 ? caso(0.03, 0.07) : caso(0.3, 0.75), k % 3 ? GRANELLO : NUVOLA, y) } }
  espelli(U, v, vx, vz) { const p = this.gruppo.localToWorld((U.espulsione ?? U.espelle ?? V(.02, .06, -.05)).clone()), x = V(-v.z, 0, v.x).normalize(); this.resti?.bossolo(this.arma.id, p, V(vx, caso(1.6, 2.4), vz).addScaledVector(x, caso(1.4, 2.4)).addScaledVector(v, -.5)) }
  effetti(dt) {
    if (!this.pronto) return
    this.vampa.userData.passo(dt); this.fermo = Math.max(0, (this.fermo ?? 0) - dt)
    this.mirino.passo(dt)
    if (this.fuma > 0 && this.gruppo && this.spari) { this.fuma -= dt; if ((this.sbuffa = (this.sbuffa ?? 0) - dt) < 0) { this.sbuffa = 0.055; const b = this.gruppo.localToWorld((this.bf ??= V()).copy(this.vampa.position)); this.spari.lancia(NEBBIA, b.x, b.y, b.z, caso(-0.12, 0.12), caso(0.25, 0.5), caso(-0.12, 0.12), 0.018, caso(0.9, 1.7), FUMO, 0.30 * Math.min(1, this.fuma + 0.25), { attrito: 1.2, cresce: 6, peso: -0.25 }) } } // il filo di fumo che resta alla canna
    this.resti.passo(dt)
    if (this.scarica && (this.scarica -= dt) <= 0) { this.scarica = 0; if (this.arma && this.arma.colpi <= 0) this.esaurita() } // scarica: la lasci cadere
  }
  /** Dove sta la camera sopra la spalla destra, guardando lungo v. */
  spalla(d, v, y0, P) {
    const l = Math.hypot(v.x, v.z) || 1, fx = v.x / l, fz = v.z / l
    const lato = limita(0.62 + 0.42 * innerWidth / innerHeight, 0.78, 1.25), px = d.x - fx * 2.5 - fz * lato, pz = d.z - fz * 2.5 + fx * lato, giu = this.basso ? .42 * this.basso.chino + .55 * this.basso.steso : 0, py = Math.max(y0 + 1.72 - giu - v.y * 2.3, this.M.altezza(px, pz) + 0.9 - .5 * Math.min(1, giu))
    return P.set(px, py, pz)
  }
  /** La camera sopra la spalla destra mentre miri. */
  regia(d, pos, mira) {
    this.ripresa = this.t; const k = this.kk ?? 0; { const o = this.occ ?? 0, h = Math.min(.05, this.dt ?? 1 / 60) / .16; this.occ = this.gruppo && this.vista && this.miraOra && !this.ric && k > .55 && !(ARMI[this.arma.id].lente && Math.abs(d.v ?? 0) > 1.6) ? Math.min(1, o + h) : Math.max(0, o - h) } this.senzaTesta(this.occ > .55 && this.ko <= .5 && !d.caduta); if (k < 0.01 || !this.gruppo) return
    if (this.ko > .5 && this.dritta) { // l'occhio passa davanti alla bocca, sulla stessa linea: niente canna davanti, e il corpo resta dietro
      const o = this.occhio, w = this.dritta, l = 1.15; pos.set(o.x + w.x * l, Math.max(o.y + w.y * l, this.M.altezza(o.x + w.x * l, o.z + w.z * l) + .16), o.z + w.z * l); mira.copy(pos).addScaledVector(w, 40); this.punta.vede(this, d, pos)
      const s = this.scenaOra; if (s?.pos && s.mira) { s.pos.copy(pos); s.mira.copy(mira); if (s.libera) s.libera.giro = s.libera.su = 0 } return }
    const libera = this.punta.libera && !!this.punta.G, v = libera ? this.punta.verso : this.dir, y0 = d.y ?? this.M.altezza(d.x, d.z), { x: px, y: py, z: pz } = this.spalla(d, v, y0, this.vs2 ??= V())
    pos.x += (px - pos.x) * k; pos.y += (py - pos.y) * k; pos.z += (pz - pos.z) * k; mira.x += (px + v.x * 9 - mira.x) * k; mira.y += (py + v.y * 9 - (libera ? 0 : 0.12) - mira.y) * k; mira.z += (pz + v.z * 9 - mira.z) * k
    if (this.occ > 0) this.dagliOcchi(pos, mira, v); if (libera) { const s = this.scenaOra; if (s?.pos && s.mira) { s.pos.lerp(pos, k); s.mira.lerp(mira, k) } this.punta.vede(this, d, pos) } // niente ritardo: il centro dello schermo è dove punti adesso
    // nel tunnel di ghiaccio la camera la tiene dentro montagna-mani.js, dopo questa
  }
  /** In prima persona: l'occhio dietro le mire (o dov'è davvero, con le armi tenute basse); il rinculo si vede perché l'arma gli si muove davanti. */
  dagliOcchi(pos, mira, v) {
    const g = this.gruppo, W = this.scenaOra?.tu?.atleta?.W?.Head, e = this.occhioTu ??= V(), w = liscio(0, 1, this.occ); if (!W || !g.parent) return
    e.set(.075, .085, -.032).applyQuaternion(W.q).add(W.p); if (this.imbracciata || this.arma.id === 'pistola') { this.occhioGira ??= new THREE.Quaternion(); const z = e.clone().sub(g.position).applyQuaternion(this.occhioGira.copy(g.quaternion).invert()).z; e.set(0, (OCCHIO[this.arma.id] ?? .085) + .012, limita(z, .2, .7)).applyQuaternion(g.quaternion).add(g.position) }
    g.parent.localToWorld(e); e.y = Math.max(e.y, this.M.altezza(e.x, e.z) + .12); pos.lerp(e, w); mira.lerp(V().copy(e).addScaledVector(v, 9), w); const s = this.scenaOra; if (w > .98 && s?.pos && s.mira) { s.pos.copy(pos); s.mira.copy(mira) }
  }
  /** Con gli occhi suoi la testa non si disegna e la camera vede da vicino; appena si smette torna tutto com'era. */
  senzaTesta(via) {
    if (via === !!this.via_) return; const s = this.scenaOra, tu = s?.tu; if (!tu?.testa) return; this.via_ = via; const D = tu.viso?.teste?.[1], t = tu.atleta?.taglio; tu.testa.visible = !via; if (D) D.visible = !via
    if (t) { if (via) { this.collo = t.value; t.value = 9 } else t.value = this.collo } if (s.c?.updateProjectionMatrix) { if (via) { this.vicino = s.c.near; s.c.near = .05 } else s.c.near = this.vicino; s.c.updateProjectionMatrix() }
  }
  get zoom() { if (this.ko > .5) return this.base - this.campoOttica; return this.gruppo ? (ARMI[this.arma?.id]?.zoom ?? 6) * (this.kk ?? 0) : 0 }
  /** Per il tasto del fuoco: { carica 0..1, preda, fermo }, o null se non hai un'arma da fuoco in uso. */
  get fuoco() { if (!this.arma || this.uso !== 'arma' || this.bloccate) return null; const A = ARMI[this.arma.id], q = this.k > 0.4 ? this.mirato : null, F = this.F ??= {}; F.carica = this.ric ? limita(this.maneggio.t / this.ric.S.durata, 0, .95) : this.colpoN && this.attesa > 0 ? limita(1 - this.attesa / A.cadenza, 0, 0.95) : 1; F.ottica = this.ko > .5 ? 1 : 0; F.troppo = !!this.troppo; F.fermo = !!q?.fermo; F.preda = !!q?.tipo && !['neve', 'albero', 'muro'].includes(q.tipo); return F }
  get lento() { return (1 - (this.arma && ARMI[this.arma.id].ottica ? 0 : 1) * 0.38 * (this.kk ?? 0) * liscio(0, 0.15, this.fiato)) * (this.fermo > 0 ? 0.24 : 1) }
}
