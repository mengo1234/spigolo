// Modelli di gioco per le prove Node dei dialoghi, senza avviare un server.
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { readFileSync, writeFileSync, mkdirSync, unlinkSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { PERSONE, PASSANTI } from '../src/personaggi.js'
import { daiVolto } from '../src/volti.js'

const cast = { ...PERSONE, ...Object.fromEntries(PASSANTI.map(p => [p.id, p])) }
const [dove, prima] = process.argv.slice(2)
if (dove) mkdirSync(dove, { recursive: true })
const cartella = 'public/atleti/'
globalThis.ProgressEvent ??= class {}
globalThis.self ??= globalThis
const modelli = {}
for (const base of ['tu', 'maestro']) {
  const d = JSON.parse(readFileSync(cartella + base + '.gltf'))
  for (const t of d.buffers) t.uri = 'data:application/octet-stream;base64,' + readFileSync(cartella + t.uri).toString('base64')
  d.materials = d.materials.map(({ name }) => ({ name }))
  delete d.images; delete d.textures
  const scene = (await new GLTFLoader().parseAsync(JSON.stringify(d), '')).scene
  scene.traverse(o => { if (o.isSkinnedMesh && o.material.name === 'testa') modelli[base] = o })
}

function attore(id, testa = new THREE.Group(), cappello = false) {
  const chi = cast[id], o = modelli[chi.base].clone()
  o.material = o.material.clone()
  const gruppo = new THREE.Group()
  gruppo.add(o)
  return daiVolto({ atleta: { gruppo }, testa }, { id, base: chi.base, forma: chi.forma, addosso: cappello ? chi.addosso?.filter(([tipo]) => tipo === 'testa') : undefined })
}

const magick = args => execFileSync('magick', ['-limit', 'thread', '1', ...args], { stdio: 'inherit' })
const foto = {}
if (dove) for (const base in modelli) {
  const temp = join(dove, 'pelle-' + process.pid + '.rgb')
  magick([cartella + base + '_tc.jpg', '-depth', '8', temp])
  foto[base] = readFileSync(temp)
  unlinkSync(temp)
}

export { dove, prima, modelli, cast, attore, magick, foto }
