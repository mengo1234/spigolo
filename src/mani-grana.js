// Coordinate di riposo in millimetri. Il disegno attraversa i fianchi
// delle dita senza scegliere un piano diverso a seconda della normale.
export const GRANA = /* glsl */`
float sfumaMano(float a, float b, float x) {
  return 1. - smoothstep(a, b, x);
}

#ifndef LEGGERA
// Due distanze da siti irregolari in un volume. La fascia fra le celle
// diventa la piega del fiore del cuoio o il solco fra le placche cutanee.
vec3 sitoMano(vec3 p) {
  vec3 h = fract(p * vec3(.1031, .1030, .0973));
  h += dot(h, h.yxz + 33.33);
  return fract((h.xxy + h.yxx) * h.zyx);
}
float granaMano(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  float a = 4., b = 4.;
  for (int j = 0; j < 8; j++) {
    vec3 o = vec3(j & 1, (j >> 1) & 1, j >> 2);
    vec3 v = o + .34 * (sitoMano(i + o) - .5) - f;
    float d = dot(v, v);
    b = min(b, max(a,d));
    a = min(a,d);
  }
  return smoothstep(.015,.38,b-a);
}

// Ordito e trama incrociati. La normale a riposo pesa i tre piani
// senza salti fra dorso, taglio, nocca e polsino.
float saiaMano(vec3 p, vec3 n) {
  vec3 w = n*n;
  w *= w;
  w /= max(.0001,w.x+w.y+w.z);
  vec3 fili = sin(6.2831853 * (p.yzx + .38 * p.zxy));
  vec3 coste = cos(6.2831853 * (p.zxy - .38 * p.yzx));
  return dot(w, .34 * (fili + coste) + .32 * fili * coste);
}
#endif
`

export const GRANA_PELLE = /* glsl */`
  #ifndef LEGGERA
  if (vic > 0.) {
    float k = (1.-unghia) * vic;
    float ce = granaMano(mm * vec3(1.55,1.35,1.15) + 3.2*vLato);
    float pelleFine = k * (1.-.65*palmo);
    ril += .000028 * ce * pelleFine;
    c *= 1. - .075 * (1.-ce) * pelleFine;
    granaPelle = (.55-ce) * .065 * pelleFine;
    if (dito && palmo>.4 && s>2.05) {
      // Creste concentriche allungate lungo il polpastrello.
      vec2 p = vec2(vCu.w*7.,(vGOP.x-8.)*.77);
      float a = length(p) + .23*nubeN(vPz*300.);
      float cresta = sin(a*13.) * k * smoothstep(2.05,2.4,s) * palmo;
      ril += .000016 * cresta;
      granaPelle += .025 * cresta;
    }
  }
  #endif
`

export const GRANA_GUANTO = /* glsl */`
  // Lo sfregamento lucida il palmo e i polpastrelli più del dorso.
  float presa = t>=2 && t<=6 ? smoothstep(1.9,2.75,s)*smoothstep(.05,.70,palmo) : 0.;
  float lisa = smoothstep(.38,.84,nubeN(vPz*85.));
  float usura = cuoio * clamp(.14 + .48*lisa + .32*presa,0.,1.);
  float rug = mix(.84,.69,cuoio) - .20*usura;
  if (gomma>.5) rug=.56;
  #ifndef LEGGERA
  if (vic>0. && gomma<.5) {
    if (cuoio>0.) {
      float ce = granaMano(mm * vec3(1.12,1.25,.97) + 2.7*vLato);
      float gr = vic * cuoio * (1.-.62*usura);
      ril += .000073 * gr * ce;
      c *= 1. - .14*gr*(1.-ce);
      rug += .09*gr*(.65-ce);
    }
    if (cuoio<1.) {
      float filato = saiaMano(mm*.94, vNoR) * vic * (1.-cuoio);
      ril += .000042 * filato;
      rug -= .055 * filato;
      c *= 1. + .105 * filato;
    }
  }
  #endif
  c *= 1. + .17*usura;
  c = mix(c,b*2.2+.12,punto*.85);
  c *= 1. - min(.8,ombraC);
  c *= mix(.42,1.,vGOP.y);
  diffuseColor.rgb = c;
  ruvidoG = clamp(mix(rug,.76,punto) + .065*min(1.,ombraC), .39, .96);
`
