// I mammut da soli nello studio: PAGINA='mammut-studio.html' PORTA=5410 node prove/montagna-studio.mjs cartella [cucciolo passo adulto]
import * as THREE from 'three'
import { Foglio, M, persona, peso, posa, r, scatto, scena, tu } from './montagna-studio.js'
import { Anima } from '../src/anima.js'
import { forme, Mammut } from '../src/mammut.js'
window.pronto = false; const V = (...a) => new THREE.Vector3(...a); for (const k in PEZZI) delete PEZZI[k]; tu.gruppo.visible = false
const t0 = performance.now(), F0 = await forme(0), nascita = Math.round(performance.now() - t0), W = 960, H = 720, conta = () => ({ chiamate: r.info.render.calls, triangoli: r.info.render.triangles, nascita })
const via = (m, n, f) => { for (let i = 0; i < n; i++) { f?.(m); m.passo(1 / 60) } m.lontano(3) }
PEZZI.cucciolo = async () => {
  const m = new Mammut(F0, { alto: 1.05, quota: M.altezza }); m.rotta = 0.6; scena.add(m.o); m.guarda = { x: 2.6, y: 0.4, z: -2.6 }; via(m, 90); const F = new Foglio('mammut-cucciolo', 3, 2, W, H), o = (raggio = 2) => ({ w: W, h: H, fov: 34, raggio }), c = V(0, 0.62, 0), s = (x, y, z, q = c, f = 34, ra = 2) => scatto(V(x, y, z), q, { ...o(ra), fov: f, centro: c })
  F.metti(0, 0, s(2.3, 1.15, -2.5), 'tre quarti'); F.metti(1, 0, s(2.9, 0.9, 1.6), 'fianco'); F.metti(2, 0, s(-2.4, 1.2, 2.6), 'da dietro'); { const h = V().setFromMatrixPosition(m.ossa[1].matrixWorld); F.metti(0, 1, s(1.75, 1.15, -1.55, h.clone().add(V(0.12, 0.02, -0.18)), 26, 1), 'il muso'); F.metti(1, 1, s(1.15, 1.10, -0.62, h.clone().add(V(0.16, 0.08, -0.06)), 18, 0.8), 'occhio e pelo') } m.alza = 1; m.gioia = 1; via(m, 80); F.metti(2, 1, s(2.6, 1.0, -2.1), 'alza la proboscide'); m.butta(); return conta()
}
PEZZI.passo = async () => { const m = new Mammut(F0, { alto: 1.05, quota: M.altezza }), F = new Foglio('mammut-passo', 6, 2, 480, 420); scena.add(m.o); for (const [j, v] of [1.2, 3.8].entries()) { m.v = v; m.rotta = 0; m.gioia = j; for (let i = 0; i < 6; i++) { via(m, i ? (j ? 6 : 12) : 120, (q) => { q.z -= q.v / 60 }); const c = V(m.x, M.altezza(m.x, m.z) + 0.6, m.z); F.metti(i, j, scatto(c.clone().add(V(3.1, 0.35, -0.7)), c, { w: 480, h: 420, fov: 34, raggio: 2 }), `${v} m/s`) } } m.butta(); return conta() }
PEZZI.fronte = async () => { const a = await forme(1), F = new Foglio('mammut-fronte', 6, 2, 480, 480); for (const [j, [fo, alto, v]] of [[F0, 1.05, 1.2], [a, 3.1, 2.2]].entries()) { const m = new Mammut(fo, { alto, quota: M.altezza }); scena.add(m.o); m.v = v; for (let i = 0; i < 6; i++) { via(m, i ? (j ? 26 : 10) : 120, (q) => { q.z -= q.v / 60 }); const c = V(m.x, M.altezza(m.x, m.z) + 0.65 * alto, m.z); F.metti(i, j, scatto(c.clone().add(V(0.5, 0.3, -3.6).multiplyScalar(alto)), c, { w: 480, h: 480, fov: 34, raggio: 2 * alto }), `${v} m/s`) } m.butta() } return conta() }
PEZZI.adulto = async () => { const m = new Mammut(await forme(1), { alto: 3.1, quota: M.altezza }), p = new Mammut(F0, { alto: 1.05, quota: M.altezza, seme: 2 }); m.rotta = 0.6; p.rotta = 0.9; p.x = 2.3; p.z = 0.6; p.guarda = { x: 5, y: 1, z: -5 }; m.guarda = { x: 6, y: 1.8, z: -8 }; scena.add(m.o, p.o); via(m, 90); via(p, 90); const F = new Foglio('mammut-adulto', 2, 2, W, H), c = V(0.4, 1.9, 0), s = (x, y, z, q = c, f = 38) => scatto(V(x, y, z), q, { w: W, h: H, fov: f, raggio: 6, centro: c }); F.metti(0, 0, s(6.6, 2.4, -7.6), 'madre e cucciolo'); F.metti(1, 0, s(8.8, 2.2, 4), 'fianco'); { const h = V().setFromMatrixPosition(m.ossa[1].matrixWorld); F.metti(0, 1, s(5.4, 2.6, -5.2, h.clone().add(V(0.5, 0, -0.8)), 30), 'il muso') } m.alza = 1; via(m, 100); F.metti(1, 1, s(7.4, 1.6, -5.8), 'barrisce'); m.butta(); p.butta(); return conta() }
const accanto = (x, z, rotta) => { const d = Object.assign(persona(), { x, z, v: 0, rotta }), a = new Anima(); a.gioco = true; for (let i = 0; i < 40; i++) posa(d, a, 1 / 60); tu.gruppo.visible = true }
PEZZI.secca = async () => { // sei foto e via: a 3 e 10 metri accanto a una persona, al sole e dalla parte in ombra
  const m = new Mammut(await forme(1), { alto: 3.1, quota: M.altezza }), p = new Mammut(F0, { alto: 1.05, quota: M.altezza, seme: 2 }); Object.assign(m, { rotta: 0.5 }); Object.assign(p, { rotta: 0.7, x: 20 }); scena.add(m.o, p.o); m.guarda = { x: 4, y: 1.8, z: -9 }; via(m, 90); via(p, 90); m.lontano(3)
  const F = new Foglio('mammut-secca', 3, 2, W, H), da = (o, a, d, y) => V(o.x + Math.sin(a) * d, M.altezza(o.x + Math.sin(a) * d, o.z + Math.cos(a) * d) + y, o.z + Math.cos(a) * d), s = (a, q, f, ra = 6) => scatto(a, q, { w: W, h: H, fov: f, raggio: ra, centro: q }), testa = (q) => (q.o.updateMatrixWorld(true), V().setFromMatrixPosition(q.ossa[1].matrixWorld))
  const h = testa(m), c = V(0.4, 1.7, 0); accanto(3.1, -2.4, 0.2)
  F.metti(0, 0, s(da(c, 2.55, 11.5, 1.8), c, 36), 'a 10 metri'); F.metti(1, 0, s(da(h, 2.2, 5.2, 2.0), h.clone().add(V(0.7, -0.5, -0.6)), 44), 'a 3 metri'); F.metti(2, 0, s(da(c, 2.55 + Math.PI * 0.62, 10.5, 1.7), c, 38), 'dall’altra parte'); F.metti(0, 1, s(da(h, 2.0, 3.2, 2.4), h.clone().add(V(0.25, 0, -0.4)), 26, 2), 'occhio e zanne')
  accanto(18.7, 0.3, 0.2); F.metti(1, 1, s(da(V(20.3, 0, 0), 2.5, 3.6, 1.2), V(20.4, M.altezza(20, 0) + 0.75, 0), 38, 2), 'il cucciolo'); tu.gruppo.visible = false; m.alza = 1; via(m, 100); F.metti(2, 1, s(da(c, 2.2, 9, 1.7), c, 42), 'barrisce'); m.butta(); p.butta(); return conta()
}
PEZZI.distanze = async () => { // meno strati di pelo con la distanza: non si deve vedere quando cambiano
  const m = new Mammut(await forme(1), { alto: 3.1, quota: M.altezza }), F = new Foglio('mammut-distanze', 3, 2, W, H), c = V(0.2, 1.7, 0); m.rotta = 0.6; scena.add(m.o); via(m, 90); for (const [i, d] of [6, 12, 17, 21, 23, 32].entries()) { m.lontano(d); F.metti(i % 3, i / 3 | 0, scatto(V(0.60 * d, 2.2, -0.80 * d), c, { w: W, h: H, fov: Math.min(60, 2 * Math.atan(3 / d) * 57.3), raggio: 6, centro: c }), `${d} m, ingrandito`) } m.butta(); return conta()
}
PEZZI.spesa = async () => {
  const m = new Mammut(await forme(1), { alto: 3.1, quota: M.altezza }), o = {}; m.rotta = 0.6; scena.add(m.o); via(m, 60); m.lontano(4); const [pelle, gusci, ciocche, duro] = m.maglie, da = V(2, 2, -3.5), a = V(0, 1.7, 0), q = async (n) => { o[n] = (await peso([m.o], da, a, { giri: 24 })).pesa }
  const con = (x, chiave, f) => { const v = x.material, u = v.clone(); u.onBeforeCompile = (s, r) => { v.onBeforeCompile(s, r); s.fragmentShader = f(s.fragmentShader) }; u.customProgramCacheKey = () => v.customProgramCacheKey() + chiave; x.material = u; return () => { x.material = v; u.dispose() } }
  await q('tutto'); for (const [n, x] of [['pelle', pelle], ['gusci', gusci], ['ciocche', ciocche], ['duro', duro]]) { x.visible = false; await q('senza ' + n); x.visible = true }
  for (const x of m.maglie) x.visible = x === gusci; await q('solo gusci'); for (const x of m.maglie) x.visible = x === ciocche; await q('solo ciocche'); for (const x of m.maglie) x.visible = true
  r.shadowMap.autoUpdate = false; await q('ombre ferme'); r.shadowMap.autoUpdate = true; for (const x of [gusci, ciocche]) x.receiveShadow = false; for (const x of [gusci, ciocche]) x.material.needsUpdate = true; await q('pelo senza ombre ricevute'); for (const x of [gusci, ciocche]) { x.receiveShadow = true; x.material.needsUpdate = true }
  const piatto = (f) => { const i = f.indexOf('#include <roughnessmap_fragment>'); return f.slice(0, i) + 'gl_FragColor=vec4(diffuseColor.rgb,1.); }' }
  let torna = con(gusci, 'piatto', piatto); await q('gusci senza luce'); const t2 = con(ciocche, 'piatto', piatto); await q('gusci e ciocche senza luce'); torna(); t2()
  torna = con(gusci, 'uno', (f) => f.replace('w/=w.x+w.y+w.z; vec4 c', 'w=step(vec3(max(w.x,max(w.y,w.z))),w); if(w.x>0.) w.yz=vec2(0.); else if(w.y>0.) w.z=0.; vec4 c')); await q('gusci, una lettura sola'); torna()
  torna = con(gusci, 'presto', (f) => f.replace('if(vPelo.x<.035) discard;', '').replace('vec4 cio=cio3(3.6); float largo=cio3(.55).a;', 'if(vPelo.x<.035) discard; vec4 cio=cio3(3.6); if(cio.r*1.17<vSu-.04) discard; float largo=cio3(.55).a;')); await q('gusci, scarto anticipato'); torna()
  const n0 = m.gusci; for (const n of [10, 7]) { m.gu.instanceCount = n; await q(`${n} gusci`) } m.gu.instanceCount = n0
  const t = gusci.material, T = (await import('../src/animali-disegno.js')).tramaPelo(); if (T) { const v = T.anisotropy; T.anisotropy = 1; T.needsUpdate = true; await q('trama senza anisotropia, era ' + v); T.anisotropy = v; T.needsUpdate = true } void t
  m.butta(); return o }
