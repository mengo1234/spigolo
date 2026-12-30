// Dentro la pagina, dopo giro-fluido.mjs: ferma la scena in un posto, dice quanto costa ogni parte del fotogramma sulla scheda
// e confronta una leva per volta, con e senza, a fotogrammi alternati. Lo chiama prove/fluido45.mjs.
import { bordiRGB } from '/src/bordi-rgb.js'
const dormi = (ms) => new Promise((f) => setTimeout(f, ms)), meta = (v) => [...v].sort((a, b) => a - b)
const s = () => __s.scena, gl = () => s().r.getContext()
let X = null, fermata = null

/** Nel posto, col mondo che ha finito di arrivare: triangoli stabili e nessun programma in coda. Poi il tempo del gioco non va più avanti. */
export async function congela(n, massimo = 30000) {
  scongela(); await __giro.fermo(n); X ??= gl().getExtension('EXT_disjoint_timer_query_webgl2')
  const S = s(), t0 = performance.now(); let era = 0, quieti = 0
  while (performance.now() - t0 < massimo && quieti < 4) { await dormi(1500); const t = S.r.info.render.triangles; quieti = S.guardia.libera && Math.abs(t - era) < 3e4 ? quieti + 1 : 0; era = t }
  const { passo, disegna } = S, auto = S.r.info.autoReset; S.passo = () => {}; await dormi(200); S.disegna = () => {}; await dormi(100)
  fermata = () => { S.passo = passo; S.disegna = disegna; S.r.info.autoReset = auto }
  for (let k = 0; k < 4; k++) await quadro()
  const attese = globalThis.__attese45?.splice(0) // quanto la scheda ha tenuto fermi tutti (di solito programmi in cottura), in ms
  return { secondi: Math.round((performance.now() - t0) / 1000), quieti, triangoli: era, attese, inFila: S.guardia.fila.length + S.guardia.corso.length }
}
/** Il quadro di partenza: la mediana di sette, in ms di scheda. */
export async function polso() { const L = []; for (let i = 0; i < 7; i++) L.push((await quadro()).gpu); return +meta(L)[3].toFixed(1) }
export function scongela() { fermata?.(); fermata = null }

const aspetta = async (q) => { const G = gl(), t = performance.now(); while (!G.getQueryParameter(q, G.QUERY_RESULT_AVAILABLE)) { if (G.isContextLost()) throw Error('scheda persa'); if (performance.now() - t > 90000) throw Error('cronometro fermo'); await dormi(1) } if (performance.now() - t > 1000) (globalThis.__attese45 ??= []).push(Math.round(performance.now() - t)); const v = G.getParameter(X.GPU_DISJOINT_EXT) ? 0 : G.getQueryParameter(q, G.QUERY_RESULT) / 1e6; G.deleteQuery(q); return v }
/** `ritrae` da sola ha la guardia spenta (la accende `disegna`, src/scena.js): un programma non pronto si cuoceva a metà disegno e fermava tutto, anche un minuto e mezzo. Qui la guardia lavora come in partita. */
const guardata = (f) => { const S = s(), A = S.guardia; A.ora = S.modo === 'libero' ? S.scenaAp : S.s; A.viva = A.accesa = true; try { return f() } finally { A.viva = false } }, avanti = () => { const A = s().guardia; A.finisci(1); A.passo(1) }
export const ritrai = () => { guardata(() => s().ritrae()); avanti() }
export async function quadro() {
  const S = s(), G = gl(), I = S.r.info, q = G.createQuery(); I.autoReset = false; I.reset(); G.beginQuery(X.TIME_ELAPSED_EXT, q); const t = performance.now(); guardata(() => S.ritrae()); const cpu = performance.now() - t; G.endQuery(X.TIME_ELAPSED_EXT); avanti(); G.flush()
  const gpu = await aspetta(q); (globalThis.__ms45 ??= []).push([gpu, cpu]) // li legge scheda-spia.mjs, accanto alla memoria
  return { gpu, cpu, tr: I.render.triangles, ch: I.render.calls }
}

