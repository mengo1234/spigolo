// node prove/gusci-materia.mjs. Stesso contratto prima e dopo l'aggiunta
// delle leve in rilievo. Verifica gli attributi effettivamente inviati alla GPU.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { caricaCorpi, cuci, materiale, POSTO } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { GUSCI_MATERIA } from '../src/gusci-materia.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }

// La neve ricopre anche le nuove lavorazioni. Nessun campionamento
// aggiuntivo, nessuna variazione al passaggio delle ombre.
const materiali = materiale()
for (const mat of Object.values(materiali)) {
  const sh = { uniforms:{}, vertexShader:'#include <common>', fragmentShader:'#include <common>\n#include <map_fragment>' }
  mat.onBeforeCompile(sh)
  const fs = sh.fragmentShader
  assert.equal(fs.split(GUSCI_MATERIA).length, mat === materiali.m ? 2 : 1)
  if (mat === materiali.m) {
    const i = fs.indexOf(GUSCI_MATERIA)
    assert(i > fs.indexOf('tipo == 10') && i < fs.indexOf('float sale =',i))
    assert(!/\b(?:texture\w*|texelFetch|onde|tinta|grezza)\s*\(/.test(GUSCI_MATERIA))
    assert(GUSCI_MATERIA.includes('!cuoio && vic > .001'))
  }
}

const elenco = ['sciatore','sciatrice','tirolese'].map((tipo,i)=>{
  const spec = vesti(tipo,2*i+1)
  const capi = spec.capi.filter(c=>c.posto===POSTO.scarponi)
  assert.equal(capi.length,1)
  const pedula = capi[0].n==='pedule'
  assert.equal(pedula,tipo==='tirolese')
  const tinta = spec.tinte.findLast(t=>t[0]===POSTO.scarponi)
  assert.equal(tinta[2]>.5,pedula)
  return {...spec,capi,riga:i}
})
for (let l=0;l<4;l++) {
  const g=cuci(elenco,l)
  const {chi,uvp,position} = g.attributes
  assert(uvp.normalized && uvp.itemSize===2)
  let leva=0, ombra=0, libero=0, suola=0, cuoio=0
  for (let j=0;j<position.count;j++) {
    const k=chi.getX(j)-POSTO.scarponi, u=uvp.getX(j), v=uvp.getY(j)
    assert.equal(chi.getW(j),10+32*l)
    assert(k>=0 && k<=4 && Math.max(u,v)<=1 && Math.min(u,v)>=0)
    if (chi.getY(j)===2) { cuoio++; continue }
    if (k<2) {
      if(v<.99) ombra++
      else libero++
    }
    if (k===3 && position.getY(j)<.02) suola++
    if (Math.min(u,v)>.9499) {
      assert(k>=1 && l<2)
      leva++
    }
  }
  assert(cuoio && libero && suola)
  // Sugli scarponi senza leve marcate la V dello scafo vale uno.
  assert.equal(!!leva,!!ombra)
  if(l>1) assert.equal(leva,0)
  for(let f=0;f<g.index.count;f+=3) {
    const i=g.index.getX(f)
    for(let b=1;b<3;b++) {
      const t=g.index.getX(f+b)
      assert.equal(chi.getX(t),chi.getX(i),'materiali interpolati su una stessa faccia')
      assert.equal(chi.getY(t),chi.getY(i))
    }
  }
  console.log('Livello', l, {leva,ombra,libero,suola,cuoio})
  g.dispose()
}