/** Versioni più leggere accanto a quella approvata: ms, foto e quanto cambia. */
PEZZI.leggeri = async () => {
  const m = new Mammut(await forme(1), { alto: 3.1, quota: M.altezza }), o = {}; m.rotta = 0.6; scena.add(m.o); via(m, 60); m.lontano(4); const [, gusci, ciocche] = m.maglie, da = V(2, 2, -3.5), a = V(0, 1.7, 0), n0 = m.gusci, q0 = m.ci.index.count, h = m.gu.attributes.guscio
  const strati = (n) => { for (let i = 0; i < n; i++) h.setX(i, (n - i) / n); h.needsUpdate = true; m.gu.instanceCount = n }, opaco = (f) => f.replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
    void RE_PeloD(const in IncidentLight l, const in vec3 p, const in vec3 n, const in vec3 v, const in vec3 c, const in PhysicalMaterial m, inout ReflectedLight r){ r.directDiffuse+=saturate(dot(n,l.direction))*l.color*BRDF_Lambert(m.diffuseContribution); }
    void RE_PeloI(const in vec3 i, const in vec3 p, const in vec3 n, const in vec3 v, const in vec3 c, const in PhysicalMaterial m, inout ReflectedLight r){ r.indirectDiffuse+=i*BRDF_Lambert(m.diffuseContribution); }
    void RE_PeloS(const in vec3 a, const in vec3 b, const in vec3 p, const in vec3 n, const in vec3 v, const in vec3 c, const in PhysicalMaterial m, inout ReflectedLight r){}
    #undef RE_Direct
    #define RE_Direct RE_PeloD
    #undef RE_IndirectDiffuse
    #define RE_IndirectDiffuse RE_PeloI
    #undef RE_IndirectSpecular
    #define RE_IndirectSpecular RE_PeloS`)
  const veste = (x) => { const v = x.material, u = v.clone(); u.onBeforeCompile = (s, r) => { v.onBeforeCompile(s, r); s.fragmentShader = opaco(s.fragmentShader) }; u.customProgramCacheKey = () => v.customProgramCacheKey() + 'opaco'; return [v, u] }, A = veste(gusci), B = veste(ciocche)
  const casi = [['com\u2019è', 14, 0, 1], ['opaco', 14, 1, 1], ['10 strati, opaco', 10, 1, 1], ['8 strati, opaco', 8, 1, 1], ['6 strati, opaco', 6, 1, 1], ['8 strati, opaco, ciocche 60%', 8, 1, 0.6]], F = new Foglio('mammut-leggeri', 3, 2, W, H); let D0 = null
  for (const [i, [n, g, op, c]] of casi.entries()) { strati(g); gusci.material = A[op]; ciocche.material = B[op]; m.ci.setDrawRange(0, 18 * Math.round(q0 / 18 * c)); for (const f of m.fondi) f.visible = false
    const k = document.createElement('canvas'); k.width = W; k.height = H; const x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(scatto(da, a, { w: W, h: H, fov: 60, raggio: 6, centro: a }), 0, 0); F.metti(i % 3, i / 3 | 0, k, n); const D = x.getImageData(0, 0, W, H).data; D0 ??= D; let e = 0; for (let q = 0; q < D.length; q += 4) e += Math.abs(D[q] + D[q + 1] + D[q + 2] - D0[q] - D0[q + 1] - D0[q + 2]) / 3
    const p = []; for (let j = 0; j < 2; j++) p.push((await peso([m.o], da, a, { giri: 24 })).pesa); o[n] = { ms: Math.min(...p), scarto: +(e / W / H).toFixed(2) } }
  strati(n0); m.butta(); return o }
PEZZI.ms = async () => { const o = {}, m = new Mammut(await forme(1), { alto: 3.1, quota: M.altezza }); m.rotta = 0.6; scena.add(m.o); via(m, 60); for (const d of [4, 10, 25]) { m.lontano(d); o[`madre a ${d} m`] = await peso([m.o], V(0.5 * d, 2, -0.87 * d), V(0, 1.7, 0)) } m.butta(); o.leggeri = await PEZZI.leggeri(); return o }
window.pronto = true
