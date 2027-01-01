// La valanga vista e sentita da chi gioca: la maniglia dell'airbag, il buio sotto la neve, la compagna, l'Artva, la sonda e la pala.
// La logica sta in valanga.js (il fronte, chi scia, il corpo) e in ricerca-valanga.js (la ricerca); il muro di neve in slavina.js. Qui si disegna, si suona e si parla.
import { compilaPrima } from './ombre.js'
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Comparsa } from './comparse.js'
import { PASSANTI } from './personaggi.js'
import { Ricerca } from './ricerca-valanga.js'
import { vivo } from './vivo.js'

const limita = (v, a, b) => Math.min(b, Math.max(a, v)), liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, tra = (a, b) => a + (b - a) * Math.random(), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const misto = (a, b, k) => { k = limita(k, 0, 1); for (let i = 0; i < 3; i++) a[i] += (b[i] - a[i]) * k; return a }
const LEI = PASSANTI.find((p) => p.id === 'p4'), TU = { id: 'tu', nome: 'Tu', tinta: '#ffd66b', voce: {} }, ALPINO = { id: 'soccorso', nome: 'Soccorso alpino', tinta: '#ffa46b', voce: { tono: 0.86, ritmo: 1.06, timbro: 2 } }
const ABITO = { giacca: '#c8324a', spalle: '#25303d', pantaloni: '#25303d', filo: '#ffd23e' }
const SOTTO = ['«…ti sento! Respira piano, sono qui sopra!»', '«La sonda ha toccato. Sei qui. Adesso scavo!»', '«Vedo la giacca! Ancora un attimo, ci sono quasi!»']
const STILE = `
#valMano{position:fixed;z-index:9;right:calc(18px + env(safe-area-inset-right));top:53%;width:104px;padding:12px 6px 10px;border:0;border-radius:18px;background:rgba(12,16,22,.78);color:#fff;font:600 15px/1.15 inherit;font-family:inherit;text-align:center;touch-action:none;transform:translateX(150%);opacity:0;visibility:hidden;transition:transform .22s ease,opacity .22s,visibility .22s;pointer-events:none}
#valMano.su{transform:none;opacity:1;visibility:visible;pointer-events:auto}#valMano svg{display:block;width:46px;height:52px;margin:0 auto 6px}#valMano b{display:block;font-size:13px;font-weight:600;opacity:.82}
#valBuio{position:fixed;inset:0;z-index:7;pointer-events:none;opacity:0;visibility:hidden;color:#dfe9f7;background:radial-gradient(120% 70% at 50% -8%,rgba(150,190,235,var(--luce,0)) 0,rgba(38,62,98,calc(var(--luce,0)*.9)) 34%,transparent 62%),#020409}
#valBuio.su{visibility:visible;pointer-events:auto;touch-action:none}#valBuio i{position:absolute;left:50%;top:52%;width:34vmin;height:34vmin;margin:-17vmin 0 0 -17vmin;border-radius:50%;border:2px solid rgba(190,214,242,.5);background:radial-gradient(circle,rgba(150,185,225,.2),rgba(150,185,225,.03) 70%);transform:scale(var(--fiato,.6))}
#valBuio p{position:absolute;left:8%;right:8%;margin:0;text-align:center;text-wrap:balance}#valBuio .voce{top:20%;font-size:clamp(19px,4.6vmin,32px);line-height:1.3;opacity:0;transition:opacity .5s}#valBuio .voce.su{opacity:.95}#valBuio .fai{bottom:calc(9% + env(safe-area-inset-bottom));font-size:clamp(16px,3.6vmin,24px);line-height:1.35;opacity:.85}
#valNuota{position:fixed;z-index:7;left:0;right:0;margin:0 auto;box-sizing:border-box;width:max-content;max-width:calc(100vw - 24px);bottom:37%;padding:9px 20px 10px;border-radius:14px;background:rgba(12,16,22,.78);text-align:center;text-wrap:balance;color:#fff;font-weight:700;font-size:clamp(20px,5vmin,34px);pointer-events:none;opacity:0}#valNuota.su{opacity:1}
#valArtva{position:fixed;z-index:6;left:calc(12px + env(safe-area-inset-left));top:calc(216px + var(--su,0px));transform:translate(-14px,0);opacity:0;transition:opacity .25s,transform .25s;pointer-events:none;width:min(286px,calc(100vw - 24px));display:grid;grid-template-columns:86px 1fr;align-items:center;gap:4px 12px;padding:10px 14px 11px;border-radius:16px;background:rgba(12,17,23,.84);color:#fff}
#valArtva.su{opacity:1;transform:none}#valArtva .valQ{width:86px;height:86px;border-radius:12px;background:#cfd8c4;color:#141a12;position:relative;overflow:hidden}#valArtva .valQ svg{position:absolute;inset:0;width:100%;height:100%}#valArtva .n{position:absolute;left:0;right:0;bottom:5px;text-align:center;font-weight:800;font-size:27px;line-height:1;font-variant-numeric:tabular-nums}
#valArtva strong{display:block;font-size:17px;line-height:1.2}#valArtva span{display:block;font-size:14px;line-height:1.3;opacity:.86;margin-top:3px}#valArtva em{font-style:normal;font-variant-numeric:tabular-nums;font-size:13px;opacity:.7}
@media (orientation:portrait){#valArtva{top:calc(262px + var(--su,0px))}#valNuota{bottom:51%}}
@media (orientation:landscape) and (max-height:520px){#valArtva{top:calc(128px + var(--su,0px));width:250px;padding:7px 10px}#valMano{top:106px}}`
const elle = (id, html = '', tag = 'div') => { const e = document.getElementById(id) ?? document.createElement(tag); e.id = id; e.innerHTML = html; (document.getElementById('sci') ?? document.body).append(e); return e }

