import {Box3,Group,Matrix4,Vector3} from 'three'

// Ogni esemplare conserva i suoi colpi e la canna corrente.
// La granata occupa una sola posizione dopo l'ultima arma.
export function prossima(A,lancio) {
  const oggetti=A.zaino??[]
  if(!oggetti.length)return null
  if(A.uso==='lancio' && lancio)return oggetti[0]
  return oggetti[oggetti.indexOf(A.arma)+1] ?? (lancio||oggetti[0])
}

export function elencoArmi(A){
  return (A?.zaino??[]).map((arma,i)=>({id:'arma'+i,arma}))
}

export function mostraArma(S,v,nomi){
  if(S.anteprima)S.anteprima.visible=false
  if(!v?.arma)return false
  const a=v.arma, A=S.S.R.extra.azione.armi
  S.box.querySelector('.che b').textContent=nomi[a.id].nome
  S.box.querySelector('.che .r').textContent=(A.zaino.indexOf(a)+1)+' / '+A.zaino.length+' · '+a.colpi+(a.colpi===1?' colpo':' colpi')
  S.bSi.firstElementChild.textContent='Equipaggia'
  const m=A.modello(a.id)
  const g=S.anteprima??=new Group()
  if(!g.parent) S.G.add(g)
  g.clear();g.visible=true
  const riempi=()=>{
    if(S.voci[S.i]!==v || !g.visible)return
    const o=new Group()
    for(const p of m.children)if(p.name!=='munizione'&&(p.isMesh||m.userData.pezzi?.[p.name]===p)){const c=p.clone(true);c.visible=true;o.add(c)}
    const b=new Box3().setFromObject(o)
    if(b.isEmpty())return
    const dim=b.getSize(new Vector3())
    o.position.copy(b.getCenter(new Vector3())).negate()
    g.add(o);g.position.set(0,.12,.19)
    g.scale.setScalar(Math.min(1.35,.405/Math.max(dim.x,dim.y,dim.z)))
    g.rotation.set(0,-Math.PI/2,.27,'ZXY')
  }
  if(m.children.length)riempi()
  else m.userData.pronto?.then(riempi,()=>{})
  return true
}

