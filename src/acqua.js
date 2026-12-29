// Il lago dell'innevamento e i torrenti. Sono metodi di Paesaggio (src/paesaggio.js).
import * as THREE from 'three'
import { recinto } from './argine.js'
import { GLSL_NEVE, tramaNeve } from './trame-neve.js'
import { NEVE_FINE } from './natura.js'
import { GLSL_GHIACCIO } from './lago-ghiaccio.js'

const caso = (x, z) => { const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n) }

const GIRO = 512, ALTI = 48, CIMA = 0.72 // la carta dei riflessi: giro d'orizzonte e altezza (tangente) fino a cui arrivano i monti
const RIFLESSO = /* glsl */`
          if(uInsieme>.5){ // l'acqua appena mossa stende il riflesso in verticale: cinque altezze attorno a quella dello specchio fermo
            vec3 vW=geometryViewDir*mat3(viewMatrix), nS=normalize(mix(vec3(0.,1.,0.),geometryNormal*mat3(viewMatrix),.30)), rW=reflect(-vW,nS); float alto=abs(rW.y)/max(length(rW.xz),.01), gira=atan(rW.z,rW.x)/6.2831853, c=0.; vec3 mo=vec3(0.);
            for(int i=0;i<5;i++){ float h=max(.004,alto+(float(i)-1.6)*(.020+.10*alto)); vec4 m=textureLod(uSpecchio,vec2(gira,min(h/${CIMA},.985)),0.); float k=smoothstep(.10,.28,m.a)*step(h,${CIMA}); if(k<=0.) continue;
              vec3 n=vec3(m.g*2.-1.,0.,m.b*2.-1.); n.y=sqrt(max(.02,1.-dot(n.xz,n.xz))); vec3 al=mix(vec3(.030,.040,.032),vec3(.80,.83,.88),m.r), T=exp(-exp2((m.a-.3)/.7*9.5)*62.*(uRay+uAria.x));
              mo+=k*(al*RECIPROCAL_PI*(directionalLights[0].color*max(0.,dot(n,uSoleV))*.92+luceCielo(n,1.))*T+cieloVerso(normalize(vec3(rW.x,.05,rW.z)))*(1.-T)); c+=k; }
            radiance=radiance*(1.-c*.2)+mo*.2; }`

