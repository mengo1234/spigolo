// Un solo atleta in pista. Stesso copione in prove/gente.html (palestra.A)
// e nel collaudo Node. Disattiva solo il ripopolamento e ripristina il caso
// alla fine di ogni passo per non influire sugli altri lavori della pagina.
export function pista56(A, distanza = 150, indice = 0) {
  let seme = 713
  const dado = () => (seme = seme * 16807 % 2147483647) / 2147483647
  const fissa = f => { const caso = Math.random; try { Math.random = dado; return f() } finally { Math.random = caso } }
  for (const q of A.lista) A.spegni(q)
  A.t = 0
  A.quanta.passo = () => {}
  const n = A.lista[indice]
  n.indole = 'esperto'
  fissa(() => {
    A.parte(n, 0, 10, 2)
    Object.assign(n, { blend: 0, scarto: 0, amp: 2.25, onda: 21, v: 8, vc: 8, di: 8, acc: 0, fase: .85 })
    const [x, z, tx, tz] = A.dove(n, n.s)
    A.posa(n, x, z, Math.atan2(tx, tz), .03)
    A.muovi(n, 0)
    n.g.visible = true
  })
  const passo = (dt, metri = distanza) => fissa(() => {
    A.passo(dt, { x: n.x + metri, y: n.y, z: n.z, rotta: 0, a: true, v: 0 })
    if (!n.vivo) throw Error('Sciatore uscito dalla pista, s=' + n.s)
    return n
  })
  return { n, passo }
}
