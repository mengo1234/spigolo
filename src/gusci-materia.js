// Inserito nel ramo scarpa di persone-corpo.js prima della neve. Restano
// le venature, il marchio, le giunte e i rilievi della lavorazione originale.
// k 0 scafo, 1 gambetto, 2 fasce, 3 gomma, 4 metallo. Coordinate in metri.
export const GUSCI_MATERIA = /* glsl */ `
  float pxScafo = max(mmp, fwidth(u)*1000.);
  if (!cuoio && vic > .001) {
    float fineScafo = vic * (1.-smoothstep(.54, 1.65, pxScafo));
    float mezzoScafo = vic * (1.-smoothstep(1.7, 5.2, pxScafo));
    float granaScafo = (n2-.5)*fineScafo;
    float venaScafo = n1-.5;
    bool levaScafo = min(vUvp.x,vUvp.y)>.9499;
    if (k < 1.5) {
      // La V del guscio misura lo spazio libero sotto alle leve. Vale
      // uno sulla maglia senza meccanismi. Il gambetto copre lo scafo
      // a caviglia piegata, il bordo basso si appoggia sulla gomma.
      float sottoLeva = (1.-smoothstep(.02,1.,vUvp.y))*vic;
      float attaccoSuola = 1.-smoothstep(.001,.010,abs(y-.026));
      float attaccoCollo = 1.-smoothstep(.001,.013,abs(y-.120-.042*w));
      float giunta = max(attaccoSuola,attaccoCollo)*mezzoScafo;
      float scuro = max(sottoLeva,.56*giunta);
      gOcc *= 1.-.56*scuro;
      // Sul TPU pigmentato opaco la luce si allarga. Sulla costa
      // dell'innesto resta una traccia di sfregamento nella direzione dello sci.
      float puntaScafo = max(smoothstep(.103,.158,w),1.-smoothstep(-.108,-.075,w));
      float bordoScafo = max(puntaScafo,smoothstep(.025,.046,abs(u)));
      float abraso = bordoScafo*(1.-smoothstep(.036,.090,y))*smoothstep(.32,.68,usura);
      float righe = abs(fract(270.*y+15.*w+7.*abs(u)+.19*venaScafo)-.5);
      float graffio = (1.-smoothstep(.015,.14,righe))*abraso*fineScafo;
      vec3 satinato = col*(.95+.072*venaScafo+.052*granaScafo);
      satinato = mix(satinato, vec3(dot(col,vec3(.23,.68,.09))), .047);
      col = mix(col, satinato, vic)*(1.-.38*scuro);
      col = mix(col, col*.68+vec3(.137,.151,.158), graffio*.71);
      float opaco = (k<.5 ? .54 : .61) + .09*venaScafo + .095*granaScafo;
      // Conserva il sovrappiù di ruvidità dei graffi del modello originale.
      float segni = max(0.,gRuvido-t.a-.10*n1);
      gRuvido = mix(gRuvido,opaco+.105*abraso+.10*scuro+segni,vic);
      gAlt += .00013*granaScafo-.00022*graffio-.00035*giunta;
    } else if (k>3.5) {
      // Alluminio satinato lungo la leva, vivo sulle creste. La maschera
      // locale di leve-gente ferma la trama sugli accessori delle nuove maglie.
      float striaScafo = abs(fract(590.*y+34.*w-.08*venaScafo)-.5);
      float filoScafo = (.25-striaScafo)*fineScafo;
      vec3 lega = mix(col,vec3(.46,.51,.56),levaScafo ? .42 : .22);
      col = mix(col,lega,vic)*(1.+.22*filoScafo+.055*granaScafo);
      gMetallo = mix(gMetallo,.76,vic);
      gRuvido = mix(gRuvido,.415+.14*filoScafo+.08*granaScafo,vic);
      gAlt += filoScafo*.00015;
    } else if (k>2.5) {
      // Le tacche si interrompono sul ponte. L'acqua rimane nel fondo
      // dell'intaglio. I punti di presa sul ghiaccio restano più chiari.
      float soletta = 1.-smoothstep(.019,.024,y);
      float luce = smoothstep(.026,.052,abs(w-.011));
      float tagli = abs(fract(56.*w+8.*abs(u))-.5);
      float solco = (1.-smoothstep(.043,.13,tagli))*soletta*luce*mezzoScafo;
      float piede = (1.-smoothstep(.002,.009,y))*luce*vic;
      col *= 1.-.38*solco+.10*granaScafo;
      col += vec3(.022,.024,.026)*piede;
      gOcc *= 1.-.34*solco;
      gRuvido = mix(gRuvido,(levaScafo ? .74 : .86)+.05*granaScafo-.12*solco,vic);
      gAlt += .00023*granaScafo-.00085*solco;
    } else {
      // Fasce in polimero rinforzato e piccoli accenti verniciati.
      float costeScafo = (.25-abs(fract(242.*y+15.*u)-.5))*fineScafo;
      col *= 1.+.18*costeScafo+.065*granaScafo;
      gRuvido = mix(gRuvido,.51+.065*venaScafo+.115*costeScafo,vic);
      gAlt += .0003*costeScafo;
    }
  }
`
