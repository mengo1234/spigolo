# Rifà su una macchina Linux di GitHub le battute dubbie di un copione, con 24 prese l'una (timbri.py incidi, giro «rifai»). Si lancia da giro-nuvola.sh, un lavoro per parte:
#   bash strumenti/giro-nuvola.sh dispetti linux:rifai-0='bash strumenti/rifai-online.sh dispetti 0 10' linux:rifai-1='bash strumenti/rifai-online.sh dispetti 1 10' …
# Legge strumenti/battute-NOME.json e strumenti/battute-NOME-rifai.json (lo scrive scegli-letture.py); lascia le letture in prove/uscite/nuvola/lite.
set -euo pipefail; NOME=$1 PARTE=$2 PARTI=$3; T=$(mktemp -d)
export FILI_VOCE=4 PYTHONDONTWRITEBYTECODE=1 HF_HUB_DISABLE_TELEMETRY=1 MODELLO_VOCI=$T/voci.onnx
python3 -m venv "$T/py"; . "$T/py/bin/activate"
pip install -q supertonic==1.3.1 onnxruntime soundfile scipy numpy faster-whisper==1.2.1 sherpa-onnx huggingface_hub
python -c "import sys; from huggingface_hub import snapshot_download as s; s('Supertone/supertonic-3', revision='3cadd1ee6394adea1bd021217a0e650ede09a323', local_dir=sys.argv[1], allow_patterns=['onnx/*','voice_styles/*','config.json','LICENSE'])" "$T/modello"
curl -sSfL --retry 3 -o "$MODELLO_VOCI" "https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/wespeaker_en_voxceleb_CAM++.onnx"
python strumenti/timbri.py incidi "$T/modello" "strumenti/battute-$NOME.json" prove/uscite/nuvola/lite "$PARTE" "$PARTI" "strumenti/battute-$NOME-rifai.json"
