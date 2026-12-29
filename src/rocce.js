// Le rocce scolpite (strumenti/rocce.py): tre massi e tre affioramenti, ognuno a tre distanze, con direzioni, ombra, neve e spigoli in una carta sola.
// Gli affioramenti danno corpo alle pareti e alle creste, che nel terreno sono solo pendio dipinto. Sono metodi di Paesaggio (src/paesaggio.js).
import * as THREE from 'three'
import { serieNelCampo } from './fuori-dal-campo.js'
import { GLSL_GNEISS, tramaGneiss } from './pietra.js'
import { GLSL_NEVE, tramaNeve } from './trame-neve.js'
import { GLSL_ROCCIA } from './paesaggio.js'
import { NATURA, NEVE_FINE } from './natura.js'
import { posaAffioramento } from './sagome.js'
import { GLSL_NEVE_SOPRA, conNeveSopra, luccica } from './neve-sopra.js'

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const caso = (x, z) => { const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n) }
function rumore(x, z) { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (caso(i, j) * (1 - a) + caso(i + 1, j) * a) * (1 - b) + (caso(i, j + 1) * (1 - a) + caso(i + 1, j + 1) * a) * b }

/** Scarica maglie e carte. Senza rete si resta con i massi calcolati di src/pietra.js. */
export async function scaricaRocce(base) {
  const d = base.replace(/[^/]*\/$/, '') + 'rocce/'
  try {
    const [J, b] = await Promise.all([fetch(d + 'rocce.json').then((r) => (r.ok ? r.json() : null)), fetch(d + 'rocce.bin').then((r) => (r.ok ? r.arrayBuffer() : null))])
    if (!J || !b) return null
    const carta = (n) => { const t = new THREE.TextureLoader().load(d + n); t.flipY = false; t.anisotropy = 4; return t }
    return { J, b, direzioni: carta('direzioni.webp'), tinte: carta('tinte.webp') }
  } catch { return null }
}
/** Normali medie anche dove la carta e' cucita: la neve non mostra i tagli. */
function lisciaNormali(g) {
  g.computeVertexNormals(); const p = g.attributes.position.array, n = g.attributes.normal.array, m = new Map()
  for (let i = 0; i < p.length; i += 3) { const k = `${p[i].toFixed(3)},${p[i + 1].toFixed(3)},${p[i + 2].toFixed(3)}`, q = m.get(k) ?? [0, 0, 0, []]; for (let a = 0; a < 3; a++) q[a] += n[i + a]; q[3].push(i); m.set(k, q) }
  for (const [a, b, c, l] of m.values()) { const L = Math.hypot(a, b, c) || 1; for (const i of l) { n[i] = a / L; n[i + 1] = b / L; n[i + 2] = c / L } }
}
/** I becchi: dove la maglia, semplificandosi, ha lasciato una punta sottile, il vertice torna verso i vicini. I piani e gli spigoli lunghi restano dove sono. */
function smussaBecchi(g, forza) {
  const p = g.attributes.position.array, I = g.index.array, di = new Int32Array(p.length / 3), m = new Map(), Q = [], V = []
  for (let i = 0; i < di.length; i++) { const k = `${p[i * 3].toFixed(4)},${p[i * 3 + 1].toFixed(4)},${p[i * 3 + 2].toFixed(4)}`; let j = m.get(k); if (j === undefined) { m.set(k, (j = Q.length)); Q.push([p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]); V.push(new Set()) } di[i] = j }
  for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) { const a = di[I[t + e]], b = di[I[t + (e + 1) % 3]]; if (a !== b) { V[a].add(b); V[b].add(a) } }
  for (let giro = 0; giro < 2; giro++) {
    const N = Q.map((q, i) => { const v = V[i]; if (v.size < 3) return q; const c = [0, 0, 0]; let l = 0; for (const j of v) { for (let a = 0; a < 3; a++) c[a] += Q[j][a] / v.size; l += Math.hypot(Q[j][0] - q[0], Q[j][1] - q[1], Q[j][2] - q[2]) / v.size }
      const k = forza * smooth(0.22, 0.62, Math.hypot(c[0] - q[0], c[1] - q[1], c[2] - q[2]) / (l || 1)); return q.map((x, a) => x + (c[a] - x) * k) })
    for (let i = 0; i < Q.length; i++) Q[i] = N[i]
  }
  for (let i = 0; i < di.length; i++) p.set(Q[di[i]], i * 3)
}
/** Le maglie: [forma][livello]. */
export function maglieRocce({ J, b }) {
  return J.forme.map((f) => f.livelli.map(([da, nv, ni], l) => {
    const q = new Uint16Array(b, da, nv * 5), I = new Uint16Array(b, da + nv * 10, ni).slice(), p = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), g = new THREE.BufferGeometry()
    for (let i = 0; i < nv; i++) { for (let a = 0; a < 3; a++) p[i * 3 + a] = (q[i * 5 + a] / 65535 - 0.5) * 2 * J.estensione; for (let a = 0; a < 2; a++) uv[i * 2 + a] = q[i * 5 + 3 + a] / 65535 }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(I, 1)); if (l < 2) smussaBecchi(g, l ? 0.4 : 0.6); lisciaNormali(g); return g
  }))
}

