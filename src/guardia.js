// Niente blocchi mentre si scia. Un oggetto col materiale nuovo costringerebbe la scheda grafica a fermare tutto finché il suo programma
// non è pronto (misurato: da 0,3 a 7 secondi). Qui invece quell'oggetto salta qualche fotogramma, si prepara in disparte, e poi compare.
// Vale da sola per tutto quello che entra nella scena: chi aggiunge oggetti non deve fare niente.
import { BufferAttribute, BufferGeometry, Camera, Mesh, Vector3, WebGLRenderTarget } from 'three'
/** Chi vede le luci mentre si prepara: tutte, come quando si gioca. */
const LUCI = new Camera(), P = new Vector3(), Q = new Vector3()
const specie = (o) => { const g = o.geometry, a = g?.attributes ?? {}, m = g?.morphAttributes; return (o.isInstancedMesh ? 1 : 0) | (o.instanceColor ? 2 : 0) | (o.isSkinnedMesh ? 4 : 0) | (o.receiveShadow ? 8 : 0) | (a.color ? (a.color.itemSize === 4 ? 32 : 16) : 0) | (a.uv ? 64 : 0) | (a.uv1 ? 128 : 0) | (a.normal ? 256 : 0) | (a.tangent ? 512 : 0) | (o.isBatchedMesh ? 1024 : 0) | (o.isPoints ? 2048 : 0) | ((m?.position?.length ?? 0) << 12) }

let una = null
/** Tutto quello che sta in g si può già disegnare? Se no lo mette in fila e torna falso: chi deve prendere il posto di una figura aspetta qui, e non si vede mai un casco senza corpo. */
export function disegnabile(g) {
  if (g.userData.disegnabile || !una?.accesa || !una.camera) return true; let si = true; g.traverse((o) => { if (o.material && !Array.isArray(o.material) && !una.solito(o, o.material, una.dove) && !una.vede(o.material, o, una.camera, una.dove)) si = false }); return (g.userData.disegnabile = si)
}
/** Questa maglia si disegna adesso? disegnabile() si ricorda il primo sì; ma chi era pronto può cambiare programma o vestito, e per qualche quadro la guardia lo salta. Chi sta addosso a un corpo (cappello, zaino) lo chiede a ogni quadro. */
export function siDisegna(o) {
  if (!una?.accesa || !una.camera) return true; const u = o.userData ?? {}, m = o.material
  if ((u.veste || u.corpi) && !una.insieme(u, o, una.camera, una.dove)) return false
  return una.pronto(o, una.camera, una.dove) || !!una.mio && una.ultimo.get(o) === m && una.forma.get(o) === o.geometry && !!una.prima.get(m)?.una // l'ultimo caso: tiene() lo disegna ancora com'era
}
/** Un'immagine qualunque, non lo schermo né quella che fa da schermo (src/finitura.js): lì three.js vuole altri programmi. */
const altrove = (dove) => !!dove && !dove.isXRRenderTarget
// Che cosa di un materiale cambia il programma, secondo three.js (getParameters in WebGLPrograms.js). prove/guardia-chiave.mjs rilegge three.js e dice se qui manca qualcosa.
const TRAME = ['map', 'matcap', 'envMap', 'aoMap', 'lightMap', 'bumpMap', 'normalMap', 'displacementMap', 'emissiveMap', 'metalnessMap', 'roughnessMap', 'anisotropyMap', 'clearcoatMap', 'clearcoatNormalMap', 'clearcoatRoughnessMap', 'diffuseRoughnessMap', 'iridescenceMap', 'iridescenceThicknessMap', 'sheenColorMap', 'sheenRoughnessMap', 'specularMap', 'specularColorMap', 'specularIntensityMap', 'transmissionMap', 'thicknessMap', 'gradientMap', 'alphaMap']
const ACCESI = ['anisotropy', 'clearcoat', 'diffuseRoughness', 'dispersion', 'retroreflectivity', 'iridescence', 'sheen', 'transmission', 'alphaTest'] // conta solo se sono sopra lo zero
const VALORI = ['type', 'name', 'glslVersion', 'precision', 'alphaToCoverage', 'transparent', 'blending', 'alphaHash', 'combine', 'normalMapType', 'vertexColors', 'fog', 'wireframe', 'flatShading', 'sizeAttenuation', 'dithering', 'premultipliedAlpha', 'depthPacking', 'index0AttributeName', 'toneMapped', 'isRawShaderMaterial']
const testi = new Map(), numero = (t) => { let n = testi.get(t); if (n === undefined) testi.set(t, (n = testi.size)); return n }
/** Il programma che un materiale chiede, in una riga. Il nome da solo non bastava: la gente svelta e quella intera si chiamano tutte e due «persone», e l'intera passava per pronta dove nessuno l'aveva preparata. */
export function chiaveDi(m) {
  const K = [m.customProgramCacheKey()]; for (const n of VALORI) K.push(m[n] ?? ''); for (const n of ACCESI) K.push(m[n] > 0 ? 1 : 0)
  for (const n of TRAME) { const t = m[n]; K.push(t ? `${t.channel}${t.isVideoTexture ? 'v' + t.colorSpace : ''}${n === 'normalMap' ? t.format : n === 'envMap' ? t.mapping : ''}` : '') }
  // il lato: three.js lo gira da solo, a ogni disegno, nelle ombre e nei trasparenti a due passate. Lì prepara già tutti e due i versi
  if (!(m.isMeshDepthMaterial || m.isMeshDistanceMaterial || m.transparent && !m.forceSinglePass)) K.push('l' + m.side)
  if (m.vertexShader) K.push(numero(m.vertexShader), numero(m.fragmentShader)); for (const n in m.defines) K.push(n, m.defines[n]); if (m.extensions) K.push(!!m.extensions.clipCullDistance, !!m.extensions.multiDraw)
  return K.join()
}
/** Un oggetto da niente che chiede lo stesso programma di o: così ci si ricorda come è stato disegnato un materiale senza tenere in memoria la gente andata via. */
const sagoma = (o) => { if (o.isInstancedMesh || o.isSkinnedMesh || o.isBatchedMesh || !o.isMesh || o.geometry.morphAttributes.position) return o; const g = new BufferGeometry(); for (const [n, a] of Object.entries(o.geometry.attributes)) g.setAttribute(n, new BufferAttribute(new Float32Array(a.itemSize), a.itemSize)); const q = new Mesh(g); q.receiveShadow = o.receiveShadow; return q }
/**
 * Materiali che cambiano programma mentre si vedono (la gente: dallo svelto all'intero). Prima si prepara il programma nuovo, su una gemella per materiale e per tutti i modi in cui è stato disegnato fin qui (specie di maglia, scena, schermo o immagine);
 * solo quando ci sono tutti si chiama passa(). Preparandone uno solo, gli altri nascevano a metà disegno e la pagina restava ferma finché non erano pronti (misurato: 125 s). Se la scheda si perde si ricomincia. Se dopo il primo giro completo continuano ad arrivare modi nuovi, passati `tetto` millisecondi si passa con quelli pronti: gli altri li prepara la guardia, saltando qualche quadro, senza fermare nessuno.
 * @param materiali () => quelli vivi adesso; @param gemella (m) => una copia col programma nuovo; @returns le gemelle: vanno tenute finché servono i loro programmi. null se smetti() ha detto basta.
 */
