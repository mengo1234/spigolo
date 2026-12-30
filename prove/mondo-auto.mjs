// Il mondo finto delle prove del furto e della guida: auto, persone e fisica vere su un piano, senza browser. Lo usano guida-auto.mjs e furto-studio.mjs
import { readFileSync } from 'node:fs'
import * as THREE from 'three'
import { forme } from '../src/abitacolo.js'
import { finto as mondoFinto } from './mondo-finto.js'
import { caricaCorpi } from '../src/persone-corpo.js'
const finto = () => new Proxy(function () {}, { get: (t, n) => (n === Symbol.toPrimitive ? () => 10 : n === 'width' || n === 'height' ? 64 : n === 'dataset' ? {} : finto()), set: () => true, apply: () => finto() })
globalThis.document = { createElement: () => finto(), body: { append() {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {} } }, head: { append() {} }, getElementById: () => null }
const rete = globalThis.fetch; globalThis.fetch = async (f) => new Response(readFileSync('public' + String(f).replace(/^.*?(?=\/(corpi|persone|gente|modelli))/, ''))); try { await caricaCorpi() } finally { globalThis.fetch = rete }
const buf = (n) => { const b = readFileSync((process.env.AUTO_DATI ?? 'public/auto') + '/' + n); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }, MM = JSON.parse(readFileSync((process.env.AUTO_DATI ?? 'public/auto') + '/macchine.json')), D = forme(JSON.parse(readFileSync((process.env.AUTO_DATI ?? 'public/auto') + '/abitacoli.json')), buf('abitacoli.bin')), bin = buf('macchine.bin'); let o = 0
const mat = new THREE.MeshBasicMaterial()
export const modelli = MM.map((m) => { const q = { ...m, dentro: D.find((d) => d.nome === m.nome), materiali: [mat, mat] }; q.dentro.materiale ??= mat; q.livelli = m.livelli.map(({ v, i, vetri }) => { const p = new Int16Array(bin, o, v * 4); o += v * 8; const n = new Int16Array(bin, o, v * 4); o += v * 8 + v * 4; const I = new Uint16Array(bin, o, i); o += i * 2 + (i % 2) * 2; const P = new Float32Array(v * 3), c = new Float32Array(v * 4); for (let k = 0; k < v; k++) { for (let j = 0; j < 3; j++) P[k * 3 + j] = p[k * 4 + j] / 1e4; c[k * 4] = n[k * 4 + 3] } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('fatto', new THREE.BufferAttribute(c, 4)); g.setAttribute('normal', new THREE.BufferAttribute(n, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.addGroup(0, i - vetri, 0); g.addGroup(i - vetri, vetri, 1); return g }); return q })
export const { mondo, ruba, semeDi } = mondoFinto(modelli)
