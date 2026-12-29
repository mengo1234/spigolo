// Prova tutte le combinazioni effettive di chi serve ai tavoli.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { ShaderLib } from 'three'
import { Abito, ABITI, PANNO } from '../src/abito-oste.js'
import { vesti } from '../src/persone-guardaroba.js'
import { CHI } from '../src/oste.js'
import { caricaCorpi } from '../src/persone-corpo.js'

const rete=globalThis.fetch
try {
  globalThis.fetch=async f=>new Response(await readFile('public'+f))
  await caricaCorpi()
} finally { globalThis.fetch=rete }

assert.equal(ABITI.length,CHI.length)
const conto = new Map()
for(const [i,c] of CHI.entries()){
  const spec = vesti(c.tipo,c.seme,c)
  const a = new Abito(spec,ABITI[i])
  for(const _ of a.cuce()) { /* in gioco la cucitura cede fra le pezze */ }
  const {material,customDepthMaterial,geometry} = a.mesh
  const gl = {...ShaderLib.standard,uniforms:{}}
  material.onBeforeCompile(gl)
  const riga = i+7
  a.indossa({spec,riga})
  assert.equal(gl.uniforms.uRiga.value,riga)
  assert.equal(customDepthMaterial.userData.riga.value,riga)
  const f = gl.fragmentShader
  assert.ok(f.includes('void luceStoffa('))
  assert.ok(f.indexOf('luceStoffa(reflectedLight,')>f.indexOf('#include <lights_fragment_end>'))
  assert.ok(!f.includes('max(outgoingLight.g'))
  const {grana:g,pesi4:w,position:p,normal:n}=geometry.attributes
  assert.ok(w.normalized)
  assert.equal(w.count,g.count)
  assert.equal(g.count,geometry.attributes.position.count)
  for(let k=0;k<g.count;k++){
    const t=g.getZ(k)
    const totale = w.getX(k)+w.getY(k)+w.getZ(k)+w.getW(k)
    assert.ok(Math.abs(totale-1)<1e-6)
    assert.ok(Number.isFinite(p.getX(k)+p.getY(k)+p.getZ(k)+n.getX(k)+n.getY(k)+n.getZ(k)))
    assert.ok(Object.values(PANNO).includes(t))
    assert.ok(g.getW(k)>0 && g.getW(k)<=1)
    conto.set(t,(conto.get(t)??0)+1)
  }
  a.via()
}
for(const t of Object.values(PANNO)) assert.ok(conto.has(t))
console.log(CHI.length,'abiti, vertici divisi per materiale',Object.fromEntries(Object.entries(PANNO).map(([nome,t])=>[nome,conto.get(t)])))
