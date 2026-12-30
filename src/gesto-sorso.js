// Bicchieri dei clienti: quote delle FORME in persone-cose.js e
// distanze della presa di Persone. Tutte le misure sono in metri.
import { AZIONI, B, liscio, vaga } from './movimenti.js'

// Gli scarti spostano il calice sullo stelo e i boccali sull'ansa.
// Ruota di un numero intero di settori del vetro per mantenere l'orlo sulle labbra.
function presa(lungo, fuori, x, y, z, settori = 0) {
  const angolo = settori * Math.PI / 7
  return { x, y, z, lungo: lungo + x, fuori: fuori + z, sn: Math.sin(angolo), cs: Math.cos(angolo) }
}
const bicchieri = {
  boccale:    { bordo: .078, r: .041,  base: .062, dita: .26, pollice: .78, alza: 50, ...presa(.088, .052,  .009,  .007, .049, 3) },
  bombardino: { bordo: .045, r: .031,  base: .050, dita: .28, pollice: .84, alza: 48, ...presa(.088, .042,  .002,  .008, .044, 2), cannuccia: true },
  grappino:   { bordo: .032, r: .0185, base: .030, dita: .36, pollice: .18, alza: 58, ...presa(.110, .032, -.019, -.002, .001) },
  vino:       { bordo: .085, r: .030,  base: .090, dita: .80, pollice: .16, alza: 57, ...presa(.100, .022, -.010,  .033, .004) }
}
export const presaBicchiere = tipo => bicchieri[tipo]
// Estremità superiore della cannuccia dopo la rotazione dell'ansa.
const b = bicchieri.bombardino, canna = .012 - .07 * Math.sin(.28)
const cx = b.cs * canna + b.sn * .006, cy = .05 + .07 * Math.cos(.28), cz = b.cs * .006 - b.sn * canna
const punto = { x: 0, y: 0, z: 0 }
const interpola = (a, b, q) => a + q * (b - a)
const fase = (u, a, b, c, d) => liscio(a, b, u) * (1 - liscio(c, d, u))

const caso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }

