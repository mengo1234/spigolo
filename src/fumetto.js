// Le parole di chi parla in giro: chiare, piccole, senza nuvoletta, con un'ombra sfumata dietro e un filo di colore dalla parte della persona. Il vestito sta in fumetto.css.
// Sono scritte vere sopra la scena, non disegni: sempre nitide, e una frase finita non lascia niente in memoria. Sulla testa sta solo un punto che non si vede e dice dove metterle.
// Restano dentro lo schermo e non coprono mai la faccia di chi parla: sopra la testa, se no di fianco, se no sotto il mento. Il conto è `posto`, senza grafica: prove/fumetti.mjs.
import * as THREE from 'three'
import { parlata } from './parlata.js'
import { urtoMuri } from './appoggio.js'

export const DETTI = { insieme: 3, piena: 5, piccola: 0.76, sfuma: 21, via: 32 } // scritte insieme, metri entro cui sono grandi, quanto rimpiccioliscono, metri da cui svaniscono e a cui non ci sono più
/** I sottotitoli della gente, da Impostazioni. Spenti: si scrive solo quello che non ha la voce. */
export const SOTTOTITOLI = { accesi: true, muto: false }
/** Quanto è alta sullo schermo una lettera di chi sta vicino, in pixel CSS. */
export const lettera = (w, h) => Math.max(16, Math.min(25, Math.min(w, h) * 0.0235))
const LATI = ['su', 'dx', 'sx', 'giu'], COSTO = { su: 0, dx: 0.6, sx: 0.6, giu: 1.2 }, FIANCO = { su: 0.7, dx: 0, sx: 0.15, giu: 1.4 } // dove stanno le parole rispetto alla testa
const comune = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]))
const stringi = (v, a, b) => (b < a ? (a + b) / 2 : Math.min(b, Math.max(a, v)))

/** Dove va un fumetto largo l e alto a. testa: { x, y, r } sullo schermo; occupati: rettangoli [x0,y0,x1,y1] già presi; prima: dov'era, per non saltellare. Torna { lato, x, y } del centro. */
export function posto({ w, h, l, a, testa: t, occupati = [], prima = null, margine = 8, costo = COSTO }) {
  let meglio = null; const faccia = [t.x - t.r, t.y - t.r, t.x + t.r, t.y + t.r], area = l * a || 1, via = t.r + 4
  for (const lato of LATI) {
    const cx = lato === 'dx' ? t.x + via + l / 2 : lato === 'sx' ? t.x - via - l / 2 : t.x, cy = lato === 'su' ? t.y - via * 1.25 - a / 2 : lato === 'giu' ? t.y + via * 1.5 + a / 2 : t.y
    const x = stringi(cx, margine + l / 2, w - margine - l / 2), y = stringi(cy, margine + a / 2, h - margine - a / 2), R = [x - l / 2, y - a / 2, x + l / 2, y + a / 2]
    const f = comune(R, faccia); let c = costo[lato] + (f > 0 ? 4 + 40 * f / (4 * t.r * t.r) : 0) + Math.hypot(x - cx, y - cy) / 200 - (lato === prima ? 0.5 : 0); for (const o of occupati) c += 6 * comune(R, o) / area
    if (!meglio || c < meglio.c) meglio = { lato, x, y, c }
  }
  return meglio
}

/** Il segno di chi parla: carabinieri, arrabbiato con te, amico, o niente di speciale. */
export const tono = (n, peso = 2) => (n?.ruolo === 'pattuglia' || peso >= 4 ? 'legge' : peso === 3 ? 'contro' : n?.noto ? 'amico' : 'piano')
/** Quanto si vede da lontano: { k: grandezza, a: trasparenza }. */
export const lontano = (m) => { const D = DETTI, u = Math.max(0, Math.min(1, (m - D.piena) / (20 - D.piena))), v = Math.max(0, Math.min(1, (m - D.sfuma) / (D.via - D.sfuma))); return { k: 1 - (1 - D.piccola) * u, a: 1 - v * v * (3 - 2 * v) } }
/** Quante lettere sono già uscite. voce: { da, dura } in millisecondi quando la registrazione è partita; senza voce le parole escono svelte. */
export const uscite = (quante, ora, da, voce) => (voce ? Math.ceil(quante * Math.min(1, (ora - voce.da + 120) / Math.max(200, voce.dura * 0.94))) : Math.ceil(quante * Math.min(1, (ora - da + 60) / Math.min(1100, 180 + quante * 22))))

