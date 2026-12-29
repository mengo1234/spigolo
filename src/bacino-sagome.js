// Bacino, glutei e attacco delle cosce delle sagome (folla.js). Una forma sola, descritta come campo: bacino, glutei e cosce fusi morbidi, come sotto la stoffa.
// Ci si appoggiano tre pelli: il bacino, la parte alta delle gambe (pantaloni-sagome.js) e il fondo della giacca. Così la coscia continua il gluteo senza scalino
// e l'orlo scende sopra al sedere invece di finirci dentro. Il numero dei punti non cambia mai, così le pose si mescolano. Misure in metri.
import { fiancoLeggero } from './fianco-leggero.js'
import { Vector3 } from 'three'
const LAT = [9, 5, 3], LON = [18, 10, 6], P = new Vector3(), D = new Vector3(), W = new Vector3()
const liscio = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, min = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25 }
const pronti = new WeakMap()
/** La forma di questa posa. campo(x, y, z, quale, tasca): quanto si è fuori (negativo = dentro); quale 0|1 = solo quella gamba, 2 = tutte e due. */
export function fianchi(J, C) {
  let F = pronti.get(J); if (F) return F
  const k = C.largo > 1 ? 1.12 : C.donna ? .955 : 1, su = J.su, X = J.assB.clone().addScaledVector(su, -J.assB.dot(su)).normalize(), Z = new Vector3().crossVectors(X, su), O = J.anca.clone().addScaledVector(su, -.012)
  const G = [0, 1].map((i) => { const h = J.anche[i].clone().addScaledVector(su, .012).sub(O), d = J.ginocchia[i].clone().sub(J.anche[i]), l = d.length(); d.normalize(); const piega = Math.max(0, d.dot(Z)), s = i ? -1 : 1; return { l, h: [h.dot(X), h.dot(su), h.dot(Z)], d: [d.dot(X), d.dot(su), d.dot(Z)], g: [s * .066 * k, -.030 - .026 * piega, -.031 + .006 * piega] } })
  const campo = (x, y, z, quale = 2, tasca = false) => {
    const ax = x / (.156 * k), ay = (y - .05) / .130, az = (z + .004) / (.114 * k), r = Math.sqrt(ax * ax + ay * ay + az * az); let f = (r - 1) * .118 * k
    for (let i = 0; i < 2; i++) {
      if (quale !== 2 && quale !== i) continue
      const { h, d, g, l } = G[i], a = x - h[0], b = y - h[1], c = z - h[2], t = Math.max(0, Math.min(tasca ? .20 : l * .8, a * d[0] + b * d[1] + c * d[2])), n = Math.hypot(a - d[0] * t, b - d[1] * t, c - d[2] * t)
      f = min(f, n - (.099 - .040 * t / l - (tasca ? .006 * liscio(.05, .12, t) + .055 * (t / .20) ** 3 : 0)) * k, .070)
      f = min(f, Math.hypot(x - g[0], (y - g[1]) * .82, z - g[2]) - .080 * k, .110) // il gluteo: largo e basso, scende nella coscia
      if (!tasca) { // la stoffa: dal sedere cade tesa dietro la coscia, senza seguire la piega sotto il gluteo
        const m = l * .78, ex = h[0] + d[0] * m - g[0], ey = h[1] + d[1] * m - g[1], ez = h[2] + d[2] * m - .034 - g[2], T = Math.max(0, Math.min(1, ((x - g[0]) * ex + (y - g[1]) * ey + (z - g[2]) * ez) / (ex * ex + ey * ey + ez * ez)))
        f = min(f, Math.hypot(x - g[0] - ex * T, y - g[1] - ey * T, z - g[2] - ez * T) - (.081 - .014 * T) * k, .08)
      }
    }
    return f
  }
  // Componenti del femore negli assi del busto. La coscia che sale davanti
  // raccoglie la giacca sul ventre. In caduta può uscire di lato o dietro.
  let raccolta = 0, apertura = 0, chiusuraBusto = 1
  for (const { d: [x, y, z] } of G) {
    // Se sale una gamba sola, la stoffa può scorrere sull'altro fianco.
    chiusuraBusto = Math.min(chiusuraBusto,liscio(.05, .40, y))
    raccolta = Math.max(raccolta, liscio(.26, .55, y) * liscio(.52, .69, z))
    // Quando il bacino ruota in avanti il retro della giacca deve
    // superare la coscia anche prima che il femore sia orizzontale.
    const laterale = liscio(-.55, -.15, y) * liscio(.56, .85, Math.abs(x))
    const arretrata = liscio(-.65, -.32, y) * liscio(.50, .79, -z)
    apertura = Math.max(apertura, laterale, arretrata)
  }
  raccolta *= chiusuraBusto
  // Tavola in caduta, busto quasi orizzontale e cosce aperte dietro l'orlo.
  // Questa scelta riguarda la luce della posa precalcolata. Il morph interpola le normali.
  const disteso = C.tavola && su.y < .3 && apertura > .9
  // In forte flessione il lembo deve stare tra coscia e busto, non aggirare
  // il ginocchio. Anche una sola anca alta sulla tavola può chiudere la piega.
  const chiusa = G.some(({ h, d }) => (d[1] > .62 && d[1] < .86 && d[2] > 0 && d[2] < .66)
    || (C.tavola && h[1] > .04 && d[1] > .4))
  const pieghe = chiusa && G.map(({ h, d }) => {
    if (d[1] < .30 || d[1] > .86) return null
    // Piano obliquo orientato sulla coscia a 30 cm dall'anca, condiviso dai due capi.
    const n = X.clone().multiplyScalar(h[0] + d[0] * .30).addScaledVector(Z, d[2] * .30).normalize()
    n.addScaledVector(su, -.50)
    return { n, appoggio: .060 + .016 * liscio(.027, .062, h[1]) }
  })
  // In rotolamento le cosce arrivano sotto la giacca da direzioni diverse.
  // Sulla tavola distingui la presa trasversale dalla seduta frontale.
  const trasversale = Math.abs(X.z) > .5
  const rotola = pieghe && (!C.tavola || trasversale)
  const agio = rotola ? (pieghe[0] && pieghe[1] ? (C.tavola ? .058 : .065) : .018) : 0
  // Quando entrambe le cosce tornano avanti, la cintura distesa deve
  // ancora passare sotto il pannello frontale durante il cambio di posa.
  const distende = !pieghe && (!C.tavola || (trasversale && su.y > .75))
    && G.every(({ d }) => d[1] > (C.tavola ? .40 : .50) && d[2] > .75)
  pronti.set(J, F = { agio, distende, pieghe, campo, O, X, su, Z, disteso, raccolta, apertura, chiusuraBusto, piega: Math.max(...G.map((g) => Math.hypot(Math.max(0, g.d[2]), .7 * g.d[0]))) }); return F
}
/** Porta v sulla pelle: se è più dentro di `fuori` esce lungo la direzione che lo allontana da c. massimo = quanto può uscire, rientra = quanto può tornare in dentro se sporge. */
export function appoggia(F, v, c, fuori, quale = 2, massimo = .07, rientra = 0) {
  D.subVectors(v, c); const l = D.length(); if (l < 1e-5) return v; D.divideScalar(l); let s = 0
  for (let q = 0; q < 8; q++) { P.copy(v).addScaledVector(D, s).sub(F.O); const m = fuori - F.campo(P.dot(F.X), P.dot(F.su), P.dot(F.Z), quale), era = s; s = Math.min(massimo, Math.max(-Math.min(rientra, l * .8), s + m)); if (Math.abs(s - era) < 1e-4) break }
  return v.addScaledVector(D, s)
}
/** La parte alta di una gamba sulla forma intera (bacino, glutei e tutte e due le cosce): mai oltre la metà del corpo, dove la aspetta l'altra gamba. */
export function sullaForma(F, v, c, fuori, i, massimo = .10, rientra = .05) {
  appoggia(F, v, c, fuori, 2, massimo, rientra); const lato = i ? -1 : 1, x = P.copy(v).sub(F.O).dot(F.X) * lato; if (x >= 0) return v
  const da = W.copy(c).sub(F.O).dot(F.X) * lato; return da > 0 ? v.lerp(c, x / (x - da)) : v
}
/** Da che parte guarda la forma in v: la usano bacino e gambe, così dove si incontrano la luce non fa scalini. */
export function versoForma(F, v, n) { // niente se v non sta sulla forma
  P.copy(v).sub(F.O); const x = P.dot(F.X), y = P.dot(F.su), z = P.dot(F.Z), e = .004, f = F.campo
  const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e); return Math.abs(f(x, y, z)) > .012 ? null : n.set(0, 0, 0).addScaledVector(F.X, a).addScaledVector(F.su, b).addScaledVector(F.Z, c).normalize()
}
/** Quanto deve salire l'orlo, angolo per angolo, perché la coscia piegata ci stia sotto: fino alla piega dell'anca, come una giacca vera che si appoggia in grembo.
 *  grezzo(a) = il punto dell'orlo prima di posarsi. La linea si allarga e si liscia: la stoffa resta tesa fra una coscia e l'altra, senza denti. */