/** Il fotogramma a fette: a ogni cambio di famiglia si chiude un cronometro e se ne apre un altro. Le fette costano un filo in più dell'intero, ma dicono dove vanno i millisecondi. */
export async function fette(quanti = 8, perOggetto = false, soloVertici = false) {
  const S = s(), R = S.r, G = gl(), F = S.finitura, M = S.ap, T = new Map(), peso = new Map(); let ora = null, coda = []
  const via = (k) => { if (ora?.k === k) return; if (ora) { G.endQuery(X.TIME_ELAPSED_EXT); ora.tr = R.info.render.triangles - ora.tr; ora.ch = R.info.render.calls - ora.ch; coda.push(ora) } ora = null; if (k) { ora = { k, q: G.createQuery(), tr: R.info.render.triangles, ch: R.info.render.calls }; G.beginQuery(X.TIME_ELAPSED_EXT, ora.q) } }
  const B = M.boschi, vicini = new Set([...(B?.modelli ?? []), ...(B?.ricchi ?? [])]), medi = new Set(B?.leggeri ?? []), lontani = new Set([...(B?.lontani?.values() ?? [])]), gente = new Set((M.persone?.gruppi ?? []).map((g) => g.gruppo))
  const chi = (o, m) => { if (vicini.has(o)) return 'alberi vicini'; if (medi.has(o)) return 'alberi medi'; if (lontani.has(o)) return 'alberi lontani'; if (o === M.volta) return 'cielo'; let q = o, su = null, dentro = null; while (q && q !== M.scena) { if (q === M.gruppoNeve) return 'neve'; if (q === S.tu.gruppo) return 'chi scia'; if (gente.has(q)) dentro = 'gente'; su = q; q = q.parent } if (dentro || o.isSkinnedMesh) return 'gente'; return (m.transparent ? 'trasp. ' : '') + (su?.name || o.name || m.name || m.type) }
  // per oggetto: la strada dei nomi fino alla scena, il materiale, quanti punti ha la forma
  const strada = new WeakMap(), chiE = (o, m) => { let k = strada.get(o); if (!k) { const L = []; let q = o; while (q && q !== M.scena && L.length < 5) { const u = Object.keys(q.userData).filter((x) => typeof q.userData[x] !== 'function').slice(0, 3).join('+'); L.push((q.name || q.type) + (u ? `{${u}}` : '')); q = q.parent } strada.set(o, k = L.reverse().join('/') + `#${o.geometry?.attributes.position?.count}`) } return `${chi(o, m)} ‹${k} ${m.name || m.type}${o.isInstancedMesh ? ' ist' : ''}›` }
  let mosse = new Map(); const mani = []; // quanto ci mette il processore a dare gli ordini, famiglia per famiglia
  const disegna = R.renderBufferDirect, fai = F.fai, risolvi = G.blitFramebuffer
  const nomi = new Map(Object.entries(F).filter(([k, v]) => /^m[A-Z]/.test(k) && v?.isMaterial).map(([k, v]) => [v, k]))
  R.renderBufferDirect = function (c, sc, g, m, o, gr) { if (!dentroPassata) via(c.isOrthographicCamera ? `ombra${c.right > 200 ? ' lontana' : ''} · ${(globalThis.__chi45 ?? (perOggetto ? chiE : chi))(o, [o.material ?? m].flat()[0])}` : (globalThis.__chi45 ?? (perOggetto ? chiE : chi))(o, m)); if (!soloVertici || dentroPassata) { const t = performance.now(), v = disegna.call(this, c, sc, g, m, o, gr), k = dentroPassata ? 'passate' : ora.k; mosse.set(k, (mosse.get(k) ?? 0) + performance.now() - t); return v } G.enable(G.SCISSOR_TEST); G.scissor(0, 0, 1, 1); try { disegna.call(this, c, sc, g, m, o, gr) } finally { G.disable(G.SCISSOR_TEST) } } // un punto solo: resta il costo dei vertici
  let dentroPassata = false; F.fai = function (m, d) { via('passata ' + (nomi.get(m) ?? '?')); dentroPassata = true; try { return fai.call(this, m, d) } finally { dentroPassata = false } }
  G.blitFramebuffer = function (...a) { via('unione dei campioni'); return risolvi.apply(G, a) }
  try { for (let i = 0; i < quanti; i++) { coda = []; mosse = new Map(); mani.push(mosse); R.info.autoReset = false; R.info.reset(); via('inizio'); guardata(() => S.ritrae()); via(null); G.flush(); const U = {}
    for (const c of coda) { const v = await aspetta(c.q); U[c.k] = (U[c.k] ?? 0) + v; if (i === quanti - 1) { const p = peso.get(c.k) ?? [0, 0]; p[0] += c.tr; p[1] += c.ch; peso.set(c.k, p) } } for (const k in U) { const L = T.get(k) ?? []; T.set(k, L); L.push(U[k]) } } }
  finally { R.renderBufferDirect = disegna; F.fai = fai; delete G.blitFramebuffer }
  { const K = new Set(mani.flatMap((q) => [...q.keys()])); globalThis.__mani45 = [...K].map((k) => [k, +meta(mani.map((q) => q.get(k) ?? 0))[mani.length >> 1].toFixed(2), ...(peso.get(k) ?? [])]).sort((a, b) => b[1] - a[1]).filter((q) => q[1] > .1) }
  return [...T].map(([k, L]) => [k, +(meta(L)[L.length >> 1]).toFixed(2), ...(peso.get(k) ?? [])]).sort((a, b) => b[1] - a[1]).filter((q) => q[1] > 0.05)
}