/** C'è una casa o un dosso fra a e b ({ x, y, z })? Un tronco o un palo non bastano, e da sopra i tetti si vede. */
const casa = (M, x, z) => { for (const c of M.case ?? []) if (urtoMuri(c, x, z, true)) return true; return !!M.paese?.muro?.(x, z) } // `urto` a piedi non conta le case, ma non ci si vede attraverso
export function dietro(mondo, a, b) {
  if (!mondo?.urto) return false; const l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.floor(l / 0.8); let fila = 0
  try { for (let i = 2; i < n - 1; i++) { const k = i / n, x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k, z = a.z + (b.z - a.z) * k, suolo = mondo.altezza?.(x, z) ?? 0; if (mondo.altezza && suolo > y + 0.25) return true; fila = y - suolo < 6 && (mondo.urto(x, z) || casa(mondo, x, z)) ? fila + 1 : 0; if (fila > 2) return true } } catch { return false } return false
}

// ── quello che il gioco ha già sullo schermo, guardato di rado e solo se qualcuno parla
const SOPRA = '#minimappa, #impresa.su, #garaBox.su, #avviso.su, #compito.su, #nomePista, #ricercato.su, #dialogo.radio .riga, .bottoni > *'
let visti = [], quandoVisti = -1e9
function schermo(ora) {
  if (ora - quandoVisti < 300) return visti; quandoVisti = ora
  visti = [...document.querySelectorAll(SOPRA)].filter((e) => e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true).map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom] }).filter((r) => r[2] > r[0]); return visti
}

