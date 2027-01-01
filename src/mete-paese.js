// Perché uno in paese va in un posto: ha freddo ed entra in sala, ha fame e legge il menu, vuole vedere la valle, aspettare un amico, prendere il pulmino, tornare a casa.
// Qui ci sono solo le offerte del paese e che cosa si fa una volta lì; quanto pesa ogni bisogno sta in bisogni.js, chi cammina in gente-paese.js.
import { Bisogni, ambiente } from './bisogni.js'
import { panorama } from './voglie.js'
const GUSTI = { passeggia: { curioso: 1.4, compagnia: .7 }, parla: { compagnia: 1.7, curioso: .6 }, amici: { compagnia: 1.8, freddo: .8 }, sci: { stanco: 1.4, curioso: .5, compagnia: .7 }, auto: { stanco: 1.2, compagnia: .5 }, attesa: { freddo: 1.2 } }
/** I posti da cui si vede qualcosa: tre punti del piazzale dove si apre la valle, [x, z, verso], più uno di fianco alla scala da cui si guarda chi sale. */
export function viste(G) {
  const P = G.P, L = [], libero = (x, z, r) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (P.tipo(x + a, z + b) !== 5) return false; return true }
  for (let x = 214; x < 296; x += 4) for (let z = -1356; z < -1336; z += 4) { if (!libero(x, z, 2) || Math.hypot(x - 244, z + 1350) < 7) continue; const v = panorama((a, b) => G.mondo.altezza(a, b), x, z); let muro = false; for (let r = 2; r < 9; r++) if (P.tipo(x + Math.sin(v.dove) * r, z + Math.cos(v.dove) * r) === 0) muro = true; if (!muro) L.push([x, z, v.dove, v.vista]) }
  L.sort((a, b) => b[3] - a[3]); const S = []; for (const q of L) if (S.length < 3 && S.every((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) > 16)) S.push(q); return S
}
/** Come sta adesso, coi gusti del suo ruolo. */
export function comeSta(G, p) { const B = p.m.bisogni ??= new Bisogni(p.seme, GUSTI[p.d.ruolo] ?? {}); return B.passa(G.capo?.t ?? 0, ambiente(G.mondo)) }
/** Quanti stanno già lì o ci vanno. */
const folla = (G, p, nome) => G.gruppo.gente.reduce((n, q) => n + (q !== p && q.rif.stato === 'festa' && q.m.meta_ === nome ? 1 : 0), 0)
/** La prossima cosa da fare: passi per gente-paese.js, e il motivo in p.m.perche. */
export function prossima(G, p) {
  const m = p.m, c = p.corpo, B = comeSta(G, p), r = p.d.ruolo, h = B.A.h, x = c.x + G.ox, z = c.z + G.oz, M = G.mete, L = [], due = r === 'parla' || r === 'amici', fra = (a, b) => B.dado(a, b), chiusa = h < 5 || h >= 20
  if (m.scelta) { B.fatto(m.scelta); m.scelta = null }
  const metri = (n) => { const F = G.P.campo(n), i = F ? G.P.i(x, z) : -1, d = i < 0 ? Infinity : F.D[i]; return isFinite(d) ? d : Math.hypot(M[n][0] - x, M[n][1] - z) * 1.6 }
  const offre = (nome, dove, toglie, passi, peso = 1) => { if (M[dove]) L.push({ nome, dove, toglie, passi, peso: peso / (1 + .35 * folla(G, p, nome)), metri: metri(dove) }) }, va = (a, piu) => ({ k: 'vai', a, ...piu }), dentro = (t) => [va('sala'), { k: 'assente', da: 'sala', t }]
  if (!chiusa) {
    offre('scaldarsi', 'sala', { freddo: 1, stanco: .4 }, () => dentro(fra(25, 60)))
    offre('mangiare', 'sala', { fame: 1, freddo: .5 }, () => [...(G.giornata?.lavagna?.fuori ? [va('legge'), { k: 'legge', t: fra(6, 10) }] : []), ...dentro(fra(40, 80))])
  }
  if (G.giornata?.lavagna?.fuori) offre('il menu', 'legge', { fame: .35, curioso: .5 }, () => [va('legge'), { k: 'legge', t: fra(6, 11) }], .8)
  for (const [i, q] of (G.viste ?? []).entries()) offre('la vista ' + (i + 1), 'vista' + i, { curioso: .8, stanco: .2 }, () => [va('vista' + i, { largo: 1.8 }), { k: 'sta', t: fra(9, 24), verso: q[2], fa: due ? 'parla' : undefined }], .55 + .6 * q[3])
  if (M.funivia) offre('chi sale', 'funivia', { curioso: .7 }, () => [va('funivia', { largo: 1.4 }), { k: 'sta', t: fra(8, 20), a: M.scala, fa: due ? 'parla' : undefined }], .7)
  if (due) for (const n of ['angolo', 'parco', 'vista0']) offre('due chiacchiere ' + n, n, { compagnia: 1, stanco: .3 }, () => [va(n, { largo: 3 }), { k: 'sta', t: fra(25, 60), fa: 'parla' }], 1.2)
  else { // qualcuno fermo, con cui scambiare due parole: si va da lui, non in un punto
    let chi = null, d0 = 45, insieme = 0
    for (const q of G.gruppo.gente) {
      if (q === p || q.rif.stato !== 'festa' || q.d.capo !== undefined || q.m.storia ||
          q.rif.bambino || q.allarme || q.m.ospite || q.m.v > .15) continue
      const pausa = q.m.piano?.[q.m.n]
      if (pausa?.k !== 'sta' || pausa.con) continue
      const d = Math.hypot(q.corpo.x-c.x, q.corpo.z-c.z)
      const resta = pausa.t - q.m.f, passo = Math.max(.4, p.d.passo * .85)
      if (!(d > 3 && d < d0 && resta > d / passo + 4)) continue
      // Usa la stessa strada che farà davvero. Una casa fra due amici
      // può rendere troppo lungo il giro anche se si vedono da vicino.
      const via = G.strada2({ d: p.d, m: {} }, {a:'amico',chi:q}, x, z)
      if (!via?.length) continue
      let lunghezza = 0
      for (let i=1; i<via.length; i++) {
        const a = via[i-1], b = via[i]
        if (!Number.isFinite(G.P.dritto(a,b))) { lunghezza = Infinity; break }
        lunghezza += Math.hypot(b[0]-a[0], b[1]-a[1])
      }
      const tempo = resta - lunghezza / passo
      if (tempo < 4 || lunghezza >= d0) continue
      chi = q; d0 = lunghezza; insieme = tempo
    }
    if (chi) L.push({ nome: 'un amico', dove: 'amico', toglie: { compagnia: 1 }, metri: d0, passi: () => {
      chi.m.ospite = p
      return [va('amico', { chi }), { k: 'sta', t: Math.min(insieme, fra(10,22)), con: chi, fa: 'parla' }]
    } })
  }
  // andarsene: col pulmino, con la macchina o a piedi; quando si è fatto quello che c'era da fare, o viene sera
  const giro = Math.min(1, B.fatti.length / 5), casa = .35 + .8 * giro + 1.6 * B.A.sera
  if (p.m.auto) offre('la macchina', 'parco', { via: 1 }, () => [va('auto'), { k: 'sale' }], casa * 1.4)
  else { offre('il pulmino', 'fermata', { via: 1, stanco: .5 }, () => [va('fermata', { largo: 2.2 }), { k: 'bus' }, { k: 'assente', da: 'bus', t: fra(20, 50) }], casa); for (const n of ['ovest', 'est']) offre('casa', n, { via: 1 }, () => [va(n), { k: 'assente', da: 'bordo', t: fra(20, 60) }], casa) }
  const o = B.scegli(L, -9) ?? L[0]; m.scelta = o; m.meta_ = o.nome; m.perche = o.nome; if (o.nome === 'casa' || o.nome === 'il pulmino' || o.nome === 'la macchina') { B.fatti.length = 0; B.v.via = 1 } return o.passi()
}