/** Le leve: ognuna si accende e torna indietro. Le prime tre servono da metro. */
export async function leve() {
  const S = s(), M = S.ap, B = M.boschi, F = S.finitura, { qualita } = await import('/src/qualita.js'), Q = qualita.ora
  const num = (k, v) => () => { const p = Q[k]; Q[k] = v; return () => { Q[k] = p } }, nascondi = (L) => () => { const v = L().filter((o) => o?.visible); for (const o of v) o.visible = false; return () => { for (const o of v) o.visible = true } }
  return {
    niente: () => () => {},
    bordi: () => { bordiRGB(S.r, true); return () => bordiRGB(S.r, false) },
    'senza ombra vicina': () => { const l = M.sole.shadow; l.autoUpdate = l.needsUpdate = false; return () => { l.autoUpdate = true } },
    'senza angoli': num('ao', 0), 'senza rimbalzo': num('rimbalzo', 0), 'senza riflessi': num('specchi', 0), 'senza bagliore': () => { const a = [Q.bagliore, Q.raggi]; Q.bagliore = Q.raggi = 0; return () => { [Q.bagliore, Q.raggi] = a } },
    'senza alberi vicini': nascondi(() => [...(B?.modelli ?? []), ...(B?.ricchi ?? [])]), 'senza alberi medi': nascondi(() => B?.leggeri ?? []), 'senza alberi lontani': nascondi(() => [...(B?.lontani?.values() ?? [])]),
    'senza gente': nascondi(() => [...(M.persone?.gruppi ?? []).map((o) => o.gruppo), ...(__s.S.gente?.lista ?? []).map((o) => o.g)]), 'senza neve': nascondi(() => [M.gruppoNeve]), 'senza cielo': nascondi(() => [M.volta]),
    'un campione': () => { const c = F.campioni; F.campioni = 0; return () => { F.campioni = c } }, ...(globalThis.__leveNuove?.(S) ?? {}),
  }
}
/** Tanti fotogrammi di fila così com'è: la scheda regge? Torna processore e scheda di mezzo. */
export async function resiste(n = 60) { const L = []; for (let i = 0; i < n; i++) L.push(await quadro()); const q = (k) => +meta(L.map((o) => o[k]).filter(Boolean))[L.length >> 1]?.toFixed(2); return { n, scheda: q('gpu'), processore: q('cpu'), persa: gl().isContextLost() } }
/** Coppie alternate: metà delle volte prima con, metà prima senza. Delta = con la leva meno senza. */
export async function coppie(nome, n = 12) {
  const leva = (await leve())[nome]; if (!leva) throw Error('leva ' + nome); const con = async () => { const torna = leva(); try { if (pesanti.has(nome)) { await quadro() } return await quadro() } finally { torna(); if (pesanti.has(nome)) await quadro() } }, L = []
  await con(); await quadro(); for (let i = 0; i < n; i++) { let a, b; if (i & 1) { b = await con(); a = await quadro() } else { a = await quadro(); b = await con() } if (a.gpu && b.gpu) L.push([a, b]) }
  const q = (k) => { const d = meta(L.map(([a, b]) => b[k] - a[k])); return [d[d.length >> 1], d[d.length >> 2], d[(d.length * 3) >> 2]].map((v) => +v.toFixed(2)) }, base = (k, j) => +meta(L.map((c) => c[j][k]))[L.length >> 1].toFixed(2)
  return { n: L.length, gpu: [base('gpu', 0), base('gpu', 1)], scarto: q('gpu'), cpu: q('cpu'), tr: L.at(-1)?.map((o) => o.tr), ch: L.at(-1)?.map((o) => o.ch), errore: gl().getError() }
}
const pesanti = new Set(['un campione'])

