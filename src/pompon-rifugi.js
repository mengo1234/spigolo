import { caso } from './banco.js'

// La radice resta nel nucleo. I cinque fili di ogni mazzetto si piegano
// insieme, poi si separano sulle punte con ricci di apertura diversa.
export function apriFili(peli, n, r, seme) {
  for (let i = 0; i < n; i += 5) {
    const m = i / 5, a = m * 2.39996
    const x = Math.cos(a), z = Math.sin(a)
    const verso = caso(m, seme + 51) - .5
    const caduta = .10 * (caso(m, seme + 52) - .5)
    for (let j = 0; j < 5 && i + j < n; j++) {
      const filo = peli[peli.length - n + i + j]
      const piega = .21 * verso + .032 * (j - 2)
      const riccio = caso(i + j, seme + 53) - .5
      filo.giu[0] -= r * z * piega
      filo.giu[1] += r * (caduta + .072 * riccio)
      filo.giu[2] += r * (x * piega - .055)
      filo.l *= 1 + .085 * riccio
    }
  }
}

// A distanza il volume comprende anche le punte cadenti. Il rilievo si
// estingue ai poli, dove tutti i meridiani devono incontrarsi.
export function sagomaPompon(palla, O, r, col, seme) {
  const passo = (u, v) => caso(Math.round(u * 12) % 12 + seme, Math.round(v * 8))
  palla.stendi(12, 8, (u, v) => {
    const a = (u === 1 ? 0 : u) * 2 * Math.PI, h = Math.cos(v * Math.PI)
    const w = v === 1 ? 0 : Math.sin(v * Math.PI)
    const s = r * (1.215 + .12 * w * (passo(u, v) - .5))
    return [O[0] + s * w * Math.cos(a), O[1] + s * h * .965 - r * .11,
      O[2] + s * w * Math.sin(a) + r * .06]
  }, undefined, (u, v) => col.map(x => x * (.77 + .30 * Math.sin(v * Math.PI) * (passo(u, v) - .5))), { giro: true })
  // Una normale per polo evita la raggiera di riflessi in luce radente.
  for (let i = 0; i <= 12; i++) {
    palla.N.fill(0, i * 3, i * 3 + 3)
    palla.N[i * 3 + 1] = 1
    const k = palla.N.length - (i + 1) * 3
    palla.N.fill(0, k, k + 3)
    palla.N[k + 1] = -1
  }
}
