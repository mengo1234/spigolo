// Il bosco lontano: oltre i cartelli dei singoli alberi (src/alberi.js) e fuori dalla zona sciabile il bosco continua a file di
// abeti, un rettangolo di 30 m ciascuna, piantate dentro i contorni veri di OpenStreetMap (canaloni delle valanghe compresi).
// Oltre `boscoLontano` ci pensa il colore delle montagne (src/paesaggio.js).
import * as THREE from 'three'
import { NATURA } from './natura.js'
import { PAESAGGIO, BORDI } from './paesaggio-misure.js'
import { tramaFilari } from './paesaggio-trame.js'

const LATO = 800, PX = 22, PZ = 17, GC = Math.cos(0.61), GS = Math.sin(0.61) // lato dei riquadri; una fila ogni PX × PZ metri, su una griglia girata: dritta seguiva i pendii della valle e il bosco pareva a terrazze
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const caso = (x, z) => { const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n) }
const b8 = (x) => Math.max(0, Math.min(255, Math.round(x)))

export class Filari {
  constructor(ap, paesaggio) {
    this.ap = ap; this.P = paesaggio; this.pezzi = []; this.coda = []; this.dove = new THREE.Vector2(1e9, 0)
    const B = ap.M.bosco, da = B.x0, a = B.x0 + (B.w - 1) * B.passo
    for (let z = da; z < a; z += LATO) for (let x = da; x < a; x += LATO) this.coda.push([x, z])
    this.u = { uSoglie: { value: new THREE.Vector4() }, uSole: { value: ap.volta?.material.uniforms?.uSole?.value ?? new THREE.Vector3(-0.56, 0.47, 0.68).normalize() }, uNeve: { value: 0 } }
    this.m = this.materiale(); this.regola()
    this.base = new THREE.BufferGeometry()
    this.base.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, -0.5, 1, 0, 0.5, 1, 0], 3)); this.base.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); this.base.setIndex([0, 1, 2, 2, 1, 3])
  }
  /** Rilegge le misure (src/natura.js e src/paesaggio-misure.js). */
  regola() { const L = NATURA.alberiLontani, F = PAESAGGIO.boscoLontano; this.u.uSoglie.value.set(L * 0.9, L * 0.99, F * 0.86, F); this.u.uNeve.value = PAESAGGIO.neveSulBosco; this.dove.x = 1e9 }

  materiale() {
    const m = new THREE.MeshLambertMaterial({ map: tramaFilari(PAESAGGIO.tramaBosco), alphaTest: 0.45, ...BORDI, side: THREE.DoubleSide }); m.userData.insieme = [0, 0]
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.u)
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
          attribute vec4 posto, terra, segno; uniform vec4 uSoglie; varying vec3 vN, vDestra; varying vec4 vS;`)
        .replace('#include <uv_vertex>', 'vMapUv=vec2((segno.x*255.+.02+(position.x*(fract(posto.x*.37)<.5?-1.:1.)+.5)*.96)/4., position.y);')
        .replace('#include <begin_vertex>', `
          vec3 occhio=cameraPosition-posto.xyz; float piano=max(length(occhio.xz),.001); vec2 verso=occhio.xz/piano;
          vec2 pend=(terra.xy*255.-128.)/50.;
          float cresce=max(smoothstep(uSoglie.x,uSoglie.y,piano),segno.z)*(1.-smoothstep(uSoglie.z,uSoglie.w,piano));
          vDestra=vec3(verso.y,0.,-verso.x); float china=clamp(atan(occhio.y,piano)*.6,-.25,.6), lato=position.x*segno.y*51.;
          vec3 transformed=posto.xyz+vDestra*lato+vec3(-verso.x*sin(china),cos(china),-verso.y*sin(china))*position.y*posto.w*cresce;
          transformed.y+=(dot(pend,vDestra.xz)+(terra.w-.5)*.42)*lato*step(.01,cresce)-(1.-cresce)*2.;
          vN=normalize(normalize(vec3(-pend.x,1.,-pend.y))*.8+vec3(verso.x,0.,verso.y)*.3); vS=vec4(terra.zw,segno.w,position.y);
          if(cresce<=.01) transformed=vec3(0.,-9999.,0.);`)
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vN, vDestra; varying vec4 vS; uniform float uNeve; uniform vec4 uSoglie; float lato_;')
        .replace('#include <map_fragment>', `vec4 t=texture2D(map,vMapUv); lato_=t.b*2.-1.;
          float via=smoothstep(uSoglie.y*1.3,uSoglie.w*.8,length(vViewPosition)); t.r=mix(t.r,.32+.3*vS.z,via*.40); t.g=mix(t.g,.05,via*.80); float su=mix(vS.w,.62,via*.5);   // da lontano le file non devono fare righe
          vec3 verde=mix(vec3(.013,.019,.014),vec3(.043,.058,.040),t.r)*(.58+.62*su)*(.66+.68*vS.y);           // ogni gruppo ha il suo verde: più scuro, più giallo
          verde=mix(verde,verde.grb*vec3(1.10,.97,.88),.10*fract(vS.y*7.3));
          verde=mix(verde,mix(vec3(.03,.022,.016),vec3(.17,.115,.066),t.r),vS.z);           // i larici spogli
          float vicino=1.-smoothstep(uSoglie.y*.95,uSoglie.y*1.9,length(vViewPosition)); verde*=1.+vicino*.45;   // passaggio dolce dai cartelli dei singoli alberi, più innevati
          diffuseColor=vec4(mix(verde,vec3(.62,.68,.78),t.g*mix(uNeve,.35,vicino)*(1.-.5*vS.z)),t.a); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.66,.73),uFresca.x*(.10+.36*smoothstep(.25,.75,t.r*.6+vS.w*.5)));`)
        .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(vN+vDestra*lato_*.75+vec3(0.,.25*su,0.),0.)).xyz);')
        
    }
    return m
  }

  /** Le file di un riquadro, dentro il bosco vero e strette ai margini; si ferma a ogni riga, così si può fare un po' per fotogramma. */
  *pianta(x0, z0) {
    const ap = this.ap, M = ap.M, W = this.P, posto = [], terra = [], segno = [], p = {}; let y0 = 1e9, y1 = -1e9
    const dentro = (x, z) => x > ap.min[0] + 6 && x < ap.max[0] - 6 && z > ap.min[1] + 6 && z < ap.max[1] - 6
    const fitto = (x, z) => { if (!dentro(x, z)) return ap.coperto(x, z); const h = ap.grezza(x, z); ap.piste.vicina(x, z, p); return ap.bosco(x, z, h, p.margine) }
    const alto = (x, z) => (dentro(x, z) ? ap.grezza(x, z) : W.quotaLontana(x, z)), L = W.LW, om = W.D.ombra
    const mx = x0 + LATO / 2, mz = z0 + LATO / 2, U = (mx * GC + mz * GS) / PX, V = (mz * GC - mx * GS) / PZ, nu = LATO * 0.7 / PX, nv = LATO * 0.7 / PZ // il riquadro nella griglia girata
    for (let cz = Math.floor(V - nv); cz < V + nv; cz++, yield) for (let cx = Math.floor(U - nu); cx < U + nu; cx++) {
      const u = (cx + 1.15 * caso(cx, cz)) * PX, v = (cz + 1.25 * caso(cz + 17, cx)) * PZ, x = u * GC - v * GS, z = u * GS + v * GC
      if (x < x0 || z < z0 || x >= x0 + LATO || z >= z0 + LATO || fitto(x, z) < 0.45) continue
      const pieno = Math.min(fitto(x - 13, z), fitto(x + 13, z), fitto(x, z - 13), fitto(x, z + 13)) > 0.4
      const y = alto(x, z), gx = (alto(x + 9, z) - alto(x - 9, z)) / 18, gz = (alto(x, z + 9) - alto(x, z - 9)) / 18; if (Math.hypot(gx, gz) > 1.45) continue
      const quota = y + M.h0, c = caso(cx + 7, cz + 31), alt = (14 + 10 * caso(cx + 41, cz + 11)) * (1 - 0.42 * smooth(1880, 2080, quota)) * (pieno ? 1 : 0.86)
      const k = Math.min(L - 1, Math.max(0, Math.round((z - W.L0) / W.LP))) * L + Math.min(L - 1, Math.max(0, Math.round((x - W.L0) / W.LP)))
      posto.push(x, y - 1.2 - (pieno ? 6 * caso(cx + 77, cz + 3) : 0), z, alt) // chi più affondato e chi meno: cime tutte alla stessa altezza disegnavano le curve di livello
      terra.push(b8(gx * 50 + 128), b8(gz * 50 + 128), om[k], b8(255 * caso(cx + 3, cz + 5)))
      segno.push(pieno ? Math.floor(c * 2.999) : 3, b8((pieno ? 28 + 6 * c : 13) * 5), dentro(x, z) ? 0 : 255, b8(255 * smooth(0.8, 0.95, caso(Math.floor(x / 70), Math.floor(z / 70))) * 0.75))
      y0 = Math.min(y0, y); y1 = Math.max(y1, y + alt)
    }
    if (!posto.length) return
    const g = new THREE.InstancedBufferGeometry(); g.index = this.base.index; for (const n of ['position', 'normal']) g.setAttribute(n, this.base.attributes[n])
    g.setAttribute('posto', new THREE.InstancedBufferAttribute(new Float32Array(posto), 4)); g.setAttribute('terra', new THREE.InstancedBufferAttribute(new Uint8Array(terra), 4, true)); g.setAttribute('segno', new THREE.InstancedBufferAttribute(new Uint8Array(segno), 4, true))
    g.instanceCount = posto.length / 4; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(x0 + LATO / 2, (y0 + y1) / 2, z0 + LATO / 2), Math.hypot(LATO * 0.71, (y1 - y0) / 2) + 20)
    const o = new THREE.Mesh(g, this.m); o.matrixAutoUpdate = false; o.userData.tutti = dentro(x0 - 7, z0 - 7) && dentro(x0 + LATO + 7, z0 + LATO + 7) // tutto nella zona sciabile: da vicino ci sono gli alberi veri
    this.ap.scena.add(o); this.pezzi.push(o); this.dove.x = 1e9
  }

  /** Un paio di millisecondi di semina per volta (tutto, se serve subito) e si spengono quelli troppo vicini o troppo lontani. */
  aggiorna(x, z, tutto) {
    if (!PAESAGGIO.boscoLontano) { for (const o of this.pezzi) o.visible = false; return }
    if (this.coda.length || this.semina) {
      if (!this.ordinata) { this.coda.sort((a, b) => Math.hypot(b[0] + LATO / 2 - x, b[1] + LATO / 2 - z) - Math.hypot(a[0] + LATO / 2 - x, a[1] + LATO / 2 - z)); this.ordinata = true }
      const via = performance.now()
      do {
        this.semina ??= this.pianta(...this.coda.pop())
        if (this.semina.next().done) this.semina = null
      } while ((this.semina || this.coda.length) && (tutto || performance.now() - via < 2))
    }
    if (Math.hypot(x - this.dove.x, z - this.dove.y) < 40) return
    this.dove.set(x, z); const s = this.u.uSoglie.value
    for (const o of this.pezzi) { const c = o.geometry.boundingSphere.center, d = Math.hypot(c.x - x, c.z - z); o.visible = d < s.w + LATO * 0.71 && !(o.userData.tutti && d + LATO * 0.71 < s.x) }
  }
}
