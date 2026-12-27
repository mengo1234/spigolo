// La neve posata sulle cose (tetti, muretti, macchine degli impianti, rocce): la stessa pelle del manto, in piccolo.
// Cuscini e lame del vento, grumi, grana e cristalli; senza, la coltre sembrava panna montata: un mucchio denso e liscio.
import { tramaNeve } from './trame-neve.js'

/** Da mettere fra gli uniform di chi usa GLSL_NEVE_SOPRA. */
export const conNeveSopra = (s) => { s.uniforms.uNeveSopra = { value: tramaNeve() } }

/** neveSopra(punto, normale del mondo, distanza, tinta): la normale mossa, e in «tinta» il colore. neveCristalli: quanto luccica. */
export const GLSL_NEVE_SOPRA = /* glsl */`
  uniform sampler2D uNeveSopra;
  vec4 nevS(vec2 p, float m){ return texture2D(uNeveSopra,vec2(dot(p,vec2(.8,-.6)),dot(p,vec2(.6,.8)))/m)-.50196; }
  vec2 nevG(vec4 t, float s){ vec2 g=mix(t.rg,t.ba,s)*2.; return vec2(g.x*.8+g.y*.6,-g.x*.6+g.y*.8); }
  vec3 neveSopra(vec3 p, vec3 n, float dst, out vec3 tinta){
    vec3 an=abs(n)*vec3(1.,.85,1.); vec2 q=an.y>max(an.x,an.z)?p.xz+p.y*vec2(.41,-.29):an.x>an.z?p.zy*vec2(1.,1.15):p.xy*vec2(1.,1.15); float v2=1.-smoothstep(18.,46.,dst), v3=1.-smoothstep(3.5,11.,dst), piano=smoothstep(.1,.8,n.y);
    vec4 a=nevS(q,5.3), b=nevS(q.yx*vec2(1.,-1.)+1.7,1.45); vec2 g=nevG(a,.40)*(1.-.6*smoothstep(50.,160.,dst))+nevG(b,.70)*.62*v2;
    if(v3>.01) g+=nevG(nevS(q+.7,.27),.95)*.55*v3;
    float onda=clamp(.60+(a.r+a.a)*.55+(b.b-b.r)*.75*v2,0.,1.);
    tinta=mix(vec3(.775,.812,.868),vec3(.905,.913,.926),onda);               // nei solchi piu' vecchia e azzurrina, sulle creste fresca
    vec3 gg=an.y>max(an.x,an.z)?vec3(g.x,0.,g.y):an.x>an.z?vec3(0.,g.y,g.x):vec3(g.x,g.y,0.);
    return normalize(n-gg*mix(.32,.40,piano)); }
  float neveCristalli(vec3 p, vec3 versoL, vec3 versoV, float dst){          // versi nel mondo
    float presso=1.-smoothstep(6.,22.,dst); if(presso<.01) return 0.; float l=floor(log2(max(1.,dst*.45))); vec3 c=floor(p*170./exp2(l));
    vec3 h=fract(sin(vec3(dot(c,vec3(127.1,311.7,74.7)),dot(c,vec3(269.5,183.3,246.1)),dot(c,vec3(113.5,271.9,124.6))))*43758.5453);
    return pow(max(dot(normalize(vec3(h.x-.5,.55,h.y-.5)),normalize(versoL+versoV)),0.),190.)*step(.72,h.z)*presso; }`

/** Il luccichio, da mettere prima di opaque_fragment: vuole «posata» (0-1), il punto vP e la distanza. */
export const luccica = (posata, vP, dst) => `
  #if NUM_DIR_LIGHTS > 0
    if(${posata}>.3){ float br_=neveCristalli(${vP},inverseTransformDirection(directionalLights[0].direction,viewMatrix),normalize(cameraPosition-${vP}),${dst}); outgoingLight+=br_*2.4*${posata}*smoothstep(.1,.5,dot(reflectedLight.directDiffuse,vec3(.33))); }
  #endif
`
