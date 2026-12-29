// vVia è già la distanza della camera dall'asse bacino-testa.
// Il livello precedente -5 identifica le persone in pista.
export const MANICHE_FAMIGLIA = /* glsl */`
  if (guscio && chi.x == 15. && (chi.w == 0. || chi.w == 15. || chi.w == 16.)
      && vVia < 5. && x > .27 && x < .57 && y > 1.035 && y < 1.38 && cella(215).y >= 0.) {
    vec4 perno = cella(position.x < 0. ? 193 : 192);
    // Braccio e avambraccio condividono il perno. Riusa la matrice di
    // pelle per ritrovarlo in posa, senza rileggere le due ossa.
    vec4 punto = vec4(perno.xyz,1.);
    vec3 centro = vec3(dot(a,punto),dot(b,punto),dot(c,punto));
    float raggio = distance(t,centro);
    float quota = perno.y;
    float angolo = perno.w;
    float distanza = vVia;
    // Nella taglia piccola la piega molto chiusa perde volume.
    // Sul taglio adulto si raccoglie la stoffa verso il perno.
    float adulto = smoothstep(1.18,1.23,quota);
    float piega = smoothstep(.55,1.55,angolo) * (1. - smoothstep(2.5,5.,distanza));
    float zona = smoothstep(.27,.30,x) * (1. - smoothstep(.54,.57,x))
               * smoothstep(1.035,1.06,y) * (1. - smoothstep(1.35,1.38,y));
    float presa = mix(-.09 * (1. - smoothstep(.029,.068,raggio)),
                       .055 * (1. - smoothstep(.015,.112,raggio)), adulto);
    float raccolta = piega * zona * presa;
    t = mix(t,centro,raccolta);
  }`
