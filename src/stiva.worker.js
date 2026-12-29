// Chi stringe e riapre le forme messe in stiva (stiva.js): fuori dal filo principale, senza perdere un bit.
const passa = async (b, T) => new Response(new Blob([b]).stream().pipeThrough(T)).arrayBuffer()
onmessage = async ({ data: { id, che, b } }) => {
  try { const r = await passa(b, che === 'stringi' ? new CompressionStream('deflate') : new DecompressionStream('deflate')); postMessage({ id, r }, [r]) } catch (e) { postMessage({ id, errore: String(e) }) }
}
