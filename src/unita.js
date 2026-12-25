// Sui telefoni deboli conta quante maglie si disegnano, più dei triangoli: casco, bastoni, scarponi e attacchi sono tanti
// pezzi piccoli, ognuno col suo materiale e disegnato due volte (anche nell'ombra). Qui diventano una maglia per pezzo rigido.
import * as THREE from 'three'
const TINTE = 24

/** Un materiale solo che si comporta come quelli di partenza: colore, lucido e neve si leggono dal vivo dagli originali, così l'armadio continua a funzionare. */
function tuttofare(S) {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, shadowSide: THREE.BackSide }); m.name = 'unita'
  m.onBeforeCompile = (q) => {
    q.uniforms.uTinte = { value: S.tinte }; q.uniforms.uFatture = { value: S.fatture }; q.uniforms.uNevi = { value: S.nevi }
    q.vertexShader = q.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 tinta; attribute float pezzo; uniform vec3 uTinte[${TINTE}]; uniform vec3 uFatture[${TINTE}]; varying vec3 vTin,vFat,vPz;`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nint qP=int(pezzo+.5); vTin=uTinte[qP]*tinta; vFat=uFatture[qP]; vPz=position;')
    q.fragmentShader = q.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vTin,vFat,vPz; uniform vec3 uNevi;
float casoN(vec3 p){ return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.5); }
float nubeN(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec2 e=vec2(0.,1.);
  return mix(mix(mix(casoN(i),casoN(i+e.yxx),f.x),mix(casoN(i+e.xyx),casoN(i+e.yyx),f.x),f.y),mix(mix(casoN(i+e.xxy),casoN(i+e.yxy),f.x),mix(casoN(i+e.xyy),casoN(i+e.yyy),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=vTin;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vFat.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vFat.y;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
float quN=vFat.z>1.5?uNevi.y:vFat.z>.5?uNevi.x:0.;
if(quN>.003){ float su=dot(normal,vec3(viewMatrix[1].x,viewMatrix[1].y,viewMatrix[1].z)), n=.3+.45*nubeN(vPz*34.);
  float neveQ=smoothstep(-.02,.1,n-(.86-.5*quN*(.82+.3*su)))*smoothstep(0.,.08,quN);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.96)*(.88+.2*(n-.3)),neveQ*.94); roughnessFactor=mix(roughnessFactor,.95,neveQ); }`)
  }
  m.customProgramCacheKey = () => 'unita'; return m
}

const adatto = (m) => !m.map && !m.normalMap && !m.transparent && (m.userData.neveQ || m.customProgramCacheKey === THREE.Material.prototype.customProgramCacheKey)

/** Unisce (o rimette com'erano) i pezzi rigidi dello sciatore: `gruppi` sono quelli i cui pezzi non si muovono uno rispetto all'altro. */
export class Unita {
  constructor(M) { this.M = M; this.mat = []; this.tinte = []; this.fatture = []; this.nevi = new THREE.Vector3(); this.fatti = new Map(); this.materiale = tuttofare(this) }
  indice(m) {
    let i = this.mat.indexOf(m); if (i >= 0) return i; if (this.mat.length >= TINTE) return -1
    i = this.mat.push(m) - 1; this.tinte[i] = m.color; this.fatture[i] = new THREE.Vector3(m.roughness, m.metalness, m.userData.neveQ === this.M.neve ? 1 : m.userData.neveQ === this.M.neveGiu ? 2 : 0)
    for (let k = this.mat.length; k < TINTE; k++) { this.tinte[k] ??= new THREE.Color(); this.fatture[k] ??= new THREE.Vector3() }
    return i
  }
  sciogli() { for (const F of this.fatti.values()) { F.o.visible = false; for (const [o, g] of F.pezzi) { if (g) o.geometry = g; else o.visible = true } } }
  /** Da chiamare dopo che ogni pezzo ha la sua geometria del livello. */
  unisci(gruppi) {
    for (const G of gruppi) {
      let F = this.fatti.get(G); const pezzi = G.children.filter((o) => o.isMesh && !o.userData.unita && o.visible && [o.material].flat().some(adatto)), firma = pezzi.map((o) => o.geometry.uuid).join()
      if (!F || F.firma !== firma) { // il modello vero può arrivare dopo: allora si rifà
        if (F) { G.remove(F.o); F.o.geometry.dispose(); this.fatti.delete(G) }
        F = this.cuci(G, pezzi); if (!F) continue; F.firma = firma; this.fatti.set(G, F); G.add(F.o)
      }
      F.o.visible = true; for (const [o, , resto] of F.pezzi) { if (resto) o.geometry = resto; else o.visible = false }
    }
  }
  cuci(G, lista) {
    if (lista.length < 2 && !Array.isArray(lista[0]?.material)) return null
    const pos = [], nor = [], tin = [], pez = [], idx = [], pezzi = [], v = new THREE.Vector3(), N = new THREE.Matrix3()
    for (const o of lista) {
      const g = o.geometry, A = g.attributes, I = g.index, tot = I ? I.count : A.position.count, piu = Array.isArray(o.material), restano = []
      o.updateMatrix(); N.getNormalMatrix(o.matrix)
      for (const q of piu ? g.groups : [{ start: 0, count: tot, materialIndex: 0 }]) {
        const m = piu ? o.material[q.materialIndex] : o.material, p = adatto(m) ? this.indice(m) : -1, fine = Math.min(tot, q.start + q.count)
        if (p < 0) { restano.push(q); continue }
        const nuovi = new Map(), C = m.vertexColors && A.color
        for (let k = q.start; k < fine; k++) {
          const i = I ? I.getX(k) : k; let n = nuovi.get(i)
          if (n === undefined) {
            nuovi.set(i, (n = pos.length / 3)); v.fromBufferAttribute(A.position, i).applyMatrix4(o.matrix); pos.push(v.x, v.y, v.z)
            v.fromBufferAttribute(A.normal, i).applyMatrix3(N).normalize(); nor.push(v.x, v.y, v.z); if (C) tin.push(C.getX(i), C.getY(i), C.getZ(i)); else tin.push(1, 1, 1); pez.push(p)
          }
          idx.push(n)
        }
      }
      if (!restano.length) { pezzi.push([o]); continue }
      if (restano.length === (piu ? g.groups.length : 1)) continue // niente da unire qui
      const r = new THREE.BufferGeometry(), ri = []; for (const k in A) r.setAttribute(k, A[k]) // della maglia con più materiali resta solo ciò che ha un disegno (la grafica dello sci)
      for (const q of restano) { r.addGroup(ri.length, q.count, q.materialIndex); for (let k = q.start; k < q.start + q.count; k++) ri.push(I ? I.getX(k) : k) }
      r.setIndex(ri); r.boundingSphere = g.boundingSphere; pezzi.push([o, g, r])
    }
    if (!idx.length) return null
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('tinta', new THREE.Float32BufferAttribute(tin, 3)); g.setAttribute('pezzo', new THREE.Float32BufferAttribute(pez, 1)); g.setIndex(idx)
    const o = new THREE.Mesh(g, this.materiale); o.castShadow = o.receiveShadow = true; o.userData.unita = true; o.frustumCulled = lista[0].frustumCulled; return { o, pezzi }
  }
}
