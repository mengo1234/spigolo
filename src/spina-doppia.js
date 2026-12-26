// Colonna a due vie della Saxnerhütte. Piano del banco a y=0, spine
// verso +Z. La griglia lascia passare la luce fra le bacchette.
export function spinaDoppia(C, M, vicina = false) {
  const n = vicina ? 18 : 10, raccordo = vicina ? 12 : 7
  if (vicina) M = { ...M, inox: { ...M.inox, neve: 0 }, miele: M.mieleP, rossiccio: M.rossiccioP }
  C.tondo([0, 0, 0], [0, 0.036, 0], 0.071, M.ferroA, n, 0.061)
  C.tondo([0, 0.036, 0], [0, 0.375, 0], 0.047, M.inox, n, 0.041)
  C.tondo([-0.176, 0.364, 0], [0.176, 0.364, 0], 0.041, M.ottone, n)
  // Davanti al rifugio restano nei suoi arredi. Sul banco della festa
  // da lontano bastano colonna e traversa.
  const eroga = () => {
    C.scatola(0.351, 0.009, 0.168, M.ferroA, 0, 0.004, 0.145)
    for (let k = -4; k <= 4; k++) C.scatola(0.022, 0.005, 0.156, M.inox, k * 0.037, 0.011, 0.145)
    for (const s of [-1, 1]) {
      const x = s * 0.108
      C.tondo([x, 0.364, 0.031], [x, 0.364, 0.143], 0.026, M.inox, raccordo)
      C.tondo([x, 0.364, 0.133], [x, 0.292, 0.161], 0.016, M.inox, raccordo, 0.009)
      C.tondo([x, 0.373, 0.111], [x, 0.425, 0.104], 0.009, M.ferroA, 6)
      C.tondo([x, 0.421, 0.104], [x, 0.511, 0.092], 0.015, s < 0 ? M.miele : M.rossiccio, raccordo, 0.021)
    }
    if (vicina) ferramenta(C, M)
  }
  if (vicina) C.in(1, eroga)
  else eroga()
}

function ferramenta(C, M) {
  // Ghiera della flangia, boccola in testa e contorno della vaschetta.
  C.tondo([0,.021,0],[0,.037,0],.068,M.ottone,16,.059)
  C.tondo([0,.299,0],[0,.336,0],.048,M.ottone,16,.052)
  for (const z of [.061,.229]) C.scatola(.36,.012,.008,M.zinco,0,.009,z)
  for (const s of [-1,1]) {
    C.scatola(.008,.012,.168,M.zinco,s*.176,.009,.145)
    C.tondo([s*.163,.364,0],[s*.18,.364,0],.045,M.inox,16,.04)
    const x=s*.108
    // Dado esagonale, ghiera avvitata, collarino del rubinetto e foro di uscita.
    C.tondo([x,.364,.033],[x,.364,.059],.035,M.ottone,6)
    C.tondo([x,.364,.058],[x,.364,.068],.031,M.ferroA,12)
    C.tondo([x,.364,.135],[x,.364,.149],.028,M.ottone,12,.022)
    C.tondo([x,.364,.149],[x,.364,.15],.011,M.ferroA,10)
    C.tondo([x,.293,.1606],[x,.2915,.1612],.0068,M.ferroA,10)
    C.tondo([x,.383,.11],[x,.404,.107],.016,M.ottone,10,.012)
    C.tondo([x,.42,.104],[x,.432,.1025],.017,M.ottone,12)
    C.tondo([x,.504,.093],[x,.516,.0915],.022,M.ottone,12,.018)
    C.tondo([x,.515,.0915],[x,.52,.091],.016,M.ferroA,12,.013)
  }
}
