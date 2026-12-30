import { raccordaAscella } from './ascella-vicina.js'
import { cursoreTecnico, risvoltoCollo, raccordaCollo } from './abiti-npc-trama.js'
import { chiudiGhetta } from './ghetta-vicina.js'
import { tagliaGiacca, presaOrlo, foderaGiacca, ripiegaGiacca } from './abiti-npc-giacca.js'
// La sartoria: prende un capo liscio e, solo per chi è vicino, lo infittisce, ci scolpisce le pieghe, dà spessore ai bordi e ci cuce zip, cursori e linguette.
// Tutto sta nelle misure a riposo del corpo: le ossa e la corporatura arrivano dopo, come per gli altri pezzi.
const PASSO = 22, S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, G = (x, c, l) => { const q = (x - c) / l; return Math.exp(-q * q) }
const uni = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l] }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], croce = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const più = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], meno = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const h1 = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) }, h3 = (x, y, z) => h1(x + y * 57.3 + z * 113.9)
const rumore = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = (t) => t * t * (3 - 2 * t), a = f(x - i), b = f(y - j), c = f(z - k), L = (p, q, t) => p + (q - p) * t; return L(L(L(h3(i, j, k), h3(i + 1, j, k), a), L(h3(i, j + 1, k), h3(i + 1, j + 1, k), a), b), L(L(h3(i, j, k + 1), h3(i + 1, j, k + 1), a), L(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), a), b), c) * 2 - 1 }
/** Una fila di pieghe di tela: la stoffa si solleva in un crinale stretto e fra l'uno e l'altro resta distesa. Il contrario (dossi larghi, solchi stretti) è l'imbottitura, e sulla tela sembra creta.
 *  x in periodi; ogni crinale ha la sua altezza e pende un poco da una parte; torna circa −.2 … .75 */
const piega = (x) => { const i = Math.floor(x), k = .30 + .70 * h1(i * 3.7), u = x - i, v = u + .055 * Math.sin(2 * Math.PI * u), c = .5 - .5 * Math.cos(2 * Math.PI * v); return (c * c * (1.45 - .45 * c) - .22) * k }

