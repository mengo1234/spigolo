// Com'è fatta una lastra di ghiaccio in pista, per lo shader della neve (aperto.js). Non è una macchia azzurra: è uno spessore.
// Sotto la pelle lucida si vede il fondo scuro e blu, a profondità diverse le crepe d'argento e le bolle imprigionate (si spostano fra loro mentre passi);
// sopra, i graffi bianchi delle lamine, la neve soffiata che si ferma a lingue, il bordo sbrecciato con un filo di crosta. Il cielo e il sole ci si specchiano.
// Dove sta la lastra lo dice `gelo`, gli stessi conti di neve.js: quello che vedi è dove scivoli.
export const GLSL_LASTRA = /* glsl */`
  vec2 hl2(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
  // crepe: i confini fra celle storte. x = distanza dal confine, y = un numero della cella, z = quanto è aperta quella crepa
  vec3 crepeL(vec2 p){ vec2 c=floor(p), f=fract(p), mr=vec2(0.), mg=vec2(0.); float md=8.;
    for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(float(i),float(j)), r=g+hl2(c+g)*.9-f; float d=dot(r,r); if(d<md){ md=d; mr=r; mg=g; } }
    md=8.; float ap=0.;
    for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=mg+vec2(float(i),float(j)), r=g+hl2(c+g)*.9-f; if(dot(mr-r,mr-r)>1e-4){ float d=dot(.5*(mr+r),normalize(r-mr)); if(d<md){ md=d; ap=fract(dot(hl2(c+g)+hl2(c+mg),vec2(1.7,2.3))); } } }
    return vec3(md,hl2(c+mg).x,ap); }
  // le bolle: dischetti lattei, a grappoli
  float bolleL(vec2 p){ vec2 c=floor(p), f=fract(p)-.5, h=hl2(c+7.3), o=f-(h-.5)*.55; float r=.07+.24*h.x*h.y*h.y, d=length(o); return step(.35,hl2(c+3.1).y)*smoothstep(r,r*.35,d)*(.45+.55*smoothstep(r*.2,r*.8,length(o+vec2(.03,.02)))); }`

