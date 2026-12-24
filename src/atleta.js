// Lo sciatore è una persona vera (modelli Microsoft Rocketbox, licenza MIT) vestita da sci.
// Si muove sulle articolazioni calcolate dal tuo corpo: caviglie e mani arrivano esattamente lì.
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { limita } from './corpo.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), M4 = new THREE.Matrix4()
const terna = (x, y) => { const a = x.clone().normalize(), z = V().crossVectors(a, y).normalize(), u = V().crossVectors(z, a); return Q().setFromRotationMatrix(M4.makeBasis(a, u, z)) }
const ternaY = (y, x) => { const b = y.clone().normalize(), z = V().crossVectors(x, b).normalize(), a = V().crossVectors(b, z); return Q().setFromRotationMatrix(M4.makeBasis(a, b, z)) }
const MODELLI = {}
export const atletiPronti = Promise.all(['tu', 'maestro'].map(async (n) => { MODELLI[n] = (await new GLTFLoader().loadAsync(`${import.meta.env.BASE_URL}atleti/${n}.gltf`)).scene }))

export class Atleta {
  /** colori: { giacca, spalle, pantaloni, guanti } */
  constructor(tipo, colori) {
    const g = this.gruppo = new THREE.Group(), m = clone(MODELLI[tipo]); g.add(m); m.rotation.y = Math.PI; g.updateMatrixWorld(true)
    const B = this.B = {}; m.traverse((o) => { if (o.isBone) B[o.name] = o })
    // Stessa lunghezza di gamba dello sciatore che calcola la fisica.
    const dist = (a, b) => B[a].getWorldPosition(V()).distanceTo(B[b].getWorldPosition(V()))
    const scala = 0.87 / (dist('L_Thigh', 'L_Calf') + dist('L_Calf', 'L_Foot')); m.scale.multiplyScalar(scala); g.updateMatrixWorld(true)
    this.scala = scala
    this.tinta = { value: new THREE.Vector4(1, 0.05, 0.03, 0) }; this.scelta = { value: 0 }
    m.traverse((o) => { if (o.isSkinnedMesh) this.vesti(o, colori) })
    const L = this.legame = {}; for (const [n, b] of Object.entries(B)) L[n] = { q: b.getWorldQuaternion(Q()), p: b.getWorldPosition(V()), l: b.quaternion.clone() }
    const dir = (a, b) => L[b].p.clone().sub(L[a].p).normalize(); this.radice = B.Pelvis.parent; this.rq = this.radice.getWorldQuaternion(Q()).invert()
    const X = V(1, 0, 0), R = this.riposo = {}
    for (const s of ['L', 'R']) {
      R[s + 'cos'] = ternaY(dir(`${s}_Thigh`, `${s}_Calf`), X).invert(); R[s + 'tib'] = ternaY(dir(`${s}_Calf`, `${s}_Foot`), X).invert()
      const om = dir(`${s}_UpperArm`, `${s}_Forearm`), av = dir(`${s}_Forearm`, `${s}_Hand`), cer = V().crossVectors(om, av).normalize(); R[s + 'om'] = ternaY(om, cer).invert(); R[s + 'av'] = ternaY(av, cer).invert(); R[s + 'cer'] = cer
      // Dita chiuse sull'impugnatura del bastone.
      const asse = dir(`${s}_Finger4`, `${s}_Finger1`), segno = s === 'R' ? 1 : -1, palmo = V().crossVectors(asse, dir(`${s}_Hand`, `${s}_Finger2`)).normalize().multiplyScalar(segno)
      for (let d = 0; d <= 4; d++) for (let j = 0; j < 3; j++) {
        const n = `${s}_Finger${d}${j || ''}`, b = B[n]; if (!b) continue
        const a = d ? asse.clone() : palmo.clone().cross(asse).multiplyScalar(-1).lerp(asse, 0.25).normalize(), ang = d ? [62, 82, 48][j] : [18, 30, 34][j]
        b.quaternion.copy(Q().setFromAxisAngle(a.applyQuaternion(L[b.parent.name].q.clone().invert()).normalize(), segno * (d ? 1 : -1) * ang * Math.PI / 180)).multiply(L[n].l)
      }
    }
    this.lun = { cos: L.L_Thigh.p.distanceTo(L.L_Calf.p), tib: L.L_Calf.p.distanceTo(L.L_Foot.p), om: L.L_UpperArm.p.distanceTo(L.L_Forearm.p), av: L.L_Forearm.p.distanceTo(L.L_Hand.p) }
    this.palmi = [V(), V()]; this.cima = V()
  }

