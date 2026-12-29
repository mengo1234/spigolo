// Solo il retro del guscio vicino, dopo il raccordo al bacino.
// La riga delle persone in pista ha livello precedente -5 (corpi-pista).
export const FAMIGLIA = /* glsl */`
      if (chi.x == 15. && (chi.w == 0. || chi.w == 15. || chi.w == 16.)
          && position.z < 0. && y < 1.01 && cella(215).y >= 0.) {
        vec4 sinistra = cella(212), destra = cella(213);
        float comuneAnche = min(sinistra.w, destra.w);
        float scala = length(cella(1).xyz);
        float quota = sinistra.y;
        float retro = position.z;
        // La taglia piccola appoggia i piedi diversamente. La costa
        // parte più in basso nel modello e ha meno corsa disponibile.
        float piccolo = 1. - smoothstep(.85,.89,quota);
        float seduta = smoothstep(.43,.99,comuneAnche + .32 * piccolo);
        float lembo = (1. - smoothstep(-.123,.0,retro))
                    * (1. - smoothstep(quota - .076,quota + .11,y));
        // La coda del guscio vicino scende già di 14 mm nel taglio (fondo() in
        // abiti-npc-giacca.js). Qui basta la metà di prima: coi due cali interi
        // il bordo entrava fino a 2 mm nella pelle della panca.
        float calo = scala * seduta * lembo * (.007 - .002 * piccolo);
        t.y -= calo;
      }`
