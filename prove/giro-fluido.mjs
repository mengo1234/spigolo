// Il giro della fluidità: il gioco vero in una finestra visibile, posto per posto, coi tempi di ogni fotogramma (processore e scheda separati).
//   node prove/giro-fluido.mjs apri                 apre Chrome e tiene la montagna pronta (si lascia acceso; PORTA, SPIA=9333)
//   node prove/giro-fluido.mjs giro nome [secondi]  misura i posti e scrive prove/uscite/fluido/nome-<misura>.json · MISURA=2560x1440|3840x2160, POSTI=saxner,bosco…, LIVELLO, SU=spento|qualita…, SPRECHI=1 rifà anche i conti inutili di una volta (il «prima»)
//   node prove/giro-fluido.mjs foto nome            una foto per posto, a gioco fermo, sempre dalla stessa vista
//   node prove/giro-fluido.mjs pesi nome            a gioco fermo spegne una cosa alla volta, a fotogrammi alternati, e dice quanti ms della scheda pesa (POSTI)
//   node prove/giro-fluido.mjs ombre nome           chi si disegna nella carta delle ombre vicine, famiglia per famiglia (POSTI)
//   node prove/giro-fluido.mjs conti nome            dove lavora il processore, funzione per funzione (POSTI)
//   node prove/giro-fluido.mjs tabella prima dopo   la tabella per il diario
//   node prove/giro-fluido.mjs chiudi
import puppeteer from 'puppeteer-core'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const E = process.env, [, , che = 'giro', nome = 'prova', terzo] = process.argv, SPIA = E.SPIA ?? 9333, PORTA = E.PORTA ?? 5410, DOVE = 'prove/uscite/fluido'; mkdirSync(DOVE, { recursive: true })
const [W, H] = (E.MISURA ?? '2560x1440').split('x').map(Number), LIVELLO = E.LIVELLO ?? 'estrema', SU = E.SU ?? 'spento'
export const POSTI = ['saxner', 'bosco', 'paese', 'terrazza', 'stazione', 'seggiovia', 'festa', 'lago', 'ghiaccio', 'nevicata', 'notte', 'cadute', 'dialogo', 'veloce', 'valle']

