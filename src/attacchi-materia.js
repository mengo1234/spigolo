// Convenzione locale a sci e tavola. Riutilizza la seconda componente dello strato,
// senza altri attributi, uniformi, trame o passaggi di disegno.
// +10 attacco da sci, +20 da tavola, +40 testa tornita con UV in metri sul piano del disco.
export const sottraiMarca = /* glsl */ `
  bool attacco=q>7., tornio=q>37., tavola=q>17.&&!tornio;
  if(attacco) q-=tornio?40.:(tavola?20.:10.);
  float cavita=0., aderisce=0.;
`

export const materialeAttacco = /* glsl */ `
  // La PA caricata non è metallo, neppure quando è pigmentata. Lo strato trasparente
  // sulla resina verniciata è discontinuo sui bordi sfregati dallo scarpone.
  if(cosa==4){ gRuv=.51; gSma=.055; }
  else if(cosa==5){ gRuv=.385; gSma=.22; }
  else if(cosa==6){ gRuv=.825; gSma=0.; }
  else if(cosa==7){ gRuv=tornio?.27:.36; gMet=.91; }
  else if(cosa==11){ gRuv=.205; gSma=.52; }
`

export const finituraAttacco = /* glsl */ `
  #ifndef LEGGERA
  if(attacco && vic>0.) {
    vec3 posto=vec3(abs(vO.x),vO.y,vO.z);
    float x=posto.x,y=posto.y,z=posto.z;
    // Luce trattenuta tra fiancate e binario. Il gradino della piastra e il
    // bordo del manicotto sono anche i punti in cui rimane neve compatta.
    float sfrega=0.;
    if(tavola){
      float piede=1.-smoothstep(.021,.055,y);
      float angolo=max(smoothstep(.042,.062,x),smoothstep(.062,.12,z));
      cavita=piede*angolo;
      aderisce=max(cavita,(1.-smoothstep(.09,.17,y))*.41)+.31*smoothstep(.108,.128,z);
      sfrega=max(piede*.9,smoothstep(.055,.078,x)*.57);
    } else if(!tornio){
      float labbro=1.-smoothstep(.007,.018,min(abs(z+.177),abs(z-.158)));
      float morsa=(1.-smoothstep(.023,.036,abs(z+.233)))*(1.-smoothstep(.002,.006,abs(x-.016)));
      float platea=(1.-smoothstep(.023,.046,y))*smoothstep(.007,.025,x);
      float torre=(1.-smoothstep(.017,.036,abs(z-.218)))*smoothstep(.026,.034,x);
      float grembo=(1.-smoothstep(.009,.021,abs(z-.188)))*smoothstep(.046,.079,y);
      cavita=max(max(morsa*.76,platea),max(grembo*.64,torre*.6));
      aderisce=max(max(platea,.57*labbro),max(torre,morsa));
      sfrega=max(labbro,smoothstep(.264,.298,z)*smoothstep(.073,.092,y));
    }
    // Scala metrica anche inclinando la superficie. La derivata della normale
    // riconosce le raggiature strette, non lascia graffi sulla parte piana.
    float mmPixel=max(1e-5,length(fwidth(vO)));
    float dettaglio=1.-smoothstep(.00022,.0016,mmPixel);
    float orlo=smoothstep(.045,.28,length(fwidth(vNo))*.001/mmPixel);
    float uscito=clamp(max(sfrega,.8*orlo)-cavita*.5,0.,1.);
    float ombra=(1.-.49*cavita)*(1.-.32*smoothstep(.0,.8,-vNo.y));
    if(cosa!=11) base*=mix(1.,ombra,vic);
    if(cosa>=4 && cosa<=7 && dettaglio>0.){
      // Le righe di stampaggio corrono lungo la sagoma. La grana resta minuta
      // e interessa la rugosità e la normale, senza stampare puntini neri.
      vec2 uv=vec2(p.x*11.+p.y*.88,p.y*4.8);
      vec4 micro=texture2D(uUsura,uv);
      vec2 grana=vec2(us.a-.5,micro.a-.5);
      float resina=cosa==5?.84:1., fine=dettaglio*vic;
      float abrasion=texture2D(uUsura,vec2(p.y*6.6,p.x*19.+p.y*1.14)).r;
      float segno=(.9*abrasion+.13*us.r)*uConsumo*uscito*fine;
      float lucido=dot(base,vec3(.21,.72,.07));
      if(cosa==7) {
        float solco=micro.b-.5;
        if(tornio){
          float r=length(vMapUv);
          float cerchio=sin(r*20268.)*(1.-smoothstep(.00011,.00034,mmPixel));
          solco=.64*solco+.29*cerchio;
          gPende+=vMapUv/max(.0001,r)*solco*.17*fine;
          base*=1.-.45*(1.-smoothstep(.0009,.0038,r));
        } else gPende+=vec2(solco*.16,grana.x*.05)*fine;
        gRuv+=fine*(.24*solco+.08*grana.x)+.31*segno;
        base*=1.+fine*(.22*solco+.10*(micro.g-.5));
        base=mix(base,vec3(.62,.67,.73),.52*segno);
      } else {
        float rilievo=cosa==6?.25:.156*resina;
        gPende+=grana*rilievo*fine;
        gRuv+=fine*(grana.x*.14+grana.y*.09-.10*sfrega)+segno*.28;
        base*=1.+fine*(.16*(us.g-.5)+.095*grana.x+.045*grana.y);
        base=mix(base,mix(base+.14,base*.53,smoothstep(.14,.46,lucido)),segno);
        gSma*=1.-segno;
      }
    }
  }
  #endif
`

export const neveAttacco = /* glsl */ `
  if(attacco && vic>0. && cosa!=11) {
    // Cumuli discontinui fra le nervature. Sotto gli sbalzi il metallo resta pulito.
    float appiglio=smoothstep(-.25,.47,vNo.y);
    float presa=cosa==6?1.:cosa==7?.54:.81;
    float gelo=clamp(aderisce,0.,1.)*appiglio*presa*vic;
    ch=mix(ch,.56*ch+.27*texture2D(uUsura,p*29.3).g+.17*us.a,gelo);
    serve-=min(.62,uNeve*7.7)*gelo;
  }
`