const P = new Vector3(), Q = new Vector3(), M = new Matrix4(), PASSO = .05, N = 28, S0 = -.6 // lungo l'arma: ventotto stazioni ogni cinque centimetri, dall'impugnatura
/** Dove si posa un'arma appesa alla schiena: sulla stoffa dello zaino com'è adesso (pieno o floscio, dritto o piegato col busto), come un'asta appoggiata su una gobba, senza toccare spalle e casco. */
export class Appoggio {
  constructor() { this.forme = new Map(); this.scelti = []; this.a = undefined; this.b = 0 }
  /** Quanto l'arma sporge verso la schiena, stazione per stazione: in piedi (di taglio, girata di `gira`) e da sdraiati (di piatto). */
  forma(id, g, gira) {
    let F = this.forme.get(id); if (F) return F; F = [0, 1].map(() => new Float32Array(N).fill(-1)); g.updateMatrixWorld(true); const inv = M.copy(g.matrixWorld).invert().clone(), giri = [[Math.cos(gira), Math.sin(gira)], [1, 0]]
    g.traverse((o) => { if (!o.isMesh || !o.visible || !o.material?.isMeshStandardMaterial) return; for (let q = o; q && q !== g; q = q.parent) if (!q.visible) return; const m = M.multiplyMatrices(inv, o.matrixWorld), p = o.geometry.attributes.position
      for (let i = 0; i < p.count; i++) { P.fromBufferAttribute(p, i).applyMatrix4(m); const k = Math.round((-P.z - S0) / PASSO); if (k < 0 || k >= N) continue; for (const j of [0, 1]) F[j][k] = Math.max(F[j][k], -(P.x * giri[j][0] + P.y * giri[j][1])) } })
    for (const f of F) { let prima = -1; for (let k = 0; k < N; k++) if (f[k] > -1) { if (prima >= 0) for (let i = prima + 1; i < k; i++) f[i] = f[prima] + (f[k] - f[prima]) * (i - prima) / (k - prima); prima = k } } // una canna liscia ha vertici solo ai capi
    if (F[0].some((x) => x > -1)) this.forme.set(id, F); return F
  }
  /** I punti dello zaino più in fuori sotto l'arma: si cercano una volta, poi si seguono solo quelli. */
  scegli(Z, inv, o, canna, lato, fuori, largo) {
    const m = Z.maglia, g = m.geometry, p = g.attributes.position, v = g.attributes.vuotoP, k = m.skeleton.bones.indexOf(Z.osso), T = M.copy(inv).multiply(m.matrixWorld).multiply(m.bindMatrixInverse).multiply(Z.osso.matrixWorld).multiply(m.skeleton.boneInverses[k]).multiply(m.bindMatrix), w = 1 - Z.pieno, alto = new Float32Array(N).fill(-9); this.scelti = new Array(N).fill(-1)
    for (let i = 0; i < p.count; i++) { P.set(p.getX(i) + v.getX(i) * w, p.getY(i) + v.getY(i) * w, p.getZ(i) + v.getZ(i) * w).applyMatrix4(T).sub(o); if (Math.abs(P.dot(lato)) > largo) continue; const s = Math.round((P.dot(canna) - S0) / PASSO), h = P.dot(fuori); if (s >= 0 && s < N && h > alto[s]) { alto[s] = h; this.scelti[s] = i } }
    this.di = { g, pieno: Z.pieno }
  }
  /** o: l'impugnatura all'altezza del petto; fuori: via dalla schiena. Restituisce { a, b }: quanto sta fuori l'impugnatura e quanto l'arma s'inclina lungo la canna. Tutto nelle coordinate del corpo. */
  passo(tu, id, g, { o, canna, lato, fuori, gira, steso, testa, largo = .035 }, dt) {
    const Z = tu.zaino, m = Z?.maglia; if (!Z?.visible || !m || !Z.osso) { this.a = undefined; return null }
    const F = this.forma(id, g, gira), inv = (this.inv ??= new Matrix4()).copy(tu.gruppo.matrixWorld).invert(), bassa = steso > .5
    if (this.di?.g !== m.geometry || Math.abs(this.di.pieno - Z.pieno) > .08 || this.id !== id || this.bassa !== bassa) { this.id = id; this.bassa = bassa; this.scegli(Z, inv, o, canna, lato, fuori, largo) }
    const X = this.X ??= [], Y = this.Y ??= []; let n = 0, c = 0, quante = 0; const p = m.geometry.attributes.position, v = m.geometry.attributes.vuotoP, w = 1 - Z.pieno
    for (let s = 0; s < N; s++) {
      const e = F[0][s] + (F[1][s] - F[0][s]) * steso; if (F[0][s] <= -1) continue; let x = S0 + s * PASSO, h = x > .12 && x < .5 ? .15 : -9; c += x; quante++ // la spalla
      if (testa) { Q.copy(canna).multiplyScalar(x).add(o).sub(testa); const l = Q.dot(lato), t = Q.dot(canna), r = .165 * .165 - l * l - t * t; if (r > 0) h = Math.max(h, Math.sqrt(r) - Q.dot(fuori)) } // il casco
      const i = this.scelti[s]; if (i >= 0) { P.set(p.getX(i) + v.getX(i) * w, p.getY(i) + v.getY(i) * w, p.getZ(i) + v.getZ(i) * w); m.applyBoneTransform(i, P); P.applyMatrix4(m.matrixWorld).applyMatrix4(inv).sub(o); h = Math.max(h, P.dot(fuori)) }
      if (h > -1) { X[n] = x; Y[n++] = h + e }
    }
    if (n < 2) return null; c /= quante; let meglio = 9, a = 0, b = 0 // l'asta si ferma dove il suo mezzo sta più in basso senza bucare niente
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const q = Math.min(.25, Math.max(-.45, (Y[j] - Y[i]) / (X[j] - X[i]))); let k = -9; for (let z = 0; z < n; z++) k = Math.max(k, Y[z] - q * X[z]); if (k + q * c < meglio) { meglio = k + q * c; a = k; b = q } }
    a -= .005; const f = this.a === undefined ? 1 : 1 - Math.exp(-dt * 9); this.a = this.a === undefined ? a : this.a + (a - this.a) * f; this.b += (b - this.b) * f; return this
  }
}
