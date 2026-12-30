// Gli uccelli nuovi in partita, nel mondo vero del gioco: PORTA=5410 USCITE=cartella node prove/spigolo-uccelli.mjs prima|dopo [tutti | pezzo …]
// STUDIO=1: anche le foto nello studio (prove/uccelli-foto.mjs). Di solito si fanno su Linux, senza occupare i Mac.
// Stesso metodo di prove/spigolo-codex-piccoli.mjs. In USCITE/uccelli-<versione>: <pezzo>_<vista>.jpg, un foglio per pezzo, misure.json e costo.json.
import puppeteer from 'puppeteer-core'
import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const [versione, ...nomi_] = process.argv.slice(2), E = process.env, scelti = nomi_.includes('tutti') ? [] : nomi_.length ? nomi_ : ['forcello', 'forcello-vola', 'picchio', 'civetta', 'cincia', 'colpito', 'costo']
if (!['prima', 'dopo'].includes(versione)) { console.error('Uso: node prove/spigolo-uccelli.mjs prima|dopo [pezzo …]'); process.exit(2) }
const DOVE = join(E.USCITE ?? 'prove/uscite/spigolo', 'uccelli-' + versione), L = +(E.L ?? 1280), A = +(E.A ?? 800)
mkdirSync(DOVE, { recursive: true })
if (E.STUDIO) for (const cosa of ['forme', 'foglio']) spawnSync(process.execPath, ['prove/uccelli-foto.mjs', DOVE, cosa], { stdio: 'inherit', timeout: 280000, env: E }) // prima nello studio, da soli
/** Gira nella pagina: prepara gli attrezzi comuni e il catalogo dei pezzi. */
async function catalogo() {
  const { S, scena: sc } = window.__s, M = sc.ap, X = S.R.extra, c = sc.c, tu = sc.tu, T = {}
  S.fase = 'foto'; if (sc.guardia) sc.guardia.spenta = true
  sc.passo = () => {}; sc.disegna = () => {}; tu.gruppo.visible = false
  sc.ingrandimento?.('spento'); sc.scala = 1; sc.dimensiona()
  M.persone.fretta = true; M.cielo.auto = false; M.cielo.meteo('sereno', 0); M.cielo.ora(12, 0)
  ;(await import('/src/sostanze.js')).regolaArredo?.({ fetta: 1e6 })
  const V3 = (x, y, z) => c.position.clone().set(x, y, z), attendi = (ms) => new Promise((r) => setTimeout(r, ms)), rad = Math.PI / 180
  const C = window.CP = { T, t: 100, dopoScatto: null }
  const terra = (x, z, su = 1.7) => [x, M.altezza(x, z) + su, z]
  /** Porta il mondo su un posto, come quando ci arriva chi scia. */
  const vai = async (x, z) => { M.prepara(x, z); await M.pronto; M.prepara(x, z); M.paesaggio.filari?.aggiorna(x, z, true); M.paese?.aggiorna(x, z, true) }
  /** Mette la camera e fa vivere il mondo quanto basta. qui: dove sta chi gioca. */
  const posa = (occhio, mira, fov = 50, near = .1) => { c.position.set(...occhio); c.up.set(0, 1, 0); c.fov = fov; c.near = near; c.far = 32000; c.aspect = innerWidth / innerHeight; c.updateProjectionMatrix(); c.lookAt(...mira); c.updateMatrixWorld() }
  C.inquadra = async (v) => {
    const [x, y, z] = v.qui ?? v.occhio; posa(v.occhio, v.mira, v.fov, v.near)
    if (!v.fermo) {
      for (let k = 0; k < 6 || ((M.boschi?.coda?.length || M.segni?.scorta?.coda) && k < 300); k++) { C.t += 1 / 60; M.aggiorna(c, { x, y, z }, C.t); posa(v.occhio, v.mira, v.fov, v.near) }
      const { passoLumi } = await import('/src/lumi.js'); for (let i = 0; i < 20; i++) passoLumi(.05, c)
      M.ombre?.aggiorna(c, x, y, z, true); M.suolo?.aggiorna(x, z, true); M.contatti.aggiorna(x, z, true)
    }
    await v.fai?.(); posa(v.occhio, v.mira, v.fov, v.near); M.scena.updateMatrixWorld(); sc.r.shadowMap.needsUpdate = true
  }
  const locale = (o) => (p) => o.localToWorld(V3(...p)).toArray()
  const giro = (x, y, z, g) => ([a, b, d]) => [x + a * Math.cos(g) + d * Math.sin(g), y + b, z - a * Math.sin(g) + d * Math.cos(g)]
  const U = M.uccelli; if (!U) return []; await U.pronto; const muovi = U.muovi.bind(U); U.muovi = () => {}; const r = (() => { let s = 5; return () => (s = s * 16807 % 2147483647) / 2147483647 })()
  const via = () => { for (const g of U.gruppi) if (g.acceso) U.spegni(g) }, me = (x, z, v = 0) => Object.assign(U.me, { x, z, y: M.altezza(x, z), v, rotta: 0 }), corri = (s, basta) => { for (let k = 0; k < s * 30; k++) { muovi(1 / 30); if (basta?.()) return true } return !basta }
  const zona = async (g) => { via(); await vai(g.x, g.z); for (let j = Math.floor((g.z - 100 - M.min[1]) / 160); j <= Math.floor((g.z + 100 - M.min[1]) / 160); j++) for (let i = Math.floor((g.x - 100 - M.min[0]) / 160); i <= Math.floor((g.x + 100 - M.min[0]) / 160); i++) if (i >= 0 && j >= 0 && i < M.nx && j < M.nz) M.boschi.foresta(i, j); g.riprova = 0; me(g.x + 60, g.z); U.accendi(g); return g.lista }
  const gruppi = (s) => U.gruppi.filter((g) => g.s === s && g.n)
  /** Un posto a `d` metri da cui si vede davvero, senza chiome né terra in mezzo. */
  const occhio = (b, d, su = 0.25, da = 0.9) => { const fin = b.posto?.tronco ? 0.6 : 1; /* chi sta sul fusto è sempre dentro la sagoma del suo albero */ for (const alza of [0, 0.12, 0.25, -0.15, 0.4, 0.6]) for (let k = 0; k < 40; k++) { const a = b.rotta + da + (k >> 1) * (k & 1 ? 0.16 : -0.16), x = b.x + Math.sin(a) * d, z = b.z + Math.cos(a) * d, y = Math.max(b.y + (su + alza) * d, M.altezza(x, z) + 0.25); if (!M.urto(x, z) && !M.paese?.occupato(x, z) && U.aperto(x, y, z, x + (b.x - x) * fin, y + (b.y + 0.05 - y) * fin, z + (b.z - z) * fin, 0.05)) return [x, y, z] } throw Error('nessun punto da cui si vede ' + b.nome) }
  const vista = (n, b, d, fov, altro = {}) => { const o = occhio(b, d, altro.su, altro.da); return { n, occhio: o, mira: [b.x, b.y + (altro.piu ?? 0), b.z], qui: [b.x, M.altezza(b.x, b.z), b.z], fov, near: Math.min(0.1, d * 0.1), fai: () => { U.mosso = true; U.disegna(c, C.t, null) } } }
  // Ogni uccello: fermo a 1 e a 3 metri, dalla parte del sole e da quella in ombra; poi una striscia di volo, sei istanti di una battuta.
  const alla = (h) => { M.cielo.ora(h, 0); U.contaCielo = -1 }, cerca = async (s, h, trova, secondi = 240, da = 0) => { for (const g of gruppi(s).slice(da)) { alla(h); const L = await zona(g); alla(h); muovi(1 / 30); let b; if (!L.length || !corri(secondi, () => (b = L.find(trova)))) continue; return b } throw Error('mai visto: ' + s) }
  const ritratto = (b, vicino = 1) => { const S = M.cielo.sole, sole = Math.atan2(S.x, S.z), gira = !b.posto || b.posto.cima, r0 = b.rotta, lati = [1, -1].map((s) => r0 + s * (b.posto?.tronco ? 1.95 : 0.8)).sort((p, q) => Math.cos(q - sole) - Math.cos(p - sole)); return [['sole', gira ? 0.35 : lati[0] - sole], ['ombra', gira ? Math.PI + 0.35 : lati[1] - sole]].flatMap(([n, a]) => (b.posto && !b.posto.cima ? [2.8, 5] : [vicino, 3]).map((d, lontano) => { /* a meno di 1,8 metri dall'occhio il gioco toglie i rami (src/davanti.js) e chi ci sta sopra sembrerebbe sospeso */ const r = gira ? sole + a + (n === 'sole' ? 0.95 : -0.95) : r0; b.rotta = r; const v = vista(`${n}-${d}m`, b, d, b.posto && !b.posto.cima ? 2 * Math.atan(b.S.raggio * (lontano ? 5 : 2.6) / d) / rad : d < 2 ? 44 * Math.min(1, b.X.O.S.raggio * 4 + 0.25) : 24 * Math.min(1, b.X.O.S.raggio * 4 + 0.2), { su: 0.16, da: sole + a - r }), fai = v.fai; v.fai = () => { b.rotta = r; b.C.apertura = -1; U.posa(b, 0.0001); fai() }; return v })) }
  const striscia = (b) => { const lar = { gipeto: 2.6, corvoImperiale: 1.3, galloForcello: 0.72, picchioNero: 0.7, civettaCapogrosso: 0.55, nocciolaia: 0.52, perniceBianca: 0.56, cinciaCiuffo: 0.18 }[b.nome], lato = 1.15; return Array.from({ length: 6 }, (_, k) => { const v = { n: `volo-${k + 1}`, occhio: [0, 0, 0], mira: [0, 0, 0], fov: 46, near: 0.02 }; v.prima = () => { if (k) muovi(1 / b.S.battito / 6); let a = b.rotta + lato, d = lar * 1.7; v.occhio = [b.x + Math.sin(a) * d, b.y + d * 0.12, b.z + Math.cos(a) * d]; v.mira = [b.x, b.y, b.z]; v.qui = [b.x, M.altezza(b.x, b.z), b.z] }; v.fai = () => { U.mosso = true; U.disegna(c, C.t, null) }; return v }) }
  const PEZZI = { corvo: ['corvoImperiale', 11, (q) => q.modo === 'posato' && !q.posto && q.t > 2 && !(q.beccaFino > 0), (q) => q.modo === 'vola' && q.t > 3 && !q.capriola && q.C.batte > 0.4], pernice: ['perniceBianca', 11, (q) => q.modo === 'posato' && q.t > 6 && !(q.beccaFino > 0), null], cincia: ['cinciaCiuffo', 11, (q) => q.modo === 'posato' && q.posto && q.t > 0.5 && !(q.beccaFino > 0), (q) => q.modo === 'arriva' && q.via.t > q.via.T * 0.35 && q.via.t < q.via.T * 0.5],
    forcello: ['galloForcello', 8.6, (q) => q.modo === 'posato' && q.sotto < 0.01 && q.t > 5 && !(q.beccaFino > 0), null], picchio: ['picchioNero', 11, (q) => q.modo === 'posato' && q.scava > 0.6, (q) => q.modo === 'arriva' && q.via.t > q.via.T * 0.35 && q.via.t < q.via.T * 0.5], nocciolaia: ['nocciolaia', 11, (q) => q.modo === 'posato' && !q.posto && q.t > 0.5 && !(q.beccaFino > 0), (q) => q.modo === 'vola' && q.t > 4 && q.C.batte > 0.6], civetta: ['civettaCapogrosso', 16.75, (q) => q.modo === 'posato' && q.t > 1, (q) => q.modo === 'arriva' && q.via.t > q.via.T * 0.35 && q.via.t < q.via.T * 0.5] }
  for (const [n, [s, h, fermo, vola]] of Object.entries(PEZZI)) {
    T[n] = async () => { for (let k = 0; k < 4; k++) { const b = await cerca(s, h, fermo, 400, k); try { return ritratto(b, s === 'cinciaCiuffo' ? 0.5 : 1) } catch (e) { if (k > 2) throw e } } }
    T[n + '-vola'] = async () => { if (vola) return striscia(await cerca(s, h, vola, 500)); const b = await cerca(s, h, fermo, 60); me(b.x + 4, b.z, 8); if (!corri(8, () => b.modo === 'vola' && b.t > 0.5)) throw Error('non parte'); return striscia(b) }
  }
  T.gipeto = async () => { const g = gruppi('gipeto')[0]; alla(11); const L = await zona(g), b = L[0]; me(b.x + 200, b.z); let k = 0; while (b.modo !== 'arriva' && k++ < 400) { corri(0.5); me(b.x + 200, b.z); U.scendi(b, b.x + b.vx * 4, b.z + b.vz * 4) } corri(30, () => b.modo === 'posato'); corri(3); return ritratto(b, 1.6) }
  T['gipeto-vola'] = async () => striscia(await cerca('gipeto', 11, (q) => q.modo === 'vola' && q.t > 4 && q.C.batte > 0.4))
  // Uno sparo vero su un corvo in volo: ferita, caduta fino a terra, e nessuno resta appeso in aria
  T.colpito = async () => { const b = await cerca('corvoImperiale', 11, (q) => q.modo === 'vola' && q.t > 3), { vivo } = await import('/src/vivo.js'), e = { x: b.x, y: b.y, z: b.z, vx: 30, vy: 0, vz: 0, dir: { x: 1, y: 0, z: 0 }, come: 'sparo', forza: 1, dist: 30 }, A = M.animali; A.ferisce?.(b, e, Object.values(X).find((v) => v?.sangue?.acceso !== undefined)?.sangue ?? A.ferite?.sangue); vivo.manda('colpito', { chi: 'animale', rif: b, ...e }); if (b.vivo || !U.lista.includes(b)) throw Error('lo sparo non lo prende'); if (!corri(20, () => b.giu)) throw Error('non arriva a terra'); const su = b.y - M.altezza(b.x, b.z); if (Math.abs(su) > 0.4) throw Error('resta in aria: ' + su.toFixed(2)); return [vista('a-terra', b, 1.6, 40, { su: 0.7 })] }
  T['forcello-buca'] = async () => { const b = await cerca('galloForcello', 12, (q) => q.sotto > 1.9 && q.t > 3); me(b.x + 3, b.z, 8); corri(6, () => b.modo === 'vola' && b.t > 0.3); return [vista('esplode-3m', b, 3, 44, { su: 0.1 })] }
  /** Quanto costano: prima i conti della vita vera, poi il disegno con due uccelli per specie schierati fra 3 e 9 metri, con e senza, alternati nella stessa pagina. */
  /** Il costo vero: gli uccelli che ci sono davvero in quel posto, poi il caso peggiore con sedici schierati. Sempre alternando con e senza. */
  C.costo = async () => {
    const tutte = ['corvoImperiale', 'gipeto', 'perniceBianca', 'cinciaCiuffo', 'galloForcello', 'picchioNero', 'nocciolaia', 'civettaCapogrosso'], o = window.OROLOGIO.vero, mediana = (q) => { const l = [...q].sort((a, b) => a - b); return +l[l.length >> 1].toFixed(3) }
    const conti = () => { const q = []; for (let k = 0; k < 240; k++) { const a = o(); for (let i = 0; i < 4; i++) { muovi(1 / 60); U.mosso = true; U.disegna(c, C.t += 1 / 60, null) } q.push((o() - a) / 4) } return mediana(q) }
    alla(12); const piano = (g) => { let m = 0; for (let k = 0; k < 8; k++) m = Math.max(m, Math.abs(M.altezza(g.x + 8 * Math.sin(k), g.z + 8 * Math.cos(k)) - M.altezza(g.x, g.z))); return m }, g = gruppi('perniceBianca').sort((p, q) => piano(p) - piano(q))[0]
    // «Prima»: i gusci del pelo con la maglia intera, com'erano fino a eada5140. Si scambiano solo gli indici.
    const gusci = [...U.disegno.specie.values()].flatMap((X) => X.gusci.map((G, i) => ({ G, ora: G.g.index, max: G.max, prima: X.F.indici[Math.min(i ? 1 : X.F.lodGusci ?? 0, X.F.indici.length - 1)], tanti: i ? 192 : 96 }))), vecchio = (si) => { for (const q of gusci) { q.G.g.setIndex(si ? q.prima : q.ora); q.G.max = si ? q.tanti : q.max } }
    for (const q of gusci) if (q.G.chi.count < q.tanti) { const T = q.G.chi.constructor; q.G.chi = new T(new Float32Array(q.tanti * 4), 4); q.G.g.setAttribute('chi', q.G.chi) }
    const px = new Uint8Array(4), gl = sc.r.getContext(), I = sc.r.info, leggi = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px), tempo = () => { sc.ritrae(); leggi(); const a = o(); for (let k = 0; k < 4; k++) sc.ritrae(); leggi(); return (o() - a) / 4 }
    const quarti = (q) => { const l = [...q].sort((a, b) => a - b); return [l[l.length >> 2], l[l.length >> 1], l[(l.length * 3) >> 2]].map((v) => +v.toFixed(2)) }
    const misura = async (casi) => {
      const lista = U.lista, t = {}, conta = {}, nomi = Object.keys(casi), N = nomi.length; let foto
      const metti = (k) => { vecchio(/Prima$/.test(k)); U.lista = casi[k]; U.mosso = true; U.disegna(c, C.t, null) }
      for (const k of nomi) { t[k] = []; metti(k); sc.ritrae(); I.autoReset = false; I.reset(); sc.ritrae(); conta[k] = { triangoli: I.render.triangles, chiamate: I.render.calls, visti: U.visti }; I.autoReset = true; if (!/Prima$|senza/.test(k)) { sc.ritrae(); foto = sc.r.domElement.toDataURL('image/jpeg', 0.9).split(',')[1] } }
      for (let k = 0; k < 24; k++) for (let i = 0; i < N; i++) { const q = nomi[(k + (k & 1 ? N - 1 - i : i)) % N]; metti(q); t[q].push(tempo()) }
      vecchio(false); U.lista = lista; const esce = { senza: mediana(t.senza), conta, foto }; for (const k of nomi) if (k !== 'senza') esce[k] = quarti(t[k].map((v, i) => v - t.senza[i])); return esce
    }
    await zona(g); corri(20); const veri = U.lista.length; posa([g.x, M.altezza(g.x, g.z) + 1.7, g.z], [g.x, M.altezza(g.x, g.z) + 1.5, g.z - 9]); const contiVeri = conti()
    // caso normale: chi scia arriva a dodici metri dalle pernici che stanno lì davvero
    const b0 = U.lista.find((b) => b.modo === 'posato') ?? U.lista[0], qx = b0.x, qz = b0.z + 12, qy = Math.max(M.altezza(qx, qz), M.altezza(qx, qz - 6)) + 1.7; await C.inquadra({ occhio: [qx, qy, qz], mira: [b0.x, b0.y, b0.z], fov: 65, qui: [qx, qy - 1.7, qz] }); const normale = await misura({ senza: [], ora: U.lista, oraPrima: U.lista })
    for (const s of tutte) if (U.lista.filter((b) => b.nome === s).length < 2) U.metti(s, g.x, g.z, 2); corri(3)
    const primi = [], fila = tutte.flatMap((s) => U.lista.filter((b) => b.nome === s).slice(0, 2)); let n = 0, terra = -1e9
    for (const b of fila) { const d = 3 + 0.8 * (n >> 1), l = ((n % 4) - 1.5) * d * 0.3; b.x = g.x + l; b.z = g.z - d; b.posto = null; b.modo = 'posato'; b.sotto = 0; b.nascosto = false; b.C.parete = 0; b.C.zampe = 1; b.C.aperte = b.C.batte = 0; b.C.presa = 0; b.rotta = 1.2; b.y = M.altezza(b.x, b.z) + b.X.O.alto * b.k; b.C.apertura = -1; U.posa(b, 0.0001); terra = Math.max(terra, M.altezza(b.x, b.z)); n++ }
    const y = Math.max(terra, M.altezza(g.x, g.z)) + 1.7, m = fila[6]; await C.inquadra({ occhio: [g.x, y, g.z], mira: [g.x, m.y, m.z - 1], fov: 65, qui: [g.x, y - 1.7, g.z] })
    const tutti = await misura({ senza: [], tre: fila.filter((b, i) => i === 0 || i === 4 || i === 12), tutti: fila, tuttiPrima: fila }); U.lista = [...new Set([...fila, ...U.lista])]
    return { veri, contiVeri, uccelli: U.lista.length, contiTutti: conti(), normale, tutti, foto: tutti.foto, fotoNormale: normale.foto }
  }
  C.apri = async (n) => { C.dopoPezzo = null; M.cielo.ora(12, 0); C.viste = await T[n](); return C.viste.map((v) => v.n) }
  C.chiudi = () => { C.dopoPezzo?.(); C.dopoPezzo = null; window.OROLOGIO.libera() }
  C.scatta = async (i) => {
    const v = C.viste[i], r = sc.r, gl = r.getContext(); await v.prima?.(); await C.inquadra(v); r.info.autoReset = false
    let info; for (let k = 0; k < 8; k++) { r.info.reset(); sc.ritrae(); info = { triangoli: r.info.render.triangles, chiamate: r.info.render.calls } }
    const foto = r.domElement.toDataURL('image/jpeg', .93).split(',')[1], k = document.createElement('canvas'); k.width = 32; k.height = 20; const g = k.getContext('2d'); g.drawImage(r.domElement, 0, 0, 32, 20); const p = g.getImageData(0, 0, 32, 20).data; let luce = 0; for (let j = 0; j < p.length; j += 4) luce += p[j] + p[j + 1] + p[j + 2]
    const px = new Uint8Array(4), ms = []; for (let j = 0; j < 7; j++) { const t = performance.timeOrigin + window.OROLOGIO.vero(); sc.ritrae(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); ms.push(performance.timeOrigin + window.OROLOGIO.vero() - t) }
    return { nera: luce / 1920 < 4 || gl.isContextLost(), foto, info: { ...info, ms: +ms.sort((a, b) => a - b)[3].toFixed(2), occhio: v.occhio.map((q) => +q.toFixed(3)), mira: v.mira.map((q) => +q.toFixed(3)) } }
  }
  return Object.keys(T)
}

