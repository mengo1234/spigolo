// Conti sulle repliche: sfasamento, somiglianza, ampiezza, tremolio, scatti.

export const media = (v) => v.reduce((a, b) => a + b, 0) / (v.length || 1)
export const dev = (v) => { const m = media(v); return Math.sqrt(media(v.map((q) => (q - m) ** 2))) }
/** Valore della serie [[t, v]...] (t crescenti) all'istante t. */
export function a(S, t) { let i = 0, j = S.length - 1; if (t <= S[0][0]) return S[0][1]; if (t >= S[j][0]) return S[j][1]; while (j - i > 1) { const k = (i + j) >> 1; if (S[k][0] <= t) i = k; else j = k } return S[i][1] + (S[j][1] - S[i][1]) * (t - S[i][0]) / (S[j][0] - S[i][0]) }
export function sfasamento(vero, visto, da, fino) {
  const V = visto.filter(([t]) => t >= da && t <= fino); let meglio = { c: -2 }
  for (let L = -60; L <= 400; L += 2) {
    const x = V.map(([t]) => a(vero, t - L)), y = V.map((q) => q[1]), mx = media(x), my = media(y); let n = 0, p = 0, q = 0
    for (let i = 0; i < x.length; i++) { n += (x[i] - mx) * (y[i] - my); p += (x[i] - mx) ** 2; q += (y[i] - my) ** 2 }
    const c = n / Math.sqrt(p * q || 1); if (c > meglio.c) meglio = { c, L, guadagno: n / (p || 1) }
  }
  return meglio
}
/** Ripassa un nastro nella lettura del corpo come farebbe il gioco: la posa arriva `ritardo` ms dopo lo scatto, si disegna a 60 al secondo. */
export function replica(nastro, { Corpo, Tubo }, { ritardo = 60, hz = 60, alza = 0 } = {}) {
  const c = new Corpo(), T = new Tubo(), out = [], misure = [], dritto = [], sci = [], passo = 1000 / hz; let i = 0, ultima = 0, fluida = null
  const fine = nastro.righe.at(-1).t
  for (let t = 0; t <= fine; t += passo) {
    while (i < nastro.righe.length && nastro.righe[i].t + ritardo <= t) {
      const r = nastro.righe[i++], l = c.leggi(r.punti, r.mondo, nastro.aspetto, r.t); if (!l) { misure.push([r.t, null]); continue }
      if (r.t > 500 && r.t < 1450) { const g = c.grezze(l); if (Math.abs(g.giroSpalle) < 60 || !dritto.length) dritto.push(g) } // come nel gioco: di spalle non si calibra
      if (r.t >= 1450 && !c.dritto) c.calibraDritto(dritto, alza)
      if (r.t > 3000 && r.t < 3950) sci.push(c.grezze(l))
      if (r.t >= 3950 && !c.sci) c.calibraSci(sci)
      const m = c.misura(l); if (m) misure.push([r.t, T.vedi(m) ?? m, l])
    }
    fluida = T.mostra(t, passo / 1000, c); if (fluida) out.push([t, { ...fluida, braccia: { ...fluida.braccia, sottoS: [...fluida.braccia.sottoS] } }])
    ultima = t
  }
  return { out, misure, corpo: c }
}
/** I gradi veri come li può vedere una fotocamera: quanto ti pieghi rispetto a come stai dritto (l'attore dritto ha già 20° nelle
 *  ginocchia), e il busto misurato alle spalle del corpo che si vede, che si chinano 0,7 volte il numero dato all'attore. */
export function vera(righe) {
  const d = righe.filter((r) => r.t > 500 && r.t < 1450), p0 = media(d.map((r) => (r.vero.piegaS + r.vero.piegaD) / 2)), R = Math.PI / 180, k = Math.cos(p0 / 2 * R)
  const rel = (p) => 2 * Math.acos(Math.min(1, Math.cos(p / 2 * R) / k)) / R
  for (const r of righe) r.vero = { ...r.vero, piegaS: rel(r.vero.piegaS), piegaD: rel(r.vero.piegaD), bustoAvanti: r.vero.bustoAvanti * 0.7 }
  return righe
}
/** Media della serie fra due istanti. */
export const medio = (S, da, a) => media(S.filter(([t]) => t >= da && t <= a).map((q) => q[1]))
