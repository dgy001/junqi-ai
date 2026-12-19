#!/bin/sh
set -eu
cd "$(dirname "$0")"
node research/build-board.cjs
"${CXX:-c++}" -std=c++20 -O2 research/fast-open.cpp -lz -o research/fast-open
node research/native-open.cjs --example --depth 12 --cache-pow 16 --prefix results/smoke
node -e "require('node:assert/strict').equal(require('./results/smoke.report.json').verification.valid, true)"
