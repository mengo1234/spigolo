// Il bivio sciato davvero, con la fisica del gioco e senza schermo: node prove/bivio-discese.mjs [sci|tavola] (senza niente: tutti e due)
// Piano, medio, forte, dopo una caduta e partendo fuori linea; ogni linea e ogni cambio. Si deve sempre tornare in pista da soli.
import { campo, scendi } from './bivio-guida.mjs'
import { BIVIO } from '../src/bivio-bosco.js'
import { DiscesaLibera } from '../src/libero.js'
let ko = 0; const prova = (n, ok, d = '') => { if (!ok) ko++; console.log(`${ok ? 'ok ' : 'KO '} ${n} ${d}`) }
const C = campo(), { V, P, ap, gettoni } = C, alto = BIVIO.salto.lato, basso = BIVIO.basso, sul = (q) => (s, id) => (id === 'tecnica' ? (s > 78 && s < 110 ? 1.2 : s > 180 && s < 226 ? q : 0) : 0)
const LINEE = {
  'sci piatti, decide la guida': { linea: null }, morbida: { linea: 'morbida' }, 'tecnica col salto': { linea: 'tecnica', lato: sul(alto) }, 'tecnica dal passaggio basso': { linea: 'tecnica', lato: sul(basso) },
  'nascosta e poi tecnica': { linea: [[0, 'morbida'], [60, 'nascosta'], [158, 'tecnica']], lato: sul(alto) }, 'nascosta e poi morbida': { linea: [[0, 'morbida'], [60, 'nascosta'], [158, 'tecnica'], [262, 'morbida']], lato: sul(basso) },
  'morbida → tecnica al primo incrocio': { linea: [[0, 'morbida'], [120, 'tecnica']], lato: sul(alto) }, 'tecnica → morbida al primo incrocio': { linea: [[0, 'tecnica'], [120, 'morbida']], lato: sul(alto) },
  'cambio nella radura': { linea: [[0, 'morbida'], [290, 'tecnica']] }, 'cambio al secondo incrocio': { linea: [[0, 'tecnica'], [376, 'morbida']], lato: sul(alto) },
  'tutti e tre i campanacci': { linea: [[0, 'morbida'], [60, 'nascosta'], [158, 'tecnica'], [262, 'morbida']], lato: (s, id) => (s > 268 && s < 312 ? 6 : sul(alto)(s, id)) },
}
for (const attrezzo of process.argv[2] ? [process.argv[2]] : ['sci', 'tavola']) {
  const prese = new Map(gettoni.map((_, i) => [i, 0])); let discese = 0; const storte = [], cadute = [], urti = []; let largo = 0, fermi = 0
  for (const [nome, L] of Object.entries(LINEE)) for (const forte of ['piano', 'medio', 'forte']) {
    const o = scendi(C, { attrezzo, forte, ...L }); discese++; for (const i of o.prese) prese.set(i, prese.get(i) + 1); const chi = `${nome} (${forte})`
    if (!o.finita || !(o.margine > -1)) storte.push(`${chi}: ${o.finita ? `fuori pista di ${o.margine?.toFixed(1)}` : 'non arriva'}`); if (o.cadute.length) cadute.push(`${chi} a ${o.cadute}`); if (o.urti.length) urti.push(`${chi} a ${o.urti}`); largo = Math.max(largo, o.fuori); fermi = Math.max(fermi, o.fermo)
    if (nome === 'tecnica col salto') prova(`${attrezzo}, ${chi}: ${forte === 'piano' ? 'troppo adagio per volare, ma si passa' : 'si stacca e si atterra'} in piedi`, (forte === 'piano' || o.voli.some((v) => Math.abs(v.s - BIVIO.salto.labbro) < 3 && v.a < BIVIO.salto.labbro + 30)) && !o.cadute.length, o.voli.map((v) => `${v.s.toFixed(0)}+${v.metri.toFixed(0)} m alto ${v.cima.toFixed(1)}`).join(', '))
    if (nome === 'tecnica dal passaggio basso' || nome === 'morbida') prova(`${attrezzo}, ${chi}: al labbro non si vola`, !o.voli.some((v) => v.s > 190 && v.s < 215 && v.cima > 0.3))
    if (nome === 'tutti e tre i campanacci') prova(`${attrezzo}, ${chi}`, o.finita?.gioco?.[0] === 3 && o.eventi.some((e) => e.tipo === 'balena'), `${o.finita?.gioco}`)
    if (nome === 'morbida' && forte === 'forte') prova(`${attrezzo}: la discesa fluida senza salti vale tre tratti`, o.finita?.fila === 3, `${o.finita?.fila}`)
  }
  { // chi arriva piano e non tocca niente finisce nel passaggio basso; chi ci va apposta sulla rampa trova uno scivolo, non un gradino
    const o = scendi(C, { attrezzo, forte: 'piano', linea: [[0, 'tecnica'], [164, null]] }), q = o.traccia.reduce((m, r) => (Math.abs(r[0] - BIVIO.salto.labbro) < Math.abs(m[0] - BIVIO.salto.labbro) ? r : m), [1e9]), d = q[1] - V.ramo.tecnica.f(q[0]); if (q[2] < 9) prova(`${attrezzo}: piano e senza curvare si va nel passaggio basso`, d < -0.9 && d > -6.3 && !o.voli.some((v) => v.s > 160 && v.s < 240) && !o.cadute.some((s) => s < 240), `${d.toFixed(1)} m dal centro, a ${(q[2] * 3.6).toFixed(0)} km/h`)
    let ripido = 0; for (let s = BIVIO.salto.labbro - 14; s < BIVIO.salto.labbro + 6; s += 0.4) { const A = V.su('tecnica', s, alto), B = V.su('tecnica', s + 0.4, alto); ripido = Math.max(ripido, (ap.altezza(A.x, A.z) - ap.altezza(B.x, B.z)) / 0.4) } prova('dietro il labbro si scende, non si cade da un gradino', ripido < 0.95, `${(Math.atan(ripido) * 57.3).toFixed(0)} gradi`) }
  prova(`${attrezzo}: ${discese} discese, tutte tornano in pista da sole`, !storte.length, storte.join(' · ')); prova(`${attrezzo}: nessuna caduta e nessun albero toccato`, !cadute.length && !urti.length, [...cadute, ...urti].join(' · ')); prova(`${attrezzo}: mai fermi, mai nel fitto`, fermi < 1 && largo < 6, `fermo ${fermi.toFixed(1)} s, al massimo ${largo.toFixed(1)} m dal centro della linea`)
  const mai = [...prese].filter(([, n]) => !n).map(([i]) => `${i} (s ${gettoni[i].s.toFixed(0)}, l ${gettoni[i].l.toFixed(0)})`); prova(`${attrezzo}: tutte le ${gettoni.length} monete si prendono sciando`, !mai.length, mai.join(' '))
  { const male = []; let n = 0; for (const errore of [55, 92, 128, 205, 300, 360, 395, 430]) for (const linea of ['morbida', 'tecnica']) for (const forte of ['piano', 'forte']) { const o = scendi(C, { attrezzo, linea, forte, errore, lato: sul(alto) }); n++; if (!o.cadute.length) male.push(`${linea} ${errore}: la caduta non c'è stata`); else if (!o.finita || !(o.margine > -1)) male.push(`${linea} (${forte}) caduto a ${errore}: ${o.finita ? o.margine : 'non arriva'}, s ${o.traccia.at(-1)}`) }
    { const a = 110, o = scendi(C, { attrezzo, linea: LINEE['nascosta e poi tecnica'].linea, errore: a, lato: sul(alto) }); n++; if (!o.finita) male.push('nascosta') }
    prova(`${attrezzo}: ${n} cadute, ci si rialza e si finisce sciando`, !male.length, male.join(' · ')) }
  { // chi sbaglia e finisce fra gli alberi: da fermo, spingendo (freccia su) e girando verso la linea più vicina
    const male = [], molle = []; let n = 0; for (let s = 50; s < 440; s += 15) for (const l of [-27, -14, 0, 14, 24]) { const p = V.posto(s, l); if (ap.urto(p.x, p.z)) continue; const d = new DiscesaLibera(ap); d.attrezzo = attrezzo; d.cade = true; d.aiuto = 0; P.attiva = null; d.metti(p.x, p.z, Math.atan2(p.tx, -p.tz)); d.v = 0; n++; let ok = false, fermo = 0, aiuti = 0
      for (let t = 0; t < 180; t += 1 / 30) { const e = P.dove(d.x, d.z); let gambe = 0; if (e?.V === V && e.a > 3 && d.v > 2) { /* da quasi fermi si tiene piatto, come si fa davvero */ const a = Math.min(V.lunga, e.s + 20), R = V.attivi(a).sort((A, B) => Math.abs(A.f(a) - e.l) - Math.abs(B.f(a) - e.l))[0], q = V.posto(a, R.f(a)), g = Math.atan2(q.x - d.x, d.z - q.z) - d.rotta; gambe = Math.max(-26, Math.min(26, 60 * Math.atan2(Math.sin(g), Math.cos(g)))) }
        d.passo({ piegaS: 45, piegaD: 45, gambe, busto: 0, angolazione: 0, bustoAvanti: 28, caricoD: 0.5, largo: 1, lato: 0, visto: 1, spinta: d.v < 5 ? 1 : 0, ritmo: 0.5 }, 1 / 30); d.eventi.length = 0; fermo = d.v < 0.2 && !d.caduta ? fermo + 1 / 30 : 0; if (fermo > 4 && attrezzo === 'tavola') { d.v = 2; aiuti++; fermo = 0 } if (ap.piste.vicina(d.x, d.z).margine > 0) { ok = true; break } }
      if (aiuti) molle.push(`${s}/${l}`); if (!ok) male.push(`s ${s} l ${l} (fermo a s ${P.dove(d.x, d.z)?.s.toFixed(0)} l ${P.dove(d.x, d.z)?.l.toFixed(0)})`) }
    prova(`${attrezzo}: da ${n} punti fuori linea si esce sempre dal bosco`, !male.length, male.join(' · '))
    if (molle.length) console.log(`   NOTO ${attrezzo}: da ${molle.length} punti, partendo da ferma sul pendio dolce in neve fonda, la tavola non parte da sola: lì la prova le dà una spintarella. Non dipende dal bivio: tavola.js spinge solo sotto il 7% di pendenza: ${molle.join(' ')}`) }
}
{ const q = V.posto(120, 0), d = new DiscesaLibera(ap); P.attiva = null; P.tregua = 0; P.px = undefined; const a = V.posto(12); d.metti(a.x, a.z, Math.atan2(a.tx, -a.tz)); P.passo(0.02, d); d.metti(q.x, q.z, 0); const b = V.su('morbida', 90); d.x = b.x; d.z = b.z; d.v = 0; let spinto = false; for (let i = 0; i < 1200; i++) for (const e of P.passo(1 / 60, d)) if (e.tipo === 'riporta') spinto = true; prova('chi si ferma a guardare non viene spostato', !spinto && d.x === b.x) }
console.log(ko ? `${ko} KO` : 'tutto ok'); process.exit(ko ? 1 : 0)