/** Stesso istante: senza, con, senza. Quanti punti cambiano con la leva e quanti rifacendo la stessa foto. */
export async function foto(nome) {
  const S = s(), G = gl(), R = S.r, W = R.domElement.width, H = R.domElement.height, leva = (await leve())[nome], ora = performance.now(), conta = S.conta; performance.now = () => ora; R.info.autoReset = false
  const scatta = () => { S.conta = conta; ritrai(); S.conta = conta; ritrai(); const v = new Uint8Array(W * H * 4); G.bindFramebuffer(G.FRAMEBUFFER, null); G.readPixels(0, 0, W, H, G.RGBA, G.UNSIGNED_BYTE, v); return v }, url = () => R.domElement.toDataURL('image/png')
  const diversi = (a, b) => { let n = 0, n3 = 0, max = 0, somma = 0; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (d) { n++; somma += d; if (d > 3) n3++; if (d > max) max = d } } return { punti: n, oltre3: n3, max, medio: +(somma / (a.length / 4)).toFixed(5) } }
  try { ritrai(); ritrai(); const a = scatta(), ua = url(), torna = leva(); let b, ub; try { b = scatta(); ub = url() } finally { torna() } const c = scatta(); return { su: W * H, con: diversi(a, b), rumore: diversi(a, c), foto: [ua, ub] } } finally { delete performance.now }
}

/** Quanti oggetti visita three.js per rifare le matrici, quanti sono in rami invisibili, quali rami pesano, e quanto tempo costa il giro. */
export function oggetti() {
  const S = s(), R = S.scenaAp; let tutti = 0, visti = 0; R.traverse(() => tutti++); R.traverseVisible(() => visti++)
  const nome = (o) => { const L = []; for (let q = o; q && q !== R && L.length < 5; q = q.parent) L.unshift((q.name || q.type) + '{' + Object.keys(q.userData).slice(0, 3).join('+') + '}'); return L.join('/') }
  const spenti = [], fermi = []; const giu = (o) => { for (const f of o.children) { let n = 0; if (!f.visible) { f.traverse(() => n++); if (n > 20) spenti.push([n, nome(f)]) } else { if (o === R) { f.traverseVisible(() => n++); if (n > 20) fermi.push([n, nome(f)]) } giu(f) } } }; giu(R)
  const T = []; for (let i = 0; i < 41; i++) { const a = performance.now(); R.updateMatrixWorld(); T.push(performance.now() - a) }
  const gruppi = (L) => { const m = new Map(); for (const [n, k] of L) { const q = m.get(k) ?? [0, 0]; q[0] += n; q[1]++; m.set(k, q) } return [...m].sort((a, b) => b[1][0] - a[1][0]).slice(0, 12).map(([k, [n, c]]) => `${n} (${c}) ${k}`) }
  return { tutti, visti, ms: +T.sort((a, b) => a - b)[20].toFixed(2), spenti: gruppi(spenti), visibili: gruppi(fermi) }
}

