// In luce lineare la neve può superare 1. Usa la luminanza locale,
// senza alterare la tinta, prima di fondere bagliore e luce indiretta.
export const DETTAGLIO = /* glsl */`
  uniform float uIncidi;
  float luceDi(ivec2 p) {
    return dot(sano(texelFetch(tFoto,clamp(p,ivec2(0),textureSize(tFoto,0)-1),0).rgb,60.),vec3(.25,.5,.25));
  }
  vec3 incidi(vec3 c) {
    ivec2 p=ivec2(gl_FragCoord.xy);
    float e=dot(c,vec3(.25,.5,.25));
    float b=luceDi(p+ivec2(0,-1)),h=luceDi(p+ivec2(0,1));
    float d=luceDi(p+ivec2(-1,0)),f=luceDi(p+ivec2(1,0));
    float lo=min(min(b,h),min(d,f)),hi=max(max(b,h),max(d,f));
    // Non inventare estremi nuovi né contornare punti isolati.
    float diff=e-.25*(b+d+f+h);
    float limite=min(max(hi-e,0.),max(e-lo,0.));
    float delta=clamp(diff*uIncidi,-limite,limite);
    return c*(1.+clamp(delta/max(e,.04),-.105,.105));
  }`
