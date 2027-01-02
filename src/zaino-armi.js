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
const LARGO = .02, NL = 16, TA = new Vector3(), TB = new Vector3(), TC = new Vector3() // di traverso: sedici strisce da due centimetri
/** Passa su tutta la superficie di una maglia a passi più fini delle strisce: posto(i, v) mette il vertice, vedi(punto, i) lo guarda. */
function stendi(g, posto, vedi) {
  const I = g.index?.array, n = I ? I.length : g.attributes.position.count, da = g.drawRange.start, fine = Math.min(n, da + g.drawRange.count)
  for (let j = da; j + 2 < fine; j += 3) { const a = I ? I[j] : j, b = I ? I[j + 1] : j + 1, c = I ? I[j + 2] : j + 2; posto(a, TA); posto(b, TB); posto(c, TC); const q = Math.min(60, Math.ceil(Math.sqrt(Math.max(TA.distanceToSquared(TB), TB.distanceToSquared(TC), TC.distanceToSquared(TA))) / (LARGO * .9)))
    vedi(TA, a); vedi(TB, b); vedi(TC, c); if (q > 1) for (let u = 0; u <= q; u++) for (let v = 0; v <= q - u; v++) vedi(P.copy(TA).multiplyScalar(1 - (u + v) / q).addScaledVector(TB, u / q).addScaledVector(TC, v / q), u >= v ? (u > q / 2 ? b : a) : v > q / 2 ? c : a) }
}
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
  /** La sagoma vera, di lungo e di traverso, con l'arma in piedi (da sdraiati si tiene in mano). La cinghia è molle: non tiene su niente. */
  griglia(F, g, gira) {
    if (F.griglia) return F.griglia; g.updateMatrixWorld(true); const inv = M.copy(g.matrixWorld).invert().clone(), c = Math.cos(gira), k = Math.sin(gira), E = new Float32Array(N * NL).fill(-9); g.traverse((o) => { if (!o.isMesh || !o.visible || !o.material?.isMeshStandardMaterial || /cinghia|tessuto|corda|cuoio/.test(o.name)) return; for (let q = o; q && q !== g; q = q.parent) if (!q.visible) return; const m = M.multiplyMatrices(inv, o.matrixWorld).clone(), p = o.geometry.attributes.position
      stendi(o.geometry, (i, v) => v.fromBufferAttribute(p, i).applyMatrix4(m), (v) => { const s = Math.round((-v.z - S0) / PASSO), l = Math.floor((c * v.y - k * v.x) / LARGO) + NL / 2; if (s < 0 || s >= N || l < 0 || l >= NL) return; const e = -(v.x * c + v.y * k); if (e > E[s * NL + l]) E[s * NL + l] = e }) }); return F.griglia = E
  }
  /** Mentre l'arma esce dallo zaino si preparano le sue misure, un pezzo a fotogramma: quando è appesa sono già pronte. */
  prepara(id, g, gira) { const F = this.forme.get(id); if (!F) this.forma(id, g, gira); else this.griglia(F, g, gira) }
  /** Dove lo zaino e l'arma si toccano, stazione per stazione: si confrontano quadretto per quadretto (il punto più in fuori dell'arma e quello dello zaino di solito non si incontrano). Si cerca una volta, poi si seguono solo quei punti. */
  scegli(Z, inv, o, canna, lato, fuori, E) {
    const m = Z.maglia, g = m.geometry, p = g.attributes.position, v = g.attributes.vuotoP, k = m.skeleton.bones.indexOf(Z.osso), T = M.copy(inv).multiply(m.matrixWorld).multiply(m.bindMatrixInverse).multiply(Z.osso.matrixWorld).multiply(m.skeleton.boneInverses[k]).multiply(m.bindMatrix).clone(), w = 1 - Z.pieno, H = new Float32Array(N * NL).fill(-9), chi = new Int32Array(N * NL).fill(-1); this.scelti = new Array(N).fill(-1); this.sopra = new Float32Array(N)
    const posto = (i, q) => q.set(p.getX(i) + v.getX(i) * w, p.getY(i) + v.getY(i) * w, p.getZ(i) + v.getZ(i) * w).applyMatrix4(T).sub(o)
    stendi(g, posto, (q, i) => { const s = Math.round((q.dot(canna) - S0) / PASSO), l = Math.floor(q.dot(lato) / LARGO) + NL / 2; if (s < 0 || s >= N || l < 0 || l >= NL) return; const h = q.dot(fuori), c = s * NL + l; if (h > H[c]) { H[c] = h; chi[c] = i } })
    for (let s = 0; s < N; s++) { let alto = -5; for (let l = 0; l < NL; l++) { const c = s * NL + l; if (E[c] > -5 && H[c] + E[c] > alto) { alto = H[c] + E[c]; this.scelti[s] = chi[c] } } if (this.scelti[s] >= 0) this.sopra[s] = alto - posto(this.scelti[s], Q).dot(fuori) } // quanto l'arma sta sopra quel punto
    this.di = { g, pieno: Z.pieno }
  }
  /** o: l'impugnatura all'altezza del petto; fuori: via dalla schiena. Restituisce { a, b }: quanto sta fuori l'impugnatura e quanto l'arma s'inclina lungo la canna. Tutto nelle coordinate del corpo. */
  passo(tu, id, g, { da, o, canna, lato, fuori, gira, steso, testa }, dt) {
    if (da) { this.a = this.id = undefined; this.b = 0 } // da: misura da capo, e ci si arriva subito
    const Z = tu.zaino, m = Z?.maglia; if (!Z?.visible || !m || !Z.osso) { this.a = undefined; return null }
    const F = this.forma(id, g, gira), inv = (this.inv ??= new Matrix4()).copy(tu.gruppo.matrixWorld).invert()
    if (this.di?.g !== m.geometry || Math.abs(this.di.pieno - Z.pieno) > .08 || this.id !== id) { this.id = id; this.scegli(Z, inv, o, canna, lato, fuori, this.griglia(F, g, gira)) }
    const X = this.X ??= [], Y = this.Y ??= []; let n = 0, c = 0, quante = 0; const p = m.geometry.attributes.position, v = m.geometry.attributes.vuotoP, w = 1 - Z.pieno
    for (let s = 0; s < N; s++) {
      const e = F[0][s] + (F[1][s] - F[0][s]) * steso; if (F[0][s] <= -1) continue; let x = S0 + s * PASSO, h = x > .12 && x < .5 ? (steso > .5 ? .15 : x < .32 ? .27 : x < .4 ? .23 : .17) : -9; c += x; quante++ // la spalla
      if (testa) { Q.copy(canna).multiplyScalar(x).add(o).sub(testa); const l = Q.dot(lato), t = Q.dot(canna), r = .165 * .165 - l * l - t * t; if (r > 0) h = Math.max(h, Math.sqrt(r) - Q.dot(fuori)) } // il casco
      const i = this.scelti[s]; if (i >= 0) { P.set(p.getX(i) + v.getX(i) * w, p.getY(i) + v.getY(i) * w, p.getZ(i) + v.getZ(i) * w); m.applyBoneTransform(i, P); P.applyMatrix4(m.matrixWorld).applyMatrix4(inv).sub(o); h = Math.max(h, P.dot(fuori) + this.sopra[s] - e) }
      if (h > -1) { X[n] = x; Y[n++] = h + e }
    }
    if (n < 2) return null; c /= quante; let meglio = 9, a = 0, b = 0 // l'asta si ferma dove il suo mezzo sta più in basso senza bucare niente
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const q = Math.min(.25, Math.max(-.45, (Y[j] - Y[i]) / (X[j] - X[i]))); let k = -9; for (let z = 0; z < n; z++) k = Math.max(k, Y[z] - q * X[z]); if (k + q * c < meglio) { meglio = k + q * c; a = k; b = q } }
    a -= .012; // la stoffa cede un poco
    const f = this.a === undefined ? 1 : 1 - Math.exp(-dt * 9); this.a = this.a === undefined ? a : this.a + (a - this.a) * f; this.b += (b - this.b) * f; if (da) this.id = undefined /* da appesa si rimisura, a corpo fermo */; return this
  }
}
