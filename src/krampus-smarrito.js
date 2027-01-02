// Uno di loro si è perso in pista (quasi sempre Lumpi). Sta di traverso con la mano sopra gli occhi e cerca la strada; se arrivi fa finta di niente. Ti fermi lì accanto: ci pensa, e ti viene dietro nelle tue tracce.
// Ti aspetta se ti fermi, si ferma se cadi, e se lo semini si perde di nuovo. Quando riconosce la strada ti ringrazia e va per conto suo: da quel giorno ti rispetta di più.
// Qui c'è chi decide, senza grafica (prove/krampus-smarrito.mjs). Usa lo stesso gancio della gara (k.gara): la velocità la muove krampus-giornata.js, la posa krampus-gara-posa.js.
import { lungo } from './comparse.js'
const { hypot, abs, min, max } = Math, lim = (v, a, b) => min(b, max(a, v))

/** vede: metri a cui si accorge di te; presso: quanto vicino devi fermarti; fermo: m/s sotto cui sei fermo; dietro: metri a cui ti segue; perde: metri oltre cui ti ha perso; strada: metri dopo cui sa dov'è. */
export const SMARRITO = { vede: 14, presso: 7, fermo: 1.5, dietro: 6.5, perde: 48, strada: 260, guarda: 70 }

export class Smarrito {
  constructor(K) { this.K = K; let n = 9203; this.caso = K.caso === Math.random ? Math.random : () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296; this.da = null }
  tra(a, b) { return a + (b - a) * this.caso() }
  passo(dt, occupato = false) {
    const K = this.K, tu = K.tu; if (!tu || !(dt > 0)) return; let q
    for (const k of K.L) {
      const G = k.gara?.segue && !k.gara.caduto && !k.gara.salto ? k.gara : null; if (k.stato !== 'scia' || k.nascosto || !k.perso && !G) { if (G) k.gara = null; continue }
      const l = hypot(k.x - tu.x, k.z - tu.z); if (l > SMARRITO.guarda && !(G?.fase === 'segue')) { if (G) k.gara = null; continue }
      if (!G) { if (k.gara) K.gara.smette(k); k.gara = { segue: true, fase: 'solo', t: 0, v: 0, l: k.l, uovo: 0, sguardo: 0, gesto: null, poi: this.tra(.5, 2), vicino: 0, traccia: [], lontano: 0 } }
      if (q === undefined) { const via = K.banda.via; q = via && !tu.piedi ? lungo(via, tu.x, tu.z, this.da) : null; this.da = q?.s ?? null; if (q && abs(q.l) > 18) q = null }
      this.uno(k, k.gara, dt, l, q, tu, occupato); const g = k.gara?.gesto; if (g && (g.t += dt) > g.dura) k.gara.gesto = null
    }
  }
  gesto(k, nome, dura) { const G = k.gara; if (G.gesto) return false; G.gesto = { nome, t: 0, dura, lato: this.caso() < .5 ? 0 : 1 }; this.K.manda('smarrito', k, { che: nome }); return true }
  uno(k, G, dt, l, q, tu, occupato) {
    const K = this.K, B = K.banda, v = K.accorge.v.v; G.t += dt; const occhi = (a) => { G.sguardo += (a - G.sguardo) * min(1, dt * 5) }, giu = tu.giu || tu.terra
    if (G.fase !== 'segue' && G.fase !== 'grazie' && G.fase !== 'affianca') {
      if (!k.perso) { k.gara = null; return } // l'ha trovato uno dei suoi
      k.traverso = true
      if (G.fase === 'solo') { occhi(0); if ((G.poi -= dt) < 0 && this.gesto(k, 'cerca', this.tra(3, 4.4))) G.poi = this.tra(5, 9); if (l < SMARRITO.vede && K.M.libera(k.x, k.z, tu.x, tu.z)) { G.fase = 'finge'; G.t = 0; G.gesto = null; G.poi = .35; G.vicino = 0 } return }
      if (G.fase === 'finge') { // ti ha visto: guarda altrove, e ogni tanto con la coda dell'occhio controlla se sei ancora lì
        if (l > SMARRITO.vede * 1.6) { G.fase = 'solo'; G.poi = 1; return } const sbircia = (G.t % 3.4) > 2.5; occhi(sbircia ? .8 : 0); if ((G.poi -= dt) < 0 && this.gesto(k, 'niente', 3)) G.poi = this.tra(3.5, 6)
        G.vicino = l < SMARRITO.presso && v < SMARRITO.fermo && !giu && !occupato ? G.vicino + dt : max(0, G.vicino - dt); if (G.vicino > 1.3) { G.fase = 'pensa'; G.t = 0; G.gesto = null; G.fino = this.tra(.9, 1.7) } return }
      occhi(1); if (l > SMARRITO.vede) { G.fase = 'finge'; return } if (G.t < G.fino || !q || giu) return
      k.perso = false; k.preso = true; k.ansia = 0; k.traverso = false; k.prova = B.t + 400; G.fase = 'segue'; G.t = 0; G.da = null; G.traccia = [{ s: q.s, l: q.l }]; G.gesto = null; this.gesto(k, 'cenno', 1.5); K.manda('smarritoSegue', k, {}); return
    }
    if (G.fase === 'affianca' || G.fase === 'grazie') { // ti viene di fianco e un po' avanti, dove lo vedi, e solo lì ti ringrazia
      const gap = q ? q.s - k.s : 0, lato = G.lato ??= (q && abs(q.l) > 4 ? -Math.sign(q.l) : k.l >= (q?.l ?? 0) ? 1 : -1); G.l = lim((q?.l ?? k.l) + lato * 2.9, -9, 9); G.v = q ? lim(v + (gap + 4.2) * .6, v < 1 ? 0 : 2, k.chi.scia + 6) : k.chi.scia * .6; G.forte = v < 2
      if (G.fase === 'affianca') { occhi(gap < 3 ? 1 : .2); if (gap < -2.6 || G.t > 12 || !q || giu) { G.fase = 'grazie'; G.t = 0; G.gesto = null; this.gesto(k, 'grazie', 2.8); K.G.ricorda(k.id, 1, 'krampus'); K.manda('smarritoCasa', k, {}) } return }
      occhi(1); if (G.t > 3.2) { k.gara = null; k.gara_ = K.t + 90 } return }
    // ti viene dietro passando dove sei passato tu
    const T = G.traccia; if (q) { G.da ??= q.s; const u = T.at(-1); if (q.s > u.s + .8) { if (q.s - u.s > 30) T.length = 0; T.push({ s: q.s, l: q.l }) } } const qui = k.s + k.v * .55 /* legge la traccia un po' più avanti, se no taglia le curve */; while (T.length > 1 && T[1].s < qui) T.shift()
    const gap = q ? q.s - k.s : G.gap ?? 20; G.gap = gap; if (T.length > 1 && T[0].s <= qui) { const [a, b] = T; G.l = a.l + (b.l - a.l) * lim((qui - a.s) / (b.s - a.s || 1), 0, 1) } else if (T.length) G.l += (T[0].l - G.l) * min(1, dt * 1.5)
    if (gap < 4) G.l = (q?.l ?? 0) + (k.l >= (q?.l ?? 0) ? 2.4 : -2.4) // non ti monta sugli sci
    const fermo = !q || giu || v < 1; G.v = lim((q ? v : 0) + (gap - SMARRITO.dietro) * .5, 0, k.chi.scia + 5); if (fermo && gap < SMARRITO.dietro + 1) G.v = 0; G.forte = v < 2 && gap < 14; occhi(gap > 14 || v < 2 ? 1 : .15); G.uovo += ((v > 12 ? .5 : 0) - G.uovo) * min(1, dt * 2)
    if ((G.poi -= dt) < 0) { G.poi = this.tra(6, 11); if (gap > 20) this.gesto(k, 'aspetta', 2) }
    G.lontano = l > SMARRITO.perde || !q ? G.lontano + dt : 0; if (l > SMARRITO.perde * 1.6 || G.lontano > 5) { Object.assign(G, { fase: 'solo', t: 0, v: 0, uovo: 0, gesto: null, poi: 2.5, lontano: 0 }); k.perso = true; k.persoDa = B.t; k.preso = false; this.gesto(k, 'aspetta', 2.2); K.manda('smarritoAncora', k, {}); return }
    if (gap < 24 && (G.da !== null && k.s - G.da > SMARRITO.strada || k.s > B.via.lunga - 70)) { /* solo se sei ancora lì con lui */ G.fase = 'affianca'; G.t = 0; G.lato = null; G.gesto = null; G.uovo = 0 }
  }
}