// ── le scritte vive: una per frase, poche, buttate quando finiscono
const vive = new Set(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(); let strato = null, gira = 0
const stile = () => document.documentElement.dataset.detti ?? 'a'
function misura(E, w, h) { const l = lettera(w, h); E.w = w; E.h = h; E.e.style.fontSize = `${l}px`; E.px = l; E.l = E.e.offsetWidth + 6; E.a = E.e.offsetHeight + 4 }
function apri(S, w, h) {
  if (!strato?.isConnected) { strato = document.createElement('div'); strato.id = 'detti'; strato.ariaHidden = 'true'; (document.getElementById('sci') ?? document.body).prepend(strato) }
  const U = S.userData, e = document.createElement('p'), E = { S, giro: U.giro, e, da: 0, parole: [], quante: 0, uscite: 0, lato: null, stile: stile(), peso: U.peso, su: false, muro: false, guarda: 0 }; e.className = `detto ${E.stile} ${U.tono}`
  if (U.nome) { const b = document.createElement('b'); b.textContent = U.nome; e.append(b) } const t = document.createElement('span'); e.append(t)
  for (const p of U.testo.split(/\s+/)) { if (E.parole.length) t.append(' '); const q = document.createElement('i'); q.textContent = p; t.append(q); E.parole.push([q, E.quante]); E.quante += p.length + 1 }
  e.append(document.createElement('u')); strato.append(e); misura(E, w, h); U.scritta = E; vive.add(E); if (!gira) gira = requestAnimationFrame(passa); return E
}
const chiudi = (E) => { if (E.via) return; E.via = performance.now(); E.e.classList.remove('su') }
/** Ogni fotogramma: chi si legge, quali parole sono uscite, chi ha finito. */
function passa(ora) {
  ora = performance.now(); gira = 0; const L = []
  for (const E of vive) {
    if (E.via) { if (ora - E.via > 260) { E.e.remove(); vive.delete(E); if (E.S.userData.scritta === E) E.S.userData.scritta = null } continue }
    if (E.S.userData.giro !== E.giro || (++E.salti > 2 && ora - E.visto > 120)) { chiudi(E); continue } // ha finito, o dice già un'altra cosa
    const v = E.S.userData.voce, attesa = v?.attesa > ora, suona = v?.da ? v : null
    if (attesa || (suona && !SOTTOTITOLI.accesi && !SOTTOTITOLI.muto)) { E.e.classList.remove('su'); E.da = 0; continue } // la voce sta arrivando, oppure basta quella
    if (ora > E.guarda) { E.guarda = ora + 220; E.muro = E.m > 3 && dietro(parlata.d?.mondo, E.occhio, E.testa) } if (!E.muro && E.vede > 0.02) L.push(E); else E.e.classList.remove('su')
    E.da ||= ora; const n = uscite(E.quante, ora, E.da, suona); if (n > E.uscite) { E.uscite = n; for (const q of E.parole) if (!q[2] && q[1] < n) { q[2] = true; q[0].className = 'si' } }
  }
  L.sort((a, b) => b.peso - a.peso || a.m - b.m).forEach((E, i) => E.e.classList.toggle('su', i < DETTI.insieme)); if (vive.size) gira = requestAnimationFrame(passa)
}

/** Lo chiama il disegno della scena: dal punto sopra la testa si trova la testa, e le parole vanno dove si leggono. */
function metti(render, scena, camera) {
  this.matrixWorld.makeScale(0, 0, 0); const U = this.userData; if (!U.testo || !camera.userData.occhio || typeof document === 'undefined') return // specchi e riflessi non contano
  const P = camera.projectionMatrix.elements, w = globalThis.innerWidth, h = globalThis.innerHeight, ora = performance.now()
  A.copy(this.position); A.y -= U.bocca ?? 0.7; const io = U.di, o = io?.ossuto ?? io?.corpoVero; if (o?.P?.punto && o.g?.parent && o.mix > 0.5) o.P.punto(A, 'Head', 0, 0.08, 0), A.applyMatrix4(o.g.matrixWorld) /* da vicino c'è la testa vera: china, seduta, girata */; else { A.y -= 0.3 * Math.min(1, io?.basso ?? 0); if (this.parent) A.applyMatrix4(this.parent.matrixWorld) } // il gioco mette il punto sopra la testa, di solito 70 centimetri sopra la bocca
  B.copy(A).applyMatrix4(camera.matrixWorldInverse); const z = -B.z; if (z < 0.3) return
  const px = (P[5] * h) / 2, t = { x: w / 2 + (B.x * P[0] * w) / 2 / z, y: h / 2 - (B.y * px) / z, r: Math.max(5, (0.17 * px) / z) }
  if (t.x < -t.r || t.x > w + t.r || t.y < -t.r || t.y > h + t.r) return // chi parla non si vede: parole senza padrone non si capiscono
  const m = B.length(), V = lontano(m); if (V.a <= 0) return; let E = U.scritta; if (!E || E.via || E.giro !== U.giro) { if (E) chiudi(E); E = apri(this, w, h) } else if (E.w !== w || E.h !== h) misura(E, w, h)
  const dt = E.visto ? ora - E.visto : 1e3; if (E.visto && dt < 2) return; E.salti = 0; E.visto = ora; E.m = m; E.vede = V.a; C.setFromMatrixPosition(camera.matrixWorld); E.occhio = { x: C.x, y: C.y, z: C.z }; E.testa = { x: A.x, y: A.y, z: A.z }
  const l = E.l * V.k, a = E.a * V.k, occupati = schermo(ora).slice(); for (const q of vive) if (q !== E && !q.via && q.R && q.e.classList.contains('su')) occupati.push(q.R)
  const q = posto({ w, h, l, a, testa: t, occupati, prima: E.lato, costo: E.stile === 'b' ? FIANCO : COSTO }); if (q.lato !== E.lato) { E.e.dataset.lato = E.lato = q.lato }
  // segue la testa morbido: i tremolii piccoli si perdono, i movimenti grandi no
  if (dt > 200) { E.x = q.x; E.y = q.y } else { const err = Math.hypot(q.x - E.x, q.y - E.y), k = 1 - Math.exp(-dt / 1000 * (9 + err * 0.9)); E.x += (q.x - E.x) * k; E.y += (q.y - E.y) * k }
  const x = E.x = stringi(E.x, 8 + l / 2, w - 8 - l / 2), y = E.y = stringi(E.y, 8 + a / 2, h - 8 - a / 2); E.R = U.riquadro = [x - l / 2, y - a / 2, x + l / 2, y + a / 2]; U.lettera = E.px * V.k; U.lato = E.lato
  const s = E.e.style; s.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%) scale(${V.k.toFixed(3)})`; s.setProperty('--vede', V.a.toFixed(2)); s.setProperty('--verso', `${(stringi(t.x - x, -l * 0.42, l * 0.42) / V.k).toFixed(1)}px`)
}

const NIENTE = new THREE.SpriteMaterial({ depthWrite: false, depthTest: false, transparent: true, opacity: 0, colorWrite: false }) // uno per tutti: serve solo a farsi chiamare quando la scena si disegna
/** Un'altra frase per lo stesso punto. come: { nome, tono, peso } */
export function scrivi(f, testo, { nome = '', tono: t = 'piano', peso = 2 } = {}) { const U = f.userData; U.testo = testo; U.nome = nome; U.tono = t; U.peso = peso; U.voce = null; U.giro = (U.giro ?? 0) + 1; return f }
/** Il punto sopra la testa da cui escono le parole: si attacca alla persona e si accende con `visible`. */
export function fumetto(testo = '', come) { const s = new THREE.Sprite(NIENTE); s.renderOrder = 9; s.frustumCulled = false; s.onBeforeRender = metti; return scrivi(s, testo, come) }
