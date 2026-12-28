// La pelle della neve vista da vicino, calcolata una volta: creste scavate dal vento (sastrugi) e increspature fini da una parte,
// neve soffice a cuscini e fiocchi dall'altra. Dentro ci sono solo pendenze; si ripete senza cuciture.
import * as THREE from 'three'
import { nitida } from './aspetto.js'
import { GLSL_SCARTO, pari } from './sfumature.js'
import { reticolo } from './pietra.js'

let trama = null
/** R, G: pendenza della neve ventata, lungo e attraverso il vento · B, A: pendenza della neve soffice. */
export function tramaNeve(n = 512) {
  if (trama) return trama
  const largo = reticolo(3, 3, 21), onda = reticolo(4, 13, 22), lama = reticolo(7, 34, 23), dove = reticolo(4, 5, 24), storta = reticolo(5, 6, 25), c1 = reticolo(6, 6, 26), c2 = reticolo(17, 17, 27), c3 = reticolo(52, 52, 28), c4 = reticolo(150, 150, 29)
  const cresta = (x) => { const c = 1 - Math.abs(x * 2 - 1); return c * c }, V = new Float32Array(n * n), S = new Float32Array(n * n)
  // la cresta è ripida verso il vento e sfuma sottovento: l'altezza si legge un po' più indietro dove è più alta
  const alta = (u, v) => { const w = 0.05 * (storta(u, v) - 0.5), m = largo(u, v); return 0.62 * cresta(onda(u, v + w)) * (0.35 + m) + 0.38 * cresta(lama(u, v + w)) * m }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n, v = y / n, k = y * n + x; let h = alta(u, v); h = alta(u - 0.035 * h, v); h = alta(u - 0.035 * h, v)
    const zona = Math.max(0, Math.min(1, (dove(u, v) - 0.48) * 5)), fase = (u * 62 + 3 * storta(u, v) + 1.1 * c2(u, v)) * Math.PI * 2
    V[k] = h * 3.4 + zona * (0.085 * Math.sin(fase) + 0.028 * Math.sin(fase * 2 + 0.9)) * (1 - 0.6 * h) + 0.10 * c4(u, v)
    S[k] = 2.6 * c1(u, v) + 1.15 * c2(u, v) + 0.42 * c3(u, v) + 0.17 * c4(u, v)
  }
  const d = new Uint8Array(n * n * 4), b = (x) => Math.max(0, Math.min(255, Math.round(128 + x * 255)))
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const k = y * n + x, e = y * n + ((x + 1) % n), o = y * n + ((x + n - 1) % n), g = ((y + 1) % n) * n + x, s = ((y + n - 1) % n) * n + x
    d[k * 4] = b((V[e] - V[o]) * 1.25); d[k * 4 + 1] = b((V[g] - V[s]) * 1.25); d[k * 4 + 2] = b((S[e] - S[o]) * 1.6); d[k * 4 + 3] = b((S[g] - S[s]) * 1.6)
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; nitida(t); t.needsUpdate = true
  return (trama = t)
}

/** neveTrama(p, metri, soffice): la pendenza (x, z) in un punto del mondo, con il riquadro largo «metri». Il vento soffia verso (.8, −.6). */
export const GLSL_NEVE = GLSL_SCARTO + /* glsl */`
  uniform sampler2D uNeve; uniform float uNeveFine;
  // la lettura grezza e la pendenza che se ne ricava: chi usa due volte lo stesso punto legge una volta sola
  vec2 delVento(vec2 p){ return vec2(dot(p,vec2(.8,-.6)),dot(p,vec2(.6,.8))); }
  vec4 neveCruda(vec2 p, float metri, vec2 pX, vec2 pY){ return textureGrad(uNeve,delVento(p)/metri,delVento(pX)/metri,delVento(pY)/metri)-.50196; }
  vec4 neveCruda(vec2 p, float metri){ return neveCruda(p,metri,${pari('p')}); }
  vec2 neveDa(vec4 t, float soffice){ vec2 g=mix(t.rg,t.ba,soffice)*2.; return vec2(g.x*.8+g.y*.6,-g.x*.6+g.y*.8); }
  // i tonfi: dove la neve caduta dai rami ha bucato il manto. xy: pendenza, z: quanto è fondo. Una buca per casella, storta, con l'orlo spinto in fuori
  vec3 tonfi(vec2 p, float lato, float quanti){ vec2 q=p/lato, c=floor(q); vec4 h=fract(sin(vec4(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3)),dot(c,vec2(419.2,371.9)),dot(c,vec2(71.3,157.7))))*43758.5453); if(h.w>quanti) return vec3(0.);
    float R=.10+.13*h.z; vec2 d=q-c-.5-(h.xy-.5)*(1.-3.6*R); float g=atan(d.y,d.x), r=length(d)/(R*(1.+.16*sin(g*3.+h.x*6.)+.09*sin(g*7.+h.y*6.))), f=exp(-r*r*1.9), o=(r-1.28)/.30, b=exp(-o*o)*.34; return vec3(normalize(d+1e-5)*(3.8*r*f-2.*o/.30*b)*(.30+.25*h.w/quanti),f); }
  vec2 neveTrama(vec2 p, float metri, float soffice, vec2 pX, vec2 pY){ return neveDa(neveCruda(p,metri,pX,pY),soffice); }
  vec2 neveTrama(vec2 p, float metri, float soffice){ return neveTrama(p,metri,soffice,${pari('p')}); }`
