// Correzioni in metri nel taglio di riposo. Stesso spostamento sui due lembi
// di una cucitura anche quando le normali sono diverse.
export const PERSONALE = /* glsl */`
  if (chi.w < 31.5 && chi.x == 15. && (strato == 2. || strato == 5.)) {
    vec3 dp = vec3(0.);
    if (strato == 2. && y < .99 && x < .24 && position.z < -.049) {
      // La costa posteriore rientra sul bacino. Lascia libero il davanti.
      float anca = mix(cella(213).w, cella(212).w, smoothstep(-.075,.075,position.x));
      float dietro = position.z;
      float presa = smoothstep(.36,1.22,anca) * (1. - smoothstep(.85,.99,y))
                  * (1. - smoothstep(-.134,-.049,dietro)) * (1. - smoothstep(.21,.24,x));
      dp = vec3(-.059 * position.x, .004, -.082 * dietro) * presa;
    } else if (x > .035 && x < .24 && y > 1.045 && y < 1.285) {
      // Sopra la cintura. Non attraversare l'allacciatura né tirare la gonna.
      int lato = position.x < 0. ? 1 : 0;
      float flessione = cella(212 + lato).w;
      float gomito = cella(192 + lato).w;
      float davanti = position.z;
      float seduta = smoothstep(.34,1.22,flessione);
      float presa = smoothstep(.38,1.55,gomito);
      float latoLibero = smoothstep(.035,.106,x) * (1. - smoothstep(.204,.24,x));
      float fascia = latoLibero * smoothstep(1.045,1.095,y) * (1. - smoothstep(1.205,1.285,y));
      // La lana si raccoglie più in basso e in pieghe larghe. Il corpetto
      // più rigido segue la trazione obliqua del braccio che regge il peso.
      float lana = strato == 2. && (tipo == 1. || tipo == 3.) ? 1. : 0.;
      float rigido = strato == 5. ? .62 : 1.;
      float fronte = smoothstep(-.095,.082,davanti);
      float quota = 1.109 + .27 * (x - .10) - .012 * lana + .024 * presa
                  - .021 * seduta * fronte + .12 * davanti;
      float scarto = y - quota;
      float costa = 1. - smoothstep(.0,.034 + .012 * lana,abs(scarto));
      float ritorno = 1. - smoothstep(.0,.034,abs(scarto - .066 + .12 * davanti));
      float spinta = seduta * (.22 + .78 * fronte);
      float tiro = presa * (.82 - .37 * fronte) * (1. - .44 * seduta);
      float volume = fascia * rigido * ((.0052 * spinta + .0044 * tiro) * costa
                   + (.0025 * spinta + .0034 * tiro) * ritorno);
      float risalita = fascia * rigido * (.003 * spinta + .002 * tiro) * costa;
      dp = vec3(position.x * 5. * volume, risalita, davanti * 5. * volume);
    } else if (x > .25 && y > 1.04 && y < 1.46) {
      int lato = position.x < 0. ? 1 : 0;
      vec4 gomito = cella(192 + lato);
      vec3 asse = normalize(gomito.xyz - cella(196 + lato).xyz + vec3(0.,1e-6,0.));
      vec3 q = position - gomito.xyz;
      float lungo = dot(q,asse);
      vec3 raggio = q - lungo * asse;
      vec3 verso = raggio / max(length(raggio),.001);
      float angolo = gomito.w;
      float seno = dot(verso,cella(208 + lato).xyz);
      // Maglia lunga raccolta ai lati della piega. Nel dirndl risale
      // invece il bordo corto e si gonfia appena la stoffa sopra il bordo.
      float piega = smoothstep(.28,1.40,angolo) * smoothstep(.25,.30,x)
                  * smoothstep(1.04,1.09,y) * (1. - smoothstep(1.41,1.46,y));
      float interno = smoothstep(-.18,.85,seno);
      float valle = 1. - smoothstep(.0,.085,abs(lungo));
      float cresta = 1. - smoothstep(.0,.056,abs(abs(lungo) - .093));
      float lana = interno * (.002 * cresta - .0025 * valle) + (1. - interno) * .0018 * valle;
      float sbuffo = 1. - smoothstep(.0,.062,abs(lungo + .123));
      float ritiro = smoothstep(-.17,-.075,lungo) * (.002 + .004 * interno);
      dp = piega * (strato == 2. ? verso * lana : verso * (.003 * sbuffo) - asse * ritiro);
    }
    t += vec3(dot(a.xyz,dp),dot(b.xyz,dp),dot(c.xyz,dp));
  }`
