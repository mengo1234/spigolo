// Su Mac Chrome tiene pronte meno di 96 condutture (programma + forma dei vertici + mescola + dove si disegna): un fotogramma che ne chiede di più le rifà tutte, ogni volta.
// Qui si guarda quante ne usa il fotogramma e, se sono troppe, si cuciono insieme i programmi che si disegnano nello stesso modo (src/programmi-insieme.js). Ognuno fa gli stessi conti di prima: l'immagine è la stessa.
// three.js non se ne accorge: tiene i suoi programmi, ma il loro `program` diventa un gettone, e gl.useProgram col gettone accende il cucito e dice quale dei programmi deve girare.
// Per ora è SPENTA (FUSIONE.spenta): si accende quando le prove sui Mac dicono che l'immagine è la stessa e che conviene (node prove/giro-fluido.mjs fusione x).
//   new Fusione(r) solo su Mac (serve(gl)) · passo() dopo ogni fotogramma · scambia(si) mette e toglie i cuciti, per i confronti · FUSIONE dice che cosa ha fatto
import { leggi, cuci, insieme } from './programmi-insieme.js'

export const FUSIONE = { spenta: true, condutture: 0, cuciti: 0, dentro: 0, scarti: [], ms: 0 }
const TETTO = 76, OGNI = 20, MASSIMO = 6, IMMAGINI = 16, MEMORIA = 8 // si cuce finché il fotogramma sta sotto TETTO; si conta un fotogramma ogni OGNI; una conduttura non vista per MEMORIA conte non conta più
export const serve = (gl) => { const e = gl.getExtension('WEBGL_debug_renderer_info'), n = e ? String(gl.getParameter(e.UNMASKED_RENDERER_WEBGL)) : ''; return /Metal/i.test(n) && !!gl.getExtension('KHR_parallel_shader_compile') }

class Gettone { constructor(cucito, k) { this.cucito = cucito; this.k = k; this.unita = new Array(cucito.immagini.length).fill(-1) } }
class Immagine { constructor(posti) { this.posti = posti } } // il posto di un'immagine nel cucito: è in comune, e chi la usa ci mette il suo numero

