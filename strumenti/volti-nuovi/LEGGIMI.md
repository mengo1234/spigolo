# Teste nuove (prova, 29/12)

Da scaricare in `../scaricati/` accanto alla cartella di lavoro (non stanno nel repo):
- `gnm/gnm_head.npz` (53,8 MB, huggingface.co/google/gnm-v4, `v4_0`), `gnm/identity_decoder_model.npz` (github.com/google/GNM). Google, Apache 2.0.
- `rb/f001_head_color.tga`, `f001_head_normal.tga`, `m002_head_color.tga`, `m002_head_normal.tga` (github.com/microsoft/Microsoft-Rocketbox). Microsoft, MIT.

Ordine, copiando questi file in una cartella di lavoro: `combacia.py tu` (dalla radice del gioco: fa combaciare la testa Google con quella Rocketbox, `ponte.npz`), `stendi.py` (disegno della pelle Rocketbox sulla testa Google), `foto.py f001 pulite` (via capelli dipinti e ombre), `trame.py` (ciocche e iridi), `fai.py ragazza.json` (persona intera: testa, occhi, denti, ciglia, capelli). `vedi.py` la disegna in Blender col solo processore.
Prima di `fai.py`: `espressioni.py` (serve anche `gnm/expression_decoder_model.npz`) e `mosse.py` (le undici mosse del viso).
`fai.py` e `vedi.py` vogliono anche `sesso.npz`: media di 300 donne (`F`) e 300 uomini (`M`) di `gnm.persona(s, sesso, 2)`.
Alla luce del gioco: `prove/volto-nuovo.html` con `prove/volto-nuovo.mjs`; legge i file da `prove/uscite/volti-nuovi/`.

Per il gioco: `leggere.mjs <lavoro>/fatti <nome>` (versioni leggere, basta la prima persona della lista) e poi `RADICE=$PWD python strumenti/volti-nuovi/impacca.py <lavoro> public/gente/teste ragazza uomo …`: triangoli, mosse e ossa stanno una volta sola in `comune.bin`, ogni persona pesa circa 450 KB.
Controlli: `node prove/testa-nuova-conti.mjs` (senza browser), `prove/volto-nuovo.mjs` e `prove/testa-attore.mjs` (col turno del PC).

Per la gente comune: `combacia.py tu` e `combacia.py maestro`, poi `forme.py <public/gente/teste>` scrive `gente.bin/.json` (sedici forme e i tratti, punto per punto, per la testa da vicino) e `campo.bin/.json` (gli stessi spostamenti per angolo e altezza, per la testa cucita nel corpo). `vedi_forme.py` le disegna nude con Blender, senza il gioco. Conti: `node prove/visi-passanti-conti.mjs`.

Per bambini e ragazzi (dopo `forme.py`, nella stessa cartella di lavoro):
- `giovane.py` ringiovanisce una persona intera del modello all'età voluta (voce `bimbo` del .json): è la strada di tutte le teste di bambini.
- Teste intere come i dodici: `pelle_bimbi.py`, `pelle_bimbi2.py` (pelle senza trucco con la grana vera della f001), `teste_bimbi.py` (scrive tea, kofi, mei, leo, alma, nico e le loro pelli `b_…`), poi `fai.py`, `leggere.mjs`, `impacca.py` come per i dodici. **Impaccare in una cartella a parte** e portare solo `<nome>.bin/.json`, mai `comune.bin`. I nomi delle foto non devono cominciare per «m»: il gioco darebbe il collo da uomo.
- Folla: `bambini.py <public/gente/teste>` legge `folla.json` (sedici teste: le sei più dieci) e scrive `gente-bimbi.*` e `campo-bimbi.*`: «piccolo», «ragazzo» e le teste senza la parte dell'età, che il gioco rimette. Conti: `node prove/visi-mischiati-conti.mjs 100 bambino` e `bambina`.
- Accanto a uno dei dodici: `node prove/teste-bimbi.mjs <cartella> leo confronto` (prima `scalda`, che prepara vite fuori dal turno).
