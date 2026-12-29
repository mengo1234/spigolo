# Tavoli e panche da birreria

A rifugi: `src/edile.js` affida il tipo `birra` a `src/pieghevoli.js`. Rimangono il telaio verde e le proporzioni di Claude, gli ancoraggi del mobile, le ombre di contatto, le viti e le borchie comuni. Le panche con schienale, i tavoli pesanti e quelli tondi conservano la costruzione precedente.

A persone: in `src/terrazza.js` ho tolto ai due paia di guanti dello Stub’n la compensazione di −15,5 mm. I loro appoggi seguono la quota degli altri oggetti. Restano invariati copione, ospiti, pelli, sedute, volumi di collisione e masse.

## Misure e intervento

Prima, sul ramo a `f0b6fde` con `main` a `d50cec9`, i piani da birreria dello Stub’n terminavano fra 766,60 e 769,43 mm. Rispetto alla posa delle stoviglie a 783 mm rimanevano da 13,57 a 16,40 mm d'aria. Le sedute oscillavano fra 464,24 e 467,56 mm. Il bordo basso delle gambe attraversava la pedana fino a 1,20 mm.

Adesso il piano è a 783 mm e la panca a 466 mm, con il telo della pelle alla quota prevista. Restano la sfalsatura in lunghezza delle assi e la venatura lungo le fibre. Le traverse toccano la faccia inferiore, con viti in asse, gambe a taglio piano, puntoni sui due lati e piedi a quota zero.

Sui due gruppi attivi della festa ho aggiunto gli angoli smussati in pianta, il filo piallato da 3,2 mm, gli anelli sulla testa, i tagli delle viti, gli snodi, le staffe di ritegno, il metallo verniciato a smalto verde e i piedini opachi con collarino. Un tavolo con due panche passa da 652 a 2.008 triangoli, 2.712 in più sull'intera festa. Tutto confluisce nella stessa maglia del gruppo 2 con gli stessi atlanti. Gli altri rifugi conservano il dettaglio semplice a 652 triangoli, escluse le ombre e le stoviglie.

## Prove

- `node prove/pieghevoli.mjs` controlla 28 mobili estratti interi e 28 spezzati in tre, due orientamenti, entrambe le versioni e una o due panche. Le 800 sonde verificano il contatto fra legno e telaio, le quote dei piedi e delle viti. Sul copione dello Stub’n sono controllate le quote nominali dei 19 oggetti sui due tavoli.
- Sono passate anche le prove Node `sdraio`, `pedana-festa`, `calici-misure`, `cose-misure` e `sfuse-accessori`. Ho controllato con proiezioni software la sagoma dei piedi e dei due snodi e la continuità del bordo del legno.
- Per ripetere gli otto scatti del servizio vero, usare lo stesso copione sulle due versioni con il rispettivo server. Esempio per il prima, `PORTA=5420 CHROME=/percorso/chrome LIVELLO=ultra node prove/pieghevoli-studio.mjs prove/uscite/pieghevoli-prima`. Per limitare il giro aggiungere alla fine i nomi delle viste indicati da `node prove/pieghevoli-studio.mjs --elenca`.

Manca la verifica sul Pixel reale dello scintillio delle viti di taglio e del costo nella festa piena. Le cerniere sono fisse come gli altri giunti dei mobili. La posa delle stoviglie è misurata sul riferimento del copione. Nel confronto WebGL va guardata anche la base visibile dei singoli bicchieri.
