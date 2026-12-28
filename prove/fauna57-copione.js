// Copione condiviso fra le misure Node e la ripresa in prove/animali.html.
// Solo lo stimolo è imposto. Avanzamento, sterzo, passo, battito delle ali
// e matrici sono quelli di Animali e della specie caricata dal gioco.
export function fauna57(Animali, X, nome, distanza, fase = 0, studio = {}) {
  const niente = () => {}, zero = () => 0
  const A = Object.assign(Object.create(Animali.prototype), {
    mondo: { urto: niente }, disegno: { specie: new Map([[nome, X]]) },
    pensa: niente, margine: zero, suolo: zero, affonda: zero,
    me: { x: 0, y: 0, z: 0, v: 0, rotta: 0 }, t: 0,
    tracce: { metti: niente }, sp: { lancia: niente },
    voci: { aquila: niente, gracchio: niente }
  })
  const { x = 0, z = 0, suolo = zero } = studio
  A.suolo = suolo
  let seme = 713 + fase
  const dado = () => (seme = seme * 16807 % 2147483647) / 2147483647
  const g = { x, z, lista: [], vola: 1e6 }
  const b = A.nuovo(nome, x, z, dado, g), { C, S } = b
  g.lista.push(b)
  const vola = X.F.uccello, r = nome === 'aquila' ? 60 : 16
  b.k = C.k = 1
  Object.assign(b, { t: 0, base: .3, fiato: 1e6, rotta: 0, attesa: 1e6, fondo: 0, fondoVero: 0, segnato: true })
  C.t = 0
  if (vola) {
    Object.assign(b, { x: x + r, z, y: suolo(x, z) + 30, vx: 0, vy: 0, vz: nome === 'aquila' ? 12 : 7, inAria: true, fase: 0, senso: 1, r, q: 30 })
    C.w = 0
    C.posa(b.x, b.z, 0, b.y)
  } else {
    Object.assign(b, { v: S.corre, vuole: S.corre, stato: 'fugge', andatura: S.corsa })
    C.fase = .325
    C.posa(x, z, 0)
  }
  function passo(dt, metri = distanza, velocita = S.corre) {
    A.me.x = b.x + metri; A.me.z = b.z; A.t += dt
    if (vola) A.vola(b, dt)
    else {
      b.verso = .63 * Math.sin(A.t * 1.12)
      // Nello studio sulla neve teniamo la velocità imposta anche
      // in salita, così la camera percorre la stessa strada su entrambi.
      const salita = Math.min(1, Math.max(0, Math.tan(C.beccheggio)))
      b.vuole = velocita / (1 - salita * (S.cerca === 'su' ? .25 : .55))
      A.uno(b, dt)
    }
    return b
  }
  return { A, b, C, passo }
}