const GIRO = 36, ALTEZZA = .29
export function alzaOrlo(J, C, grezzo) {
  const F = fianchi(J, C); let A = new Float32Array(GIRO)
  const ginocchia = D.subVectors(J.ginocchia[0], J.ginocchia[1])
  const dx = ginocchia.dot(F.Z)
  // In conduzione il ginocchio interno risale mentre l'asse del bacino
  // pende dal lato opposto. La sola torsione del busto non basta.
  const pendenza = J.assB.dot(F.su)
  F.curva = J.seduto || C.tavola || F.pieghe ? 0
    : Math.sign(pendenza) * liscio(.003, .012, -pendenza * ginocchia.dot(F.su))
  // Solo in assetto raccolto sugli sci. Escludi torsioni, seduta
  // e cadute in cui i piedi si staccano dal piano di appoggio.
  F.elastico = !C.tavola && !J.seduto && J.sci && J.sci.every(f => f.p.y < .10)
    ? liscio(.41, .50, F.su.z) * (1 - liscio(.04, .10, Math.abs(F.su.x))) * liscio(.60, .69, F.su.y) : 0
  const limite = ALTEZZA + .05 * F.raccolta
  const p = Math.max(F.apertura, liscio(.34, .62, F.piega)), basta = -.020 + .046 * p // in piedi la stoffa cede un po' e non sale
  for (let j = 0; j < GIRO; j++) {
    const a = j / GIRO * Math.PI * 2, w = Math.max(F.apertura, liscio(-.30, .45 - .15 * p, Math.sin(a))); if (!w) continue
    const v = grezzo(a).sub(F.O), x = v.dot(F.X), y = v.dot(F.su), z = v.dot(F.Z); let s = 0; while (s < limite && F.campo(x, y + s, z) < basta) s += .008
    A[j] = s * w
  }
  const B = A.map((_, j) => { let m = 0; for (let q = -5; q <= 5; q++) m = Math.max(m, A[(j + q + GIRO) % GIRO] * (1 - .014 * q * q)); return m * Math.max(F.apertura, liscio(-.55, .55, Math.sin(j / GIRO * Math.PI * 2))) }); A = B // normalmente scende sui fianchi, in caduta segue anche la coscia arretrata
  for (let g = 0; g < 4; g++) A = A.map((q, j) => (A[(j + GIRO - 1) % GIRO] + 2 * q + A[(j + 1) % GIRO]) / 4)
  // Raccogli solo il settore rivolto al femore. Se il bacino è inclinato
  // spalma la salita sul fianco per non torcere il bordo sul lato alto.
  if (F.pieghe) {
    const da = -.38 - .38 * liscio(.15, .4, Math.abs(J.assB.dot(F.su)))
    for (const piega of F.pieghe) if (piega) {
      const x = piega.n.dot(F.X), z = piega.n.dot(F.Z)
      for (let j = 0; j < GIRO; j++) {
        const a = j / GIRO * Math.PI * 2
        A[j] = Math.max(A[j], .30 * liscio(da, .75, x * Math.cos(a) + z * Math.sin(a)))
      }
    }
  }
  // Il lembo posteriore resta lungo al centro e si raccoglie sul
  // fianco della gamba che avanza. La differenza fra le ginocchia
  // cambia segno in curva senza cambiare la topologia delle pose.
  const sbilancio = .012 * Math.max(-1, Math.min(1, dx / .20))
  F.alza = (a) => { const q = ((a / (Math.PI * 2)) % 1 + 1) % 1 * GIRO, j = Math.floor(q), t = q - j; return A[j % GIRO] * (1 - t) + A[(j + 1) % GIRO] * t + sbilancio * Math.cos(a) * (1 - liscio(0, .7, Math.sin(a))) }
}
/** Il fondo della giacca: dietro scende un po' di più, davanti sale fino alla piega dell'anca, e tutto l'orlo si posa sopra glutei e cosce. */
export function orloGiacca(J, C, t, a, v, c, e = 0) {
  if (t > .62) return v; const F = fianchi(J, C), alto = 1 - liscio(0, .44, t), s = Math.sin(a), dietro = Math.max(0, -s), sale = F.alza?.(a) ?? 0
  const fianco = Math.abs(Math.cos(a))
  // La fascia elastica si comprime sul fianco. La seconda fila scende
  // con la prima e torna gradualmente nella stoffa del busto.
  const bordo = liscio(0, .085, t) * (1 - liscio(.085, .32, t))
  const fondo = (1 - F.apertura) * (.028 + .016 * dietro * dietro) * dietro
  // Il lembo si raccoglie sopra la coscia interna e si distende fuori.
  // La seconda fila sale meno, così l'elastico si comprime senza scalini.
  // La piega laterale si esaurisce prima del pannello anteriore.
  // Altrimenti la torsione solleva anche la parte sopra la cintura.
  const carico = -(F.curva || 0) * Math.cos(a) * (1 - liscio(.05, .32, t)) * (1 - liscio(.25, .75, s))
  const presa = Math.abs(carico) * fianco
  const raccolto = carico * (.45 + .55 * fianco * fianco) * (.012 - .005 * bordo)
  const su = raccolto + sale * (1 - t / .62) - alto * (J.seduto ? 0 : fondo)
    - bordo * (.013 + .008 * fianco) * (1 - liscio(0, .18, sale))
  W.copy(c).addScaledVector(F.su, su)
  v.addScaledVector(F.su, su)
  // L'elastico rientra sotto la piccola piega che lo sovrasta.
  if (!J.seduto) {
    D.subVectors(v, W)
    const r = D.length() || 1
    v.addScaledVector(D, .024 * liscio(.02, .26, t) * (1 - liscio(.36, .62, t)) * (.55 + .45 * fianco) / r)
  }
  const aderenza = liscio(.05, .75, dietro) * (1 - liscio(0, .20, t))
  // Sulla tavola la coscia sale di traverso sotto l'elastico.
  // Lascia spazio al pannello che unisce fianco e ventre.
  const agio = .012 + (C.tavola ? .012 : .006) * alto - .006 * aderenza + .006 * bordo
  // Dietro la stoffa è già aderente. Raccogli solo il margine disponibile.
  // Il rigonfiamento della seconda fila apriva l'elastico a campana.
  // Recupera agio fra cucitura laterale e vita, senza stringere il retro.
  const fascia = (F.elastico || 0) * fianco ** 4 * (1 - liscio(.08, .24, t)) * (1 - liscio(.18, .52, s))
  const richiamo = fascia * (.005 + .006 * bordo)
  const spazio = agio - Math.min(richiamo + presa * (.005 - .002 * bordo), Math.max(0, agio - .0117))
  const rientro = (F.distende ? .12 : .30) * Math.max(0, sale) * alto + .026 * aderenza + .006 * presa + richiamo
  // A ginocchia alte il fondo già sollevato si piega tra ventre e coscia.
  // Non spingerlo di nuovo oltre il ginocchio lungo il raggio del busto.
  const spinta = J.seduto ? .03 : .12 * (1 - F.raccolta * liscio(.15, .26, sale))
  if (!F.pieghe) {
    appoggia(F, v, W, spazio + e, 2, spinta, rientro)
    if (C.tavola && Math.abs(F.X.z) < .1 && J.anca.y < .19) {
      if (J.anca.y < .10 && F.su.z > .6) {
        // Allaccio. Il davanti si raccoglie lungo il busto, il retro
        // torna verso il bacino. Distribuisci la piega anche sui fianchi.
        const piega = 1 - liscio(0, .32, t)
        v.addScaledVector(F.su, (.102 + .028 * fianco ** 2) * piega * ((1 + s) * .5) ** 3)
          .addScaledVector(F.Z, .019 * dietro * dietro * (1 - liscio(0, .22, t)) + .025 * fianco ** 2 * piega * Math.max(0, s))
          .addScaledVector(F.X, .033 * Math.cos(a) * piega * liscio(-1, .65, s))
      } else if (F.su.z < 0) {
        // Nella seduta arretrata trattieni il pannello fra le cosce.
        const piega = 1 - liscio(.05, .40, t)
        v.addScaledVector(F.Z, -.035 * piega * Math.max(0, s) ** 2)
          .addScaledVector(F.X, -.030 * piega * Math.cos(a) * liscio(-.30, .55, s))
      }
    }
    if (!C.tavola && F.distende && F.su.y < .55) raccogliRetro(F, t, dietro, .027, v)
    return v
  }
  const libera = 1 - liscio(.02, .15, sale)
  appoggia(F, v, W, spazio + e, 2, spinta * libera, rientro * libera)
  // La normale del piano ha modulo quadro 1.25. Il bordo scivola
  // verso l'alto e verso il busto, dalla parte interna della piega.
  for (const piega of F.pieghe) if (piega) {
    const d = P.copy(v).sub(F.O).dot(piega.n) - .020
    if (d > 0) v.addScaledVector(piega.n, -Math.min(.11, d * .8) * liscio(.12, .25, sale))
  }
  // Durante la rotazione la corda fra due pose accorcia il raggio
  // sul retro. Lascia stoffa sul quarto posteriore, sfumando al petto.
  if (F.agio && s < .05) {
    const margine = F.agio * (1 - liscio(.15, .55, t)) * (1 - liscio(-.35, .05, s))
      * (.85 + .15 * liscio(-1, -.72, s))
    v.addScaledVector(F.X, margine * Math.cos(a)).addScaledVector(F.Z, margine * s)
  }
  if (!C.tavola && F.agio && F.su.y < .5) raccogliRetro(F, t, dietro, .034, v)
  return v
}

