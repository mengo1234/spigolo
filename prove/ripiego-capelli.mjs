// node prove/ripiego-capelli.mjs   Nessuno calvo: né col programma svelto dell'inizio, né dal guardaroba, né col cappello arrivato a pezzi.
import * as THREE from 'three'
import { readFile } from 'node:fs/promises'
globalThis.fetch = async (f) => new Response(await readFile('public' + f))
let no = 0; const dice = (si, t) => { console.log(si ? 'ok' : 'NO', t); if (!si) no++ }
const K = await import('../src/persone-corpo.js'), { vesti, TIPI } = await import('../src/persone-guardaroba.js'); await K.carica()
// 1. il ripiego dipinge cranio e barba con le stesse righe del programma vero
const { m } = K.materiale(), L = THREE.ShaderLib.standard, s = { uniforms: {}, vertexShader: L.vertexShader, fragmentShader: L.fragmentShader }; m.onBeforeCompile(s, null)
const T = s.fragmentShader, i = T.indexOf('#ifndef RIPIEGO'), j = T.indexOf('#else', i), k = T.indexOf('#endif', j), vero = T.slice(i, j), svelto = T.slice(j, k); dice(i > 0 && j > i && k > j, 'trovo il programma svelto e quello vero')
for (const [n, r] of [['capelli sul cranio', /^.*attaccatura\(.*$/m], ['barba', /^.*max\(mo\.g \* v0\.y.*$/m]]) { const a = vero.match(r)?.[0], b = svelto.match(r)?.[0]; dice(!!a && a === b, `${n}: stessa riga nel ripiego`) }
{ const q = svelto.match(/else if \(tipo == 8\)[\s\S]*?\n  else if/)?.[0] ?? ''; dice(!/\bt\.rgb/.test(q) || /vec4 t = tinta\(0\.\)/.test(q), 'nel ripiego del viso la tinta della pelle è dichiarata') } // senza, il programma svelto non si compilava e la gente spariva finché non arrivava quello vero; la compilazione intera è in luci-visi.html
// 2. nel guardaroba nessuno è pelato o ha la sola corona (la marmotta ha il cappuccio del costume)
const male = new Map(); let quanti = 0; for (const t of TIPI) for (let q = 0; q < 200; q++) { const p = vesti(t, q); quanti++; if (p.cappello === 'marmotta') continue; if (!p.chioma || p.chioma === 'corona' || p.num[1][1] < 1) male.set(t, (male.get(t) ?? 0) + 1) }
dice(!male.size, `${quanti} persone, calve: ${[...male].map((x) => x.join(' ')).join(', ') || 'nessuna'}`)
// 3. un cappello di più pezzi compare solo quando la scheda li sa disegnare tutti
const { Cose } = await import('../src/persone-cose.js'), { Guardia } = await import('../src/guardia.js'); let g = null; try { g = new Guardia({ properties: { get: () => ({}) } }) } catch (e) { console.log('guardia finta:', e.message) }
if (g) { const pronti = new Set(); g.accesa = true; g.camera = new THREE.PerspectiveCamera(); g.solito = () => false; g.vede = (m, o) => pronti.has(o)
  const A = new THREE.Object3D(), B = new THREE.Object3D(), a = new THREE.InstancedMesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial(), 2), b = a.clone(), c = new Cose(new THREE.Scene(), 2), v = { maglie: [{ o: a, banda: 1 }, { o: b, banda: 1 }], addosso: true, bande: [0, 0], accesi: 0, liberi: [], n: 1, posti: 2 }, h = { v, i: 0, visto: false }, M = new THREE.Matrix4()
  c.metti(h, M, 1, true); dice(!a.visible && !b.visible, 'nessun pezzo pronto: niente'); pronti.add(a); c.metti(h, M, 1, true); dice(!a.visible && !b.visible, 'solo il pennacchio pronto: ancora niente'); pronti.add(b); c.metti(h, M, 1, true); dice(a.visible && b.visible, 'tutti pronti: il cappello intero') } else dice(false, 'la guardia finta non si costruisce')
console.log(no ? `NO ${no}` : 'tutto bene'); process.exit(no ? 1 : 0)