/** Un istante del gioco in moto: si blocca dove si trova, senza rimettere niente a posto. */
export async function istante() {
  scongela(); const S = s(); X ??= gl().getExtension('EXT_disjoint_timer_query_webgl2'); const { passo, disegna } = S, auto = S.r.info.autoReset; S.passo = () => {}; S.disegna = () => {}
  fermata = () => { S.passo = passo; S.disegna = disegna; S.r.info.autoReset = auto }; await dormi(60); return { v: +(__s.S.d.v ?? 0).toFixed(1), x: Math.round(__s.S.d.x), z: Math.round(__s.S.d.z) }
}
/** Tutti i vuoti fra un fotogramma e l'altro da qui in avanti, in ms. */
export function vuoti(accendi) {
  if (accendi) { const L = globalThis.__vuoti45 = []; let t = performance.now(); const k = () => { if (globalThis.__vuoti45 !== L) return; const o = performance.now(); if (o - t > 250) L.push([Math.round(t - L.da), Math.round(o - t), s().guardia.fila.length + s().guardia.corso.length]); L.n = (L.n ?? 0) + 1; t = o; requestAnimationFrame(k) }; L.da = t; requestAnimationFrame(k); return }
  const L = globalThis.__vuoti45; globalThis.__vuoti45 = null; return { quadri: L.n, secondi: Math.round((performance.now() - L.da) / 1000), vuoti: L.slice() }
}

/** Una leva lasciata com'è per molti fotogrammi di fila: accesa, spenta, accesa… Cambiarla a ogni fotogramma fa pagare il cambio al processore, e in partita non cambia mai. I primi di ogni blocco si buttano. */
export async function blocchi(nome, giri = 6, lungo = 26, via = 8, tetto = 90000) {
  const leva = (await leve())[nome], G = gl(), S = s(), I = S.r.info, turno = () => new Promise((f) => requestAnimationFrame(f)), out = [[], []]
  const t0 = performance.now(); for (let b = 0; b < giri * 2 && (performance.now() - t0 < tetto || b < 4 || b % 2); b++) { // finito il tempo si chiude con quello che c'è, a coppie intere
    const con = (b % 4 === 1 || b % 4 === 2) ? 1 : 0, torna = con ? leva() : null, C = [], T = [], Q = []; let era = 0 // senza con con senza: se il PC rallenta piano piano, pesa uguale su tutti e due
    try { for (let k = 0; k < lungo; k++) { await turno(); const t = performance.now(), q = G.createQuery(); I.autoReset = false; I.reset(); G.beginQuery(X.TIME_ELAPSED_EXT, q); guardata(() => S.ritrae()); G.endQuery(X.TIME_ELAPSED_EXT); const c = performance.now() - t; avanti(); if (k >= via) { C.push(c); T.push(t - era); Q.push(q) } else G.deleteQuery(q); era = t } } finally { torna?.() }
    const g = []; for (const q of Q) g.push(await aspetta(q)); const m = (L) => { const v = meta(L.filter(Boolean)); return v[v.length >> 1] ?? 0 }; out[con].push([m(C), m(g), m(T)])
  }
  const riga = (k) => { const m = (L) => { const v = meta(L.map((q) => q[k])); return +((v[(v.length - 1) >> 1] + v[v.length >> 1]) / 2).toFixed(2) }; return { senza: m(out[0]), con: m(out[1]), scarti: out[0].map((q, i) => +(out[1][i][k] - q[k]).toFixed(1)) } }
  return { processore: riga(0), scheda: riga(1), quadro: riga(2) }
}
