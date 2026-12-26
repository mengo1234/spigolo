// La luce sulla stoffa viene dalla stessa scena della neve e del bosco.
// Sulla superficie ruvida le fibre smorzano il riflesso bianco e diffondono
// un velo del colore del filato a incidenza radente. Al buio non emettono luce.
export const LUCE_STOFFA = /* glsl */`
void luceStoffa(inout ReflectedLight luce, vec3 N, vec3 V, float copertura, float ruvido, float pelo) {
  float radente = 1. - saturate(dot(N, normalize(V)));
  float filo = radente * radente * (1. - .45 * radente);
  // Più ritorno sul piumino liscio, meno sul tessuto antistrappo.
  float seta = 1. - smoothstep(.62, .91, ruvido);
  float ks = mix(1., .17 + .20 * seta, copertura);
  luce.directSpecular *= ks;
  luce.indirectSpecular *= ks;
  luce.indirectDiffuse *= 1. + copertura * (.09 + .65 * pelo) * filo;
}
`

// Per il giocatore, i rivetti e le zip hanno maschere separate. I denti
// della zip restano lucidi mentre il nastro cucito ai lati resta di stoffa.
export const TUTA_RUVIDA = /* glsl */`
  #include <roughnessmap_fragment>
  float bordi = clamp(carre * giac + para * pant + collo, 0., 1.);
  float finitura = clamp((liscio + filetto) * giac, 0., 1.);
  float stoffa = 1. - finitura;
  roughnessFactor = mix(mix(mix(.89,.82,giac),.87,bordi),.95,fodera);
  roughnessFactor = mix(roughnessFactor,.49,finitura);
  if(ruvidoPezza>0.) {
    roughnessFactor = ruvidoPezza;
    stoffa = smoothstep(.46,.69,ruvidoPezza);
  }
  // Il rilievo è già filtrato nei mip. La grana cede il passo a una
  // ruvidità media quando si allontana la camera.
  roughnessFactor = mix(clamp(roughnessFactor + stoffa * (grana - .5) * .075 * tramaVicino,.25,.97),.95,neve);
  stoffa *= (1. - neve) * (1. - fer.x);
`