const SP = [.21, 1.428, 0], BR = [.378, -.382, .081], LB = Math.hypot(...BR), ASSE = uni(BR), FUORI = uni(croce([0, 0, 1], ASSE)) // il braccio a riposo; FUORI guarda verso l'alto e l'esterno
/** Dove c'è il marchio la stoffa sta più tesa, se no la scritta si spezza nelle pieghe. */
const marchio = (p) => p[2] > 0 ? G(p[0], .086, .075) * G(p[1], 1.352, .04) : Math.max(G(p[1], 1.205, .05), G(p[1], 1.385, .06)) * (1 - S(.11, .19, Math.abs(p[0])))
/** Quanto si alza la stoffa (m) in un punto: gomiti, polsi, ascelle, vita, orlo. mor = morbidezza: la lana fa pieghe più larghe. */
function busto(p, mor) {
  const s = p[0] < 0 ? -1 : 1, x = Math.abs(p[0]), y = p[1], z = p[2], br = S(.165, .235, x - Math.max(0, y - 1.4) * .5), n = .55 * rumore(p[0] * 4, y * 4, z * 4), m = .35 + .85 * S(-.30, .40, rumore(p[0] * 6 + 9, y * 6, z * 6)); let h = 0
  if (br > 0) { // la manica: a fisarmonica dentro il gomito, ammucchiata sopra il polso, tirata di sbieco sul bicipite
    const q = [x - SP[0], y - SP[1], z - SP[2]], t = dot(q, ASSE) / LB, r = più(q, ASSE, -t * LB), an = Math.atan2(dot(r, FUORI), r[2] * .97), d = .5 + .5 * Math.cos(an - .3 * s), l = t * LB, e = G(t, .53, .15), po = S(.66, .80, t) * (1 - S(.90, .95, t)), al = S(.06, .18, t) * (1 - S(.36, .48, t))
    h += br * (e * .0100 * m * (.12 + .88 * d * d) * piega((l - .288) / (.050 * mor) * (1 - .34 * Math.abs(Math.sin(an / 2))) + .22 * Math.sin(an * 2 + s) + n * .45) + po * (.0078 * m * piega(l / (.043 * mor) + .55 * Math.sin(an + s) + n * .5) + .0022) + al * .0070 * m * piega(l / (.095 * mor) + 1.1 * Math.sin(an - .6) + n * .5))
  }
  if (br < 1) { // il busto: tira dall'ascella, si siede sopra l'orlo, cade dritto dal petto
    const an = Math.atan2(p[0], z), arco = an * .165, dx = .178 - x, dy = y - 1.33, r = Math.hypot(dx, dy), th = Math.atan2(dy, dx), lato = Math.abs(Math.sin(an)), centro = S(.010, .045, x + (z < 0 ? .05 : 0)), alto = 1 - S(1.44, 1.50, y), basso = S(.842, .875, y)
    h += (1 - br) * alto * basso * (.30 + .70 * centro) * m * (1 - .75 * marchio(p)) * (.0125 * S(.0, .05, r) * G(r, .08, .12) * piega(th * 1.55 / mor + r * 3 + n * .4) + .0085 * G(y, .985, .085) * (.15 + .85 * lato) * piega((y + .20 * lato * (z > 0 ? 1 : .6)) / (.072 * mor) + n * .5 + 2) + .0026 * G(y, .905, .05) * piega(arco / (.070 * mor) + n * .4) + .0040 * G(y, 1.17, .13) * S(.02, .10, x) * piega((arco * 1.0 + (y - 1.2) * .42 * s) / (.120 * mor) + n * .5)) + (1 - br) * basso * .0050 * G(y, .925, .085) // sopra i calzoni sta un dito più larga
  }
  return h
}
// Il tessuto tecnico cade in pannelli ampi. La rotula rimane tesa,
// mentre il volume in eccesso si appoggia sul gambetto dello scarpone.
// Solo la posa aggiunge le compressioni dietro al ginocchio e all'anca.
function gambe(p) {
  const x = Math.abs(p[0]), y = p[1], z = p[2]
  const lato = p[0] < 0 ? -1 : 1, dx = x - (.088 + .029 * (.895 - y) / .8)
  const esterno = S(-.06,.08,dx), davanti = S(-.07,.08,z)
  const fondo = y - .29 * dx + .16 * z * lato
  const ghetta = .007 * G(y,.216,.072)
    + .009 * G(fondo,.225,.026) - .003 * G(fondo,.259,.017)
    + .005 * G(y + .28 * dx,.293,.034) * (1 - davanti)
  const stinco = .0035 * G(y + .43 * dx,.355,.054) * (.3 + .7 * esterno)
  const fianco = y - .44 * dx + .15 * z
  const coscia = esterno * (.004 * G(fianco,.604,.043) - .0018 * G(fianco,.664,.036))
    + .003 * G(y,.694,.112) * davanti
  const h = S(.14,.18,y) * (ghetta + stinco + coscia)
  const sotto = S(.775,.83,y)
  return (1 - sotto) * h - sotto * .005 * (1 - S(.90,.96,y))
}
// Solo calzoni vicini. Le pezze precalcolate vengono aggiunte dopo la
// sartoria: preservare le loro sedi su rotula, tasca e fascia della ghetta.
function taglioCalzoni(q) {
  const p = q.p, x = Math.abs(p[0]), y = p[1], z = p[2], lato = p[0] < 0 ? -1 : 1
  if (y < .152) {
    // Bordo libero sotto il rinforzo. Si chiude verso il gambetto,
    // attorno all'asse della caviglia, non verso il centro del corpo.
    const t = 1 - S(.110, .152, y)
    p[0] -= lato * (x - .117) * .27 * t
    p[2] = chiudiGhetta(z, t)
    // Al fondo il piede prende gradualmente il 45% del carico.
    const tibia = lato > 0 ? 3 : 7
    let piede = 0
    for (let j = 0; j < 4; j++) if (q.o[j] === tibia + 1) piede += q.w[j]
    const w = Math.round(piede * (1 - t) + 115 * t)
    q.o = [tibia, tibia + 1, 0, 0]
    q.w = [255 - w, w, 0, 0]
    return
  }
  if (y < .31 || y > .87) return
  const retro = 1 - S(.003, .040, z)
  const interno = 1 - S(.115, .163, x)
  // Ridare volume ai lati del ginocchio e al raccordo posteriore.
  const rotula = G(y, .484, .094) * retro * S(.31, .40, y) * (1 - S(.55, .60, y))
  p[0] += lato * .105 * S(0, .051, x) * (x - .109) * rotula
  p[2] += .065 * (z - .016) * rotula
  // Il bordo esterno non rientra tra rotula e quadricipite. Conserva
  // l'appoggio della pezza anteriore e sfuma prima della tasca laterale.
  const fianco = S(.002, .068, x) * (1 - S(.012, .049, z))
  const latoLibero = 1 - S(.580, .630, y) * S(-.085, -.037, z)
  const coscia = G(y,.554,.080) * S(.398,.495,y) * (1 - S(.615,.734,y))
  const polpaccio = G(y,.364,.057) * S(.31,.345,y)
  const radiale = Math.max(-1, Math.min(1, (x-.107)/.071))
  // La cucitura interna ha meno agio. Lascia libero il cavallo e
  // interrompi il rialzo prima che le gambe si tocchino.
  p[0] += lato * radiale * fianco * latoLibero * (
    coscia * (.005 + .007 * S(.104,.170,x)) + .005 * polpaccio)
  // Sagoma posteriore continua dal gluteo alla piega del ginocchio.
  // Il colmo del polpaccio resta distinto dalla parte convessa della coscia.
  const posteriore = 1 - S(-.076, -.016, z)
  const pieno = G(y,.586,.100) * S(.442,.523,y) * (1 - S(.650,.765,y))
  const cavo = G(y,.457,.049) * S(.31,.39,y)
  p[2] -= posteriore * S(.010,.060,x) *
    (.014 * pieno + .006 * polpaccio + .003 * cavo)

  // La piega centrale risale fra due volumi distinti. Evitare uno
  // scalino fra il sottogluteo e l'inizio della coscia.
  const seduta = G(y, .709, .104) * retro * interno * (1 - S(.78, .87, y))
  p[2] -= .012 * seduta * G(x, .083, .050)
  p[1] += .016 * G(x, 0, .044) * G(y, .552, .075) * retro * (1 - S(.70, .78, y))

  // Il rialzo di pista raccoglie la cucitura centrale sopra le cosce.
  // Scavare in profondità, lasciando ferme in quota le file ripiegate
  // sotto la seduta. Il tassello si allarga scendendo verso l'interno.
  if (y > .52 && z < .005 && x < .168) {
    const tela = (1 - S(-.094, .005, z)) * (1 - S(.122, .168, x))
      * S(.52, .60, y) * (1 - S(.772, .828, y))
    const tassello = G(x, 0, .044 + .015 * (1 - S(.56,.74,y)))
    const piegaSotto = y - .38 * (x - .075)
    const appoggio = G(x, .081, .058)
    // La piega obliqua finisce prima della tasca. Tra seduta e coscia
    // il tessuto rientra e torna in rilievo sul bicipite femorale.
    // Il margine interno risale con la cucitura. Sul fianco il taglio
    // scende sotto l'appoggio e si tende verso l'esterno della coscia.
    p[1] += tela * (.009 * tassello * (1 - S(.045,.085,x)) * G(y, .571, .054) * (1 - S(.59,.645,y))
      - .006 * S(.027,.070,x) * S(.660,.707,y) * appoggio * G(piegaSotto, .704, .064))
    p[2] += tela * (
      .010 * tassello * G(y, .698, .143)
      + appoggio * (.007 * G(piegaSotto, .649, .042) - .006 * G(y, .734, .057))
      - .005 * G(x, .070, .036) * G(piegaSotto, .584, .049))
  }
  // Riprese corte sul lato posteriore esterno, sfalsate fra le
  // gambe. Il cavo centrale resta libero per la piega mobile di snoda.
  if (y > .528 && y < .61 && z < -.025 && x > .112) {
    const bordo = S(.112,.143,x) * (1 - S(.148,.188,x))
      * (1 - S(-.058,-.025,z)) * S(.528,.555,y) * (1 - S(.58,.61,y))
    const alta = y - (.31 + .07 * lato) * (x - .133) - .005 * lato
    p[2] += bordo * (.003 * G(alta,.564,.020) - .004 * G(alta,.587,.021))
  }

  // Il rialzo di pista porta i punti centrali inizialmente a metà coscia
  // vicino al bacino. Stima la quota indossata solo per ripartire i pesi.
  const salita = G(x, 0, .062) * S(.424, .539, y) * (1 - S(.597, .789, y))
  const quota = y + .183 * salita
  const pannello = S(.31, .39, y) * (1 - S(.702, .81, y))
    * (1 - S(.118, .168, x) * S(.54, .60, y))
    * Math.max(1 - S(-.047, .040, z), S(.58, .66, y))
  // Anche sul davanti il centro del cavallo è tela libera. Due punti
  // adiacenti non devono essere tirati da femori quasi contrapposti.
  const centro = (1 - S(.002, .025, x)) * S(.49, .55, y) * (1 - S(.62, .68, y))
  // Sotto la cintura le due metà della cucitura risalgono insieme.
  const vita = (1 - S(.010, .066, x)) * S(.71, .772, y) * (1 - S(.793, .852, y))
  const presa = Math.max(pannello, vita)
  if (!presa && !centro) return
  const femore = lato > 0 ? 2 : 6, altro = 8 - femore
  // Distendi la transizione femore-tibia sul retro della rotula.
  // Il perno resta a 498 mm e la pezza anteriore conserva i suoi pesi.
  // snoda concentra la rotazione al centro. Distribuiscila su un tratto
  // più lungo, sfumando verso il rialzo della cucitura interna.
  // Lascia spazio al lembo interno quando coscia e polpaccio si chiudono.
  // Il rialzo del cavallo dipende da x. Accompagna il rientro della tela
  // anticipando la distribuzione della rotazione verso la cucitura.
  const incavo = posteriore * S(.37, .43, quota) * (1 - S(.57, .63, quota))
  p[0] += lato * .004 * incavo * G(quota, .498, .075) * G(x, .050, .035) * S(0, .030, x)
  const presaRotula = S(.030, .085, x)
  const piega = .30 * (quota - .498) * G(quota, .498, .135)
    * (posteriore * presaRotula + incavo * (S(0, .090, x) - presaRotula))
  const tibia = 1 - S(.311, .685, quota - piega)
  const bacino = .47 * S(.63, .902, quota) + .086 * vita
  const ponte = .5 * (1 - S(0, .069, x)) * S(.54, .69, quota)
  // Mescolare per osso prima di scegliere i quattro canali. Il cambio
  // di quota non deve scambiare di colpo tibia e schiena o cancellare
  // il peso originario della schiena al limite esterno della correzione.
  const diviso = (1 - tibia - bacino) * ponte
  const ids = [femore, femore + 1, altro, 0]
  const pesi = [1 - tibia - bacino - diviso, tibia, diviso, bacino]
  for (let i = 0; i < 4; i++) pesi[i] *= 255 * presa
  for (let i = 0; i < 4; i++) {
    if (!q.w[i]) continue
    const id = q.o[i], w = (1 - presa) * q.w[i], j = ids.indexOf(id)
    if (j < 0) { ids.push(id); pesi.push(w) }
    else pesi[j] += w
  }
  if (centro) {
    const scambio = (pesi[0] - pesi[2]) * .5 * centro
    pesi[0] -= scambio
    pesi[2] += scambio
  }
  const ordine = ids.map((_, i) => i).sort((a,b) => pesi[b] - pesi[a] || ids[a] - ids[b])
  let somma = 0
  for (let i = 0; i < 4; i++) somma += pesi[ordine[i]]
  let resto = 255
  for (let i = 3; i >= 0; i--) {
    const j = ordine[i]
    q.o[i] = ids[j]
    q.w[i] = i ? Math.round(255 * pesi[j] / somma) : resto
    resto -= q.w[i]
  }
}
// Il guscio resta teso sopra la spalla e la punta del gomito.
// Sul lato interno il tessuto si raccoglie in due pieghe oblique,
// sopra la ghetta forma una sacca che si chiude sul polso.
function guscio(p) {
  const x = Math.abs(p[0]), y = p[1], z = p[2]
  const br = S(.165, .235, x - Math.max(0, y - 1.4) * .5)
  let h = busto(p, 1)
  if (br > 0) {
    const q = [x - SP[0], y - SP[1], z], l = dot(q, ASSE)
    const r = più(q, ASSE, -l), esterno = dot(r, FUORI)
    const dentro = S(-.035, .045, r[2]), u = l + .32 * esterno
    const gomito = .011 * G(l,.29,.084) * (1 - dentro)
      + dentro * (.012 * G(u,.245,.023) - .005 * G(u,.281,.022) + .010 * G(u,.315,.026))
    const polso = .011 * G(l - .28*r[2],.438,.046) * (1 - S(.465,.508,l))
    h += br * (gomito + polso + .006 * G(l,.12,.08) - .008 * G(l,.365,.105))
  }
  if (br < 1) {
    const costato = S(.025,.145,x), basso = G(y + .18*x,.998,.08)
    const diagonale = y - .52*x + (z < 0 ? .045 : 0)
    h += (1 - br) * costato * (.010 * basso + .008 * G(diagonale,1.165,.038)
      - .004 * G(diagonale,1.214,.024) + .007 * G(y,1.347,.081))
  }
  return h
}

