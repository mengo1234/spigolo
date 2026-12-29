// Inserire nel fragment shader. Trasversale da 0 a 1 sulla larghezza
// della ciocca, lungo da radice a punta, seme 0..31, barba 0..1.
// Risultato: guadagno della tinta, scarto fra i fili e lungo il fusto.
export const FIBRA = /* glsl */`
vec3 fibraCapelli(float trasversale, float lungo, float seme, float dettaglio, float barba, float fili) {
  // Due frequenze per la fibra e la sua guaina. La seconda svanisce
  // appena un pixel copre più di mezzo periodo. Il seme resta solidale
  // alla ciocca anche quando il volto gira o il vento la muove.
  float fase = seme * 2.39996;
  float piega = sin(fase + lungo * (5.3 + 3.9 * barba));
  float u = trasversale * fili * (1.6 + fract(seme * .618) * .6) + piega * .34;
  float passo = fwidth(u);
  float q = dettaglio * (1. - smoothstep(.18, .64, passo));
  if (q < .002) return vec3(1., 0., 0.);
  float fine = 1. - smoothstep(.064, .24, passo);
  float c = u * 6.283185 + fase;
  float nervo = sin(c);
  float linea = sin(2.71 * c + lungo * 2.6);
  float lustro = (nervo * .21 + fine * .105 * linea) * q;
  return vec3(1. + lustro, q * (.24 * cos(c) + fine * .09 * linea), q * (.27 * piega + .16 * nervo));
}
`
