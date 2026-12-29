// Quello che sta dietro a case, alberi e pendii non si manda alla scheda. Lo dice la scheda stessa: dopo aver disegnato le cose piene le si chiede, per una
// scatola un po' più grande della cosa, «se ne vede almeno un punto?». La risposta arriva qualche fotogramma dopo e non la si aspetta mai.
//   Si sbaglia sempre dalla parte di chi disegna: chi entra adesso nel campo, chi è vicino e chi non ha ancora risposto si disegna; per sparire servono due no, per tornare basta un sì,
//   e la scatola è più larga del vero, così una cosa che sbuca da dietro un tetto c'è già qualche fotogramma prima.
//   Solo per l'occhio: ombre, specchi e fotografie continuano a disegnare tutto (lo chiede src/fuori-dal-campo.js). Solo sui computer.
import * as THREE from 'three'

export const COPERTI = { spento: false, largo: 1, nascosti: 0, chiesti: 0, in: 0 } // i primi due per le prove
const DA = 24, PER_GIRO = 64, FILA = 260, RIVEDI = 14, RICHIEDI = 4 // metri da chi guarda; domande per fotogramma; domande in viaggio; ogni quanti fotogrammi a chi si vede e a chi è coperto
const V = 'attribute vec3 position; uniform mat4 uM; void main(){ gl_Position=uM*vec4(position,1.); }', F = 'precision lowp float; void main(){ gl_FragColor=vec4(1.); }'

