// Comandi di AltriSciatori per un tratto uniforme senza ostacoli.
// Due curve successive, una destra e una sinistra. Il primo frame è un cambio.
export function arcoPista(liv, t, ampiezza = 1) {
  const v = [3.4,6,10][liv], durata = [10,4,2.4][liv]
  const onda = v * durata, fase = 0, s = v * t
  const p = s * 6.283 / onda, a = [.16,.2,.24][liv]
  const amp = ampiezza * onda / (6.283 * v * a)
  const curva = ampiezza * Math.sin(p)
  const n = { v, vc: v, onda, fase, amp, s, curva, blend: 0, liv, tipo: ['prudente','tranquillo','esperto'][liv] }
  const pos = x => Math.max(0,x), lim = x => Math.min(1,Math.max(-1,x))
  if (!liv) {
    n.plow = pos(.85 - Math.abs(curva))
    return { n, mosse: [0,0,n.plow,0,{ plowD: pos(curva), plowS: pos(-curva) }] }
  }
  const busto = lim(Math.atan(ampiezza / (v*a) * Math.cos(p)) / .6) * (liv === 2 ? .55 : .9)
  const alto = (1-Math.abs(curva)/Math.max(.3,ampiezza))**2 * (liv === 2 ? .45 : .75) * ampiezza
  const altro = { alto, busD: pos(busto), busS: pos(-busto) }
  const punta = pos(1 - Math.abs(Math.sin(p+.4))/.45) * Math.sign(Math.cos(p+.4)) * Math.min(1,ampiezza*2)
  if (liv === 2) Object.assign(altro, { condD: pos(curva), condS: pos(-curva) })
  return { n, mosse: [liv === 2 ? 0 : curva, punta, 0, 0, altro] }
}
