// Il viso di Bomba, chi gioca: una testa come quelle dei dodici (testa-nuova.js) sul corpo dello sciatore, con i suoi tratti, la sua barba, i suoi capelli e uno scaldacollo di maglia vera.
//   const B = await VisoBomba.nasce(tu, { prepara }) · tu.applica() lo muove da sé (segui) · tu.viso (viso-mio.js) e BombaParla gli danno le espressioni
// Se qualcosa non si scarica resta la testa di prima. Forma, pelle e capelli si rifanno con strumenti/volti-nuovi (bomba.json, pelle_bomba.py).
import * as THREE from 'three'
import * as K from './persone-corpo.js'
import { Posa } from './persone-ossa.js'
import { TestaNuova, mosseDa } from './testa-nuova.js'
import { TRATTI, punti } from './tratti-dodici.js'
import { MODELLI } from './barbe-forme.js'
import { numeri as diPelle } from './pelle-dodici.js'
import { insanguinabile, nuoveFerite } from './ferite.js'
import { calzaSciatore } from './mascherine.js'
import { MOSSE } from './volti.js'
import { ordina } from './ordine-triangoli.js'

// Romagnolo sui trentacinque: naso con la gobba e un po' storto, zigomi alti, mandibola decisa. Baffi pieni su una barba di quattro giorni: nessuno dei dodici li porta insieme.
TRATTI.bomba = { tempie: .4, zigomi: 1.4, naso: { gobba: 1.6, punta: .4 }, storto: 1.2, arcata: 1.0, occhi: [0, .2], collo: .5 } // bocca, mento e mandibola sono già nella forma (bomba.json)
MODELLI.bomba ??= { nome: 'baffi pieni e barba di quattro giorni', peli: 9800, lungo: { baffo: 5, mento: 3.2, guancia: 2.1, basetta: 2.8, collo: 1.8 }, folta: { baffo: 1, mosca: 1, mento: .95, guancia: .50, basetta: .58, collo: .5 }, sfuma: 17, alta: -1, giu: 17, ombra: .42, alza: .20, onda: .05, ciocche: .85, chiazze: .22, spesso: .60, nodi: 3, largo: .86 }
const PELO = { barba: 'bomba', seme: 9, cigli: { spesso: 1.1, folte: 1.1, lunghe: 5.6, disordine: .25, arco: -3, alto: -2, chiare: 3 } }
const PELLE = { freddo: .7, orecchie: .35, pori: 1.1, macchie: .9, lentiggini: .2, lucido: .5 }

const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), S = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const V = () => new THREE.Vector3(), M = new THREE.Matrix4(), N4 = new THREE.Matrix4(), T = [0, 0, 0, 1], Vq = V(), Vc = V(), respiro = () => new Promise((k) => setTimeout(k, 0))
const OSSA = ['Pelvis', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'L_Clavicle', 'R_Clavicle']