// Camere ampie sul petto, più corte dove la manica deve flettersi.
// La quota delle cuciture si alza verso il centro della schiena.
const FILE = [.838,.899,.979,1.065,1.148,1.247,1.354,1.443,1.51]
const GIRI = [-.06,.004,.094,.18,.253,.313,.39,.455,.513,.60]
const trapunta = (q, G, arco, seme) => { let i = 0; while (i < G.length - 2 && q > G[i + 1]) i++; const a = G[i], b = G[i + 1], u = Math.min(1, Math.max(0, (q - a) / (b - a))), d = Math.min(q - a, b - q), k = seme * 17 + i, pi = .90 + .16 * S(-.5, .5, rumore(arco * 9 + k * 5, k, 1.5)), dolce = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * Math.pow(u, 1.10) - 1), 2.4)), .78)
  return dolce * Math.min(.021, (b-a)*.235) * pi + .0013 * Math.exp(-Math.max(0, d) / .014) * piega(arco / (.046 + .010 * h1(k + 3)) + 1.2 * rumore(arco * 8, k, 7)) * S(0, .006, d) + dolce * .0008 * rumore(arco * 22, q * 22, k) }
function piuma(p) {
  const s = p[0] < 0 ? -1 : 1, x = Math.abs(p[0]), y = p[1], br = S(.165, .235, x - Math.max(0, y - 1.4) * .5), q = [x - SP[0], y - SP[1], p[2]], l = dot(q, ASSE), r = più(q, ASSE, -l), an = Math.atan2(dot(r, FUORI), r[2] * .97), ab = Math.atan2(p[0], p[2]), n = rumore(p[0] * 7, y * 7, p[2] * 7), fine = S(.822, .842, y) * (1 - S(1.485, 1.515, y)) * (1 - S(.500, .515, l) * br)
  const t = br < 1 ? trapunta(y - .023 * Math.cos(ab * 2) * G(y,1.245,.19) + .0015 * n, FILE, ab * .17, 1) : 0, m = br > 0 ? trapunta(l + .014 * Math.sin(an) * G(l,.28,.18) + .0015 * n, GIRI, an * .062, s > 0 ? 2 : 3) : 0
  const fianco = S(.10,.18,x) * G(y,1.13,.185)
  const gomito = G(l,.285,.075) * S(-.04,.04,r[2])
  return .0085 * fine + fine * ((1 - br) * t * (1 - .52*fianco) + br * m * (1 - .55*gomito) - .0075 * G(br, .5, .16) * (y < 1.47 ? 1 : 0)) + .16 * br * busto(p, 2.2) }
