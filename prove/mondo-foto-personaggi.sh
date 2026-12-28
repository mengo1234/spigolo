#!/usr/bin/env bash
set -euo pipefail
node prove/mondo-personaggi.mjs "$1"
node prove/mondo-banco.mjs "$1"