export class VisoBomba {
  /** prepara(gruppo): chi disegna costruisce qui i programmi, prima che la testa si veda. */
  static async nasce(tu, { prepara = null } = {}) {
    try {
      await tu.pronto; if (!tu.atleta) return null
      const [N] = await Promise.all([TestaNuova.nasce('bomba', { pelo: PELO }), K.caricaCorpi()]); await respiro()
      let t = performance.now(); const tempi = {}, segna = (n) => { tempi[n] = Math.round(performance.now() - t); t = performance.now() }
      const o = new VisoBomba(tu, N); o.tempi = tempi; segna('nasce'); await respiro(); t = performance.now(); o.scaldacollo(); segna('scaldacollo'); await respiro(); o.sciolti = o.capelli.map((m) => m.geometry.attributes.position); N.sveglia(); await prepara?.(o.gruppo); t = performance.now(); o.mostra(); segna('mostra'); return o
    } catch (e) { console.warn('[viso di Bomba]', e); return null }
  }
  constructor(tu, N) {
    this.tu = tu; this.N = N; this.A = tu.atleta; const g = this.gruppo = new THREE.Group(); g.name = 'viso-bomba'; g.rotation.y = Math.PI; g.add(N.gruppo)
    this.P = new Posa({}, this.A.scala); this.ordine = null; this.guidato = 0; this.pesi = {}; this.W = new Float32Array(9); this.batte = { da: 0, poi: 2.4 }
    this.teste = []; this.teste.nuova = N; this.teste.bomba = this // come le teste di volti.js: bocca-parla.js la riconosce
    const p = N.materiali.pelle, prima = p.onBeforeCompile, U = this.uPelle = diPelle(PELLE), F = nuoveFerite(), chiave = p.customProgramCacheKey.bind(p); p.userData.sangue = F; p.userData.viso = true
    p.onBeforeCompile = (s, r) => { prima.call(p, s, r); s.fragmentShader = s.fragmentShader.replace('radice * .75, rad * .86', 'radice * .42, rad * mix(.96, .30, smoothstep(1.652, 1.606, vBomba.y) * smoothstep(.03, -.01, vBomba.z))').replace('* .32 * (1. - .8 * rad)', '* .09 * (1. - .8 * rad)'); /* fra le ciocche della nuca si vedeva la pelle, ma in basso il colore sfuma: niente taglio netto dietro l'orecchio. Il sole che attraversa l'orecchio: poco, da dietro si accendeva */ s.uniforms.uPelle = U.uPelle; s.uniforms.uPelle2 = U.uPelle2; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBomba;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBomba=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBomba;'); insanguinabile(s, F, 'vBomba') }
    p.customProgramCacheKey = () => chiave() + '-bomba'
    // il sorriso suo è pieno: vanno su tutti e due gli angoli, con le guance e gli occhi. Solo l'ironia resta da una parte
    const viso = N.viso.bind(N); N.viso = (w) => { const a = w.sorrisoS ?? 0, b = w.sorrisoD ?? 0, ri = w.riso ?? 0, su = Math.max(a, b), k = S(.10, .40, ri + Math.min(a, b)) * .88, r = ri * .74, g = .50 * ri; if (su > .02) { w.sorrisoS = Math.min(1.1, a + (su - a) * k + g); w.sorrisoD = Math.min(1.1, b + (su - b) * k + g); w.riso = r; w.chiudi = Math.min(1, (w.chiudi ?? 0) + .10 * ri) } viso(w); const c = N.mosse.chiudi; N.w[c] -= (.09 + .020 * Math.max(0, this.alza ?? 0)) * (1 - .5 * lim(ri)) * (1 - S(.15, .75, N.w[c])) } // sveglio: a riposo la palpebra sta più su; quando batte si chiude tutta
    // il cielo riflesso copriva l'iride e ingrigiva la pupilla. envMapIntensity non basta: il cielo viene dalla scena e three lì la ignora. Sole e lampade ci si specchiano ancora
    for (const [n, k] of [['cornea', '.10'], ['occhio', '.25']]) { const o = N.materiali[n], primaR = o.onBeforeCompile, chiaveR = o.customProgramCacheKey.bind(o); o.onBeforeCompile = (s, r) => { primaR.call(o, s, r); const f = s.fragmentShader; s.fragmentShader = f.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\nreflectedLight.indirectSpecular *= ${k};`); if (s.fragmentShader === f) console.warn('[viso di Bomba] riflesso del cielo non trovato', n) }; o.customProgramCacheKey = () => chiaveR() + '-cielo' }
    { const o = N.materiali.occhio; if (o) { const primaO = o.onBeforeCompile, chiaveO = o.customProgramCacheKey.bind(o); o.onBeforeCompile = (s, r) => { primaO.call(o, s, r); s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', '{ float ir_ = smoothstep(.50, .72, (max(diffuseColor.r, diffuseColor.g) - diffuseColor.b) / max(.004, max(diffuseColor.r, diffuseColor.g))); diffuseColor.rgb *= mix(vec3(.92, .84, .72), vec3(.72, .70, .80), ir_); }\n#include <roughnessmap_fragment>') } /* castano vero, bianco un po' più scuro e caldo: in ombra prendeva l'azzurro del cielo */; o.customProgramCacheKey = () => chiaveO() + '-bomba' } }
    for (const n in N.materiali) { const c = N.materiali[n]; if (n !== 'capelli' && !n.startsWith('pelo-')) continue; const primaC = c.onBeforeCompile, chiaveC = c.customProgramCacheKey.bind(c) // riflessi caldi del castano, non una patina grigia
      c.onBeforeCompile = (s, r) => { primaC.call(c, s, r); s.fragmentShader = s.fragmentShader.replace(/vec3\(\.0[23]\d\) \* p1 \+ gC_ \* \.\d+ \* p2/, 'vec3(.010) * p1 + gC_ * .34 * p2').replace(/gO_ \* \.2\d;/, 'gO_ * .10;') }; c.customProgramCacheKey = () => chiaveC() + '-bomba' }
  }
  /** barbe-nuove.js disegna meno peli quando sono più sottili di mezzo punto: in partita i baffi restavano radi. I suoi restano fitti. */
  fitti() { for (const m of this.N.maglie) if (m.userData.pelo && !m.userData.fitto) { m.userData.fitto = true; const prima = m.onBeforeRender; m.onBeforeRender = (...a) => { prima.apply(m, a); const g = m.geometry, n = g.index.count, p = m.userData.passi?.[Math.max(0, this.N.L)] || 6, q = g.drawRange.count; if (this.dialogo && this.N.L === 0) g.setDrawRange(g.drawRange.start, n); else if (q < n) g.setDrawRange(g.drawRange.start, Math.min(n, Math.round(q * (m.name === 'ciglio' ? 1.3 : 1.55) / p) * p)) } } }
  get capelli() { return this.N.maglie.filter((m) => m.name === 'capelli') }
  /** Al posto della testa di prima. */
  mostra() {
    const { tu, A } = this; A.gruppo.traverse((o) => { if (o.isSkinnedMesh && (o.material.name === 'testa' || o.material.name === 'corpo')) { o.visible = false; if (o.material.userData.viso) o.material.userData.viso = false } })
    for (const m of tu.viso?.teste ?? []) m.visible = false; if (tu.viso) { tu.viso.teste = null; tu.viso.A = null }
    tu.testaGiu = this.N.giu; A.gruppo.add(this.gruppo); tu.testaMia = this; tu.applica(tu.posa)
  }
  // ───────── lo scaldacollo: un tubo di maglia cucito sulla misura di questo collo, tirato su fin sotto il labbro o arrotolato sotto il mento
  scaldacollo() {
    const N = this.N, pelle = N.maglie.find((m) => m.name === 'pelle'), G = pelle.geometry.attributes, P = G.position.array, E = G.ext, I = G.skinIndex, W = G.skinWeight, b = N.J.base, AZ = b[2] - .062
    const Q = punti(P, b, N.J.centri, (i) => E.getW(i)), by = Q.boccaY; let fz = 0, mento = 9; for (let i = 0; i < P.length; i += 3) if (Math.abs(P[i]) < .012) { const y = P[i + 1], z = P[i + 2]; if (Math.abs(y - by) < .008) fz = Math.max(fz, z); if (y > by - .075 && y < by && z > Q.z - .048) mento = Math.min(mento, y) }
    this.labbraP = new THREE.Vector3(0, by, fz); this.misure = { bocca: by, avanti: fz, mento, base: b, naso: Q.naso, occhi: Q.occhioY }
    const NA = 96, y0 = mento - .115, H = .004, NH = 64, R = new Float32Array(NA * NH), pe = new Float32Array(NA * NH * 5), an = (x, z) => ((Math.atan2(x, z - AZ) / 6.28318 + .5) * NA + NA) % NA
    for (let i = 0; i < E.count; i++) { const y = P[i * 3 + 1], h = Math.floor((y - y0) / H); if (h < 0 || h >= NH) continue; const x = P[i * 3], z = P[i * 3 + 2], a = Math.floor(an(x, z)) % NA, r = Math.hypot(x, z - AZ), k = a * NH + h; if (r > .17) continue; R[k] = Math.max(R[k], r); for (let e = 0; e < 4; e++) { const o = I.getComponent(i, e); if (o < 5) pe[k * 5 + o] += W.getComponent(i, e) } }
    for (let g = 0; g < 14; g++) { const q = R.slice(), w = pe.slice(); for (let a = 0; a < NA; a++) for (let h = 0; h < NH; h++) { const k = a * NH + h; if (q[k]) continue; const vic = [((a + 1) % NA) * NH + h, ((a + NA - 1) % NA) * NH + h, h ? k - 1 : k, h < NH - 1 ? k + 1 : k]; R[k] = Math.max(...vic.map((v) => q[v])); for (let e = 0; e < 5; e++) pe[k * 5 + e] = vic.reduce((t, v) => t + w[v * 5 + e], 0) } }
    for (let k = 0; k < NA * NH; k++) { let t = 0; for (let e = 0; e < 5; e++) t += pe[k * 5 + e]; if (t) for (let e = 0; e < 5; e++) pe[k * 5 + e] /= t; else pe[k * 5 + 1] = 1 }
    const liscia = (A, n, giri) => { for (let g = 0; g < giri; g++) { const q = A.slice(); for (let a = 0; a < NA; a++) for (let h = 0; h < NH; h++) for (let e = 0; e < n; e++) A[(a * NH + h) * n + e] = (q[((a + 1) % NA * NH + h) * n + e] + q[((a + NA - 1) % NA * NH + h) * n + e] + 2 * q[(a * NH + h) * n + e] + q[(a * NH + Math.max(0, h - 1)) * n + e] + q[(a * NH + Math.min(NH - 1, h + 1)) * n + e]) / 6 } }
    const mano = (A, n, a, y, e = 0) => { const u = a - .5 + NA, v = lim((y - y0) / H - .5, 0, NH - 1.001), i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, f = (p, q) => A[(p % NA * NH + q) * n + e]; return (f(i, j) * (1 - s) + f(i + 1, j) * s) * (1 - t) + (f(i, j + 1) * (1 - s) + f(i + 1, j + 1) * s) * t }
    // la stoffa tesa: dal mento scende dritta sul collo, non entra nelle fossette
    const teso = R.slice(); for (let g = 0; g < 3; g++) { const q = teso.slice(); for (let a = 0; a < NA; a++) for (let h = 0; h < NH; h++) for (const d of [-2, -1, 1, 2]) teso[a * NH + h] = Math.max(teso[a * NH + h], q[((a + d + NA) % NA) * NH + h] - .0016 * Math.abs(d)) } for (let a = 0; a < NA; a++) for (let h = NH - 2; h >= 0; h--) teso[a * NH + h] = Math.max(teso[a * NH + h], teso[a * NH + h + 1] - H * .85); const vero = R.slice(), sopra = (A) => { for (let k = 0; k < A.length; k++) A[k] = Math.max(A[k], vero[k]) }; liscia(teso, 1, 5); sopra(teso); liscia(teso, 1, 1); sopra(teso); liscia(R, 1, 4); sopra(R); liscia(pe, 5, 6) // la lisciata non deve scoprire la punta del mento
    // il colletto alto della giacca era tagliato sul mento della testa di prima: davanti entrava nella bocca e si vedeva fra i denti. Si abbassa finché sta sotto la mandibola
    { const M_ = this.A.maglia, g = M_.geometry, da = g.attributes.position, p = da.clone(), alto = new Float32Array(NA).fill(9), rag = new Float32Array(NA)
      const suo = (i) => { const y = p.getY(i), x = p.getX(i), z = p.getZ(i), l = Math.hypot(x, z - AZ); return y > mento - .10 && l < .16 && l > .03 ? [Math.floor(an(x, z)) % NA, l, y] : null }
      for (let i = 0; i < p.count; i++) { const q = suo(i); if (q) for (let e = -2; e <= 2; e++) rag[(q[0] + e + NA) % NA] = Math.max(rag[(q[0] + e + NA) % NA], q[1]) }
      for (let a = 0; a < NA; a++) if (rag[a]) for (let h = Math.floor((mento - .05 - y0) / H); h < NH; h++) if (R[a * NH + h] > rag[a] - .001) { alto[a] = y0 + h * H - .007; break }
      const basso = Array.from(alto, (_, a) => { let m = 9; for (let e = -6; e <= 6; e++) m = Math.min(m, alto[(a + e + NA) % NA]); return Math.min(m, mento + .075) }), cima = basso.map((_, a) => { let s = 0; for (let e = -7; e <= 7; e++) s += basso[(a + e + NA) % NA]; return s / 15 }); let mossi = 0
      for (let i = 0; i < p.count; i++) { const q = suo(i); if (!q) continue; const c = cima[q[0]], b = c - .035; if (q[2] > b) { p.setY(i, b + .035 * (1 - Math.exp(-(q[2] - b) / .035))); mossi++ } }
      const G2 = new THREE.BufferGeometry(); for (const n in g.attributes) G2.setAttribute(n, n === 'position' ? p : g.attributes[n]); G2.setIndex(g.index); for (const q of g.groups) G2.addGroup(q.start, q.count, q.materialIndex); G2.boundingSphere = g.boundingSphere; G2.boundingBox = g.boundingBox; G2.userData = g.userData; G2.drawRange = g.drawRange; M_.geometry = G2; this.colletto = { mossi, davanti: cima[NA >> 1] } }
    // il collo della giacca: la stoffa ci passa dentro
    const GI = new Float32Array(NA * NH).fill(9), TP = this.A.maglia.geometry.attributes.position; for (let i = 0; i < TP.count; i++) { const y = TP.getY(i), h = Math.floor((y - y0) / H); if (h < 0 || h >= NH) continue; const x = TP.getX(i), z = TP.getZ(i), l = Math.hypot(x, z - AZ), a = Math.floor(an(x, z)) % NA; if (l < .16) for (let q = -3; q <= 3; q++) for (let e = -3; e <= 3; e++) if (h + e >= 0 && h + e < NH) { const k = (a + q + NA) % NA * NH + h + e; GI[k] = Math.min(GI[k], l) } }
    const dentro = (a, y, r) => { const h = Math.floor((y - y0) / H); if (h < 0 || h >= NH) return r; const m = GI[Math.floor(a) % NA * NH + h]; return m > 8 ? r : Math.max(mano(R, 1, a, y) + .0012, Math.min(r, m - .0045)) }
    const nu = 192, nv = 30, v = (nu + 1) * nv, su = new Float32Array(v * 3), giu = new Float32Array(v * 3), uv = new Float32Array(v * 2), si = new Uint8Array(v * 4), sw = new Float32Array(v * 4), testa = new Float32Array(v)
    for (let i = 0; i <= nu; i++) { const a = (i % nu) / nu * NA, ang = (a / NA - .5) * 6.28318, d = S(-.55, .75, Math.cos(ang)), altoSu = (by - .040) * d + (mento + .052) * (1 - d), altoGiu = (mento - .030) * d + (mento + .018) * (1 - d), basso = mento - .100
      for (let k = 0; k < nv; k++) { const o = i * nv + k, t = k / (nv - 1), orlo = S(.90, 1, t), metti = (A, y, r) => { A[o * 3] = Math.sin(ang) * r; A[o * 3 + 1] = y; A[o * 3 + 2] = AZ + Math.cos(ang) * r }
        const yS = basso + (altoSu - basso) * t, piega = Math.sin(t * 11 + Math.sin(ang * 2 + 1) * 1.3) * Math.exp(-(((t - .38) / .26) ** 2)) * .0028; metti(su, yS, dentro(a, yS, mano(teso, 1, a, yS) + .0040 + .013 * (1 - d) ** 2 * S(.35, .6, t) + piega + .0014 * Math.sin(3.1416 * orlo) - .0022 * S(.985, 1, t)))
        // arrotolato: la stessa stoffa in meno altezza fa tre pieghe morbide
        const yG = basso + (altoGiu - basso) * t, onda = (.5 + .5 * Math.sin(t * 15.5 + 1.1 * Math.sin(ang + .6) + .5 * Math.sin(ang * 3))) * S(.05, .3, t) * (1 - .35 * orlo), lento = .0035 + .0060 * onda + .0040 * S(.3, .9, t) * (.6 + .4 * d); metti(giu, yG, dentro(a, yG, mano(R, 1, a, yG) + lento - .0024 * S(.985, 1, t)))
        uv[o * 2] = i / nu; uv[o * 2 + 1] = t; testa[o] = S(.30, .85, t); const yP = Math.min(yG, mento - .012), w = [0, 1, 2, 3, 4].map((e) => mano(pe, 5, a, yP, e)), q = [0, 1, 2, 3, 4].sort((x, y) => w[y] - w[x]).slice(0, 4), s = q.reduce((x, e) => x + w[e], 0) || 1; q.forEach((e, j) => { si[o * 4 + j] = e; sw[o * 4 + j] = w[e] / s }) } }
    // dove la giacca stringe e poi lascia la stoffa farebbe gradini: si stende
    for (const A of [su, giu]) { let r = new Float32Array(v); for (let i = 0; i < v; i++) r[i] = Math.hypot(A[i * 3], A[i * 3 + 2] - AZ); for (let g = 0; g < 5; g++) { const q = r.slice(); for (let i = 0; i <= nu; i++) for (let k = 0; k < nv; k++) { const j = i % nu, o = j * nv + k, y = A[o * 3 + 1], m = (2 * q[o] + q[((j + 1) % nu) * nv + k] + q[((j + nu - 1) % nu) * nv + k] + q[j * nv + Math.max(0, k - 1)] + q[j * nv + Math.min(nv - 1, k + 1)]) / 6; r[i * nv + k] = Math.max(m, mano(R, 1, j / nu * NA, y) + .0012) } } for (let i = 0; i <= nu; i++) { const g = ((i % nu) / nu - .5) * 6.28318; for (let k = 0; k < nv; k++) { const o = i * nv + k; A[o * 3] = Math.sin(g) * r[o]; A[o * 3 + 2] = AZ + Math.cos(g) * r[o] } } }
    const ind = []; for (let i = 0; i < nu; i++) for (let k = 0; k + 1 < nv; k++) { const a = i * nv + k, c = a + nv; ind.push(a, c, a + 1, a + 1, c, c + 1) }
    const norme = (A) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(A, 3)); g.setIndex(ind); g.computeVertexNormals(); const n = g.attributes.normal; for (let k = 0; k < nv; k++) { const a = k, c = nu * nv + k, x = n.getX(a) + n.getX(c), y = n.getY(a) + n.getY(c), z = n.getZ(a) + n.getZ(c), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(c, x / l, y / l, z / l) } return n }
    const g = new THREE.BufferGeometry(), at = (n, A, q) => g.setAttribute(n, new THREE.BufferAttribute(A, q)); at('position', su, 3); g.setAttribute('normal', norme(su)); at('giuP', giu, 3); g.setAttribute('giuN', norme(giu)); at('uv', uv, 2); at('testa', testa, 1); at('skinIndex', si, 4); at('skinWeight', sw, 4); g.setIndex(ind)
    const mat = this.mCollo = new THREE.MeshStandardMaterial({ roughness: .93, side: THREE.DoubleSide }), C = this.A.tinteCollo, UN = { uGiu: this.uGiu = { value: this.A.sciarpaGiu.value }, uApre: this.uApre = { value: 0 }, cS: C.cS, cL: C.cL }; mat.name = 'scaldacollo'
    const mosso = (s) => { Object.assign(s.uniforms, UN); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 giuP,giuN; attribute float testa; uniform float uGiu,uApre; varying vec2 vMaglia;')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal=normalize(mix(normal,giuN,uGiu));').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMaglia=uv; transformed=mix(position,giuP,uGiu); transformed.y-=uApre*.014*smoothstep(-.2,.9,cos((uv.x-.5)*6.28318))*smoothstep(.35,1.,uv.y); /* la mandibola scende e l\'orlo con lei */')
      .replace('#include <skinning_vertex>', `#include <skinning_vertex>
  #ifdef USE_SKINNING
    { vec4 h_=bindMatrixInverse*(getBoneMatrix(2.)*(bindMatrix*vec4(mix(position,giuP,uGiu),1.))); transformed=mix(transformed,h_.xyz,testa*(1.-uGiu)); } // tirato su, l'orlo segue il mento
  #endif`) }
    mat.onBeforeCompile = (s) => { mosso(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 cS,cL; varying vec2 vMaglia;')
      .replace('#include <map_fragment>', `#include <map_fragment>
  float cu=vMaglia.x*132., lon=fwidth(cu), costa=.5+.5*cos(cu*6.28318), vic=1.-smoothstep(.25,.7,lon), punto=.5+.5*cos(vMaglia.y*330.+3.14159*step(.5,fract(cu)));
  diffuseColor.rgb=cS*1.25*mix(1.,(.55+.55*costa)*(.90+.16*punto),vic*.85); diffuseColor.rgb=mix(diffuseColor.rgb,cL*.85,smoothstep(.905,.915,vMaglia.y)*(1.-smoothstep(.935,.945,vMaglia.y))*.28);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition); float hh=.0011*(costa+.25*punto)*vic; vec3 r1=cross(py,normal),r2=cross(normal,px); float D=dot(px,r1)*faceDirection; vec3 nD=abs(D)*normal-sign(D)*(dFdx(hh)*r1+dFdy(hh)*r2); if(dot(nD,nD)>1e-24) normal=normalize(nD); }`) }
    mat.customProgramCacheKey = () => 'scaldacollo-bomba'; const om = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); om.onBeforeCompile = mosso; om.customProgramCacheKey = () => 'scaldacollo-bomba-ombra'
    const m = this.collo = new THREE.SkinnedMesh(g, mat); m.name = 'scaldacollo'; m.customDepthMaterial = om; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.finito = true; m.bind(N.scheletro, new THREE.Matrix4()); this.gruppo.add(m)
    m.onBeforeRender = (r, s, c) => { if (c.isPerspectiveCamera) this.lontano = Vq.setFromMatrixPosition(M.multiplyMatrices(N.gruppo.matrixWorld, N.ossa[2].matrix)).distanceTo(Vc.setFromMatrixPosition(c.matrixWorld)) * Math.tan(c.fov * Math.PI / 360) / .268 }
    // sotto lo scaldacollo abbassato la pelle non si vede mai: quei triangoli si tolgono, così niente buca la giacca
    const via = mento - .060; pelle.userData.idx = pelle.userData.idx.map((q) => { if (!q) return q; const a = q.array, r = []; for (let i = 0; i < a.length; i += 3) if (P[a[i] * 3 + 1] > via || P[a[i + 1] * 3 + 1] > via || P[a[i + 2] * 3 + 1] > via) r.push(a[i], a[i + 1], a[i + 2]); return new THREE.BufferAttribute(new a.constructor(r), 1) }); const l = N.L; N.L = -1; N.livello(Math.max(0, l))
    // i triangoli in fila: la scheda rifà meno punti, l'immagine è la stessa
    for (const m of N.maglie) if (m.name === 'pelle' || m.name === 'bocca') { const n = m.geometry.attributes.position.count; m.userData.idx = m.userData.idx.map((q) => q && new THREE.BufferAttribute(ordina(q.array, 0, q.array.length, n), 1)) } { const l = N.L; N.L = -1; N.livello(l) }
    this.denti(); this.fitti()
  }
  /** I denti di partenza finivano a punta tonda, ognuno alla sua altezza: fra una punta e l'altra si vedeva scuro. Qui ogni corona diventa squadrata, tocca le vicine e il bordo segue un arco solo. */
  arcata(P, I) {
    const n = P.count, p = Int32Array.from({ length: n }, (_, i) => i), f = (i) => { while (p[i] !== i) i = p[i] = p[p[i]]; return i }, K_ = new Map(); for (let i = 0; i < n; i++) { const k = `${Math.round(P.getX(i) * 2e4)},${Math.round(P.getY(i) * 2e4)},${Math.round(P.getZ(i) * 2e4)}`; if (K_.has(k)) p[f(i)] = f(K_.get(k)); else K_.set(k, i) } for (let i = 0; i < I.length; i += 3) { p[f(I[i])] = f(I[i + 1]); p[f(I[i + 1])] = f(I[i + 2]) }
    const D = new Map(); for (let i = 0; i < n; i++) { const k = f(i); (D.get(k) ?? D.set(k, []).get(k)).push(i) } const L = [...D.values()].map((v) => { let x = 0, y = 0, z = 0, a = 9, b = -9; for (const i of v) { x += P.getX(i); y += P.getY(i); z += P.getZ(i); a = Math.min(a, P.getY(i)); b = Math.max(b, P.getY(i)) } return { v, x: x / v.length, y: (a + b) / 2, z: z / v.length, a, b } }), bocca = this.misure.bocca, H = .0050
    for (const sopra of [true, false]) { const A = L.filter((d) => d.y > bocca + .0005 === sopra), zc = Math.max(...A.map((d) => d.z)) - .040; A.sort((q, r) => Math.atan2(q.x, q.z - zc) - Math.atan2(r.x, r.z - zc)); const passo = (i, j) => A[i] && A[j] ? Math.hypot(A[i].x - A[j].x, A[i].z - A[j].z) : 0
      A.forEach((d, i) => { const s = A[Math.max(0, i - 1)], t = A[Math.min(A.length - 1, i + 1)], l = Math.hypot(t.x - s.x, t.z - s.z) || 1, tx = (t.x - s.x) / l, tz = (t.z - s.z) / l, prima = passo(i, i - 1) || passo(i, i + 1), dopo = passo(i, i + 1) || prima; let meno = 0, piu = 0; for (const k of d.v) { const u = (P.getX(k) - d.x) * tx + (P.getZ(k) - d.z) * tz; meno = Math.max(meno, -u); piu = Math.max(piu, u) }
        const dietro = S(.020, .055, Math.max(...A.map((q) => q.z)) - d.z), orlo = sopra ? bocca - .0019 + .0016 * dietro : bocca - .0012 + .0006 * dietro, punta = sopra ? d.a : d.b, verso = sopra ? 1 : -1, N_ = 7
        for (const k of d.v) { const x = P.getX(k), z = P.getZ(k), u = (x - d.x) * tx + (z - d.z) * tz, h = (P.getY(k) - punta) * verso; let a = u / (u < 0 ? meno : piu), b = Math.max(0, 1 - h / H); const r = Math.hypot(a, b); if (b > 0 && r > 1e-5) { const q = Math.min(1.42, r / (Math.abs(a) ** N_ + b ** N_) ** (1 / N_)), e = Math.min(1, b * 3); a *= 1 + (q - 1) * e; b *= 1 + (q - 1) * e } b = Math.min(1, b); a = lim(a, -1, 1)
          const u2 = a * ((a < 0 ? prima : dopo) / 2 + .0001), y = b > 0 ? orlo + verso * (H * (1 - b)) : P.getY(k) + (orlo - punta) * Math.max(0, 1 - (h - H) / .006); P.setXYZ(k, x + (u2 - u) * tx, y, z + (u2 - u) * tz) } }) }
  }
  /** Un dente per uno: fra l'uno e l'altro, e verso la gengiva, la luce non arriva. */
  denti() {
    for (const m of this.N.maglie) { const A = m.geometry.attributes, E = A.ext; if (m.name !== 'bocca' || E.getY(0) > .5) continue; m.geometry.setAttribute('position', A.position.clone()); const P = m.geometry.attributes.position, n = P.count; this.arcata(P, (m.userData.idx?.[0] ?? m.geometry.index).array); let z1 = -9, cx = 0; for (let i = 0; i < n; i++) { z1 = Math.max(z1, P.getZ(i)); cx += P.getX(i) / n } const zc = z1 - .042; const f = new THREE.BufferGeometry(); f.setAttribute('position', P); f.setIndex(m.userData.idx?.[0] ?? m.geometry.index); f.computeVertexNormals() /* a parte: quelle vere sono in due byte, e ricalcolate lì si azzeravano (pixel rotti) */; const Nn = f.attributes.normal, mezzo = this.misure.bocca
      const E2 = E.clone(); for (let i = 0; i < n; i++) { let x = (P.getX(i) - cx) / .028 ** 2, z = (P.getZ(i) - zc) / .042 ** 2; const l = Math.hypot(x, z) || 1, a = Math.hypot(Nn.getX(i), Nn.getZ(i)) || 1, k = (Nn.getX(i) * x + Nn.getZ(i) * z) / l / a, giu = P.getY(i) < mezzo - .001 ? .84 : 1; E2.setX(i, E.getX(i) * giu * (.74 + .26 * S(.10, .75, k))) } const gruppi = new Map(); for (let i = 0; i < n; i++) { const k = `${Math.round(P.getX(i) * 2e4)},${Math.round(P.getY(i) * 2e4)},${Math.round(P.getZ(i) * 2e4)}`; (gruppi.get(k) ?? gruppi.set(k, []).get(k)).push(i) } const NN = new Float32Array(n * 3); for (const g of gruppi.values()) { let x = 0, y = 0, z = 0; for (const i of g) { x += Nn.getX(i); y += Nn.getY(i); z += Nn.getZ(i) } const l = Math.hypot(x, y, z); for (const i of g) NN.set(l > 1e-6 ? [x / l, y / l, z / l] : [0, 0, 1], i * 3) } m.geometry.setAttribute('normal', new THREE.BufferAttribute(NN, 3)); m.geometry.setAttribute('ext', E2) }
  }
  // ───────── quello che ha in testa
  /** Casco, berretto o cappuccio cambiati: i capelli tornano sciolti e si schiacciano di nuovo sotto quello che c'è. */
  copre(adesso = false) {
    const { tu, N } = this, chiave = `${tu.chiaveTesta}|${tu.cappello?.userData.id ?? ''}|${tu.capo?.[0]?.uuid}`; if (chiave === this.chiave && !adesso) return; this.chiave = chiave
    const cose = [tu.capo?.[0], tu.cappello].filter(Boolean), p = V(), punti = [], G = new THREE.Matrix4(); tu.gruppo.updateWorldMatrix(true, true); G.copy(N.gruppo.matrixWorld).multiply(N.ossa[2].matrix).invert()
    const giro = (o) => { if (o.isLOD) return giro(o.levels[0].object); if (o.isMesh) { const A = o.geometry.attributes.position; for (let i = 0; i < A.count; i++) { p.fromBufferAttribute(A, i).applyMatrix4(o.matrixWorld).applyMatrix4(G); punti.push(p.x, p.y, p.z) } } for (const c of o.children) giro(c) }
    const L = this.capelli; L.forEach((m, i) => m.geometry.setAttribute('position', this.sciolti[i])); for (const o of cose) { o.scale.setScalar(o.userData.mia ??= o.scale.x); o.updateMatrixWorld(true); giro(o) }
    if (punti.length) { L.forEach((m, i) => m.geometry.setAttribute('position', this.sciolti[i].clone())); const k = N.calza(punti); N.sciolti = null; for (const o of cose) o.scale.setScalar(o.userData.mia * k); this.largo = k; this.stretti = L.map((m) => m.geometry.attributes.position)
      // le ciocche tutte dentro il casco non si vedono: da lontano restano solo quelle che spuntano sotto l'orlo
      const AZ = N.J.base[2] - .062, orlo = new Float32Array(48).fill(9), dove = (x, z) => Math.floor((Math.atan2(x, z - AZ) / 6.28318 + .5) * 48) % 48; for (let i = 0; i < punti.length; i += 3) { const a = dove(punti[i], punti[i + 2]); orlo[a] = Math.min(orlo[a], punti[i + 1]) }
      this.sotto = L.map((m, j) => { const q = m.userData.idx[2], A = this.stretti[j]; if (!q) return null; const r = [], fuori = (i) => { const o = orlo[dove(A.getX(i), A.getZ(i))]; return o > 8 || A.getY(i) < o + .012 }; for (let i = 0; i < q.count; i += 3) { const a = q.getX(i), b = q.getX(i + 1), c = q.getX(i + 2); if (fuori(a) || fuori(b) || fuori(c)) r.push(a, b, c) } return r.length ? new THREE.BufferAttribute(new q.array.constructor(r), 1) : null }) } else this.stretti = this.sotto = null; this.scelto = null
    calzaSciatore(tu, N.maglie.find((m) => m.name === 'pelle')); this.coperti = null; this.scambia()
  }
  /** Casco volato o tolto: si vedono i capelli veri; di nuovo in testa, quelli schiacciati. */
  scambia() { const tu = this.tu, su = !!this.stretti && (tu.capo?.[0]?.visible !== false || !!tu.cappello?.visible); if (su === this.coperti) return; this.coperti = su; this.capelli.forEach((m, i) => m.geometry.setAttribute('position', (su ? this.stretti : this.sciolti)[i])) }
  // ───────── a ogni quadro, in fondo a Sciatore.applica
  segui(tu) {
    const { A, P, N } = this, I = K.INDICE, W = A.W, q = P.q; if (!W?.Head) return; this.ordine ??= K.ORDINE.filter((i) => OSSA.some((n) => I[n] === i)); const R = this.R ??= {}
    for (const i of this.ordine) R[i] = null; for (const n of OSSA) { const d = W[n]?.D; if (d) R[I[n]] = [-d.x, d.y, -d.z, d.w] } // lo sciatore guarda verso −z, la gente verso +z
    for (const i of this.ordine) { const e = K.PADRE[i], b = e < 0 ? null : R[e], d = R[i] ??= b ?? T; if (!b) { q.set(d, i * 4); continue } const [x, y, z, w] = d, a = -b[0], c = -b[1], g = -b[2], f = b[3]; q[i * 4] = f * x + a * w + c * z - g * y; q[i * 4 + 1] = f * y - a * z + c * w + g * x; q[i * 4 + 2] = f * z + a * y - c * x + g * w; q[i * 4 + 3] = f * w - a * x - c * y - g * z }
    const k = P.scala, h = I.Pelvis * 3; P.bx = -A.W0.x / k - P.r[h]; P.by = A.W0.y / k - P.r[h + 1]; P.bz = -A.W0.z / k - P.r[h + 2]; P.avanti(0, this.ordine)
    // sciando la testa è china in avanti: gli occhi compensano, se no guardano la neve e la palpebra gli cala sopra. Steso a terra no
    { const m = N.ossa[2].matrix.elements, g = N.gruppo.matrixWorld.elements, x = m[8], y = m[9], z = m[10], fy = g[1] * x + g[5] * y + g[9] * z, l = Math.hypot(g[0] * x + g[4] * y + g[8] * z, fy, g[2] * x + g[6] * y + g[10] * z) || 1, giu = -Math.asin(lim(fy / l, -1, 1)) * 57.3; this.alza = lim(giu * .45, -4, 9) * (1 - S(35, 60, Math.abs(giu))) }
    { const y = N.sguardo[1]; N.sguardo[1] = y + this.alza; N.segui(P, K); N.sguardo[1] = y } { const c = lim(N.w[N.mosse.chiudi]); if (c > .05) for (const l of [5, 6]) N.ossa[l].matrix.multiply(M.makeTranslation(0, 0, -.0016 * c)) } /* a occhi chiusi il bulbo rientra: se no traspare dalla palpebra */ { const t = performance.now(), dt = Math.min(.1, (t - (this.oraGiu ?? t)) / 1000), va = Math.max(A.sciarpaGiu.value, S(.10, .30, N.w[N.mosse.apri])); this.oraGiu = t; if (this.uGiu) this.uGiu.value += (va - this.uGiu.value) * (1 - Math.exp(-dt * 14)); if (this.uApre) this.uApre.value = lim(N.w[N.mosse.apri]) } /* a bocca aperta l'orlo farebbe un secondo labbro */ if (tu.testaMia !== this) return; this.copre(); this.scambia(); const testa = A.taglio.value < 2 && tu.testa.visible; if (this.gruppo.visible !== testa) this.gruppo.visible = testa // da dentro gli occhi la testa non si vede
    { const gela = Math.min(1, Math.max(A.brina.value, .55 * (tu.neve?.testa ?? 0))), p = this.gela = (this.gela ?? gela) + (gela - (this.gela ?? gela)) * .03; N.pelo?.brina(.3 * S(.55, 1, p)); this.uPelle.uPelle.value.set(PELLE.freddo + .55 * p, PELLE.orecchie + .15 * p, PELLE.pori, PELLE.macchie); this.uPelle.uPelle2.value.y = PELLE.lucido + .5 * Math.min(1, tu.neve?.bagnato ?? 0) } // bagnato luccica; freddo e neve: naso e orecchie più rossi, brina nei baffi, poi passa piano
    if (!this.guardata) this.quanto(this.lontano ?? 1, 1); const ora = performance.now() / 1000; if (ora - this.guidato > .2) this.riposo(ora)
  }
  /** Subito prima di ogni quadro, con la camera già ferma: così un taglio di camera non mostra mai il viso a metà. */
  passo(camera) {
    if (!this.gruppo.visible) return; this.guardata = true; const N = this.N; M.multiplyMatrices(N.gruppo.matrixWorld, N.ossa[2].matrix); const e = M.elements; Vq.set(0, this.misure?.occhi ?? 1.7, 0).applyMatrix4(M); Vc.setFromMatrixPosition(camera.matrixWorld).sub(Vq); const d = Vc.length(), az = (e[8] * Vc.x + e[9] * Vc.y + e[10] * Vc.z) / (d * Math.hypot(e[8], e[9], e[10]) || 1)
    this.quanto(d * Math.tan(camera.fov * Math.PI / 360) / .268, az)
  }
  /** d: metri a lente normale. az: 1 la camera lo guarda in faccia, −1 è dietro. Di spalle e lontano occhi, bocca e barba li copre la sua testa; col casco anche quasi tutti i capelli. */
  quanto(d, az) {
    const N = this.N, l = N.L, dietro = d > (this.dietro ? 2.3 : 2.6) && az < (this.dietro ? -.45 : -.55), casco = dietro && !!this.coperti, dialogo = this.dialogo = !dietro && d < 9 && performance.now() / 1000 - (this.parlato ?? -99) < 12 /* in un dialogo resta pieno, anche mentre ascolta */, v = casco ? 2 : dialogo ? 0 : d < (l === 0 ? 2.6 : 2.3) ? 0 : d < (l === 2 ? 7 : 8) ? 1 : 2, piu = `${v}${dietro}${casco}`; this.dietro = dietro; if (piu === this.scelto) return; this.scelto = piu
    N.L = -1; N.livello(v); for (const m of N.maglie) { m.userData.ombra ??= m.castShadow; const pelo = m.name === 'capelli' || m.name === 'barba' || m.userData.pelo; if (dietro && m.name !== 'pelle' && m.name !== 'capelli') m.visible = false; if (casco && m.name === 'capelli' && m.visible) { const q = this.sotto[this.capelli.indexOf(m)]; m.visible = !!q; if (q) m.geometry.setIndex(q) } m.castShadow = m.userData.ombra && !(pelo && this.coperti && d > 2.3) } // l'ombra dei peli sta dentro quella del casco
  }
  /** Le espressioni di viso-mio.js: nove numeri (MOSSE). */
  mostraViso(v) { this.dice(v); this.N.viso(mosseDa(MOSSE, v, null, null, null, this.pesi)) }
  /** Parla (bocca-parla.js): da qui vengono solo gli occhi. */
  dice(v, parla = 0) { this.guidato = performance.now() / 1000; if (parla) this.parlato = this.guidato; this.N.guarda(v[MOSSE.guardaX] * 26, v[MOSSE.guardaY] * 20) }
  /** Nessuno gli dice che faccia fare: batte le palpebre e guarda in giro appena. */
  riposo(t) { const B = this.batte, W = this.W.fill(0); if (t > B.da + B.poi) { B.da = t; B.poi = 2.6 + 2.6 * Math.abs(Math.sin(t * 12.9898)) } const u = t - B.da; W[MOSSE.palpebre] = u < .07 ? S(0, .07, u) : 1 - S(.09, .22, u); W[MOSSE.sorriso] = .06; this.N.guarda(2.2 * Math.sin(t * .7) + 1.2 * Math.sin(t * 1.9), Math.sin(t * .9)); this.N.viso(mosseDa(MOSSE, W, null, null, null, this.pesi)) }
  /** Le labbra attorno al filtro (sballo-scena.js): k quanto, tira mentre aspira. */
  filtro(k, tira) { const w = this.N.w, m = this.N.mosse, va = (n, x) => { w[m[n]] += (x - w[m[n]]) * k }; va('apri', .05); va('tonda', tira ? .5 : .32); va('stretta', tira ? .7 : .45); va('riso', 0) }
  /** Dove sono le labbra, nello spazio dello sciatore. */
  labbra(v) { const N = this.N; N.gruppo.updateWorldMatrix(true, false); M.copy(N.gruppo.matrixWorld).multiply(N.ossa[2].matrix).premultiply(N4.copy(this.tu.gruppo.matrixWorld).invert()); return v.copy(this.labbraP).applyMatrix4(M) }
}
