// node prove/ciocche-dialoghi.mjs [cartella-immagini] [cartella-prima]
import * as THREE from 'three'
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { join } from 'node:path'
import { CorpoAttore } from '../src/corpo-attore.js'
import * as K from '../src/persone-corpo.js'
import { dove, prima, modelli, cast, attore, magick, foto } from './volti-modello.mjs'
import { MOSSE } from '../src/volti.js'

const rete = globalThis.fetch
globalThis.fetch = async path => new Response(readFileSync('public' + path))
await K.caricaCorpi()
globalThis.fetch = rete
// Il berretto viene costruito senza disegnare la trama canvas, che nel
// confronto geometrico sarà sostituita dal colore dei singoli punti.
const immagine = (w, h) => ({ data: new Uint8Array(4 * w * h) })
const x = new Proxy({ getImageData: (_, __, w, h) => immagine(w, h), createImageData: immagine }, { get: (o, k) => o[k] ?? (() => {}) })
globalThis.document = { createElement: () => ({ getContext: () => x }) }
const V = (x, y, z) => new THREE.Vector3(x, y, z)
const osso = (id, nome) => modelli[cast[id].base].skeleton.bones.find(b => b.name === nome).getWorldPosition(V())
function modello(id) {
  const chi = cast[id], capo = new THREE.Group(), [testa, bocca] = attore(id, capo, true)
  const scala = .87 / (osso(id, 'L_Thigh').distanceTo(osso(id, 'L_Calf')) + osso(id, 'L_Calf').distanceTo(osso(id, 'L_Foot')))
  capo.rotation.y = Math.PI
  capo.position.copy(osso(id, 'Head')).add(V(0, .142, .012).divideScalar(scala))
  capo.scale.setScalar(1.02 / scala)
  capo.updateMatrixWorld(true)
  const a = { chi, viso: new Float32Array(9), s: { atleta: { scala: 1, W: {}, W0: V(), braccia: [-1, 1].map(s => ({ polso: V(s, -1, 0), gomito: V() })) } } }
  const corpo = new CorpoAttore(a, { righe: [0] })
  const spec = { ...corpo.spec, capi: corpo.spec.capi.filter(c => c.disegno === K.DISEGNO.ciocche) }
  const capelli = [0, 1].map(l => K.cuci([spec], l))
  return { id, a, testa, bocca, capo, corpo, capelli }
}
const clamp = x => Math.max(0, Math.min(1, x))
const liscio = (a,b,x) => {const t = clamp((x-a)/(b-a)); return t*t*(3-2*t)}
function inPosa(m, livello, sorriso, apri) {
  const {corpo: c, a} = m
  a.viso[MOSSE.sorriso] = sorriso
  a.viso[MOSSE.apri] = apri
  c.passo(.016, {})
  const g = m.capelli[livello].clone(), p = g.attributes.position
  const {ossa4: I, pesi4: W} = g.attributes
  const D = K.datiOssa
  const origine = V(...K.RIPOSO[K.INDICE.Head]).sub(V().fromArray(c.P.P, K.INDICE.Head * 3))
  const v = V()
  for (let i=0; i<p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    v.copy(origine)
    for (let j=0; j<4; j++) {
      const w = W.getComponent(i,j)
      if (!w) continue
      const k = I.getComponent(i,j)*12
      const f = q => D[q]*x + D[q+1]*y + D[q+2]*z + D[q+3]
      v.x += f(k)*w; v.y += f(k+4)*w; v.z += f(k+8)*w
    }
    p.setXYZ(i, v.x,v.y,v.z)
  }
  return g
}
const colore = hex => new THREE.Color(hex).convertLinearToSRGB().multiplyScalar(255).toArray()
function disegna(m, g, nome, rot, mira, campo) {
  const { id, capo, testa, bocca, a } = m, chi = cast[id], pelle = foto[chi.base]
  const shader = {vertexShader:'', fragmentShader:'', uniforms:{}}
  testa.material.onBeforeCompile(shader)
  const cut = shader.uniforms.uTaglio.value
  const W = 1152, H = 880, k = W / campo, sx = Math.sin(rot), cz = Math.cos(rot)
  const Z = new Float32Array(W * H).fill(-10), pix = Buffer.alloc(W * H * 3)
  for (let i = 0; i < W * H; i++) { pix[i*3] = 123; pix[i*3+1] = 152; pix[i*3+2] = 180 }
  const cap = colore(chi.capelli), barba = colore(chi.barba?.colore ?? chi.baffi?.colore ?? chi.capelli)
  function disegna1(o,tipo) {
    const geo = o.geometry, I = geo.index?.array, {position:p,normal:n,uv,color,uvp,chi:pezzo} = geo.attributes
    const Vt = [], v = V(), nor = V(), schema = o.material?.userData?.schema?.image
    for (let i=0; i<p.count; i++) {
      v.fromBufferAttribute(p,i); nor.fromBufferAttribute(n,i)
      if (tipo === 'lana') { v.applyMatrix4(o.matrixWorld); nor.transformDirection(o.matrixWorld) }
      if (tipo === 'testa' || tipo === 'denti') for (const [j,d] of geo.morphAttributes.position.entries()) if (a.viso[j]) {
        v.x+=a.viso[j]*d.getX(i); v.y+=a.viso[j]*d.getY(i); v.z+=a.viso[j]*d.getZ(i)
      }
      const l = Math.sqrt(.26+.74*Math.max(0, (.8*sx-.3*cz)*nor.x + .55*nor.y + (.8*cz+.3*sx)*nor.z))
      const x = v.x-mira[0], y = v.y-mira[1], z = v.z-mira[2]
      Vt.push({
        x:W/2+k*(x*cz-z*sx), y:H/2-k*y, z:z*cz+x*sx, l,
        u:uv ? uv.getX(i) : uvp?.getX(i)??0, v:uv ? uv.getY(i) : uvp?.getY(i)??0,
        c:color && [color.getX(i),color.getY(i),color.getZ(i)], tint:pezzo?.getX(i),
        taglio:v.y-cut.x+cut.y*liscio(.1,.012,v.z)+cut.z*liscio(-.02,-.1,v.z),
      })
    }
    for (let i=0; i<(I?.length ?? p.count); i+=3) {
      const a=Vt[I?.[i]??i], b=Vt[I?.[i+1]??i+1], c=Vt[I?.[i+2]??i+2]
      const D=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)
      if (!D || (tipo==='testa' && D>0)) continue
      const x0=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x))), x1=Math.min(W-1,Math.max(a.x,b.x,c.x))
      const y0=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y))), y1=Math.min(H-1,Math.max(a.y,b.y,c.y))
      for (let Y=y0;Y<=y1;Y++) for (let X=x0;X<=x1;X++) {
        const t=((X-a.x)*(c.y-a.y)-(Y-a.y)*(c.x-a.x))/D, r=((Y-a.y)*(b.x-a.x)-(X-a.x)*(b.y-a.y))/D, s=1-r-t
        if (s<0||t<0||r<0) continue
        const off=Y*W+X, z=a.z*s+b.z*t+c.z*r
        if(z<=Z[off]) continue
        const u=a.u*s+b.u*t+c.u*r,v=a.v*s+b.v*t+c.v*r
        let l=a.l*s+b.l*t+c.l*r, col, start=0
        if(tipo==='testa') {
          if((u<.196 && v>.6)||a.taglio*s+b.taglio*t+c.taglio*r>0) continue
          col=pelle; start=3*(Math.floor(u*1024)+1024*Math.floor(v*1024))
        } else if(tipo==='peli') {
          const seme=Math.floor(u*32), h=v*16%1, filo=(u*32%1)*11
          const j=Math.floor(filo), r=.5+.5*Math.sin(seme*13+j*23)
          if (h>.78+.22*r || Math.abs(filo%1-.5)>.54-.24*h*r) continue
          col=a.tint<10 ? cap : barba
          l*=(.73+.33*h)*(.78+.36*r)*[1,.9,.82,1.14,1][a.tint%5]
        } else if (schema) {
          const x=(u*8+schema.width)%schema.width, y=(-v*8+schema.height)%schema.height
          col=schema.data; start=4*(Math.floor(x)+schema.width*Math.floor(y))
          l*=.78+.22*Math.abs((x%1)-.5)
        } else if (!color) col=[65,71,82]
        Z[off]=z
        for(let ch=0;ch<3;ch++) {
          const canale=col ? col[start+ch] : 255*Math.sqrt(a.c[ch]*s+b.c[ch]*t+c.c[ch]*r)
          pix[3*off+ch]=Math.min(255,canale*l)
        }
      }
    }
  }
  disegna1(testa,'testa'); disegna1(bocca,'denti')
  capo.traverse(o=>{if(o.isMesh)disegna1(o,'lana')})
  disegna1({geometry:g},'peli')
  const temp=join(dove,'ciocche-'+process.pid+'.rgb')
  writeFileSync(temp,pix)
  magick(['-size',W+'x'+H,'-depth','8',temp,'-resize','50%',join(dove,nome+'.png')])
  unlinkSync(temp)
}
const riprese = {
  toni: [.48,[.001,1.571,.08],.24],
  p0: [1.32,[.050,1.68,.012],.205],
  p1: [.94,[.048,1.631,.044],.24],
  p5: [-.64,[-.02,1.615,.07],.25],
  greta: [1.70,[.047,1.633,-.02],.29],
  p3: [.15,[0,1.614,.121],.122],
}
const verifica = !dove || !!prima
for (const id of Object.keys(cast)) {
  const m = modello(id), triangoli = m.capelli.map(g => g.index.count / 3)
  console.log(id, triangoli, m.corpo.spec.capi.slice(3).map(c => c.n))
  if (dove && riprese[id]) disegna(m, inPosa(m, 0, .72, .28), id, ...riprese[id])
  if (!verifica) continue
  const [vicino, lontano] = triangoli
  assert(vicino > lontano && vicino < 45000 && lontano < 2800, id + ' dettaglio vicino e medio')
  for (const [liv, g] of m.capelli.entries()) {
    const {position, pesi4, chi, uvp} = g.attributes
    for (const a of Object.values(g.attributes)) assert(a.array.every(Number.isFinite))
    assert(g.index.array.every(i => i < position.count))
    const fermo = inPosa(m, liv, 0, 0).attributes.position
    const sorriso = inPosa(m, liv, 1, 0).attributes.position
    const aperta = inPosa(m, liv, 0, .8).attributes.position
    let alza = 0, scende = 0
    for (let i=0; i<position.count; i++) {
      const somma = pesi4.getX(i) + pesi4.getY(i) + pesi4.getZ(i) + pesi4.getW(i)
      assert(Math.abs(somma-1) < 1e-6, id + ' pesi delle ossa')
      if (chi.getX(i) < K.POSTO.barba) continue
      assert(Math.floor(uvp.getY(i)*16) <= 15, id + ' vento sulla barba ' + Math.floor(uvp.getY(i)*16))
      alza = Math.max(alza, sorriso.getY(i) - fermo.getY(i))
      scende = Math.max(scende, fermo.getY(i) - aperta.getY(i))
    }
    if (cast[id].baffi && !liv) assert(alza > .0008, id + ' baffi sollevati nel sorriso')
    if (cast[id].barba?.lunga > .01) assert(scende > .010, id + ' barba al seguito della mandibola')
  }
}
if (prima) {
  const colonna = (label, dir, id) => ['(', '-size', '576x40', '-background', '#192c43', '-fill', 'white', '-font', 'DejaVu-Sans', '-pointsize', '20', '-gravity', 'center', 'label:' + label, join(dir, id + '.png'), '-append', ')']
  const righe = Object.entries({p1: 'Marta', p0: 'Luca', greta: 'Greta', toni: 'Toni'}).flatMap(([id, nome]) => [
    '(', ...colonna(nome + '     /     prima', prima, id), ...colonna(nome + '     /     dopo', dove, id), '+append', ')',
  ])
  magick([...righe, '-append', '-quality', '94', join(dove, 'ciocche-dialoghi.jpg')])
}
