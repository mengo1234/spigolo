// Come si muove ogni parte di chi scia, per l'ingrandimento (src/nitidezza.js): testa, busto, braccia, gambe, sci e bastoncini, ognuna col suo passo fra un fotogramma e l'altro.
// Il corpo è fatto di stanghette con un raggio, ognuna attaccata al suo osso. Ogni punto dello schermo prende il passo delle stanghette che ha più vicino.
import * as THREE from 'three'

export const PARTI = 20
// osso, il figlio dove finisce (o quanto avanti, nelle coordinate dell'osso), raggio
const CORPO = [['Head', null, 0.17], ['Spine2', 'Neck', 0.17], ['Spine1', 'Spine2', 0.17], ['Spine', 'Spine1', 0.17], ['Pelvis', null, 0.19],
  ['L_UpperArm', 'L_Forearm', 0.07], ['R_UpperArm', 'R_Forearm', 0.07], ['L_Forearm', 'L_Hand', 0.06], ['R_Forearm', 'R_Hand', 0.06], ['L_Thigh', 'L_Calf', 0.1], ['R_Thigh', 'R_Calf', 0.1], ['L_Calf', 'L_Foot', 0.08], ['R_Calf', 'R_Foot', 0.08]]
const DORSO = [['Spine2', 1.5, 1.33], ['Spine1', 1.24, 1.16], ['Spine', 1.07, 0.92]] // lo zaino: a ogni altezza segue la vertebra a cui è cucito (metri, a riposo in piedi)
const nome = (n) => n.replace(/^Bip0?1[_ ]?/, '').replace(/ /g, '_'), A = new THREE.Vector3(), B = new THREE.Vector3(), M = new THREE.Matrix4(), K = new THREE.Matrix4()

export class PassiCorpo {
  constructor() {
    this.a = Array.from({ length: PARTI }, () => new THREE.Vector4()); this.b = Array.from({ length: PARTI }, () => new THREE.Vector4()); this.m = Array.from({ length: PARTI }, () => new THREE.Matrix4())
    this.prima = Array.from({ length: PARTI }, () => new THREE.Matrix4()); this.quante = 0; this.chi = null; this.pezzi = []
  }
  /** Le stanghette di questo corpo: si cercano una volta, e di nuovo quando arrivano i pezzi veri. */
  cerca(s) {
    const ossa = new Map(); for (const [n, o] of Object.entries(s.atleta?.B ?? {})) ossa.set(nome(n), o); const P = this.pezzi = []
    for (const [n, f, r] of CORPO) { const o = ossa.get(n), figlio = f && ossa.get(f); if (o) P.push({ o, figlio, r }) }
    const pelle = s.zaino?.pelle, S = pelle?.skeleton, k = s.zaino?.rapporto ?? 1; if (S) for (const [n, su, giu] of DORSO) { const i = S.bones.indexOf(ossa.get(n)); if (i < 0) continue; const nel = (y) => A.set(0, y * k, -0.23 * k).applyMatrix4(pelle.bindMatrix).applyMatrix4(S.boneInverses[i]).toArray(); P.push({ o: S.bones[i], da: nel(su), a: nel(giu), r: 0.17 }) }
    for (const q of s.piedi ?? []) P.push({ o: q, da: [0, 0.03, 0.85], a: [0, 0.03, -0.85], r: 0.09 })
    for (const q of s.bastoni ?? []) P.push({ o: q, da: [0, 0.05, 0], a: [0, -1.15, 0], r: 0.03 })
    P.length = Math.min(P.length, PARTI)
  }
  /** Prima di ricostruire: PV è la camera del fotogramma scorso, c quella di adesso. Torna quante parti valgono. */
  passo(s, c, PV, vale) {
    if (s.atleta !== this.chi || s.piedi !== this.piedi || s.zaino !== this.zaino) { this.chi = s.atleta; this.piedi = s.piedi; this.zaino = s.zaino; this.cerca(s); vale = false }
    let n = 0
    for (const q of this.pezzi) {
      const W = q.o.matrixWorld; if (Math.abs(W.determinant()) < 1e-12) { q.ora = false; continue }
      if (q.da) { A.fromArray(q.da).applyMatrix4(W); B.fromArray(q.a).applyMatrix4(W) } else { A.setFromMatrixPosition(W); if (q.figlio) B.setFromMatrixPosition(q.figlio.matrixWorld); else B.copy(A) }
      if (vale && q.ora) {
        A.applyMatrix4(c.matrixWorldInverse); B.applyMatrix4(c.matrixWorldInverse); this.a[n].set(A.x, A.y, A.z, q.r); this.b[n].set(B.x, B.y, B.z, 0)
        this.m[n].copy(PV).multiply(q.prima).multiply(K.copy(W).invert()).multiply(c.matrixWorld); n++ // da dove lo vedo adesso a dov'era sullo schermo di prima
      }
      (q.prima ??= M.clone()).copy(W); q.ora = true
    }
    return this.quante = n
  }
}

/** Chi è dentro una parte segue quella. Nel programma: il punto (nelle coordinate dell'occhio) torna dov'era insieme alle parti vicine; w = quanto è del corpo. */
export const PASSI_CORPO = /* glsl */`
  uniform vec4 uParteA[${PARTI}],uParteB[${PARTI}]; uniform mat4 uParteM[${PARTI}]; uniform int uParti;
  bool delCorpo(vec3 q,out vec4 era){ era=vec4(0.); float tot=0., meno=1.;
    for(int i=0;i<${PARTI};i++){ if(i>=uParti) break; vec3 a=uParteA[i].xyz, ab=uParteB[i].xyz-a; float d=length(q-a-ab*clamp(dot(q-a,ab)/max(dot(ab,ab),1e-5),0.,1.))-uParteA[i].w; meno=min(meno,d);
      float w=exp(-d*70.); tot+=w; era+=w*(uParteM[i]*vec4(q,1.)); }
    era/=max(tot,1e-9); return meno<.10; }`
