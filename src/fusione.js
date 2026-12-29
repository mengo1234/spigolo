// Su Mac Chrome tiene pronte meno di 96 condutture (programma + forma dei vertici + mescola + dove si disegna): un fotogramma che ne chiede di più le rifà tutte, ogni volta.
// Qui si guarda quante ne usa il fotogramma e, se sono troppe, si cuciono insieme i programmi che si disegnano nello stesso modo (src/programmi-insieme.js). Ognuno fa gli stessi conti di prima: l'immagine è la stessa.
// three.js non se ne accorge: tiene i suoi programmi, ma il loro `program` diventa un gettone, e gl.useProgram col gettone accende il cucito e dice quale dei programmi deve girare.
// Per ora è SPENTA (FUSIONE.spenta): si accende quando le prove sui Mac dicono che l'immagine è la stessa e che conviene (node prove/giro-fluido.mjs fusione x).
// Quasi ogni oggetto ha vertici fatti a modo suo (chi ha il colore, chi le ossa…), e la forma dei vertici fa parte della conduttura: a chi manca un attributo che un altro del gruppo ha si dà un attributo vuoto, uguale per forma. Non lo legge nessuno.
//   new Fusione(r) solo su Mac (serve(gl)) · passo() dopo ogni fotogramma · scambia(si) mette e toglie i cuciti, per i confronti · FUSIONE dice che cosa ha fatto
import { chiave, ricorda, ricordati } from './cuciti-ricordati.js'
import { leggi, cuci, insieme, posti, asciutto } from './programmi-insieme.js'

export const FUSIONE = { spenta: true, condutture: 0, cuciti: 0, dentro: 0, scarti: [], ms: 0 }
const SOGLIA = 90, TETTO = 84, OGNI = 20, MASSIMO = 8, PICCOLO = 4, IMMAGINI = 16, MEMORIA = 8, ATTESA = 20000 // un cucito fino a PICCOLO programmi può finire in uno più grande; sopra SOGLIA si cuce, finché il fotogramma scende a TETTO; si conta un fotogramma ogni OGNI; una conduttura non vista per MEMORIA conte non conta più
export const serve = (gl) => { const e = gl.getExtension('WEBGL_debug_renderer_info'), n = e ? String(gl.getParameter(e.UNMASKED_RENDERER_WEBGL)) : ''; return /Metal/i.test(n) && !!gl.getExtension('KHR_parallel_shader_compile') }

class Gettone { constructor(cucito, k) { this.cucito = cucito; this.k = k; this.solo = null; this.mancano = []; this.sue = []; this.unita = new Array(cucito.immagini.length).fill(-1) } }
class Immagine { constructor(posti) { this.posti = posti } } // il posto di un'immagine nel cucito: è in comune, e chi la usa ci mette il suo numero

const TIPI = { Int8Array: 5120, Uint8Array: 5121, Uint8ClampedArray: 5121, Int16Array: 5122, Uint16Array: 5123, Int32Array: 5124, Uint32Array: 5125, Float32Array: 5126, Mezzo: 5131 }, scritta = (f) => (f ? `${f.misura}.${f.tipo}.${+f.norma}.${+f.intero}.${f.passo}.${f.ogni}` : '-')
/** Le forme di due programmi stanno insieme? Quello che hanno in comune dev'essere fatto uguale. */
const stanno = (A, B) => { for (const [n, f] of B) { const a = A.get(n); if (A.has(n) && (a && f ? scritta(a) !== scritta(f) : (a ?? f) && !innocuo(a ?? f))) return false } return true }
// Un attributo che il programma chiede e la forma non ha: la scheda ci legge 0,0,0,1. Fino a tre numeri uno vuoto è la stessa cosa (il quarto lo mette lei).
const innocuo = (f) => f.misura <= 3 && f.l === 1 && !f.ogni && !f.intero, unisci = (T, F) => { for (const [n, f] of F) if (f || !T.has(n)) T.set(n, f) }