/** Dentro color_fragment, dopo `gelo`. Lascia: las (quanta lastra nuda), lasNeve (neve soffiata sopra), lasGr (pendenza della pelle). */
export const GLSL_LASTRA_COLORE = /* glsl */`
          float las=0., lasLuce=0.; vec2 lasGr=vec2(0.);
          if(geloV>.02){
            vec4 l1=texture2D(uRumore,vM.xz/1.35), l2=texture2D(uRumore,vM.zx/.37); float vicL=1.-smoothstep(14.,46.,dst), piu=1.-smoothstep(4.,15.,dst);
            float bordo=geloV+(l1.g-.5)*.26+(l2.r-.5)*.12*vicL; las=smoothstep(.16,.16+mix(.34,.24,vicL),bordo);
            if(las>.003){
              vec3 occhio=normalize(cameraPosition-vM); vec2 giuL=occhio.xz/max(.22,occhio.y);                     // di quanto si sposta ciò che sta sotto, per metro di fondo
              vec2 nvL=vec2(dot(vM.xz,vec2(.86,.51)),dot(vM.xz,vec2(-.51,.86))), nvX=vec2(dot(gX_.xz,vec2(.86,.51)),dot(gX_.xz,vec2(-.51,.86))), nvY=vec2(dot(gY_.xz,vec2(.86,.51)),dot(gY_.xz,vec2(-.51,.86)));
              // il corpo del ghiaccio: vene più chiare e più cupe, il fondo più scuro dove è più spesso
              vec4 f1=texture2D(uRumore,(vM.xz-giuL*.22)/5.3), f2=texture2D(uRumore,(vM.zx-giuL.yx*.12)/1.9); float spesso=smoothstep(.22,.75,geloV+(f1.b-.5)*.5), latte=smoothstep(.42,.72,f1.r*.6+f2.g*.4);
              vec3 corpo=mix(vec3(.50,.605,.68),vec3(.175,.275,.355),spesso); corpo=mix(corpo,vec3(.60,.69,.75),latte*.6);
              float arg=0.;
              if(vicL>.01){
                vec2 storto=.16*sin(vM.zx*1.7+vec2(0.,2.))+.05*sin(vM.zx*5.3+vM.xz*2.1);   // dritte e spezzate, appena mosse
                vec3 c1=crepeL((vM.xz-giuL*.035+storto)/1.55); float a1=.35+.65*l1.a; arg+=(1.-smoothstep(.002,.004+.017*c1.z,c1.x))*step(.25,c1.z)*a1*1.1; arg+=exp(-c1.x*17.)*.20*step(.55,c1.z);     // la crepa grande e il velo d'argento che le sta accanto
                corpo*=.90+.2*c1.y;
                if(uDettaglio>.5){ vec3 c2=crepeL((vM.zx-giuL.yx*.15+storto*1.6)/.62+9.); arg+=(1.-smoothstep(.002,.02,c2.x))*step(.45,c2.z)*.42; arg+=exp(-c2.x*22.)*.10; }
                if(uDettaglio>.5&&piu>.01){ float gr_=smoothstep(.50,.68,f2.b); arg+=(bolleL((vM.xz-giuL*.09)*13.)*.55+bolleL((vM.zx-giuL.yx*.19)*7.+4.)*.4)*gr_*piu; }
              }
              corpo=mix(corpo,vec3(.80,.875,.915),clamp(arg,0.,1.)*mix(.35,.88,vicL));
              // i graffi delle lamine: righe lunghe e sottili, ognuna in una direzione un po' sua
              float gf=0.; if(vicL>.01) for(int k=0;k<3;k++){ float a=k==0?.30:k==1?-.42:1.02, ca=cos(a), sa=sin(a); vec2 u=vec2(dot(nvL,vec2(ca,sa)),dot(nvL,vec2(-sa,ca))); u.y+=.11*sin(u.x*.31+float(k)*2.);
                  float kv=k==0?5.2:3.7, v=u.y*kv, id=floor(v), storce=.0341*cos(u.x*.31+float(k)*2.), fv=kv*(abs(dot(nvX,vec2(-sa,ca)+storce*vec2(ca,sa)))+abs(dot(nvY,vec2(-sa,ca)+storce*vec2(ca,sa)))); vec2 h=hl2(vec2(id,float(k)*17.+3.)); float seg=fract(u.x/(2.5+5.*h.x)+h.y*7.), lungo=smoothstep(0.,.12,seg)*smoothstep(.35+.6*h.x,.2+.3*h.x,seg), sp_=.008+.03*h.y*h.x;
                  gf+=lungo*step(.3,h.y)*(1.-smoothstep(sp_,sp_+max(.018,fv*1.2),abs(fract(v)-.2-.6*h.x)))*min(1.,.09/max(.03,fv))*(.45+.55*l2.a); }
              gf=min(1.,gf)*vicL;
              float brina=smoothstep(.46,.70,l2.g*.55+texture2D(uRumore,vM.xz/.13).r*.45)*piu; corpo=mix(corpo,vec3(.70,.78,.83),brina*.20);      // a un passo: la pelle opaca, a granelli
              // la neve che il vento ferma sopra: lingue sottili, e la crosta sull'orlo
              float ling=textureGrad(uRumore,vec2(nvL.x/7.5,nvL.y/1.7),vec2(nvX.x/7.5,nvX.y/1.7),vec2(nvY.x/7.5,nvY.y/1.7)).g*.62+l1.b*.26+l2.g*.12, coperta=smoothstep(.555,.66,ling)*.92; float orloL=1.-smoothstep(.0,.20,bordo-.22); coperta=max(coperta,orloL*smoothstep(.40,.62,l2.b*.5+l1.r*.5)*.85);
              vec3 neveL=diffuseColor.rgb*vec3(.985,.995,1.01), sopra=mix(corpo,vec3(.74,.82,.87),gf*.72);
              sopra=mix(diffuseColor.rgb*mix(vec3(.835,.875,.915),vec3(.808,.879,.955),vicL),sopra,.24*vicL);                       // è neve dura e lucida: un tono più grigia del resto, le crepe si indovinano solo da vicino
              diffuseColor.rgb=mix(diffuseColor.rgb,mix(sopra,neveL,coperta),las);
              diffuseColor.rgb*=1.-.04*las*exp(-pow((bordo-.235)/.022,2.))*vicL;                                      // il gradino del bordo fa un filo d'ombra
              lasLuce=.8*las*(1.-coperta)*(1.-.55*gf)*(1.-.55*smoothstep(8.,45.,dst));                                                                   // dove il ghiaccio è nudo e specchia
              lasGr=((texture2D(uRumore,vM.xz/.83).rg-.5)*.055+(texture2D(uRumore,vM.xz/3.4).ba-.5)*.10)*las+(l2.rb-.5)*.5*gf*las*piu;
            } }
`