  vesti(o, C) {
    o.castShadow = o.receiveShadow = true; o.frustumCulled = false
    o.material = o.material.clone(); o.geometry = o.geometry.clone()
    const m = o.material; m.metalness = 0; if (m.map) m.map.anisotropy = 8
    if (m.name === 'capelli') { o.visible = false; return } // stanno sotto il casco
    const S = o.skeleton.bones, si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight, a = new Float32Array(si.count * 4)
    for (let i = 0; i < si.count; i++) for (let j = 0; j < 4; j++) { // giacca, pantaloni, guanti, piedi: sfumati dai pesi delle ossa
      const n = S[si.getComponent(i, j)].name, w = sw.getComponent(i, j)
      const k = /Foot|Toe/.test(n) ? 3 : /Thigh|Calf/.test(n) ? 1 : /Hand|Finger/.test(n) ? 2 : /Head|Eye|Jaw|Lip|Brow|Cheek|Mouth|Tongue|Nose|Eyelid|MH|MNostril|MJaw|MMiddle|MUpper|MLower|MRight|MLeft|MTongue|MMouth|MInner|MOuter/.test(n) ? -1 : 0
      if (k >= 0) a[i * 4 + k] += w
    }
    o.geometry.setAttribute('zona', new THREE.BufferAttribute(a, 4))
    const col = (c) => ({ value: new THREE.Color(c) }), inv = (1 / this.scala).toFixed(4)
    m.onBeforeCompile = (q) => {
      Object.assign(q.uniforms, { cG: col(C.giacca), cS: col(C.spalle), cP: col(C.pantaloni), cM: col(C.guanti), tinta: this.tinta, scelta: this.scelta })
      q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 zona; varying vec4 vZ; varying vec3 vB;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vZ=zona; vB=position;
          // il tessuto sta staccato dal corpo: giacca imbottita, pantaloni comodi
          transformed+=normal*(zona.x*.034+zona.y*.024+zona.z*.007-zona.w*.012)*${inv};`)
      q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 cG,cS,cP,cM; uniform vec4 tinta; uniform float scelta; varying vec4 vZ; varying vec3 vB;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          float fianchi=step(.5,vZ.x+vZ.y)*(1.-smoothstep(.985,.992,vB.y)); // sotto l'orlo della giacca sono pantaloni
          float zg=step(.5,vZ.x)*(1.-fianchi), zp=max(step(.5,vZ.y+vZ.w),fianchi), zm=step(.5,vZ.z);
          { float alto=smoothstep(1.30,1.34,vB.y); vec3 g=mix(cG,cS,alto); g*=1.-.16*pow(abs(sin(vB.y*46.)),18.)*(1.-alto); // trapuntature
            g=mix(g,cS*.6,(1.-step(.006,abs(vB.x)))*step(0.,vB.z)); // cerniera
            float trama=.93+.07*fract(sin(dot(floor(vB.xy*520.),vec2(12.9,78.2)))*437.5);
            diffuseColor.rgb=mix(diffuseColor.rgb,g*trama,zg); diffuseColor.rgb=mix(diffuseColor.rgb,cP*trama,zp); diffuseColor.rgb=mix(diffuseColor.rgb,cM,zm); }`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          { float vestito=max(zg,zp); // grinze della stoffa
            float h=sin(vB.y*62.+sin(vB.x*27.)*2.2)*.5+sin(vB.y*131.+vB.x*48.+vB.z*30.)*.28+sin(vB.x*88.-vB.z*71.)*.16;
            vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition); vec3 r1=cross(py,normal), r2=cross(normal,px); float det=dot(px,r1);
            normal=normalize(abs(det)*normal-sign(det)*(dFdx(h)*r1+dFdy(h)*r2)*.0034*vestito); }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.55,max(zg,zp));')
        .replace('#include <opaque_fragment>', `{ float acc = scelta<.5?0.: scelta<1.5?zp: scelta<2.5?zg: scelta<3.5?zm: scelta<4.5?0.: scelta<5.5?1.: scelta<6.5?zp*step(0.,vB.x):zp*step(vB.x,0.);
          float w=acc*tinta.a, b=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.); outgoingLight=mix(outgoingLight,tinta.rgb*(.35+dot(outgoingLight,vec3(.6))),w*.62)+tinta.rgb*b*w*1.3; }
          #include <opaque_fragment>`)
    }
    m.customProgramCacheKey = () => 'sci' + inv
  }

  /** Accende la parte da correggere. */
  evidenzia(parte, forza, bene) { this.scelta.value = { gambe: 1, busto: 2, mani: 3, tutto: 5, gambaS: 6, gambaD: 7 }[parte] ?? 0; const t = this.tinta.value; bene ? t.set(0.06, 0.85, 0.3, forza) : t.set(1, 0.06, 0.03, forza) }

  osso(n, D) {
    const b = this.B[n], pa = this.W[b.parent.name], q = D.clone().multiply(this.legame[n].q), pq = pa ? pa.q : this.rq.clone().invert()
    b.quaternion.copy(pq.clone().invert().multiply(q)); this.W[n] = { q, D, p: pa ? this.posto(n, b.parent.name) : this.W0 }; return this.W[n]
  }
  posto(n, padre) { const P = this.W[padre], L = this.legame; return L[n].p.clone().sub(L[padre].p).applyQuaternion(P.D).add(P.p) }
  piega(a, c, l1, l2, polo) {
    const d = c.clone().sub(a), D = limita(d.length(), 0.08, (l1 + l2) * 0.9992); d.normalize(); const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - x * x))
    const v = polo.clone().sub(a), n = v.addScaledVector(d, -v.dot(d)); if (n.lengthSq() < 1e-8) n.set(0, 0, -1); n.normalize()
    return { mezzo: a.clone().addScaledVector(d, x).addScaledVector(n, h), fine: a.clone().addScaledVector(d, D), n, d }
  }
  locale(p, padre) { const P = this.W[padre], b = this.radice.getWorldScale(V()).x / (this.gruppo.getWorldScale(V()).y || 1); return p.clone().sub(P.p).applyQuaternion(P.q.clone().invert()).divideScalar(Math.abs(b) || 1) }

  /** J, nelle coordinate dello sciatore: anche, petto, assB, assS, cav[2], ginocchia[2], gomiti[2], manine[2], testa (rotazione). */
  applica(J) {
    const R = this.riposo, W = this.W = {}, L = this.legame, U = V(0, 1, 0), X = V(1, 0, 0)
    this.gruppo.updateMatrixWorld(true)
    const su = J.petto.clone().sub(J.anche).normalize(), qB = terna(J.assB, U.clone().lerp(su, 0.35).normalize()), qS = terna(J.assS, su), an = J.anche.clone().addScaledVector(su, 0.02)
    this.W0 = an.clone(); this.B.Pelvis.position.copy(this.radice.worldToLocal(this.gruppo.localToWorld(an.clone())))
    this.osso('Pelvis', qB); this.osso('Spine', qB.clone().slerp(qS, 0.25)); this.osso('Spine1', qB.clone().slerp(qS, 0.65)); this.osso('Spine2', qS)
    const qT = Q().setFromEuler(J.testa)
    this.osso('Neck', qS.clone().slerp(qT, 0.5)); this.osso('Head', qT)
    for (const [i, s] of ['L', 'R'].entries()) {
      const H = L[s + '_Thigh'].p.clone().sub(L.Pelvis.p).applyQuaternion(qB).add(an)
      const k = this.piega(H, J.cav[i], this.lun.cos, this.lun.tib, J.ginocchia[i].clone().add(V(0, 0, -0.25))), cer = V().crossVectors(k.d, k.n).normalize()
      this.osso(s + '_Thigh', ternaY(k.mezzo.clone().sub(H), cer).multiply(R[s + 'cos'])); this.B[s + '_Thigh'].position.copy(this.locale(H, this.B[s + '_Thigh'].parent.name)); W[s + '_Thigh'].p = H
      this.osso(s + '_Calf', ternaY(k.fine.clone().sub(k.mezzo), cer).multiply(R[s + 'tib'])); W[s + '_Calf'].p = k.mezzo
      const fw = V(0, 0, -1).applyQuaternion(qB).setY(0).normalize(), qp = terna(V().crossVectors(fw, U), U)
      this.osso(s + '_Foot', qp); W[s + '_Foot'].p = k.fine; this.osso(s + '_Toe0', qp)
      // Braccio
      const c0 = L[s + '_Clavicle'].p.clone().sub(L.Spine2.p).applyQuaternion(qS).add(W.Spine2.p)
      this.osso(s + '_Clavicle', qS); W[s + '_Clavicle'].p = c0
      const S = this.posto(s + '_UpperArm', s + '_Clavicle'), b = this.piega(S, J.manine[i], this.lun.om, this.lun.av, J.gomiti[i])
      const cb = V().crossVectors(b.mezzo.clone().sub(S), b.fine.clone().sub(b.mezzo)); if (cb.length() < 0.004) cb.copy(R[s + 'cer']); cb.normalize()
      const qa = ternaY(b.fine.clone().sub(b.mezzo), cb).multiply(R[s + 'av'])
      this.osso(s + '_UpperArm', ternaY(b.mezzo.clone().sub(S), cb).multiply(R[s + 'om'])); this.osso(s + '_Forearm', qa); this.osso(s + '_Hand', qa); W[s + '_Hand'].p = b.fine
      this.palmi[i].copy(L[s + '_Finger2'].p).sub(L[s + '_Hand'].p).applyQuaternion(qa).multiplyScalar(0.8).add(b.fine)
    }
    this.cima.copy(this.posto('Head', 'Neck'))
  }
}