export class Fusione {
  constructor(r) {
    const gl = this.gl = r.getContext(); this.r = r; this.n = 0; this.conta = null; this.visti = new Map(); this.letti = new Map(); this.numeri = new WeakMap(); this.ultimo = 0; this.corso = null; this.tutti = []; this.nemici = new Set(); this.volta = 0; this.COMPLETO = gl.getExtension('KHR_parallel_shader_compile').COMPLETION_STATUS_KHR
    this.vuoti = [0, 0].map(() => ({ b: null, byte: 0, passo: 4 })) // gli attributi vuoti: uno per vertice, uno per copia
    const lega = gl.bindVertexArray, leva = gl.deleteProgram; gl.bindVertexArray = (v) => { lega.call(gl, v); const c = this.ora?.cucito; if (v && c && !c.fatti.has(v)) { c.fatti.add(v); this.pareggia(this.ora) } }
    gl.deleteProgram = (p) => { if (!(p instanceof Gettone)) return leva.call(gl, p); leva.call(gl, p.solo); this.tutti = this.tutti.filter((q) => q.G !== p); p.cucito.presi?.delete(p.k); if (--p.cucito.vivi === 0 && !p.cucito.ricordato) leva.call(gl, p.cucito.p) }
    const usa = gl.useProgram, uno = gl.uniform1i, tanti = gl.uniform1iv; this.ora = null; this.acceso = null
    gl.useProgram = (p) => {
      if (!(p instanceof Gettone)) { this.ora = null; this.acceso = null; return usa.call(gl, p) }
      const c = p.cucito; if (this.acceso !== c) { usa.call(gl, c.p); this.acceso = c } this.ora = p
      if (c.quale !== p.k) { uno.call(gl, c.dove, p.k); c.quale = p.k }
      for (let i = 0; i < c.immagini.length; i++) { const u = p.unita[i] < 0 ? c.immagini[i].riserva : p.unita[i]; if (c.messe[i] !== u) { uno.call(gl, c.immagini[i].dove, u); c.messe[i] = u } } // chi non la usa la manda su un'immagine vuota del tipo giusto: due tipi sullo stesso posto non si può
    }
    const metti = (q, u) => { const c = this.ora.cucito; this.ora.unita[q] = u; if (c.messe[q] !== u) { uno.call(gl, c.immagini[q].dove, u); c.messe[q] = u } }
    gl.uniform1i = (dove, v) => { if (dove instanceof Immagine) metti(dove.posti[0], v); else uno.call(gl, dove, v) }
    gl.uniform1iv = (dove, v, ...x) => { if (dove instanceof Immagine) for (let i = 0; i < dove.posti.length && i < v.length; i++) metti(dove.posti[i], v[i]); else tanti.call(gl, dove, v, ...x) }
    const disegna = r.renderBufferDirect, io = this
    r.renderBufferDirect = function (camera, scena, forma, m, o, gruppo) { io.disegna = [forma, m, o]; if (io.tutti.length) io.basta(forma, o); disegna.call(this, camera, scena, forma, m, o, gruppo); if (io.conta) io.segna(forma, m, o) }
  }
  /** Gli attributi vuoti che servono a questo disegno: quelli del gruppo che il programma non ha, e quelli suoi che la forma non ha. */
  vuotiPer(G, forma, m, o) { const A = forma?.attributes ?? {}; return m.isShaderMaterial ? G.mancano : [...G.mancano, ...G.sue.filter(({ n }) => !A[n] && !(n === 'instanceColor' && o.instanceColor))] } // gli ShaderMaterial hanno valori loro per chi manca (il colore è bianco)
  numero(o) { if (!o) return 0; let n = this.numeri.get(o); if (!n) this.numeri.set(o, (n = ++this.ultimo)); return n }
  /** La conduttura di questo disegno, come la distingue Chrome. */
  segna(forma, m, o) {
    const w = this.r.properties.get(m).currentProgram; if (!w?.program || !w.isReady()) return; const F = new Map(), att = w.getAttributes()
    for (const n in att) {
      const a = n === 'instanceMatrix' ? o.instanceMatrix : n === 'instanceColor' ? o.instanceColor : forma?.attributes?.[n]; if (!a) { F.set(n, null); continue }
      const d = a.isInterleavedBufferAttribute ? a.data : a, v = d.tipoTolto ?? d.array?.constructor, tipo = TIPI[a.isFloat16BufferAttribute ? 'Mezzo' : v?.name]; if (!tipo) return; const l = att[n].locationSize
      F.set(n, { misura: a.itemSize / l, tipo, norma: !!a.normalized, intero: tipo === 5124 || tipo === 5125 || a.gpuType === 1013, passo: (a.isInterleavedBufferAttribute ? d.stride : a.itemSize) * v.BYTES_PER_ELEMENT, ogni: a.isInstancedBufferAttribute || d.isInstancedInterleavedBuffer ? d.meshPerAttribute : 0, l, byte: v.BYTES_PER_ELEMENT })
    }
    const t = this.r.getRenderTarget(), mescola = m.transparent || (m.blending !== 1 && m.blending !== 0) || m.alphaToCoverage && m.blending !== 1 ? `${m.blending}.${m.blendSrc}.${m.blendDst}.${m.blendEquation}.${m.blendSrcAlpha}.${m.blendDstAlpha}.${m.premultipliedAlpha}` : 'no'
    const posto = t ? `${t.samples}.${t.texture?.type}.${t.texture?.format}.${t.texture?.internalFormat}.${t.count ?? 1}.${t.depthBuffer}.${t.depthTexture?.type}` : 'schermo'
    let k = `|${mescola}|${m.colorWrite}|${m.alphaToCoverage}|${posto}|${o.isPoints ? 'p' : o.isLine || m.wireframe ? 'l' : 't'}`; const G = w.program instanceof Gettone ? w.program : null, nomi = [...new Map([...F, ...(G ? this.vuotiPer(G, forma, m, o).map((x) => [x.n, x.f]) : [])])].map(([n, f]) => n + scritta(f)).sort().join(); this.conta.add(`${k}${nomi}#${this.numero(G ? G.cucito : w)}`); const piena = !t || t.depthBuffer || t.depthTexture
    let q = this.visti.get(w); if (!q) this.visti.set(w, (q = { modi: new Map(), piena: false })); q.modi.set(k + nomi, { volta: this.volta, resto: k, F }); q.piena ||= piena
  }
  leggi(w) {
    let L = this.letti.get(w); if (L !== undefined) return L
    try { const g = this.gl; L = leggi(g.getShaderSource(w.vertexShader), g.getShaderSource(w.fragmentShader)); L.gruppo = `${L.butta}${L.fondo}`; L.lungo = L.v.length + L.f.length } catch (e) { L = null; FUSIONE.scarti.push(String(e.message).slice(0, 160)) }
    this.letti.set(w, L); return L
  }
  chiaveDi(w) { this.chiavi ??= new WeakMap(); let k = this.chiavi.get(w); if (k === undefined) { const g = this.gl; this.chiavi.set(w, (k = chiave(g.getShaderSource(w.vertexShader) ?? '', g.getShaderSource(w.fragmentShader) ?? ''))) } return k }
  /** I gruppi fatti le altre volte: si preparano due per volta, e i programmi che arrivano li trovano già. */
  scalda() {
    if (this.daScaldare === undefined) { this.daScaldare = null; this.inCaldo = []; this.attesi = new Map(); this.guardati = new WeakSet(); ricordati().then((L) => { this.daScaldare = L; FUSIONE.ricordati = L.length }) }
    if (!this.daScaldare) return
    const g = this.gl; for (const q of [...this.inCaldo]) if (g.getProgramParameter(q.p, this.COMPLETO)) { this.inCaldo.splice(this.inCaldo.indexOf(q), 1); g.deleteShader(q.v); g.deleteShader(q.f); if (!g.getProgramParameter(q.p, g.LINK_STATUS)) { g.deleteProgram(q.p); continue } const c = this.cucito(q.R, q.p); c.ricordato = true; q.R.chiavi.forEach((x, k) => this.attesi.set(x, { c, k, R: q.R })) }
    while (this.daScaldare.length && this.inCaldo.length < 2) { const R = this.daScaldare.shift(); this.inCaldo.push({ R, ...this.compila(R) }) }
    if (!this.attesi.size) return
    const nuovi = []; let n = 0; for (const w of this.r.info.programs) { if (this.guardati.has(w) || !w.program || w.program instanceof Gettone || !w.isReady()) continue; if (++n > 6) break; const a = this.attesi.get(this.chiaveDi(w)); if (!a) { if (!this.daScaldare.length && !this.inCaldo.length) this.guardati.add(w); continue } this.guardati.add(w); if (a.c.presi?.has(a.k)) continue; (a.c.presi ??= new Set()).add(a.k); a.c.vivi++; a.c.W[a.k] = w; nuovi.push(this.vesti(a.c, a.k, w, a.R)); if (!a.R.usato) { a.R.usato = true; ricorda(a.R); FUSIONE.cuciti++ } FUSIONE.dentro++ }
    if (nuovi.length) { this.tutti.push(...nuovi); this.scambia(true, nuovi) }
  }
  /** Finché è falso conviene tenere chiuso il sipario; dopo un po' si apre lo stesso. */
  get pronta() { return FUSIONE.spenta || !!this.daScaldare && !this.daScaldare.length && !this.inCaldo.length || performance.now() - (this.da ??= performance.now()) > ATTESA }
  /** Dopo ogni fotogramma. */
  passo() {
    if (FUSIONE.spenta) return
    this.scalda(); if (!this.pronta) return
    if (this.corso) return this.guarda()
    if (this.daLeggere?.length) { const t0 = performance.now(); while (this.daLeggere.length && performance.now() - t0 < 4) { const w = this.daLeggere.pop(); if (w.program && !(w.program instanceof Gettone)) this.leggi(w) } FUSIONE.ms = Math.max(FUSIONE.ms, performance.now() - t0); if (!this.daLeggere.length) this.scelta = this.scegli(); return } // pochi per volta, e si sceglie quando si sono letti tutti: se no si cuciono a coppie i primi arrivati
    if (this.scelta) { const t0 = performance.now(); while (performance.now() - t0 < 3) if (this.scelta.next().done) { this.scelta = null; break } FUSIONE.msScegli = Math.max(FUSIONE.msScegli ?? 0, performance.now() - t0); return }
    if (this.piano?.length) { // prima si prepara il testo, 4 ms per fotogramma, poi si cuce
      const t0 = performance.now(); for (const w of this.piano[0]) { const L = this.letti.get(w); if (L) for (const che of ['v', 'f']) if (!L.asciutti?.[che]) { asciutto(L, che); if (performance.now() - t0 > 4) return } }
      return this.parti(this.piano.shift())
    }
    if (this.conta) { FUSIONE.condutture = this.conta.size; this.conta = null; if (FUSIONE.condutture > SOGLIA && this.volta > 2) this.daLeggere = [{ program: null }, ...[...this.visti.keys()].filter((w) => !this.letti.has(w))] } else if (++this.n % OGNI === 0) { this.conta = new Set(); this.volta++ }
  }
  /** Fra quelli visti da poco, i gruppi che ne tolgono di più con meno da compilare. Nessun programma in due gruppi. */
  *scegli() {
    const vivi = new Set(this.r.info.programs), G = new Map(), presi = new Set(), piano = [], unita = new Map(); let restano = FUSIONE.condutture
    for (const [w, q] of this.visti) {
      if (!vivi.has(w) || !w.program) { this.visti.delete(w); this.letti.delete(w); continue }
      for (const [k, v] of q.modi) if (this.volta - v.volta > MEMORIA) q.modi.delete(k)
      const L = this.letti.get(w), c = w.program instanceof Gettone ? w.program.cucito : null; if (!L || !q.piena || !q.modi.size || c && (c.ricordato || c.vivi > PICCOLO || c.vivi !== c.W.length)) continue
      let u = unita.get(c ?? w); if (!u) unita.set(c ?? w, (u = c ? { W: c.W, F: c.forme } : { W: [w], F: null })) // un cucito piccolo si muove tutto intero
      for (const { resto, F } of q.modi.values()) { const k = resto + L.gruppo; let g = G.get(k); if (!g) G.set(k, (g = new Map())); if (!g.has(u)) g.set(u, u.F ?? F) }
    }
    const lungo = (u) => u.W.reduce((a, w) => a + this.letti.get(w).lungo, 0)
    for (const [c, g] of G) G.set(c, [...g].sort((a, b) => lungo(a[0]) - lungo(b[0]))) // corti con corti: il compilatore ci mette in proporzione, e mentre compila il gioco può fermarsi
    while (restano > TETTO) {
      let meglio = null, voto = 0
      for (const [c, tutti] of G) {
        const g = tutti.filter(([u]) => !presi.has(u)); if (g.length < 2) { G.delete(c); continue }
        for (let da = 0; da < g.length - 1; da++) { yield // si prova a partire da ognuno: se il primo della fila non va con nessuno, gli altri possono ancora stare insieme
          const U = [], W = [], T = new Map(); for (let i = da; i < g.length && W.length < MASSIMO; i++) {
            const [u, F] = g[i]; if (W.length + u.W.length > MASSIMO || !stanno(T, F) || W.some((a) => u.W.some((b) => this.nemici.has(this.coppia(a, b))))) continue
            if (W.length) { const n = insieme([...W, ...u.W].map((x) => this.letti.get(x))); if (n < 0 || n > IMMAGINI) continue }
            U.push(u); W.push(...u.W); unisci(T, F)
          }
          const q = (U.length - 1) / (15000 + U.reduce((a, u) => a + lungo(u), 0)); if (U.length > 1 && q > voto) { voto = q; meglio = U; U.W = W; W.forme = T } // quante condutture si tolgono per quanto c'è da compilare
        }
      }
      if (!meglio) break; for (const u of meglio) presi.add(u); restano -= meglio.length - 1; piano.push(meglio.W)
    }
    this.piano = piano; FUSIONE.piano = piano.map((U) => U.length)
  }
  coppia(a, b) { const x = this.numero(a), y = this.numero(b); return x < y ? `${x}-${y}` : `${y}-${x}` }
  parti(W) {
    if (W.some((w) => !w.program)) return // nel frattempo se n'è andato
    const t0 = performance.now(), L = W.map((w) => this.letti.get(w)), C = cuci(L), R = { v: C.v, f: C.f, attributi: [...C.attributi], immagini: [...C.immagini.keys()], forme: [...W.forme], chiavi: W.map((w) => this.chiaveDi(w)), per: L.map((l) => ({ immagini: [...l.immaginiF.keys(), ...l.immaginiV.keys()], attributi: [...l.attributi.keys()] })) }
    this.corso = { W, R, ...this.compila(R), t: performance.now() }; FUSIONE.lungo = (FUSIONE.lungo ?? 0) + C.v.length + C.f.length; FUSIONE.msCuci = Math.max(FUSIONE.msCuci ?? 0, this.corso.t - t0)
  }
  compila(R) {
    const g = this.gl, p = g.createProgram(), S = (t, s) => { const q = g.createShader(t); g.shaderSource(q, s); g.compileShader(q); g.attachShader(p, q); return q }
    const v = S(g.VERTEX_SHADER, R.v), f = S(g.FRAGMENT_SHADER, R.f); let l = 0; for (const [n, d] of [...R.attributi].sort((a, b) => (b[0] === 'position') - (a[0] === 'position'))) { g.bindAttribLocation(p, l, n); l += posti([d]) } g.linkProgram(p); return { p, v, f }
  }
  guarda() {
    const g = this.gl, { W, R, p, v, f, t } = this.corso; if (!g.getProgramParameter(p, this.COMPLETO)) return; this.corso = null
    if (!g.getProgramParameter(p, g.LINK_STATUS)) { if (!g.isContextLost()) { FUSIONE.scarti.push(`${W.length}: ${(g.getShaderInfoLog(v) || g.getShaderInfoLog(f) || g.getProgramInfoLog(p) || '?').slice(0, 300)}`); if (W.length > 2) { const M = W.slice(0, W.length >> 1); M.forme = W.forme; if (M.length > 1) this.parti(M); this.nemici.add(this.coppia(W[0], W.at(-1))) } else this.nemici.add(this.coppia(W[0], W[1])) } g.deleteProgram(p); g.deleteShader(v); g.deleteShader(f); return }
    g.deleteShader(v); g.deleteShader(f); if (W.some((w) => !w.program)) { g.deleteProgram(p); return } // uno se n'è andato mentre si cuciva
    const c = this.cucito(R, p); c.W = W; c.vivi = W.length; this.sciogli(W); this.tutti.push(...W.map((w, k) => this.vesti(c, k, w, R))); ricorda(R)
    FUSIONE.cuciti++; FUSIONE.dentro += W.length; (FUSIONE.tempi ??= []).push(Math.round(performance.now() - t)); this.scambia(true)
  }
  /** Il cucito pronto, ancora senza nessuno dentro. */
  cucito(R, p) {
    const g = this.gl, c = { p, W: new Array(R.chiavi.length), forme: new Map(R.forme), fatti: new WeakSet(), vivi: 0, quale: -1, dove: g.getUniformLocation(p, 'qualeProgramma'), immagini: [], messe: [], posti: new Map(), numero: (this.nati = (this.nati ?? 0) + 1) }, I = new Set(R.immagini), n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS)
    for (let i = 0; i < n; i++) { const a = g.getActiveUniform(p, i), base = a.name.replace(/\[0\]$/, ''); if (!I.has(base)) continue; const L = []; for (let j = 0; j < a.size; j++) { L.push(c.immagini.length); c.immagini.push({ dove: g.getUniformLocation(p, a.size > 1 ? `${base}[${j}]` : base), riserva: this.riserva(a.type) }); c.messe.push(-1) } c.posti.set(base, L) }
    return c
  }
  /** Il programma w prende il posto k del cucito: gli stessi valori di prima, scritti altrove. Il numero è nuovo a ogni cucito: chi passa da uno piccolo a uno grande ha gli attributi in altri posti, e con lo stesso numero three.js terrebbe i collegamenti vecchi (l'ombra della tuta si allungava). */
  vesti(c, k, w, R) {
    const g = this.gl, p = c.p, G = new Gettone(c, k), cambi = [], suoi = w.getAttributes(), lui = new Set(R.per[k].attributi), sueI = new Set(R.per[k].immagini), I = new Set(R.immagini); G.solo = w.program
    for (const [n, f] of c.forme) if (f && !lui.has(n)) { const l = g.getAttribLocation(p, n); if (l >= 0) G.mancano.push({ n, f, l }) } else if (f && innocuo(f)) { const l = g.getAttribLocation(p, n); if (l >= 0) G.sue.push({ n, f, l }) }
    const attributi = Object.entries(suoi).map(([n, a]) => [a, a.location, g.getAttribLocation(p, n)]), nome = (n) => { const b = n.match(/^\w+/)[0]; return sueI.has(b) ? n : `${b}zq${k}${n.slice(b.length)}` }
    const giro = (seq, testa) => { for (const u of seq) { const n = testa === '' ? String(u.id) : /^\d+$/.test(u.id) ? `${testa}[${u.id}]` : `${testa}.${u.id}`; if (u.seq) { giro(u.seq, n); continue } const base = n.match(/^\w+/)[0]; cambi.push([u, u.addr, I.has(base) ? (c.posti.has(base) ? new Immagine(c.posti.get(base)) : null) : g.getUniformLocation(p, nome(n))]) } }
    giro(w.getUniforms().seq, ''); return { w, solo: w.program, G, cambi, attributi, id: w.id, idUno: w.id + 1e7 * c.numero }
  }
  /** Gli attributi che questo programma non ha e un altro del gruppo sì: vuoti, ma fatti uguale. Una volta sola per ogni collegamento di vertici. */
  pareggia(G) {
    const g = this.gl; for (const { f, l } of this.vuotiPer(G, ...this.disegna)) {
      const V = this.vuoti[f.ogni ? 1 : 0]; if (f.passo > V.passo) { V.passo = f.passo; this.cresci(V, V.copie ?? 1) } if (!V.b) this.cresci(V, V.copie ?? 1); g.bindBuffer(g.ARRAY_BUFFER, V.b)
      for (let i = 0; i < f.l; i++) { g.enableVertexAttribArray(l + i); if (f.ogni) g.vertexAttribDivisor(l + i, f.ogni); if (f.intero) g.vertexAttribIPointer(l + i, f.misura, f.tipo, f.passo, i * f.misura * f.byte); else g.vertexAttribPointer(l + i, f.misura, f.tipo, f.norma, f.passo, i * f.misura * f.byte) }
    }
  }
  /** I vuoti devono bastare per la forma che si sta per disegnare: se no il disegno salta. */
  basta(forma, o) {
    const [V, I] = this.vuoti, a = forma?.attributes; let n = a?.position?.count; if (n === undefined) { n = 0; for (const k in a) n = Math.max(n, a[k].count) } if (n > (V.copie ?? 0)) this.cresci(V, n)
    const c = o.isInstancedMesh ? o.count : forma?.isInstancedBufferGeometry ? Math.min(forma.instanceCount, forma._maxInstanceCount ?? 65536) : 1; if (c > (I.copie ?? 0)) this.cresci(I, c)
  }
  cresci(V, n) { const g = this.gl; V.copie = Math.max(V.copie ?? 0, Math.ceil(n * 1.25)); const byte = (V.copie + 1) * V.passo; if (V.b && byte <= V.byte) return; V.b ??= g.createBuffer(); V.byte = byte; g.bindBuffer(g.ARRAY_BUFFER, V.b); g.bufferData(g.ARRAY_BUFFER, byte, g.STATIC_DRAW); FUSIONE.vuoti = this.vuoti.map((q) => q.byte) }
  /** Chi era già in un cucito piccolo torna da solo un momento, prima di entrare in quello grande; il piccolo, se è vuoto, si butta. */
  sciogli(W) {
    const via = new Set(W), dentro = this.tutti.filter((q) => via.has(q.w)); if (!dentro.length) return
    for (const q of dentro) { q.si = false; q.w.program = q.solo; q.w.id = q.id; for (const [a, solo] of q.attributi) a.location = solo; for (const [u, solo] of q.cambi) { u.addr = solo; u.cache = [] } if (--q.G.cucito.vivi === 0) { this.gl.deleteProgram(q.G.cucito.p); FUSIONE.cuciti-- } FUSIONE.dentro-- }
    this.tutti = this.tutti.filter((q) => !via.has(q.w)); this.r.state.useProgram(null)
  }
  /** Il posto fisso con un'immagine vuota di quel tipo: in cima, dove three.js non arriva mai. */
  riserva(tipo) {
    const g = this.gl; this.vuote ??= new Map(); if (this.vuote.has(tipo)) return this.vuote.get(tipo)
    const u = g.getParameter(g.MAX_COMBINED_TEXTURE_IMAGE_UNITS) - 1 - this.vuote.size, era = g.getParameter(g.ACTIVE_TEXTURE), t = g.createTexture(), B = { [g.SAMPLER_CUBE]: g.TEXTURE_CUBE_MAP, [g.SAMPLER_CUBE_SHADOW]: g.TEXTURE_CUBE_MAP, [g.SAMPLER_3D]: g.TEXTURE_3D, [g.SAMPLER_2D_ARRAY]: g.TEXTURE_2D_ARRAY, [g.SAMPLER_2D_ARRAY_SHADOW]: g.TEXTURE_2D_ARRAY }[tipo] ?? g.TEXTURE_2D, buio = [g.SAMPLER_2D_SHADOW, g.SAMPLER_CUBE_SHADOW, g.SAMPLER_2D_ARRAY_SHADOW].includes(tipo), intero = { [g.INT_SAMPLER_2D]: [g.R32I, g.RED_INTEGER, g.INT], [g.UNSIGNED_INT_SAMPLER_2D]: [g.R32UI, g.RED_INTEGER, g.UNSIGNED_INT] }[tipo]
    g.activeTexture(g.TEXTURE0 + u); g.bindTexture(B, t); g.texParameteri(B, g.TEXTURE_MIN_FILTER, g.NEAREST); g.texParameteri(B, g.TEXTURE_MAG_FILTER, g.NEAREST); if (buio) g.texParameteri(B, g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE)
    const F = intero ? intero[0] : buio ? g.DEPTH_COMPONENT24 : g.RGBA8; if (B === g.TEXTURE_3D || B === g.TEXTURE_2D_ARRAY) g.texStorage3D(B, 1, F, 1, 1, 1); else g.texStorage2D(B, 1, F, 1, 1)
    g.activeTexture(era); this.vuote.set(tipo, u); return u
  }
  scambia(si, quali = this.tutti) {
    for (const q of quali) { if (!q.w.program || q.si === si) continue; q.si = si; q.w.program = si ? q.G : q.solo; q.w.id = si ? q.idUno : q.id; for (const [a, solo, uno] of q.attributi) a.location = si ? uno : solo; // un numero suo: three.js tiene i collegamenti dei vertici per numero di programma, e qui gli attributi stanno in altri posti
      for (const [u, solo, uno] of q.cambi) { u.addr = si ? uno : solo; u.cache = [] } }
    this.r.state.useProgram(null)
  }
}