// ───── quello che gira nella pagina
const NELLA_PAGINA = async () => {
  const s = __s.scena, S = __s.S, gl = s.r.getContext(), X = gl.getExtension('EXT_disjoint_timer_query_webgl2'), { cadi } = await import('/src/caduta.js'), { ghiaccio } = await import('/src/neve.js')
  const M = s.ap, dormi = (ms) => new Promise((f) => setTimeout(f, ms)), F = window.__giro = { via: false, q: [] }
  { // i tempi: ogni fotogramma ha la sua misura della scheda, che arriva qualche fotogramma dopo
    s.crono.via = s.crono.stop = () => {}; s.crono.leggi = () => 0
    const vero = s.disegna.bind(s), coda = []
    F.ferme = () => { while (coda.length) gl.deleteQuery(coda.shift()[0]) } // una misura che non torna più bloccava tutte quelle dopo
    s.disegna = (dt) => { const q = F.via && X && coda.length < 12 ? gl.createQuery() : null; if (q) gl.beginQuery(X.TIME_ELAPSED_EXT, q); const c0 = performance.now(); vero(dt); F.dis = performance.now() - c0; if (q) { gl.endQuery(X.TIME_ELAPSED_EXT); coda.push([q, F.q.length]) }
      while (coda.length && gl.getQueryParameter(coda[0][0], gl.QUERY_RESULT_AVAILABLE)) { const [a, i] = coda.shift(); if (F.q[i] && !gl.getParameter(X.GPU_DISJOINT_EXT)) F.q[i].g = gl.getQueryParameter(a, gl.QUERY_RESULT) / 1e6; gl.deleteQuery(a) }
      if (F.via) { const I = s.r.info; F.q.push({ d: F.dis, ch: I.render.calls, tr: I.render.triangles, pr: I.programs.length }) } }
  }
  const raf = window.requestAnimationFrame.bind(window); let prima = 0
  window.requestAnimationFrame = (f) => raf(f.name !== 'ciclo' ? f : (t) => { const n = F.q.length, a = performance.now(); f(t); const k = performance.now() - a; if (F.q.length > n) { const q = F.q.at(-1); q.c = k; q.t = prima ? t - prima : 0 } prima = t })
  const pilota = S.pilota, fermo = (d, t) => { d.v = 0; return { ...pilota(d, t), gambe: 0, busto: 0, angolazione: 0 } }, imp = (n) => M.impianti.find((i) => i.nome.startsWith(n)) ?? M.impianti[0]
  const guarda = (x, z, da = 14, a = 0) => { const px = x + Math.sin(a) * da, pz = z - Math.cos(a) * da; S.giro.vai(px, pz, Math.atan2(x - px, -(z - pz))) }
  const gira = (v = 0.12) => (dt) => { S.d.rotta += v * dt; S.d.v = 0 }, punto = {}
  const posti = {
    saxner: () => { S.giro.parti(imp('Saxner')); S.d.v = 8 },
    bosco: () => { S.giro.vai(-538, -500, 60 * Math.PI / 180); S.pilota = fermo; return gira(0.1) },
    paese: () => { const P = M.paese?.macchine?.posti?.[0]; const c = M.case.filter((q) => q.p).map((q) => q.p); const [x, z] = window.__paese ?? (P ? [P.x, P.z] : c[0]); S.giro.vai(x, z, 0); S.pilota = fermo; return gira() },
    terrazza: () => { const q = S.R.extra.festa.posti.find((o) => o.nome.startsWith('Kalcher')) ?? S.R.extra.festa.posti[1]; guarda(q.x, q.z, 13, 0.6); S.pilota = fermo; return gira(0.08) },
    stazione: () => { const i = imp('Saxner'); guarda(i.valle[0], i.valle[1], 19, Math.atan2(i.valle[0] - i.monte[0], -(i.valle[1] - i.monte[1])) + 0.5); S.pilota = fermo; S.giro.riposo = 1e9; return gira(0.08) },
    seggiovia: () => { S.giro.sali(imp('Saxner')); document.body.classList.add('seggiovia') },
    festa: () => { const q = S.R.extra.festa.posti.find((o) => o.nome.startsWith('Ratsch')) ?? S.R.extra.festa.posti[0]; guarda(q.x, q.z, 10, 2.4); S.pilota = fermo; return gira(0.08) },
    lago: () => { const [x, z] = M.paesaggio.centro, q = M.paesaggio.contorno.reduce((a, b) => (Math.hypot(b[0] - 545, b[1] - 540) < Math.hypot(a[0] - 545, a[1] - 540) ? b : a)), d = Math.hypot(x - q[0], z - q[1]); S.giro.vai(q[0] - (x - q[0]) / d * 5, q[1] - (z - q[1]) / d * 5, Math.atan2(x - q[0], -(z - q[1]))); S.pilota = fermo; return gira(0.05) },
    ghiaccio: () => { let v = 0, q = punto.g; if (!q) { const m = {}; for (const P of M.M.piste) for (const [a, b] of P.p) { M.piste.vicina(a, b, m); const g = m.margine > 3 ? ghiaccio(M, a, b, m.margine) : 0; if (g > v) { v = g; q = punto.g = [a - m.tx * 30, b - m.tz * 30, Math.atan2(m.tx, -m.tz)] } } } S.giro.vai(...(q ?? [-420, -330, 0])); S.d.v = 6 },
    nevicata: () => { M.cielo.meteo('nevicata', 0); M.nevicata.imposta({ posata: 0.6, addosso: 0.6, pista: 0.4, fuori: 0.6 }); S.giro.parti(imp('Rinner')); S.d.v = 8 },
    notte: () => { M.cielo.ora(20.5, 0); S.giro.parti(imp('Saxner')); S.d.v = 6 },
    cadute: () => { S.giro.parti(imp('Saxner')); S.d.v = 12; let t = 2; return (dt) => { if ((t -= dt) < 0 && !S.d.caduta && !S.giro.salita) { t = 5.5; S.d.v = Math.max(9, S.d.v); S.d.immune = 0; cadi(S.d, 'interno', 1, true) } } },
    dialogo: () => { const H = S.R.extra.vivi.H, g = H.storia.datori[0]; S.giro.vai(g.x + 3, g.z + 3, Math.atan2(-3, 3)); S.pilota = fermo; let t = 1; return (dt) => { S.d.v = 0; if (!H.dialogo && (t -= dt) < 0) { t = 3; H.comando('parla') } } },
    veloce: () => { S.giro.parti(imp('Rinner')); S.d.v = 18; return () => { if (!S.giro.salita && !S.d.caduta) { S.d.v = Math.max(S.d.v, 17); S.d.immune = 1 } } },
    valle: () => { const g = [...M.M.piste].sort((a, b) => b.p.length - a.p.length)[0], a = g.p[2], b = g.p[4]; S.giro.vai(a[0], a[1], Math.atan2(b[0] - a[0], -(b[1] - a[1]))); S.d.v = 9; return () => { if (!S.giro.salita && !S.d.caduta) { S.d.v = Math.max(S.d.v, 9); S.d.immune = 1 } } },
  }
  let ogni = null; { const passo = S.giro.passo.bind(S.giro); S.giro.passo = (m, dt) => { const r = passo(m, dt); ogni?.(dt); return r } }
  F.vai = async (n) => {
    S.R.extra.vivi.H.interrompi?.(); S.giro.salita = null; S.giro.riposo = 2; S.d.caduta = null; S.pilota = pilota; S.durata = 1e9; ogni = null; document.body.classList.remove('seggiovia'); if (M.cielo.nome !== 'sereno') { M.cielo.meteo('sereno', 0); M.nevicata.imposta({ posata: 0, addosso: 0, pista: 0, fuori: 0 }) } M.cielo.auto = false; if (Math.abs(M.cielo.h - 11) > 0.01) M.cielo.ora(11, 0)
    s.salta = true; ogni = posti[n]() ?? null; s.trAp?.azzera?.(); M.prepara(S.d.x, S.d.z); await M.pronto; s.salta = true; if (S.fase !== 'scia') S.fase = 'scia'
  }
  /** Tutto fermo in un posto: chi scia non si muove, la camera nemmeno. */
  F.fermo = async (n) => { await F.vai(n); const g = [S.d.x, S.d.z, S.d.rotta], sale = !!S.giro.salita; ogni = () => { if (!sale) { S.d.x = g[0]; S.d.z = g[1]; S.d.rotta = g[2] } S.d.v = 0 }; if (!sale) S.pilota = fermo; const t0 = performance.now(); while (performance.now() - t0 < 3500 || (!s.guardia.libera && performance.now() - t0 < 12000)) await dormi(100) }
  F.foto = async (n) => { await F.fermo(n); s.ritrae(); return s.r.domElement.toDataURL('image/jpeg', 0.92) }
  F.ombre = async (n) => {
    const R = s.r; await F.fermo(n); const passo = s.passo; s.passo = () => {}; await dormi(300); const out = []
    { const chi = new Map(), vero = R.renderBufferDirect; let c = 0, t = 0; R.renderBufferDirect = function (cam, sc, g, m, o, gr) { const a = R.info.render.triangles; vero.call(this, cam, sc, g, m, o, gr); if (sc !== null || cam !== M.sole.shadow.camera) return; let q = o; while (q.parent && q.parent !== M.scena) q = q.parent; const k = `${q.name || o.name || o.material.name || o.type}${o.isInstancedMesh ? ' (tante)' : ''}${o.frustumCulled ? '' : ' (senza misura)'} ${Object.keys(o.geometry.attributes).filter((x) => !/^(position|normal|uv|color)$/.test(x)).slice(0, 3)}`, v = chi.get(k) ?? [0, 0]; v[0] += R.info.render.triangles - a; v[1]++; chi.set(k, v); c++; t += R.info.render.triangles - a }; R.info.autoReset = false; R.info.reset(); s.ritrae(); R.renderBufferDirect = vero; out.push([c, t, [...chi].sort((a, b) => b[1][0] - a[1][0]).slice(0, 22)]) }
    s.passo = passo; return out
  }
  F.pesi = async (n, giri = 7) => {
    const { CARTE } = await import('/src/ombre-lontane.js'), { SPALLE } = await import('/src/alle-spalle.js'), { qualita } = await import('/src/qualita.js'), Q = qualita.ora, R = s.r, f = s.finitura; await F.fermo(n); const passo = s.passo; s.passo = () => {}; await dormi(300)
    const punto = new Uint8Array(4), una = async () => { if (!X) { const c = performance.now(); R.info.autoReset = false; R.info.reset(); s.ritrae(); const cpu = performance.now() - c; R.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, punto); return [performance.now() - c, cpu, R.info.render.triangles, R.info.render.calls] } // dove il browser non dice i tempi della scheda si aspetta che abbia finito
      const q = gl.createQuery(); gl.beginQuery(X.TIME_ELAPSED_EXT, q); const c = performance.now(); R.info.autoReset = false; R.info.reset(); s.ritrae(); const cpu = performance.now() - c; gl.endQuery(X.TIME_ELAPSED_EXT); gl.flush(); const t0 = performance.now(); while (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE) && performance.now() - t0 < 3000) await dormi(1); const g = gl.getParameter(X.GPU_DISJOINT_EXT) ? 0 : gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; gl.deleteQuery(q); return [g, cpu, R.info.render.triangles, R.info.render.calls] }
    const num = (k, v) => [() => { const p = Q[k]; Q[k] = v; return () => { Q[k] = p } }], B = M.boschi, nascondi = (L) => [() => { const v = L.filter((o) => o?.visible); for (const o of v) o.visible = false; return () => { for (const o of v) o.visible = true } }]
    const chi = { 'ombre vicine': [() => { const l = M.sole.shadow; l.autoUpdate = false; l.needsUpdate = false; return () => { l.autoUpdate = true } }], 'ombre di contatto': num('contatto', 0), 'angoli e tutto il resto': num('ao', 0), rimbalzo: num('rimbalzo', 0), riflessi: num('specchi', 0), bagliore: [() => { const a = [Q.bagliore, Q.raggi]; Q.bagliore = Q.raggi = 0; return () => { [Q.bagliore, Q.raggi] = a } }], raggi: num('raggi', 0), 'campioni 4→1': [() => { const c = f.campioni; f.campioni = 0; return () => { f.campioni = c } }, true], 'alta gamma': [...num('gamma', 0), true],
      'alberi vicini': nascondi([...(B?.modelli ?? []), ...(B?.ricchi ?? [])]), 'alberi medi': nascondi(B?.leggeri ?? []), 'alberi lontani': nascondi([...(B?.lontani?.values() ?? [])]), gente: nascondi([...(M.persone?.gruppi ?? []).map((o) => o.gruppo), ...(S.gente?.lista ?? []).map((o) => o.g)]), 'chi scia': nascondi([s.tu.gruppo]), cielo: nascondi([M.volta]), 'spalle: anche gli alberi dietro': [() => { SPALLE.spento = true; return () => { SPALLE.spento = false } }], 'neve: anche i conti per zero': [() => { const m = M.matNeve; m.defines = { ...m.defines, TUTTO: 1 }; m.needsUpdate = true; return () => { delete m.defines.TUTTO; m.needsUpdate = true } }, true], 'neve per terra': nascondi([M.gruppoNeve]), 'metà dei punti': [() => { const k = s.scala; s.scala = k * Math.SQRT1_2; s.dimensiona(); return () => { s.scala = k; s.dimensiona() } }, true], 'un quarto dei punti': [() => { const k = s.scala; s.scala = k / 2; s.dimensiona(); return () => { s.scala = k; s.dimensiona() } }, true] }
    // le correzioni alle passate e alle carte delle ombre, spente una per una: quanto si risparmia ad averle
    { const K = 'float K(float z){ return uintBitsToFloat(floatBitsToUint(z)^uZero); }\n', H = '52.9829189', A = '.06711056', B = '.00583715', modi = { 0: null,
        A: 'float c_(vec2 p){ p=vec2(K(p.x),K(p.y)); float s=K(K(p.x*'+A+')+K(p.y*'+B+')); s=K(fract(s)); return fract(K(s*'+H+')); }', B: 'float c_(vec2 p){ p=vec2(K(p.x),K(p.y)); float s=K(K(p.x*'+A+')+p.y*'+B+'); s=K(fract(s)); return fract(K(s*'+H+')); }', C: 'float c_(vec2 p){ p=vec2(K(p.x),K(p.y)); float s=K(p.x*'+A+'+K(p.y*'+B+')); s=K(fract(s)); return fract(K(s*'+H+')); }' }
      for (const [n, c] of Object.entries(modi)) { const nuovi = ['mFine', 'mGiu'].map((k) => { const m = f[k], q = m.clone(); q.uniforms = { ...m.uniforms, uZero: { value: 0 } }; q.toneMapped = m.toneMapped; q.userData.insieme = [0, 0]; q.fragmentShader = m.fragmentShader.replace('any(isnan(c)) || any(isinf(c))', 'any(greaterThanEqual(floatBitsToUint(c)&0x7fffffffu,uvec3(0x7f800000u)))'); if (c && k === 'mFine') q.defines = { MIO: '1\nuniform highp uint uZero;\n' + K + c, 'caso_(p)': 'c_(p)' }; return [k, m, q] })
        chi['mio bit ' + n] = [() => { for (const [k, , q] of nuovi) f[k] = q; return () => { for (const [k, m] of nuovi) f[k] = m } }] } }
    chi['mio profondità'] = [() => { CARTE.colore = true; M.sole.shadow.map.dispose(); return () => { CARTE.colore = false; M.sole.shadow.map.dispose() } }, true]
    if (window.__soloPesi?.includes('doppia')) for (const k of Object.keys(f)) if (/^m[A-Z]/.test(k) && f[k]?.isMaterial) chi[`doppia ${k}`] = [() => { const fai = f.fai; f.fai = function (m, d) { fai.call(this, m, d); if (m === this[k]) for (let i = 0; i < 4; i++) fai.call(this, m, d) }; return () => { delete f.fai } }] // ogni passata cinque volte invece di una: il peso è un quarto della differenza
    if (window.__soloPesi?.includes('fine')) { // l'ultima passata a pezzi: ognuno disegnato quattro volte in più, sulla tela o su un'immagine a parte
      const m0 = f.mFine, frag = m0.fragmentShader, varia = (testo) => { const m = m0.clone(); m.uniforms = m0.uniforms; m.fragmentShader = testo; m.toneMapped = true; m.userData.insieme = [0, 0]; return m }
      const rt = f.quadroProva ??= Object.assign(f.bersaglio(f.w, f.h), { isXRRenderTarget: true }); rt.texture.colorSpace = 'srgb'; rt.texture.internalFormat = 'RGBA8'; const niente = varia(frag.replace(/void main\(\)\{[\s\S]*$/, 'void main(){ gl_FragColor=vec4(v,0.,1.); }')), corpo = (s) => varia(frag.replace(/void main\(\)\{[\s\S]*$/, `void main(){ ${s} }`))
      const p = (m, d) => [() => { const fai = f.fai; f.fai = function (q, dd) { fai.call(this, q, dd); if (q === m0) { for (let i = 0; i < 4; i++) fai.call(this, m, d); if (d === null) fai.call(this, q, dd) } }; return () => { delete f.fai } }]
      const S = '\n#include <colorspace_fragment>\n', C = '\n#include <tonemapping_fragment>\n', foto = 'gl_FragColor=vec4(sano(texture2D(tFoto,v).rgb,60.),1.);', finta = 'gl_FragColor=vec4(vec3(v,.3)*1.5,1.);'
      Object.assign(chi, { 'fine: niente, tela (+1 vera)': p(niente, null), 'fine: vera': p(m0, rt), 'fine: solo foto': p(corpo(foto), rt), 'fine: foto, curva e schermo': p(corpo(foto + C + S), rt), 'fine: curva e schermo': p(corpo(finta + C + S), rt), 'fine: schermo': p(corpo(finta + S), rt), 'fine: senza bagliore e raggi': p(varia(frag.replace(/vec3 b=texture2D\(tBagliore.*/, 'vec3 b=vec3(0.),g=b;')), rt) })
    }
    { // il resto della scena, famiglia per famiglia: le più numerose in triangoli e disegni
      const noti = new Set([M.gruppoNeve, M.volta, s.tu.gruppo]), F2 = new Map(), vero = R.renderBufferDirect; R.renderBufferDirect = function (cam, sc, g, m, o, gr) { const a = R.info.render.triangles; vero.call(this, cam, sc, g, m, o, gr); if (cam.isOrthographicCamera || sc !== M.scena) return; let q = o; while (q.parent && q.parent !== M.scena) q = q.parent; if (noti.has(q)) return; const k = `· ${q.name || o.name || m.name || m.type}${m.transparent ? ' (trasparente)' : ''} ${Object.keys(o.geometry.attributes).filter((x) => !/^(position|normal|uv|color)$/.test(x)).slice(0, 2)}`, v = F2.get(k) ?? { o: new Set(), t: 0, c: 0 }; v.o.add(q); v.t += R.info.render.triangles - a; v.c++; F2.set(k, v) }; await una(); R.renderBufferDirect = vero
      for (const [k, v] of [...F2].sort((a, b) => b[1].t + b[1].c * 4000 - a[1].t - a[1].c * 4000).slice(0, 14)) chi[k] = nascondi([...v.o])
    }
    const out = {}, solo = window.__soloPesi, CONFRONTA = solo?.some((q) => q.startsWith('mio')) ? Object.keys(chi).filter((k) => k.startsWith('mio') && solo.some((q) => k.startsWith(q))) : [Object.keys(chi).find((k) => k.startsWith(solo?.[0] ?? 'neve: anche'))].filter(Boolean); for (let i = 0; i < 4; i++) await una(); if (solo) for (const k in chi) if (!solo.some((q) => k.startsWith(q))) delete chi[k]
    { // l'immagine coi conti saltati e con tutti i conti: quanti punti cambiano? (e quanti ne cambiano fra due foto uguali)
      const T = R.domElement, W = T.width, H = T.height, prendi = async () => { await una(); s.ritrae(); const v = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, v); return v }, diversi = (a, b) => { let n = 0, max = 0, n3 = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); if (d) { n++; if (d > 3) n3++; if (d > max) max = d } } return { canali: n, oltre3: n3, max, su: a.length } }
      F.uguali = {}; for (const k of CONFRONTA) { const a = await prendi(), b = await prendi(), torna = chi[k][0](); await una(); await una(); const c = await prendi(); torna(); await una(); await una(); F.uguali['due volte lo stesso'] = diversi(a, b); F.uguali[k] = diversi(b, c) } }
    for (const [k, [spegni, rifa]] of Object.entries(chi)) { const a = [], b = []; if (rifa) { for (let i = 0; i < giri; i++) a.push(await una()); const torna = spegni(); await una(); await una(); for (let i = 0; i < giri; i++) b.push(await una()); torna(); await una(); await una() } else for (let i = 0; i < giri; i++) { a.push(await una()); const torna = spegni(); b.push(await una()); torna() }
      const m = (L, j) => L.map((q) => q[j]).filter((v) => v > 0).sort((x, y) => x - y)[L.length >> 1] ?? 0; out[k] = [m(a, 0), m(b, 0), m(a, 1) - m(b, 1), m(a, 2) - m(b, 2), m(a, 3) - m(b, 3)] }
    s.passo = passo; return out
  }
  F.regola = (l, su) => { s.bloccaQualita = true; s.scegli(l); if (s.ingrandisce !== su) s.ingrandimento(su) }
  F.dati = () => { const T = s.r.domElement, i = s.r.info; return { gpu: s.macchina.gpu, cronometro: !!X, tela: [T.width, T.height], disegna: s.nitida.foto ? [s.nitida.w, s.nitida.h] : [T.width, T.height], dpr: devicePixelRatio, finestra: [innerWidth, innerHeight], geometrie: i.memory.geometries, immagini: i.memory.textures, js: Math.round((performance.memory?.usedJSHeapSize ?? 0) / 1e6), campioni: s.finitura.campioni, tela4: gl.getContextAttributes().antialias } }
  F.conta = async (secondi) => { F.q = []; F.ferme?.(); prima = 0; F.via = true; await dormi(secondi * 1000); F.via = false; await dormi(300); return F.q }
}
// ───── fuori dalla pagina
const pct = (v, q) => { const a = [...v].sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(a.length * q))] ?? 0 }, media = (v) => v.reduce((a, b) => a + b, 0) / (v.length || 1)
function conti(q) {
  q = q.slice(2).filter((o) => o.t > 0); const t = q.map((o) => o.t), g = q.map((o) => o.g).filter((v) => v > 0), peggiori = [...t].sort((a, b) => b - a).slice(0, Math.max(1, Math.round(t.length / 100)))
  return { quadri: q.length, fps: 1000 / media(t), peggio1: 1000 / media(peggiori), max: Math.max(...t), lunghi: t.filter((v) => v > 34).length, cpu: pct(q.map((o) => o.c), 0.5), cpu99: pct(q.map((o) => o.c), 0.99), gpu: pct(g, 0.5), gpu99: pct(g, 0.99), chiamate: pct(q.map((o) => o.ch), 0.5), triangoli: pct(q.map((o) => o.tr), 0.5), programmi: q.at(-1)?.pr }
}
const aggancia = async () => { const b = await puppeteer.connect({ browserURL: `http://127.0.0.1:${SPIA}`, defaultViewport: null, protocolTimeout: 1200000 }), p = (await b.pages()).find((q) => q.url().includes(`:${PORTA}`)); return [b, p] }
export async function pronta(p) {
  await p.evaluateOnNewDocument(() => localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', voce: false, qualita: 'estrema', opz: { upscaling: 'spento' } })))
  if (E.TELA === 'liscia') await p.evaluateOnNewDocument(() => { const f = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { return f.call(this, t, o && t === 'webgl2' ? { ...o, antialias: false } : o) } }) // la tela senza i suoi campioni: la scena ha già quelli di finitura.js
  await p.goto(`http://127.0.0.1:${PORTA}/`, { timeout: 120000 }); await p.waitForFunction('window.__s?.scena?.mondo && document.body.dataset.vivo', { timeout: 240000 })
  await p.evaluate(() => { __s.scena.r.debug.checkShaderErrors = false }) // come nel gioco pubblicato: in sviluppo three.js si ferma ad aspettare il compilatore a ogni programma nuovo, e gli scatti misurati sarebbero finti
  await p.evaluate(() => { __s.scena.bloccaQualita = true; document.getElementById('giretto').click() }); await p.waitForFunction('__s.S?.fase === "scia" && !document.body.classList.contains("sipario") && __s.S.gente?.pronti', { timeout: 280000 }); await p.evaluate(NELLA_PAGINA)
}
if (che === 'apri') {
  const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: false, defaultViewport: null, protocolTimeout: 1200000, args: [`--remote-debugging-port=${SPIA}`, '--start-fullscreen', '--ignore-gpu-blocklist', '--force_high_performance_gpu', ...(E.ANGOLO ? [`--use-angle=${E.ANGOLO}`] : []), '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] })
  const p = (await b.pages())[0]; p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('·', m.text().slice(0, 500)) })
  const cd = await p.createCDPSession(); await cd.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false })
  const t = Date.now(); await pronta(p); console.log('pronta in', ((Date.now() - t) / 1000).toFixed(0), 's', JSON.stringify(await p.evaluate(() => __giro.dati()))); await new Promise((r) => b.on('disconnected', r)); process.exit(0)
} else if (che === 'tabella') {
  const leggi = (n) => { try { return JSON.parse(readFileSync(`${DOVE}/${n}.json`, 'utf8')) } catch { return null } }, A = leggi(nome), B = terzo && leggi(terzo), n = (v, k = 1) => v.toFixed(k).replace('.', ',')
  console.log(`| Posto | fps | 1% peggiore | processore ms | scheda ms | chiamate | triangoli | memoria |\n|---|---|---|---|---|---|---|---|`)
  for (const k in A.posti) { const a = A.posti[k], c = B?.posti[k], f = (g) => (c ? `${g(a)} → ${g(c)}` : g(a)); console.log(`| ${k} | ${f((o) => n(o.fps))} | ${f((o) => n(o.peggio1))} | ${f((o) => n(o.cpu))} | ${f((o) => n(o.gpu))} | ${f((o) => String(o.chiamate))} | ${f((o) => n(o.triangoli / 1e6) + ' M')} | ${f((o) => o.js + ' MB')} |`) }
} else {
  const [b, p] = await aggancia()
  if (che === 'chiudi') { await b.close(); process.exit(0) }
  if (che === 'ricarica') { const t = Date.now(); await pronta(p); console.log('pronta in', ((Date.now() - t) / 1000).toFixed(0), 's') }
  const cd = await p.createCDPSession(); await p.bringToFront(); await cd.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false }); await new Promise((r) => setTimeout(r, 400)); await p.evaluate((l, su) => __giro.regola(l, su), LIVELLO, SU); await p.evaluate(async (tutto) => { const m = __s.scena.ap.matNeve, { SPALLE } = await import('/src/alle-spalle.js'); SPALLE.spento = tutto; if (!!m.defines?.TUTTO !== tutto) { m.defines = { ...m.defines }; if (tutto) m.defines.TUTTO = 1; else delete m.defines.TUTTO; m.needsUpdate = true } }, !!E.SPRECHI)
  const scelti = E.POSTI?.split(',') ?? POSTI
  if (che === 'giro' || che === 'ricarica') {
    const dati = await p.evaluate(() => __giro.dati()), out = { dati, livello: LIVELLO, su: SU, posti: {} }; console.log(JSON.stringify(dati)); const nomeFile = `${DOVE}/${nome}-${W}x${H}.json`
    for (const n of scelti) { await p.evaluate((q) => __giro.vai(q), n); await new Promise((r) => setTimeout(r, +(E.ATTESA ?? 5) * 1000)); const c = conti(await p.evaluate((t) => __giro.conta(t), +(terzo ?? 10))); c.js = (await p.evaluate(() => __giro.dati())).js; out.posti[n] = c; writeFileSync(nomeFile, JSON.stringify(out, null, 1))
      console.log(`${n.padEnd(10)} fps ${c.fps.toFixed(1).padStart(5)} · 1% ${c.peggio1.toFixed(1).padStart(5)} · max ${c.max.toFixed(0).padStart(4)} ms · cpu ${c.cpu.toFixed(1).padStart(5)} (${c.cpu99.toFixed(0)}) · scheda ${c.gpu.toFixed(1).padStart(6)} (${c.gpu99.toFixed(0)}) · ${c.chiamate} ch · ${(c.triangoli / 1e6).toFixed(2)} M · ${c.js} MB`) }
  }
  if (che === 'foto') for (const n of scelti) { const u = await p.evaluate((q) => __giro.foto(q), n); writeFileSync(`${DOVE}/${nome}-${n}.jpg`, Buffer.from(u.split(',')[1], 'base64')); console.log('foto', n) }
  if (che === 'conti') for (const n of scelti) { // dove lavora il processore: le funzioni che pesano di più, in ms per fotogramma
    await p.evaluate((q) => __giro.vai(q), n); await new Promise((r) => setTimeout(r, 6000)); await cd.send('Profiler.enable'); await cd.send('Profiler.setSamplingInterval', { interval: 500 }); await cd.send('Profiler.start'); const q = await p.evaluate((t) => __giro.conta(t), 10), { profile: P } = await cd.send('Profiler.stop')
    const N = new Map(P.nodes.map((o) => [o.id, o])), F = new Map(), T = new Map(), su = new Map(); for (const o of P.nodes) for (const f of o.children ?? []) su.set(f, o.id); const nome = (o) => `${o.callFrame.functionName || '(senza nome)'} ${o.callFrame.url.split('/').pop().split('?')[0]}:${o.callFrame.lineNumber + 1}`
    P.samples.forEach((id, i) => { const ms = P.timeDeltas[i] / 1000, a = nome(N.get(id)); F.set(a, (F.get(a) ?? 0) + ms); const visti = new Set(); for (let k = id; k; k = su.get(k)) { const b = nome(N.get(k)); if (!visti.has(b)) { visti.add(b); T.set(b, (T.get(b) ?? 0) + ms) } } })
    const cima = (M, quanti) => [...M].filter(([k]) => !/^\((idle|program|root)/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, quanti).map(([k, v]) => `■   ${(v / q.length).toFixed(2).padStart(6)}  ${k}`).join('\n')
    console.log(`■ ${n}: ${q.length} fotogrammi\n■  da sole:\n${cima(F, 22)}\n■  con quello che chiamano:\n${cima(T, 34)}`) }
  if (che === 'ombre') for (const n of scelti) for (const [c, t, L] of await p.evaluate((q) => __giro.ombre(q), n)) console.log(`■ ${n} : ${c} disegni, ${(t / 1e6).toFixed(2)} M\n` + L.map(([k, [a, b]]) => `■   ${(a / 1e3).toFixed(0).padStart(6)} mila ${String(b).padStart(4)} ch  ${k}`).join('\n'))
  if (che === 'pesi') { const T = {}; for (const n of scelti) { await p.evaluate((l) => { window.__soloPesi = l }, E.SOLO?.split(',') ?? null); const o = T[n] = await p.evaluate((q) => __giro.pesi(q), n); console.log('uguali?', n, JSON.stringify(await p.evaluate(() => __giro.uguali))); console.log(`\n■ ${n} (${Object.values(o)[0][0].toFixed(1)} ms)`); for (const [k, [a, c, cpu, tr, ch]] of Object.entries(o).sort((x, y) => (y[1][0] - y[1][1]) - (x[1][0] - x[1][1]))) console.log(`  ${k.padEnd(24)} scheda ${(a - c).toFixed(1).padStart(6)} ms · processore ${cpu.toFixed(1).padStart(5)} ms · ${(tr / 1e6).toFixed(2)} M · ${ch} ch`) } writeFileSync(`${DOVE}/${nome}-pesi-${W}x${H}.json`, JSON.stringify(T, null, 1)) }
  b.disconnect(); process.exit(0)
}