// Accompagna il lembo posteriore mentre il busto ruota quasi orizzontale.
// Il risvolto si esaurisce prima della terza fascia.
function raccogliRetro(F, t, dietro, salita, v) {
  const peso = dietro * dietro * (1 - liscio(0, .23, t))
  v.addScaledVector(F.su, salita * peso).addScaledVector(F.Z, .005 * peso)
}

export function bacino(B, J, C, lod, griglia, zona, uv) {
  const n = LAT[lod], m = LON[lod], F = fiancoLeggero(fianchi(J, C), J, C, lod)
  // Gli anelli radi rientrano sotto la giacca oltre la soglia di versoForma.
  // Usa il gradiente di un ellissoide largo sui fianchi. Lo normalizza griglia.
  const luce = lod && F.disteso ? (i, j, v, normale) => {
    normale.subVectors(v, F.O)
    return normale.addScaledVector(F.su, .45 * normale.dot(F.su))
  } : (i, j, v, normale) => F.pieghe && i / n > .6 ? null : versoForma(F, v, normale)
  griglia(B, n, m, (i, j, v) => {
    const b = -Math.PI / 2 + (i / n) ** .9 * (Math.PI / 2 + .75), a = -Math.PI / 2 + j / m * Math.PI * 2, x = Math.cos(b) * Math.cos(a), y = Math.sin(b), z = Math.cos(b) * Math.sin(a)
    let da = .02, di = .36; for (let q = 0; q < 13; q++) { const c = (da + di) / 2; if (F.campo(x * c, y * c, z * c, 2, true) < [-.004, -.016, -.022][lod]) /* un filo sotto alle gambe: si vede solo nella piega in mezzo */ da = c; else di = c } // la forma è stellata: una bisezione basta
    v.copy(F.O).addScaledVector(F.X, x * da).addScaledVector(F.su, y * da).addScaledVector(F.Z, z * da)
    // La cintura segue l'orlo raccolto. Riusa la calotta superiore
    // sotto la giacca senza cambiare il volume dei glutei o aggiungere anelli.
    if (F.pieghe && b > 0) {
      const t = b / .75
      // Rastrema la sola calotta interna. L'ultimo anello rimane sopra
      // il bordo, senza attraversare la corda del pannello anteriore.
      const altezza = F.agio ? (C.tavola ? .25 : .27) : .29
      v.lerp(F.O, t).addScaledVector(F.su, altezza * t * t)
        .addScaledVector(F.X, (F.agio ? .075 : .115) * t * Math.cos(a))
        .addScaledVector(F.Z, (F.agio ? .040 : .085) * t * Math.sin(a))
    }
  }, zona, uv, 0, true, luce)
}
