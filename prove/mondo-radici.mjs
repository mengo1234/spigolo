// node prove/mondo-radici.mjs — solo CPU, nessuna tela o immagine.
import assert from 'node:assert/strict'
import { ShaderLib, Texture, TextureLoader, Vector3 } from 'three'
import { materialeBosco, PEZZI_BOSCO } from '../src/alberi.js'

function smoothstep(a,b,x) {
  const t = Math.min(1,Math.max(0,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
const {sin,cos,PI} = Math
// Stessa aritmetica scalare del frammento. Si confrontano le espressioni
// prima della prova per non verificare una copia diversa dallo shader.
function brinaPiede(x,z,h) {
  const lobo = z*(3.-4.*z*z);
  const grumo = sin(11.*x+7.*z+16.*h);
  const presa = smoothstep(-.35,.72,.52*x+.32*lobo+.16*grumo);
  const bordo = .024+.23*presa;
  return (.075+.36*presa)*(1.-smoothstep(bordo-.08,bordo+.065,h));
}
const compatta = s => s.replace(/\s/g,'')
const carica = TextureLoader.prototype.load
try {
  TextureLoader.prototype.load = () => new Texture()
  for (const foto of [false,true]) {
    const m = materialeBosco(undefined,undefined,foto)
    const s = { ...ShaderLib.lambert, uniforms: {} }
    m.onBeforeCompile(s)
    const frag = compatta(s.fragmentShader)
    assert.ok(compatta(s.vertexShader).includes('vCasa=position*14.;'))
    assert.ok(compatta(s.vertexShader).includes('-dot(pend_,q.xz)'))
    assert.doesNotMatch(frag,/atan\(vNormal\.z,vNormal\.x\)|vNormal\+piede_/)
    const glsl = frag.match(/floatbrinaPiede\([^{}]*\)\{([^{}]*)\}/)
    assert.ok(glsl)
    assert.equal(glsl[1],compatta(brinaPiede.toString().split('{')[1].split('}')[0].replaceAll('const','float')))
    assert.ok(frag.includes('radice_=vCasa.xz/max(.0001,length(vCasa.xz));'))
    assert.ok(frag.includes('piede_=brinaPiede(radice_.x,radice_.y,vAlto);'))
    assert.ok(frag.includes('contatto_=1.-smoothstep(.02,.40,vAlto);'))
    assert.ok(frag.includes('if(abs(vFronda)<.02&&vAlto<.40){'))
    assert.ok(frag.includes('colto.rgb=mix(colto.rgb,vec3(.48,.51,.56),piede_)*(1.-.31*contatto_);'))
    assert.ok(frag.includes('soffice_*=1.-.85*piede_-.24*contatto_;'))
    assert.ok(frag.includes('mix(.69,1.,smoothstep(3.44,3.55,vFronda))'))
    m.dispose()
  }
} finally { TextureLoader.prototype.load = carica }

// Intersezioni delle fasce inferiori del vero fusto con piani paralleli
// alla neve. Si ruota l'occhio, lasciando fissi albero e terreno.
let punti=0, scartoPrima=0, scartoDopo=0, massimo=0
for (const lati of [6,12,18]) {
  const F = new PEZZI_BOSCO.Forma(3)
  F.tronco(lati,.017,.97,1,.30)
  const punto = i => new Vector3().fromArray(F.pos,i*3)
  const grani = []
  for (const [gx,gz] of [[0,0],[.32,-.24],[-.18,.39]]) {
    for (let j=0;j<=lati;j++) {
      const medio=punto(j*4+1)
      const quota = p => 14*(p.y-gx*p.x-gz*p.z)-.25
      for (const h of [0,.08,.16,.24,.32,.4]) {
        const A=h<=quota(medio)?punto(j*4):medio, B=h<=quota(medio)?medio:punto(j*4+2)
        const t=(h-quota(A))/(quota(B)-quota(A))
        assert.ok(t>=0 && t<=1)
        const P=A.clone().lerp(B,t).multiplyScalar(14)
        const r=Math.max(.0001,Math.hypot(P.x,P.z))
        const f=brinaPiede(P.x/r,P.z/r,h)
        assert.ok(f>=0 && f<=.43501)
        const contatto=1-smoothstep(.02,.40,h)
        const rilievo=1-.85*f-.24*contatto
        assert.ok(rilievo>0 && rilievo<=1)
        if (h>=.32) assert.equal(f,0)
        if (h===.4) assert.equal(rilievo,1)
        if (h===0) assert.ok((.16*(1-f)+.48*f)*(1-.31*contatto)<.21)
        if (h===.16) grani.push(f)
        massimo=Math.max(massimo,f)
        const vecchia=[], nuova=[]
        for (let i=0;i<24;i++) {
          const a=i*PI/12, nx=cos(a)*P.x+sin(a)*P.z, nz=cos(a)*P.z-sin(a)*P.x
          // Vecchia maschera, rosso della scorza fissato a .16.
          vecchia.push(1-smoothstep(0,.07,h-.16*.8-.04*sin(3*Math.atan2(nz,nx))))
          // Pesi sullo schermo e interpolazione prospettica del frammento.
          const w = q => 4+i*.5-14*(cos(a)*q.x+sin(a)*q.z)
          const u = t*w(B)/((1-t)*w(A)+t*w(B))
          const wa=(1-u)/w(A), wb=u/w(B)
          const interp=(v,b) => (wa*v+wb*b)/(wa+wb)
          const x=14*interp(A.x,B.x), z=14*interp(A.z,B.z), lung=Math.max(.0001,Math.hypot(x,z))
          nuova.push(brinaPiede(x/lung,z/lung,interp(quota(A),quota(B))))
        }
        scartoPrima=Math.max(scartoPrima,Math.max(...vecchia)-Math.min(...vecchia))
        scartoDopo=Math.max(scartoDopo,Math.max(...nuova)-Math.min(...nuova))
        assert.ok(Math.abs(f-nuova[0])<1e-10)
        punti++
      }
    }
  }
  assert.ok(Math.max(...grani)-Math.min(...grani)>.24, 'non deve formare un anello pieno')
}
assert.equal(scartoPrima,1)
assert.ok(scartoDopo<1e-10)
assert.ok(Number.isFinite(brinaPiede(0,0,0)))
console.log({punti, viste:24, scartoPrima, scartoDopo, massimo})
