// I cumuli attorno all'orizzonte: nuvole vere, cresciute bolla su bolla e illuminate da sei lati da strumenti/nuvole.py, messe al loro posto fra 8 e 42 km.
// Stanno a gruppi, come nel cielo: una madre e attorno le figlie più piccole, i banchi e i brandelli che il vento le strappa.
// Il vento le porta, crescono e si sciolgono; dove sta il sole decide quale lato è acceso. Un disegno solo per tutte, dietro a ogni cosa e davanti al cielo.
import * as THREE from 'three'
import { LUCE, GLSL_CIELO } from './luce.js'
import { ASPETTO } from './aspetto.js'

const GRUPPI = 80, FIGLIE = 2, QUANTE = GRUPPI * (1 + FIGLIE), R = 42000
// gli stampi, nell'ordine di strumenti/nuvole.py, e quanto è grande ognuno
const MISURA = [1.6, 2, 1.2, 1.9, 1.35, 1.7, 1.4, 1.8, 1.8, 1.5, 1.5, 2.1, 1.6, 1.2, 1.4, 1.7, 1.8, 1.6, 1.7, 1.7, 1.2, 2, 1.6, 1.5]
// che cosa nasce insieme: la madre, le figlie, a che quota sopra la base, quanto larga è la madre (metri, mezza misura)
const FAMIGLIE = [
  { madri: [0, 15, 0, 10], figlie: [3, 5, 7, 9, 5, 7], su: 0, da: 1100, a: 2900 }, // cumuli, radi
  { madri: [1, 9, 15, 0, 9, 3, 5, 9], figlie: [5, 7, 9, 5, 3, 7, 7, 5], su: 60, da: 800, a: 1700 }, // cumuli piccoli, di bel tempo
  { madri: [1, 11, 3, 1], figlie: [3, 5, 7, 7], su: 350, da: 2200, a: 4200 }, // banchi e strati a rotoli
  { madri: [12], figlie: [12, 12, 7, 12], su: 2300, da: 2400, a: 4200, piatta: 0.55 }, // pecorelle
  { madri: [13, 14], figlie: [14, 14, 13], su: 1700, da: 1900, a: 4200, piatta: 0.7 }, // lenticolari, dietro le creste
  { madri: [17, 18, 8, 16], figlie: [18, 8, 16, 17], su: 4300, da: 3600, a: 6500, piatta: 0.5 }, // cirri, i più alti
  { madri: [8, 16], figlie: [8, 18, 12], su: 3300, da: 3600, a: 6000, piatta: 0.5 }, // velature tirate dal vento
  { madri: [19], figlie: [19, 3, 7], su: -350, da: 2400, a: 4400, piatta: 0.6 }, // banchi bassi, sopra le valli
  { madri: [20, 13], figlie: [14, 5, 20], su: 250, da: 1300, a: 2600 }, // cappucci sulle cime
  { madri: [21], figlie: [21, 9, 7], su: 60, da: 2600, a: 4600 }, // strade di nuvole
  { madri: [22, 10], figlie: [5, 7, 22], su: 300, da: 1500, a: 2800 }, // la neve che cade e non arriva a terra
  { madri: [23, 12], figlie: [23, 12], su: 2700, da: 2600, a: 4400, piatta: 0.5 }, // onde
  { madri: [2, 6, 4], figlie: [0, 5, 7, 3], su: 320, da: 2700, a: 4200, lontana: 3.2 }, // ogni tanto un cumulo pieno, all'orizzonte, coi suoi brandelli
], QUALI = [5, 1, 3, 12, 6, 4, 0, 5, 11, 1, 6, 3, 2, 5, 12, 8, 1, 6, 10, 3, 5, 0, 7, 4, 6, 9], caso = (i, s) => { const n = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return n - Math.floor(n) }