/** I due cuscini dell'airbag: un arco solo che nasce ai fianchi dello zaino e passa dietro la testa. Coordinate del modello in piedi. */
function cuscino() {
  const c = new THREE.CatmullRomCurve3([V(-0.25, 1.12, -0.24), V(-0.35, 1.36, -0.26), V(-0.33, 1.62, -0.24), V(-0.17, 1.8, -0.24), V(0, 1.85, -0.25), V(0.17, 1.8, -0.24), V(0.33, 1.62, -0.24), V(0.35, 1.36, -0.26), V(0.25, 1.12, -0.24)]), N = 44, K = 14, P = [], C = [], I = [], F = c.computeFrenetFrames(N), a = new THREE.Color('#ff5a1c'), b = new THREE.Color('#e23f0f'), q = new THREE.Color()
  for (let i = 0; i <= N; i++) { const u = i / N, o = c.getPointAt(u), r = 0.128 * Math.pow(Math.sin(Math.PI * limita(u, 0.02, 0.98)), 0.28) * (0.94 + 0.06 * Math.cos(u * 44)); for (let j = 0; j < K; j++) { const w = j / K * Math.PI * 2, n = F.normals[i].clone().multiplyScalar(Math.cos(w)).addScaledVector(F.binormals[i], Math.sin(w)); P.push(o.x + n.x * r, o.y + n.y * r, o.z + n.z * r * 0.92); q.copy(a).lerp(b, Math.abs(Math.cos(u * 22)) > 0.97 ? 1 : 0.15 * Math.sin(w)); C.push(q.r, q.g, q.b) } }
  for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const k = i * K + j, l = i * K + (j + 1) % K; I.push(k, l, k + K, l, l + K, k + K) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g
}
const colora = (g, tinta) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const c = new THREE.Color(tinta), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g }
const FORME = {
  artva: () => mergeGeometries([colora(new THREE.BoxGeometry(0.075, 0.115, 0.026), '#f0b51c'), colora(new THREE.BoxGeometry(0.056, 0.05, 0.004).translate(0, 0.022, 0.014), '#cfd8c4'), colora(new THREE.BoxGeometry(0.078, 0.02, 0.028).translate(0, -0.04, 0), '#22282f')]),
  // la sonda pende dall'origine: 2,6 m, coi segni ogni venti centimetri
  sonda: () => mergeGeometries([...Array.from({ length: 13 }, (_, i) => colora(new THREE.CylinderGeometry(0.0062, 0.0062, 0.2, 8).translate(0, -0.1 - i * 0.2, 0), i % 5 === 4 ? '#d8362b' : i % 2 ? '#e9edf0' : '#2d6fb4')), colora(new THREE.CylinderGeometry(0.011, 0.011, 0.1, 10).translate(0, 0, 0), '#22282f')]),
  // la pala: manico lungo −y, lama in fondo
  pala: () => { const L = new THREE.PlaneGeometry(0.25, 0.29, 6, 6), p = L.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.034 * (x / 0.125) ** 2 + 0.02 * Math.max(0, y / 0.145)); if (y < -0.1) p.setY(i, y + 0.03 * (x / 0.125) ** 2) } L.computeVertexNormals(); const R = L.clone(); { const i = R.index.array; for (let k = 0; k < i.length; k += 3) [i[k], i[k + 1]] = [i[k + 1], i[k]]; R.computeVertexNormals() } return mergeGeometries([colora(L.translate(0, -0.72, 0), '#e8542a'), colora(R.translate(0, -0.72, 0), '#c9431e'), colora(new THREE.CylinderGeometry(0.0145, 0.0145, 0.62, 12).translate(0, -0.29, 0), '#aeb6bd'), colora(new THREE.CapsuleGeometry(0.015, 0.1, 4, 10).rotateZ(Math.PI / 2).translate(0, 0.02, 0), '#22282f')]) },
}

/** Nives si prepara quando ci si avvicina alla via: nasce in qualche secondo, e all'ingresso dev'esserci già. */
export const prepara = (X) => X?.vivi?.compagnia?.di(LEI)
const chiede = (o) => compilaPrima(o)?.catch?.(() => {})