export class Coperti {
  constructor(scena, occhio) {
    Object.assign(this, { occhio, giro: 0, noti: new WeakMap(), lista: [], da: 0, attese: [], libere: [], pronto: null, VP: new THREE.Matrix4(), M: new THREE.Matrix4(), dove: new THREE.Vector3(1e9, 0, 0) })
    // un disegno vuoto, il primo fra i trasparenti: in quel momento le cose piene ci sono già tutte, e la profondità è quella buona
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3)), m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, colorWrite: false }); m.userData.insieme = [0, 0]
    const o = this.segno = new THREE.Mesh(g, m); o.name = 'coperti'; o.frustumCulled = false; o.renderOrder = -1e6; o.matrixAutoUpdate = false; scena.add(o)
    o.onBeforeRender = (r, s, camera) => { if (camera === this.occhio()) this.chiedi(r, camera) }
  }
  /** All'inizio di ogni disegno dell'occhio. */
  via(r, camera) {
    const G = r.getContext(); this.giro++; this.lista.length = 0; COPERTI.nascosti = 0
    if (camera.position.distanceTo(this.dove) > 6) this.taglio = this.giro; this.dove.copy(camera.position) // un taglio di camera: quello che si sapeva non vale più
    while (this.attese.length) {
      const [q, t, giro] = this.attese[0]; if (!G.getQueryParameter(q, G.QUERY_RESULT_AVAILABLE)) break
      this.attese.shift(); this.libere.push(q); const vista = G.getQueryParameter(q, G.QUERY_RESULT); t.chiesto = false
      if (vista || giro < (this.taglio ?? 0) || giro < t.entrato) t.no = 0; else t.no++
    }
  }
  /** o: una maglia nel campo; D: metri dal bordo della sua palla; scatola: di vertici, o null se il programma li sposta. Vero: è coperta, non si disegna. */
  salta(o, D, scatola) {
    let t = this.noti.get(o); if (!t) this.noti.set(o, (t = { no: 0, visto: -9, entrato: 0, prova: -99, chiesto: false, o: null }))
    if (t.visto !== this.giro - 1 || this.taglio === this.giro) { t.no = 0; t.entrato = this.giro } t.visto = this.giro
    if (COPERTI.spento) return false // per le prove: si disegna tutto, ma quello che si sa resta
    if (D < DA || !scatola || !solida(o.material)) { t.no = 0; return false }
    t.o = o; t.D = D; this.lista.push(t); if (t.no < 2) return false
    COPERTI.nascosti++; return true
  }
  prepara(G) {
    const pezzo = (tipo, testo) => { const s = G.createShader(tipo); G.shaderSource(s, testo); G.compileShader(s); return s }, p = G.createProgram(); G.attachShader(p, pezzo(G.VERTEX_SHADER, V)); G.attachShader(p, pezzo(G.FRAGMENT_SHADER, F)); G.bindAttribLocation(p, 0, 'position'); G.linkProgram(p)
    const vao = G.createVertexArray(); G.bindVertexArray(vao); G.bindBuffer(G.ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ARRAY_BUFFER, new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1]), G.STATIC_DRAW)
    G.enableVertexAttribArray(0); G.vertexAttribPointer(0, 3, G.FLOAT, false, 0, 0); G.bindBuffer(G.ELEMENT_ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ELEMENT_ARRAY_BUFFER, new Uint8Array([0, 1, 2, 2, 1, 3, 4, 6, 5, 5, 6, 7, 0, 4, 1, 1, 4, 5, 2, 3, 6, 6, 3, 7, 0, 2, 4, 4, 2, 6, 1, 5, 3, 3, 5, 7]), G.STATIC_DRAW)
    G.bindVertexArray(null); return { p, vao, uM: null }
  }
  chiedi(r, camera) {
    const L = this.lista, n = L.length; COPERTI.chiesti = 0; COPERTI.in = this.attese.length; if (!n || COPERTI.spento || this.attese.length > FILA) return
    const G = r.getContext(), S = r.state; if (!this.pronto) { const era = G.getParameter(G.VERTEX_ARRAY_BINDING); this.pronto = this.prepara(G); G.bindVertexArray(era); return }
    const C = this.pronto; if (!C.uM) { if (this.giro % 8 || !G.getProgramParameter(C.p, G.LINK_STATUS)) return; C.uM = G.getUniformLocation(C.p, 'uM') }
    S.useProgram(C.p); S.setBlending(THREE.NoBlending); S.disable(G.SAMPLE_ALPHA_TO_COVERAGE); S.disable(G.CULL_FACE); S.setPolygonOffset(false); S.buffers.stencil.setTest(false); S.buffers.depth.setTest(true); S.buffers.depth.setFunc(THREE.LessEqualDepth); S.buffers.depth.setMask(false); S.buffers.color.setMask(false); const prima = G.getParameter(G.VERTEX_ARRAY_BINDING); G.bindVertexArray(C.vao)
    this.VP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); let fatte = 0, i = 0
    for (; i < n && fatte < PER_GIRO; i++) {
      const t = L[(this.da + i) % n]; if (t.chiesto || this.giro - t.prova < (t.no >= 2 ? RICHIEDI : t.no ? 1 : RIVEDI)) continue
      const { min: a, max: b } = t.o.geometry.boundingBox, w = t.o.matrixWorld.elements, e = this.M.elements, largo = COPERTI.largo * (0.8 + Math.min(4, t.D * 0.012))
      for (let k = 0; k < 3; k++) { const lungo = Math.hypot(w[k * 4], w[k * 4 + 1], w[k * 4 + 2]) || 1, p = largo / lungo, da = [a.x, a.y, a.z][k] - p, fino = [b.x, b.y, b.z][k] + p, s = fino - da; for (let j = 0; j < 3; j++) { e[k * 4 + j] = w[k * 4 + j] * s; if (!k) e[12 + j] = w[12 + j]; e[12 + j] += w[k * 4 + j] * da } e[k * 4 + 3] = 0 } e[15] = 1
      this.M.premultiply(this.VP); G.uniformMatrix4fv(C.uM, false, e); const q = this.libere.pop() ?? G.createQuery(); G.beginQuery(G.ANY_SAMPLES_PASSED_CONSERVATIVE, q); G.drawElements(G.TRIANGLES, 36, G.UNSIGNED_BYTE, 0); G.endQuery(G.ANY_SAMPLES_PASSED_CONSERVATIVE)
      t.chiesto = true; t.prova = this.giro; this.attese.push([q, t, this.giro]); fatte++
    }
    this.da = (this.da + i) % n; COPERTI.chiesti = fatte; G.bindVertexArray(prima) // three.js crede che ci sia ancora la sua
  }
}
const SOLIDE = new WeakMap(), una = (m) => { let s = SOLIDE.get(m); if (s === undefined || s.v !== m.version) SOLIDE.set(m, (s = { v: m.version, si: m.depthTest !== false && !m.isShaderMaterial })); return s.si }
const solida = (m) => (Array.isArray(m) ? m.every(una) : una(m))
