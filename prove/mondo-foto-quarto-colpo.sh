#!/usr/bin/env bash
set -euo pipefail
node prove/mondo-quarto-colpo.mjs "${1:?prima o dopo}"