export class ScenaValanga {
  constructor(giochi) { this.gi = giochi; this.M = giochi.M; this.V = giochi.percorsi.lista.find((v) => v.id === 'slavina'); this.S = this.V.vivo; this.coda = []; this.R = null; this.buio = 0; this.gonfio = 0; this.nome = {}; this.t = 0 }
  /** Si costruisce la prima volta che serve: chi non ci passa non paga niente. */
  prepara(S, A, G) {
    this.gioco = S; this.A = A; this.G = G; if (this.fatto) return; this.fatto = true; const X = this.X = S.R.extra; document.head.append(Object.assign(document.createElement('style'), { textContent: STILE }))
    this.eMano = elle('valMano', '<svg viewBox="0 0 46 52" aria-hidden="true"><path d="M23 30v20" stroke="#cfd6de" stroke-width="4" stroke-linecap="round"/><rect x="4" y="4" width="38" height="17" rx="8.500" fill="#e8361f"/><rect x="17" y="17" width="12" height="16" rx="4" fill="#c42813"/><path d="M12 12.500h22" stroke="#ffb3a6" stroke-width="3" stroke-linecap="round"/></svg>Tira l’airbag<b></b>', 'button'); this.eMano.setAttribute('aria-label', 'Tira la maniglia dell’airbag')
    this.eBuio = elle('valBuio', '<p class="voce" aria-live="polite"></p><i></i><p class="fai"></p>'); this.eNuota = elle('valNuota')
    this.eArtva = elle('valArtva', '<div class="valQ"><svg viewBox="0 0 86 86" aria-hidden="true"><path class="f" d="M43 9l13 19H48v15H38V28H30z" fill="currentColor"/><g class="c" fill="none" stroke="currentColor" stroke-width="4"><path d="M43 10v9M43 41v9M23 30h9M54 30h9"/><circle cx="43" cy="30" r="5" fill="currentColor"/></g></svg><div class="n"></div></div><div><strong></strong><span></span><em></em></div>')
    const manda = (che) => (e) => { e.preventDefault(); e.stopPropagation(); vivo.manda('comando', { che, giu: e.type === 'pointerdown', dx: 0, dy: 0, da: 'dito' }) }; this.eMano.onpointerdown = manda('zaino'); for (const n of ['onpointerdown', 'onpointerup', 'onpointercancel']) this.eBuio[n] = manda('si')
    { const radio = X.vivi.radio.bind(X.vivi); this.radio = radio; X.vivi.radio = (chi, t, f) => { if (this.R || this.gi.percorsi.attiva?.V === this.V) (this.attesa ??= []).push([chi, t, f]); else radio(chi, t, f) } } // chi chiama per altro aspetta che sia finita
    vivo.su('comando', Object.assign((c) => this.comando(c), { soli: ['si', 'zaino'] }))
    const I = X.inGiro; if (I) { const P = I.P, sopra = P.sopra, dopo = P.dopo, rialzo = P.rialzo; P.sopra = (F, p, dt) => { sopra(F, p, dt); this.posa(F, p, dt) }; P.dopo = (tu, dt) => { dopo(tu, dt); this.attrezzi(tu) }; P.rialzo = (x, z) => rialzo(x, z) + this.S.sopra(x, z); P.offri((x, z) => this.offre(x, z)) }
  }
  get L() { return this.S.L }
  segno(k) { const s = this.X?.inGiro?.comandi?.segno?.(k); return s ? `${s}` : '' }
  scrivi(e, k, testo) { if (this.nome[k] !== testo) { this.nome[k] = testo; e.innerHTML = testo } }
  comando({ che, giu }) {
    const L = this.L; if (!L) return
    if (che === 'zaino' && giu && this.gi.percorsi.attiva?.V === this.V && L.tira()) { this.G?.airbag(); this.gioco.d.scossa = 0.8; this.A.avviso('Airbag aperto', 'bene', 1500) }
    else if (che === 'si') { if (L.fase === 'sotto') { L.premi(giu); if (giu && L.sotto.da === 'solo') this.G?.pala(0.5) } else if (giu && L.nuota()) this.G?.neve() }
  }
  /** Battute in fila: una per volta, col tempo di leggerle. */
  di(chi, testo, dopo = 0) { this.coda.push({ chi, testo, dopo }) }
  parla(dt) {
    if (this.dura > 0) { this.dura -= dt; return } const q = this.coda[0]; if (!q || (q.dopo -= dt) > 0) return; this.coda.shift(); this.dura = 1.5 + q.testo.length / 17
    if (q.chi === LEI && this.C) this.C.dice(q.testo, this.dura); this.radio?.(q.chi, q.testo, true)
  }

  /** I fatti del percorso che racconta questo file. Torna true se ci ha pensato lui. */
  racconta(e, S, A, G) {
    if (e.V !== this.V) return false; this.prepara(S, A, G); const d = S.d, T = e.tipo
    if (T === 'entra') { this.chiudi(); this.scalda(); this.C = new Comparsa(LEI, { abito: ABITO }); this.C.passo = () => {}; this.gonfio = 0; this.di(LEI, 'Scendo con te. Artva acceso? Qui sopra ha caricato il vento.', 0.2); return false }
    if (T === 'crepe') { G.graffio(); this.coda.length = 0; this.dura = 0; this.di(LEI, 'Ferma lo sguardo lì: crepe nella neve. Questo pendio non mi piace.') }
    else if (T === 'tonfo') { G.tonfo(); d.scossa = 0.75; this.coda.length = 0; this.dura = 0; this.di(LEI, 'Hai sentito il tonfo? Lo strato sotto ha ceduto. Teniamoci larghi!') }
    else if (T === 'cede') { G.crepa(); G.tonfo(); d.scossa = 1 }
    else if (T === 'stacco') { G.crepa(); A.voce.di('Valanga! Scappa, giù a uovo!'); this.coda.length = 0; this.dura = 0; this.di(LEI, 'VALANGA! Fuori di lato! Se ti prende tira l’airbag!', 0.2); vivo.manda('paura', { x: d.x, z: d.z, r: 130, perche: 'valanga' }) }
    else if (T === 'preso') { G.crepa(); G.neve(); d.scossa = 1 }
    else if (T === 'schivata') A.avviso('Sei fuori dalla neve', 'bene', 2200)
    else if (T === 'galla') A.avviso('L’airbag ti ha tenuto a galla', 'bene', 2600)
    else if (T === 'seminata') A.avviso('L’hai seminata!', 'bene', 2200)
    else if (T === 'lei-presa') { this.coda.length = 0; this.dura = 0; this.di(LEI, 'Mi ha presa! Aiut…') }
    else if (T === 'sotto') { G.neve(); this.scura = 1; this.coda.length = 0; this.voce('') }
    else if (T === 'fiato') G.fiato(e.forte)
    else if (T === 'voce') this.voce(SOTTO[e.n])
    else if (T === 'sondata') G.sondata()
    else if (T === 'pala') G.pala(limita(e.k, 0.15, 1))
    else if (T === 'liberi') { G.fiato(1); G.neve(); this.voce(''); this.S.scava?.(d.x, d.z, 0.4)
      if (e.da === 'lei') { this.di(LEI, 'Eccoti. Respira, piano. Il tuo Artva mi ha portata qui in pochi secondi.', 0.8); this.di(LEI, 'Sotto la neve i primi minuti sono tutto. Per questo non si scende mai da soli.', 0.3); this.di(LEI, 'Ho avvisato il soccorso. Finiamo la discesa, uno alla volta e larghi.', 0.3) } else A.avviso('Sei fuori!', 'bene', 2000) }
    else if (T === 'ricerca') this.cerca(e, S)
    else if (T === 'fine') { if (this.C) this.C.stato = 'arriva'; if (this.L?.esito === 'seminata') this.di(LEI, 'Ce l’abbiamo fatta tutti e due. Ho le gambe che tremano.', 0.8); return false }
    else if (T === 'lasciata') { this.chiudi(); return false }
    else return ['ferma', 'lei-sotto'].includes(T)
    return true
  }
  voce(t) { const e = this.eBuio.children[0]; e.classList.toggle('su', !!t); if (t) e.textContent = t }