export async function cambiaInsieme(materiali, gemella, passa, smetti = () => false, tetto = 20000) {
  let primo = null; const G = una, F = new Map(), butta = () => { for (const q of F.values()) q.g.dispose(); F.clear() }, dorme = (ms) => new Promise((si) => setTimeout(si, ms)); if (!G) { passa(); return [] }
  for (let scheda = G.stati; ;) {
    if (smetti()) { butta(); return null }
    if (G.persa) { await dorme(250); continue }
    if (scheda !== G.stati) { butta(); scheda = G.stati; primo = null }
    const passaCon = (L) => { passa(); for (const [m, k] of L) G.stato(m).set(k, 2); return [...F.values()].map((f) => f.g) }; if (primo && !primo.da && primo.P.every((p) => p.isReady())) primo.da = performance.now(); if (primo?.da && performance.now() - primo.da > tetto) return passaCon(primo.L)
    const manca = []; for (const m of materiali()) for (const [k, q] of G.stati.get(m)?.usi ?? []) if (!F.get(m)?.fatti.has(k)) manca.push([m, k, q])
    if (manca.length) { for (const [m, k, q] of manca) await G.quando(() => { let f = F.get(m); if (!f) F.set(m, (f = { g: gemella(m), fatti: new Map() })); f.fatti.set(k, G.cuoci(f.g, q) ? q.k : -1) }); continue }
    const P = [...new Set([...F.values()].flatMap((f) => [...G.r.properties.get(f.g).programs?.values() ?? []]))], L = [...F].flatMap(([m, f]) => [...f.fatti.values()].map((k) => [m, k])); primo ??= { P, L, da: 0 }; if (P.some((p) => !p.isReady())) { await dorme(60); continue }
    const p = P.find((p) => !G.finiti.has(p)); if (p) { await G.quando(() => { p.getUniforms(); p.getAttributes(); G.finiti.add(p) }); continue }
    return passaCon(L)
  }
}
const FUORI = 1 << 30, LATO = 28, NUOVI = 5, VICINO = 300 // metri
export class Guardia {
  constructor(r) {
    this.mio = null; this.prima = new WeakMap(); this.giri = [new WeakMap(), new WeakMap()]; this.r = r; this.provate = new WeakSet(); this.finiti = new WeakSet(); this.viva = false; this.stati = new WeakMap(); this.ultimo = new WeakMap(); this.fuori = new WeakMap(); this.forma = new WeakMap(); this.assaggi = []; this.perVolta = 3 /* mentre si gioca: programmi mai usati che possono comparire nello stesso fotogramma; assaggia() lo cambia secondo la scheda */; this.usati = new WeakSet(); this.conta = new WeakMap(); this.fila = []; this.corso = []; this.rotti = []; this.dopo = []; this.segno = null; this.attesa = 0; this.tocca = false; this.piano = false; this.disegnati = new WeakMap(); this.nuovi = this.mancano = this.saltati = 0; this.quadro = -1e9
    const disegna = r.renderBufferDirect; una = this
    r.renderBufferDirect = (camera, scena, geometria, materiale, oggetto, gruppo) => {
      // le fotografie per gli specchi (src/fabbrica.js) si fanno con quello che è già pronto: il resto va in fila e c'è alla prossima
      if (camera?.userData?.occhio && this.camera && scena) { const dove = r.getRenderTarget(); if (!this.solito(oggetto, materiale, dove) && !this.vede(materiale, oggetto, camera, dove)) return
        const f = camera.userData.foto; if (f?.prova) { // le prove in piccolo prima della fotografia: solo chi non ci è mai entrato, pochi per volta. Il primo disegno di un programma su un'immagine nuova la scheda lo prepara lì per lì
          const k = specie(oggetto); let v = f.visti.get(materiale); if (!v) f.visti.set(materiale, (v = new Set())); if (v.has(k) || f.nuovi >= f.tetto) return; f.nuovi++; v.add(k) } }
      if (this.viva) {
        if (scena === null) { // ombre: prima deve essere pronto l'oggetto, poi il materiale che disegna la sua ombra
          const suo = oggetto.material; if (suo && !Array.isArray(suo) && this.ultimo.get(oggetto) !== suo && !this.vede(suo, oggetto, this.camera ?? camera, this.dove) && !(this.ultimo.has(oggetto) && this.miei(oggetto))) return
          if (!this.vede(materiale, oggetto, camera, r.getRenderTarget(), true)) return
        } else if (scena === this.ora) { this.camera = camera; const dove = r.getRenderTarget(); if (!dove?.texture.generateMipmaps) this.dove = dove /* quella con le miniature è la copia che serve ai vetri */; const u = oggetto.userData; if ((u.veste || u.corpi) && !this.insieme(u, oggetto, camera, dove)) return; if (!this.solito(oggetto, materiale, dove) && !this.vede(materiale, oggetto, camera, dove)) { if (this.mio && !altrove(dove)) this.tiene(materiale, oggetto, (g, m) => disegna.call(r, camera, scena, g, m, oggetto, gruppo)); return } if (this.piano && !oggetto.assaggio && !this.suoTurno(oggetto, materiale, dove)) return
          if (oggetto.assaggio) { const D = geometria.drawRange, { start, count } = D; D.start = 0; D.count = 3; try { disegna.call(r, camera, scena, geometria, materiale, oggetto, null) } finally { D.start = start; D.count = count } this.segnaUso(oggetto, materiale); return }
          if (!this.conta.get(materiale)?.has(specie(oggetto))) { if (!this.piano && this.accesa && !this.miei(oggetto) && !this.giaUsato(materiale) && ++this.nuovi > (this.dietro ? NUOVI : this.perVolta)) { this.nuovi--; this.mancano++; return } disegna.call(r, camera, scena, geometria, materiale, oggetto, gruppo); this.segnaUso(oggetto, materiale); return } }
      }
      disegna.call(r, camera, scena, geometria, materiale, oggetto, gruppo)
    }
  }
  ripristina() {
    this.persa = false
    this.segno = this.dove = null
    this.fila.length = this.corso.length = this.assaggi.length = 0; this.usati = new WeakSet(); this.conta = new WeakMap()
    this.provate = new WeakSet(); this.finiti = new WeakSet()
    this.stati = new WeakMap(); this.ultimo = new WeakMap(); this.fuori = new WeakMap()
    this.forma = new WeakMap(); this.disegnati = new WeakMap(); this.prima = new WeakMap(); this.giri = [new WeakMap(), new WeakMap()]
    this.saltati = this.mancano = this.nuovi = 0
    this.ripresa = true
  }
  /** Manca ancora qualcosa di chi gioca, o il materiale m (la neve)? Il resto può comparire dopo, questi no. */
  manca(m) { return [this.fila, this.corso].some((L) => L.some((q) => q.m === m || q.o.material === m || this.miei(q.o))) }
  /** Il sipario ha finito il suo conto: resta giù ancora un po' se manca chi conta, ma mai oltre 45 s di quadri disegnati (a scheda nascosta il tempo non passa). Poi si gioca lo stesso. */
  trattiene(m, ms) { this.chiuso = (this.chiuso ?? 0) + Math.min(Math.max(ms, 0), 10000); return this.chiuso < 45000 && this.manca(m) }
  get libera() { return !this.persa && !this.fila.length && !this.corso.length && !((this.piano || this.dietro) && this.saltati) && !this.assetato }
  /** Dietro al sipario: restano programmi vicini mai usati, e non si è già aspettato abbastanza. */
  get assetato() { return !!this.dietro && !!this.assaggi.length && !(this.assaggi[0][2] > VICINO) && (!this.dal || performance.now() - this.dal < (this.fretta ? 3000 : 10000)) }
  /**
   * Sull'iPhone, dietro al sipario: un programma pronto costa ancora molto al primo disegno, e tutti insieme tenevano ferma la scheda per decine di secondi, finché il telefono non la staccava.
   * Qui a ogni fotogramma se ne disegnano pochi mai visti; il sipario si apre quando non ne manca nessuno (`libera`).
   */
  suoTurno(o, m, dove) {
    const k = specie(o) * 2 + (altrove(dove) ? 1 : 0); let v = this.disegnati.get(m); if (!v) this.disegnati.set(m, (v = new Set())); if (v.has(k)) return !this.anteprima
    if (this.nuovi >= NUOVI) { this.mancano++; return false } this.nuovi++; v.add(k); return true
  }
  pronto(o, camera, dove) { return this.solito(o, o.material, dove) || this.vede(o.material, o, camera, dove) }
  /** Chi ha il vestito cucito a parte e le mani vere (src/abito-oste.js, mani-oste.js) compare tutto insieme: mai il corpo nudo sotto, né il vestito vuoto, né le mani che versano da sole o le maniche senza mani.
   *  Si guarda solo se il programma è pronto, non se l'altro è già disegnato: nessuno resta ad aspettare chi aspetta lui. */
  insieme(u, o, camera, dove) {
    const C = u.corpi?.(), V = u.veste ?? (u.mani ? o : C?.find((c) => c?.visible)?.userData.veste); if (V && V !== o && (!V.visible || !this.pronto(V, camera, dove))) return false
    if (C && !C.some((c) => c?.visible && this.pronto(c, camera, dove))) return false
    let si = true; for (const m of V?.userData.mani?.() ?? []) if (!this.pronto(m, camera, dove) && m.parent?.visible) si = false /* si preparano anche da nascoste, già da lontano */; return si
  }
  /** Già disegnato così, sullo schermo (o su un'immagine: lì i colori escono in un altro modo e il programma è un altro), con la stessa forma. */
  solito(o, m, dove) { const via = altrove(dove), u = (via ? this.fuori : this.ultimo).get(o), s = this.stati.get(m); return u === m && this.forma.get(o) === o.geometry && s?.versione === m.version && this.giri[+via].get(o) === s.giro } // giro: quante volte il materiale ha cambiato programma. Senza, chi era stato ritoccato saltava un quadro solo e al secondo si disegnava col programma ancora in cottura, fermando tutto
  stato(m) {
    let s = this.stati.get(m); if (!s) this.stati.set(m, (s = Object.assign(new Map(), { versione: m.version, chiave: null, giro: 0 })))
    if (s.versione !== m.version || s.chiave === null) { const k = chiaveDi(m); if (s.chiave !== null && s.chiave !== k) { const P = this.r.properties.get(m); if (this.mio && P.currentProgram?.isReady()) this.prima.set(m, { nome: s.nome, defines: s.defines, versione: s.versione, P: { ...P }, una: [...s].filter(([k, v]) => v === 2 && k < 1 << LATO && k >= 0).length === 1 }); s.clear(); s.giro++ } s.chiave = k; s.nome = m.customProgramCacheKey(); s.defines = m.defines && { ...m.defines }; s.versione = m.version } // toccato dopo: se cambia proprio il programma si ricomincia, se no va bene quello di prima
    return s
  }
  vede(m, o, camera, dove, ombra = false) {
    const S = this.stato(m), k = specie(o) | (altrove(dove) && !ombra ? FUORI : 0) | (ombra ? m.side << LATO : 0); let s = S.get(k) // le ombre usano lo stesso materiale per tutti, girato ogni volta in un altro modo
    if (!ombra && m.userData?.stadi && this.ora) { const U = (S.usi ??= new Map()), q = k + ' ' + this.ora.id; if (!U.has(q)) U.set(q, { k, o: sagoma(o), camera, scena: this.ora, via: altrove(dove) }) } // cambierà programma tutto insieme: vedi cambiaInsieme
    if (s === 2 && !ombra && this.immagini(m, this.r.properties.get(m)).length) s = 0 // il programma c'è, ma le sue immagini sono arrivate dopo
    if (s === 2) { if (!ombra) { const via = altrove(dove); (via ? this.fuori : this.ultimo).set(o, m); this.giri[+via].set(o, S.giro); this.forma.set(o, o.geometry) } return true }
    const u = o.userData ?? {}; if (s === 1 && !ombra && (u.primo || u.veste || u.corpi || u.mani)) { const i = this.fila.findIndex((q) => q.m === m && q.k === k); if (i > 0 && !this.fila[i].primo) { const [q] = this.fila.splice(i, 1); q.primo = true; this.fila.unshift(q) } } // era già in coda per qualcun altro: adesso serve a te
    if (!s) { S.set(k, 1); const q = { m, k, o, camera, scena: this.ora, dove: ombra || altrove(dove) ? dove : null, lato: ombra ? m.side : null }; q.primo = !!(u.primo || u.veste || u.corpi || u.mani); if (q.primo) this.fila.unshift(q); else this.fila.push(q) /* chi serve al banco passa davanti: in coda a boschi e rocce il servizio finiva senza nessuno */ }
    return false
  }
  /** Fa partire il programma di m per un oggetto già visto disegnare, senza aspettarlo. Su qualunque immagine il programma è lo stesso: ne basta una piccola. */
  cuoci(m, q) {
    const r = this.r, prima = r.getRenderTarget(), finto = Object.create(q.o, { material: { value: m } })
    try { r.setRenderTarget(q.via ? (this.piccola ??= new WebGLRenderTarget(4, 4)) : null); r.compile({ traverse: (f) => f(finto), traverseVisible() {} }, q.camera.layers.isEnabled(0) ? q.camera : LUCI, q.scena); return true } catch (e) { console.warn('[guardia]', e); return false } finally { r.setRenderTarget(prima) }
  }
  /** È di chi gioca (`mio`: il suo gruppo)? */
  miei(o) { for (let q = o; q; q = q.parent) if (q === this.mio) return true; return false }
  /**
   * Un pezzo che si vedeva già non sparisce, e a chi gioca mai: finché il programma nuovo non è pronto si disegna com'era. Restava senza testa, casco e scarponi appena qualcosa gli ritoccava i materiali.
   * Forma o materiale cambiati: si usano quelli di prima. Lo stesso materiale ritoccato: three.js tiene ancora il programma vecchio, e glielo si rimette sotto per questo disegno solo.
   */
  tiene(m, o, chiama) {
    const m0 = this.ultimo.get(o), g0 = this.forma.get(o); if (!m0 || !g0 || g0.morphAttributes.position && !o.morphTargetInfluences) return false
    if (!((m0 === m && g0 === o.geometry && this.prima.get(m)?.una) || this.miei(o))) return false // degli altri solo i materiali ritoccati, e solo se servono a una specie di maglie sola: se no three.js ne preparerebbe un altro lì per lì
    const V = this.prima.get(m0), P = this.r.properties.get(m0); if (m0 !== m && !P.currentProgram) return false // buttato
    // three.js sceglie il programma guardando la forma dell'oggetto e lo riempie con quella passata: finché si disegna la vecchia, l'oggetto deve avere la vecchia. Se una sola delle due ha le forme mobili la scheda rifiutava il disegno
    const disegna = (g, q) => { const nuova = o.geometry; o.geometry = g; try { chiama(g, q) } finally { o.geometry = nuova } }
    if (this.stati.get(m0)?.get(specie(Object.create(o, { geometry: { value: g0 } }))) === 2 && m0.version === this.stati.get(m0).versione) { disegna(g0, m0); return true }
    if (!V?.P.currentProgram) return false
    const nuovo = { ...P }, versione = m0.version, defines = m0.defines, suo = Object.getOwnPropertyDescriptor(m0, 'customProgramCacheKey'); Object.assign(P, V.P); m0.version = V.versione; m0.customProgramCacheKey = () => V.nome; if (V.defines) m0.defines = V.defines
    try { disegna(g0, m0); V.P = { ...P } } finally { Object.assign(P, nuovo); m0.version = versione; if (V.defines) m0.defines = defines; if (suo) Object.defineProperty(m0, 'customProgramCacheKey', suo); else delete m0.customProgramCacheKey }
    return true
  }
  /** Chi ha già preparato i programmi per conto suo lo dice qui. */
  pronti(lista) { for (const o of lista) for (const m of [o.material].flat()) if (m) { this.stato(m).set(specie(o), 2); if (!o.isBatchedMesh) { this.assaggi.push([o, m]); this.ordine = 0 } } }
  /**
   * «Pronto» non basta: la scheda finisce davvero un programma solo al primo disegno. Girandosi di colpo ne entravano in campo 36 mai usati, tutti nello stesso fotogramma: 15 secondi contro uno, e sul Mac la scheda cadeva.
   * Qui ognuno si assaggia prima, `quanti` per fotogramma: tre vertici soli, nella scena vera (stesse luci, stessa tela), da un oggetto finto che c'è per quel disegno. Torna la funzione che li toglie.
   */
  assaggia(scena, camera, quanti, ms = 0) {
    const L = [], prese = [], ora = performance.now(); if (this.persa || !this.viva || !this.assaggi.length) return () => {}
    if (!this.dietro || (this.fila.length || this.corso.length) && !this.dal) this.dal = null; else this.dal ||= ora // il tempo si conta da quando la scheda ha finito il resto
    // quanto costa un programma nuovo su questa scheda: da meno di un millesimo a tre decimi di secondo. Da qui quanti insieme, dietro al sipario e mentre si gioca
    if (this.bevuto) { const n = this.bevuto, c = Math.max(0, ms - 1.5 * (this.solitoMs ?? ms) - 8); this.bevuto = 0; this.riposo = ora + Math.min(5000, c * 15); this.costo = (this.costo ?? 12) * 0.7 + 0.3 * Math.min(c / n, 500); this.perVolta = Math.min(12, Math.max(2, Math.round(24 / (this.costo + 2)))) } else this.solitoMs = (this.solitoMs ?? Math.min(ms, 60)) * 0.9 + Math.min(ms, 400) * 0.1
    if (!this.dietro && ora < (this.riposo ?? 0)) return () => {}
    if (!(this.ordine > ora)) { this.ordine = ora + (this.dietro ? 2000 : 6000); this.assaggi = this.assaggi.filter(([o, m]) => !this.conta.get(m)?.has(specie(o)) && !this.giaUsato(m))
      const c = P.setFromMatrixPosition(camera.matrixWorld), d = new Map(), qui = new Map(); for (const q of this.assaggi) d.set(q[1], 1e9) // in lista c'è un oggetto solo per materiale, magari dall'altra parte della valle: conta il più vicino di tutti quelli che lo portano
      scena.traverse((o) => { const L = o.material; if (!L || !o.geometry) return; for (const m of Array.isArray(L) ? L : [L]) if (d.has(m)) { const l = this.lontano(o, c); if (l < d.get(m)) d.set(m, l); let v = qui.get(m); if (!v) qui.set(m, (v = new Map())); const k = specie(o); if (!v.has(k)) v.set(k, o) } })
      // la gente si prepara su un modello che in scena non c'è: si assaggia su chi lo porta davvero, e finché non c'è nessuno si aspetta
      this.assaggi = this.assaggi.filter((q) => { const vero = this.radice(q[0], scena) ? q[0] : qui.get(q[1])?.get(specie(q[0])); if (vero) q[0] = vero; q[2] = vero ? d.get(q[1]) : 1e9; return vero || (q[4] = (q[4] ?? 0) + 1) < 60 })
      this.assaggi.sort((a, b) => a[2] - b[2]) } // prima chi sta vicino: è quello che si vede girandosi
    if (this.dietro) quanti = this.assetato ? Math.min(12, Math.max(1, Math.round(300 / ((this.costo ?? 12) + 10)))) : 1
    else if (this.costo > 60 && this.assaggi[0]?.[2] > VICINO / 2) return () => {} // su una scheda così lenta, mentre si gioca, solo chi sta per comparire
    while (this.assaggi.length && this.assaggi[0][2] !== 1e9 && L.length < quanti) {
      const voce = this.assaggi.shift(), [o, m] = voce, g = o.geometry; if (this.conta.get(m)?.has(specie(o)) || this.giaUsato(m) || !g?.attributes?.position?.count || !this.radice(o, scena) || !o.layers.test(camera.layers)) continue
      const v = (value) => ({ value, writable: true }); prese.push(voce); L.push(Object.create(o, { assaggio: v(true), material: v(m), visible: v(true), frustumCulled: v(false), castShadow: v(false), children: v([]), userData: v({}), onBeforeRender: v(() => {}), onAfterRender: v(() => {}), ...(o.isInstancedMesh && { count: v(1) }) }))
    }
    if (!L.length) return () => {}; this.bevuto = L.length; scena.children.push(...L); return () => { for (const q of L) { const i = scena.children.lastIndexOf(q); if (i >= 0) scena.children.splice(i, 1) }
      for (const q of prese) if (!this.conta.get(q[1])?.has(specie(q[0])) && (q[3] = (q[3] ?? 0) + 1) < 60) this.assaggi.push(q) } // il suo programma non era ancora pronto: torna in coda, non si perde
  }
  /** Quanto è lontano per chi guarda: una montagna si vede anche da due chilometri, un cartello no. */
  lontano(o, c) { const g = o.geometry, B = o.boundingSphere ?? g?.boundingSphere; return B && B.radius >= 0 ? Math.max(0, Q.copy(B.center).applyMatrix4(o.matrixWorld).distanceTo(c) - 8 * B.radius) : Q.setFromMatrixPosition(o.matrixWorld).distanceTo(c) }
  /** Sta ancora nella scena? Chi è andato via non si assaggia: la sua forma può essere stata buttata. */
  radice(o, scena) { let q = o; while (q.parent) q = q.parent; return q === scena }
  /** Tutti i programmi di questo materiale hanno già disegnato qualcosa, magari per un altro materiale? */
  giaUsato(m) { const L = this.r.properties.get(m).programs; if (!L?.size) return false; for (const p of L.values()) if (!this.usati.has(p)) return false; return true }
  segnaUso(o, m) { const p = this.r.properties.get(m).currentProgram; if (p) this.usati.add(p); let v = this.conta.get(m); if (!v) this.conta.set(m, (v = new Set())); v.add(specie(o)) }

