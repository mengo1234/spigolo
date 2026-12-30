// Due cose che tolgono l'aria di plastica agli edifici: la luce che non arriva negli angoli (occlusione
// calcolata una volta sui vertici) e la neve che si posa su tutto quello che guarda in su.
import { GLSL_NEVE_SOPRA, conNeveSopra, luccica } from './neve-sopra.js'
import * as THREE from 'three'
import { brucia, GLSL_ARSO, GLSL_ARSO_COLORE } from './arso.js'
import { conMagri, conOmbra } from './magri.js'

const fatti = new Map()
/** Quanto scurisce l'ombra negli angoli di edifici e stazioni: 0 niente, 1 tutta. Se la luce si porta la sua, si abbassa qui (`ANGOLI.value = 0.4`) e gli angoli non diventano neri due volte. */
export const ANGOLI = { value: 1 }
/** Copia del materiale con neve posata, colore un po' vissuto e, se serve, l'occlusione nei vertici. */
export function inverno(m, ao = false) {
  if (Array.isArray(m) || m.transparent || !m.isMeshStandardMaterial) return m
  if (m.userData.inverno) return m.userData.inverno(ao) // la neve ce l'ha già di suo (materia.js)
  const chiave = m.uuid + ao; let c = fatti.get(chiave); if (c) return c
  c = m.clone()
  c.onBeforeCompile = (s) => {
    s.uniforms.quantoAO = ANGOLI; conNeveSopra(s)
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vNm, vPm;${ao ? '\nattribute float ao; varying float vAO;' : ''}`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        { vec3 nn=objectNormal; vec4 pp=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            nn=mat3(instanceMatrix)*nn; pp=instanceMatrix*pp;
          #endif
          vNm=normalize(mat3(modelMatrix)*nn); vPm=(modelMatrix*pp).xyz; ${ao ? 'vAO=ao;' : ''} }`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vNm, vPm;${ao ? ' varying float vAO; uniform float quantoAO;' : ''}
      float ih(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
      float in3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(mix(ih(i),ih(i+vec3(1,0,0)),f.x),mix(ih(i+vec3(0,1,0)),ih(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(ih(i+vec3(0,0,1)),ih(i+vec3(1,0,1)),f.x),mix(ih(i+vec3(0,1,1)),ih(i+vec3(1,1,1)),f.x),f.y),f.z); }${GLSL_NEVE_SOPRA}${GLSL_ARSO}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float su=dot(vNm,cameraPosition-vPm)<0.?-vNm.y:vNm.y, grana=in3(vPm*6.), macchia=in3(vPm*.9);
        float posata=smoothstep(.8,.95, su+.22*(in3(vPm*2.4)-.5));
        #ifdef USE_COLOR_ALPHA
          posata*=vColor.a; // quanta neve tiene il pezzo: la tinta la porta nel quarto canale
        #endif
        diffuseColor.rgb*=.9+.14*macchia+.07*grana;
        vec3 nPosata=vNm; if(posata>.01){ vec3 tinta_; nPosata=neveSopra(vPm,su*vNm.y<0.?-vNm:vNm,length(vViewPosition),tinta_); diffuseColor.rgb=mix(diffuseColor.rgb,tinta_,posata); }
        ${ao ? 'diffuseColor.rgb*=mix(1.,vAO,quantoAO);' : ''}
        ${GLSL_ARSO_COLORE}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(clamp(roughnessFactor+.16*(macchia-.5),.04,1.),.93,posata);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=1.-posata;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(posata>.01) normal=normalize(mix(normal,(viewMatrix*vec4(nPosata,0.)).xyz,posata));')
      .replace('#include <opaque_fragment>', luccica('posata', 'vPm', 'length(vViewPosition)') + '#include <opaque_fragment>')
    brucia(s)
  }
  c.customProgramCacheKey = () => 'inverno' + ao
  fatti.set(chiave, c); return c
}

// Il calcolo lo fa un operaio a parte (src/ombre.worker.js): il filo principale resta libero per il corpo e la grafica.
let operaio = null, n = 0, compila = async () => {}
const attese = new Map()
/** Chi prepara i programmi della scheda grafica (la scena): così il cambio di materiale non fa scattare niente. */
export const chiCompila = (f) => { compila = f }
/** Per chi monta gli edifici: i programmi di questa maglia pronti prima di mostrarla. */
export const compilaPrima = (o) => compila(o)
function manda(dati, trasferisci) {
  if (!operaio) {
    operaio = new Worker(new URL('./ombre.worker.js', import.meta.url), { type: 'module' })
    operaio.onmessage = ({ data }) => { attese.get(data.id)?.(data.pezzi); attese.delete(data.id) }
    operaio.onerror = (e) => console.warn('[ombre]', e.message) // senza occlusione gli edifici restano con la sola neve
  }
  return new Promise((si) => { const id = ++n; attese.set(id, si); operaio.postMessage({ id, ...dati }, trasferisci) })
}
const numeri = (a) => { if (a.array instanceof Float32Array && !a.isInterleavedBufferAttribute) return a.array.slice(0, a.count * a.itemSize); const v = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let j = 0; j < a.itemSize; j++) v[i * a.itemSize + j] = a.getComponent(i, j); return v }

const cambi = [], cambia = (f) => { if (cambi.push(f) === 1) setTimeout(uno, 30) }, uno = () => { cambi[0](); cambi.shift(); if (cambi.length) setTimeout(uno, 40) } // una maglia nuova per volta: caricarle tutte insieme si sente

/** Neve subito, occlusione appena pronta, per tutti i pezzi di un edificio. */
export function occludi(G, suolo = 0.05, voxel = 0.24) {
  const maglie = G.children.filter((o) => o.isMesh && !o.isInstancedMesh && !Array.isArray(o.material) && !o.material.transparent && o.material.isMeshStandardMaterial)
  const originali = maglie.map((o) => o.material)
  maglie.forEach((o) => { o.material = inverno(o.material) })
  if (!maglie.length) return G
  const pezzi = maglie.map((o) => { o.updateMatrix(); return { lato: o.userData.lato, m: o.matrix.toArray(), indice: o.geometry.index ? Uint32Array.from(o.geometry.index.array) : null, a: Object.entries(o.geometry.attributes).map(([nome, a]) => ({ nome, passo: a.itemSize, v: numeri(a) })) } })
  manda({ pezzi, suolo, voxel }, pezzi.flatMap((q) => [...q.a.map((a) => a.v.buffer), ...(q.indice ? [q.indice.buffer] : [])])).then(async (R) => {
    const nuove = R.map((a) => { const g = new THREE.BufferGeometry(); for (const { nome, passo, v, norma } of a.vertici) g.setAttribute(nome, new THREE.BufferAttribute(v, passo, !!norma)); g.setIndex(new THREE.BufferAttribute(a.indice, 1)); g.computeBoundingSphere(); return conOmbra(conMagri(g, a.magri), a.ombra) })
    const vesti = nuove.map((g, k) => inverno(originali[k], true)), finti = new THREE.Group()
    nuove.forEach((g, k) => { const o = new THREE.Mesh(g, vesti[k]); o.receiveShadow = maglie[k].receiveShadow; finti.add(o) })
    await compila(finti).catch(() => {})
    maglie.forEach((o, k) => cambia(() => { o.geometry.dispose(); o.geometry = nuove[k]; o.material = vesti[k] }))
  }).catch((e) => console.warn('[ombre]', e))
  return G
}