  // ───────── La ricerca
  cerca({ x, z, tempo, cadute }, S) {
    const R = this.R = new Ricerca({ x, z, asse: tra(0, 6.28), fondo: 0.95 }); Object.assign(R, { tempo, cadute, lontano: 0, scende: 0, y: null }); this.S.copri(x, z, R.fondo); vivo.occupa('valanga', 2)
    Object.assign(this.C, { spigolo: 0, uovo: false, v: 0, fa: 'caduto', giu: 1.5, causa: 'busto', lato: 1, x, z, rotta: R.asse, visibile: false, sci: false, detto: null, gesto: null }); this.A.avviso('Nives è sotto la neve', '', 2600); this.coda.length = 0; this.di(TU, 'Nives! Nives!… Artva in ricerca. Resta calma, arrivo!', 0.6)
  }
  offre(x, z) {
    const R = this.R, P = this.X.inGiro?.P; if (!R || !P?.attivo || this.gioco.d.caduta) return null; const o = R.offre(x, z); if (!o) return null
    return { x, z, r: 2, prima: 4, nome: o.nome, figura: 'mano', fai: () => {
      const d = this.gioco.d; if (o.che === 'sonda') { const s = Math.sin(d.rotta), c = -Math.cos(d.rotta); R.fai(d.x, d.z, { x: d.x + s * 0.46, z: d.z + c * 0.46 }); return }
      const a = Math.atan2(d.x - R.x, d.z - R.z), px = R.x + Math.sin(a) * 1.32, pz = R.z + Math.cos(a) * 1.32; P.porta = { x: px, z: pz, rotta: Math.atan2(R.x - px, pz - R.z), fine: () => R.fai(px, pz) }
    } }
  }
  ricerca(dt, S, A, G) {
    const R = this.R, d = S.d, I = this.X.inGiro, P = I?.P, L = Math.hypot(d.x - R.x, d.z - R.z), C = this.C
    R.via ??= L; const sopra = this.M.altezza(R.x, R.z) - this.M.altezza(d.x, d.z) > -0.02 * L, vicino = L < 20 || sopra && L < 90 // se è più su di te sugli sci non ci torni
    if (!P?.attivo && R.stato !== 'salva' && R.stato !== 'aiutata') { // sugli sci fin quasi sopra; negli ultimi metri si frena e si scende
      if (L < 34 && d.v > 4 + L * 0.2) d.v *= Math.exp(-dt * 2.2); R.scende = vicino ? R.scende + dt : 0; if (vicino) { if (d.v > 0.4) d.v *= Math.exp(-dt * 2); if (d.v < 2.8 && !d.caduta) d.trattieni = true; if (R.scende > 1.2 && !S.giro.stacco) { R.scende = 0.6; I?.scendi() } } }
    if (R.lavoro && (R.lavoro.che === 'scava' || R.lavoro.che === 'viso') && (!P?.attivo || d.caduta || L > 2.6)) R.interrompi()
    if (R.lavoro) d.trattieni = true
    for (const e of R.passo(dt, { x: d.x, z: d.z, rotta: d.rotta, v: d.v })) {
      if (e.tipo === 'bip') G.bip(e.f);
      else if (e.tipo === 'vuota') { G.sondata(true); if (e.n % 3 === 0) A.avviso('Niente. Torna dove il numero è più basso', 'info', 2200) }
      else if (e.tipo === 'colpita') { G.sondata(); this.fissa = { x: R.sonde.at(-1).x, z: R.sonde.at(-1).z }; this.di(TU, 'È qui sotto, nemmeno un metro. Tieni duro!', 0.2) }
      else if (e.tipo === 'scavata') { this.coda.length = 0; this.dura = 0; this.di(TU, 'Vedo la giacca. Prima il viso: deve respirare.') }
      else if (e.tipo === 'viva') { C.fa = 'seduto'; C.guarda = 'tu'; C.senti({ stupore: 0.5, triste: 0.35 }); G.fiato(1); A.avviso('Respira!', 'bene', 2400); this.coda.length = 0; this.dura = 0; this.di(LEI, '…Aria. Aria…', 0.3); this.di(LEI, 'Sentivo la tua sonda e non riuscivo a gridare. Era tutto buio, non sapevo più dov’era il sopra.', 0.4); this.di(TU, 'È finita. Muovi le dita? Brava, così. Adesso chiamo.', 0.3) }
      else if (e.tipo === 'salva' || e.tipo === 'aiutata') this.salva(e, S, A, G)
    }
    if (this.R !== R) return
    this.S.nScava ??= 0; if (R.scavato > this.S.nScava + 0.04 || R.scavato >= 1 && this.S.nScava < 1) { this.S.nScava = R.scavato >= 1 ? 1 : R.scavato; this.S.scava(R.x, R.z, this.S.nScava) }
    C.visibile = R.scavato > 0.32; C.y = this.M.altezza(R.x, R.z) + 0.02; C.x = R.x; C.z = R.z; C.t += dt; if (C.gesto && (C.gesto.t += dt) > C.gesto.dura) C.gesto = null; if (C.detto && (C.detto.t += dt) > C.detto.dura) C.detto = null; if (C.fa === 'seduto' && !C.gesto && !C.detto) C.fai('freddo', 3)
    R.lontano = L > Math.max(95, R.via + 30) || S.fermati ? R.lontano + dt : 0; if (R.lontano > 5 && !R.chiusa) { if (R.stato === 'salva' || R.stato === 'aiutata') this.chiudi(); else { this.radio(ALPINO, 'Qui Soccorso alpino: abbiamo il segnale di Nives. La raggiungiamo noi, è viva.', true); this.chiudi() } return }
    if ((R.stato === 'salva' || R.stato === 'aiutata') && !this.coda.length && (R.dopo = (R.dopo ?? 0) + dt) > 14 && L > 24) this.chiudi()
  }
  salva(e, S, A, G) {
    const R = this.R, C = this.C; C.fa = 'seduto'; C.visibile = true; C.guarda = 'tu'; C.senti({ sorriso: 0.25 }); vivo.lascia('valanga'); this.gi.percorsi.tregua = 12
    if (e.tipo === 'aiutata') { this.di(ALPINO, 'Soccorso alpino! Ce l’abbiamo, è qui. Respira. Fai largo, ci pensiamo noi.', 0.2); this.di(LEI, 'Ho sentito i tuoi passi sopra di me. Grazie per non avermi lasciata.', 0.4); return }
    const m = Math.floor(e.tempo / 60), s = Math.round(e.tempo % 60); this.di(TU, 'Centododici? Valanga sulla Slavina. Una persona sepolta, l’ho tirata fuori: è cosciente e respira.', 0.1); this.di(ALPINO, 'Ricevuto. L’elicottero è in volo, otto minuti. Coprila, tienila sveglia e non farla camminare.', 0.3); this.di(LEI, 'Otto minuti. Tu quanto ci hai messo?', 0.4); this.di(TU, `${m ? `${m} ${m > 1 ? 'minuti' : 'minuto'} e ` : ''}${s} secondi.`, 0.2); this.di(LEI, 'Allora il tè caldo lo offro io. Per tutta la stagione.', 0.3)
    A.moneta(20); A.avviso('Hai salvato una vita · +20', 'bene', 4200); G.premio(); this.gi.racconta({ tipo: 'fine', V: this.V, tempo: (R.tempo ?? 60) + e.tempo, cadute: 1, gioco: null, fila: 0, muto: true }, S, A, G)
  }
  // La neve parte dalla punta che ha toccato il deposito, una sola volta
  // per passaggio. Vale anche per le mani che liberano il viso.
  contatto(L, punto, giro, lato) {
    if (L.ultimo === giro || L !== this.R?.lavoro) return
    const { x, z } = punto, y = this.M.altezza(x, z) + this.S.sopra(x, z)
    if (punto.y > y + .035) return
    L.ultimo = giro
    const piano = L.che === 'viso', S = this.S, a = this.gioco.d.rotta + lato * 1.5
    this.G.pala(piano ? .35 : .8)
    S.blocchi.m.visible = true
    for (let i = 0; i < (piano ? 3 : 8); i++) {
      const w = piano ? tra(.5, 1.2) : tra(1.6, 3)
      S.blocchi.lancia(x + tra(-.1, .1), y, z + tra(-.1, .1), Math.sin(a) * w + tra(-.5, .5), tra(1.2, piano ? 1.8 : 3), -Math.cos(a) * w + tra(-.5, .5), tra(.03, piano ? .05 : .1), 6)
    }
    for (let i = 0; i < 6; i++) S.sbuffa(x, y, z, Math.sin(a) + tra(-.4, .4), tra(.4, 1.1), -Math.cos(a) + tra(-.4, .4), tra(.1, .24), y - .4, 1)
    this.vola = 2.5
  }
  chiudi() {
    if (this.R) { this.gi.percorsi.tregua = 12; vivo.lascia('valanga') } this.R = null; this.fissa = null; this.S.nScava = 0; this.coda.length = 0; this.dura = 0; const H = this.X?.vivi?.H; if (H?.passanti && this.C) H.passanti = H.passanti.filter((c) => c !== this.C); this.C = null
  }