export class Fusione {
  constructor(r) {
    const gl = this.gl = r.getContext(); this.r = r; this.n = 0; this.conta = null; this.visti = new Map(); this.letti = new Map(); this.numeri = new WeakMap(); this.ultimo = 0; this.corso = null; this.tutti = []; this.nemici = new Set(); this.volta = 0; this.COMPLETO = gl.getExtension('KHR_parallel_shader_compile').COMPLETION_STATUS_KHR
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
    r.renderBufferDirect = function (camera, scena, forma, m, o, gruppo) { disegna.call(this, camera, scena, forma, m, o, gruppo); if (io.conta) io.segna(forma, m, o) }
  }
  numero(o) { if (!o) return 0; let n = this.numeri.get(o); if (!n) this.numeri.set(o, (n = ++this.ultimo)); return n }
  /** La conduttura di questo disegno, come la distingue Chrome. */
  segna(forma, m, o) {
    const w = this.r.properties.get(m).currentProgram; if (!w?.program || !w.isReady()) return; let k = ''
    for (const n in w.getAttributes()) {
      const a = n === 'instanceMatrix' ? o.instanceMatrix : n === 'instanceColor' ? o.instanceColor : forma?.attributes?.[n]; if (!a) { k += n + '-,'; continue }
      const d = a.isInterleavedBufferAttribute ? a.data : a, v = d.array; k += `${n}${a.itemSize}${v?.constructor?.name ?? a.gpuType ?? ''}${a.normalized ? 'n' : ''}${a.isInterleavedBufferAttribute ? d.stride : ''}${a.isInstancedBufferAttribute || d.isInstancedInterleavedBuffer ? 'd' : ''},`
    }
    const t = this.r.getRenderTarget(), mescola = m.transparent || (m.blending !== 1 && m.blending !== 0) || m.alphaToCoverage && m.blending !== 1 ? `${m.blending}.${m.blendSrc}.${m.blendDst}.${m.blendEquation}.${m.blendSrcAlpha}.${m.blendDstAlpha}.${m.premultipliedAlpha}` : 'no'
    const posto = t ? `${t.samples}.${t.texture?.type}.${t.texture?.format}.${t.texture?.internalFormat}.${t.count ?? 1}.${t.depthBuffer}.${t.depthTexture?.type}` : 'schermo'
    k += `|${mescola}|${m.colorWrite}|${m.alphaToCoverage}|${posto}|${o.isPoints ? 'p' : o.isLine || m.wireframe ? 'l' : 't'}`; this.conta.add(k + '#' + this.numero(w.program instanceof Gettone ? w.program.cucito : w)); const piena = !t || t.depthBuffer || t.depthTexture
    let q = this.visti.get(w); if (!q) this.visti.set(w, (q = { modi: new Map(), piena: false })); q.modi.set(k, this.volta); q.piena ||= piena
  }
  leggi(w) {
    let L = this.letti.get(w); if (L !== undefined) return L
    try { const g = this.gl; L = leggi(g.getShaderSource(w.vertexShader), g.getShaderSource(w.fragmentShader)); L.posti = Object.entries(w.getAttributes()).map(([n, q]) => [n, q.location]); L.gruppo = `${L.butta}${L.fondo}${L.posti.map(([n, l]) => n + l).sort()}` } catch (e) { L = null; FUSIONE.scarti.push(String(e.message).slice(0, 160)) }
    this.letti.set(w, L); return L
  }
  /** Dopo ogni fotogramma. */
  passo() {
    if (FUSIONE.spenta) return
    if (this.corso) return this.guarda()
    if (this.daLeggere?.length) { const t0 = performance.now(); while (this.daLeggere.length && performance.now() - t0 < 4) { const w = this.daLeggere.pop(); if (w.program && !(w.program instanceof Gettone)) this.leggi(w) } FUSIONE.ms = Math.max(FUSIONE.ms, performance.now() - t0); if (!this.daLeggere.length) this.scegli(); return } // pochi per volta, e si sceglie quando si sono letti tutti: se no si cuciono a coppie i primi arrivati
    if (this.piano?.length) return this.parti(this.piano.shift())
    if (this.conta) { FUSIONE.condutture = this.conta.size; this.conta = null; if (FUSIONE.condutture > TETTO && this.volta > 2) this.daLeggere = [{ program: null }, ...[...this.visti.keys()].filter((w) => !this.letti.has(w))] } else if (++this.n % OGNI === 0) { this.conta = new Set(); this.volta++ }
  }
  /** Fra quelli visti da poco, i gruppi che ne tolgono di più: il più grosso per primo, e nessun programma in due gruppi. */
  scegli() {
    const t0 = performance.now(), vivi = new Set(this.r.info.programs), G = new Map(), presi = new Set(); this.piano = []; let restano = FUSIONE.condutture
    for (const [w, q] of this.visti) {
      if (!vivi.has(w) || !w.program) { this.visti.delete(w); this.letti.delete(w); continue }
      for (const [k, v] of q.modi) if (this.volta - v > MEMORIA) q.modi.delete(k)
      if (w.program instanceof Gettone || !q.piena || !q.modi.size) continue
      const L = this.letti.get(w); if (!L) continue; for (const k of q.modi.keys()) { const c = k + L.gruppo; let g = G.get(c); if (!g) G.set(c, (g = [])); g.push(w) }
    }
    while (restano > TETTO) {
      let meglio = null
      for (const [c, tutti] of G) {
        const g = tutti.filter((w) => !presi.has(w)); if (g.length < 2) { G.delete(c); continue } if (meglio && Math.min(g.length, MASSIMO) <= meglio.length) continue
        const U = []; for (const w of g) { if (U.length >= MASSIMO) break; if (U.some((u) => this.nemici.has(this.coppia(u, w)))) continue; if (U.length) { const n = insieme([...U, w].map((x) => this.letti.get(x))); if (n < 0 || n > IMMAGINI) continue } U.push(w) }
        if (U.length > 1 && U.length > (meglio?.length ?? 1)) meglio = U
      }
      if (!meglio) break; for (const w of meglio) presi.add(w); restano -= meglio.length - 1; this.piano.push(meglio)
    }
    FUSIONE.piano = this.piano.map((U) => U.length); FUSIONE.msScegli = performance.now() - t0
  }
  coppia(a, b) { const x = this.numero(a), y = this.numero(b); return x < y ? `${x}-${y}` : `${y}-${x}` }
  parti(W) {
    if (W.some((w) => !w.program || w.program instanceof Gettone)) return // nel frattempo se n'è andato
    const t0 = performance.now(), g = this.gl, C = cuci(W.map((w) => this.letti.get(w))), p = g.createProgram(), S = (t, s) => { const q = g.createShader(t); g.shaderSource(q, s); g.compileShader(q); g.attachShader(p, q); return q }
    const v = S(g.VERTEX_SHADER, C.v), f = S(g.FRAGMENT_SHADER, C.f); for (const [n, l] of this.letti.get(W[0]).posti) if (l >= 0) g.bindAttribLocation(p, l, n); g.linkProgram(p); this.corso = { W, C, p, v, f, t: performance.now() }; FUSIONE.msCuci = Math.max(FUSIONE.msCuci ?? 0, this.corso.t - t0)
  }
  guarda() {
    const g = this.gl, { W, C, p, v, f, t } = this.corso; if (!g.getProgramParameter(p, this.COMPLETO)) return; this.corso = null
    if (!g.getProgramParameter(p, g.LINK_STATUS)) { if (!g.isContextLost()) { FUSIONE.scarti.push(`${W.length}: ${(g.getShaderInfoLog(v) || g.getShaderInfoLog(f) || g.getProgramInfoLog(p) || '?').slice(0, 300)}`); if (W.length > 2) { this.parti(W.slice(0, W.length >> 1)); this.nemici.add(this.coppia(W[0], W.at(-1))) } else this.nemici.add(this.coppia(W[0], W[1])) } g.deleteProgram(p); g.deleteShader(v); g.deleteShader(f); return }
    g.deleteShader(v); g.deleteShader(f); if (W.some((w) => !w.program)) { g.deleteProgram(p); return } // uno se n'è andato mentre si cuciva
    const c = { p, quale: -1, dove: g.getUniformLocation(p, 'qualeProgramma'), immagini: [], messe: [] }, posti = new Map(), n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS)
    for (let i = 0; i < n; i++) { const a = g.getActiveUniform(p, i), base = a.name.replace(/\[0\]$/, ''); if (!C.immagini.has(base)) continue; const L = []; for (let j = 0; j < a.size; j++) { L.push(c.immagini.length); c.immagini.push({ dove: g.getUniformLocation(p, a.size > 1 ? `${base}[${j}]` : base), riserva: this.riserva(a.type) }); c.messe.push(-1) } posti.set(base, L) }
    this.tutti.push(...W.map((w, k) => { const G = new Gettone(c, k), cambi = []
      const giro = (seq, testa) => { for (const u of seq) { const nome = testa === '' ? String(u.id) : /^\d+$/.test(u.id) ? `${testa}[${u.id}]` : `${testa}.${u.id}`; if (u.seq) { giro(u.seq, nome); continue } const base = nome.match(/^\w+/)[0]; cambi.push([u, u.addr, C.immagini.has(base) ? (posti.has(base) ? new Immagine(posti.get(base)) : null) : g.getUniformLocation(p, C.nome(k, nome))]) } }
      giro(w.getUniforms().seq, ''); return { w, solo: w.program, G, cambi } }))
    FUSIONE.cuciti++; FUSIONE.dentro += W.length; (FUSIONE.tempi ??= []).push(Math.round(performance.now() - t)); this.scambia(true)
  }
  /** Il posto fisso con un'immagine vuota di quel tipo: in cima, dove three.js non arriva mai. */
  riserva(tipo) {
    const g = this.gl; this.vuote ??= new Map(); if (this.vuote.has(tipo)) return this.vuote.get(tipo)
    const u = g.getParameter(g.MAX_COMBINED_TEXTURE_IMAGE_UNITS) - 1 - this.vuote.size, era = g.getParameter(g.ACTIVE_TEXTURE), t = g.createTexture(), B = { [g.SAMPLER_CUBE]: g.TEXTURE_CUBE_MAP, [g.SAMPLER_CUBE_SHADOW]: g.TEXTURE_CUBE_MAP, [g.SAMPLER_3D]: g.TEXTURE_3D, [g.SAMPLER_2D_ARRAY]: g.TEXTURE_2D_ARRAY, [g.SAMPLER_2D_ARRAY_SHADOW]: g.TEXTURE_2D_ARRAY }[tipo] ?? g.TEXTURE_2D, buio = [g.SAMPLER_2D_SHADOW, g.SAMPLER_CUBE_SHADOW, g.SAMPLER_2D_ARRAY_SHADOW].includes(tipo), intero = { [g.INT_SAMPLER_2D]: [g.R32I, g.RED_INTEGER, g.INT], [g.UNSIGNED_INT_SAMPLER_2D]: [g.R32UI, g.RED_INTEGER, g.UNSIGNED_INT] }[tipo]
    g.activeTexture(g.TEXTURE0 + u); g.bindTexture(B, t); g.texParameteri(B, g.TEXTURE_MIN_FILTER, g.NEAREST); g.texParameteri(B, g.TEXTURE_MAG_FILTER, g.NEAREST); if (buio) g.texParameteri(B, g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE)
    const F = intero ? intero[0] : buio ? g.DEPTH_COMPONENT24 : g.RGBA8; if (B === g.TEXTURE_3D || B === g.TEXTURE_2D_ARRAY) g.texStorage3D(B, 1, F, 1, 1, 1); else g.texStorage2D(B, 1, F, 1, 1)
    g.activeTexture(era); this.vuote.set(tipo, u); return u
  }
  scambia(si) {
    for (const q of this.tutti) { if (!q.w.program || q.si === si) continue; q.si = si; q.w.program = si ? q.G : q.solo; for (const [u, solo, uno] of q.cambi) { u.addr = si ? uno : solo; u.cache = [] } }
    this.r.state.useProgram(null)
  }
}
