#!/bin/sh
# Arguments: original git checkout, dataset root containing EMNIST/raw, optional checkpoint
set -eu
export PYTHONPATH="$1/src" PYTHONDONTWRITEBYTECODE=1
checkpoint="${3:-artifacts/best_model.pt}"
if [ -z "${3:-}" ]; then
  mkdir -p artifacts
  python3 scripts/train-emnist.py "$2" "$checkpoint"
fi
python3 -m emnist_classifier.evaluate --data-dir "$2" --checkpoint "$checkpoint"
python3 scripts/export-emnist.py "$2" "$checkpoint"
