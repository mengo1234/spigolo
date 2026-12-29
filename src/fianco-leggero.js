// Solo per le due superfici dei pantaloni. Il campo condiviso con la giacca resta intatto.
const sfuma = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export function fiancoLeggero(F, J, C, lod) {
  if (lod || F.pieghe || C.tavola || J.seduto || F.su.y < .45) return F
  // In alcune pose sedute manca il flag. Evita di scavare la stoffa in appoggio.
  if (Math.max(J.ginocchia[0].y, J.ginocchia[1].y) >= J.anca.y - .10) return F
  const k = C.largo > 1 ? 1.12 : C.donna ? .955 : 1
  // A coscia quasi orizzontale la stoffa si appoggia sull'anca.
  // Sfuma prima di quel punto, anche se il bacino ruota di lato.
  const spazio = Math.min(J.anche[0].y - J.ginocchia[0].y, J.anche[1].y - J.ginocchia[1].y)
  const flessione = sfuma(.925, .85, F.su.y) * sfuma(.21, .275, spazio) * sfuma(.13, .04, Math.abs(F.su.x))
  const profondita = C.donna ? .007 : .003
  const campo = (x, y, z, quale, tasca) => {
    let d = F.campo(x, y, z, quale, tasca)
    if (flessione && y < .088 && y > -.21 && z < .204) {
      const r = Math.abs(x) / k
      // Il polo e il primo anello convergono fra le cosce. La piega
      // si apre verso il basso, senza incidere la parte alta del pantalone.
      const basso = sfuma(-.08, -.14, y) * sfuma(-.21, -.172, y)
      const seno = sfuma(-.030, -.004, z) * sfuma(.15, .06, z) * sfuma(.051, .027, r)
      if (tasca) {
        // In flessione il fondo si divide in due archi che proseguono
        // sopra i femori. Il centro conserva la quota del cavallo.
        const radice = sfuma(-.090, -.145, y) * sfuma(-.205, -.173, y)
        const coscia = sfuma(.064, .09, r) * sfuma(.145, .103, r)
          * sfuma(-.080, -.040, z) * sfuma(.077, .012, z)
        // Accompagna il cavallo ai lati del polo, dove il secondo anello
        // incontra la parete interna di ciascuna coscia.
        const interno = sfuma(.006, .024, r) * sfuma(.057, .028, r)
          * sfuma(.047, .067, z) * sfuma(.098, .061, z)
        d -= flessione * k * (.006 * radice * coscia + .002 * sfuma(-.075, -.102, y) * interno)
        // Il tessuto fra le cosce scende con una curva larga. Si distende
        // sotto il bacino e si chiude gradualmente sul primo tratto interno.
        const ponte = sfuma(.063, .018, r) * sfuma(.002, .037, z) * sfuma(.112, .076, z)
          * sfuma(-.044, -.097, y) * sfuma(-.19, -.15, y)
        // Dal centro dietro due superfici convesse scendono oblique verso
        // le cosce. Lasciano fermi sia la vita sia il profilo esterno.
        const falda = sfuma(.007, .041, r) * sfuma(.082, .049, r)
          * sfuma(-.044, -.078, z) * sfuma(-.100, -.126, y) * sfuma(-.172, -.130, y)
        d -= flessione * k * (.008 * ponte + .0016 * falda)
      }
      // Rastrema la fascia esterna della coscia, lasciando libero il retro.
      const costa = sfuma(.167, .192, r) * sfuma(.088, .018, y) * sfuma(-.100, -.060, y) * sfuma(.204, .130, z)
      d += flessione * k * ((tasca ? profondita : .008) * seno * basso + (tasca ? 0 : .009) * costa)
    }
    if (y <= -.240 || y >= -.018 || z >= .105) return d
    // Alleggerisci il centro dietro, sfumando prima dei fianchi.
    const centro = .010 * sfuma(.090 * k, 0, Math.abs(x)) * sfuma(.025, -.075, z)
    // Togli pienezza alla piega bassa, lungo il passaggio alle due cosce.
    const piega = .009 * sfuma(-.070, -.155, y) * sfuma(-.115, -.025, z) * sfuma(.105, .005, z)
    // Escludi dalla piega larga il primo anello della calotta.
    const anello = sfuma(.12, .23, (x * x + z * z) / (y * y))
    const peso = sfuma(-.240, -.180, y)
    const base = d + anello * k * peso * sfuma(-.018, -.100, y) * Math.sqrt(centro * centro + piega * piega)
    // In flessione profonda mantieni la forma di appoggio della caduta.
    if (F.su.y < .55 || z >= -.015) return base
    const r = Math.abs(x) / k
    // L’incavo del primo anello si raccorda al polo sollevato.
    const sotto = sfuma(-.028, -.048, z) * sfuma(-.075, -.052, z) * sfuma(-.125, -.150, y) * sfuma(.035, 0, r)
    // Due volumi poco profondi, rastremati verso il fianco e la cintura.
    const curva = sfuma(-.075, -.104, z) * sfuma(-.018, -.067, y)
    const lobo = sfuma(.012, .068, r) * sfuma(.12, .068, r)
    // Rastrema la calotta, lasciando alla coscia il suo sostegno in curva.
    const fianco = tasca ? sfuma(.087, .13, r) * sfuma(-.015, -.06, z)
      * sfuma(-.145, -.10, y) * sfuma(-.018, -.06, y) : 0
    const alto = sfuma(-.103, -.118, z) * sfuma(-.018, -.064, y) * sfuma(.065, 0, r)
    // A 18 settori le colonne a 20 e 40 gradi finiscono entrambe sul
    // tratto piatto del gluteo. Arretra la prima e arrotonda la seconda
    // verso il fianco. La coscia sostiene il tessuto sotto la calotta.
    const gola = tasca ? sfuma(.036, .050, r) * sfuma(.084, .054, r)
      * sfuma(-.058, -.030, z) * sfuma(-.115, -.150, y) : 0
    const pieno = sfuma(.003, .041, r) * sfuma(.082, .043, r)
      * sfuma(-.083, -.108, z) * sfuma(-.018, -.064, y)
    const smusso = tasca ? sfuma(.070, .089, r) * sfuma(.12, .095, r)
      * sfuma(-.065, -.094, z) * sfuma(-.14, -.11, y) * sfuma(-.025, -.07, y) : 0
    return base + k * peso * (.009 * sotto - .006 * curva * lobo + .008 * fianco + .004 * alto
      + flessione * (.008 * gola + .007 * smusso - .006 * pieno - .0006 * sotto))
  }
  return { ...F, campo }
}
