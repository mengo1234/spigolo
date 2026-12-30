// Il viso di Bomba senza grafica: nasce, segue le ossa di chi gioca, sta nel casco e nello scaldacollo. node prove/viso-bomba-conti.mjs [cartella: scrive le maglie per disegnarle]
import * as T from 'three'
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
T.TextureLoader.prototype.loadAsync = async () => { const t = new T.Texture(); t.image = { width: 8, height: 8 }; return t }
await import('./giocatore-nodo.mjs')
const { Sciatore, posaIdeale } = await import('../src/sciatore.js'), { VisoBomba } = await import('../src/viso-bomba.js'), { VisoMio } = await import('../src/viso-mio.js'), { BombaParla } = await import('../src/bocca-parla.js')
const tu = new Sciatore('tu'); await tu.pronto; const quota0 = tu.testa.position.y, B = await VisoBomba.nasce(tu); assert(B, 'il viso non nasce'); const N = B.N, posa = { ...posaIdeale(0), piega: 10, bustoAvanti: 4, rotta: 0 }
tu.applica(posa); tu.gruppo.updateMatrixWorld(true)
// le ossa della testa nuova stanno dove stanno quelle del corpo
const p = new T.Vector3(), K = await import('../src/persone-corpo.js'); for (const n of ['Neck', 'Head']) { const i = N.ossa.findIndex((o) => o.name === n); p.fromArray(K.RIPOSO[K.INDICE[n]]).applyMatrix4(N.ossa[i].matrix); p.set(-p.x, p.y, -p.z); const d = p.distanceTo(tu.atleta.W[n].p); console.log(n, 'scarto mm', (d * 1000).toFixed(1)); assert(d < .012, n + ' fuori posto') }
console.log('misure', JSON.stringify(B.misure), 'casco allargato', B.largo?.toFixed(3), 'triangoli', N.maglie.map((m) => `${m.name} ${m.userData.idx.map((q) => (q?.count ?? 0) / 3 | 0).join('/')}`).join(', '))
{ const V = new VisoMio(tu); tu.viso = V; V.comincia(); for (const f of ['apre', 'beve', 'mastica', 'sorride']) { V.fai(f); for (let i = 0; i < 40; i++) V.passo(1 / 30); assert(N.w.every(Number.isFinite), f); console.log(f, [...N.w].map((x, i) => [N.C.J.mosse[i], +x.toFixed(2)]).filter((q) => q[1]).join(' ')) } assert(V.labbra(p).z < -.05, 'labbra dietro'); console.log('labbra', p.toArray().map((x) => x.toFixed(3)).join(' ')); V.finisce(); for (let i = 0; i < 90; i++) V.passo(1 / 30); assert(tu.atleta.sciarpaGiu.value < .01) }
{ const b = new BombaParla(tu); b.prepara(); assert(b.bocca.nuova === N); const detto = { testo: 'Oh, ma che spettacolo!', t: 0, dura: 2 }; let apre = 0; for (let i = 0; i < 60; i++) { detto.t += 1 / 30; b.passo(1 / 30, detto, {}, { scena: true }); apre = Math.max(apre, N.w[N.mosse.apri]) } console.log('parlando apre', apre.toFixed(2)); assert(apre > .1) }
{ const t = performance.now(); for (let i = 0; i < 2000; i++) B.segui(tu); console.log('segui ms', ((performance.now() - t) / 2000).toFixed(4)) }
{ const s0 = B.capelli[0]?.geometry.attributes.position; tu.capo.forEach((o) => { o.visible = false }); tu.applica(posa); assert(B.capelli[0].geometry.attributes.position !== s0, 'i capelli non si sciolgono'); tu.capo.forEach((o) => { o.visible = true }); tu.applica(posa); assert(B.capelli[0].geometry.attributes.position === s0) }
const dove = process.argv[2]; if (dove) for (const [nome, casco, giu] of [['nudo', false, 1], ['casco', true, 0]]) {
  tu.capo.forEach((o) => { o.visible = casco }); tu.atleta.sciarpaGiu.value = giu; tu.applica(posa); tu.gruppo.updateMatrixWorld(true); const M = []
  tu.gruppo.traverseVisible((m) => { if (!m.isMesh || /ombra|cornea|ciglia/.test(m.name)) return; const g = m.geometry, P = g.attributes.position, n = P.count, o = new Float32Array(n * 3), v = new T.Vector3(); if (!P || n > 4e5) return; const GP = m.name === 'scaldacollo' && giu ? g.attributes.giuP : null, A = GP ? new T.BufferAttribute(GP.array, 3) : P
    if (m.isSkinnedMesh) m.skeleton.update(); let su = false; for (let i = 0; i < n; i++) { v.fromBufferAttribute(A, i); if (m.isSkinnedMesh) m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld); v.toArray(o, i * 3); if (v.distanceTo(tu.testa.position) < .35) su = true } if (!su) return
    const I = g.index ? Uint32Array.from(g.index.array) : Uint32Array.from({ length: n }, (_, i) => i), c = m.material.color?.toArray?.() ?? [.5, .5, .5]; const k = M.length; writeFileSync(join(dove, `${nome}-${k}.v`), Buffer.from(o.buffer)); writeFileSync(join(dove, `${nome}-${k}.i`), Buffer.from(I.buffer)); M.push({ n: m.name || m.material.name, c }) })
  writeFileSync(join(dove, nome + '.json'), JSON.stringify({ M, testa: tu.testa.position.toArray() })); console.log(nome, M.map((m) => m.n).join(' ')) }
console.log('tutto bene'); process.exit(0)