  /** Cose che non si vedono ancora ma fra poco sì (il fuoco, quando ci si avvicina a un mezzo): in fila adesso, uno per fotogramma, così poi compaiono subito. */
  prepara(lista, scena, camera) { const ora = this.ora; this.ora = scena; for (const o of lista) for (const m of [o.material].flat()) if (m) this.vede(m, o, camera, this.dove ?? null); this.ora = ora }

  /** Dopo ogni fotogramma: parte un materiale per volta (di più se tanto non si vede). Partire non aspetta nessuno. */
  passo(quanti = 1) {
    if (this.persa) return
    const r = this.r
    for (let n = 0; n < quanti && this.fila.length; n++) {
      const q = this.fila.shift(), finto = Object.create(q.o, { material: { value: q.m } }), prima = r.getRenderTarget(), lato = q.m.side, foschia = q.scena?.fog
      // three.js conta solo le luci che la camera vede, e tiene quel conto per la scena. La camera delle ombre lontane guarda solo il suo strato: zero luci, un programma che non serve a nessuno, e al fotogramma dopo tutte le ombre ne cercavano uno mai preparato e lo cuocevano a metà disegno
      // le ombre three.js le disegna senza scena, quindi senza foschia: preparate con la foschia erano un altro programma, e quello vero si compilava lo stesso al primo disegno, fermando tutto
      try { if (q.lato !== null) { q.m.side = q.lato; if (foschia) q.scena.fog = null } r.setRenderTarget(q.dove ?? null); r.compile({ traverse: (f) => f(finto), traverseVisible() {} }, q.camera.layers.isEnabled(0) ? q.camera : LUCI, q.scena); q.primo ? this.corso.unshift(q) : this.corso.push(q) } catch (e) { console.warn('[guardia]', e); this.stato(q.m).set(q.k, 2) } finally { q.m.side = lato; if (foschia) q.scena.fog = foschia; r.setRenderTarget(prima) }
    }
    if ((this.corso.length || this.dopo.length) && !this.segno) { const g = r.getContext(); this.segno = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); this.attesa = 0; this.segnato = performance.now() }
  }
  /** Prima di ogni fotogramma si finisce quello che è pronto. Leggere le variabili di un programma e mandare un'immagine fa aspettare che la scheda abbia smaltito tutto quello che ha in coda:
   *  subito dopo un disegno è un fotogramma intero. Qui la coda è vuota, e se non lo è ancora (il segno lasciato dopo il disegno non è passato) si riprova al prossimo: quattro volte, e comunque per un secondo e mezzo. Dopo quattro quadri lunghi la coda era ancora piena, e si aspettava lì. */
  finisci(quanti = 1) {
    if (this.persa) return
    this.saltati = this.mancano; this.mancano = this.nuovi = 0; this.quadro = performance.now(); if (!this.corso.length && !this.dopo.length) return
    this.svelti()
    const r = this.r; if (this.segno) { const g = r.getContext(); if (quanti === 1 && (this.attesa++ < 4 || performance.now() - this.segnato < 1500) && g.getSyncParameter(this.segno, g.SYNC_STATUS) !== g.SIGNALED) return; g.deleteSync(this.segno); this.segno = null }
    if (this.dopo.length && (this.tocca = !this.tocca || !this.corso.length)) { for (let n = 0; n < quanti && this.dopo.length; n++) this.dopo.shift()(); if (quanti === 1) return } // una volta per uno
    // Il primo programma pronto si finisce adesso: le sue variabili e le sue immagini, senza tenerle per il primo disegno.
    let fatti = 0
    for (let i = 0; i < this.corso.length && fatti < quanti; i++) {
      const q = this.corso[i], P = r.properties.get(q.m); if (![...P.programs?.values() ?? []].every((p) => p.isReady())) continue
      fatti++; const t = q.immagini ??= this.immagini(q.m, P); if (t.length) { const x = t.pop(); this.provate.add(x); r.initTexture(x); if (t.length) continue }
      for (const p of P.programs?.values() ?? []) { this.nato(p, q); p.getUniforms(); p.getAttributes(); this.finiti.add(p) }
      this.stato(q.m).set(q.k, 2); this.corso.splice(i--, 1)
    }
  }
  /** «Finito» non vuol dire «riuscito»: un programma che la scheda rifiuta (troppe immagini, un errore) è finito anche lui, e chi lo usa sparisce in silenzio. Qui lo si dice, anche nel gioco pubblicato, e le prove diventano rosse. */
  nato(p, q) {
    const g = this.r.getContext(); if (!p.program || this.finiti.has(p) || g.getProgramParameter(p.program, g.LINK_STATUS) !== false || g.isContextLost()) return
    const detto = [p.program, ...g.getAttachedShaders(p.program) ?? []].map((x, i) => (i ? g.getShaderInfoLog(x) : g.getProgramInfoLog(x)) || '').join(' ').trim().slice(0, 600)
    this.rotti.push({ chi: q.o?.name || q.m.name || q.m.type, detto }); console.error('[guardia] PROGRAMMA NON NATO', q.o?.name || q.m.name || q.m.type, Object.keys(q.m.defines ?? {}).join('+'), detto)
  }
  /** Un materiale nuovo che usa un programma già finito e non porta immagini non deve aspettare niente: passa subito, senza stare in fila uno ogni tre fotogrammi.
   *  Con la gente attorno in fila entrava più roba di quanta ne uscisse (580 in un minuto da fermi), e chi aspettava il corpo vero non lo vedeva mai. */
  svelti(quanti = 16) {
    for (let i = 0, n = 0; i < this.corso.length && n < quanti; i++) {
      const q = this.corso[i]; if (q.immagini?.length) continue
      const P = this.r.properties.get(q.m), L = P.programs; if (!L?.size) continue; let si = true; for (const p of L.values()) if (!this.finiti.has(p)) { si = false; break } if (!si) continue
      n++; if ((q.immagini ??= this.immagini(q.m, P)).length) continue
      this.stato(q.m).set(q.k, 2); this.corso.splice(i--, 1)
    }
  }
  /** Un lavoro di chi prepara per conto suo (Scena.compila, Scena.carica) mentre si gioca: si fa nel momento buono, uno per fotogramma. Se non si disegna niente, fra mezzo secondo si fa lo stesso. */
  quando(f) {
    if (this.persa) return Promise.resolve()
    if (!this.accesa || performance.now() - this.quadro > 250) { f(); return Promise.resolve() }
    const scheda = this.stati, nato = performance.now()
    return new Promise((si) => { let fatto = false; const tardi = () => { if (performance.now() - this.quadro > 400 || performance.now() - nato > 4000) g(); else t = setTimeout(tardi, 500) } /* finché si disegna ci pensa finisci(), a coda vuota */; let t; const g = () => { if (fatto) return; fatto = true; clearTimeout(t); try { if (!this.persa && this.stati === scheda) f() } finally { si() } }; t = setTimeout(tardi, 500); this.dopo.push(g) })
  }
  immagini(m, P) {
    const L = new Set(); for (const t of [...Object.values(m), ...Object.values(P.uniforms ?? {}).map((u) => u?.value)]) if (t?.isTexture && !t.isRenderTargetTexture && t.image && t.image.complete !== false && !this.provate.has(t) && !this.r.properties.get(t).__webglTexture) L.add(t)
    return [...L]
  }
}