// In piedi il copione iniziale ha già mosso gambe, busto e braccio libero.
// In pista da ballo o durante un saluto basta chiudere le dita sul manico.
export function gestoSorso(c, t, m, p, azione = 'siede') {
  if (c.mente && azione !== 'siede') azione = p.fa_ // quello che fa davvero adesso (intenzioni.js), non il posto che ha
  const inPiedi = azione !== 'siede', brindisi = azione === 'brinda' && m.punto
  if (!inPiedi) AZIONI.siede(c, t, m)
  else if (!brindisi && azione !== 'parla' && azione !== 'beve' && azione !== 'balla' && azione !== 'abbraccio') return
  const i = m.bicchiere ?? 1, lato = i ? 'R' : 'L'
  let vetro
  for (const q of p.cose) if (q.lato === lato && bicchieri[q.tipo]) {
    vetro = bicchieri[q.tipo]
    if (inPiedi) m.vetro = q.tipo
    break
  }
  if (!vetro) return
  if (inPiedi && (p.saluta > 0 || azione === 'balla' || azione === 'abbraccio')) {
    c.dita(i, vetro.dita, vetro.pollice)
    return
  }

  // Alcuni sorseggiano a metà conversazione, altri seguono il coro. Le pause
  // si allungano in modo indipendente da durata, peso e rotazione della mano.
  const { T, k, s } = c, parla = (inPiedi ? azione : m.fa) === 'parla', segno = i ? 1 : -1
  const durata = (parla ? 11.6 : 8.8) + .27 * s
  const base = inPiedi || m.daTavola == null ? t / durata + s : (t - m.daTavola - 1.45) / durata
  const giro = base + .016 * Math.sin(.73 * t + s)
  // Chi ha una mente (intenzioni.js) beve quando gli va: un sorso corto o lungo, poi il bicchiere riposa.
  const M = c.mente, sorso = M && !brindisi ? M.giro('sorso', t, 5, 1, 7, 34) : 1, quale = M?.giri.sorso?.n ?? 0
  // La regia sincronizza il rumore dei quattro vetri e gli schizzi a .135.
  const u = brindisi ? (m.fase ?? 0) * 9.6 - 2.45 - (M ? 1.3 * M.vispo : 0) : M ? sorso * 5 : (giro - Math.floor(giro)) * durata
  const cin = brindisi ? fase(m.fase ?? 0, M ? .004 + .05 * M.vispo : .015, .116, M ? .165 + .06 * (1 - M.vispo) : .165, M ? .27 + .11 * (1 - M.vispo) : .299) : 0
  const su = fase(u, .3, 1.53, 3.18, 4.38)
  const avvicina = fase(u, .09, 1.31, 3.17, 4.18)
  const inclina = fase(u, 1.47, 2.12, 2.62, 3.13)
  const gola = fase(u, 2.03, 2.24, 2.84, 3.05) * Math.sin((u - 2) * 11)
  const soddisfatto = fase(u, 3.18, 3.57, 4.2, 4.87)
  const presa = fase(u, .12, .39, 4.4, 4.69)
  const sguardo = fase(u, .025, .32, .91, 1.42)
  const livello = 1 - (p.pieno ?? 1)
  const gradi = (vetro.alza + (vetro.cannuccia ? 3 : 9) * livello) * inclina + 1.3 * gola
  const angolo = gradi * Math.PI / 180, sn = Math.sin(angolo), cs = Math.cos(angolo)

  // Prima gli occhi, poi il capo. All'ultimo sorso il mento sale un poco di più.
  if (brindisi) T[B.ginocchia] *= 1 - .70 * su
  T[B.sx] = interpola(T[B.sx] + 8 * cin, (inPiedi ? 7 : 12) - 1.8 * inclina, avvicina)
  T[B.tx] = (inPiedi ? (M ? (T[B.tx] + 4 * cin) * (1 - avvicina) : 1 + 4 * cin + 1.7 * vaga(t, s)) : M ? T[B.tx] * (1 - avvicina) : 3) + 9 * sguardo - 9 * avvicina - .38 * gradi - 1.4 * gola + 2.5 * soddisfatto
  T[B.ty] = interpola(T[B.ty], -4 * segno, avvicina)
  T[B.tz] *= 1 - .75 * avvicina
  T[B.brz] *= 1 - .85 * avvicina
  T[B.bry] *= 1 - .85 * avvicina
  T[B.sz] *= 1 - .85 * avvicina
  T[B.bx] *= 1 - .85 * avvicina
  T[B.gy] = 12 * sguardo + 4 * su + (M ? (1 - presa) * T[B.gy] : 0)
  T[B.gx] = interpola(T[B.gx], -11 * segno * sguardo, presa)
  T[B.occhi] = Math.max(T[B.occhi], .28 * inclina, .39 * soddisfatto)
  T[B.sorriso] = interpola(parla || brindisi ? T[B.sorriso] : .19, .035, avvicina) + .37 * soddisfatto
  // Le labbra si aprono poco prima del bordo e si richiudono quando il bicchiere si stacca.
  T[B.bocca] = interpola(T[B.bocca], .07 + (vetro.cannuccia ? .07 : .29) * fase(u, 1.05, 1.55, 2.95, 3.32) + .045 * gola, presa)
  T[i ? B.spR : B.spL] = 1 + .6 * vaga(t, s) + 4 * su + 6 * inclina + 14 * cin

  // Ruota attorno al punto del bordo che tocca le labbra. Il centro del
  // bicchiere descrive un arco, il fondo si alza senza scivolare sul viso.
  let x0 = -.183 * segno, z0, y0
  // fra un sorso e l'altro lo tiene al petto, più in basso o quasi al fianco, e ogni tanto cambia
  if (M && su > .995 && M.sorsoN !== quale) { M.sorsoN = quale; M.posto = caso(quale * 3.7 + c.seme * 1.1); M.largo = caso(quale * 5.1 + c.seme); M.alto = caso(quale * 8.3 + c.seme * 2) }
  const posto = M ? M.posto : 0, suo = M && inPiedi, largo = suo ? M.largo : .4, alto_ = suo ? M.alto : .4 // e ogni sorso fa una strada sua
  if (inPiedi) {
    y0 = 1.16 - .15 * posto + .018 * vaga(t * .95, s)
    z0 = .346 - .05 * posto + .016 * vaga(t * .72, s)
    x0 *= 1 + .3 * posto + .35 * (largo - .4)
    if (cin) {
      // Quattro boccali in quadrato. Gli orli adiacenti si sfiorano.
      const q = c.locale(punto, m.punto.x, m.punto.y, m.punto.z)
      const verso = 1 - vetro.r * Math.SQRT2 / Math.max(.2, Math.hypot(q.x,q.z))
      x0 = interpola(x0, q.x * verso, cin)
      y0 = interpola(y0, q.y, cin)
      z0 = interpola(z0, q.z * verso, cin)
    }
  } else {
    const centro = m.centro ? c.locale(punto, m.centro.x, m.centro.y, m.centro.z).z * k : .76
    z0 = (.404 + .055 * liscio(.53, .76, centro)) / k
    y0 = (m.tavolo ?? .783) / k + vetro.base + .002
  }
  let x = -.012 * segno, y = inPiedi ? 1.58 : (m.quota ?? .472) / k + .75, z = .17
  if (su && !c.nuovo) {
    c.posa.punto(punto, 'Labbro')
    c.locale(punto, punto.x, punto.y, punto.z)
    x = punto.x; y = punto.y; z = punto.z
    // Compensa il ritardo elastico del polso mentre il mento sale o scende.
    // Alla ripresa dopo una pausa il campione precedente non è più valido.
    const prec = c.sorso ??= { t, x, y, z }
    const dt = t - prec.t
    if (dt > .001 && dt <= .13) {
      const anticipo = (.118 / c.pronto + .4 * dt) / dt
      x += Math.max(-.012, Math.min(.012, anticipo * (x - prec.x)))
      y += Math.max(-.023, Math.min(.023, anticipo * (y - prec.y)))
      z += Math.max(-.023, Math.min(.023, anticipo * (z - prec.z)))
    }
    prec.x = punto.x; prec.y = punto.y; prec.z = punto.z; prec.t = t
  }
  // La tazza del bombardino include una cannuccia. Portando il bordo
  // fino alle labbra, questa si infilerebbe nel naso.
  const dx = interpola(.37, vetro === bicchieri.grappino ? .866 : .901, su), dz = Math.sqrt(1 - dx * dx)
  const alto = vetro.cannuccia ? cy : vetro.bordo
  const r = vetro.cannuccia ? cz * dx - cx * dz : vetro.r
  if (vetro.cannuccia) x -= segno * (cx * dx + cz * dz)
  const arco = 4 * su * (1 - su)
  x = interpola(x0, x, su) - (suo ? -.012 + .09 * largo : .024) * segno * arco
  y = interpola(y0, y - alto * cs + r * sn, su) + (suo ? -.02 + .11 * alto_ : .042) * arco
  z = interpola(z0, z + alto * sn + r * cs + .002, su) + .038 * arco

  // Asse delle dita e normale al palmo ruotano insieme.
  const avanti = vetro.lungo * dz - vetro.fuori * dx
  c.mano(i, x - segno * (vetro.lungo * dx + vetro.fuori * dz), y - sn * avanti - cs * vetro.y, z - cs * avanti + sn * vetro.y, 1)
  c.palmo(i, segno * dx, sn * dz, cs * dz, segno * dz, -sn * dx, -cs * dx)
  c.gomito(i, -segno * (.72 + .35 * su), -1, -.36 + .19 * su)
  c.dita(i, vetro.dita + .02 * presa, vetro.pollice)
  if (inPiedi && M && M.tra < 1) M.raccorda(c, 0)
}

// L'origine di un calice è diversa dalla presa sullo stelo. L'eventuale scarto
// segue la terna della mano, così vale anche con tavoli ruotati e clienti mancini.
export function correggiPresaSorso(M, m, tipo) {
  const presa = bicchieri[tipo]
  if (!presa || !(m.vetro === tipo || m.fa === 'beve' || m.fa === 'parla' && m.bicchiere >= 0)) return
  const e = M.elements
  for (let j = 0; j < 3; j++) {
    const x = e[j], z = e[8+j]
    e[12+j] += presa.x * x + presa.y * e[4+j] + presa.z * z
    e[j] = presa.cs * x - presa.sn * z
    e[8+j] = presa.sn * x + presa.cs * z
  }
}