const errori = [], scheda = [], mancano = {}, misure = {}, fatte = []; let b
const apri = async () => {
  await b?.close().catch(() => {}); b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 180000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] })
  const p = await b.newPage(); await p.setViewport({ width: L, height: A }); p.setDefaultTimeout(170000)
  p.on('pageerror', (e) => errori.push(e.stack?.split('\n').slice(0, 4).join(' | ') ?? String(e)))
  p.on('console', (m) => m.type() === 'error' && !/404|Failed to load/.test(m.text()) && (/Metal command buffer|context lost/i.test(m.text()) ? scheda : errori).push(m.text().slice(0, 700)))
  await p.evaluateOnNewDocument(() => {
    let s = 127; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647
    const vero = performance.now.bind(performance); let fisso = null, piu = 0; performance.now = () => fisso ?? vero() + piu
    window.OROLOGIO = { vero, ferma() { fisso ??= performance.now() }, avanti(ms) { fisso += ms }, libera() { if (fisso !== null) { piu = Math.max(piu, fisso - vero()); fisso = null } } }
  })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa' && document.body.dataset.vivo")
  await p.evaluate((n) => { const s = __s.scena; s.scegli(n); s.bloccaQualita = true; document.getElementById('giretto').click() }, E.LIVELLO ?? 'ultra')
  await p.waitForFunction("window.__s.S?.R?.extra?.giochi && document.body.dataset.schermo === 'sci'")
  await p.waitForFunction("!document.body.classList.contains('sipario')", { polling: 250 }); await new Promise((r) => setTimeout(r, 2500))
  return [p, await p.evaluate(catalogo)]
}
try {
  let [p, nomi] = await apri(), daAvvio = 0; const OGNI = +(E.OGNI ?? 5)
  if (versione === 'dopo' && (!scelti.length || scelti.includes('costo'))) { const t = []; { const { foto, fotoNormale, ...q } = await p.evaluate(() => CP.costo()); delete q.tutti.foto; delete q.normale.foto; writeFileSync(join(DOVE, 'costo.jpg'), Buffer.from(foto, 'base64')); writeFileSync(join(DOVE, 'costo-normale.jpg'), Buffer.from(fotoNormale, 'base64')); t.push(q) } console.log('costo', JSON.stringify(t)); writeFileSync(join(DOVE, 'costo.json'), JSON.stringify(t)) }
  for (const n of nomi) {
    if (scelti.length && !scelti.includes(n)) continue
    if (daAvvio++ >= OGNI) { [p] = await apri(); daAvvio = 1 }
    const t0 = Date.now()
    for (let volta = 1; volta < 3; volta++) try {
      misure[n] = {}; delete mancano[n]; const viste = await p.evaluate((n) => CP.apri(n), n)
      for (const [i, v] of viste.entries()) { const r = await p.evaluate((i) => CP.scatta(i), i); if (r.nera) throw Error('foto nera ' + v); writeFileSync(join(DOVE, `${n}_${v}.jpg`), Buffer.from(r.foto, 'base64')); misure[n][v] = r.info }
      await p.evaluate(() => CP.chiudi()); fatte.push([n, viste]); console.log(n, viste.length, 'viste', ((Date.now() - t0) / 1000).toFixed(1) + ' s'); break
    } catch (e) {
      mancano[n] = e.message.split('\n').slice(0, 2).join(' ').slice(0, 400); console.log('manca', n, 'tentativo', volta, mancano[n]); if (!/timed out/.test(mancano[n])) await p.evaluate(() => CP.chiudi()).catch(() => {})
      if (!/foto nera|closed|detached|crash|timed out/i.test(mancano[n])) break
      ;[p] = await apri(); daAvvio = 1
    }
  }
  const f = await b.newPage(); for (const [n, viste] of fatte) {
    await f.setViewport({ width: 1800, height: 600 }); await f.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:4px;background:#10151d}p{margin:4px 8px;font:600 18px sans-serif;color:#fff}img{width:100%;display:block}</style>` + viste.map((v) => `<div><p>${versione} · ${n} · ${v}</p><img src="data:image/jpeg;base64,${readFileSync(join(DOVE, `${n}_${v}.jpg`)).toString('base64')}"></div>`).join(''))
    await f.screenshot({ path: join(DOVE, `foglio-${n}.jpg`), type: 'jpeg', quality: 86, fullPage: true })
  }
} finally {
  writeFileSync(join(DOVE, 'misure.json'), JSON.stringify({ versione, livello: E.LIVELLO ?? 'ultra', mancano, errori, scheda, misure }, null, 1)); await b?.close()
}
console.log(fatte.length, 'pezzi,', Object.keys(mancano).length, 'mancano', mancano, errori.length, 'errori', errori.slice(0, 5))
if ((!fatte.length && !scelti.includes('costo')) || (versione === 'dopo' && errori.length)) process.exit(1)