  // ───────── A ogni passo del gioco
  passo(S, dt, A, G) {
    const T = this.gi.percorsi.attiva, mio = T?.V === this.V; if (!this.fatto) return; if (this.attesa?.length && !mio && !this.R && !(this.dura > 0) && !this.coda.length) this.radio(...this.attesa.shift()); if (!mio && !this.R && !this.C && !this.buio && !this.gonfio) return; const L = this.L, d = S.d; this.t += dt
    if (mio && L?.corre || L?.fase === 'sotto') this.compagna(dt, d, L); else if (mio && L) this.compagna(dt, d, L); else if (this.C && !this.R) this.resta(dt, d)
    if (this.R) this.ricerca(dt, S, A, G); this.parla(dt)
    if (this.C) { const H = this.X.vivi?.H; if (H && !(H.passanti ??= []).includes(this.C)) H.passanti.push(this.C) }
    if (this.vola > 0 && this.S.f === null) { this.vola -= dt; this.S.blocchi.aggiorna(dt, 0.12); this.S.fumo.passo(dt, d); if (this.vola <= 0) this.S.fumo.m.visible = false }
    const giu = mio && (L.fase === 'preso' || L.fase === 'sotto'); if (giu) d.scena = true
    if (mio && L) { L.parla = L.fase === 'uscito' && (this.dura > 0 || this.coda.length > 0); if (L.parla && !d.caduta) d.trattieni = true } // appena fuori ci si guarda in faccia, poi si riparte
    // schermo: si tocca solo quello che cambia
    const mano = !!(mio && L?.maniglia); if (mano !== this.nome.mano) { this.nome.mano = mano; this.eMano.classList.toggle('su', mano); this.eMano.lastElementChild.innerHTML = mano ? this.segno('zaino') : '' }
    const nuota = mio && L?.fase === 'preso' && !L.airbag; if (nuota !== this.nome.nuota) { this.nome.nuota = nuota; this.eNuota.classList.toggle('su', !!nuota); if (nuota) this.eNuota.innerHTML = `Nuota! Resta a galla ${this.segno('si')}` } if (nuota) this.eNuota.style.transform = `scale(${1 + 0.06 * Math.max(0, Math.sin(this.t * 13))})`
    this.schermo(dt, mio ? L : null); this.quadro(d)
    const g = L?.airbag && (mio || this.R && !this.X.inGiro?.P.attivo) ? L.airbag : 0; this.gonfio += (g - this.gonfio) * (1 - Math.exp(-dt * (g ? 14 : 3))); if (!g && this.gonfio < 0.02) this.gonfio = 0
  }
  schermo(dt, L) {
    const q = L?.fase === 'sotto' ? L.sotto : null, vuole = q ? 1 - 0.82 * q.luce : 0; this.buio += (vuole - this.buio) * (1 - Math.exp(-dt * (vuole > this.buio ? 7 : 2.4))); if (!q && this.buio < 0.01) this.buio = 0; const su = this.buio > 0; if (su !== this.nome.buio) { this.nome.buio = su; this.eBuio.classList.toggle('su', su) } if (!su) return
    const E = this.eBuio.style; E.opacity = this.buio.toFixed(3); this.eBuio.style.pointerEvents = q ? '' : 'none'; if (!q) { this.scrivi(this.eBuio.children[2], 'fai', ''); return }
    E.setProperty('--luce', (0.05 + 0.8 * q.luce - 0.04 * q.svenuto).toFixed(3)); const f = 0.5 - 0.5 * Math.cos(q.fase * Math.PI * 2); E.setProperty('--fiato', (0.5 + 0.5 * f).toFixed(3)); this.eBuio.children[1].style.opacity = (1 - q.svenuto).toFixed(2)
    this.scrivi(this.eBuio.children[2], 'fai', q.da === 'solo' ? `La neve sopra è poca. Scava verso la luce ${this.segno('si')}` : `Respira piano. Tieni premuto ${this.segno('si')} mentre il cerchio si allarga`)
  }
  quadro(d) {
    const R = this.R, vivo_ = R && !['salva', 'aiutata'].includes(R.stato), su = !!vivo_ && R.t > 2.2; if (su !== this.nome.artva) { this.nome.artva = su; this.eArtva.classList.toggle('su', su) } if (!su) return
    const E = this.eArtva, n = E.querySelector('.n'), F = E.querySelector('.f'), c = E.querySelector('.c'), vista = R.metri === null && R.stato === 'cerca', a = vista ? Math.atan2(R.x - d.x, d.z - R.z) - d.rotta : R.freccia, fine = R.stato !== 'cerca' || a === null && R.metri !== null
    this.scrivi(n, 'n', R.metri === null ? '– –' : R.metri.toFixed(1).replace('.', ',')); F.style.display = a === null ? 'none' : ''; c.style.display = fine ? '' : 'none'; if (a !== null) F.setAttribute('transform', `rotate(${(a * 57.3).toFixed(0)} 43 30)`)
    const piedi = this.X.inGiro?.P.attivo, [t, s] = !piedi ? (vista || R.metri > 22) && !R.scende ? ['Scendi verso Nives', 'L’hai vista sparire laggiù'] : ['Fermati e togli gli sci', 'Da qui si cerca a piedi'] : R.lavoro ? [{ sonda: 'Sondi…', scava: 'Scavi…', viso: 'Liberi il viso…', copre: 'Chiami il soccorso…' }[R.lavoro.che], { sonda: 'Dritta, fino in fondo', scava: 'Da valle, e via la neve', viso: 'Con le mani, piano', copre: 'Dove siete, quanti, come sta' }[R.lavoro.che]]
      : R.stato === 'colpita' ? ['Scava', 'La sonda resta piantata: segna il punto'] : R.stato === 'scavata' ? ['Libera il viso', 'Prima di tutto deve respirare'] : R.stato === 'viva' ? ['Chiama il 112', 'È viva. Ora serve l’elicottero'] : R.metri === null ? ['Nessun segnale', 'Avvicinati a dove la neve l’ha portata via'] : a !== null ? ['Segui la freccia', 'La strada curva: è il segnale che fa così'] : ['Cerca il numero più basso', `Poi sonda ${this.segno('attacchi')}`]
    this.scrivi(E.querySelector('strong'), 'st', t); this.scrivi(E.querySelector('span'), 'sp', s); this.scrivi(E.querySelector('em'), 'em', `Sepolta da ${Math.floor(R.t / 60)}:${String(Math.floor(R.t % 60)).padStart(2, '0')}`)
  }

