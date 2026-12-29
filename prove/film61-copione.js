// La stessa scena in Node e nella palestra di gente.html. Tutta la discesa
// passa dal passo del gioco, inclusi i rapporti tra i membri della famiglia.
// Il numero è il passo fra due scatti nella simulazione a 60 Hz.
export const scene61 = {
  famiglia: { passo: 24, fotogrammi: 45, seme: 713 },
  principiante: { passo: 12, fotogrammi: 40, seme: 114 },
  taglio: { passo: 8, fotogrammi: 40, seme: 227 }
}

export function film61(A, azione = 'famiglia') {
  const famiglia = azione === 'famiglia'
  let seme = scene61[azione].seme
  function fissa(fn) {
    const prima = Math.random
    Math.random = () => (seme = seme * 16807 % 2147483647) / 2147483647
    try { return fn() } finally { Math.random = prima }
  }
  for (const n of A.lista) A.spegni(n)
  // Una sola selezione per tutte le scene. Gli indici restano gli stessi
  // anche riprendendo un solo episodio. L'indice dispari veste la bambina.
  const elenco = A.film61 ??= fissa(() => {
    const prendi = (ruolo, numero, indole) => {
      A.aggiungi(ruolo, numero, { indole })
      const n = A.lista.at(-1)
      n.stoffa = A.F.corporatura(n.i, n.taglia)
      return n
    }
    if (A.lista.length % 2) prendi('scia', 0, 'tranquillo')
    return {
      famiglia: [prendi('gruppo', 2, 'tranquillo'), prendi('gruppo', 6, 'bimbo'), prendi('gruppo', 0, 'esperto')],
      principiante: [prendi('scia', 1, 'imbranato')],
      taglio: [prendi('scia', 4, 'velocista')]
    }
  })
  seme = scene61[azione].seme
  const sciatori = elenco[azione], capo = sciatori[0]
  A.quanta.passo = () => {} // nessun passante nella ripresa
  A.t = A.corpi.giro = 0
  A.fermiPronti = A.nati = false
  A.d = null
  A.posti = []
  const G = A.compagnie
  G.lista = []
  G.tic = 0
  G.attesa = Infinity
  const p = { q: 0, s: 80 }, [x,z] = A.percorsi[0].p(p.s)
  const d = { x: x + 34, z, y: A.altezza(x,z), rotta: 0, v: 0, a: true }
  fissa(() => {
    if (famiglia) {
      const scegli = G.scegli, punto = A.quanta.punto
      G.scegli = () => ['famiglia', sciatori]
      A.quanta.punto = () => p
      try {
        if (!G.nasce(d,true) || G.lista[0]?.membri.length !== sciatori.length) throw Error('Famiglia incompleta')
      } finally { G.scegli = scegli; A.quanta.punto = punto }
    } else if (!A.semina(capo,d,0,true,p)) throw Error('Sciatore assente')
    for (const n of sciatori) {
      A.posa(n,n.x,n.z,n.yaw,.03)
      A.muovi(n,0)
      n.g.visible = true
    }
  })
  const gruppo = G.lista[0]
  function passo() {
    fissa(() => {
      // La persona che gioca è fuori campo. La camera può avvicinarsi
      // senza alterare la traiettoria con le distanze di sicurezza.
      d.x = capo.x + 34; d.z = capo.z; d.y = capo.y
      if (gruppo) G.passo(1/60,d,false) // la palestra non genera gruppi da sé
      A.passo(1/60,d)
      for (const n of sciatori) if (!n.vivo || !Number.isFinite(n.x+n.y+n.z+n.yaw+n.vc)) {
        throw Error(azione + ' fuori pista, t=' + A.t + ' soggetto ' + n.i)
      }
    })
  }
  return { sciatori, passo, gruppo }
}

// Ripresa dalla valle. Con la famiglia ci si sposta verso il centro della
// pista per tenere distinti i profili dei tre sciatori in fila. La camera
// segue la neve, non il rollio degli sci. Le misure includono punte e code.
export function occhio61(c, azione, gruppo, sciatori, centro) {
  const famiglia = !!gruppo, taglio = azione === 'taglio'
  const lato = famiglia ? gruppo.lezione?.lato ?? 1 : taglio ? 1 : -1
  const V = () => c.position.clone().setScalar(0)
  const direzione = V().set(lato * (famiglia ? .88 : taglio ? .42 : .22), famiglia ? .23 : .12, famiglia ? -.46 : -.9).normalize()
  const destra = V().crossVectors(c.up,direzione).normalize(), alto = V().crossVectors(direzione,destra)
  const mira = V(), mezzo = V(), v = V()
  c.fov = famiglia ? 33 : 29
  c.near = .06
  c.updateProjectionMatrix()
  const ty = Math.tan(c.fov * Math.PI / 360) * .85, tx = ty * c.aspect
  let distanza = 0
  return () => {
    mezzo.setScalar(0)
    for (const n of sciatori) mezzo.add(n.g.position)
    mezzo.divideScalar(sciatori.length)
    mezzo.y += famiglia ? .74 : taglio ? .68 : .81
    if (!famiglia) mezzo.x += Math.max(-1.25,Math.min(1.25,(centro(-mezzo.z)-mezzo.x)*.25))
    // L'inerzia riguarda solo la carrellata dello studio a 60 Hz.
    mira.lerp(mezzo,distanza ? .18 : 1)
    let minimo = famiglia ? 8 : taglio ? 6.7 : 5.7
    for (const n of sciatori) {
      for (const z of [-1,0,1]) {
        v.set(0, z ? .05 : n.bimbo ? 1.37 : 1.83, z).applyQuaternion(n.g.quaternion).add(n.g.position).sub(mira)
        minimo = Math.max(minimo, v.dot(direzione) + Math.max((Math.abs(v.dot(destra))+.48)/tx, (Math.abs(v.dot(alto))+.14)/ty))
      }
    }
    distanza = Math.max(minimo,distanza + .045*(minimo-distanza))
    c.position.copy(mira).addScaledVector(direzione,distanza)
    c.lookAt(mira)
    c.updateMatrixWorld()
    return mira
  }
}
