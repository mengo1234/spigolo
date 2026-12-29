// Esperimento isolato. Eseguire con --glsl per validare il ramo di snoda
// con glslangValidator. Nessuna riscrittura su disco del sorgente del gioco.
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'

// Prima dell'accelerazione smoothstep. La quota in riposo identifica qui
// il ginocchio infantile (.472317 contro .49704 nei due adulti).
const rotazione = `
      float cavo6 = 0.;
      if (!br && da && strato == 3. && chi.x >= 25. && chi.x < 30. &&
          abs(g.y - .472317) < .001) {
        cavo6 = smoothstep(.040, .065, -q.z) * smoothstep(.30, 1.15, g.w);
        w += cavo6 * .23 * 4. * w * (1. - w) * (.5 - w);
      }
      `

// Prima del mix con la posa lineare. Recupero radiale e longitudinale
// nell'incavo. Entrambi si annullano sul femore e sulla tibia rigidi.
const recupero = `
      if (cavo6 > 0.) {
        vec3 r6 = (.0033 * de.xyz + .075 * l * asse) * (cavo6 * 4. * w * (1. - w));
        d += vec3(dot(m0.xyz, r6), dot(m1.xyz, r6), dot(m2.xyz, r6));
      }
      `

export function proposta(sorgente) {
  for (const [prima,frammento] of [['w = mix(w, smoothstep(.16',rotazione],['d += f * smoothstep(.3',recupero]]) {
    assert.equal(sorgente.split(prima).length,2)
    sorgente=sorgente.replace(prima,frammento+prima)
  }
  return sorgente
}

if (process.argv.includes('--glsl')) {
  const src=readFileSync(new URL('../src/persone-corpo.js',import.meta.url),'utf8')
  const ramo=src.slice(src.indexOf('void snoda('),src.indexOf('// l\'ala:',src.indexOf('void snoda(')))
  const input=`#version 300 es
precision highp float;
uniform highp sampler2D ossaT;
in vec4 chi, pesi4, ossa4;
in vec3 position;
float capoBase(float x){return x;}
vec4 cella(int x){return texelFetch(ossaT,ivec2(x,0),0);}
float pSnodo(vec3 p,vec3 g,vec3 a,vec3 d,float b,float r,float m){return 0.;}
${proposta(ramo)}
}
void main(){vec3 t=position,n=position; snoda(chi,chi,chi,position,t,n); gl_Position=vec4(t,1.);}
`
  execFileSync('glslangValidator',['--stdin','-S','vert'],{input,stdio:['pipe','inherit','inherit']})
}