export class Nuvole {
  constructor(volta) { // volta: il materiale del cielo, di cui si usano gli stessi numeri
    const g = this.g = new THREE.InstancedBufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3])
    this.posto = new THREE.InstancedBufferAttribute(new Float32Array(QUANTE * 4), 4).setUsage(THREE.DynamicDrawUsage); this.segno = new THREE.InstancedBufferAttribute(new Float32Array(QUANTE * 4), 4).setUsage(THREE.DynamicDrawUsage)
    g.setAttribute('posto', this.posto); g.setAttribute('segno', this.segno); g.instanceCount = 0
    this.lista = Array.from({ length: QUANTE }, (_, i) => {
      const g = i / (1 + FIGLIE) | 0, k = i % (1 + FIGLIE), F = FAMIGLIE[QUALI[g % QUALI.length]], madre = F.da + (F.a - F.da) * caso(g, 3) ** 1.7, tra = k ? F.figlie : F.madri, s = tra[Math.floor(caso(i, 4) * tra.length)], a = caso(i, 9) * 6.283, via = k ? madre * (0.9 + 1.5 * caso(i, 10)) : 0
      return { x: (g % 10 + 0.1 + 0.8 * caso(g, 1)) / 10 * 2 * R + Math.cos(a) * via, z: ((g / 10 | 0) + 0.1 + 0.8 * caso(g, 2)) / 8 * 2 * R + Math.sin(a) * via, larga: madre * (k ? 0.30 + 0.45 * caso(i, 11) : 1) * MISURA[s], stampo: s, verso: caso(i, 5) < 0.5 ? -1 : 1, soglia: ((g * 29) % GRUPPI + 0.5) / GRUPPI, fase: caso(i, 6) * 6.283, passo: 0.006 + 0.006 * caso(i, 7), su: F.su + (caso(g, 8) - 0.5) * 260 + (k ? caso(i, 12) * (160 + F.su * 0.25) : 0), piatta: F.piatta ?? 1, lontana: k ? 2 : F.lontana ?? 2, segno: Math.floor(caso(i, 13) * 97) / 100 }
    })
    this.u = { mappa: { value: null }, uSoleC: volta.uniforms.uSoleC, uSoleVero: volta.uniforms.uSoleVero, uSoleL: { value: new THREE.Vector3() }, uTempoN: { value: 0 }, uNubi: LUCE.uNubi, ...Object.fromEntries(['uCieloT', 'uSoleV', 'uSoleA', 'uCubo', 'uRay', 'uAria', 'uRimbalzo'].map((n) => [n, LUCE[n]])) }
    const m = this.m = new THREE.ShaderMaterial({ uniforms: this.u, depthWrite: false, fog: false, side: THREE.DoubleSide,
      // si fonde col cielo ma resta fra le cose opache, così vetri e fumo le stanno davanti
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      vertexShader: /* glsl */`
      attribute vec4 posto, segno; uniform vec3 uSoleL; varying vec2 vP, vS; varying vec3 vD, vA, vB; varying float vQuanta, vL, vAlta, vGelo; varying vec2 vFase;
      void main(){ // posto: dove (x, base, z) e mezza larghezza · segno: stampo (e nei decimali un numero solo suo), verso, quanta ce n'è, distanza
        float suo=fract(segno.x+.001), quale=floor(segno.x+.001);
        vGelo=quale>7.5&&quale<8.5||quale>11.5&&quale<14.5||quale>15.5&&quale<20.5||quale>22.5?1.:0.; // le nuvole alte, di ghiaccio: più basse, velate, senza orlo
        vec3 c=posto.xyz-cameraPosition; vec2 k=normalize(c.xz); vec3 destra=vec3(-k.y,0.,k.x); float s=position.x*segno.y;
        vec3 p=c+destra*position.x*posto.w+vec3(0.,(position.y-.10)*posto.w*(.84+.34*suo)*(1.-.22*vGelo),0.); vD=p; vL=segno.w; vQuanta=segno.z; vAlta=position.y; vFase=fract(suo*vec2(7.3,11.9));
        float col=floor(quale/8.); vec2 t=vec2(((s*.5+.5)*.494+.003+col)/3., 1.-(quale-col*8.+1.-(.006+.988*position.y))/8.); vP=t; vS=t+vec2(1./6.,0.); // otto per colonna, tre colonne
        vec3 l=vec3(dot(uSoleL,destra)*segno.y,uSoleL.y,-dot(uSoleL.xz,k)), q=l*l; // il sole visto dalla nuvola: destra, su, verso chi guarda
        vA=vec3(l.x>0.?q.x:0.,l.x>0.?0.:q.x,l.y>0.?q.y:0.); vB=vec3(l.y>0.?0.:q.y,l.z>0.?0.:q.z,l.z>0.?q.z:0.);
        gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*p,1.)).xyww; }`,
      fragmentShader: /* glsl */`
      varying vec2 vP, vS; varying vec3 vD, vA, vB; varying float vQuanta, vL, vAlta, vGelo; varying vec2 vFase; uniform sampler2D mappa; uniform vec3 uSoleC, uSoleVero, uCubo[6], uRay, uRimbalzo; uniform vec4 uAria; uniform sampler2D uNubi; uniform float uTempoN;
      ${GLSL_CIELO}
      void main(){
        vec4 a=texture2D(mappa,vP); float via=1.-vQuanta;
        // gli orli si sfilacciano e ribollono piano: due grane che scorrono in versi diversi mangiano dove la nuvola è sottile, il corpo resta fermo
        vec2 f=vP*vec2(6.,8.)+vFase; float g1=texture2D(uNubi,f*.55+vec2(uTempoN*.0011,0.)).a, g2=texture2D(uNubi,f*1.7-vec2(uTempoN*.0016,uTempoN*.0009)).a, g3=texture2D(uNubi,f*4.3+vec2(uTempoN*.0021,.3)).a;
        vec4 n=texture2D(mappa,vP,1.3), m=textureLod(mappa,vP,4.4); float campo=.70*a.a+.18*n.a+.12*m.a;                   // la copia sfocata lascia attorno un filo di vapore
        campo-=((g1-.42)*.30+(g2-.45)*.26+(g3-.45)*.18)*(1.-smoothstep(.62,1.,campo))*smoothstep(.0,.10,campo);
        float de=smoothstep(via*.55+.01,min(1.3,via*.55+1.02+.18*vGelo),campo)*(.90-.12*vGelo); if(de<.004) discard; // sciogliendosi si ritira dai bordi
        a.rgb=mix(m.rgb,mix(n.rgb,a.rgb,a.a),smoothstep(.0,.5,n.a));
        vec3 b=mix(textureLod(mappa,vS,4.4).rgb,texture2D(mappa,vS).rgb,smoothstep(.0,.5,n.a)); a.rgb*=a.rgb; b*=b; vec3 r=normalize(vD); a.rgb*=1.+(g1-.5)*.16+(g2-.5)*.12; b*=1.+(g1-.5)*.12;   // e la luce ha la stessa grana
        vec3 fondo=cieloVerso(vec3(r.x,max(r.y,.02),r.z));
        float s=max(dot(r,uSoleVero),0.), avanti=1.+mix(.25,.7,vGelo)*pow(s,10.)+mix(.3,1.2,vGelo)*pow(s,60.);
        float su=smoothstep(.0,.34,vAlta+(g1-.45)*.25), gobbe=mix(.34,1.05,smoothstep(.03,.52,a.b));                          // col sole alle spalle il rilievo resta: le conche sono più scure, la base è in ombra
        vec3 sole=mix(uSoleC,vec3(dot(uSoleC,vec3(.3,.5,.2))),.45*smoothstep(.15,.45,uSoleVero.y)); float basso=1.-smoothstep(.10,.40,uSoleVero.y); sole*=mix(vec3(1.),vec3(.62,.565,.51),basso);   // col sole basso l'occhio è già aperto: più colore, meno bianco
        float chi=dot(a.rgb,vA)+dot(b,vB)*gobbe*mix(.46,1.,su); chi*=mix(.50,1.,smoothstep(.06,.46,chi))*mix(.80,1.,su); chi*=1.28/(1.+chi*.62);   // bianca solo dove il sole batte in pieno: conche, fianchi e base restano grigi
        vec3 c=sole*chi*.405*avanti+uCubo[2]*(.09+.30*a.b)*(.62+.38*su)*(1.-.28*basso)+uRimbalzo*(.02+.10*b.r);
        c=mix(c,vec3(dot(c,vec3(.2126,.7152,.0722))),mix(.62,.34,basso)); // il vapore è grigio: del cielo e della neve prende appena la tinta
        vec3 T=exp(-vL*(uRay+uAria.x)*1.15); c=c*T+fondo*(1.-T); c=mix(c,vec3(dot(c,vec3(.2126,.7152,.0722))),.42*de*min(1.,1.6*vL/2e4+.2)*(1.-.35*vGelo))*(1.-.20*basso); // e anche il velo dell'aria su di lei resta grigio: niente ombre lilla
        de*=smoothstep(.012,.035,r.y);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor=vec4(gl_FragColor.rgb*de,de); }` })
    const o = this.o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 1001; o.matrixAutoUpdate = false; o.visible = false; o.userData.senzaPiede = true
    new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}cielo/nuvole${ASPETTO.finezza < 1 ? '-piccole' : ASPETTO.finezza < 2 ? '-medie' : ''}.webp`, (t) => { t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; this.u.mappa.value = t; this.pronta = true })
  }
  /** T: il tempo che fa · sole: chi fa luce adesso · vento: quanta strada hanno fatto (metri) · base: a che quota stanno · fronte: la perturbazione (fronte.js), che si mangia quelle che raggiunge. */
  aggiorna(t, camera, T, sole, vento, base, fronte = null) {
    this.o.visible = false; if (!this.pronta || !ASPETTO.nubi || T.grigio > 0.8) return
    this.u.uSoleL.value.copy(sole); this.u.uTempoN.value = t; const c = camera.position, quante = Math.min(1, T.nubi * 4.4) * (ASPETTO.nubi > 1 ? 1 : 0.6), chiaro = 1 - T.grigio * 1.2, l = []
    const gira = (v, o) => ((v - o) % (2 * R) + 3 * R) % (2 * R) - R // il riquadro segue chi guarda: chi esce da una parte rientra dall'altra, già sciolto
    // il muro del fronte è più vicino dei cumuli che ha dietro: quelli dentro o dietro di lui non si vedono, quelli davanti ci spariscono piano. Restano i cirri che gli passano sopra
    const muro = fronte?.attivo ? fronte.dista(c.x, c.z) > 0 ? 1 : fronte.passata(c.x, c.z) > 0 ? -1 : 0 : 0, qui = muro > 0 ? fronte.dista(c.x, c.z) : muro ? fronte.passata(c.x, c.z) : 0
    const coperta = (x, z, su) => { if (!muro) return 1; const la = muro > 0 ? fronte.dista(c.x + x, c.z + z) : fronte.passata(c.x + x, c.z + z), k = Math.min(1, Math.max(0, (la - 1500) / 5000)), via = qui - la, h = via > 0 ? (base + su - c.y) * qui / via : 0; return Math.max(k * k * (3 - 2 * k), Math.min(1, Math.max(0, (h - 4200) / 1500))) } // h: a che altezza la vista attraversa il muro
    for (const n of this.lista) {
      const q = Math.min(1, Math.max(0, (quante - n.soglia) * 6)); if (q <= 0) continue
      const x = gira(n.x - vento.x, c.x), z = gira(n.z - vento.y, c.z), d = Math.hypot(x, z), presso = Math.max(8000, n.larga * (n.piatta < 1 ? 1.3 : n.lontana)); if (d > R || d < presso) continue // le più grandi stanno lontano: da vicino coprirebbero il cielo e si vedrebbe la grana
      const f = (a, b) => { const k = Math.min(1, Math.max(0, (d - a) / (b - a))); return k * k * (3 - 2 * k) }, vita = 0.72 + 0.28 * Math.sin(t * n.passo + n.fase), quanta = q * vita * chiaro * f(presso, presso * 1.35) * (1 - f(34000, R)) * coperta(x, z, n.su); if (quanta < 0.02) continue
      l.push([d, c.x + x, base + n.su - d * d / 12.7e6, c.z + z, n.larga * (0.85 + 0.15 * vita) * (1 + d / 60000), n.stampo + n.segno * n.piatta, n.verso, quanta])
    }
    l.sort((a, b) => b[0] - a[0]); l.forEach((q, i) => { this.posto.setXYZW(i, q[1], q[2], q[3], q[4]); this.segno.setXYZW(i, q[5], q[6], q[7], q[0]) })
    this.g.instanceCount = l.length; this.posto.needsUpdate = this.segno.needsUpdate = true; this.o.visible = l.length > 0
  }
}