  // ───────── La compagna lungo la via
  compagna(dt, d, L) {
    const C = this.C, Q = L.lei; if (!C || !Q) return; C.t += dt; if (C.gesto && (C.gesto.t += dt) > C.gesto.dura) C.gesto = null; if (C.detto && (C.detto.t += dt) > C.detto.dura) C.detto = null
    const scia = Q.stato === 'scia', onda = scia ? 1.3 * Math.sin(Q.s / 6.5) * limita(Q.v / 7, 0, 1) : 0, p = this.V.posto(Q.s, Q.l + onda), k = scia ? Math.cos(Q.s / 6.5) : 0, prima = C.x ? [C.x, C.z] : null; C.x = p.x; C.z = p.z; C.v = Q.v; C.y = null
    if (scia) { C.fa = Q.v > 0.3 ? 'scia' : 'fermo'; C.bastoni = 'mano'; let r = Math.atan2(p.tx, -p.tz) - 0.2 * k; if (prima && dt > 0) { const vx = p.x - prima[0], vz = p.z - prima[1]; if (Math.hypot(vx, vz) > 0.6 * dt) r = Math.atan2(vx, -vz) } C.rotta += Math.atan2(Math.sin(r - C.rotta), Math.cos(r - C.rotta)) * Math.min(1, dt * 8); C.spigolo += (limita(34 * Math.sin(Q.s / 6.5) * limita(Q.v / 9, 0, 1), -40, 40) - C.spigolo) * Math.min(1, dt * 7); C.uovo = L.corre && !L.esito; C.guarda = L.corre ? null : 'tu'; C.visibile = true }
    else if (Q.stato === 'presa') {
      const r = Math.atan2(p.tx, -p.tz), angolo = Math.atan2(Math.sin(r - C.rotta), Math.cos(r - C.rotta))
      if (C.fa !== 'caduto') {
        C.cade('valanga', Math.abs(angolo) > .1 ? Math.sign(angolo) : Math.sign(Q.l) || 1)
        C.metriPresa = 0
      }
      const metri = prima ? Math.min(42 * dt, Math.hypot(C.x - prima[0], C.z - prima[1])) : 0
      C.metriPresa = (C.metriPresa ?? 0) + metri
      C.rotta += angolo * (1 - Math.exp(-metri * .18))
      C.giu = Math.min(1.5, C.giu + .42 * dt + metri / 24)
      C.visibile = C.giu < 1.5 || C.metriPresa < 10
    }
    else if (Q.stato === 'soccorre') { if (!this.accanto) { this.accanto = true; const a = d.rotta + 0.5; C.qx = d.x + Math.sin(a) * 1.7; C.qz = d.z - Math.cos(a) * 1.7 } C.x = C.qx; C.z = C.qz; C.fa = 'fermo'; C.sci = false; C.bastoni = 'neve'; C.visibile = true; C.guarda = 'tu'; C.spigolo = 0; C.uovo = false; C.v = 0; C.rotta = Math.atan2(d.x - C.x, C.z - d.z); C.y = this.M.altezza(C.x, C.z) + 0.05 + this.S.sopra(C.x, C.z); if (!C.gesto && !C.detto && d.caduta) C.fai('calma', 2.4) }
    else C.visibile = false
    if (Q.stato !== 'soccorre') this.accanto = false
  }
  /** Finito il percorso resta ancora un poco, poi non serve più. */
  resta(dt, d) { const C = this.C, r = Math.hypot(C.x - d.x, C.z - d.z); C.t += dt; if (C.fa === 'scia') { C.fa = 'fermo'; C.spigolo = 0; C.v = 0; C.bastoni = 'neve'; C.uovo = false; C.guarda = 'tu' } if (C.detto && (C.detto.t += dt) > C.detto.dura) C.detto = null; if (r > 60 && !this.coda.length) this.chiudi() }

