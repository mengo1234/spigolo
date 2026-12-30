// I tratti che distinguono i dodici: piccoli spostamenti del viso, in millimetri, applicati quando la testa nasce. Rudi, Loris, Milo e Kassian escono dalla stessa scansione e si somigliavano.
// I punti di riferimento (punta del naso, occhi, angoli della bocca) si leggono dalla testa stessa. Pelle, barba, sopracciglia e capelli si spostano insieme, quindi niente si stacca.
const S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, G = (d, r) => Math.exp(-((d / r) ** 2))

/** Millimetri, tutti facoltativi. mandibola e zigomi: larghezza per lato (+ più larga); mento: [giù, avanti, largo]; naso: { largo, lungo, punta (+ in su), gobba, dorso (largo), ponte }; labbra: [piene, larghe]; guance: + piene, − scavate; fronte: + sporgente; arcata: l'osso sopra gli occhi; occhi: [+ in su, l'angolo di fuori]; storto: il naso piegato da una parte; tempie: larghezza del cranio sopra gli occhi; collo: quanto è grosso, 0..1; sveglio: palpebre più aperte del solito, 0..0,2; colletto: di quanto scende davanti quello della giacca, in metri (chi ha il mento grosso). */
export const TRATTI = {
  // Rudi, il maestro: viso lungo e asciutto, naso importante con la gobba, un po' storto, mento lungo
  rudi: { tempie: -2.0, zigomi: 2.0, mandibola: -5.0, mento: [6.0, 2.0, -2.0], naso: { lungo: 2.4, gobba: 2.6, largo: -.8, punta: -1.4 }, storto: 1.6, guance: -4.2, labbra: [-.8, 0], arcata: 1.6, occhi: [.3, .1], sveglio: .13, collo: .42 },
  // Loris, il barista: faccia rotonda e buona, naso corto e largo, labbra piene, guance piene
  loris: { tempie: 1.0, zigomi: 1.8, mandibola: 4.2, mento: [-3.6, -.8, 2.2], naso: { lungo: -2.2, gobba: -.8, largo: 2.2, punta: 1.4, dorso: .6 }, guance: 4.4, labbra: [1.6, 1.0], arcata: -.6, occhi: [.2, .4], collo: .55 },
  // Milo, il ragazzo: viso stretto e liscio, naso piccolo e all'insù, mento appuntito, occhi più aperti
  milo: { tempie: -1.6, zigomi: -.8, mandibola: -6.5, mento: [-1.0, -1.4, -4.0], naso: { lungo: -1.6, gobba: -1.4, largo: -1.4, punta: 2.2, dorso: -.8 }, guance: -.6, labbra: [.8, -.6], arcata: -1.8, occhi: [.2, .6], collo: .22 },
  // Kassian: grosso e quadrato, arcata pesante, naso largo e dritto, mandibola larga
  kassian: { tempie: 2.6, zigomi: 2.4, mandibola: 6.0, mento: [1.6, 2.6, 4.0], naso: { lungo: .6, gobba: .6, largo: 1.8, punta: -.8, dorso: 1.6 }, guance: -1.0, labbra: [-1.0, .8], arcata: 2.8, occhi: [-.4, -.5], collo: .72, colletto: .014 },
  // Volpe, il rivale: atletico e affilato, zigomi alti, guance scavate, naso sottile, mento avanti
  volpe: { tempie: -1.6, zigomi: 3.4, mandibola: -3.6, mento: [2.2, 3.4, -1.4], naso: { lungo: 1.0, gobba: -.6, largo: -2.0, punta: .8, dorso: -1.0 }, guance: -4.4, labbra: [-1.0, .8], arcata: 1.2, occhi: [.1, .8], collo: .40 },
  // Cardamone, il maresciallo: testa larga, guance pesanti, naso grosso e aquilino, arcata forte
  cardamone: { tempie: 2.4, zigomi: .4, mandibola: 5.4, mento: [1.0, .4, 3.6], naso: { lungo: 2.4, gobba: 3.0, largo: 2.0, punta: -1.8, dorso: 1.0 }, guance: 4.0, labbra: [.4, .4], arcata: 2.2, occhi: [-.3, -.4], collo: .66 },
  // Fumagalli, il turista: testa a uovo, larga sopra e stretta sotto, mento piccolo e indietro, naso lungo
  fumagalli: { tempie: 2.2, zigomi: -1.4, mandibola: -5.6, mento: [-4.2, -4.2, -2.4], naso: { lungo: 2.8, gobba: 1.0, largo: -.6, punta: .4, dorso: -.6 }, guance: 2.4, labbra: [.6, -1.0], arcata: -1.2, occhi: [.2, -.5], collo: .20 },
  // Sepp, il gattista: tondo e robusto, naso a patata
  sepp: { tempie: 1.4, zigomi: 1.0, mandibola: 3.0, naso: { lungo: -1.0, largo: 2.6, punta: 1.0, dorso: .8 }, guance: 3.4, collo: .72 },
  toni: { occhi: [.4, .3], sveglio: .13, zigomi: 1.4, guance: -2.0, naso: { lungo: 1.4, gobba: 1.6 }, collo: .45 },
}