/** Gneiss vero addosso alle forme scolpite. «suolo» (pendenza x, pendenza z, quota) dice alla neve fin dove risalire sul piede. */
export function materialeRocce(mondo, { direzioni, tinte }) {
  const U = mondo.paesaggio.U, m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0, envMapIntensity: 0.55 }); m.shadowSide = THREE.BackSide; m.defines = { USE_UV: '' }
  m.onBeforeCompile = (s) => {
    conNeveSopra(s); Object.assign(s.uniforms, { uRoccia: U.uRoccia, uRumore: U.uRumore, uGneiss: { value: tramaGneiss() }, uNeve: { value: tramaNeve() }, uNeveFine: NEVE_FINE, uDirezioni: { value: direzioni }, uTinte: { value: tinte } })
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 suolo, curva; varying vec3 vM, vL, vPiano, vTonda; varying float vSu, vNeve; varying mat3 vG;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        mat4 MM=modelMatrix*instanceMatrix; float gr_=length(MM[0].xyz); vG=mat3(MM)/gr_; vec3 dove_=MM[3].xyz; vTonda=vG*normal;
        vM=(MM*vec4(position,1.)).xyz;
        // la coltre ha un corpo: dove la pietra regge si alza di qualche centimetro, piu' alta sottovento, e muore in pendenza
        { float regge_=smoothstep(.52,.93,vTonda.y), onda_=.5+.5*sin(vM.x*1.9+1.4*sin(vM.z*1.3))*sin(vM.z*2.3+vM.y*1.7); vNeve=clamp(regge_*(.50+.42*onda_+.30*dot(vTonda.xz,vec2(-.8,.6))),0.,1.);
          float alta_=.095*min(gr_,1.5)*vNeve; vM.y+=alta_; transformed+=(vec3(0.,1.,0.)*vG)*alta_/gr_; }
        vL=position*gr_+fract(dove_*.137)*17.;                 // gli strati della trama seguono quelli scolpiti
        vPiano=normalize(vec3(-suolo.x,1.,-suolo.y)); { vec2 q_=vM.xz-dove_.xz; vSu=(vM.y-suolo.z-dot(suolo.xy,q_)-dot(curva,vec3(q_*q_,q_.x*q_.y)))*vPiano.y; }`)
      .replace('#include <shadowmap_vertex>', '#if defined(USE_SHADOWMAP)\nworldPosition.xyz+=normalize(vG*normal)*.08;\n#endif\n#include <shadowmap_vertex>')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D uDirezioni, uTinte; varying vec3 vM, vL, vPiano, vTonda; varying float vSu, vNeve; varying mat3 vG;\n${GLSL_ROCCIA}\n${GLSL_GNEISS}\n${GLSL_NEVE}\n${GLSL_NEVE_SOPRA}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 nl=normalize(texture2D(uDirezioni,vUv).xyz*2.-1.), tin=texture2D(uTinte,vUv).xyz, nw=normalize(vG*nl), dn, d2, d3=vec3(0.); float lon=length(vViewPosition), presso=1.-smoothstep(7.,24.,lon);
        vec2 s1=strato(vL,nl,1./3.4,dn), s2=strato(vL*vec3(.30,1.7,.30)+3.7,nl,1./1.5,d2), st=s1*.66+s2*.34;   // la seconda e' stirata: le fasce chiare e scure dello gneiss
        vec4 rr=texture2D(uRumore,vM.xz/7.+vM.y*.05), r3=texture2D(uRumore,(vM.xz+vM.y)/1.9);
        if(presso>0. && uNeveFine>.5){ vec2 s3=strato(vL.zyx*vec3(-1.,1.,1.)+1.9,nl.zyx*vec3(-1.,1.,1.),1./.36,d3); st+=(s3-.5)*vec2(.55,.34)*presso; d3*=presso; }
        st.x=(st.x-.48)*1.2+.49+(texture2D(uRumore,(vL.xz+vL.yy*vec2(.7,.4))/.31).b-.5)*.16*presso; float ruvido=(st.x-.5)*.35+(r3.b-.5)*.35, spigolo_=tin.z-.5;
        float mezza=smoothstep(35.,130.,lon); st.x=mix(st.x,.56,mezza*.6); vec3 sasso_=tintaSasso(st,marmo(vM.xz),rr.b*.8+.2*nw.y)*vec3(1.16,1.19,1.24)+vec3(.012,.012,.013);
        sasso_*=1.+clamp(spigolo_*2.2,-.55,.75);                                              // spigoli battuti piu' chiari, fughe scure
        sasso_=mix(sasso_,sasso_*vec3(1.22,.98,.74),smoothstep(.50,.72,rr.g*.6+r3.r*.4)*.4);   // colate di ruggine
        float grani_=1.-smoothstep(2.5,7.,lon); if(grani_>.01){ vec3 al=abs(nl)*vec3(1.,1.15,1.); vec2 g_=al.y>max(al.x,al.z)?vL.xz:al.x>al.z?vL.zy:vL.xy; vec4 t1=texture2D(uRumore,g_/.115), t2=texture2D(uRumore,g_.yx/.047+.3);   // da vicinissimo: quarzo, feldspato e mica, coi grani allungati negli strati
          float chiari=smoothstep(.52,.68,t1.g*.6+t2.a*.4), scuri=smoothstep(.54,.70,t1.a*.55+t2.g*.45); sasso_*=1.+grani_*(.34*chiari-.36*scuri+.22*(t2.b-.5)); d3+=grani_*.32*vec3(t1.g-t2.a,t2.g-.5,t1.a-t2.b); }
        // la neve scolpita ha il bordo netto e sbriciolato; attorno una spolverata sugli appigli
        float bordo_=1.-abs(tin.y*2.-1.), briciole=(r3.g-.5)*.7+ruvido*.8+(texture2D(uRumore,vM.xz/.43+vM.y*.7).a-.5)*.7*presso, a_=vNeve;
        // il disegno dell'orlo: letto di fronte alla faccia, cosi' sulle pareti ripide non si stira in frange
        { vec3 to_=normalize(vTonda); float oriz_=smoothstep(.55,.85,to_.y), lato_=smoothstep(.35,.65,to_.x*to_.x/max(to_.x*to_.x+to_.z*to_.z,1e-4)); vec4 g1_=mix(mix(texture2D(uRumore,vM.xy/1.3),texture2D(uRumore,vM.zy/1.3),lato_),texture2D(uRumore,vM.xz/1.3),oriz_);
          a_+=(g1_.a-.5)*.20+(g1_.g-.5)*.10; if(presso>0.){ vec4 g2_=mix(mix(texture2D(uRumore,vM.xy/.29),texture2D(uRumore,vM.zy/.29),lato_),texture2D(uRumore,vM.xz/.29),oriz_); a_+=(g2_.a-.5)*.055*presso; } }
        // la neve scolpita resta solo dove il piano la regge; il resto e' la coltre alzata qui sopra, che finisce con un orlo a briciole
        float nv=smoothstep(.40,.60,tin.y+briciole*bordo_)*smoothstep(.02,.16,a_); nv=max(nv,smoothstep(.28,.32,a_));
        float spolvero_=smoothstep(.70,.84,s2.x*.42+max(0.,nw.y)*.62+(r3.a-.5)*.34)*.8*smoothstep(.22,.55,nw.y); nv=max(nv,spolvero_);
        nv=max(nv,smoothstep(.86,1.,nw.y*.7+.12*max(0.,dot(nw.xz,vec2(-.8,.6)))+ruvido*.8+uFresca.x*.62)*step(.004,uFresca.x));
        vec2 pf_=abs(nw.y)>.62?vM.xz:abs(nw.x)>abs(nw.z)?vM.zy:vM.xy; vec4 f1_=texture2D(uRumore,pf_/2.7), f2_=texture2D(uRumore,pf_/.47); float su=vSu+(f1_.g-.5)*.20+(f1_.a-.5)*.10+(f2_.a-.5)*.09*presso, sale=(1.-smoothstep(.0,.05,su-.20*max(0.,dot(normalize(vec3(nw.x,.001,nw.z)),vec3(-.8,0.,.6)))));   // il vento l'accumula da una parte; il bordo e' sottile, non una tenda
        vec3 cNeve, nNeve=neveSopra(vM,normalize(mix(mix(nw,normalize(vTonda),.65)+vec3(0.,.2,0.),normalize(vPiano)+nw*.30,sale)),lon,cNeve); nv=max(nv,sale);
        // l'orlo tondo: vicino al bordo la normale si piega in fuori; sotto, la pietra e' bagnata e in ombra
        { float orlo_=(1.-smoothstep(.27,.58,a_))*(1.-sale)*(1.-smoothstep(14.,45.,lon)); vec3 to_=normalize(vTonda); nNeve=normalize(nNeve+vec3(to_.x,-.10,to_.z)*orlo_*1.15);
          cNeve*=mix(vec3(.87,.925,1.),vec3(1.),max(sale,smoothstep(.28,.50,a_))); }
        float sotto_=smoothstep(.10,.27,a_)*(1.-nv)*(1.-smoothstep(12.,40.,lon));
        float umido=max((1.-nv)*smoothstep(.02,.35,tin.y),sotto_*1.25), ombra_=mix(tin.x,1.,max(max(sale,nv*.45),mezza*.55));
        diffuseColor.rgb=mix(sasso_*(1.-.35*umido)*mix(.72,1.,ombra_)*mix(.7,1.,smoothstep(.0,.7,vSu)),cNeve*mix(.84,1.,ombra_),nv); float posata=nv;`)
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(mix(normalize(nw+vG*(dn*1.3+d2*.6+d3.zyx*vec3(-1.,1.,1.)*1.2)),nNeve,nv),0.)).xyz);')
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=mix(.34,1.,ombra_); reflectedLight.indirectSpecular*=ombra_*.8; reflectedLight.directDiffuse*=mix(.8,1.,ombra_);')
  }
  const prima = m.onBeforeCompile; m.onBeforeCompile = (s) => { prima(s); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', luccica('posata', 'vM', 'lon') + '#include <opaque_fragment>') }
  m.customProgramCacheKey = () => 'rocce'; return m
}