  // ───────── Le mani e gli attrezzi, a piedi
  posa(F, p, dt) {
    const R = this.R; this.tiene = null; if (!R || ['salva', 'aiutata'].includes(R.stato)) { this.kp = 0; return } const L = R.lavoro, a = F.a, k = this.kp = limita((this.kp ?? 0) + dt * 3, 0, 1), piega = (c) => { a[1] -= 0.3 * c; a[2] += 0.12 * c; misto(F.su, [0, 0.72, -0.62], c); misto(F.fr, [0, -0.62, -0.74], c); F.te[0] += 12 * c }, mani = (p.mani ??= ['sciolta', 'sciolta'])
    if (!L) { if (R.stato !== 'cerca') return; misto(F.m[0], [a[0] - 0.12, a[1] + 0.36, a[2] - 0.42], k); misto(F.g[0], [-0.85, -0.6, 0.1], k); F.te[0] -= 15 * k; mani[0] = 'bastone'; this.tiene = { che: 'artva', m: F.m[0] }; return }
    const u = L.t / L.dura, w = liscio(0, 0.16, u) * (1 - liscio(0.9, 1, u))
    if (L.che === 'sonda') { const g = liscio(0.2, 0.42, u) * 0.5 + liscio(0.5, 0.75, u) * 0.5, y = 1.42 - 0.62 * g; piega(0.42 * g * w); misto(F.m[0], [-0.03, y - 0.3, -0.45], w); misto(F.m[1], [0.03, y, -0.45], w); misto(F.g[0], [-0.9, -0.3, 0.2], w); misto(F.g[1], [0.9, -0.2, 0.2], w); F.te[0] -= 12 * w; mani[0] = mani[1] = 'bastone'; this.tiene = { che: 'sonda', y: y + 0.55 } }
    else if (L.che === 'scava' || L.che === 'viso') {
      const pala = L.che === 'scava', d = this.gioco.d, c = Math.cos(d.rotta), s = Math.sin(d.rotta)
      const quota = (lato, avanti) => {
        const x = d.x + lato * c + avanti * s, z = d.z + lato * s - avanti * c
        return this.M.altezza(x, z) + this.S.sopra(x, z) - d.y
      }
      const ciclo = u * (pala ? 9 : 5), giro = Math.floor(ciclo), q = ciclo - giro
      const giu = liscio(0, .32, q) * (1 - liscio(.4, .62, q)), via = liscio(.42, .72, q) * (1 - liscio(.8, 1, q))
      const peso = liscio(0, .25, L.t - L.ripresa) * (1 - liscio(.93, 1, u))
      if (pala) {
        const scarto = .055 * Math.sin(giro * 2.4 + R.asse)
        const a = [.14 - .1 * via, .86 - .16 * giu + .06 * via, -.28 - .08 * giu]
        const b = [-.06 - .34 * via + scarto, .52 - .22 * giu + .22 * via, -.56 - .1 * giu]
        const punta = V(...b).sub(V(...a)).setLength(.865).add(V(...a))
        const dy = limita(quota(punta.x, -punta.z) - punta.y - .04, -.22, .32) * giu
        a[1] += dy; b[1] += dy
        piega((.62 + .3 * giu - .15 * via - dy * .5) * peso)
        misto(F.m[1], a, peso); misto(F.m[0], b, peso)
        misto(F.g[0], [-.95, .1, .1], peso); misto(F.g[1], [.95, .15, .3], peso)
        mani[0] = mani[1] = 'bastone'
        this.tiene = { che: 'pala', a: F.m[1], b: F.m[0], L, giro, tocca: peso > .9 && giu > .6 }
      } else {
        const lato = giro % 2 ? 1 : -1
        piega((1 + .15 * giu) * peso)
        for (let i = 0; i < 2; i++) {
          const segno = i ? 1 : -1, attiva = segno === lato
          const x = segno * (.14 + (attiva ? .13 * via : 0)), z = .57 + (attiva ? .12 * giu : 0)
          const y = limita(quota(x, z) + .16 - (attiva ? .15 * giu : 0), .06, .48)
          misto(F.m[i], [x, y, -z], peso); misto(F.g[i], [.95 * segno, .1, .3], peso)
        }
        if (peso > .9 && giu > .6) this.tiene = { che: 'mani', L, giro, lato, m: F.m[lato > 0 ? 1 : 0] }
      }
    }
    else { misto(F.m[1], [a[0] + 0.16, a[1] + 0.66, a[2] - 0.05], w); misto(F.g[1], [0.85, -0.5, -0.15], w); mani[1] = 'bastone'; this.tiene = { che: 'artva', m: F.m[1] } }
  }
  pezzo(che, dove) { const O = this.pezzi ??= {}; let o = O[che]; if (!o) { o = O[che] = new THREE.Mesh(FORME[che.replace(/2$/, '')](), this.mat ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 })); o.castShadow = true; o.frustumCulled = false } if (o.parent !== dove) dove.add(o); return o }
  /** Attrezzi e cuscino pronti dall'ingresso: nati al momento, la scheda li mostrerebbe in ritardo. */
  scalda() {
    if (this.caldi) return; this.caldi = true; for (const k of ['artva', 'sonda', 'pala', 'sonda2']) this.pezzo(k, this.M.scena).visible = false
    this.forma ??= cuscino(); this.stoffa ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide })
    for (const [g, m] of [[this.pezzi.artva.geometry, this.mat], [this.forma, this.stoffa]]) { const o = new THREE.Mesh(g, m); o.castShadow = true; chiede(o) } for (const o of this.S.daPreparare()) chiede(o)
  }
  attrezzi(tu) {
    for (const o of Object.values(this.pezzi ?? {})) if (o !== this.pezzi.sonda2) o.visible = false; const q = this.tiene; if (!q) return
    if (q.che === 'mani') { this.contatto(q.L, tu.gruppo.localToWorld(V(...q.m)), q.giro, q.lato); return }
    const o = this.pezzo(q.che, tu.gruppo); o.visible = true
    if (q.che === 'artva') { o.position.set(q.m[0] + 0.02, q.m[1] + 0.07, q.m[2] - 0.075); o.rotation.set(-0.75, 0, 0); o.scale.setScalar(1.25) } else if (q.che === 'sonda') { o.position.set(0, q.y, -0.45); o.rotation.set(0, 0, 0) }
    else { const a = V(...q.a), n = V(...q.b).sub(a).normalize(), x = V(1, 0, 0).addScaledVector(n, -n.x).normalize(), z = V().crossVectors(x, n.clone().negate()); o.position.copy(a); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, n.clone().negate(), z)); if (q.tocca) this.contatto(q.L, o.localToWorld(V(0, -.865, 0)), q.giro, -1) }
  }
  /** Mentre scavi e quando ti parla la camera si sposta di lato: se no la tua schiena copre lei. */
  regia(d, pos, mira) {
    const R = this.R, C = this.C, v = R && !d.caduta && (R.lavoro || ['scavata', 'viva', 'salva'].includes(R.stato)) && Math.hypot(d.x - R.x, d.z - R.z) < 2.6 ? { x: R.x, z: R.z } : this.L?.parla && C?.visibile ? C : null, ora = this.t, dt = limita(ora - (this.tCam ?? ora), 0, 0.1); this.tCam = ora
    if (v) this.verso = { x: v.x, z: v.z }; this.cam = limita((this.cam ?? 0) + (v ? dt : -dt) / 1.1, 0, 1); if (!this.cam || !this.verso) return; const k = this.cam * this.cam * (3 - 2 * this.cam), q = this.verso, ax = q.x - d.x, az = q.z - d.z, l = Math.hypot(ax, az) || 1, mx = d.x + ax * 0.55, mz = d.z + az * 0.55, y = d.y ?? this.M.altezza(d.x, d.z)
    const via = this.R ? 3.9 : 5.1, quota = y + (this.R ? .75 : 1.2)
    // Misura anche il tratto intermedio della dissolvenza, non solo il
    // posto finale. Se i due lati sono chiusi accorcia la distanza.
    const libero = (x,z,h) => {
      const n = Math.ceil(Math.hypot(x-mx,z-mz) / .32)
      for (let i = 1; i <= n; i++) {
        const f = i/n, X = mx + (x-mx)*f, Z = mz + (z-mz)*f
        if (this.M.urto?.(X,Z) || this.M.paese?.muro?.(X,Z) ||
            this.M.altezza(X,Z) + this.S.sopra(X,Z) + .18 > quota + (h-quota)*f) return (i-1)/n
      }
      return 1
    }
    let spazio = -1, px, pz, py
    const preferito = this.latoCam ?? 1
    for (const lato of [preferito,-preferito]) {
      const x = mx - az/l*via*lato - ax/l*.5, z = mz + ax/l*via*lato - az/l*.5
      const h = Math.max(y + 1.55, this.M.altezza(x,z) + this.S.sopra(x,z) + 1.1)
      const f = libero(x,z,h)
      if (f > spazio) { spazio = f; px = x; pz = z; py = h; this.latoCam = lato }
      if (f === 1) break
    }
    if (spazio < .2) return
    const x = pos.x + (px-pos.x)*k, z = pos.z + (pz-pos.z)*k, h = pos.y + (py-pos.y)*k
    const f = libero(x,z,h)
    if (f < .15) return
    pos.x = mx + (x-mx)*f; pos.z = mz + (z-mz)*f; pos.y = quota + (h-quota)*f
    mira.x += (mx-mira.x)*k; mira.z += (mz-mira.z)*k; mira.y += (quota-mira.y)*k
  }
  /** A ogni quadro, dopo la posa: il cuscino addosso e la sonda che resta piantata. */
  fotogramma() {
    const tu = this.X?.vivi?.scena?.tu; if (!tu) return; const Z = tu.zaino
    if (this.gonfio && Z?.osso && Z.pelle) { if (this.airDi !== Z) { this.airDi = Z; this.air?.removeFromParent(); const i = Z.pelle.skeleton.bones.indexOf(Z.osso), g = this.air = new THREE.Group(); Z.pelle.skeleton.boneInverses[i].clone().multiply(Z.pelle.bindMatrix).decompose(g.position, g.quaternion, g.scale); const m = new THREE.Mesh(this.forma ??= cuscino(), this.stoffa ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide })); m.castShadow = true; m.frustumCulled = false; g.add(m); Z.osso.add(g) } const k = this.gonfio, m = this.air.children[0]; this.air.visible = true; m.scale.set(0.35 + 0.65 * k, 0.45 + 0.55 * k, 0.3 + 0.7 * k); m.position.set(0, (1 - (0.45 + 0.55 * k)) * 1.3, -(1 - (0.3 + 0.7 * k)) * 0.16) } else if (this.air) this.air.visible = false
    if (this.fissa) { const o = this.pezzo('sonda2', this.M.scena); o.visible = true; o.position.set(this.fissa.x, this.M.altezza(this.fissa.x, this.fissa.z) + 1.75, this.fissa.z) } else if (this.pezzi?.sonda2) this.pezzi.sonda2.visible = false
  }
}
