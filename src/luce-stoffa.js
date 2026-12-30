// La luce sulla stoffa viene dalla stessa scena della neve e del bosco.
// Sulla superficie ruvida le fibre smorzano il riflesso bianco e diffondono
// un velo del colore del filato a incidenza radente. Al buio non emettono luce.
export const LUCE_STOFFA = /* glsl */`
// Le tinte del guardaroba sono da schermo: accese fino in fondo e nere del tutto. Un filato tinto non arriva a tanto.
// Rende poco più di metà della luce anche se è bianco, un ventesimo anche se è nero, e in ogni canale lascia passare un po' degli altri.
vec3 telaVera(vec3 c) {
  c = max(c, vec3(0.)); float l = dot(c, vec3(.2126, .7152, .0722)), m = max(c.r, max(c.g, c.b));
  c = mix(vec3(l), c, .93 - .07 * smoothstep(.25, .9, m));
  float mm = m < .36 ? m : .36 + .40 * (1. - exp(-(m - .36) / .40));
  return c * (mm / max(m, .0001)) * .97 + vec3(.021, .0215, .023);
}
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
  diffuseColor.rgb = mix(diffuseColor.rgb, telaVera(diffuseColor.rgb), stoffa);
`

/** Le plafoniere addosso a chi è dentro un mezzo: la stessa luce che prendono le pareti, LUCE_DENTRO di autobus-dentro.js (chi cambia l'una cambi l'altra). quanto: 0 all'aperto. Va dopo la luce indiretta. */
export const luceDentro = (quanto) => /* glsl */`
  { float dentro = ${quanto}; if (dentro > 0.) { float su = dot(normal, normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz)); reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1., .93, .80) * dentro * (.10 + .42 * clamp(.35 + .65 * su, 0., 1.) + .10 * (1. - abs(su))); } }`