/** I punti di riferimento di una testa, in metri. P: la pelle; base: il centro della testa; centri: gli occhi; labbra(i): quanto un punto è labbro, 0..1. */
export function punti(P, base, centri, labbra = null) {
  const n = [0, 0, -9]; let bx = 0, by = base[1] - .075; for (let i = 0; i < P.length; i += 3) if (Math.abs(P[i]) < .004 && P[i + 1] < centri[0][1] - .012 && P[i + 1] > centri[0][1] - .055 && P[i + 2] > n[2]) { n[0] = P[i]; n[1] = P[i + 1]; n[2] = P[i + 2] }
  const occhioY = (centri[0][1] + centri[1][1]) / 2, occhioX = (Math.abs(centri[0][0]) + Math.abs(centri[1][0])) / 2; by = n[1] - (occhioY - n[1]) * .72; bx = occhioX * .84
  if (labbra) { let t = 0, w = 0, m = 0; for (let i = 0; i < P.length / 3; i++) { const k = labbra(i); if (k < .5 || P[i * 3 + 2] < n[2] - .045) continue; t += P[i * 3 + 1] * k; w += k; m = Math.max(m, Math.abs(P[i * 3])) } if (w > 5) { by = t / w; bx = m } }
  return { centri, naso: n, occhioY, occhioX, boccaY: by, boccaX: bx, mentoY: by - .038, z: n[2] }
}
/** Sposta i punti di una maglia. Q: punti(); t: una voce di TRATTI; mossa: segna chi si è mosso. */
export function scolpisci(A, Q, t, mossa = null) { const { centri } = Q
  const mm = .001, { naso, occhioY, occhioX, boccaY, boccaX, mentoY, z: Z } = Q, N = t.naso ?? {}, [mg, ma, ml] = t.mento ?? [0, 0, 0], [lp, ll] = t.labbra ?? [0, 0], [ou, ob] = t.occhi ?? [0, 0], fra = occhioY - naso[1]
  for (let i = 0; i < A.length; i += 3) {
    const x = A[i], y = A[i + 1], z = A[i + 2], a = Math.abs(x), l = x < 0 ? -1 : 1, lato = S(0, .012, a) * l; if (z < Z - .15 || y < mentoY - .055 || y > occhioY + .075) continue; let dx = 0, dy = 0, dz = 0
    const avanti = S(Z - .085, Z - .035, z), collo = S(mentoY - .045, mentoY - .012, y) // sotto il mento si torna alla forma di prima
    // mandibola e zigomi
    if (t.mandibola) dx += lato * t.mandibola * S(.020, .050, a) * G(y - (boccaY - .012), .030) * S(Z - .125, Z - .085, z) * collo
    if (t.tempie) dx += lato * t.tempie * S(.030, .060, a) * S(occhioY - .002, occhioY + .030, y) * S(occhioY + .075, occhioY + .050, y) * S(Z - .150, Z - .115, z)
    if (t.zigomi) dx += lato * t.zigomi * S(.022, .052, a) * G(y - (naso[1] + .006), .017) * avanti
    if (t.guance) { const k = G(a - .040, .017) * G(y - (boccaY + .006), .020) * avanti; dx += lato * t.guance * k * .75; dz += t.guance * k * .55 }
    // il mento
    { const k = S(boccaY - .010, mentoY + .004, y) * S(Z - .075, Z - .030, z) * collo * (1 - S(.026, .050, a)); dy -= mg * k; dz += ma * k; dx += lato * ml * G(a - .016, .014) * k }
    // il naso
    const suN = z > Z - .042 && a < .030; if (suN) {
      const h = (y - naso[1]) / fra, r = (1 - S(.012, .026, a)) * S(Z - .042, Z - .024, z), ala = G(a - .014, .009) * G(y - naso[1] + .002, .010) * S(Z - .042, Z - .026, z), punta = G(y - naso[1], .010) * r, dorso = S(-.10, .15, h) * (1 - S(.75, 1.05, h)) * r
      dy -= (N.lungo ?? 0) * r * S(1, .1, h) * S(boccaY + .004, naso[1] - .010, y); dz += (N.gobba ?? 0) * G(h - .55, .26) * r + (N.lungo ?? 0) * .35 * punta; dy += (N.punta ?? 0) * punta; dx += lato * ((N.largo ?? 0) * ala + (N.dorso ?? 0) * dorso * G(a - .007, .006)); dx += (t.storto ?? 0) * r * G(h - .30, .34) }
    // le labbra
    { const v = (y - boccaY), k = (1 - S(boccaX * .75, boccaX * 1.15, a)) * S(Z - .040, Z - .024, z); dz += lp * k * G(Math.abs(v) - .006, .006); dy += lp * .45 * k * Math.sign(v) * G(Math.abs(v) - .007, .005) * S(0, .003, Math.abs(v)); dx += lato * ll * G(a - boccaX, .010) * G(v, .009) * avanti }
    // l'osso sopra gli occhi e l'angolo di fuori: l'occhio resta fermo, si muove solo quello che gli sta intorno
    if (t.arcata) dz += t.arcata * G(y - (occhioY + .019), .009) * (1 - S(.034, .052, a)) * avanti
    if (ou || ob) dy += (ou + ob * S(.0, .016, a - occhioX)) * G(y - occhioY - .006, .013) * G(a - occhioX - .010, .014) * avanti * .7
    // le palpebre scivolano sull'occhio, non ci entrano: chi gli era a una distanza ci resta, se no il bianco spunta dall'angolo
    if ((dx || dy || dz) && avanti) { const c = centri[x > 0 === centri[0][0] > 0 ? 0 : 1], ax = x - c[0], ay = y - c[1], az = z - c[2], d0 = Math.hypot(ax, ay, az); if (d0 < .024) { const bx = ax + dx * mm, by = ay + dy * mm, bz = az + dz * mm, d1 = Math.hypot(bx, by, bz), k = d1 < d0 ? 1 + (d0 / d1 - 1) * S(.024, .017, d0) : 1; dx = (bx * k - ax) / mm; dy = (by * k - ay) / mm; dz = (bz * k - az) / mm } }
    if (dx || dy || dz) { A[i] = x + dx * mm; A[i + 1] = y + dy * mm; A[i + 2] = z + dz * mm; if (mossa && Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > .01) mossa[i / 3] = 1 }
  }
}
