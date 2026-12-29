// Una riga di Persone in isolamento. Il test Node e la sala di posa usano
// la stessa strada, gli stessi tempi, la stessa mano e la stessa bevanda.
export function folla58({ Persone, Persona, Gruppo, Via, QUALITA }, K, THREE, azione, metri, livello = 'media', i = 0, cose) {
  const niente = () => {}, P = Object.assign(Object.create(Persone.prototype), {
    Q: QUALITA[livello], t: 0, fumo: null, schizzi: { butta: niente },
    riparo: { pensa: () => false, gesto: niente },
    cose: cose || { metti: niente, nascondi: niente }
  })
  const g = new Gruppo(P, { G: new THREE.Group(), nome: 'prova', musica: true, gente: [] })
  g.angolo = 0; g.eroe.set(60, 0, 60)
  const d = { tipo: 'montanaro', x: 0, z: 0, fa: azione, senzaFila: true }
  if (azione === 'passo') {
    d.fa = 'sta'; d.via = new Via([[0, 0], [0, 100]], false); d.v = 1.2
  }
  if (azione === 'brinda') {
    d.fa = 'parla'; d.cose = [['R', 'boccale']]
    d.m = { bicchiere: 1, punto: { x: -.25, y: 1.52, z: .51 } }
  }
  const p = new Persona(g, d, 134 + i * 17)
  p.riga = i; p.resto = 0; g.gente.push(p)
  if (d.cose) p.cose.push({ lato: 'R', tipo: 'boccale', h: cose ? cose.prendi('boccale') : { v: {} } })
  function passo(dt, distanza = metri) {
    P.t += dt
    K.comune.ora.value = P.t
    p.dist = distanza
    const l = distanza < P.Q.d0 ? 0 : distanza < P.Q.d1 ? 1 : distanza < P.Q.d2 ? 2 : 3
    if (p.liv !== l && p.mix >= 1) { p.nuovo = l < 2; p.prima = p.liv; p.liv = l; p.mix = 0 }
    p.mix = Math.min(1, p.mix + dt / .28)
    if (d.cose) {
      const t = (P.t + .5) % 12
      d.fa = t < 2 ? 'parla' : t < 10 ? 'brinda' : 'beve'
      p.m.fase = Math.max(0, Math.min(1, (t - 2) / 8))
    }
    P.muovi(p, dt, 2 * P.t, false, false)
  }
  return { P, p, g, passo, c: p.corpo }
}