/** La manica di partenza è larga come un camice: si stringe fra spalla e polso, di più sull'avambraccio. */
const magra = (p, k) => { const x = Math.abs(p[0]), t = dot([x - SP[0], p[1] - SP[1], p[2]], ASSE) / LB; return k * S(.165, .235, x - Math.max(0, p[1] - 1.4) * .5) * S(.10, .42, t) * (1 - S(.84, .96, t)) }
// come è tagliato ogni capo: pieghe, quanto è largo il ferro da stiro, passo massimo della maglia (m), quanto rientra la fodera
const TAGLIO = {
  giacca: { f: guscio, ferro: .019, giri: 3, passo: .0125, fine: .00085, zip: true, tasche: [[.104, .104, .134, .236], [.400, .104, .368, .236], [.3355, .284, .332, .412]], polsi: true },
  piumino: { da: 'giacca', f: (p) => piuma(p) - magra(p, .0050), ferro: .024, giri: 4, passo: .0112, fine: .0014, zip: true, tesa: true, tasche: [[.104, .104, .134, .236], [.400, .104, .368, .236]] },
  maglione: { f: (p) => busto(p, 1.5) * .8 + .006 * (1 - S(1.36, 1.44, p[1])) * S(.862, .875, p[1]), passo: .0125, fine: .0009, ferro: .016 }, calzoni: { f: gambe, ferro: .009, passo: .0125, fine: .0010 },
}
/** Attorno a gomiti e ginocchia la maglia è fitta anche dove a riposo la stoffa è liscia: lì piega dopo, quando ci si muove (pieghe.js). */
const snodo = (a, b) => { const x = Math.abs(a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, z = (a[2] + b[2]) / 2; return Math.hypot(x - .416, y - 1.230, z + .019) < .105 || x < .24 && Math.hypot((y - .497) * .9, 0) < .115 }
// Ai due lati di un triangolo dell'ascella possono alternarsi clavicola e
// braccio fra i quattro pesi. Ripartisci il carico lungo il giro manica,
// passando per l'osso a mezza rotazione (62/63). Al fondo la tela scavalca
// le due cosce, con una sola transizione morbida al centro del bacino.
function raccorda(q, ossa, pesi, pendenza, presaCosce) {
  const x = Math.abs(q.p[0]), y = q.p[1], sx = q.p[0] > 0
  let t
  if (y < .96) {
    t = .85 * S(.96, .84, y)
    const gambe = presaCosce * S(.99, .78, y), lato = S(-.13, .13, q.p[0])
    ossa[0] = 0; ossa[1] = 1; ossa[2] = 2; ossa[3] = 6
    pesi[0] = .97 - gambe; pesi[1] = .03
    pesi[2] = gambe * lato; pesi[3] = gambe * (1 - lato)
  } else {
    t = S(.065, .135, x) * S(.37, .275, x) * S(1.09, 1.21, y) * S(1.55, 1.44, y)
    if (!t) return
    const manica = S(.105, .28, x + .14 * (y - 1.31))
    const braccio = S(.185, .35, x + pendenza * (1.36 - y))
    const petto = S(1.15, 1.42, y)
    ossa[0] = 10; ossa[1] = 11; ossa[2] = sx ? 62 : 63; ossa[3] = sx ? 15 : 34
    pesi[0] = (1 - manica) * (1 - petto); pesi[1] = (1 - manica) * petto
    pesi[2] = manica * (1 - braccio); pesi[3] = manica * braccio
  }
  // Quattro pesi nuovi e al massimo quattro ossa originali diverse.
  let n = 4
  for (let i = 0; i < 4; i++) pesi[i] = pesi[i] * t * 255
  for (let i = 0; i < 4; i++) {
    let j = 0
    while (j < n && ossa[j] !== q.o[i]) j++
    if (j === n) { ossa[j] = q.o[i]; pesi[j] = 0; n++ }
    pesi[j] += q.w[i] * (1 - t)
  }
  // Inserimento stabile per conservare la precedenza a parità di peso.
  for (let i = 1; i < n; i++) {
    const o = ossa[i], w = pesi[i]
    let j = i
    while (j > 0 && pesi[j - 1] < w) {
      ossa[j] = ossa[j - 1]; pesi[j] = pesi[j - 1]; j--
    }
    ossa[j] = o; pesi[j] = w
  }
  const s = pesi[0] + pesi[1] + pesi[2] + pesi[3]
  let resto = 255
  for (let i = 0; i < 4; i++) {
    q.o[i] = ossa[i]
    q.w[i] = Math.round(pesi[i] * 255 / s)
    resto -= q.w[i]
  }
  q.w[0] += resto
}

export const CAPI = Object.keys(TAGLIO).map((n) => [n, TAGLIO[n].da ?? n]) // [capo, pezzo del file da cui è tagliato]
/** Cuce un capo per chi è vicino, a fettine: chi la chiama decide quando andare avanti, così non ci sono scatti. B: i dati del file; z: il pezzo; scala: metri per unità. */
export function* cuciCapo(B, z, nome, scala, aggiunte) {
  const c = TAGLIO[nome], sc = scala / 32767, [v0, n, i0, m] = z.liv[0], V = []; let T = Array.from({ length: m }, (_, k) => B.i[i0 + k])
  for (let k = 0; k < n; k++) { const o = (v0 + k) * PASSO, h = o >> 1; V.push({ p: [B.i16[h] * sc, B.i16[h + 1] * sc, B.i16[h + 2] * sc], n: uni([B.i8[o + 6], B.i8[o + 7], B.i8[o + 8]]), t: B.u8[o + 9], u: B.u16[h + 5] / 65535, v: B.u16[h + 6] / 65535, o: [...B.u8.subarray(o + 14, o + 18)], w: [...B.u8.subarray(o + 18, o + 22)] }) }
  // i punti doppi (dove si apre il disegno) valgono come uno solo
  let gr, N; const salda = () => { const M = new Map(); gr = new Int32Array(V.length); N = 0; V.forEach((q, k) => { const a = `${Math.round(q.p[0] * 4000)},${Math.round(q.p[1] * 4000)},${Math.round(q.p[2] * 4000)}`; let g = M.get(a); if (g === undefined) M.set(a, g = N++); gr[k] = g }) }
  const somma = (f) => { const a = Array.from({ length: N }, () => [0, 0, 0]); f(a); return a.map(uni) }
  const spalma = (A) => V.forEach((q, k) => { q.n = A[gr[k]] })
  salda(); spalma(somma((a) => V.forEach((q, k) => { const g = a[gr[k]]; for (let i = 0; i < 3; i++) g[i] += q.n[i] })))
  if (c.passo) { for (let giro = 0; giro < (c.giri ?? 2); giro++) { const gia = new Map(), nuovi = [], mezzo = (a, b) => {
    const A = V[a], C = V[b]; const l = Math.hypot(...meno(A.p, C.p)); if (l < (giro > 1 ? .0165 : c.passo)) return -1; const k = a < b ? a * 65536 + b : b * 65536 + a; if (gia.has(k)) return gia.get(k)
    const fra = (x, y, t) => c.f(x.map((q, i) => q * (1 - t) + y[i] * t)); A.h ??= c.f(A.p); C.h ??= c.f(C.p); if (l < (snodo(A.p, C.p) ? .015 : .034) && [[A, C, .5], [A, C, .25], [C, A, .25]].every(([x, y, t]) => Math.abs(fra(x.p, y.p, t) - x.h * (1 - t) - y.h * t) < c.fine)) { gia.set(k, -1); return -1 } // si infittisce solo dove la stoffa piega davvero
    const W = new Map(); for (const q of [A, C]) q.o.forEach((o, i) => W.set(o, (W.get(o) ?? 0) + q.w[i])); const w = [...W].sort((x, y) => y[1] - x[1] || x[0] - y[0]).slice(0, 4), s = w.reduce((x, y) => x + y[1], 0) || 1; while (w.length < 4) w.push([0, 0]); const M = A.p.map((x, i) => (x + C.p[i]) / 2), da = dot(A.n, meno(M, A.p)), db = dot(C.n, meno(M, C.p))
    const q = { p: M.map((x, i) => x - .5 * (da * A.n[i] + db * C.n[i]) / 2), n: uni(più(A.n, C.n, 1)), t: A.t, u: (A.u + C.u) / 2, v: (A.v + C.v) / 2, o: w.map((x) => x[0]), w: w.map((x) => Math.round(255 * x[1] / s)) }; q.w[0] += 255 - q.w.reduce((x, y) => x + y, 0); V.push(q); gia.set(k, V.length - 1); return V.length - 1 }
    for (let k = 0; k < T.length; k += 3) { if (k % 360 === 0) yield; const [a, b, d] = [T[k], T[k + 1], T[k + 2]], x = mezzo(a, b), y = mezzo(b, d), w = mezzo(d, a), q = (x >= 0) + (y >= 0) + (w >= 0)
      if (!q) nuovi.push(a, b, d); else if (q === 3) nuovi.push(a, x, w, x, b, y, w, y, d, x, y, w); else if (q === 1) x >= 0 ? nuovi.push(a, x, d, x, b, d) : y >= 0 ? nuovi.push(a, b, y, a, y, d) : nuovi.push(a, b, w, w, b, d); else x < 0 ? nuovi.push(a, b, y, a, y, w, w, y, d) : y < 0 ? nuovi.push(a, x, w, x, b, d, x, d, w) : nuovi.push(a, x, d, x, b, y, x, y, d) } T = nuovi } yield; salda(); yield }
  const facce = (a) => { for (let k = 0; k < T.length; k += 3) { const [i, j, l] = [T[k], T[k + 1], T[k + 2]], f = croce(meno(V[j].p, V[i].p), meno(V[l].p, V[i].p)); for (const q of [i, j, l]) { const g = a[gr[q]]; g[0] += f[0]; g[1] += f[1]; g[2] += f[2] } } }
  // Il pezzo di partenza ha grinze a spigolo vivo, in certi punti ripiegate su sé stesse, uguali per tutti: prima di piegare a modo nostro si stira. Si lavora sul cartamodello (u, v): ogni punto va
  // dove lo mette il piano che meglio passa per i vicini nel raggio del ferro. Così si distende anche il disegno, e zip e cuciture restano dritte. `ferro` = raggio in metri; i bordi restano dove sono.
  if (c.ferro) { const R = c.ferro / 1.28, CE = R * 2, cas = new Map(), cella = (u, v) => Math.floor(u / CE) * 4096 + Math.floor(v / CE), conta = new Map(), fermo = new Uint8Array(N); V.forEach((q, k) => { const w = cella(q.u, q.v); cas.has(w) ? cas.get(w).push(k) : cas.set(w, [k]) })
    for (let k = 0; k < T.length; k++) { const a = gr[T[k]], b = gr[T[k - k % 3 + (k + 1) % 3]], w = a < b ? a * 1e6 + b : b * 1e6 + a; conta.set(w, (conta.get(w) ?? 0) + 1) } for (const [w, n] of conta) if (n === 1) { fermo[Math.floor(w / 1e6)] = 1; fermo[w % 1e6] = 1 }
    const so = Array.from({ length: N }, () => [0, 0, 0, 0])
    for (let k = 0; k < V.length; k++) { if (k % 250 === 0) yield; const q = V[k], cu = Math.floor(q.u / CE), cv = Math.floor(q.v / CE); let w = 0, x = 0, y = 0, xx = 0, xy = 0, yy = 0; const P = [0, 0, 0], X = [0, 0, 0], Y = [0, 0, 0]
      for (let i = cu - 1; i <= cu + 1; i++) for (let j = cv - 1; j <= cv + 1; j++) for (const h of cas.get(i * 4096 + j) ?? []) { const o = V[h], du = (o.u - q.u) / R, dv = (o.v - q.v) / R, d2 = du * du + dv * dv; if (d2 > 4 || Math.abs(o.p[0] - q.p[0]) + Math.abs(o.p[1] - q.p[1]) + Math.abs(o.p[2] - q.p[2]) > c.ferro * 4.5) continue
        const g = Math.exp(-d2); w += g; x += g * du; y += g * dv; xx += g * du * du; xy += g * du * dv; yy += g * dv * dv; for (let e = 0; e < 3; e++) { const z = g * o.p[e]; P[e] += z; X[e] += z * du; Y[e] += z * dv } }
      // il valore al centro del piano dei minimi quadrati
      const A = xx * yy - xy * xy, B = xy * y - x * yy, C = x * xy - xx * y, de = w * A + x * B + y * C, g = so[gr[k]], bene = w > 4 && de > 1e-4 * w * w * w; for (let e = 0; e < 3; e++) g[e] += bene ? (P[e] * A + X[e] * B + Y[e] * C) / de : q.p[e]; g[3]++ }
    V.forEach((q, k) => { const g = so[gr[k]], t = fermo[gr[k]] ? 0 : 1 - S(1.43, 1.49, q.p[1]); q.p = q.p.map((x, e) => x + (g[e] / g[3] - x) * t); delete q.h }); const F = somma(facce); let s = 0; V.forEach((q, k) => { s += dot(F[gr[k]], q.n) }); const d = s < 0 ? -1 : 1; spalma(F.map((f) => [f[0] * d, f[1] * d, f[2] * d])); yield }
  const cav = new Float32Array(V.length)
  if (c.f) {
    const verso = Math.sign(somma(facce).reduce((s, f, g) => s, 0) || 1); { let k = 0; for (const q of V) { if (k++ % 300 === 0) yield; q.p = più(q.p, q.n, q.h ?? c.f(q.p)) } }
    if (nome === 'giacca' || nome === 'piumino') {
      for (let i = 0; i < V.length; i++) {
        if (i % 500 === 0) yield
        tagliaGiacca(V[i].p, nome === 'piumino')
      }
    }
    if (nome === 'calzoni') {
      for (let i = 0; i < V.length; i++) {
        if (i % 500 === 0) yield
        taglioCalzoni(V[i])
      }
    }
    const F = somma(facce); let s = 0; V.forEach((q, k) => { s += dot(F[gr[k]], q.n) }); const dir = (s < 0 ? -1 : 1) * verso
    spalma(F.map((f) => [f[0] * dir, f[1] * dir, f[2] * dir]))
    // quanto un punto sta in una valle (+) o su un dosso (−): serve alle ombre e ai colori consumati
    let L = new Float32Array(N), Q = new Float32Array(N); for (let k = 0; k < T.length; k++) { const a = T[k], b = T[k - k % 3 + (k + 1) % 3], d = meno(V[b].p, V[a].p), l = Math.hypot(...d) || 1; L[gr[a]] += dot(d, V[a].n) / l; Q[gr[a]]++; L[gr[b]] -= dot(d, V[b].n) / l; Q[gr[b]]++ }
    for (let g = 0; g < N; g++) L[g] /= Q[g] || 1; const M = new Float32Array(N), K = new Float32Array(N); for (let k = 0; k < T.length; k++) { const a = gr[T[k]], b = gr[T[k - k % 3 + (k + 1) % 3]]; M[a] += L[b]; K[a]++; M[b] += L[a]; K[b]++ } V.forEach((_, k) => { const g = gr[k]; cav[k] = Math.max(-1, Math.min(1, (L[g] * .5 + M[g] / (K[g] || 1) * .5) * 4.2)) })
  }
  if (nome !== 'calzoni') {
    // Sul piumino il braccio trascinava troppo presto l'imbottitura sotto l'ascella.
    const pendenza = nome === 'piumino' ? .18 : .35
    // L'orlo imbottito segue di più il bacino per non schiacciarsi fra le cosce in curva.
    const presaCosce = nome === 'piumino' ? .44 : .53
    const ossa = new Uint8Array(8), pesi = new Float64Array(8)
    for (let i = 0; i < V.length; i++) {
      if (i % 500 === 0) yield
      const p = V[i].p
      const orlo = p[1] < .96 && (nome === 'giacca' || nome === 'piumino')
      raccorda(V[i], ossa, pesi, pendenza, orlo ? presaOrlo(p, presaCosce, nome === 'piumino') : presaCosce)
    }
  }
  if (nome === 'giacca') yield* raccordaAscella(V, T, gr)
  yield; const X = [], agg = (q, p, nn, extra) => { V.push({ ...q, p, n: nn, ...extra }); return V.length - 1 }
  // l'orlo: la stoffa gira, ha uno spessore e dentro si vede la fodera
  { const E = new Map(); for (let k = 0; k < T.length; k++) { const a = T[k], b = T[k - k % 3 + (k + 1) % 3], ga = gr[a], gb = gr[b], w = ga < gb ? ga * 1e6 + gb : gb * 1e6 + ga; E.has(w) ? E.set(w, null) : E.set(w, [a, b, T[k - k % 3 + (k + 2) % 3]]) }
    const D = new Map(), bordo = [...E.values()].filter(Boolean); for (const [a, b, d] of bordo) { const e = uni(meno(V[b].p, V[a].p)); let f = meno(V[a].p, V[d].p); f = uni(più(f, e, -dot(f, e))); for (const q of [a, b]) { const g = D.get(gr[q]) ?? [0, 0, 0]; D.set(gr[q], più(g, f, 1)) } }
    const guscio = nome === 'giacca' || nome === 'piumino'
    const giri = new Map(), anello = (q) => {
      if (giri.has(q)) return giri.get(q)
      const A = V[q], d = uni(D.get(gr[q])), n = A.n
      const P = [[.0022, -.0004, .8, .6], [.0030, -.0022, 1, -.1], [.0014, -.0040, .4, -.9], [-.0220, -.0046, 0, -1]]
      const r = [q, ...P.map(([x, y, a, b], i) => {
        if (guscio && A.p[1] > 1.48) {
          const interno = risvoltoCollo(A.p, i)
          return agg(A, interno.p, interno.n, { fod: i > 0 })
        }
        if (guscio && A.p[1] < .90) {
          const interno = foderaGiacca(A.p, i)
          return agg(A, interno.punto, uni(interno.n), { fod: i > 0 })
        }
        return agg(A, più(più(A.p, d, x), n, y), uni(più([d[0] * a, d[1] * a, d[2] * a], n, b)), { fod: i > 2 })
      })]
      giri.set(q, r)
      return r
    }
    for (const [a, b] of bordo) { const x = anello(a), y = anello(b); for (let k = 0; k < 4; k++) X.push(y[k], x[k], x[k + 1], y[k], x[k + 1], y[k + 1]) } }
  yield
  // dal disegno piatto al capo cucito: serve per appoggiare zip e linguette dove dice la mappa
  const G2 = 48, cas = new Map(); for (let k = 0; k < T.length; k += 3) { const q = [V[T[k]], V[T[k + 1]], V[T[k + 2]]], a = Math.min(...q.map((x) => x.u)), b = Math.max(...q.map((x) => x.u)), d = Math.min(...q.map((x) => x.v)), e = Math.max(...q.map((x) => x.v)); for (let i = Math.floor(a * G2); i <= Math.floor(b * G2); i++) for (let j = Math.floor(d * G2); j <= Math.floor(e * G2); j++) { const w = i * 100 + j; cas.has(w) ? cas.get(w).push(k) : cas.set(w, [k]) } }
  const su = (u, v) => { for (const k of cas.get(Math.floor(u * G2) * 100 + Math.floor(v * G2)) ?? []) { const [a, b, d] = [V[T[k]], V[T[k + 1]], V[T[k + 2]]], den = (b.v - d.v) * (a.u - d.u) + (d.u - b.u) * (a.v - d.v); if (!den) continue; const x = ((b.v - d.v) * (u - d.u) + (d.u - b.u) * (v - d.v)) / den, y = ((d.v - a.v) * (u - d.u) + (a.u - d.u) * (v - d.v)) / den, w = 1 - x - y; if (x < -.002 || y < -.002 || w < -.002) continue
    const pr = x >= y && x >= w ? a : y >= w ? b : d; return { p: [0, 1, 2].map((i) => a.p[i] * x + b.p[i] * y + d.p[i] * w), n: uni([0, 1, 2].map((i) => a.n[i] * x + b.n[i] * y + d.n[i] * w)), o: pr.o, w: pr.w, t: 0 } } return null }
  const lati = (a, b, d) => { const f = croce(meno(V[b].p, V[a].p), meno(V[d].p, V[a].p)), k = dot(f, più(più(V[a].n, V[b].n, 1), V[d].n, 1)); k * giro >= 0 ? X.push(a, b, d) : X.push(a, d, b) }, giro = (() => { let s = 0; for (let k = 0; k < Math.min(T.length, 900); k += 3) s += dot(croce(meno(V[T[k + 1]].p, V[T[k]].p), meno(V[T[k + 2]].p, V[T[k]].p)), V[T[k]].n); return s < 0 ? -1 : 1 })()
  // cose = che cosa è (0 zip, 1 cursore, 2 linguetta), x lungo la larghezza 0..1, y metri lungo la striscia / 2
  const cosa = (q, che, x, y, n, alza) => agg(q, più(q.p, q.n, alza), n, { s: 13, u: (che + .02 + .96 * x) / 8, v: Math.min(.999, y / 2) })
  /** Una striscia sulla stoffa: prof = [[di lato (mm), alzata (mm)]…] */
  const striscia = (u0, v0, u1, v1, prof, che, passo = .007) => { const du = u1 - u0, dv = v1 - v0, file = [], L = Math.hypot(du, dv), k = Math.max(2, Math.ceil(L * 1.28 / passo)), nx = -dv / L, ny = du / L, w = prof[prof.length - 1][0] - prof[0][0]; let prima = null, l = 0, pp = null, capo = null
    for (let i = 0; i <= k; i++) { const u = u0 + du * i / k, v = v0 + dv * i / k, r = prof.map(([x]) => su(u + nx * x / 1280, v + ny * x / 1280)); if (r.some((q) => !q)) continue; file.push(r) }
    if (c.tesa) { const P = file.map((r) => r.map((q) => q.p)), w = 3; file.forEach((r, i) => r.forEach((q, j) => { const a = [0, 0, 0]; let k = 0; for (let d = -w; d <= w; d++) { const o = P[i + d]?.[j]; if (o) { k++; a[0] += o[0]; a[1] += o[1]; a[2] += o[2] } } const g = a.map((x) => x / k), su = dot(meno(q.p, g), q.n); q.p = più(su > 0 ? q.p : g, q.n, .0032) })) }
    for (let i = 0; i < file.length; i++) { const r = file[i]; const me = r[r.length >> 1]; if (pp) l += Math.hypot(...meno(me.p, pp)); pp = me.p; const lato = uni(meno(r[r.length - 1].p, r[0].p)), fine = i === 0 || i === file.length - 1 ? .25 : 1
      const q = r.map((a, j) => { const s0 = j ? prof[j][1] - prof[j - 1][1] : prof[1][1] - prof[0][1], s1 = j < prof.length - 1 ? prof[j + 1][1] - prof[j][1] : s0, x0 = j ? prof[j][0] - prof[j - 1][0] : 1, x1 = j < prof.length - 1 ? prof[j + 1][0] - prof[j][0] : 1, pe = (s0 / (x0 || .1) + s1 / (x1 || .1)) / 2; return cosa({ ...a, o: me.o, w: me.w }, che, (prof[j][0] - prof[0][0]) / w, l, uni(più(a.n, lato, -pe * .7)), prof[j][1] / 1000 * fine) })
      if (prima) for (let j = 0; j < q.length - 1; j++) { lati(prima[j], prima[j + 1], q[j]); lati(prima[j + 1], q[j + 1], q[j]) } prima = q; capo ??= { me, lato }; capo.fine = { me, lato, l } } if (capo) capo.file = file; return capo }
  const cursore = (E, gr) => cursoreTecnico(E, gr, agg, lati, c.tesa)
  yield; if (c.zip) cursore(striscia(.25, .034, .25, .600, [[-12, .1], [-11, 1.5], [-6.5, 1.9], [-3.6, 1.7], [-2.6, .9], [0, 1.6], [2.6, .9], [3.6, 1.7], [6.5, 1.9], [11, 1.5], [12, .1]], 0), 1.1)
  for (const [a, b, d, e] of c.tasche ?? []) cursore(striscia(a, b, d, e, [[-7.5, .1], [-6.5, 1.5], [-3.2, 1.8], [-2.2, .7], [0, 1.3], [2.2, .7], [3.2, 1.8], [6.5, 1.5], [7.5, .1]], 0), .85)
  if (c.polsi) for (const [a, b] of [[.228, .300], [.728, .800]]) striscia(a, .9515, b, .9515, [[-12, .1], [-11.4, 2.4], [-9, 3], [0, 3.2], [9, 3], [11.4, 2.4], [12, .1]], 2)
  // Il generatore offline ricava i pannelli dalla stessa superficie già cucita.
  if (aggiunte) yield* aggiunte(V, T, nome, c, su, agg, lati)
  if (nome === 'giacca' || nome === 'piumino') {
    raccordaCollo(V,T)
    for (const v of V) if (v.p[1] > 1.48 && v.s === undefined) { const l = Math.hypot(v.p[0], v.p[2]); if (l < .16 && (v.n[0] * v.p[0] + v.n[2] * v.p[2]) / l < -.25) { v.fod = true; } } // il colletto ripiegato mostra dentro la fodera, non il disegno di fuori
    for (let i=0; i<V.length; i++) {
      if (i%500===0) yield
      if (V[i].p[1]<.88) ripiegaGiacca(V[i])
    }
  }
  yield; T = T.concat(X)
  const b = new ArrayBuffer(V.length * PASSO), i16 = new Int16Array(b), u16 = new Uint16Array(b), i8 = new Int8Array(b), u8 = new Uint8Array(b), str = new Uint8Array(V.length)
  V.forEach((q, k) => { const o = k * PASSO, h = o >> 1; for (let a = 0; a < 3; a++) { i16[h + a] = Math.round(q.p[a] / sc); i8[o + 6 + a] = Math.round(q.n[a] * 127) } u8[o + 9] = q.t; u16[h + 5] = Math.round(Math.min(1, Math.max(0, q.u)) * 65535); u16[h + 6] = Math.round(Math.min(1, Math.max(0, q.v)) * 65535); for (let a = 0; a < 4; a++) { u8[o + 14 + a] = q.o[a]; u8[o + 18 + a] = q.w[a] }
    str[k] = (q.s ?? z.strato) + 16 * (q.fod ? 15 : 8 + Math.round((cav[k] ?? 0) * 6)) })
  return { i16, i8, u8, i: V.length > 65535 ? new Uint32Array(T) : new Uint16Array(T), v0: 0, n: V.length, i0: 0, m: T.length, strato: z.strato, str }
}