export const ACQUA = {
  /** I monti visti dal pelo dell'acqua: per ogni direzione un raggio cammina sul rilievo vero e segna che cosa incontra (neve o bosco, pendenza, distanza).
   *  Si fa una volta sola: poi il riflesso, a ogni ora, costa cinque letture per punto d'acqua. */
  specchio() {
    const quota = this.quotaFuori(), [cx, cz] = this.centro, H = this.livello, d = new Uint8Array(GIRO * ALTI * 4)
    for (let i = 0; i < GIRO; i++) {
      const a = i / GIRO * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a); let fatto = 0
      for (let r = 130; r < 45000 && fatto < ALTI; r *= 1.03) {
        const x = cx + c * r, z = cz + s * r, fitto = Math.max(Math.abs(x), Math.abs(z)) < 12000 ? Math.max(0, this.ap.coperto(x, z)) : 0, y = quota(x, z) + (fitto > 0.5 ? 16 : 0) - r * r / 12.7e6
        const su = Math.min(ALTI, Math.ceil((y - H) / r / CIMA * ALTI)); if (su <= fatto) continue
        const e = Math.max(12, r * 0.02), nx = (quota(x - e, z) - quota(x + e, z)) / (2 * e), nz = (quota(x, z - e) - quota(x, z + e)) / (2 * e), l = Math.hypot(nx, 1, nz), ripido = Math.hypot(nx, nz)
        const neve = (1 - 0.92 * Math.min(1, fitto)) * (1 - 0.8 * Math.min(1, Math.max(0, (ripido - 0.75) / 0.5))), v = [neve * 255, (nx / l * 0.5 + 0.5) * 255, (nz / l * 0.5 + 0.5) * 255, (0.3 + 0.7 * Math.min(1, Math.log2(r / 62) / 9.5)) * 255]
        for (; fatto < su; fatto++) d.set(v, (fatto * GIRO + i) * 4)
      }
    }
    const t = new THREE.DataTexture(d, GIRO, ALTI, THREE.RGBAFormat); t.wrapS = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t
  },
  lago() {
    const P = this.contorno, [cx, cz] = this.centro, anelli = [-2.5, 0, 2.5, 5.5, 8, 10, 12.5, 18, 30], n = P.length, pos = [], riva = [], idx = []
    for (const d of anelli) for (const [x, z] of P) { const L = Math.hypot(cx - x, cz - z) || 1, t = Math.min(0.96, d / L); const X = x + (cx - x) * t, Z = z + (cz - z) * t; pos.push(X, this.livello, Z); riva.push(-this.riva(X, Z)) /* la distanza vera dalla riva, la stessa con cui il ghiaccio regge: verso il centro si contavano più metri del vero e il ghiaccio spariva sotto i piedi */ }
    pos.push(cx, this.livello, cz); riva.push(-this.riva(cx, cz))
    for (let a = 0; a + 1 < anelli.length; a++) for (let i = 0; i < n; i++) { const p = a * n + i, q = a * n + (i + 1) % n, r = p + n, s = q + n; idx.push(p, r, q, q, r, s) }
    for (let i = 0; i < n; i++) idx.push((anelli.length - 1) * n + i, pos.length / 3 - 1, (anelli.length - 1) * n + (i + 1) % n)
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('riva', new THREE.Float32BufferAttribute(riva, 1)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(idx)
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.006, 0.034, 0.042), roughness: 0.06, metalness: 0, envMapIntensity: 1, side: THREE.DoubleSide }); m.userData.insieme = [0, 0]; const specchio = { value: this.specchio() }, onde = this.onde = Array.from({ length: 12 }, () => new THREE.Vector4(0, 0, 99, 0)) // x, z, età, forza: le onde vere di chi nuota o cade (sull-acqua.js)
    m.onBeforeCompile = (s) => {
      s.uniforms.uOnde = { value: onde }; s.uniforms.uSpecchio = specchio; s.uniforms.uRumore = this.U.uRumore; s.uniforms.uTempo = this.U.uTempo; s.uniforms.uNeve = { value: tramaNeve() }; s.uniforms.uNeveFine = NEVE_FINE
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float riva; varying float vR; varying vec3 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=riva; vM=position;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uRumore, uSpecchio; uniform float uTempo; uniform vec4 uOnde[12]; varying float vR; varying vec3 vM; float ghiaccioQui=0.;' + GLSL_NEVE + GLSL_GHIACCIO)
        .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>' + RIFLESSO)
        // il ghiaccio rende poca luce diretta (indice 1,31) e il sole basso ci si allunga: la macchia resta chiara ma si vede cosa c'è sotto
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          { vec3 s=reflectedLight.directSpecular, t=directionalLights[0].color*.32+1e-4; reflectedLight.directSpecular=s/(1.+s/t); } // il sole sull'acqua scintilla, non brucia una chiazza
          if(ghiaccioQui>0.){ vec3 s=reflectedLight.directSpecular*mix(1.,.55,ghiaccioQui); vec3 tetto=directionalLights[0].color*.075+1e-4; reflectedLight.directSpecular=mix(s,s/(1.+s/tetto),ghiaccioQui); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec4 r1=texture2D(uRumore,vM.xz/61.), r2=texture2D(uRumore,vM.xz/15.);
          float alto=spessoreGhiaccio(vM.xz,vR), ghiaccio=smoothstep(.030,.062,alto-(r1.r-.5)*.030-(r2.g-.5)*.022) /* si vede dove regge davvero: lago-ghiaccio.js */, pieno=smoothstep(.055,.20,alto+(r1.b-.5)*.05), spala=spalato(vM.xz); ghiaccioQui=ghiaccio; float orlo=smoothstep(3.4,1.6,vR+(r2.r-.5)*5.);
          // sottile è scuro, ci si vede l'acqua sotto; spesso è chiaro e lattiginoso, con le bolle ferme a mezz'altezza
          vec4 r3=texture2D(uRumore,vM.xz/2.3), r4=texture2D(uRumore,(vM.xz-(cameraPosition-vM).xz/max(.3,cameraPosition.y-vM.y)*-.09)/3.7);
          vec3 lastraSu=mix(vec3(.030,.075,.092),mix(vec3(.36,.50,.59),vec3(.47,.60,.67),spala)*(.85+.3*r2.b),pieno); lastraSu+=vec3(.16,.19,.20)*smoothstep(.66,.80,r4.g)*mix(.35,1.,pieno);
          diffuseColor.rgb=mix(diffuseColor.rgb,lastraSu,ghiaccio);
          // sul ghiaccio: neve portata dal vento a lingue, e le crepe chiare che corrono da una sponda all'altra
          vec2 ce=(texture2D(uRumore,vM.xz/83.+.4).rg-.5)*.5+(r2.ba-.5)*.10; float c1=abs(fract(dot(vM.xz,vec2(.031,.017))+ce.x)-.5), c2=abs(fract(dot(vM.xz,vec2(-.013,.037))+ce.y)-.5);
          float crepa=(1.-smoothstep(.002,.010,min(c1,c2)))*ghiaccio;
          float lingue=smoothstep(.50,.62,texture2D(uRumore,vec2(dot(vM.xz,vec2(.8,-.6))/90.,dot(vM.xz,vec2(.6,.8))/26.)).g+(r2.r-.5)*.25)*ghiaccio*(1.-spala)*mix(.45,1.,pieno);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.74,.80),crepa*.55);
          orlo=max(orlo,lingue*.92);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.85,.93),orlo);
          if(spala>.01){ vec2 riga=righeGhiaccio(vM.xz,max(.012,fwidth(vM.x)+fwidth(vM.z)))*spala*.62*(.75+.5*r3.r); diffuseColor.rgb=mix(mix(diffuseColor.rgb,vec3(.42,.045,.05),riga.x),vec3(.05,.12,.40),riga.y); }
          // la grana: brina finissima e graffi vecchi, che spezzano il sole invece di farne una chiazza
          float granaG=ghiaccio*(1.-orlo); diffuseColor.rgb+=granaG*.055*(r3.b-.35)*pieno;`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n{ vec4 g1=texture2D(uRumore,vM.xz/4.1), g2=texture2D(uRumore,vM.xz/29.); roughnessFactor=mix(mix(roughnessFactor,mix(.13,.24,pieno)+.22*smoothstep(.42,.72,g2.r*.6+g1.g*.4),ghiaccio),.9,orlo); }')
        .replace('#include <normal_fragment_maps>', `
          { vec2 w=(texture2D(uRumore,vM.xz/17.+uTempo*vec2(.011,.008)).rg+texture2D(uRumore,vM.xz/7.-uTempo*vec2(.009,.015)).ba-1.)*.050*(1.-ghiaccio);
            for(int i=0;i<12;i++){ vec4 o=uOnde[i]; if(o.z<4.5){ vec2 v=vM.xz-o.xy; float l=length(v), s=l-.2-.85*o.z, q=s/(.32+.16*o.z); if(abs(q)<2.5) w+=v/max(l,.05)*(sin(s*13.)*exp(-q*q)*exp(-o.z*.75)/(1.+.45*l)*o.w*.42*(1.-ghiaccio)); } } // le increspature piegano il riflesso, non sono cerchi disegnati
            w-=neveTrama(vM.xz,13.,0.)*.35*orlo; w+=(texture2D(uRumore,vM.xz/5.7).rg+texture2D(uRumore,vM.xz/1.1).ba-1.)*.030*ghiaccio*(1.-orlo); normal=normalize(normal+(viewMatrix*vec4(w.x,0.,w.y,0.)).xyz); }`)
    }
    const acqua = new THREE.Mesh(g, m); acqua.receiveShadow = true; this.ap.scena.add(acqua)
    // la recinzione sull'argine
    const posti = []
    for (let i = 0; i < n; i++) {
      const [x, z] = P[i], L = Math.hypot(x - cx, z - cz) || 1, px = x + (x - cx) / L * 4.2, pz = z + (z - cz) / L * 4.2
      posti.push(this.ap.piste.vicina(px, pz).margine < -2 ? new THREE.Vector3(px, this.ap.altezza(px, pz), pz) : null)
    }
    this.ap.scena.add(recinto(this.ap, posti))
  },

  /** Davanti alla cabinovia il torrente ha già sassi, rive e acqua suoi (facciata-valle.js): il nastro e i massi della mappa si fermano qui, o passerebbero sopra il ponte e dentro le casse. */
  inStazione(x, z) {
    if (x > 178 && x < 275 && z > -1338 && z < -1215) return true // il rio che nei dati taglia il prato d'arrivo: dal satellite non c'è, lì è intubato
    this.partenze ??= this.ap.impianti.flatMap((i) => i.annessi.filter((q) => q.D.tipo === 'partenza').map((q) => [q.x, q.z, -i.ux, -i.uz]))
    return this.partenze.some(([a, b, vx, vz]) => { const dx = x - a, dz = z - b, v = dx * vx + dz * vz; return Math.abs(dx * vz - dz * vx) < 44 && v > -12 && v < 34 })
  },

  // ───────── I torrenti: dove l'acqua scende davvero sul rilievo, qua e là coperti di neve
  torrenti() {
    const ap = this.ap, dentro = (x, z) => x > ap.min[0] && x < ap.max[0] && z > ap.min[1] && z < ap.max[1], blocchi = new Map()
    for (const r of this.D.J.torrenti) {
      const P = []
      for (let i = 0; i + 1 < r.length; i++) { const [ax, az, aw] = r[i], [bx, bz, bw] = r[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 4.5)); for (let k = 0; k < n; k++) P.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n, aw + (bw - aw) * k / n]) }
      P.push(r[r.length - 1])
      let lun = caso(r[0][0], r[0][1]) * 500, prima = null
      for (let i = 0; i < P.length; i++) {
        const [x, z, w] = P[i], a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L
        lun += i ? Math.hypot(x - P[i - 1][0], z - P[i - 1][1]) : 0
        const vicino = dentro(x, z), libero = !vicino || (!this.inStazione(x, z) && ap.piste.vicina(x, z).margine < -1.5 && !ap.paese?.occupato(x, z) && this.riva(x, z) > 6), qui = []
        for (const l of [-1, 0, 1]) { const px = x + nx * l * w * 1.5, pz = z + nz * l * w * 1.5; qui.push(px, (vicino ? ap.altezza(px, pz) + (l ? 0.22 : 0.12) : this.quotaLontana(px, pz) + 0.8), pz) }
        const chiave = Math.floor(x / 900) * 4096 + Math.floor(z / 900); let B = blocchi.get(chiave); if (!B) blocchi.set(chiave, (B = { pos: [], dat: [], ver: [], idx: [] }))
        if (prima && (libero || prima.libero)) {
          const k = B.pos.length / 3
          B.pos.push(...prima.qui, ...qui); for (const [t, s] of [[prima.lun, prima.libero], [lun, libero]]) for (const l of [-1, 0, 1]) B.dat.push(l, t, s ? 1 + w * 1.5 : 0); for (let q = 0; q < 6; q++) B.ver.push(nx, nz) // il terzo dice anche quant'è larga: l'acqua si increspa in metri veri, non stirata
          for (const c of [0, 1]) B.idx.push(k + c, k + 3 + c, k + c + 1, k + c + 1, k + 3 + c, k + 4 + c)
        }
        prima = { qui, lun, libero }
      }
    }
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.020, 0.034, 0.034), roughness: 0.16, metalness: 0, envMapIntensity: 0.42, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3 }); m.userData.insieme = [0, 0]
    m.onBeforeCompile = (s) => {
      s.uniforms.uRumore = this.U.uRumore; s.uniforms.uTempo = this.U.uTempo
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 corso; attribute vec2 verso; varying vec3 vC, vM; varying vec2 vV;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=corso; vM=position; vV=verso;')
      // il letto è scavato nella neve: sponde che scendono, un filo di ghiaccio, acqua scura che corre (i sassi li semina massi.js)
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        uniform sampler2D uRumore; uniform float uTempo; varying vec3 vC, vM; varying vec2 vV; float acqua=0., bianco=1., largo=1.;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          largo=max(vC.z-1.,.6); vec4 r1=texture2D(uRumore,vec2(vC.y/150.,.31)), r2=texture2D(uRumore,vec2(vC.y/23.,vC.x*.21+.6)), r3=texture2D(uRumore,vM.xz/5.3);
          float a=abs(vC.x+(r1.b-.5)*.5)+(r2.r-.5)*.55+(r1.g-.5)*.4+(r3.r-.5)*.10;
          float scoperto=smoothstep(.20,.30,r1.r+(r2.g-.5)*.22);                 // i ponti di neve
          a+=(1.-scoperto)*.5;
          acqua=(1.-smoothstep(.30,.325,a)); float gelo=(1.-smoothstep(.34,.40,a))*(1.-acqua), conca=1.-smoothstep(.36,.72,a);
          float schiuma=smoothstep(.60,.78,texture2D(uRumore,vec2(vC.y/5.2-uTempo*.30,vC.x*largo/2.4)).g*.62+texture2D(uRumore,vec2(vC.y/1.9-uTempo*.62,vC.x*largo/.8)).b*.42);
          vec3 letto=mix(mix(diffuseColor.rgb,vec3(.085,.075,.055),.55*r3.a),vec3(.62,.68,.71),schiuma*.65);
          // la sponda non ha un colore suo: è solo l'ombra azzurra della conca, così si fonde con qualunque neve
          diffuseColor.rgb=mix(mix(vec3(.03,.09,.24),vec3(.50,.62,.70),gelo),letto,acqua); bianco=1.-acqua*(1.-schiuma*.6);
          // il letto è più basso della neve: la sponda verso il sole fa ombra sull'acqua, quella di fronte prende luce sul ciglio
          float ombraRiva=clamp(dot(normalize(vV+1e-5)*sign(vC.x),vec2(-.636,.772))*1.6,-1.,1.)*smoothstep(.04,.2,abs(vC.x));
          diffuseColor.rgb*=1.-.55*max(0.,ombraRiva)*smoothstep(.02,.26,a)*acqua;
          float ciglio=smoothstep(.33,.40,a)*(1.-smoothstep(.42,.62,a)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.94,.95),ciglio*max(0.,-ombraRiva)*.8);
          diffuseColor.a=max(max(acqua*.97,gelo*.85),conca*conca*mix(.42,.72,max(0.,ombraRiva)))*step(.5,vC.z)*(1.-smoothstep(.86,1.,abs(vC.x)))*scoperto;`)
        .replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,mix(vec3(dot(outgoingLight,vec3(.3,.6,.1))),outgoingLight,.30)*vec3(.50,.55,.54),acqua*(1.-bianco)); // fra le sponde l\'acqua specchia neve e ombra, non il cielo aperto\n#include <opaque_fragment>')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.86,bianco);')
        .replace('#include <normal_fragment_maps>', `
          { normal=normalize(vNormal); // il nastro guarda sempre in su, da qualunque parte giri
            vec2 w=(texture2D(uRumore,vec2(vC.y/3.4-uTempo*.36,vC.x*largo/1.9)).rg+texture2D(uRumore,vec2(vC.y/1.3-uTempo*.72,vC.x*largo/.7)).ba-1.)*.16*acqua; normal=normalize(normal+(viewMatrix*vec4(w.x,0.,w.y,0.)).xyz); }`)
    }
    for (const B of blocchi.values()) {
      if (!B.idx.length) continue
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.pos, 3)); g.setAttribute('corso', new THREE.Float32BufferAttribute(B.dat, 3)); g.setAttribute('verso', new THREE.Float32BufferAttribute(B.ver, 2)); g.setIndex(B.idx); g.computeVertexNormals(); g.computeBoundingSphere()
      const no = g.attributes.normal; for (let i = 0; i < no.count; i++) if (no.getY(i) < 0) no.setXYZ(i, -no.getX(i), -no.getY(i), -no.getZ(i))
      const o = new THREE.Mesh(g, m); o.renderOrder = 1; this.ap.scena.add(o)
    }
  }
}
