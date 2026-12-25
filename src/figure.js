// Le figure delle scelte: grandi, a due colori, leggibili a tre metri. Una per idea.
const T = 'fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"'
const D = {
  si: `<path ${T} d="M12 26l9 9 17-22"/>`,
  no: `<path ${T} d="M14 14l20 20M34 14L14 34"/>`,
  via: `<path ${T} d="M10 24h26M26 13l11 11-11 11"/>`,
  scusa: `<path ${T} d="M24 38V24M24 24c0-7-9-9-10-3-1 9 6 17 10 17s11-8 10-17c-1-6-10-4-10 3z"/>`,
  calma: `<path ${T} d="M14 34V20m0 0c0-4 5-4 5 0v-6c0-4 5-4 5 0v-2c0-4 5-4 5 0v4c0-4 5-4 5 0v12c0 7-4 11-10 11-7 0-10-5-10-5z"/>`,
  pugno: `<path ${T} d="M11 22h7v-7h6v0h6v2h6v11c0 6-4 9-10 9h-3c-7 0-12-5-12-15zM18 22v5M24 15v9M30 17v7"/>`,
  palla: `<circle ${T} cx="29" cy="20" r="9"/><path ${T} d="M6 36c4-6 7-8 11-10M10 41c3-4 6-6 9-7"/>`,
  ride: `<circle ${T} cx="24" cy="24" r="17"/><path ${T} d="M15 26c2 8 16 8 18 0zM17 18v1M31 18v1"/>`,
  gara: `<path ${T} d="M12 42V7M12 9h24v17H12"/><path fill="currentColor" d="M14 11h7v5h-7zM28 11h7v5h-7zM21 16h7v5h-7zM14 21h7v4h-7zM28 21h7v4h-7z"/>`,
  aiuto: `<path ${T.replace('4.4', '9')} d="M24 9v30M9 24h30"/>`,
  mappa: `<path ${T} d="M7 13l11-4 12 4 11-4v26l-11 4-12-4-11 4zM18 9v26M30 13v26"/>`,
  soldi: `<circle ${T} cx="24" cy="24" r="16"/><path ${T} d="M30 17c-7-5-14 0-14 7s7 12 14 7M13 22h12M13 27h11"/>`,
  cuore: `<path ${T} d="M24 40S8 30 8 18c0-9 12-11 16-2 4-9 16-7 16 2 0 12-16 22-16 22z"/>`,
  parla: `<path ${T} d="M8 12h32v20H24l-9 8v-8H8z"/>`,
  tempo: `<circle ${T} cx="24" cy="26" r="14"/><path ${T} d="M24 18v8l6 4M20 6h8"/>`,
  rifai: `<path ${T} d="M37 18a15 15 0 1 0 2 9M38 8v10H28"/>`,
  brinda: `<path ${T} d="M10 14h18v26H10zM28 20h6c4 0 4 12 0 12h-6M10 20h18"/>`,
  spia: `<path ${T} d="M5 24c8-14 30-14 38 0-8 14-30 14-38 0z"/><circle ${T} cx="24" cy="24" r="5"/>`,
  segreto: `<path ${T} d="M13 21h22v18H13zM17 21v-6c0-9 14-9 14 0v6M24 28v5"/>`,
  sci: `<path ${T} d="M10 40L32 6M18 43L40 9"/>`,
  foto: `<path ${T} d="M7 15h8l3-5h12l3 5h8v23H7z"/><circle ${T} cx="24" cy="26" r="7"/>`,
}
export const figuraScelta = (n) => `<svg viewBox="0 0 48 48" aria-hidden="true">${D[n] ?? D.parla}</svg>`
export const FIGURE = Object.keys(D)