/** Un mazzo di stampi per ogni forma e livello: «quanti» per livello. */
export function stampi(mondo, dati, forme, quanti) {
  const M = maglieRocce(dati), m = (dati.materiale ??= materialeRocce(mondo, dati)); m.userData.insieme = [0, 0]
  return [0, 1, 2].flatMap((l) => forme.map((k) => {
    const n = quanti[l], g = M[k][l], o = new THREE.InstancedMesh(g, m, n); g.setAttribute('suolo', new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('curva', new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    o.count = 0; o.visible = false; o.castShadow = l < 2; o.receiveShadow = true; mondo.scena.add(serieNelCampo([o], { largo: 1.3, piu: 0.8, ordina: true })[0]); return o
  }))
}

const T = 80, N = 13   // riquadri di 80 m come i massi; tredici numeri per affioramento: x, y, z, misura, giro, inclinazione, forma, pendenza x, pendenza z, quota della neve, tre curvature (la neve al piede segue il dosso, non un piano)
export const AFFIORAMENTI = {
  /** Gli affioramenti di un riquadro: dove il rilievo vero e' roccia, sui salti ripidi e sulle creste. Mai sulle piste, sulle strade, sotto le funi. */
  affiora(i, j) { const L = this.affioraPiano(i, j); let q; while (!(q = L.next()).done); return q.value },
  /** Lo stesso, una riga per volta: un riquadro intero di roccia fitta fermava il gioco per decine di millisecondi. */
  *affioraPiano(i, j) {
    const chiave = j * 4096 + i; let f = this.affioraPer.get(chiave); if (f) return f
    const ap = this.ap, out = [], P = 6.4, x0 = i * T, z0 = j * T, p = {}, h = (a, b) => ap.altezza(a, b)
    for (let cz = Math.floor(z0 / P); cz * P < z0 + T; cz++, yield) for (let cx = Math.floor(x0 / P); cx * P < x0 + T; cx++) {
      const x = (cx + 0.15 + 0.7 * caso(cx + 13, cz + 5)) * P, z = (cz + 0.15 + 0.7 * caso(cz + 41, cx + 3)) * P
      if (x < x0 || z < z0 || x >= x0 + T || z >= z0 + T) continue
      const u = Math.round((x - this.x0) / this.p), v = Math.round((z - this.z0) / this.p); if (u < 3 || v < 3 || u >= this.w - 3 || v >= this.h - 3) continue
      let roc = 0; for (let b = -2; b <= 2; b += 2) for (let a = -2; a <= 2; a += 2) roc += this.roc[(v + b) * this.w + u + a] / 2295
      const prato = this.prato[v * this.w + u], sorte = caso(cx + 7, cz + 91); if (prato || (roc < 0.05 && sorte > 0.3)) continue
      const e = 4, y = h(x, z), a = h(x + e, z), b = h(x - e, z), c = h(x, z + e), d = h(x, z - e), gx = (a - b) / (2 * e), gz = (c - d) / (2 * e), pend = Math.hypot(gx, gz), cresta = y - (a + b + c + d) / 4
      const grappolo = smooth(0.34, 0.62, rumore(x / 37 + 5, z / 37 + 2)), voglia = (0.95 * smooth(0.18, 0.6, roc) + 0.25 * roc) * (0.62 + 0.38 * grappolo) * smooth(0.12, 0.45, pend + cresta * 0.5) + 0.34 * smooth(0.62, 0.95, pend) * grappolo + 0.26 * smooth(0.35, 0.9, cresta) * grappolo
      if (sorte > voglia) continue
      const s = 1.5 + 2.6 * caso(cx + 17, cz + 2) ** 1.6 * (0.35 + 0.65 * smooth(0.15, 0.7, roc)) + 0.9 * smooth(0.8, 1.4, pend), r = s * 1.45
      ap.piste.vicina(x, z, p); if (p.margine > -r - 3.5 || this.riva(x, z) < r + 8) continue
      let libero = !ap.paese?.occupato(x, z); for (let k = 0; k < 8 && libero; k++) { const q = x + Math.cos(k * 0.785) * r, w = z + Math.sin(k * 0.785) * r; if (ap.celleStrada?.has(Math.floor(q / 4) * 8192 + Math.floor(w / 4)) || ap.paese?.occupato(q, w)) libero = false }
      if (!libero || ap.M.rifugi.some((q) => Math.hypot(q.p[0] - x, q.p[1] - z) < 30 + r)) continue
      if (ap.impianti.some((q) => { const dx = x - q.valle[0], dz = z - q.valle[1], t = dx * q.ux + dz * q.uz; return t > -40 && t < q.L + 40 && Math.abs(dx * q.uz - dz * q.ux) < 9 + r })) continue
      if (this.spazi?.some(([a, b, q]) => Math.hypot(a - x, b - z) < q + r + 2) || this.acquaVicina(x, z, r + 1)) continue
      if (out.some((_, k) => k % N === 0 && Math.hypot(out[k] - x, out[k + 2] - z) < (out[k + 3] + s) * 0.62)) continue   // si toccano, non si mangiano
      // il piede non resta per aria: dove sotto il pendio si spiana si scende con lui, e se lo scalino e' troppo si lascia stare
      let vuoto = 0; for (let k = 0; k < 6; k++) { const q = Math.cos(k * 1.047) * s, w = Math.sin(k * 1.047) * s; vuoto = Math.max(vuoto, y + gx * q + gz * w - h(x + q, z + w)) }
      if (vuoto > s * 0.75) continue
      const forma = pend > 0.6 ? (caso(cx + 3, cz + 77) < (pend > 1.05 ? 0.97 : 0.88) ? 0 : 1) : cresta > 0.45 && caso(cx + 3, cz + 77) < 0.5 ? 1 : 2, base = [0.95, 0.32, 0.42][forma]
      const q = s * 0.95, xx = (h(x + q, z) + h(x - q, z) - 2 * y) / (2 * q * q), zz = (h(x, z + q) + h(x, z - q) - 2 * y) / (2 * q * q), xz = (h(x + q, z + q) + h(x - q, z - q) - h(x + q, z - q) - h(x - q, z + q)) / (4 * q * q)
      out.push(x, y - Math.max(0, vuoto - s * 0.12) * 0.75, z, s, Math.atan2(-gx, -gz) + (caso(cx + 29, cz) - 0.5) * (pend > 0.35 ? 0.7 : 5), Math.max(-0.4, Math.min(0.5, Math.atan(pend) - Math.atan(base))), forma, gx, gz, y, xx, zz, xz)
    }
    f = new Float32Array(out); this.affioraPer.set(chiave, f)
    return f
  },
  /** Un torrente passa entro r metri? */
  acquaVicina(x, z, r) { for (let j = Math.floor((z - r) / T); j <= Math.floor((z + r) / T); j++) for (let i = Math.floor((x - r) / T); i <= Math.floor((x + r) / T); i++) for (const g of this.greti().get(j * 4096 + i) ?? []) if (Math.hypot(g[0] - x, g[1] - z) < r + g[2]) return true; return false },
  /** Rimette gli affioramenti attorno a (x, z): i riquadri nuovi si calcolano a piccoli sorsi. */
  aggiornaAffioramenti(x, z, tutto) {
    if (!this.scogli) return
    const R = NATURA.affioramenti, V = NATURA.massiVicini, A = this.giroPietre; if (A.x > 1e8) A.lavoro = null; if (tutto || Math.hypot(x - A.x, z - A.z) > 18) { A.x = x; A.z = z; A.rifai = true; A.coda = []; const m = Math.ceil(R / T), a = Math.floor(x / T), b = Math.floor(z / T); for (let j = b - m; j <= b + m; j++) for (let i = a - m; i <= a + m; i++) { const d = Math.hypot((i + 0.5) * T - x, (j + 0.5) * T - z); if (d < R + 57 && !this.affioraPer.has(j * 4096 + i)) A.coda.push([d, i, j]) } A.coda.sort((p, q) => q[0] - p[0]) }
    const t0 = performance.now(); let nuovi = 0; while ((A.lavoro || A.coda.length) && (tutto ? A.lavoro || A.coda.at(-1)[0] < 420 : performance.now() - t0 < 1.2)) { if (!A.lavoro) { const [, i, j] = A.coda.pop(); A.lavoro = this.affioraPiano(i, j) } if (A.lavoro.next().done) { A.lavoro = null; nuovi++ } }
    if (nuovi) A.nuovi += nuovi; if (!A.rifai && !(A.nuovi && (!A.coda.length && !A.lavoro || A.nuovi > 60))) return
    A.rifai = false; A.nuovi = 0; const n = new Uint16Array(9), o = new THREE.Object3D()
    for (let j = Math.floor((z - R) / T); j <= Math.floor((z + R) / T); j++) for (let i = Math.floor((x - R) / T); i <= Math.floor((x + R) / T); i++) {
      const f = this.affioraPer.get(j * 4096 + i); if (!f) continue
      for (let k = 0; k < f.length; k += N) {
        const d = Math.hypot(f[k] - x, f[k + 2] - z) - f[k + 3]; if (d > R) continue
        const l = d < V * 0.28 ? 0 : d < V * 1.15 ? 1 : 2; let t = l * 3 + f[k + 6]; while (t < 9 && n[t] >= this.scogli[t].instanceMatrix.count) t += 3; if (t > 8) continue
        const g = this.scogli[t]; posaAffioramento(f, k, o); g.geometry.attributes.suolo.setXYZ(n[t], f[k + 7], f[k + 8], f[k + 9]); g.geometry.attributes.curva.setXYZ(n[t], f[k + 10], f[k + 11], f[k + 12]); g.setMatrixAt(n[t]++, o.matrix)
      }
    }
    this.scogli.forEach((g, t) => { g.count = n[t]; g.visible = n[t] > 0; g.instanceMatrix.needsUpdate = g.geometry.attributes.suolo.needsUpdate = g.geometry.attributes.curva.needsUpdate = true })
  }
}
