// Accessori meccanici montati sui pezzi dell'arco, nello stesso Banco.
// Quote in metri. Il perno coincide con quello usato da muoviBacchette.
const PI = Math.PI
const nero = '#23262a', acciaio = '#b4babf', gomma = '#17191b'
export function supportoPartenza(B, x, y, z, lato) {
  // Il guscio del sensore si apre sul davanti. Spie e viti sul coperchio.
  const c = x + lato * .011, a = x - lato * .05, quota = B.suolo(a, z + .06) + .5
  B.con(nero, 'vernice').scatola([.068, .119, .077], [c, quota + .018, z + .063], null, .011)
  B.con('#393f43', 'pvc').scatola([.064, .109, .01], [c, quota + .018, z + .103], null, .004)
  B.con('#121518', 'gomma').scatola([.043, .021, .006], [c, quota + .033, z + .109], null, .002)
  for (const i of [-1, 1]) {
    const segno = i < 0 ? '#39785a' : '#de932c'
    B.con(segno, 'vetro').tornio([[.005, 0], [.005, .002], [.0035, .003], [0, .0037]],
      9, [c + i * .01, quota + .033, z + .111], [PI / 2])
    for (const j of [-1, 1]) {
      const px = c + i * .021, py = quota + .018 + j * .043
      B.con(acciaio, 'zinco').tornio([[.0038, 0], [.0038, .002], [0, .0025]], 6, [px, py, z + .107], [PI / 2])
    }
  }
  // Arco libero di 86°. Due orecchie fissano il perno sopra e sotto il
  // mozzo mobile alto 60 mm, lasciando 2 mm d'aria su ogni lato.
  B.con(acciaio, 'alluminio').tornio([[.017, -.060], [.017, .078], [.014, .08], [0, .08]], 12, [a, quota, z + .06])
  for (const i of [-1, 1]) {
    B.con('#515861', 'vernice').scatola([.077, .016, .053], [a + lato * .024, quota + .04 * i, z + .06], null, .005)
    B.con('#8c959f', 'zinco').tornio([[.019, -.004], [.022, -.002], [.022, .003], [.015, .005]], 10, [a, quota + .053 * i, z + .06])
  }
  B.con('#42474d', 'zinco').tornio([[.014, .079], [.014, .087], [.011, .089], [0, .089]], 6, [a, quota, z + .06])
  // Guarnizione alla sommità del palo e bordo che trattiene la calotta.
  B.con('#21272b', 'gomma', .1).tornio([[.053, .561], [.057, .564], [.057, .577], [.052, .58]], 14, [x, y, z])
}

export function astaPartenza(B) {
  // Stessa punta delle aste da 44 cm più il terminale arrotondato.
  const asse = [0, 0, -PI / 2]
  B.con('#c9ced2', 'alluminio').tornio([[.012, .018], [.012, .038], [.0075, .05], [.0075, .313]], 8, [0, 0, 0], asse)
  B.con('#d9541a', 'gomma').tornio([
    [.0074, .298], [.012, .301], [.013, .307], [.013, .419],
    [.014, .424], [.014, .436], [.011, .441], [0, .4445],
  ], 9, [0, 0, 0], asse)
  B.con('#f3f2ec', 'rifrangente').tornio([[.0136, .322], [.0136, .342]], 9, [0, 0, 0], asse)
  B.con(nero, 'vernice').tornio([[.016, -.030], [.0225, -.026], [.0225, .026], [.016, .030]], 12)
}

export function piedeTreppiede(B, x, y, z, ax, ay, az) {
  const punto = k => [x + ax * k, y + .66 + (ay - y - .66) * k, z + az * k]
  // Fermo di blocco e guida del tubo telescopico.
  B.con('#879096', 'alluminio').tubo([punto(.05), punto(.58)], .014, 8, { tappi: false })
  B.con(gomma, 'gomma').tubo([punto(.52), punto(.57), punto(.585), punto(.60)], t => t > .7 ? .014 : .019, 8)
  const [X, , Z] = punto(.93), Y = B.suolo(X, Z)
  B.con(nero, 'pvc', .24).tornio([[.042, -.03], [.042, .004], [.03, .012], [.014, .017]], 9, [X, Y, Z])
}

export function staffaFotocellula(B, x, y, z, lato) {
  // Testa del treppiede, snodo orientabile e slitta della fotocellula.
  B.con(nero, 'vernice').tornio([[.016, .61], [.044, .614], [.044, .651], [.035, .675], [.016, .683]], 11, [x, y, z])
  B.con('#4a5053', 'zinco').tornio([[.016, .806], [.032, .81], [.032, .842], [.023, .855], [.022, .899]], 12, [x, y, z])
  B.con(gomma, 'gomma').scatola([.131, .023, .088], [x, y + .906, z], null, .006)
  B.con(nero, 'vernice').tubo([[x, y + .828, z], [x, y + .828, z + .051]], .011, 8)
  B.con(gomma, 'gomma').tubo([[x, y + .828, z + .041], [x, y + .828, z + .065]], .021, 8)
  // La guarnizione gira attorno al corpo. Le due teste guardano verso
  // l'interno, il cavo esce sempre dalla faccia opposta alla lente.
  const asse = [0, 0, lato * PI / 2]
  B.con(gomma, 'gomma').scatola([.008, .132, .122], [x + lato * .054, y + .98, z], null, .003)
  B.con(acciaio, 'zinco').tornio([[.013, -.117], [.018, -.115], [.018, -.097]], 8, [x, y + .98, z], asse)
  B.con('#40484c', 'alluminio').tornio([[.044, .116], [.046, .119], [.046, .126], [.044, .129]], 16, [x, y + .98, z], asse)
  const r = lato === 1 ? .022 : .029
  B.con(lato === 1 ? '#2b171b' : '#b95540', 'vetro').tornio([
    [r, .127], [r, .13], [r * .76, .134], [0, .136],
  ], 16, [x, y + .98, z], asse)
}
